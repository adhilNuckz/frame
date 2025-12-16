@echo off
echo ========================================
echo   Screen Share - Diagnostic Tool
echo ========================================
echo.

echo [1/6] Checking Node.js installation...
where node >nul 2>&1
if %errorlevel% equ 0 (
    echo [OK] Node.js is installed
    node --version
) else (
    echo [ERROR] Node.js not found!
    echo Please install from: https://nodejs.org/
    pause
    exit /b 1
)
echo.

echo [2/6] Checking npm installation...
where npm >nul 2>&1
if %errorlevel% equ 0 (
    echo [OK] npm is installed
    npm --version
) else (
    echo [ERROR] npm not found!
    pause
    exit /b 1
)
echo.

echo [3/6] Checking node_modules...
if exist "node_modules\" (
    echo [OK] Dependencies installed
) else (
    echo [WARNING] Dependencies not installed
    echo Run: npm install
)
echo.

echo [4/6] Checking port availability...
netstat -an | find ":3000" >nul 2>&1
if %errorlevel% equ 0 (
    echo [WARNING] Port 3000 is already in use
    echo Current processes using port 3000:
    netstat -ano | findstr :3000
) else (
    echo [OK] Port 3000 is available
)

netstat -an | find ":3001" >nul 2>&1
if %errorlevel% equ 0 (
    echo [WARNING] Port 3001 is already in use
    echo Current processes using port 3001:
    netstat -ano | findstr :3001
) else (
    echo [OK] Port 3001 is available
)
echo.

echo [5/6] Checking network configuration...
echo Your IP addresses:
ipconfig | findstr /i "IPv4"
echo.

echo [6/6] Checking firewall...
echo Note: You may need to allow Node.js and Electron through Windows Firewall
echo.

echo ========================================
echo   Diagnostic Complete
echo ========================================
echo.
echo Next steps:
echo 1. If dependencies missing: npm install
echo 2. If ports in use: Close other apps or change ports
echo 3. Start app: npm start
echo 4. Share the link with viewers
echo.

pause
