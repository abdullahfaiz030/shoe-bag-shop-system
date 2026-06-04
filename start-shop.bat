@echo off
title "Shoe & Bag Shop - POS & Inventory System"
mode con: cols=70 lines=25
color 0B

echo ============================================================
echo   ^>^>  Shoe ^& Bag Shop - POS ^& Inventory System
echo ============================================================
echo.
echo   Powered by MySQL Database — Easiest Desktop App Startup!
echo.
echo ============================================================
echo.

:: Check if MySQL is running on port 3306
echo [1/4] Checking MySQL Database connection on port 3306...
netstat -ano | findstr :3306 >nul
if %errorlevel% neq 0 (
    echo.
    echo   [WARNING] MySQL database is NOT running on port 3306!
    echo   Please make sure MySQL is started via XAMPP, Laragon, or Windows Services.
    echo.
    ping 127.0.0.1 -n 6 >nul
) else (
    echo   [OK] MySQL database is active and running!
    echo.
)

set "PROJECT_DIR=%~dp0"

echo [2/4] Starting Backend API Server (Port 5000)...
cd /d "%PROJECT_DIR%server"
start /min "Shop API Backend" cmd /c "node server.js"
echo   Backend started!
echo.

echo [3/4] Starting Frontend UI (Port 3000)...
cd /d "%PROJECT_DIR%client"
start /min "Shop Frontend UI" cmd /c "npm start"
echo   Frontend starting...
echo.

echo [4/4] Waiting for POS interface to initialize...
echo   (This might take a moment to compile on the first run...)
set count=0

:wait_loop
netstat -ano | findstr :3000 >nul
if %errorlevel% equ 0 goto open_browser

set /a count=%count%+1
if %count% gtr 30 (
    echo   Startup is taking longer than usual. Opening browser anyway...
    goto open_browser
)
:: Wait 1 second
ping 127.0.0.1 -n 2 >nul
goto wait_loop

:open_browser
echo   POS interface is active!
echo.

:: Launch in App Mode using Chrome (makes it look like a standalone desktop app)
:: If Chrome is not installed, it will fallback to opening in the default browser.
where chrome >nul 2>nul
if %errorlevel% equ 0 (
    start chrome --app=http://localhost:3000
) else (
    start "" "http://localhost:3000"
)

echo.
echo ============================================================
echo   System launched successfully!
echo.
echo   Default Login:
echo      Email:    admin@shop.com
echo      Password: admin123
echo.
echo   Keep this window open while using the app.
echo   To shut down, close this window + any minimized consoles.
echo ============================================================
echo.
echo Press any key to exit this launcher...
pause >nul
