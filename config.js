// Configuration file for Screen Share App
// Modify these settings to customize the application

module.exports = {
  // Server Configuration
  server: {
    httpPort: 3000,           // Port for HTTP server (viewer page)
    wsPort: 3001,             // Port for WebSocket signaling
    bindAddress: '0.0.0.0'    // Listen on all network interfaces
  },

  // Video Quality Settings
  video: {
    minWidth: 1280,
    maxWidth: 1920,
    minHeight: 720,
    maxHeight: 1080,
    maxFrameRate: 30
  },

  // WebRTC Configuration
  webrtc: {
    iceServers: [
      { urls: 'stun:stun.l.google.com:19302' },
      { urls: 'stun:stun1.l.google.com:19302' },
      { urls: 'stun:stun2.l.google.com:19302' }
    ]
  },

  // Window Configuration (Electron)
  window: {
    width: 700,
    height: 800,
    resizable: true,
    title: 'Screen Share'
  },

  // Development Settings
  development: {
    openDevTools: false,      // Set to true to open DevTools on startup
    verboseLogging: false     // Enable detailed console logging
  }
};
