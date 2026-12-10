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
from pathlib import Path

from google.auth.transport.requests import Request
from google.oauth2.credentials import Credentials
from google_auth_oauthlib.flow import InstalledAppFlow
from googleapiclient.discovery import build
from googleapiclient.http import MediaFileUpload

SCOPES = ["https://www.googleapis.com/auth/youtube.upload"]
IST = dt.timezone(dt.timedelta(hours=5, minutes=30))
DAILY_IST_SLOTS = [(11, 0), (14, 0), (17, 0), (20, 0), (22, 30)]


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


def compute_publish_at_iso(slot_index: int) -> str:
    now_ist = dt.datetime.now(IST)
    hour, minute = DAILY_IST_SLOTS[slot_index % len(DAILY_IST_SLOTS)]
    target = now_ist.replace(hour=hour, minute=minute, second=0, microsecond=0)
    # If today's slot is less than 20 minutes away or already passed, schedule for tomorrow
    if target <= now_ist + dt.timedelta(minutes=20):
        target += dt.timedelta(days=1)
    return target.astimezone(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def build_metadata(batch_json: Path, slug: str, ep_dir: Path) -> tuple[str, str, list[str]]:
    title = slug.replace("-", " ").title() + " #Shorts"
    desc = "Declassified true-story archive. Subscribe for daily dossiers.\n\n#Shorts #History #Declassified"
    tags = ["Shorts", "Declassified", "History", "TrueStory", "Documentary"]

    if batch_json.exists():
        episodes = json.loads(batch_json.read_text(encoding="utf-8"))
        for ep in episodes:
            if ep.get("slug") == slug:
                raw_title = ep.get("title") or ep.get("youtube_title") or title
                title = (raw_title[:90] + " #Shorts") if "#Shorts" not in raw_title else raw_title[:100]
                if ep.get("tags"):
                    tags = list(dict.fromkeys(ep["tags"] + ["Shorts"]))[:15]
                break

    meta_txts = list(ep_dir.glob("*Metadata*.txt")) + list(ep_dir.glob("*credits*.txt"))
    if meta_txts:
        desc = meta_txts[0].read_text(encoding="utf-8")[:4800]

    return title, desc, tags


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
    parser.add_argument("--publish-mode", choices=["private", "unlisted", "scheduled", "public"], default="scheduled")
    args = parser.parse_args()

    youtube = get_youtube_client(Path(args.client_secret), Path(args.token_file))
    if args.auth_only:
        print("YouTube OAuth authentication succeeded and saved to youtube_token.json.")
        return

    video_path = Path(args.video).resolve()
    ep_dir = Path(args.episode_dir).resolve()
    title, description, tags = build_metadata(Path(args.batch_json), args.slug, ep_dir)

    status_block: dict = {"selfDeclaredMadeForKids": False}
    if args.publish_mode == "scheduled":
        status_block["privacyStatus"] = "private"
        status_block["publishAt"] = compute_publish_at_iso(args.slot_index)
    else:
        status_block["privacyStatus"] = args.publish_mode

    body = {
        "snippet": {
            "title": title,
            "description": description,
            "tags": tags,
            "categoryId": "27",  # Education / Documentary
            "defaultLanguage": "en",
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


if __name__ == "__main__":
    main()
