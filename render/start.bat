@echo off
cd /d "%~dp0"
where py >nul 2>nul
if errorlevel 1 (python render.py %*) else (py render.py %*)
pause
