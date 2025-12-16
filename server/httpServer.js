const express = require('express');
const path = require('path');
const app = express();

// Serve static files from renderer directory
app.use(express.static(path.join(__dirname, '../renderer'), {
  setHeaders: (res, filePath) => {
    if (filePath.endsWith('.js')) {
      res.setHeader('Content-Type', 'application/javascript');
    }
  }
}));

// Main viewer route
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../renderer/index.html'));
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'screen-share-viewer' });
});

const PORT = 3000;
const server = app.listen(PORT, '0.0.0.0', () => {
  console.log(`Viewer running at http://localhost:${PORT}`);
  console.log(`Accessible on LAN at http://<your-lan-ip>:${PORT}`);
});

module.exports = server;
