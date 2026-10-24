import json

from .config import WORK


def transcribe(video_id, video_path, cfg):
    """Word-level transcript, cached on disk. Returns list of segments."""
    cache = WORK / video_id / "transcript.json"
    if cache.exists():
        return json.loads(cache.read_text(encoding="utf-8"))

    from faster_whisper import WhisperModel

    t = cfg["transcribe"]
    model = WhisperModel(t["model"], device="cpu", compute_type=t["compute_type"])
    segs, _ = model.transcribe(
        str(video_path),
        word_timestamps=True,
        vad_filter=True,
        language=t["language"] or None,
    )
    out = [
        {
            "start": s.start,
            "end": s.end,
            "text": s.text.strip(),
            "words": [{"w": w.word.strip(), "s": w.start, "e": w.end} for w in s.words],
        }
        for s in segs
    ]
    cache.write_text(json.dumps(out), encoding="utf-8")
    return out
