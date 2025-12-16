# Quick Start Guide

## First Time Setup

1. **Install Node.js** (if not already installed)
   - Download from: https://nodejs.org/
   - Version 16 or higher recommended

2. **Open terminal in project folder**
   ```bash
   cd path/to/remote-screen-share
   ```

3. **Install dependencies**
   ```bash
   npm install
   ```

## Running the App

### Start the application:
```bash
npm start
```

This will:
- Open the Electron window (Owner interface)
- Start HTTP server on port 3000
- Start WebSocket signaling on port 3001

### Share your screen:

1. **In the Electron window:**
   - Click "Start Sharing" button
   - Copy the link shown (e.g., `http://192.168.1.100:3000`)

2. **Send link to viewer:**
   - Via chat, email, or any messaging app
   - Viewer must be on the same network

3. **Viewer opens link:**
   - In any browser (Chrome, Firefox, Edge, Safari)
   - Video will start automatically

4. **Stop sharing:**
   - Click "Stop Sharing" in Electron window
   - Or close the app

## Troubleshooting

### If viewer can't connect:

1. **Check network:**
   ```bash
   # On owner's PC, check IP
   ipconfig
   # Look for IPv4 Address (192.168.x.x)
   ```

2. **Test connection:**
   - Owner can open the link in their own browser first
   - If it works locally, network is the issue

3. **Firewall:**
   - Windows may block the connection
   - Allow Node.js and Electron in Windows Firewall
   - Or temporarily disable firewall for testing

4. **Verify servers are running:**
   - Check terminal output
   - Should see:
     ```
     Viewer running at http://localhost:3000
     Signaling server running on ws://localhost:3001
     ```

### Video not showing:

- Owner must click "Start Sharing" first
- Refresh browser page
- Check browser console (F12) for errors
- Make sure Chrome/Edge is used (best compatibility)

### Port already in use:

If you see "port already in use" error:

**Option 1: Kill the process**
```bash
# Find process using port 3000
netstat -ano | findstr :3000

# Kill it (use PID from previous command)
taskkill /PID <PID> /F
```

**Option 2: Change ports**
- Edit `server/httpServer.js` and `server/signaling.js`
- Change port numbers
- Update ports in viewer.js accordingly

## Tips

✅ **Use good WiFi or wired connection** for best quality
✅ **Close unnecessary apps** to reduce CPU usage
✅ **Primary monitor is shared** by default
✅ **Multiple viewers supported** - share link with many people

## Need Help?

- Check main README.md for detailed documentation
- Review code comments in source files
- Open an issue on GitHub

---

**Quick Commands:**

```bash
# Install
npm install

# Run
npm start

# Build executable (for distribution)
npm run build
```
