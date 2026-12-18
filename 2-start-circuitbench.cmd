@echo off
cd /d "%~dp0"
if not exist dist\server\wrangler.json (echo Run 1-setup.cmd first. & pause & exit /b 1)
echo CircuitBench will run at http://localhost:8787
echo Keep this window open while sharing.
call npm start -- --port 8787
pause
