@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo Dang kiem tra build va day ban cap nhat len GitHub...
echo.
node scripts\sync-github.mjs --once
echo.
pause
