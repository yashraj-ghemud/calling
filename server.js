const http = require('http');
const fs = require('fs');
const path = require('path');
const { WebSocketServer } = require('ws');

const port = process.env.PORT || 8080;
const page = path.join(__dirname, 'public', 'index.html');

// The calling page and the signalling socket share one port.
const server = http.createServer((req, res) => {
    if (req.url.split('?')[0] !== '/') {
        res.writeHead(404).end('Not found');
        return;
    }
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    fs.createReadStream(page).pipe(res);
});

const wss = new WebSocketServer({ server, maxPayload: 256 * 1024 });

// userId -> WebSocket
const clients = new Map();
const FORWARDED = new Set(['call', 'offer', 'answer', 'ice_candidate', 'reject', 'end_call']);

const send = (ws, data) => ws.readyState === ws.OPEN && ws.send(JSON.stringify(data));

wss.on('connection', (ws) => {
    ws.alive = true;
    ws.on('pong', () => { ws.alive = true; });

    ws.on('message', (message) => {
        let data;
        try {
            data = JSON.parse(message);
        } catch {
            return;
        }
        if (!data || typeof data !== 'object') return;

        if (data.type === 'register') {
            const userId = String(data.userId || '').trim().slice(0, 40);
            if (!userId) return;
            const holder = clients.get(userId);
            if (holder && holder !== ws && holder.readyState === holder.OPEN) {
                send(ws, { type: 'register_failed', reason: 'taken', userId });
                return;
            }
            if (ws.userId) clients.delete(ws.userId);
            ws.userId = userId;
            clients.set(userId, ws);
            send(ws, { type: 'registered', userId });
            return;
        }

        if (!FORWARDED.has(data.type) || !ws.userId) return;
        const target = clients.get(data.to);
        if (target) {
            // The server fills in the sender, so nobody can call under another name.
            send(target, { ...data, from: ws.userId });
        } else if (data.type === 'call' || data.type === 'offer') {
            send(ws, { type: 'unavailable', to: data.to });
        }
    });

    ws.on('close', () => {
        if (clients.get(ws.userId) === ws) clients.delete(ws.userId);
    });
});

// Drop phones that vanished without saying goodbye, so their names become free again.
setInterval(() => {
    for (const ws of wss.clients) {
        if (!ws.alive) { ws.terminate(); continue; }
        ws.alive = false;
        ws.ping();
    }
}, 30000).unref();

server.listen(port, () => console.log(`Open http://localhost:${port}`));
