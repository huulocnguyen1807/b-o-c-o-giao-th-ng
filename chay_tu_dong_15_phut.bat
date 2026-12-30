@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo Dang chay che do quet tin giao thong tu dong moi 15 phut (Nhan Ctrl+C de dung)...
node src/index.js --watch 15
pause
