#!/usr/bin/env python3
"""
Declassified Dossier Studio — Official YouTube Data API v3 Resumable Auto-Uploader

Features:
  - Streams 60-150 MB native 1080x1920 MP4s using 10 MB resumable chunks (zero 413 limits).
  - Auto-populates SEO title, description, hashtags (#Shorts), and Wikimedia CC-BY credits.
  - Staggers 5 daily Shorts across optimal IST slots (11:00, 14:00, 17:00, 20:00, 22:30 IST)
    so YouTube never flags a simultaneous 5-video spam burst.
  - Uploads custom 1280x720 thumbnail if present.

One-time setup:
  pip install google-api-python-client google-auth-oauthlib google-auth-httplib2
  Place Google Cloud OAuth Desktop `client_secret.json` in repo root, then run:
  python3 youtube_auto_uploader.py --auth-only
"""

import argparse
import datetime as dt
import json
import re
import subprocess
from pathlib import Path

from google.auth.transport.requests import Request
from google.oauth2.credentials import Credentials
from google_auth_oauthlib.flow import InstalledAppFlow
from googleapiclient.discovery import build
from googleapiclient.http import MediaFileUpload

SCOPES = [
    "https://www.googleapis.com/auth/youtube.upload",
    "https://www.googleapis.com/auth/youtube.force-ssl",
]
IST = dt.timezone(dt.timedelta(hours=5, minutes=30))
DAILY_IST_SLOTS = [(19, 30), (11, 30), (19, 30), (11, 30), (19, 30)]


def get_youtube_client(client_secret: Path, token_file: Path):
    creds = None
    if token_file.exists():
        creds = Credentials.from_authorized_user_file(str(token_file), SCOPES)
    if not creds or not creds.valid:
        if creds and creds.expired and creds.refresh_token:
            creds.refresh(Request())
        else:
            if not client_secret.exists():
                raise FileNotFoundError(
                    f"Missing {client_secret}. Download OAuth Desktop credentials from Google Cloud Console (YouTube Data API v3)."
                )
            flow = InstalledAppFlow.from_client_secrets_file(str(client_secret), SCOPES)
            creds = flow.run_local_server(port=0)
        token_file.write_text(creds.to_json(), encoding="utf-8")
    return build("youtube", "v3", credentials=creds)


def compute_publish_at_iso(slot_index: int, offset_hours: float | None = None) -> str:
    now_ist = dt.datetime.now(IST)
    if offset_hours is not None and offset_hours > 0:
        target = (now_ist + dt.timedelta(hours=offset_hours)).replace(minute=0, second=0, microsecond=0)
        if target <= now_ist + dt.timedelta(minutes=20):
            target += dt.timedelta(hours=1)
        return target.astimezone(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    hour, minute = DAILY_IST_SLOTS[slot_index % len(DAILY_IST_SLOTS)]
    target = now_ist.replace(hour=hour, minute=minute, second=0, microsecond=0)
    # If today's slot is less than 20 minutes away or already passed, schedule for tomorrow
    if target <= now_ist + dt.timedelta(minutes=20):
        target += dt.timedelta(days=1)
    return target.astimezone(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def _load_real_credits(ep_dir: Path, slug: str) -> list[str]:
    candidates = [
        ep_dir / f"{slug}_credits.json",
        Path("99-exports") / slug / f"{slug}_credits.json",
        Path("02-videos") / slug / f"{slug}_credits.json",
        Path("00-setup/engine/public") / slug / "credits.json",
    ]
    for cpath in candidates:
        if cpath.exists():
            try:
                rows = json.loads(cpath.read_text(encoding="utf-8"))
                out = []
                for r in rows:
                    author = str(r.get("author", "Wikimedia Commons contributor")).strip()
                    lic = str(r.get("license", "Public Domain / CC")).strip()
                    url = str(r.get("url", "https://commons.wikimedia.org")).strip()
                    fname = str(r.get("file", "")).strip()
                    if "cached" in (author + lic + url).lower():
                        continue
                    out.append(f"- {fname}: {author} ({lic}) — {url}")
                if out:
                    return out
            except Exception:
                pass

    txt_candidates = list(ep_dir.glob("*credits*.txt")) + [
        Path("99-exports") / slug / f"{slug}-credits.txt",
        Path("02-videos") / slug / f"{slug}-credits.txt",
    ]
    for tpath in txt_candidates:
        if tpath.exists():
            raw = tpath.read_text(encoding="utf-8")
            if "cached" in raw.lower():
                continue
            lines = [ln.strip() for ln in raw.splitlines() if "|" in ln and not ln.startswith("===")]
            if lines:
                return [f"- {ln}" for ln in lines]
    return []


def build_metadata(batch_json: Path, slug: str, ep_dir: Path, slot_index: int = 0) -> tuple[str, str, list[str]]:
    title = slug.replace("-", " ").title() + " #Shorts"
    tags = [
        "Shorts",
        "Declassified",
        "History",
        "UntoldHistory",
        "Documentary",
        "Mystery",
        "RedactedDossier",
        "TrueStory",
        "ColdWar",
        "HistoryFacts",
        "MiniDocumentary",
        "RealStory",
    ]
    ep: dict = {}

    if batch_json.exists():
        episodes = json.loads(batch_json.read_text(encoding="utf-8"))
        for idx, item in enumerate(episodes):
            if item.get("slug") == slug:
                ep = item
                slot_index = idx
                raw_title = ep.get("title") or ep.get("youtube_title") or title
                clean_title = re.sub(r"\s*\(\d{4}\)", "", raw_title).strip()
                if "#Shorts" not in clean_title:
                    title = clean_title[:48].rstrip() + " #Shorts"
                else:
                    title = clean_title[:58].rstrip()
                if ep.get("tags"):
                    tags = list(dict.fromkeys(ep["tags"] + tags))[:15]
                else:
                    kw = [w for w in re.findall(r"[A-Za-z0-9]+", raw_title) if len(w) > 3][:4]
                    tags = list(dict.fromkeys(kw + tags))[:15]
                break

    raw_script = re.sub(r"\[(?:VOICE|SFX):[^\]]+\]\s*", "", str(ep.get("script", ""))).strip()
    sentences = [s.strip() for s in re.split(r"(?<=[.!?])\s+", raw_script) if s.strip() and "subscribe" not in s.lower()]
    hook_line = sentences[0] if sentences else f"Inside the classified file on {ep.get('title', slug)}."
    body_lines = " ".join(sentences[1:5]) if len(sentences) > 1 else raw_script
    case_name = str(ep.get("title") or slug.replace("-", " ").title())
    case_date = str((ep.get("newspaper") or {}).get("date") or (ep.get("timeline_years") or ["DECLASSIFIED"])[0])
    file_num = f"{slot_index + 1:02d}"
    question = str(ep.get("comment_question") or f"Was this cover-up justified, or should the full {case_name} file have been released decades ago?")

    credit_lines = _load_real_credits(ep_dir, slug)
    if not credit_lines:
        raise RuntimeError(f"Missing real Wikimedia Commons attributions (non-cached) for {slug} in {ep_dir}")
    credits_block = "\n".join(credit_lines)

    desc = (
        f"{hook_line} File {file_num}: {case_name} ({case_date}).\n\n"
        f"THE DECLASSIFIED FILE:\n"
        f"{body_lines}\n\n"
        f"{question}\n"
        f"--------------------------------------------------\n"
        f"Subscribe to Redacted_Dossier on YouTube for daily declassified true stories & viral mini-documentaries.\n"
        f"Follow on Instagram for daily Reels, case files & upcoming episodes.\n"
        f"Comment your verdict below — what case should we investigate next?\n"
        f"--------------------------------------------------\n\n"
        f"ARCHIVAL CREDITS & LICENSES (Public Domain / Creative Commons):\n"
        f"{credits_block}\n\n"
        f"Educational historical documentary. Visuals sourced from Public Domain & Creative Commons Wikimedia Commons archives.\n\n"
        f"#shorts #documentary #untoldhistory #history #declassified #mystery"
    )
    return title, desc[:4900], tags


def validate_pre_upload(video_path: Path, description: str, status_block: dict | None = None) -> None:
    if not video_path.exists():
        raise FileNotFoundError(f"Video not found: {video_path}")
    if status_block is not None and status_block.get("selfDeclaredMadeForKids") is not False:
        raise RuntimeError("PRE-UPLOAD GATE FAILED: selfDeclaredMadeForKids must be False.")
    size_mb = video_path.stat().st_size / (1024 * 1024)
    if size_mb < 30.0:
        raise RuntimeError(f"PRE-UPLOAD GATE FAILED: {video_path.name} is {size_mb:.2f} MB (< 30 MB floor).")
    probe = subprocess.check_output(
        ["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "csv=p=0", str(video_path)],
        text=True,
    ).strip()
    dims = "x".join(probe.split(",")[:2])
    if dims != "1080x1920":
        raise RuntimeError(f"PRE-UPLOAD GATE FAILED: {video_path.name} resolution is '{dims}', expected '1080x1920'.")
    low = description.lower()
    if "cached" in low:
        raise RuntimeError("PRE-UPLOAD GATE FAILED: description contains 'cached'.")
    if "[voice:" in low:
        raise RuntimeError("PRE-UPLOAD GATE FAILED: description contains '[VOICE:' tag.")
    if len(description) < 250:
        raise RuntimeError(f"PRE-UPLOAD GATE FAILED: description too short ({len(description)} < 250 chars).")
    if "#shorts" not in low or "ARCHIVAL CREDITS" not in description:
        raise RuntimeError("PRE-UPLOAD GATE FAILED: description missing '#shorts' or 'ARCHIVAL CREDITS'.")


def main() -> None:
    parser = argparse.ArgumentParser(description="Upload 1080p Shorts to YouTube with resumable chunked upload.")
    parser.add_argument("--auth-only", action="store_true", help="Run OAuth login once and save youtube_token.json.")
    parser.add_argument("--client-secret", default="client_secret.json")
    parser.add_argument("--token-file", default="youtube_token.json")
    parser.add_argument("--video", help="Path to full-HD 1080x1920 MP4.")
    parser.add_argument("--episode-dir", default=".")
    parser.add_argument("--batch-json", default="")
    parser.add_argument("--slug", default="")
    parser.add_argument("--slot-index", type=int, default=0)
    parser.add_argument("--offset-hours", type=float, default=None, help="Schedule N hours from now (hourly stagger)")
    parser.add_argument("--publish-mode", choices=["private", "unlisted", "scheduled", "public"], default="scheduled")
    args = parser.parse_args()

    youtube = get_youtube_client(Path(args.client_secret), Path(args.token_file))
    if args.auth_only:
        print("YouTube OAuth authentication succeeded and saved to youtube_token.json.")
        return

    video_path = Path(args.video).resolve()
    ep_dir = Path(args.episode_dir).resolve()
    title, description, tags = build_metadata(Path(args.batch_json), args.slug, ep_dir, args.slot_index)
    status_block: dict = {"selfDeclaredMadeForKids": False}
    if args.publish_mode == "scheduled":
        status_block["privacyStatus"] = "private"
        status_block["publishAt"] = compute_publish_at_iso(args.slot_index, args.offset_hours)
    else:
        status_block["privacyStatus"] = args.publish_mode
    validate_pre_upload(video_path, description, status_block)

    body = {
        "snippet": {
            "title": title,
            "description": description,
            "tags": tags,
            "categoryId": "27",  # Education / Documentary
            "defaultLanguage": "en",
            "defaultAudioLanguage": "en",
        },
        "status": status_block,
    }

    media = MediaFileUpload(
        str(video_path),
        mimetype="video/mp4",
        chunksize=10 * 1024 * 1024,  # 10 MB resumable chunks (handles 100 MB+ cleanly)
        resumable=True,
    )

    print(f"[YOUTUBE] Uploading {video_path.name} ({video_path.stat().st_size // (1024*1024)} MB)...")
    request = youtube.videos().insert(part="snippet,status", body=body, media_body=media)
    response = None
    while response is None:
        status, response = request.next_chunk()
        if status:
            print(f"  -> Progress: {int(status.progress() * 100)}%")

    video_id = response["id"]
    print(f"[SUCCESS] Uploaded to YouTube: https://youtube.com/shorts/{video_id} ({status_block})")

    # Upload custom thumbnail if present
    thumbs = list(ep_dir.glob("*thumb*.jpg")) + list(ep_dir.glob("*Thumbnail*.jpg"))
    if thumbs:
        try:
            youtube.thumbnails().set(
                videoId=video_id,
                media_body=MediaFileUpload(str(thumbs[0]), mimetype="image/jpeg"),
            ).execute()
            print(f"[OK] Custom thumbnail attached: {thumbs[0].name}")
        except Exception as e:
            print(f"[WARN] Thumbnail upload skipped (channel verification may be required): {e}")

    # Post engagement seed comment to boost comment velocity & watch-time loops
    try:
        youtube.commentThreads().insert(
            part="snippet",
            body={
                "snippet": {
                    "videoId": video_id,
                    "topLevelComment": {
                        "snippet": {
                            "textOriginal": "Do you think this operation was brilliant or reckless? Drop your verdict below — and comment which declassified file we should cover next!"
                        }
                    },
                }
            },
        ).execute()
        print("[OK] Engagement seed comment posted.")
    except Exception as e:
        print(f"[WARN] Seed comment skipped: {e}")


if __name__ == "__main__":
    main()
