import csv
import json
import traceback

from . import config, download, moments, render, transcribe


def process(url, cfg):
    vid, title, src = download.download(url, cfg)
    segments = transcribe.transcribe(vid, src, cfg)
    clips = moments.pick(segments, cfg)
    out_dir = config.OUTPUT / vid
    out_dir.mkdir(parents=True, exist_ok=True)
    tags = cfg["channel"]["hashtags"]
    rows = []
    for i, clip in enumerate(clips, 1):
        mp4 = out_dir / f"clip_{i:02d}.mp4"
        render.render(src, src.parent, segments, clip, mp4, cfg)
        caption = f"{clip.get('caption', clip.get('title', ''))} {' '.join(clip.get('hashtags', []) + tags)}"
        rows.append([str(mp4), clip.get("title", ""), caption.strip(), url])
        print(f"  rendered {mp4.name}  ({clip['end'] - clip['start']:.0f}s)")
    return vid, rows


def main():
    cfg = config.load()
    config.WORK.mkdir(exist_ok=True)
    config.OUTPUT.mkdir(exist_ok=True)
    done_file = config.ROOT / "done.json"
    done = set(json.loads(done_file.read_text())) if done_file.exists() else set()
    urls = [
        l.strip() for l in (config.ROOT / "sources.txt").read_text(encoding="utf-8").splitlines()
        if l.strip() and not l.startswith("#")
    ]
    queue = config.OUTPUT / "post_queue.csv"
    new_file = not queue.exists()
    for url in urls:
        if url in done:
            continue
        print(f"Processing {url}")
        try:
            vid, rows = process(url, cfg)
        except Exception:
            traceback.print_exc()  # one bad video must not stop the nightly run
            continue
        with open(queue, "a", newline="", encoding="utf-8") as f:
            w = csv.writer(f)
            if new_file:
                w.writerow(["file", "title", "caption", "source_url"])
                new_file = False
            w.writerows(rows)
        done.add(url)
        done_file.write_text(json.dumps(sorted(done)))
        download.cleanup(vid, cfg)
    print("Finished. Clips are in output/, listed in output/post_queue.csv")
