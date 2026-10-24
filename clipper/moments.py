import json
import os
import re


def _fmt(t):
    return f"{int(t // 60):02d}:{int(t % 60):02d}"


def _snap(segments, start, end, cfg):
    """Snap to segment boundaries and enforce the duration limits."""
    m = cfg["moments"]
    starts = [s["start"] for s in segments]
    ends = [s["end"] for s in segments]
    start = min(starts, key=lambda x: abs(x - start))
    end = min(ends, key=lambda x: abs(x - end))
    if end - start < m["min_seconds"]:
        return None
    if end - start > m["max_seconds"]:
        end = max((e for e in ends if e - start <= m["max_seconds"]), default=None)
        if end is None or end - start < m["min_seconds"]:
            return None
    return start, end


def _llm(segments, cfg):
    import anthropic

    m = cfg["moments"]
    transcript = "\n".join(f"[{_fmt(s['start'])}] {s['text']}" for s in segments)
    prompt = (
        f"Below is a timestamped transcript. Pick the {m['clips_per_video']} best "
        f"short-form clips ({m['min_seconds']}-{m['max_seconds']} seconds each) that "
        "open with a strong hook, are self-contained, and end on a complete thought. "
        "Clips must not overlap. Return ONLY a JSON list of objects with keys: "
        "start (seconds), end (seconds), title, hook (max 8 words, shown on screen), "
        "caption (one line), hashtags (list of 3), score (1-10).\n\n" + transcript
    )
    resp = anthropic.Anthropic().messages.create(
        model=m["model"],
        max_tokens=2000,
        messages=[{"role": "user", "content": prompt}],
    )
    text = resp.content[0].text
    return json.loads(re.search(r"\[.*\]", text, re.S).group(0))


def _heuristic(segments, cfg):
    """No-API fallback: pick the densest, most emphatic windows."""
    m = cfg["moments"]
    target = (m["min_seconds"] + m["max_seconds"]) / 2
    scored = []
    for i, s in enumerate(segments):
        j, text = i, ""
        while j < len(segments) and segments[j]["end"] - s["start"] <= target:
            text += " " + segments[j]["text"]
            j += 1
        dur = segments[j - 1]["end"] - s["start"]
        if dur < m["min_seconds"]:
            continue
        score = len(text.split()) / dur + 0.3 * (text.count("?") + text.count("!"))
        scored.append((score, s["start"], segments[j - 1]["end"], text.strip()))
    scored.sort(reverse=True)
    picks = []
    for score, a, b, text in scored:
        if all(b <= p["start"] or a >= p["end"] for p in picks):
            picks.append({
                "start": a, "end": b, "score": round(score, 2),
                "title": " ".join(text.split()[:8]), "hook": " ".join(text.split()[:6]),
                "caption": text[:120], "hashtags": [],
            })
        if len(picks) >= m["clips_per_video"]:
            break
    return picks


def pick(segments, cfg):
    if not segments:
        return []
    raw = _llm(segments, cfg) if os.environ.get("ANTHROPIC_API_KEY") else _heuristic(segments, cfg)
    out = []
    for c in raw:
        snapped = _snap(segments, c["start"], c["end"], cfg)
        if snapped and all(snapped[1] <= o["start"] or snapped[0] >= o["end"] for o in out):
            c["start"], c["end"] = snapped
            out.append(c)
    return sorted(out, key=lambda c: -c.get("score", 0))[: cfg["moments"]["clips_per_video"]]
