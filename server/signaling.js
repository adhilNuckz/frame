const WebSocket = require('ws');

const wss = new WebSocket.Server({ port: 3001 });

let owner = null;
let viewers = new Set();

wss.on('connection', (ws) => {
  console.log('New connection');

  ws.on('message', (message) => {
    const data = JSON.parse(message);
    
    if (data.type === 'owner') {
      owner = ws;
      console.log('Owner connected');
      ws.send(JSON.stringify({ type: 'registered', role: 'owner' }));
    } 
    else if (data.type === 'viewer') {
      viewers.add(ws);
      console.log('Viewer connected, total viewers:', viewers.size);
      ws.send(JSON.stringify({ type: 'registered', role: 'viewer' }));
      
      // Request owner to create offer for this viewer
      if (owner) {
        owner.send(JSON.stringify({ type: 'new-viewer', viewerId: ws.id }));
      }
    }
    else if (data.type === 'offer') {
      // Owner sends offer, broadcast to all viewers
      console.log('Received offer from owner');
      viewers.forEach(viewer => {
        if (viewer.readyState === WebSocket.OPEN) {
          viewer.send(JSON.stringify(data));
        }
      });
    }
    else if (data.type === 'answer') {
      // Viewer sends answer, forward to owner
      console.log('Received answer from viewer');
      if (owner && owner.readyState === WebSocket.OPEN) {
        owner.send(JSON.stringify(data));
      }
    }
    else if (data.type === 'ice-candidate') {
      // Forward ICE candidates
      if (data.sender === 'owner') {
        viewers.forEach(viewer => {
          if (viewer.readyState === WebSocket.OPEN) {
            viewer.send(JSON.stringify(data));
          }
        });
      } else {
        if (owner && owner.readyState === WebSocket.OPEN) {
          owner.send(JSON.stringify(data));
        }
      }
    }
  });

  ws.on('close', () => {
    if (ws === owner) {
      console.log('Owner disconnected');
      owner = null;
      // Notify all viewers
      viewers.forEach(viewer => {
        if (viewer.readyState === WebSocket.OPEN) {
          viewer.send(JSON.stringify({ type: 'owner-disconnected' }));
        }
      });
    } else {
      viewers.delete(ws);
      console.log('Viewer disconnected, remaining:', viewers.size);
    }
  });
});

console.log('Signaling server running on ws://localhost:3001');
