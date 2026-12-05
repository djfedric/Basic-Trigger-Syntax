@echo off
title Christinas demo server
cd /d "%~dp0"
echo.
echo  Christinas demo is running at:  http://localhost:8000
echo  On your phone (Tailscale on): http://YOUR-LAPTOP-NAME:8000
echo  Keep this window open. Close it to stop the demo.
echo.
where py >nul 2>nul && (py -m http.server 8000 & goto :eof)
where python >nul 2>nul && (python -m http.server 8000 & goto :eof)
echo  Python is not installed. Get it free from the Microsoft Store (search "Python 3.12"), then run this again.
pause
