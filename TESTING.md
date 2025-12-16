# Testing Guide

## Pre-flight Checklist

Before starting the app, ensure:

- [ ] Node.js is installed (check: `node --version`)
- [ ] Dependencies are installed (`npm install`)
- [ ] Port 3000 is available
- [ ] Port 3001 is available
- [ ] You're connected to a network

## Testing Steps

### 1. Start the Application

```bash
npm start
```

**Expected:**
- Electron window opens
- Console shows:
  - "Viewer running at http://localhost:3000"
  - "Signaling server running on ws://localhost:3001"
  - "LAN IP Address: 192.168.x.x"

### 2. Test Owner Interface

**In Electron Window:**
- [ ] See "Screen Share" title
- [ ] Status shows "Not sharing"
- [ ] "Start Sharing" button is visible
- [ ] Viewer count shows "0"

**Click "Start Sharing":**
- [ ] Status changes to "✅ Sharing active"
- [ ] Link appears (e.g., http://192.168.1.100:3000)
- [ ] "Stop Sharing" button appears
- [ ] "Copy Link" button appears

### 3. Test Local Viewing (Same Computer)

**Open a web browser:**
- [ ] Navigate to `http://localhost:3000`
- [ ] Page shows "Live Screen View"
- [ ] Status shows "Connecting..." then "Connected"
- [ ] Video element appears
- [ ] Your screen is visible in the browser
- [ ] Viewer count in Electron increases to "1"

### 4. Test LAN Viewing (Different Device)

**On another device on same network:**
- [ ] Open browser (Chrome/Firefox/Edge recommended)
- [ ] Enter the full link (with LAN IP)
- [ ] Page loads successfully
- [ ] Video starts playing
- [ ] Screen is visible and updating
- [ ] Viewer count increases

### 5. Test Multiple Viewers

**Open multiple browser tabs/devices:**
- [ ] Each viewer connects successfully
- [ ] Viewer count updates correctly
- [ ] All viewers see the same screen
- [ ] Performance remains acceptable

### 6. Test Stop Sharing

**Click "Stop Sharing" in Electron:**
- [ ] Status changes to "Not sharing"
- [ ] Link disappears
- [ ] "Start Sharing" button returns
- [ ] Viewer count resets to 0
- [ ] Browser viewers see "Owner has stopped sharing"

### 7. Test Reconnection

**After stopping:**
- [ ] Click "Start Sharing" again
- [ ] New WebRTC connection establishes
- [ ] Viewers can reconnect
- [ ] Video resumes

### 8. Test Error Handling

**Test with owner not sharing:**
- [ ] Open viewer page before starting share
- [ ] Should show "Waiting for stream..."
- [ ] Status shows "Connecting..."

**Test network disconnect:**
- [ ] Disconnect network briefly
- [ ] Should show connection error
- [ ] Reconnects when network returns

## Performance Testing

### Check CPU Usage

While sharing:
- [ ] Open Task Manager
- [ ] Monitor Electron CPU usage
- [ ] Should be reasonable (< 50% on modern PC)

### Check Network Usage

While streaming:
- [ ] Open Resource Monitor
- [ ] Check network bandwidth
- [ ] Should be proportional to video quality

### Check Latency

- [ ] Move mouse on owner's screen
- [ ] Observe delay on viewer
- [ ] Should be < 1 second for LAN

## Troubleshooting Tests

### Port Conflict Test

```bash
# Start app twice
npm start
# Then in another terminal
npm start
```

**Expected:** Second instance should show error

### Firewall Test

- [ ] Enable Windows Firewall
- [ ] Try connecting from another device
- [ ] Should either work or prompt for permission

### Browser Compatibility

Test on different browsers:
- [ ] Chrome (recommended)
- [ ] Edge (recommended)
- [ ] Firefox
- [ ] Safari (Mac/iOS)

## Common Issues & Solutions

### ❌ "Cannot find module 'express'"

**Solution:** Run `npm install`

### ❌ "Port 3000 already in use"

**Solution:**
```bash
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

### ❌ "No screen source found"

**Solution:**
- Restart Electron app
- Grant screen recording permission

### ❌ Browser can't connect

**Solution:**
1. Check firewall settings
2. Verify devices on same network
3. Try using IP address directly
4. Check console for errors (F12)

### ❌ Video freezes

**Solution:**
- Check CPU usage
- Close other apps
- Reduce viewer count
- Check network stability

## Success Criteria

✅ App starts without errors
✅ Screen sharing activates
✅ Link is shareable
✅ LAN IP detected correctly
✅ Viewers can connect
✅ Video streams smoothly
✅ Multiple viewers supported
✅ Stop sharing works
✅ Reconnection works
✅ No memory leaks (check after 10+ min)

## DevTools Debugging

### Owner (Electron)

Uncomment in main.js:
```javascript
mainWindow.webContents.openDevTools();
```

**Check:**
- WebSocket connection status
- WebRTC peer connection state
- ICE candidates
- Console errors

### Viewer (Browser)

Press F12 in browser

**Check:**
- Network tab for WebSocket
- Console for errors
- WebRTC internals: `chrome://webrtc-internals/`

## Automated Testing (Future)

Could add:
- Unit tests for utility functions
- Integration tests for WebRTC
- E2E tests with Playwright
- Load testing for multiple viewers

## Security Testing

For production use:
- [ ] Test with HTTPS/WSS
- [ ] Verify no sensitive data in console
- [ ] Check for XSS vulnerabilities
- [ ] Test authentication (if added)
- [ ] Verify CORS settings

---

**Note:** This is a LAN-only app for testing. For production/internet use, additional security measures are required.
