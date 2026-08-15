@echo off
title MINATO SUSHI Dashboard
color 0A
echo.
echo  ============================================
echo   MINATO SUSHI  —  Local Dashboard
echo  ============================================
echo.
echo  Starting local server for best experience...
echo  (Required for Chrome File System API to work)
echo.

:: Try Python first
python -m http.server 8080 --bind 127.0.0.1 2>nul
IF %ERRORLEVEL% EQU 0 (
  start "" "http://localhost:8080"
  goto :EOF
)

:: Try Python3
python3 -m http.server 8080 --bind 127.0.0.1 2>nul
IF %ERRORLEVEL% EQU 0 (
  start "" "http://localhost:8080"
  goto :EOF
)

:: Try Node.js npx serve
npx --yes serve . -p 8080 2>nul
IF %ERRORLEVEL% EQU 0 (
  start "" "http://localhost:8080"
  goto :EOF
)

:: Fallback: open index.html directly in browser
echo.
echo  NOTE: Could not start a local server.
echo  Opening index.html directly in your browser.
echo  (Use Chrome or Edge for full file-save support)
echo.
start "" "index.html"

pause
