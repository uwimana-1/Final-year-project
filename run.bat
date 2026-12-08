@echo off
cd /d "%~dp0"
if not exist .venv (
  python -m venv .venv
  .venv\Scripts\python -m pip install -r requirements.txt
)
set HOST=0.0.0.0
set LANIP=
for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr /C:"IPv4"') do if not defined LANIP set LANIP=%%a
echo.
echo AGRISEASON RWANDA is starting...
echo On this PC open:  http://localhost:5000
if defined LANIP echo On phones/other PCs on the same Wi-Fi, open:  http://%LANIP: =%:5000
echo.
.venv\Scripts\python app.py
pause
