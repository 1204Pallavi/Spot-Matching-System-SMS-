@echo off
cd /d "%~dp0"
if "%ADMIN_PASSWORD%"=="" set ADMIN_PASSWORD=admin123
echo Site: http://localhost:3000   Admin: http://localhost:3000/admin   (password: %ADMIN_PASSWORD%)
node server.js
pause
