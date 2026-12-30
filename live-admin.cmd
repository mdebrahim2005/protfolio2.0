@echo off
title Live admin
cd /d "%~dp0backend"
node scripts\live-admin.js
pause
