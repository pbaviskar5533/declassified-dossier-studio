#!/usr/bin/env python3
"""
Redacted_Dossier — Official Instagram Graph API Resumable Reels Uploader

Uploads native 1080x1920 MP4s directly from local disk via Meta's resumable
rupload.facebook.com endpoint (zero public video URL required).

One-time setup:
  Save credentials in `instagram_token.json` (gitignored):
  {
    "ig_user_id": "YOUR_IG_BUSINESS_ACCOUNT_ID",
    "access_token": "YOUR_LONG_LIVED_ACCESS_TOKEN"
  }
  Or run: python instagram_auto_uploader.py --setup --ig-user-id <ID> --access-token <TOKEN>
"""
from __future__ import annotations

import argparse
import json
import re
import subprocess
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

GRAPH_BASE = "https://graph.facebook.com/v21.0"
RUPLOAD_BASE = "https://rupload.facebook.com/ig-api-uploads/v21.0"


def _http_json(url: str, method: str = "GET", data: dict | None = None, headers: dict | None = None) -> dict:
    hdrs = headers or {}
    body = None
    if data is not None:
        body = urllib.parse.urlencode(data).encode("utf-8")
        hdrs.setdefault("Content-Type", "application/x-www-form-urlencoded")
    req = urllib.request.Request(url, data=body, headers=hdrs, method=method)
    try:
        with urllib.request.urlopen(req, timeout=60) as resp:
            return json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as exc:
        err_body = exc.read().decode("utf-8", errors="replace")
        raise RuntimeError(f"Instagram Graph API error {exc.code}: {err_body}") from exc


def build_ig_caption(batch_json: Path, slug: str) -> str:
    title = slug.replace("-", " ").title()
    script = ""
    if batch_json.exists():
        data = json.loads(batch_json.read_text(encoding="utf-8"))
        eps = data if isinstance(data, list) else [data]
        ep = next((e for e in eps if e.get("slug") == slug), {})
        title = str(ep.get("title") or title)
        script = re.sub(r"\[(?:VOICE|SFX):[^\]]+\]\s*", "", str(ep.get("script", ""))).strip()
    sentences = [s.strip() for s in re.split(r"(?<=[.!?])\s+", script) if s.strip() and "subscribe" not in s.lower()]
    hook = sentences[0] if sentences else title
    summary = " ".join(sentences[1:3])
    return (
        f"{hook}\n\n"
        f"{summary}\n\n"
        f"Save this reel & follow @Redacted_Dossier for daily declassified true stories.\n"
        f"Comment your verdict below!\n\n"
        f"#reels #history #declassified #untoldhistory #mystery #documentary"
    )[:2100]


def validate_video(video_path: Path) -> int:
    if not video_path.exists():
        raise FileNotFoundError(f"Video not found: {video_path}")
    size = video_path.stat().st_size
    if size < 30 * 1024 * 1024:
        raise RuntimeError(f"IG PRE-UPLOAD GATE FAILED: {video_path.name} is {size / (1024*1024):.1f} MB (< 30 MB).")
    probe = subprocess.check_output(
        ["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "csv=p=0", str(video_path)],
        text=True,
    ).strip()
    if "x".join(probe.split(",")[:2]) != "1080x1920":
        raise RuntimeError(f"IG PRE-UPLOAD GATE FAILED: resolution '{probe}' != '1080x1920'.")
    return size


def upload_reel(ig_user_id: str, access_token: str, video_path: Path, caption: str) -> str:
    file_size = validate_video(video_path)

    # 1. Create resumable REELS container
    init_res = _http_json(
        f"{GRAPH_BASE}/{ig_user_id}/media",
        method="POST",
        data={
            "media_type": "REELS",
            "upload_type": "resumable",
            "caption": caption,
            "share_to_feed": "true",
            "access_token": access_token,
        },
    )
    container_id = init_res["id"]
    print(f"[INSTAGRAM] Created Reels container {container_id} ({file_size // (1024*1024)} MB)...")

    # 2. Upload local MP4 bytes directly to rupload.facebook.com
    raw_bytes = video_path.read_bytes()
    req = urllib.request.Request(
        f"{RUPLOAD_BASE}/{container_id}",
        data=raw_bytes,
        headers={
            "Authorization": f"OAuth {access_token}",
            "offset": "0",
            "file_size": str(file_size),
            "Content-Type": "application/octet-stream",
        },
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=300) as resp:
        up_res = json.loads(resp.read().decode("utf-8"))
    if not up_res.get("success"):
        raise RuntimeError(f"Instagram binary upload failed: {up_res}")
    print("[INSTAGRAM] Binary upload complete, waiting for processing...")

    # 3. Poll container status until FINISHED
    for _ in range(30):
        st = _http_json(
            f"{GRAPH_BASE}/{container_id}?fields=status_code&access_token={urllib.parse.quote(access_token)}"
        )
        code = st.get("status_code")
        if code == "FINISHED":
            break
        if code == "ERROR":
            raise RuntimeError(f"Instagram processing error: {st}")
        time.sleep(5)

    # 4. Publish Reel
    pub_res = _http_json(
        f"{GRAPH_BASE}/{ig_user_id}/media_publish",
        method="POST",
        data={"creation_id": container_id, "access_token": access_token},
    )
    media_id = pub_res["id"]
    print(f"[SUCCESS] Published Instagram Reel: media_id={media_id}")
    return media_id


def main() -> None:
    ap = argparse.ArgumentParser(description="Upload 1080x1920 MP4s to Instagram Reels via Graph API.")
    ap.add_argument("--token-file", default="instagram_token.json")
    ap.add_argument("--setup", action="store_true", help="Save ig_user_id and access_token to instagram_token.json")
    ap.add_argument("--ig-user-id", default="")
    ap.add_argument("--access-token", default="")
    ap.add_argument("--video", default="")
    ap.add_argument("--batch-json", default="")
    ap.add_argument("--slug", default="")
    args = ap.parse_args()

    tpath = Path(args.token_file)
    if args.setup:
        if not args.ig_user_id or not args.access_token:
            raise SystemExit("Pass --ig-user-id and --access-token with --setup.")
        tpath.write_text(json.dumps({"ig_user_id": args.ig_user_id, "access_token": args.access_token}, indent=2), encoding="utf-8")
        print(f"Saved Instagram credentials to {tpath}")
        return

    if not tpath.exists():
        raise FileNotFoundError(f"Missing {tpath}. Run --setup with your Meta Graph API IG User ID & Access Token.")

    creds = json.loads(tpath.read_text(encoding="utf-8"))
    caption = build_ig_caption(Path(args.batch_json), args.slug)
    upload_reel(creds["ig_user_id"], creds["access_token"], Path(args.video).resolve(), caption)


if __name__ == "__main__":
    main()
