const video = document.getElementById('screen');
const statusDiv = document.getElementById('status');
const loadingDiv = document.getElementById('loading');
const errorDiv = document.getElementById('errorMessage');

let pc = null;
let ws = null;

// Get WebSocket URL from current page (supports LAN access)
const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
const wsUrl = `${protocol}//${window.location.hostname}:3001`;

function updateStatus(message, type) {
  statusDiv.textContent = message;
  statusDiv.className = `status ${type}`;
}

function showError(message) {
  errorDiv.textContent = message;
  errorDiv.style.display = 'block';
  loadingDiv.style.display = 'none';
  updateStatus('Connection failed', 'error');
}

function startViewing() {
  updateStatus('Connecting...', 'connecting');
  
  // Create WebSocket connection
  ws = new WebSocket(wsUrl);

  ws.onopen = () => {
    console.log('Connected to signaling server');
    // Register as viewer
    ws.send(JSON.stringify({ type: 'viewer' }));
  };

  ws.onmessage = async (event) => {
    const data = JSON.parse(event.data);
    
    if (data.type === 'registered') {
      console.log('Registered as viewer');
      updateStatus('Waiting for stream...', 'connecting');
    }
    else if (data.type === 'offer') {
      console.log('Received offer from owner');
      await handleOffer(data);
    }
    else if (data.type === 'ice-candidate') {
      console.log('Received ICE candidate');
      if (pc && data.candidate) {
        try {
          await pc.addIceCandidate(new RTCIceCandidate(data.candidate));
        } catch (error) {
          console.error('Error adding ICE candidate:', error);
        }
      }
    }
    else if (data.type === 'owner-disconnected') {
      showError('Owner has stopped sharing the screen.');
    }
  };

  ws.onerror = (error) => {
    console.error('WebSocket error:', error);
    showError('Unable to connect to the server. Make sure the owner is sharing.');
  };

  ws.onclose = () => {
    console.log('WebSocket connection closed');
    if (!video.srcObject) {
      showError('Connection to server lost.');
    }
  };
}

async function handleOffer(offer) {
  try {
    // Create peer connection
    pc = new RTCPeerConnection({
      iceServers: [
        { urls: 'stun:stun.l.google.com:19302' },
        { urls: 'stun:stun1.l.google.com:19302' }
      ]
    });

    // Handle incoming tracks
    pc.ontrack = (event) => {
      console.log('Received remote track');
      video.srcObject = event.streams[0];
      video.muted = true; // Mute to allow autoplay
      loadingDiv.style.display = 'none';
      updateStatus('Connected - Viewing screen', 'connected');
    };

    // Handle ICE candidates
    pc.onicecandidate = (event) => {
      if (event.candidate && ws && ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({
          type: 'ice-candidate',
          candidate: event.candidate,
          sender: 'viewer'
        }));
      }
    };

    // Handle connection state changes
    pc.onconnectionstatechange = () => {
      console.log('Connection state:', pc.connectionState);
      if (pc.connectionState === 'connected') {
        updateStatus('Connected - Viewing screen', 'connected');
      } else if (pc.connectionState === 'disconnected' || pc.connectionState === 'failed') {
        showError('Connection lost. Please refresh the page.');
      }
    };

    // Set remote description and create answer
    await pc.setRemoteDescription(new RTCSessionDescription({
      type: 'offer',
      sdp: offer.sdp
    }));

    const answer = await pc.createAnswer();
    await pc.setLocalDescription(answer);

    // Send answer back
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({
        type: 'answer',
        sdp: answer.sdp
      }));
    }
  } catch (error) {
    console.error('Error handling offer:', error);
    showError('Failed to establish connection: ' + error.message);
  }
}

// Handle video play
video.onloadedmetadata = () => {
  video.muted = true; // Ensure video is muted for autoplay
  video.play().catch(error => {
    console.error('Error playing video:', error);
    // If autoplay fails, show a play button
    showPlayButton();
  });
};

// Function to show play button if autoplay fails
function showPlayButton() {
  const playBtn = document.createElement('button');
  playBtn.textContent = '▶ Click to Play';
  playBtn.style.position = 'absolute';
  playBtn.style.top = '50%';
  playBtn.style.left = '50%';
  playBtn.style.transform = 'translate(-50%, -50%)';
  playBtn.style.padding = '20px 40px';
  playBtn.style.fontSize = '18px';
  playBtn.style.backgroundColor = '#667eea';
  playBtn.style.color = 'white';
  playBtn.style.border = 'none';
  playBtn.style.borderRadius = '10px';
  playBtn.style.cursor = 'pointer';
  playBtn.style.zIndex = '1000';
  
  playBtn.onclick = () => {
    video.play();
    playBtn.remove();
  };
  
  document.querySelector('.video-container').appendChild(playBtn);
}

// Start viewing when page loads
startViewing();

// Cleanup on page unload
window.addEventListener('beforeunload', () => {
  if (pc) pc.close();
  if (ws) ws.close();
});
