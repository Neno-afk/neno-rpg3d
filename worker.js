import { DurableObject } from "cloudflare:workers";

const CODE_RE = /^[A-HJ-NP-Z2-9]{4}$/;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    
    if (url.pathname === "/health") {
      return Response.json({
        ok: true,
        service: "ostoorabelghalat-pvp",
        transport: "websocket",
        roomCapacity: 2
      }, {
        headers: { "Cache-Control": "no-store" }
      });
    }

    const match = url.pathname.match(/^\/room\/([A-HJ-NP-Z2-9]{4})$/);
    if (!match) return new Response("Not found", { status: 404 });
    if (request.headers.get("Upgrade")?.toLowerCase() !== "websocket") {
      return new Response("WebSocket upgrade required", { status: 426 });
    }

    const code = match[1].toUpperCase();
    if (!CODE_RE.test(code)) return new Response("Invalid room code", { status: 400 });
    const role = (url.searchParams.get("role") || "").toLowerCase();
    if (role !== "host" && role !== "join") {
      return new Response("Invalid room role", { status: 400 });
    }

    const id = env.ROOMS.idFromName(code);
    const room = env.ROOMS.get(id);
    return room.fetch(request);
  }
};

export class PvpRoom extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
  }

  async fetch(request) {
    if (request.headers.get("Upgrade")?.toLowerCase() !== "websocket") {
      return new Response("WebSocket upgrade required", { status: 426 });
    }

    const role = (new URL(request.url).searchParams.get("role") || "").toLowerCase();
    if (role !== "host" && role !== "join") {
      return new Response("Invalid room role", { status: 400 });
    }

    const sockets = this.ctx.getWebSockets();
    const roles = sockets.map(socket => {
      try { return socket.deserializeAttachment()?.role || ""; }
      catch (_) { return ""; }
    });

    if (sockets.length >= 2) return new Response("Room is full", { status: 409 });
    if (roles.includes(role)) {
      return new Response(role === "host" ? "Host already exists" : "Player already joined", { status: 409 });
    }
    if (role === "join" && !roles.includes("host")) {
      return new Response("Room not found", { status: 404 });
    }

    const pair = new WebSocketPair();
    const client = pair[0];
    const server = pair[1];
    this.ctx.acceptWebSocket(server);
    server.serializeAttachment({ role });
    server.send(JSON.stringify({ type: "ready" }));

    if (role === "join") {
      const hostSocket = sockets.find(socket => {
        try { return socket.deserializeAttachment()?.role === "host"; }
        catch (_) { return false; }
      });
      if (hostSocket) {
        try { hostSocket.send(JSON.stringify({ type: "peer-joined" })); }
        catch (_) { try { server.close(1011, "Could not notify host"); } catch (_) {} }
      }
    }

    return new Response(null, { status: 101, webSocket: client });
  }

  async webSocketMessage(sender, message) {
    const size = typeof message === "string"
      ? new TextEncoder().encode(message).byteLength
      : (message?.byteLength || 0);
    if (size > 65536) {
      try { sender.close(1009, "Message too large"); } catch (_) {}
      return;
    }

    for (const socket of this.ctx.getWebSockets()) {
      if (socket === sender) continue;
      try { socket.send(message); }
      catch (_) { try { socket.close(1011, "Relay failed"); } catch (_) {} }
    }
  }

  async webSocketClose(sender, code, reason) {
    for (const socket of this.ctx.getWebSockets()) {
      if (socket === sender) continue;
      try { socket.close(4001, "The other player disconnected"); }
      catch (_) {}
    }
  }

  async webSocketError(sender) {
    for (const socket of this.ctx.getWebSockets()) {
      if (socket === sender) continue;
      try { socket.close(4001, "The other player disconnected"); }
      catch (_) {}
    }
  }
}
