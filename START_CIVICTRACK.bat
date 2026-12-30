@echo off
title CivicTrack Server (DO NOT CLOSE during Viva)
cd /d "%~dp0"

echo ================================================================
echo               STARTING CIVICTRACK SYSTEM
echo ================================================================
echo.

REM 1. Check if XAMPP MySQL (port 3306) is running; if not, start it
netstat -ano | findstr ":3306 " | findstr "LISTENING" >nul
if errorlevel 1 (
    if exist "C:\xampp\mysql\bin\mysqld.exe" (
        echo [1/3] Starting XAMPP MySQL...
        start "XAMPP MySQL" /min "C:\xampp\mysql\bin\mysqld.exe" --defaults-file="C:\xampp\mysql\bin\my.ini" --standalone
        timeout /t 3 /nobreak >nul
    ) else (
        echo [WARNING] XAMPP MySQL not found at C:\xampp. Please start MySQL manually.
    )
) else (
    echo [1/3] XAMPP MySQL is already running.
)

REM 2. Check if XAMPP Apache (port 80) is running for phpMyAdmin
netstat -ano | findstr ":80 " | findstr "LISTENING" >nul
if errorlevel 1 (
    if exist "C:\xampp\apache\bin\httpd.exe" (
        echo [2/3] Starting XAMPP Apache ^(for phpMyAdmin^)...
        start "XAMPP Apache" /min "C:\xampp\apache\bin\httpd.exe"
    ) else (
        echo [INFO] Apache not started automatically. Start it in XAMPP if you need phpMyAdmin.
    )
) else (
    echo [2/3] XAMPP Apache is already running.
)

REM 3. Check if CivicTrack server (port 3000) is already running
netstat -ano | findstr ":3000 " | findstr "LISTENING" >nul
if not errorlevel 1 (
    echo [3/3] CivicTrack is already running! Opening browser...
    start "" "http://localhost:3000"
    echo.
    echo   Website   : http://localhost:3000
    echo   phpMyAdmin: http://localhost/phpmyadmin/index.php?route=/database/structure^&db=civictrack
    echo.
    pause
    exit /b 0
)

echo [3/3] Starting CivicTrack server...
echo.
echo   Website   : http://localhost:3000
echo   phpMyAdmin: http://localhost/phpmyadmin
echo.
echo   NOTE: Keep this window OPEN during your viva!
echo         Browser will open automatically when ready...
echo.

REM Wait until port 3000 is ready, then open the browser automatically
start "" /b powershell -NoProfile -WindowStyle Hidden -Command "for ($i=0; $i -lt 40; $i++) { try { $c = New-Object Net.Sockets.TcpClient('127.0.0.1', 3000); $c.Close(); Start-Process 'http://localhost:3000'; break } catch { Start-Sleep -Milliseconds 500 } }"

call npm run dev
echo.
echo Server stopped.
pause
