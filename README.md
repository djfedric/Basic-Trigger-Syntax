# Jsalphai Clipper

Automated long-video → vertical-clip pipeline, built for an old CPU-only Windows laptop.

```
sources.txt → yt-dlp (720p) → faster-whisper → clip picking (Claude, or heuristic fallback)
→ ffmpeg 9:16 + captions + hook → output/<video>/clip_NN.mp4 + output/post_queue.csv
```

## Setup (Windows)

1. Open PowerShell in this folder and run:
   `powershell -ExecutionPolicy Bypass -File setup_windows.ps1`
2. Close and reopen PowerShell (so `ffmpeg` is on PATH).
3. Optional, for AI clip selection: `setx ANTHROPIC_API_KEY your_key` and reopen the shell.
   Without a key it falls back to a simple speech-density heuristic.

## Use

1. Add video URLs to `sources.txt`, one per line.
2. Double-click `run_clipper.bat` (or schedule it, see below).
3. Collect clips from `output/`. `output/post_queue.csv` has file, title, caption and source URL for each.

Finished URLs are recorded in `done.json`; source videos are deleted after rendering to save disk.

## Run overnight

Task Scheduler → Create Basic Task → daily at 1:00 AM → action: start `run_clipper.bat`.
Transcription is the slow step (roughly 15-40 min per hour of video on an i5 with the `small` model; set `model = "base"` in `config.toml` if it's too slow).

## Posting (TikTok, Reels, Shorts, Facebook Page)

This repo produces the clips and captions; posting is the next step. Options:
- **Easiest:** a scheduler such as Postiz or Buffer, fed from `post_queue.csv` (bulk upload).
- **Automated:** n8n or a script against the official APIs (TikTok Content Posting API, Meta Graph API for Reels and Page videos, YouTube Data API for Shorts). Each needs a developer app and review before it can post publicly.

## Content rules

Only clip content you own, have written permission for, or that comes from a clipping campaign that explicitly authorizes clipping. Unauthorized reposting of other people's videos risks strikes, demonetization and channel bans on all four platforms.

## Tuning

Everything lives in `config.toml`: clip length, clips per video, `blur` vs `crop` layout, caption words per line, hashtags, Whisper model.
