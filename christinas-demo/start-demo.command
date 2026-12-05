#!/bin/bash
cd "$(dirname "$0")"
echo "Christina's demo: http://localhost:8000  (phone via Tailscale: http://YOUR-LAPTOP-NAME:8000)"
echo "Keep this window open. Press Ctrl+C to stop."
python3 -m http.server 8000
