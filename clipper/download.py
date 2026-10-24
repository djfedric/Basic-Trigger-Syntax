import shutil

import yt_dlp

from .config import WORK


def download(url, cfg):
    """Download at capped resolution. Returns (video_id, title, path)."""
    h = cfg["download"]["max_height"]
    opts = {
        "format": f"bv*[height<={h}]+ba/b[height<={h}]",
        "merge_output_format": "mp4",
        "outtmpl": str(WORK / "%(id)s" / "source.%(ext)s"),
        "quiet": True,
        "noplaylist": True,
    }
    with yt_dlp.YoutubeDL(opts) as ydl:
        info = ydl.extract_info(url, download=True)
    vid = info["id"]
    return vid, info.get("title", vid), WORK / vid / "source.mp4"


def cleanup(video_id, cfg):
    if cfg["download"]["delete_source_after"]:
        shutil.rmtree(WORK / video_id, ignore_errors=True)
