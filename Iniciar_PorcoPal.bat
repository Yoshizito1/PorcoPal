@echo off
cd /d "%~dp0"
echo Iniciando PorcoPal (Nutricao Alviverde)...
start "" "http://localhost:5173"
call npm.cmd run dev
pause
