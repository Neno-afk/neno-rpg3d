// الشبكة بين لاعبين (WebRTC). الباقي كله بيتعامل مع «وصلة» واحدة: link.send(obj) و link.on(fn).
// وضعين: 1) نفس الشبكة: من غير أي سيرفر، اللاعبين بيتبادلوا كودين قصيرين (نسخ ولصق).
//         2) أونلاين: كود غرفة من 4 حروف عن طريق PeerJS (سيرفر الربط المجاني بتاعهم، واللعب نفسه بيبقى جهاز لجهاز).
// لو احتجت تبدّل الخدمة: غيّر الدوال الأونلاين تحت بس.

import {SERVER} from './server.js';
const CODE_CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export const newCode = () => Array.from({length:4}, () => CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)]).join('');

/* ---------- وصلة عامة ---------- */
export function makeLink() {
  const link = {
    open:false, mode:'', handlers:[], closeHandlers:[], openHandlers:[], dc:null, closer:null,
    on(fn) { link.handlers.push(fn); },
    onclose(fn) { link.closeHandlers.push(fn); },
    onopen(fn) { link.openHandlers.push(fn); if (link.open) fn(); },
    send(obj) { try { if (link.open && link.dc) link.dc.send(JSON.stringify(obj)); } catch (e) {} },
    close() { const was = link.open; link.open = false; try { link.closer && link.closer(); } catch (e) {} if (was) link.closeHandlers.forEach(f => f()); },
    _attach(dc) {
      link.dc = dc;
      const opened = () => { if (link.open) return; link.open = true; link.openHandlers.forEach(f => f()); };
      dc.onopen = opened;
      dc.onmessage = ev => { let m; try { m = JSON.parse(typeof ev === 'string' ? ev : ev.data); } catch (e) { return; } link.handlers.forEach(f => f(m)); };
      dc.onclose = () => { if (link.open) { link.open = false; link.closeHandlers.forEach(f => f()); } };
      if (dc.readyState === 'open') opened();
    },
  };
  return link;
}

/* ---------- نفس الشبكة: كودين قصيرين ---------- */
/* الكود = اسم الاتصال + باسورده + بصمة الشهادة + عناوين الجهاز. باقي الـ SDP قالب ثابت بنبنيه تاني */
const b64u = s => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64u = s => decodeURIComponent(escape(atob(s.replace(/-/g, '+').replace(/_/g, '/'))));

export function sdpToCode(sdp) {
  const g = re => (sdp.match(re) || [])[1];
  const ufrag = g(/a=ice-ufrag:(\S+)/), pwd = g(/a=ice-pwd:(\S+)/), fp = (g(/a=fingerprint:sha-256 (\S+)/) || '').replace(/:/g, '');
  const T = {host:'h', srflx:'s', relay:'r'};
  const cands = [...sdp.matchAll(/a=candidate:\S+ 1 udp \d+ (\S+) (\d+) typ (host|srflx|relay)/g)].map(m => m[1] + ' ' + m[2] + ' ' + T[m[3]]);
  if (!ufrag || !pwd || !fp || !cands.length) throw new Error('الكود ما اتولدش (مفيش اتصال شبكة متاح)');
  return b64u([ufrag, pwd, fp, cands.join(',')].join('|'));
}

export function codeToSdp(code, type) {
  let parts;
  try { parts = unb64u(String(code).replace(/\s+/g, '')).split('|'); } catch (e) { throw new Error('الكود غلط، انسخه كامل'); }
  const [ufrag, pwd, fp, cands] = parts;
  if (!ufrag || !pwd || !fp || fp.length !== 64 || !cands) throw new Error('الكود غلط، انسخه كامل');
  const fpc = fp.match(/.{2}/g).join(':');
  const lines = ['v=0', 'o=- 1 2 IN IP4 127.0.0.1', 's=-', 't=0 0', 'a=group:BUNDLE 0', 'a=msid-semantic: WMS',
    'm=application 9 UDP/DTLS/SCTP webrtc-datachannel', 'c=IN IP4 0.0.0.0', 'a=ice-ufrag:' + ufrag, 'a=ice-pwd:' + pwd, 'a=ice-options:trickle',
    'a=fingerprint:sha-256 ' + fpc, 'a=setup:' + (type === 'offer' ? 'actpass' : 'active'), 'a=mid:0', 'a=sctp-port:5000', 'a=max-message-size:262144'];
  const TYPE = {h:'host', s:'srflx', r:'relay'};
  cands.split(',').forEach((c, i) => {
    const [addr, port, t] = c.split(' '), type = TYPE[t || 'h'] || 'host';
    if (!addr || !port) return;
    lines.push(`a=candidate:${i + 1} 1 udp ${(type === 'host' ? 2122260223 : type === 'srflx' ? 1686052607 : 41885439) - i * 256} ${addr} ${port} typ ${type}${type === 'host' ? '' : ' raddr 0.0.0.0 rport 0'} generation 0`);
  });
  lines.push('a=end-of-candidates');
  return lines.join('\r\n') + '\r\n';
}

/* STUN + ريلاي PeerJS المجاني: لو الـ mDNS أو الراوتر مانع الاتصال المباشر على الواي فاي، الريلاي بيوصّل. من غير نت بيشتغل بعناوين الجهاز بس */
export const LAN_ICE = [{urls:'stun:stun.l.google.com:19302'}, {urls:['turn:eu-0.turn.peerjs.com:3478', 'turn:us-0.turn.peerjs.com:3478'], username:'peerjs', credential:'peerjsp'}];
const waitIce = pc => new Promise(res => {
  if (pc.iceGatheringState === 'complete') return res();
  const t = setTimeout(res, 3500);
  pc.addEventListener('icegatheringstatechange', () => { if (pc.iceGatheringState === 'complete') { clearTimeout(t); res(); } });
});

/* اللاعب اللي بيعمل الغرفة: بيطلع كود، وبعدين بيستقبل رد صاحبه */
export async function lanHost() {
  const link = makeLink(); link.mode = 'lan';
  const pc = new RTCPeerConnection({iceServers:window.PVP_LAN_ICE || LAN_ICE});
  link.closer = () => pc.close();
  link._attach(pc.createDataChannel('g'));
  pc.addEventListener('connectionstatechange', () => { if (['failed', 'closed'].includes(pc.connectionState)) link.close(); });
  await pc.setLocalDescription(await pc.createOffer());
  await waitIce(pc);
  return {link, code:sdpToCode(pc.localDescription.sdp), accept: async answerCode => { if (pc.signalingState === 'closed') throw new Error('الاتصال اتقفل. دوس رجوع وابدأ من الأول (واعمل كود جديد)'); await pc.setRemoteDescription({type:'answer', sdp:codeToSdp(answerCode, 'answer')}); }};
}

/* اللاعب اللي بيدخل: بياخد كود صاحبه وبيطلع رد */
export async function lanJoin(offerCode) {
  const link = makeLink(); link.mode = 'lan';
  const pc = new RTCPeerConnection({iceServers:window.PVP_LAN_ICE || LAN_ICE});
  link.closer = () => pc.close();
  pc.addEventListener('datachannel', ev => link._attach(ev.channel));
  pc.addEventListener('connectionstatechange', () => { if (['failed', 'closed'].includes(pc.connectionState)) link.close(); });
  await pc.setRemoteDescription({type:'offer', sdp:codeToSdp(offerCode, 'offer')});
  await pc.setLocalDescription(await pc.createAnswer());
  await waitIce(pc);
  return {link, code:sdpToCode(pc.localDescription.sdp)};
}

/* ---------- أونلاين: PeerJS ---------- */
let peerLoad = null;
export function loadPeer() {
  if (window.Peer) return Promise.resolve(window.Peer);
  if (window.peerjs && window.peerjs.Peer) return Promise.resolve(window.peerjs.Peer);
  return peerLoad || (peerLoad = new Promise((res, rej) => {
    const s = document.createElement('script'); s.src = './lib/peerjs.min.js';
    s.onload = () => (window.peerjs && window.peerjs.Peer) ? res(window.peerjs.Peer) : rej(new Error('مكتبة الأونلاين ما اتحملتش'));
    s.onerror = () => { peerLoad = null; rej(new Error('مكتبة الأونلاين ما اتحملتش')); };
    document.head.appendChild(s);
  }));
}
/* PeerJS بيدّي «اتصال» مش قناة بيانات، فبنلبّسه شكل القناة عشان باقي الكود يتعامل مع الاتنين بنفس الطريقة */
function peerAdapter(conn) {
  const a = {readyState:conn.open ? 'open' : 'connecting', send:d => conn.send(d), onopen:null, onmessage:null, onclose:null, close:() => conn.close()};
  conn.on('open', () => { a.readyState = 'open'; a.onopen && a.onopen(); });
  conn.on('data', d => a.onmessage && a.onmessage({data:d}));
  conn.on('close', () => { a.readyState = 'closed'; a.onclose && a.onclose(); });
  return a;
}
const peerId = code => 'lalaland-' + code.toUpperCase();
const peerCfg = () => window.PVP_PEER_CFG || {};
const withTimeout = (p, ms, msg) => new Promise((res, rej) => { const t = setTimeout(() => rej(new Error(msg)), ms); p.then(v => { clearTimeout(t); res(v); }, e => { clearTimeout(t); rej(e); }); });

/* ---------- أونلاين: سيرفر غرف (WebSocket) ---------- */
/* السيرفر (server/src/index.js) بيمرّر الرسايل بين المضيف واللاعبين. مفيش اتصال مباشر، فشبكات الموبايل مش مشكلة */
const wsUrl = (code, role, max) => { if (!SERVER) throw new Error('سيرفر الأونلاين لسه متظبطش'); return `${SERVER.replace(/\/$/, '')}/?code=${code}&role=${role}${max ? '&max=' + max : ''}`; };
const ERRS = {taken:'taken', none:'مفيش غرفة بالكود ده. اتأكد من الكود وإن صاحبك فاتح الغرفة', full:'الغرفة مليانة', hostleft:'صاحب الغرفة خرج'};
/* بيلبّس اتصال السيرفر شكل القناة اللي باقي الكود فاهمها */
function wsAdapter(ws) {
  const a = {readyState:'connecting', send:d => ws.send(d), onopen:null, onmessage:null, onclose:null, close:() => { try { ws.close(); } catch (e) {} }};
  a.open = () => { a.readyState = 'open'; a.onopen && a.onopen(); };
  a.drop = () => { if (a.readyState === 'closed') return; a.readyState = 'closed'; a.onclose && a.onclose(); };
  return a;
}
const pinger = ws => { const t = setInterval(() => { try { ws.readyState === 1 && ws.send('ping'); } catch (e) {} }, 25000); return () => clearInterval(t); };

/* بيعمل غرفة ويرجّع الكود. onLink بتتنادى لما صاحبك يدخل */
export async function onlineHost(onLink, onError, max = 1) {
  for (let attempt = 0; attempt < 6; attempt++) {
    const code = newCode(); let ws;
    try { ws = new WebSocket(wsUrl(code, 'host', max)); } catch (e) { throw e; }
    const r = await new Promise(res => {
      const t = setTimeout(() => res('timeout'), 12000);
      ws.onmessage = e => { try { const m = JSON.parse(e.data); if (m._s === 'hosted') { clearTimeout(t); res('ok'); } else if (m._s === 'err') { clearTimeout(t); res(m.c); } } catch (x) {} };
      ws.onerror = () => { clearTimeout(t); res('net'); };
      ws.onclose = () => { clearTimeout(t); res('net'); };
    });
    if (r === 'taken') continue;
    if (r !== 'ok') { try { ws.close(); } catch (e) {} throw new Error(r === 'timeout' ? 'السيرفر مردش. اتأكد من النت' : 'مقدرتش أوصل لسيرفر الأونلاين. اتأكد من النت'); }
    let link = null, ad = null, stopped = false, unping = pinger(ws);
    ws.onmessage = e => {
      let m; try { m = JSON.parse(e.data); } catch (x) { return; }
      if (m._s === 'join') {
        if (link) return; // 1 ضد 1: أول لاعب بس
        link = makeLink(); link.mode = 'online'; ad = wsAdapter(ws); ad.readyState = 'open';
        link.closer = () => { try { ws.close(); } catch (x) {} };
        link._attach(ad); ws.send(JSON.stringify({_to:m.id, hi:1})); onLink(link);
      } else if (m._s === 'leave') { if (ad) ad.drop(); } else if (!m._s && ad && ad.onmessage) { delete m._f; ad.onmessage({data:JSON.stringify(m)}); }
    };
    ws.onclose = () => { unping(); if (ad) ad.drop(); else if (!stopped) onError && onError(new Error('الاتصال بالسيرفر وقع')); };
    const stop = () => { stopped = true; unping(); try { ws.close(); } catch (e) {} };
    return {code, cancel:stop};
  }
  throw new Error('مقدرتش أعمل غرفة، جرّب تاني');
}

export async function onlineJoin(code) {
  code = code.toUpperCase();
  const ws = new WebSocket(wsUrl(code, 'guest'));
  const ad = wsAdapter(ws), link = makeLink(); link.mode = 'online'; link.closer = () => { try { ws.close(); } catch (e) {} };
  const unping = pinger(ws);
  await new Promise((res, rej) => {
    const t = setTimeout(() => { try { ws.close(); } catch (e) {} rej(new Error('السيرفر مردش. اتأكد من النت')); }, 12000);
    ws.onmessage = e => {
      let m; try { m = JSON.parse(e.data); } catch (x) { return; }
      if (m._s === 'ready') { clearTimeout(t); res(); }
      else if (m._s === 'err') { clearTimeout(t); rej(new Error(ERRS[m.c] || 'مقدرتش أدخل الغرفة')); }
    };
    ws.onerror = () => { clearTimeout(t); rej(new Error('مقدرتش أوصل لسيرفر الأونلاين. اتأكد من النت')); };
    ws.onclose = () => { clearTimeout(t); rej(new Error('الاتصال بالسيرفر وقع')); };
  }).catch(e => { unping(); throw e; });
  ws.onmessage = e => {
    let m; try { m = JSON.parse(e.data); } catch (x) { return; }
    if (m._s === 'hostleft') { ad.drop(); return; }
    if (!m._s && ad.onmessage) ad.onmessage({data:JSON.stringify(m)});
  };
  ws.onclose = () => { unping(); ad.drop(); };
  link._attach(ad); ad.open();
  return link;
}
