import { WebSocketServer } from 'ws';

let clients = [];

export const initSocket = (server) => {
  const wss = new WebSocketServer({ server });

  wss.on('connection', (ws) => {
    console.log('🔌 Client connected');

    clients.push(ws);

    // gửi khi vừa connect
    ws.send(JSON.stringify({
      type: 'welcome',
      message: 'Connected to AirPass WebSocket 🚀'
    }));

    // nhận từ client
    ws.on('message', (message) => {
      try {
        const data = JSON.parse(message);

        console.log('📩 Received:', data);

        // broadcast cho tất cả client
        clients.forEach(client => {
          if (client.readyState === 1) {
            client.send(JSON.stringify({
              type: 'message',
              data: data,
              time: new Date()
            }));
          }
        });

      } catch (err) {
        console.error('❌ JSON error:', err);
      }
    });

    // disconnect
    ws.on('close', () => {
      console.log('❌ Client disconnected');
      clients = clients.filter(c => c !== ws);
    });

    ws.on('error', (err) => {
      console.error('⚠️ WebSocket error:', err);
    });
  });
};
export const broadcast = (data) => {
  clients.forEach(client => {
    if (client.readyState === 1) {
      client.send(JSON.stringify(data));
    }
  });
};