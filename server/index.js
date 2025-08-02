const express = require('express');
const http = require('http');
const WebSocket = require('ws');

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

const clients = {};

wss.on('connection', (ws) => {
  ws.on('message', (message) => {
    const data = JSON.parse(message);

    if (data.type === 'register') {
      clients[data.id] = ws;
    }

    if (data.type === 'call') {
      if (clients[data.to]) {
        clients[data.to].send(JSON.stringify({
          type: 'incoming-call',
          from: data.from,
        }));
      }
    }

    if (data.type === 'signal') {
      if (clients[data.to]) {
        clients[data.to].send(JSON.stringify({
          type: 'signal',
          from: data.from,
          signal: data.signal,
        }));
      }
    }
  });

  ws.on('close', () => {
    for (let id in clients) {
      if (clients[id] === ws) delete clients[id];
    }
  });
});

server.listen(3001, () => console.log('WebSocket server running on port 3001'));
