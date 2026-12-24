@echo off
chcp 65001 >nul
cd /d "%~dp0"
title Ha Phuong Tea - Tu dong dong bo GitHub
node scripts\sync-github.mjs --watch
pause
