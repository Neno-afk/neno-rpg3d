// سيرفر غرف اللعب الأونلاين: Cloudflare Worker + Durable Object (الخطة المجانية).
// كل غرفة = كود. المضيف (host) بيفتح الغرفة، واللاعبين (guest) بيدخلوا بنفس الكود.
// السيرفر بيمرّر الرسايل بس: من اللاعب للمضيف، ومن المضيف لكل اللاعبين. مفيش منطق لعبة هنا.
import {DurableObject} from 'cloudflare:workers';

const CODE = /^[A-Z0-9]{4}$/;

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (req.headers.get('Upgrade') !== 'websocket') return new Response('lalaland rooms ok', {headers:{'access-control-allow-origin':'*'}});
    const code = (url.searchParams.get('code') || '').toUpperCase();
    if (!CODE.test(code)) return new Response('bad code', {status:400});
    return env.ROOMS.get(env.ROOMS.idFromName(code)).fetch(req);
  },
};

export class Room extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
  }

  async fetch(req) {
    const q = new URL(req.url).searchParams, role = q.get('role') === 'host' ? 'host' : 'guest';
    const pair = new WebSocketPair(), [client, server] = Object.values(pair);
    const host = this.ctx.getWebSockets('host')[0], guests = this.ctx.getWebSockets('guest');
    let err = null, max = 1;
    if (role === 'host') { if (host) err = [4409, 'taken']; else max = Math.max(1, Math.min(7, +q.get('max') || 1)); }
    else if (!host) err = [4404, 'none'];
    else { max = host.deserializeAttachment().max; if (guests.length >= max) err = [4423, 'full']; }
    this.ctx.acceptWebSocket(server, err ? [] : [role]);
    if (err) { server.send(JSON.stringify({_s:'err', c:err[1]})); server.close(err[0], err[1]); return new Response(null, {status:101, webSocket:client}); }
    if (role === 'host') { server.serializeAttachment({max}); server.send('{"_s":"hosted"}'); }
    else {
      const id = 1 + [...Array(max).keys()].find(i => !guests.some(g => g.deserializeAttachment().id === i + 1));
      server.serializeAttachment({id, max}); server.send(JSON.stringify({_s:'ready', id}));
      host.send(JSON.stringify({_s:'join', id}));
    }
    return new Response(null, {status:101, webSocket:client});
  }

  webSocketMessage(ws, msg) {
    if (typeof msg !== 'string' || msg.length > 20000) return;
    const tags = this.ctx.getTags(ws);
    if (tags[0] === 'guest') {
      const host = this.ctx.getWebSockets('host')[0], id = ws.deserializeAttachment().id;
      if (host) host.send(msg[0] === '{' ? `{"_f":${id},${msg.slice(1)}` : msg);
    } else if (tags[0] === 'host') {
      // {"_to":3,...} = لاعب واحد، غير كده = الكل
      let to = 0; const m = /^\{"_to":(\d+),/.exec(msg);
      if (m) { to = +m[1]; msg = '{' + msg.slice(m[0].length); }
      for (const g of this.ctx.getWebSockets('guest')) if (!to || g.deserializeAttachment().id === to) g.send(msg);
    }
  }

  webSocketClose(ws, code) {
    const tags = this.ctx.getTags(ws);
    if (tags[0] === 'guest') {
      const host = this.ctx.getWebSockets('host')[0];
      if (host) host.send(JSON.stringify({_s:'leave', id:ws.deserializeAttachment().id}));
    } else if (tags[0] === 'host') for (const g of this.ctx.getWebSockets('guest')) { try { g.send('{"_s":"hostleft"}'); g.close(4410, 'hostleft'); } catch (e) {} }
    try { ws.close(code === 1005 ? 1000 : code); } catch (e) {}
  }

  webSocketError(ws) { this.webSocketClose(ws, 1011); }
}
