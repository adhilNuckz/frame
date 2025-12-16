@echo off
echo ================================
echo   Screen Share App
echo ================================
echo.
echo Starting application...
echo.

:: Check if node_modules exists
if not exist "node_modules\" (
    echo Installing dependencies...
    call npm install
    echo.
)

:: Start the application
echo Starting Electron app...
call npm start

pause
