@echo off
REM Run AGRISEASON so phones on the same Wi-Fi can open it.
REM Find your PC's IP (ipconfig -> IPv4 Address) and open http://<IP>:5000 on the phone.
cd /d "%~dp0"
if not exist .venv (
  python -m venv .venv
  .venv\Scripts\python -m pip install -r requirements.txt
)
set HOST=0.0.0.0
.venv\Scripts\python app.py
pause
