# Run once in PowerShell:  powershell -ExecutionPolicy Bypass -File setup_windows.ps1
winget install -e --id Python.Python.3.12 --accept-source-agreements --accept-package-agreements
winget install -e --id Gyan.FFmpeg --accept-source-agreements --accept-package-agreements
python -m venv venv
.\venv\Scripts\python -m pip install --upgrade pip
.\venv\Scripts\pip install -r requirements.txt
Write-Host "Done. Close and reopen PowerShell so ffmpeg is on PATH, then run run_clipper.bat"
Write-Host "Optional: setx ANTHROPIC_API_KEY your_key   (enables AI clip selection)"
