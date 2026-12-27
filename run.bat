@echo off
cd /d %~dp0
if not exist node_modules call npm install
if not exist .env copy .env.example .env
echo Open .env and paste your Gemini key if you have not done it yet.
start "" cmd /c "timeout /t 3 >nul & start http://localhost:3000"
node server.js
pause
