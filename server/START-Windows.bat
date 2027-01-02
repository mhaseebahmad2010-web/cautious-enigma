@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is missing. It is free: install the LTS version from https://nodejs.org and start this file again.
  pause
  exit /b
)
start "" http://localhost:8080
node server.mjs
pause
