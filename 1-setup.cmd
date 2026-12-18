@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (echo Install Node.js 22.13 or newer first. & pause & exit /b 1)
call npm run install:ci
if errorlevel 1 (pause & exit /b 1)
call npm run build
if errorlevel 1 (pause & exit /b 1)
echo Setup complete. Run 2-start-circuitbench.cmd next.
pause
