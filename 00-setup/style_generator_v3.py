#!/usr/bin/env python3
"""
Redacted_Dossier — Dynamic Infinite-Variation Style & Anti-Saminess Engine (v3.0)

Features:
  - 5 Distinct Cut-Rhythm Grammars rotated across consecutive episodes:
      1. FAST_CUT_THRILLER       (1.2-1.6s whip cuts, punch-in zooms)
      2. INVESTIGATIVE_SLOW_BURN (2.4-3.2s rack-focus drifts, loupe zooms)
      3. ARCHIVE_NEWSPAPER_COLLAGE (paper-slide wipes, yellow marker sweeps)
      4. TACTICAL_MAP_DATA       (split-screen comparisons, timeline scrubbers, stats)
      5. CINEMATIC_25D_PARALLAX  (foreground/background separation, 3D tilts, 0.4s micro-silence)
  - 8 Dynamic Thumbnail Archetypes so 20 thumbnails side-by-side never look templated
  - Story-driven palette synthesis + Pre-render saminess check against last 3 episodes
    in `.style_history.json` (regenerates if >50% attribute overlap).
"""
from __future__ import annotations

import hashlib
import json
import random
import sys
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[1]
HISTORY_FILE = ROOT / ".style_history.json"

CUT_GRAMMARS: list[dict[str, Any]] = [
    {"id": "FAST_CUT_THRILLER", "beat_sec": [1.2, 1.6], "hook_move": "whip_snap_left", "transition": "whip"},
    {"id": "INVESTIGATIVE_SLOW_BURN", "beat_sec": [2.4, 3.2], "hook_move": "rack_focus_drift", "transition": "shutter"},
    {"id": "ARCHIVE_NEWSPAPER_COLLAGE", "beat_sec": [1.8, 2.4], "hook_move": "crane_drop_in", "transition": "paper"},
    {"id": "TACTICAL_MAP_DATA", "beat_sec": [1.6, 2.2], "hook_move": "micro_punch_zoom", "transition": "tick"},
    {"id": "CINEMATIC_25D_PARALLAX", "beat_sec": [2.0, 2.8], "hook_move": "pendulum_orbit_3d", "transition": "whoosh_deep"},
]

THUMB_ARCHETYPES: list[str] = [
    "SPLIT_EVIDENCE_CONTRAST",
    "MAGNIFYING_LOUPE_ZOOM",
    "TORN_NEWSPAPER_HIGHLIGHT",
    "REDACTED_FOLDER_STRING",
    "MAP_TARGET_LOCK",
    "NOIR_PORTRAIT_STAT",
    "POLAROID_STACK",
    "MICROFILM_STRIP",
]

PALETTES: list[dict[str, str]] = [
    {"name": "COLD_WAR_SLATE", "bg": "#111822", "accent": "#f59e0b", "ink": "#f3efe6"},
    {"name": "CRIMSON_DOSSIER", "bg": "#181110", "accent": "#c32026", "ink": "#f8f3e8"},
    {"name": "VAULT_EMERALD", "bg": "#0e1a16", "accent": "#10b981", "ink": "#ecfdf5"},
    {"name": "SEPIA_ARCHIVE", "bg": "#211912", "accent": "#eab308", "ink": "#fef3c7"},
    {"name": "NIGHT_RADAR", "bg": "#091512", "accent": "#22c55e", "ink": "#dcfce7"},
    {"name": "BLUEPRINT_CYAN", "bg": "#0c192c", "accent": "#38bdf8", "ink": "#e0f2fe"},
]


def load_history() -> list[dict[str, Any]]:
    if HISTORY_FILE.exists():
        try:
            data = json.loads(HISTORY_FILE.read_text(encoding="utf-8"))
            if isinstance(data, list):
                return data
        except Exception:
            pass
    return []


def save_history(rows: list[dict[str, Any]]) -> None:
    HISTORY_FILE.write_text(json.dumps(rows[-30:], indent=2, ensure_ascii=False), encoding="utf-8")


def _overlap_ratio(cand: dict[str, Any], prev: dict[str, Any]) -> float:
    keys = ("cut_grammar", "hook_move", "palette_name", "thumb_archetype")
    matches = sum(1 for k in keys if cand.get(k) == prev.get(k))
    return matches / float(len(keys))


def choose_story_palette(ep: dict[str, Any], rng: random.Random) -> dict[str, str]:
    blob = (ep.get("slug", "") + " " + ep.get("title", "")).lower()
    if any(w in blob for w in ("heist", "diamond", "yen", "gold", "bank")):
        preferred = ["VAULT_EMERALD", "BLUEPRINT_CYAN", "SEPIA_ARCHIVE"]
    elif any(w in blob for w in ("satellite", "radar", "submarine", "nuclear", "pokhran")):
        preferred = ["NIGHT_RADAR", "COLD_WAR_SLATE", "BLUEPRINT_CYAN"]
    else:
        preferred = ["CRIMSON_DOSSIER", "SEPIA_ARCHIVE", "COLD_WAR_SLATE"]
    pool = [p for p in PALETTES if p["name"] in preferred] + PALETTES
    return rng.choice(pool)


def assign_v3_styles(episodes: list[dict[str, Any]]) -> list[dict[str, Any]]:
    history = load_history()
    recent3 = history[-3:]
    out: list[dict[str, Any]] = []

    for idx, ep in enumerate(episodes):
        slug = str(ep.get("slug", f"episode-{idx}"))
        seed_base = int(hashlib.sha256(slug.encode("utf-8")).hexdigest()[:8], 16)
        chosen: dict[str, Any] | None = None

        for attempt in range(24):
            rng = random.Random(seed_base + attempt * 7919)
            grammar = CUT_GRAMMARS[(idx + attempt + len(history)) % len(CUT_GRAMMARS)]
            palette = choose_story_palette(ep, rng)
            thumb_arch = THUMB_ARCHETYPES[(idx + attempt * 3 + len(history)) % len(THUMB_ARCHETYPES)]
            cand = {
                "slug": slug,
                "cut_grammar": grammar["id"],
                "beat_sec": grammar["beat_sec"],
                "hook_move": grammar["hook_move"],
                "transition": grammar["transition"],
                "palette_name": palette["name"],
                "palette": palette,
                "thumb_archetype": thumb_arch,
                "retire_cycle_idx": len(history) + idx + 1,
            }
            if all(_overlap_ratio(cand, prev) <= 0.50 for prev in recent3):
                chosen = cand
                break

        if chosen is None:
            grammar = CUT_GRAMMARS[(idx + len(history)) % len(CUT_GRAMMARS)]
            palette = PALETTES[(idx + len(history)) % len(PALETTES)]
            chosen = {
                "slug": slug,
                "cut_grammar": grammar["id"],
                "beat_sec": grammar["beat_sec"],
                "hook_move": grammar["hook_move"],
                "transition": grammar["transition"],
                "palette_name": palette["name"],
                "palette": palette,
                "thumb_archetype": THUMB_ARCHETYPES[(idx + len(history)) % len(THUMB_ARCHETYPES)],
                "retire_cycle_idx": len(history) + idx + 1,
            }

        ep["style_v3"] = chosen
        recent3 = (recent3 + [chosen])[-3:]
        history.append({k: chosen[k] for k in ("slug", "cut_grammar", "hook_move", "palette_name", "thumb_archetype")})
        out.append(ep)

    save_history(history)
    return out


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python style_generator_v3.py <batch.json>")
        sys.exit(1)
    p = Path(sys.argv[1])
    payload = json.loads(p.read_text(encoding="utf-8"))
    eps = payload if isinstance(payload, list) else [payload]
    updated = assign_v3_styles(eps)
    p.write_text(json.dumps(updated if isinstance(payload, list) else updated[0], indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"Applied v3.0 anti-saminess styles to {len(updated)} episodes in {p.name}:")
    for e in updated:
        sv3 = e["style_v3"]
        print(f"  - {e.get('slug')}: {sv3['cut_grammar']} | {sv3['palette_name']} | Thumb: {sv3['thumb_archetype']}")
