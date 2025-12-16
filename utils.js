// Utility functions for the screen share app

/**
 * Get local LAN IP address
 */
function getLanIP() {
  const os = require('os');
  const interfaces = os.networkInterfaces();
  
  // Try to find 192.168.x.x first
  for (const devName in interfaces) {
    const iface = interfaces[devName];
    for (let i = 0; i < iface.length; i++) {
      const alias = iface[i];
      if (alias.family === 'IPv4' && !alias.internal && alias.address.startsWith('192.168.')) {
        return alias.address;
      }
    }
  }
  
  // Fallback to any private network
  for (const devName in interfaces) {
    const iface = interfaces[devName];
    for (let i = 0; i < iface.length; i++) {
      const alias = iface[i];
      if (alias.family === 'IPv4' && !alias.internal) {
        return alias.address;
      }
    }
  }
  
  return 'localhost';
}

/**
 * Check if ports are available
 */
async function checkPorts() {
  const net = require('net');
  
  const checkPort = (port) => {
    return new Promise((resolve) => {
      const server = net.createServer();
      server.once('error', () => resolve(false));
      server.once('listening', () => {
        server.close();
        resolve(true);
      });
      server.listen(port);
    });
  };
  
  const httpPort = await checkPort(3000);
  const wsPort = await checkPort(3001);
  
  return {
    http: httpPort,
    websocket: wsPort
  };
}

module.exports = {
  getLanIP,
  checkPorts
};
