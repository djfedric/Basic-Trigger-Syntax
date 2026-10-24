import subprocess


def _ass_time(t):
    t = max(t, 0)
    return f"{int(t // 3600)}:{int(t % 3600 // 60):02d}:{t % 60:05.2f}"


def build_ass(segments, clip, cfg):
    """Word-grouped captions in the lower third plus a hook line at the top."""
    r = cfg["render"]
    n = r["words_per_caption"]
    words = [
        w for s in segments for w in s["words"]
        if w["s"] >= clip["start"] and w["e"] <= clip["end"]
    ]
    lines = [
        "[Script Info]", "ScriptType: v4.00+", "PlayResX: 1080", "PlayResY: 1920", "",
        "[V4+ Styles]",
        "Format: Name,Fontname,Fontsize,PrimaryColour,OutlineColour,BackColour,Bold,"
        "Italic,Underline,StrikeOut,ScaleX,ScaleY,Spacing,Angle,BorderStyle,Outline,"
        "Shadow,Alignment,MarginL,MarginR,MarginV,Encoding",
        "Style: Cap,Arial,78,&H00FFFFFF,&H00000000,&H00000000,-1,0,0,0,100,100,0,0,1,6,0,2,60,60,560,1",
        "Style: Hook,Arial,70,&H0000E5FF,&H00000000,&H00000000,-1,0,0,0,100,100,0,0,1,6,0,8,60,60,240,1",
        "", "[Events]",
        "Format: Layer,Start,End,Style,Name,MarginL,MarginR,MarginV,Effect,Text",
    ]
    hook = clip.get("hook")
    if hook:
        lines.append(f"Dialogue: 0,{_ass_time(0)},{_ass_time(r['hook_seconds'])},Hook,,0,0,0,,{hook.upper()}")
    for i in range(0, len(words), n):
        grp = words[i:i + n]
        a = grp[0]["s"] - clip["start"]
        b = grp[-1]["e"] - clip["start"]
        text = " ".join(w["w"] for w in grp).upper().replace("{", "").replace("}", "")
        lines.append(f"Dialogue: 0,{_ass_time(a)},{_ass_time(b)},Cap,,0,0,0,,{text}")
    return "\n".join(lines) + "\n"


def render(source, workdir, segments, clip, out_path, cfg):
    r = cfg["render"]
    (workdir / "clip.ass").write_text(build_ass(segments, clip, cfg), encoding="utf-8")
    if r["layout"] == "blur":
        vf = (
            "[0:v]split[a][b];"
            "[a]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,boxblur=25:5[bg];"
            "[b]scale=1080:-2[fg];[bg][fg]overlay=(W-w)/2:(H-h)/2,subtitles=clip.ass[v]"
        )
    else:
        vf = "[0:v]crop=ih*9/16:ih,scale=1080:1920,subtitles=clip.ass[v]"
    cmd = [
        "ffmpeg", "-y", "-loglevel", "error",
        "-ss", f"{clip['start']:.2f}", "-t", f"{clip['end'] - clip['start']:.2f}",
        "-i", str(source), "-filter_complex", vf, "-map", "[v]", "-map", "0:a?",
        "-c:v", "libx264", "-preset", r["preset"], "-crf", str(r["crf"]),
        "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "128k",
        "-movflags", "+faststart", str(out_path),
    ]
    # run inside workdir so the subtitles filter gets a plain relative path
    # (avoids Windows drive-letter escaping problems)
    subprocess.run(cmd, check=True, cwd=workdir)
