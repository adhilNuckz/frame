const electron = require('electron');
const { ipcRenderer } = electron;

let pc = null;
let localStream = null;
let ws = null;
let isSharing = false;

const startBtn = document.getElementById('startBtn');
const stopBtn = document.getElementById('stopBtn');
const copyBtn = document.getElementById('copyBtn');
const statusDiv = document.getElementById('status');
const linkContainer = document.getElementById('linkContainer');
const shareLink = document.getElementById('shareLink');
const viewerCount = document.getElementById('viewerCount');

let connectedViewers = 0;

// Get LAN IP from main process
ipcRenderer.invoke('get-lan-ip').then(ip => {
  window.lanIP = ip;
});

startBtn.addEventListener('click', startSharing);
stopBtn.addEventListener('click', stopSharing);
copyBtn.addEventListener('click', copyLink);

async function startSharing() {
  try {
    // Get screen sources from main process
    const sources = await ipcRenderer.invoke('get-sources');

    if (sources.length === 0) {
      alert('No screen source found!');
      return;
    }

    // Get the stream
    localStream = await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: {
        mandatory: {
          chromeMediaSource: 'desktop',
          chromeMediaSourceId: sources[0].id,
          minWidth: 1280,
          maxWidth: 1920,
          minHeight: 720,
          maxHeight: 1080,
          maxFrameRate: 30
        }
      }
    });

    console.log('Screen capture started');

    // Connect to signaling server
    ws = new WebSocket('ws://localhost:3001');
    
    ws.onopen = () => {
      console.log('Connected to signaling server');
      ws.send(JSON.stringify({ type: 'owner' }));
    };

    ws.onmessage = async (event) => {
      const data = JSON.parse(event.data);
      
      if (data.type === 'registered') {
        console.log('Registered as owner');
        await createOffer();
      }
      else if (data.type === 'new-viewer') {
        console.log('New viewer connected');
        connectedViewers++;
        viewerCount.textContent = connectedViewers;
        // Recreate offer for new viewer
        await createOffer();
      }
      else if (data.type === 'answer') {
        console.log('Received answer from viewer');
        if (pc) {
          await pc.setRemoteDescription(new RTCSessionDescription(data));
        }
      }
      else if (data.type === 'ice-candidate') {
        console.log('Received ICE candidate from viewer');
        if (pc && data.candidate) {
          await pc.addIceCandidate(new RTCIceCandidate(data.candidate));
        }
      }
    };

    ws.onerror = (error) => {
      console.error('WebSocket error:', error);
      alert('Connection error. Make sure the server is running.');
    };

    isSharing = true;
    updateUI();

  } catch (error) {
    console.error('Error starting screen share:', error);
    alert('Failed to start screen sharing: ' + error.message);
  }
}

async function createOffer() {
  // Create new peer connection
  pc = new RTCPeerConnection({
    iceServers: [
      { urls: 'stun:stun.l.google.com:19302' }
    ]
  });

  // Add screen stream to peer connection
  localStream.getTracks().forEach(track => {
    pc.addTrack(track, localStream);
  });

  // Handle ICE candidates
  pc.onicecandidate = (event) => {
    if (event.candidate && ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({
        type: 'ice-candidate',
        candidate: event.candidate,
        sender: 'owner'
      }));
    }
  };

  pc.onconnectionstatechange = () => {
    console.log('Connection state:', pc.connectionState);
  };

  // Create and send offer
  const offer = await pc.createOffer();
  await pc.setLocalDescription(offer);

  if (ws && ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify({
      type: 'offer',
      sdp: offer.sdp
    }));
  }
}

function stopSharing() {
  if (localStream) {
    localStream.getTracks().forEach(track => track.stop());
    localStream = null;
  }

  if (pc) {
    pc.close();
    pc = null;
  }

  if (ws) {
    ws.close();
    ws = null;
  }

  isSharing = false;
  connectedViewers = 0;
  viewerCount.textContent = '0';
  updateUI();
}

function copyLink() {
  const link = shareLink.textContent;
  navigator.clipboard.writeText(link).then(() => {
    copyBtn.textContent = '✅ Copied!';
    setTimeout(() => {
      copyBtn.textContent = '📋 Copy Link';
    }, 2000);
  });
}

function updateUI() {
  if (isSharing) {
    startBtn.style.display = 'none';
    stopBtn.style.display = 'block';
    linkContainer.style.display = 'block';
    statusDiv.className = 'status active';
    statusDiv.textContent = '✅ Sharing active';
    
    const ip = window.lanIP || 'localhost';
    shareLink.textContent = `http://${ip}:3000`;
  } else {
    startBtn.style.display = 'block';
    stopBtn.style.display = 'none';
    linkContainer.style.display = 'none';
    statusDiv.className = 'status inactive';
    statusDiv.textContent = 'Not sharing';
  }
}

// Cleanup on window close
window.addEventListener('beforeunload', () => {
  stopSharing();
});
