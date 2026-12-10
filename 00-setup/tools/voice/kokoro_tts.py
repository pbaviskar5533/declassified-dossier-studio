#!/usr/bin/env python3
"""
Kokoro v1.0 ONNX Multi-Voice Documentary Narrator Studio ($0 local synthesis).

Supports:
  1. Single curated voice presets (US/UK documentary male & female voices)
  2. Custom voice blending (e.g. "am_michael:0.65+bm_george:0.35")
  3. Multi-speaker / per-beat voice switching inside scripts using [VOICE:<id>] tags
  4. High-headroom 48kHz WAV / MP3 export ready for trim.py + align.py
"""
from __future__ import annotations

import argparse
import re
import subprocess
import tempfile
from pathlib import Path
from typing import Any

import numpy as np
import soundfile as sf

ROOT = Path(__file__).resolve().parents[3]
MODEL_DIR = ROOT / "01-assets" / "models" / "kokoro"
ONNX_PATH = MODEL_DIR / "kokoro-v1.0.onnx"
VOICES_PATH = MODEL_DIR / "voices-v1.0.bin"

PRESETS: dict[str, dict[str, Any]] = {
    "dossier_adam": {"voice": "am_michael:0.6+am_adam:0.4", "lang": "en-us", "speed": 1.02, "desc": "Deep US investigative documentary blend"},
    "dossier_uk": {"voice": "bm_george:0.7+bm_lewis:0.3", "lang": "en-gb", "speed": 1.00, "desc": "Authoritative British archival historian"},
    "dossier_thriller": {"voice": "am_fenrir", "lang": "en-us", "speed": 1.04, "desc": "High-tension Cold War thriller cadence"},
    "dossier_female": {"voice": "af_heart:0.6+af_bella:0.4", "lang": "en-us", "speed": 1.02, "desc": "Crisp engaging true-crime narrator"},
    "dossier_hybrid": {"voice": "am_michael:0.65+bm_george:0.35", "lang": "en-us", "speed": 1.01, "desc": "Transatlantic cinematic narrator blend"},
}

VOICE_TAG_RE = re.compile(r"\[VOICE:([a-zA-Z0-9_:+.-]+)\]")


def models_available() -> bool:
    return ONNX_PATH.is_file() and VOICES_PATH.is_file() and ONNX_PATH.stat().st_size > 10_000_000


def _resolve_voice(kokoro: Any, spec: str) -> tuple[Any, str]:
    preset = PRESETS.get(spec)
    lang = "en-us"
    if preset:
        spec = preset["voice"]
        lang = preset["lang"]
    elif spec.startswith(("bm_", "bf_")):
        lang = "en-gb"

    if "+" not in spec:
        return spec, lang

    blended = None
    total_w = 0.0
    for part in spec.split("+"):
        if ":" in part:
            vname, w_str = part.split(":", 1)
            weight = float(w_str)
        else:
            vname, weight = part, 1.0
        style = kokoro.get_voice_style(vname.strip())
        blended = style * weight if blended is None else blended + (style * weight)
        total_w += weight

    if blended is None or total_w <= 0:
        raise ValueError(f"Invalid voice blend spec: {spec}")
    return (blended / total_w).astype(np.float32), lang


def parse_multi_voice_segments(text: str, default_voice: str) -> list[tuple[str, str]]:
    """Split text on [VOICE:id] tags so one video can combine narrator + quote/dossier voices."""
    parts = VOICE_TAG_RE.split(text.strip())
    if len(parts) == 1:
        return [(default_voice, text.strip())]

    segments: list[tuple[str, str]] = []
    cur_voice = default_voice
    if parts[0].strip():
        segments.append((cur_voice, parts[0].strip()))
    for idx in range(1, len(parts), 2):
        cur_voice = parts[idx].strip() or default_voice
        seg_text = parts[idx + 1].strip() if idx + 1 < len(parts) else ""
        if seg_text:
            segments.append((cur_voice, seg_text))
    return segments


def synthesize(
    text: str,
    out_audio: Path,
    voice: str = "dossier_adam",
    speed: float | None = None,
) -> Path:
    from kokoro_onnx import Kokoro

    if not models_available():
        raise FileNotFoundError(
            f"Kokoro model files not found in {MODEL_DIR}. Expected {ONNX_PATH.name} & {VOICES_PATH.name}."
        )

    kokoro = Kokoro(str(ONNX_PATH), str(VOICES_PATH))
    segments = parse_multi_voice_segments(text, voice)

    audio_chunks: list[np.ndarray] = []
    sample_rate = 24000
    for seg_voice, seg_text in segments:
        preset = PRESETS.get(seg_voice)
        seg_speed = speed if speed is not None else (preset["speed"] if preset else 1.02)
        v_obj, lang = _resolve_voice(kokoro, seg_voice)
        samples, sr = kokoro.create(
            seg_text,
            voice=v_obj,
            speed=seg_speed,
            lang=lang,
            trim=True,
            sentence_pause=0.22,
            clause_pause=0.09,
        )
        sample_rate = sr
        audio_chunks.append(samples.astype(np.float32))
        audio_chunks.append(np.zeros(int(sr * 0.18), dtype=np.float32))

    combined = np.concatenate(audio_chunks) if audio_chunks else np.zeros(0, dtype=np.float32)
    peak = float(np.max(np.abs(combined))) if combined.size else 0.0
    if peak > 0.01:
        combined = (combined / peak) * 0.92

    out_audio.parent.mkdir(parents=True, exist_ok=True)
    if out_audio.suffix.lower() == ".wav":
        sf.write(str(out_audio), combined, sample_rate)
    else:
        with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tmp:
            tmp_wav = Path(tmp.name)
        try:
            sf.write(str(tmp_wav), combined, sample_rate)
            subprocess.run(
                ["ffmpeg", "-y", "-v", "error", "-i", str(tmp_wav), "-ar", "48000", "-ac", "1", "-b:a", "256k", str(out_audio)],
                check=True,
            )
        finally:
            tmp_wav.unlink(missing_ok=True)
    return out_audio


def list_voices() -> dict[str, Any]:
    from kokoro_onnx import Kokoro

    if not models_available():
        return {"ready": False, "presets": PRESETS, "voices": []}
    kokoro = Kokoro(str(ONNX_PATH), str(VOICES_PATH))
    return {"ready": True, "presets": PRESETS, "voices": kokoro.get_voices()}


def main() -> None:
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest="cmd", required=True)

    sub.add_parser("voices")

    p_say = sub.add_parser("synth")
    p_say.add_argument("text_file")
    p_say.add_argument("out_file")
    p_say.add_argument("--voice", default="dossier_adam")
    p_say.add_argument("--speed", type=float, default=None)

    args = ap.parse_args()
    if args.cmd == "voices":
        import json
        print(json.dumps(list_voices(), indent=2))
    elif args.cmd == "synth":
        txt = Path(args.text_file).read_text(encoding="utf-8")
        out = synthesize(txt, Path(args.out_file), voice=args.voice, speed=args.speed)
        print(f"KOKORO_OK: {out}")


if __name__ == "__main__":
    main()
