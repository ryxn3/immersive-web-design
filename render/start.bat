@echo off
cd /d "%~dp0"
where py >nul 2>nul && (py render.py %*) || (python render.py %*)
pause
