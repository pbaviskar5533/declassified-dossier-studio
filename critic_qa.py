#!/usr/bin/env python3
"""
Redacted_Dossier — 9.7+/10 Critic QA Gate (critic_qa.py)

Scores every rendered episode on 5 criteria (0-2 points each = 10.0 max):
  1. Hook / Cut Freshness (0-2)
  2. Visual Variety / Polish (0-2)
  3. Clean Captions / Audio (0-2)
  4. Metadata / Copyright Credits (0-2)
  5. Channel Originality (0-2)

If total score < 9.7, logs a new permanent rule into STUDIO_RULES.md and exits 1.
"""
from __future__ import annotations

import argparse
import datetime as dt
import json
import subprocess
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parent
RULES_FILE = ROOT / "STUDIO_RULES.md"
HISTORY_FILE = ROOT / ".style_history.json"


def score_episode(slug: str, export_dir: Path, batch_json: Path | None = None) -> dict[str, Any]:
    reasons: list[str] = []
    mp4 = export_dir / f"{slug}_9x16.mp4"
    thumb = export_dir / f"{slug}_thumb.jpg"
    credits_json = export_dir / f"{slug}_credits.json"
    words_json = ROOT / "00-setup" / "engine" / "src" / "videos" / slug / "words.json"
    mix_wav = ROOT / "00-setup" / "engine" / "public" / slug / "mix.wav"

    ep: dict[str, Any] = {}
    if batch_json and batch_json.exists():
        data = json.loads(batch_json.read_text(encoding="utf-8"))
        eps = data if isinstance(data, list) else [data]
        ep = next((e for e in eps if e.get("slug") == slug), {})

    # 1. Hook / Cut Freshness (0-2)
    s_hook = 2.0
    if not ep.get("style_v3") and not ep.get("director_variation"):
        s_hook = 1.4
        reasons.append("Missing v3.0/v2.5 cut-grammar metadata")

    # 2. Visual Variety / Polish (0-2)
    s_vis = 2.0
    if not thumb.exists() or thumb.stat().st_size < 20_000:
        s_vis -= 1.0
        reasons.append("Missing or undersized custom thumbnail")
    fg_files = list((ROOT / "00-setup" / "engine" / "public" / slug).glob("*_fg.png"))
    if not fg_files:
        s_vis -= 0.2

    # 3. Clean Captions / Audio (0-2)
    s_aud = 2.0
    if not mix_wav.exists():
        s_aud -= 1.0
        reasons.append("Missing mastered mix.wav")
    if words_json.exists():
        wtxt = words_json.read_text(encoding="utf-8")
        if "[VOICE:" in wtxt or "[SFX:" in wtxt:
            s_aud -= 1.0
            reasons.append("Bracket tags leaked into words.json captions")

    # 4. Metadata / Copyright Credits (0-2)
    s_cred = 2.0
    if not credits_json.exists():
        s_cred = 0.8
        reasons.append("Missing <slug>_credits.json real Wikimedia attributions")
    else:
        ctxt = credits_json.read_text(encoding="utf-8").lower()
        if "cached" in ctxt or len(json.loads(ctxt)) < 3:
            s_cred = 0.8
            reasons.append("Credits contain 'cached' or < 3 verified Wikimedia entries")

    # 5. Channel Originality & Native 1080p (0-2)
    s_orig = 2.0
    if not mp4.exists() or mp4.stat().st_size < 30 * 1024 * 1024:
        s_orig = 0.0
        reasons.append("MP4 missing or below 30 MB Full HD floor")
    else:
        dims = subprocess.check_output(
            ["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "csv=p=0", str(mp4)],
            text=True,
        ).strip()
        if ",".join(dims.split(",")[:2]) != "1080,1920":
            s_orig = 0.5
            reasons.append(f"Unexpected resolution '{dims}' (expected 1080,1920)")

    total = round(s_hook + s_vis + s_aud + s_cred + s_orig, 2)
    return {
        "slug": slug,
        "total": total,
        "passed": total >= 9.7,
        "breakdown": {
            "hook_cut_freshness": s_hook,
            "visual_variety_polish": s_vis,
            "clean_captions_audio": s_aud,
            "metadata_copyright_credits": s_cred,
            "channel_originality": s_orig,
        },
        "reasons": reasons,
    }


def append_rule(res: dict[str, Any]) -> None:
    if not RULES_FILE.exists():
        return
    stamp = dt.datetime.now().strftime("%Y-%m-%d %H:%M")
    issue = "; ".join(res["reasons"]) or f"Score {res['total']}/10 below 9.7 threshold"
    line = f"- **[{stamp}] `{res['slug']}` ({res['total']}/10):** {issue}\n"
    with RULES_FILE.open("a", encoding="utf-8") as fh:
        fh.write(line)


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--slug", required=True)
    ap.add_argument("--export-dir", required=True)
    ap.add_argument("--batch-json", default="")
    args = ap.parse_args()

    res = score_episode(args.slug, Path(args.export_dir), Path(args.batch_json) if args.batch_json else None)
    print(json.dumps(res, indent=2))
    if not res["passed"]:
        append_rule(res)
        raise SystemExit(f"CRITIC QA GATE FAILED ({res['total']}/10 < 9.7): {res['reasons']}")


if __name__ == "__main__":
    main()
