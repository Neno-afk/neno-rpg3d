// اختبار الشبكة: وضع نفس الشبكة (كودين) + الأونلاين (PeerJS على سيرفر محلي)
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const root='/home/claude/rpg3d/site';
const {PeerServer}=require('/home/claude/pvpdev/node_modules/peer');
(async()=>{
 const srv=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]);try{
  if(u==='/'){r.setHeader('content-type','text/html');return r.end('<!doctype html><title>t</title>')}
  r.setHeader('content-type',u.endsWith('.js')?'text/javascript':'application/octet-stream');r.end(fs.readFileSync(path.join(root,u)))}catch(e){r.statusCode=404;r.end()}});
 await new Promise(r=>srv.listen(0,r));
 const peer=PeerServer({port:9123,path:'/',host:'0.0.0.0',allow_discovery:false});
 const url='http://localhost:'+srv.address().port+'/';
 const b=await chromium.launch(),errs=[];
 const mk=async()=>{const c=await b.newContext(),p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(url);return p};
 const ok=(n,c,x='')=>console.log(c?'PASS':'FAIL',n,x);
 // ---- LAN
 const A=await mk(),B=await mk();
 const code=await A.evaluate(async()=>{const n=await import('./net.js');window.n=n;const h=await n.lanHost();window.h=h;window.got=[];h.link.on(m=>got.push(m));return h.code});
 ok('lan host code',code.length>40&&code.length<600,code.length+' chars');
 const reply=await B.evaluate(async c=>{const n=await import('./net.js');window.n=n;const g=await n.lanJoin(c);window.g=g;window.got=[];g.link.on(m=>got.push(m));return g.code},code);
 ok('lan guest reply',reply.length>40,reply.length+' chars');
 await A.evaluate(async c=>{await h.accept(c)},reply);
 await A.waitForFunction('window.h.link.open',null,{timeout:15000}).then(()=>ok('lan host open',true)).catch(()=>ok('lan host open',false));
 await B.waitForFunction('window.g.link.open',null,{timeout:15000}).then(()=>ok('lan guest open',true)).catch(()=>ok('lan guest open',false));
 await A.evaluate(()=>h.link.send({t:'x',v:1}));await B.evaluate(()=>g.link.send({t:'y',v:[1,2]}));
 await A.waitForTimeout(500);
 ok('lan msg A->B',(await B.evaluate(()=>got.length))===1);ok('lan msg B->A',(await A.evaluate(()=>got.length))===1);
 const parse=await B.evaluate(async c=>{const n=window.n;let raw=atob(c.replace(/-/g,'+').replace(/_/g,'/'));raw=decodeURIComponent(escape(raw));const p=raw.split('|');p[3]+=',203.0.113.5 4000 s,198.51.100.7 5000 r';const code=btoa(unescape(encodeURIComponent(p.join('|')))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');try{const pc=new RTCPeerConnection();await pc.setRemoteDescription({type:'offer',sdp:n.codeToSdp(code,'offer')});return 'ok'}catch(e){return e.message}},code);
 ok('srflx/relay candidates parse',parse==='ok',parse);
 // ---- online
 const C=await mk(),D=await mk();
 const cfg={host:'localhost',port:9123,path:'/',secure:false,config:{iceServers:[]}};
 const room=await C.evaluate(async cfg=>{window.PVP_PEER_CFG=cfg;const n=await import('./net.js');window.got=[];const r=await n.onlineHost(l=>{window.L=l;l.on(m=>got.push(m))},e=>console.error('host err',e.type||e));return r.code},cfg);
 ok('online room code',/^[A-Z2-9]{4}$/.test(room),room);
 await D.evaluate(async([cfg,c])=>{window.PVP_PEER_CFG=cfg;const n=await import('./net.js');window.got=[];window.L=await n.onlineJoin(c);L.on(m=>got.push(m))},[cfg,room]);
 await C.waitForFunction('window.L&&window.L.open',null,{timeout:15000}).then(()=>ok('online host link',true)).catch(()=>ok('online host link',false));
 await C.evaluate(()=>L.send({t:'a'}));await D.evaluate(()=>L.send({t:'b'}));await C.waitForTimeout(500);
 ok('online msg C->D',(await D.evaluate(()=>got.length))===1);ok('online msg D->C',(await C.evaluate(()=>got.length))===1);
 const bad=await D.evaluate(async([cfg])=>{const n=await import('./net.js');try{await n.onlineJoin('ZZZZ');return 'joined'}catch(e){return e.message}},[cfg]);
 ok('wrong room rejected',/مفيش غرفة|ما قدرتش/.test(bad),bad);
 ok('no errors',!errs.length,errs.slice(0,3).join('|'));
 await b.close();srv.close();process.exit(0);
})().catch(e=>{console.log('FAIL crash',e.message);process.exit(1)});
