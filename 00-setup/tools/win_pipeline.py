#!/usr/bin/env python3
"""
Windows-native helper library & CLI for Documentary-Videos-studio-by-RANAsVFX:
  1. Compliant Wikimedia Commons API fetcher + PIL verification + provenance logging
  2. Edge-TTS documentary narration synthesizer (with retries)
  3. Pocketsphinx pre-flight dictionary validator
  4. Full audio pipeline (Edge-TTS -> trim.py -> align.py)
  5. Pre-bundled Remotion dual-aspect renderer
"""
from __future__ import annotations

import argparse
import asyncio
import json
import os
import re
import shutil
import ssl
import subprocess
import sys
import time
import urllib.parse
import urllib.request
from pathlib import Path

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent.parent
ENGINE = ROOT / "00-setup" / "engine"
TOOLS = ROOT / "00-setup" / "tools"
VIDEOS = ROOT / "02-videos"
EXPORTS = ROOT / "99-exports"

UA = "DocumentaryVideosStudio/1.0 (https://antigravity.google; educational-documentary-pipeline)"


def _ssl_ctx():
    ca = os.environ.get("SSL_CERT_FILE")
    if ca and os.path.exists(ca):
        return ssl.create_default_context(cafile=ca)
    return ssl.create_default_context()


def _http_get_json(url: str) -> dict:
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "application/json"})
    with urllib.request.urlopen(req, timeout=30, context=_ssl_ctx()) as resp:
        return json.loads(resp.read().decode("utf-8"))


def _download_binary(url: str, dst: Path) -> None:
    for attempt in range(4):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=45, context=_ssl_ctx()) as resp:
                data = resp.read()
            dst.parent.mkdir(parents=True, exist_ok=True)
            dst.write_bytes(data)
            return
        except Exception as exc:
            if attempt == 3:
                raise
            time.sleep(1.5 * (attempt + 1))


def fetch_wikimedia(query_or_file: str, out_jpg: Path, min_width: int = 800) -> dict:
    """Fetch a verified archival image from Wikimedia Commons via API and save as RGB JPEG."""
    api = "https://commons.wikimedia.org/w/api.php"
    candidates = []

    if query_or_file.startswith("File:"):
        params = {
            "action": "query",
            "titles": query_or_file,
            "prop": "imageinfo",
            "iiprop": "url|size|mime|extmetadata",
            "iiurlwidth": "1800",
            "format": "json",
        }
        data = _http_get_json(f"{api}?{urllib.parse.urlencode(params)}")
        for page in (data.get("query", {}).get("pages") or {}).values():
            if "imageinfo" in page:
                candidates.append((page.get("title", query_or_file), page["imageinfo"][0]))
    else:
        params = {
            "action": "query",
            "list": "search",
            "srsearch": query_or_file,
            "srnamespace": "6",
            "srlimit": "12",
            "format": "json",
        }
        sdata = _http_get_json(f"{api}?{urllib.parse.urlencode(params)}")
        titles = [r["title"] for r in sdata.get("query", {}).get("search", [])]
        if titles:
            iparams = {
                "action": "query",
                "titles": "|".join(titles[:10]),
                "prop": "imageinfo",
                "iiprop": "url|size|mime|extmetadata",
                "iiurlwidth": "1800",
                "format": "json",
            }
            idata = _http_get_json(f"{api}?{urllib.parse.urlencode(iparams)}")
            pages = (idata.get("query", {}).get("pages") or {}).values()
            # Keep search ranking order
            by_title = {p.get("title"): p for p in pages if "imageinfo" in p}
            for t in titles:
                p = by_title.get(t)
                if p:
                    candidates.append((t, p["imageinfo"][0]))

    chosen = None
    for title, info in candidates:
        mime = (info.get("mime") or "").lower()
        w = int(info.get("width") or 0)
        if mime in ("image/svg+xml", "application/pdf", "image/x-xcf"):
            continue
        if w < min_width:
            continue
        chosen = (title, info)
        break

    if not chosen and candidates:
        # fallback to largest raster >= 500px
        for title, info in candidates:
            mime = (info.get("mime") or "").lower()
            w = int(info.get("width") or 0)
            if mime not in ("image/svg+xml", "application/pdf") and w >= 500:
                chosen = (title, info)
                break

    if not chosen:
        raise RuntimeError(f"No suitable Wikimedia image found for: {query_or_file}")

    title, info = chosen
    dl_url = info.get("thumburl") or info.get("url")
    # If original is reasonable jpg/png <= 2600px, prefer original url
    if info.get("mime") in ("image/jpeg", "image/png") and int(info.get("width") or 0) <= 2600:
        dl_url = info.get("url")

    tmp_raw = out_jpg.with_suffix(".rawdl")
    _download_binary(dl_url, tmp_raw)
    try:
        with Image.open(tmp_raw) as im:
            im.verify()
        with Image.open(tmp_raw) as im:
            im = ImageOps.exif_transpose(im).convert("RGB")
            out_jpg.parent.mkdir(parents=True, exist_ok=True)
            im.save(out_jpg, format="JPEG", quality=93)
            w_out, h_out = im.size
    finally:
        if tmp_raw.exists():
            tmp_raw.unlink()

    meta = info.get("extmetadata") or {}
    author = re.sub(r"<[^>]+>", "", (meta.get("Artist") or {}).get("value", "Unknown")).strip()[:120]
    lic = re.sub(r"<[^>]+>", "", (meta.get("LicenseShortName") or {}).get("value", "Public domain / Wikimedia")).strip()
    return {
        "file": out_jpg.name,
        "kind": "archival",
        "title": title,
        "url": info.get("descriptionurl") or dl_url,
        "author": author,
        "license": lic,
        "size": [w_out, h_out],
    }


async def _edge_tts_async(text: str, voice: str, out_mp3: Path, rate: str) -> None:
    import edge_tts

    out_mp3.parent.mkdir(parents=True, exist_ok=True)
    comm = edge_tts.Communicate(text, voice=voice, rate=rate)
    await comm.save(str(out_mp3))


def synth_tts(text: str, voice: str, out_mp3: Path, rate: str = "-2%", engine: str = "kokoro") -> None:
    if engine == "kokoro":
        try:
            sys.path.insert(0, str(TOOLS / "voice"))
            import kokoro_tts  # type: ignore

            if kokoro_tts.models_available():
                kokoro_tts.synthesize(text, out_mp3, voice=voice)
                if out_mp3.exists() and out_mp3.stat().st_size > 1000:
                    return
        except Exception as exc:
            print(f"[win_pipeline] Kokoro unavailable ({exc}), falling back to edge-tts")

    edge_voice = "en-US-AndrewMultilingualNeural" if voice.startswith("dossier_") or voice.startswith(("am_", "bm_", "af_", "bf_")) else voice
    for attempt in range(4):
        try:
            asyncio.run(_edge_tts_async(text, edge_voice, out_mp3, rate))
            if out_mp3.exists() and out_mp3.stat().st_size > 1000:
                return
        except Exception:
            if attempt == 3:
                raise
            time.sleep(2 * (attempt + 1))


def check_dict(script_txt: Path, spoken_json: Path | None = None) -> list[str]:
    from pocketsphinx import Decoder, get_model_path

    mp = get_model_path()
    d = Decoder(
        hmm=os.path.join(mp, "en-us/en-us"),
        lm=os.path.join(mp, "en-us/en-us.lm.bin"),
        dict=os.path.join(mp, "en-us/cmudict-en-us.dict"),
        samprate=16000,
        loglevel="FATAL",
    )
    over = {}
    if spoken_json and spoken_json.exists():
        over = json.loads(spoken_json.read_text(encoding="utf-8"))
    text = script_txt.read_text(encoding="utf-8")
    disp = re.findall(r"[A-Za-z0-9][A-Za-z0-9'’.-]*", text.replace("(", " ").replace(")", " "))
    disp = [w.rstrip(".-") for w in disp]
    unk = set()
    for w in disp:
        s = over.get(w, w).lower().replace("’", "'")
        for t in s.split():
            if d.lookup_word(t) is None:
                unk.add(w)
    return sorted(unk)


def build_audio_for_slug(
    slug: str,
    voice: str = "dossier_adam",
    rate: str = "-2%",
    engine: str = "kokoro",
) -> dict:
    vdir = VIDEOS / slug
    in_dir = vdir / "in"
    vo_dir = vdir / "vo"
    in_dir.mkdir(parents=True, exist_ok=True)
    vo_dir.mkdir(parents=True, exist_ok=True)

    spoken_txt = vdir / "script_spoken.txt"
    vo_script = vo_dir / "script.txt"
    vo_script.write_text(spoken_txt.read_text(encoding="utf-8"), encoding="utf-8")

    # Pre-flight dict check
    spoken_json = vo_dir / "spoken.json"
    unk = check_dict(vo_script, spoken_json)
    if unk:
        raise RuntimeError(f"[{slug}] UNKNOWN WORDS in pocketsphinx dict: {unk}. Add overrides to {spoken_json}")

    raw_mp3 = in_dir / "vo_raw.mp3"
    synth_tts(spoken_txt.read_text(encoding="utf-8"), voice, raw_mp3, rate=rate, engine=engine)

    subprocess.run([sys.executable, str(TOOLS / "voice" / "trim.py"), str(raw_mp3), str(vo_dir)], check=True)
    trimmed_wav = vo_dir / "voiceover-trimmed.wav"
    words_json = vo_dir / "words.json"
    subprocess.run([sys.executable, str(TOOLS / "voice" / "align.py"), str(trimmed_wav), str(vo_script), str(words_json)], check=True)

    words = json.loads(words_json.read_text(encoding="utf-8"))
    dur = float(subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(trimmed_wav)]
    ).decode().strip())
    return {"slug": slug, "duration_sec": round(dur, 3), "word_count": len(words), "last_end": words[-1]["end"]}


def main():
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest="cmd", required=True)

    p_dict = sub.add_parser("check-dict")
    p_dict.add_argument("script")
    p_dict.add_argument("--spoken", default=None)

    p_aud = sub.add_parser("build-audio")
    p_aud.add_argument("slug")
    p_aud.add_argument("--voice", default="dossier_adam")
    p_aud.add_argument("--rate", default="-2%")
    p_aud.add_argument("--engine", default="kokoro", choices=["kokoro", "edge"])

    p_wm = sub.add_parser("fetch-wm")
    p_wm.add_argument("query")
    p_wm.add_argument("out_jpg")
    p_wm.add_argument("--min-width", type=int, default=800)

    args = ap.parse_args()
    if args.cmd == "check-dict":
        unk = check_dict(Path(args.script), Path(args.spoken) if args.spoken else None)
        print(json.dumps({"unknown": unk}, indent=2))
        sys.exit(1 if unk else 0)
    elif args.cmd == "build-audio":
        res = build_audio_for_slug(args.slug, voice=args.voice, rate=args.rate, engine=args.engine)
        print(json.dumps(res, indent=2))
    elif args.cmd == "fetch-wm":
        res = fetch_wikimedia(args.query, Path(args.out_jpg), min_width=args.min_width)
        print(json.dumps(res, indent=2))


if __name__ == "__main__":
    main()
