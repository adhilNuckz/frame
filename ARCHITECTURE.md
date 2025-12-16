# Architecture Diagram

## System Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                        ELECTRON APP (OWNER)                      │
│                         Windows Desktop                          │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌──────────────┐           ┌──────────────────────────────┐   │
│  │   Owner UI   │           │   Screen Capture API         │   │
│  │ (owner.html) │           │ (desktopCapturer)            │   │
│  │              │           │                              │   │
│  │ - Start/Stop │◄──────────┤ - Capture primary screen     │   │
│  │ - Show Link  │           │ - Get video stream           │   │
│  │ - View Count │           │ - 30 FPS @ 1080p             │   │
│  └──────┬───────┘           └─────────────┬────────────────┘   │
│         │                                  │                     │
│         │                                  │                     │
│  ┌──────▼──────────────────────────────────▼────────────────┐    │
│  │            WebRTC Sender (owner.js)                       │   │
│  │                                                           │   │
│  │  - Create RTCPeerConnection                               │   │
│  │  - Add video tracks                                       │   │
│  │  - Generate SDP offer                                     │   │
│  │  - Handle ICE candidates                                  │   │
│  └────────────────────────┬──────────────────────────────────┘   │
│                           │                                       │
└───────────────────────────┼───────────────────────────────────────┘
                            │
                            │ WebSocket
                            │ (ws://localhost:3001)
                            │
┌───────────────────────────▼───────────────────────────────────────┐
│                      NODE.JS SERVERS                              │
│                       (Backend Services)                          │
├───────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌──────────────────────────┐    ┌───────────────────────────┐  │
│  │  HTTP Server             │    │  WebSocket Signaling      │  │
│  │  (httpServer.js)         │    │  (signaling.js)           │  │
│  │                          │    │                           │  │
│  │  Port: 3000              │    │  Port: 3001               │  │
│  │  Serves: Viewer page     │    │  Role: Owner/Viewer mgmt  │  │
│  │          Static files    │    │        Signal forwarding  │  │
│  │                          │    │        ICE exchange       │  │
│  └──────────────────────────┘    └───────────────────────────┘  │
│                                                                   │
└───────────────────────────┬───────────────┬───────────────────────┘
                            │               │
                    HTTP    │               │  WebSocket
              (192.168.x.x:3000)            │  (192.168.x.x:3001)
                            │               │
        ┌───────────────────┼───────────────┼───────────────────┐
        │                   │               │                   │
┌───────▼────────┐  ┌───────▼────────┐  ┌──▼──────────────┐   │
│   VIEWER 1     │  │   VIEWER 2     │  │   VIEWER N      │   │
│   (Browser)    │  │   (Browser)    │  │   (Browser)     │   │
├────────────────┤  ├────────────────┤  ├─────────────────┤   │
│                │  │                │  │                 │   │
│ ┌────────────┐ │  │ ┌────────────┐ │  │ ┌─────────────┐ │   │
│ │ Viewer UI  │ │  │ │ Viewer UI  │ │  │ │ Viewer UI   │ │   │
│ │(index.html)│ │  │ │(index.html)│ │  │ │(index.html) │ │   │
│ │            │ │  │ │            │ │  │ │             │ │   │
│ │ - Video    │ │  │ │ - Video    │ │  │ │ - Video     │ │   │
│ │ - Status   │ │  │ │ - Status   │ │  │ │ - Status    │ │   │
│ └─────┬──────┘ │  │ └─────┬──────┘ │  │ └──────┬──────┘ │   │
│       │        │  │       │        │  │        │        │   │
│ ┌─────▼──────┐ │  │ ┌─────▼──────┐ │  │ ┌──────▼──────┐ │   │
│ │  WebRTC    │ │  │ │  WebRTC    │ │  │ │  WebRTC     │ │   │
│ │  Receiver  │ │  │ │  Receiver  │ │  │ │  Receiver   │ │   │
│ │(viewer.js) │ │  │ │(viewer.js) │ │  │ │(viewer.js)  │ │   │
│ │            │ │  │ │            │ │  │ │             │ │   │
│ │ - Receive  │ │  │ │ - Receive  │ │  │ │ - Receive   │ │   │
│ │   stream   │ │  │ │   stream   │ │  │ │   stream    │ │   │
│ │ - Handle   │ │  │ │ - Handle   │ │  │ │ - Handle    │ │   │
│ │   SDP      │ │  │ │   SDP      │ │  │ │   SDP       │ │   │
│ └────────────┘ │  │ └────────────┘ │  │ └─────────────┘ │   │
└────────────────┘  └────────────────┘  └─────────────────┘   │
```

## Data Flow

### 1. Initialization Phase

```
Owner                    Servers                    Viewer
  |                         |                         |
  |-- Start App ----------->|                         |
  |                         |-- HTTP Server starts    |
  |                         |-- WS Server starts      |
  |                         |                         |
```

### 2. Screen Sharing Start

```
Owner                    Servers                    Viewer
  |                         |                         |
  |-- Click Start Share     |                         |
  |-- Capture Screen        |                         |
  |-- Connect WS ---------->|                         |
  |-- Register as Owner --->|                         |
  |<-- Registration OK -----|                         |
  |                         |                         |
```

### 3. Viewer Connection

```
Owner                    Servers                    Viewer
  |                         |                         |
  |                         |<-- HTTP Request --------|
  |                         |-- Send index.html ----->|
  |                         |                         |
  |                         |<-- Connect WS ----------|
  |                         |<-- Register as Viewer --|
  |                         |-- Registration OK ----->|
  |                         |                         |
```

### 4. WebRTC Negotiation

```
Owner                    Servers                    Viewer
  |                         |                         |
  |-- Create Offer          |                         |
  |-- Send Offer ---------->|                         |
  |                         |-- Forward Offer ------->|
  |                         |                         |-- Set Remote Desc
  |                         |                         |-- Create Answer
  |                         |<-- Send Answer ---------|
  |<-- Forward Answer ------|                         |
  |-- Set Remote Desc       |                         |
  |                         |                         |
```

### 5. ICE Candidate Exchange

```
Owner                    Servers                    Viewer
  |                         |                         |
  |-- ICE Candidate ------->|                         |
  |                         |-- Forward ------------->|
  |                         |                         |
  |                         |<-- ICE Candidate -------|
  |<-- Forward -------------|                         |
  |                         |                         |
```

### 6. Media Streaming

```
Owner                                              Viewer
  |                                                  |
  |=============== Direct P2P Video Stream ========>|
  |                                                  |
  |         (Bypasses signaling server)              |
  |                                                  |
```

## Component Breakdown

### main.js (Electron Main Process)
- Creates Electron window
- Starts HTTP and WebSocket servers
- Handles IPC communication
- Provides LAN IP to renderer

### renderer/owner.html + owner.js (Owner Interface)
- UI for screen sharing control
- Captures screen using desktopCapturer
- Creates WebRTC peer connection
- Sends offers to viewers
- Displays shareable link

### server/httpServer.js (HTTP Server)
- Serves viewer page (index.html)
- Provides static files (viewer.js, etc.)
- Accessible on LAN at port 3000

### server/signaling.js (WebSocket Server)
- Manages owner and viewer connections
- Routes signaling messages
- Forwards offers, answers, ICE candidates
- Tracks connected viewers

### renderer/index.html + viewer.js (Viewer Interface)
- UI for viewing screen
- Connects to WebSocket signaling
- Receives WebRTC offers
- Creates answers
- Displays remote video stream

## Network Ports

| Port | Protocol | Purpose |
|------|----------|---------|
| 3000 | HTTP | Viewer web page |
| 3001 | WebSocket | Signaling |
| Dynamic | UDP/TCP | WebRTC media (P2P) |

## Security Model

```
                    LAN Boundary
         ╔══════════════════════════════╗
         ║                              ║
         ║  ┌──────┐      ┌──────┐     ║
         ║  │Owner │      │Viewer│     ║
         ║  └──┬───┘      └───┬──┘     ║
         ║     │              │         ║
         ║     └──────┬───────┘         ║
         ║            │                 ║
         ║       ┌────▼────┐            ║
         ║       │ Servers │            ║
         ║       └─────────┘            ║
         ║                              ║
         ╚══════════════════════════════╝
                    |
                 Firewall
                    |
                 Internet
              (Not accessible)
```

## Technology Stack

```
┌─────────────────────────────────────┐
│         Frontend (Viewer)           │
│  HTML5 • CSS3 • Vanilla JavaScript  │
│         WebRTC API                  │
└─────────────────────────────────────┘
                  │
┌─────────────────────────────────────┐
│         Desktop App (Owner)         │
│  Electron • Node.js Integration     │
│  desktopCapturer API • WebRTC       │
└─────────────────────────────────────┘
                  │
┌─────────────────────────────────────┐
│          Backend (Servers)          │
│  Node.js • Express • WebSocket      │
└─────────────────────────────────────┘
```

## Key Technologies

1. **Electron**: Desktop app framework
2. **WebRTC**: Real-time video streaming
3. **WebSocket**: Signaling communication
4. **Express**: HTTP server
5. **Node.js**: Runtime environment

## Advantages of This Architecture

✅ **P2P Streaming**: Video goes directly from owner to viewer
✅ **Low Latency**: WebRTC optimized for real-time
✅ **Scalable**: Signaling server is lightweight
✅ **Simple**: No complex backend infrastructure
✅ **LAN Optimized**: Fast local network performance
