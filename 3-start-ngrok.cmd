@echo off
cd /d "%~dp0"
where ngrok >nul 2>nul
if errorlevel 1 (echo Install ngrok from https://ngrok.com/download/windows and reopen this script. & pause & exit /b 1)
echo Start CircuitBench with 2-start-circuitbench.cmd first.
echo Your ngrok account must already be configured locally.
ngrok http http://localhost:8787
pause
