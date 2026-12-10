# Declassified Dossier Studio (v2.5)

**Zero-Cost Hybrid Cloud-to-Local Automated Video CI/CD Pipeline** for producing and publishing daily Full HD (`1080×1920`) investigative history Shorts & Reels.

Built with **Python, TypeScript, React, Remotion, FFmpeg, Kokoro TTS, Google Drive Sync, and YouTube Data API v3** — engineered to run 100% autonomously at **₹0/month** and **zero daily LLM token usage** on the local render node.

## System Architecture

```text
[08:30 AM IST — Cloud AI Scheduler]
  Researches 5 copyright-safe historical stories, verifies facts,
  assigns 5 distinct Visual Director Presets, and writes daily JSON
  to Google Drive -> 02_Daily_Episode_JSON_Batches/
          │
          ▼  (Google Drive for Desktop / rclone 64 MB chunked sync)
[08:45 AM IST — Local OS Scheduler (Zero LLM Tokens)]
  auto_studio_watcher.py detects new JSON batch
  ├── director_variation_v25.py  -> Enforces non-repeating camera/layout choreography
  ├── build_from_json.py         -> Kokoro multi-voice TTS + micro-foley (-14 LUFS)
  ├── Remotion (React/TSX)       -> Native 1080×1920, 30fps, CRF 18 (60–120 MB masters)
  ├── Drive Artifact Sync        -> Copies full HD MP4 + SRT + Thumbnail to 01_Ready_To_Post/
  └── youtube_auto_uploader.py   -> Streams 10 MB resumable chunks via YouTube Data API v3
                                    with SEO metadata, Wikimedia CC-BY credits & IST slots
```

## Key Engineering Problems Solved

- **Zero-Token Local Orchestration:** Separated cloud ideation from local deterministic execution. A native OS schedule (`StartWhenAvailable = true` for offline catch-up) runs pure Python daily without consuming IDE/agent LLM quotas.
- **Bypassed Cloud Upload Ceilings (~7 MB -> 120+ MB):** Replaced single-POST cloud uploads (which hit `HTTP 413` above ~7 MB) with local Drive sync / `rclone` (`--drive-chunk-size 64M`) and 10 MB resumable YouTube API streaming so Full HD CRF 18 masters never get downscaled or compressed.
- **Anti-Repetition Director Engine (`v2.5`):** Eliminated template fatigue across daily 5-video batches by rotating 5 Visual Director Presets (`NOIR_CORKBOARD`, `CIA_MICROFILM`, `TACTICAL_SATELLITE`, `ARCHIVE_NEWSPAPER`, `VAULT_BLUEPRINT`), 6 non-repeating camera moves, 5 shifting photo scale profiles (`58%`–`92%`), 4 caption styles, and custom React/SVG VFX (`RedPenCircle`, `TargetLockReticle`, `SplitCompareReveal`).
- **Production Stability Fixes:** Resolved React Rules-of-Hooks (#310) crashes in `kit.tsx` and `kit_v2_upgrades.tsx`, enforced idempotent batch tracking via `.processed_batches.json`, and configured persistent OAuth 2.0 refresh tokens.
- **Monetization & Compliance Guardrails:** Automated Wikimedia Commons PD/CC-BY attribution injection, `madeForKids=False`, and staggered IST publishing slots (`11:00`, `14:00`, `17:00`, `20:00`, `22:30` IST).

## Tech Stack

- **Video & Motion Engine:** Remotion, React, TypeScript, FFmpeg (`1080×1920`, CRF 18, AAC 192k, `-14 LUFS`)
- **Audio & Voice:** Kokoro v1.0 TTS (multi-voice acting), procedural micro-foley SFX
- **Automation & CI/CD:** Python 3, Windows Task Scheduler / cron, Google Drive Sync / `rclone`
- **Deployment API:** YouTube Data API v3 (`google-api-python-client`, OAuth 2.0 resumable uploads)

## Quick Start (Local Node)

```bash
# 1. Verify TypeScript & Python modules
cd 00-setup/engine && npx tsc --noEmit -p .
cd ../.. && python3 -m py_compile 00-setup/director_variation_v25.py auto_studio_watcher.py youtube_auto_uploader.py

# 2. Authenticate YouTube Data API v3 once (free 10,000 units/day)
pip install google-api-python-client google-auth-oauthlib google-auth-httplib2
python3 youtube_auto_uploader.py --auth-only

# 3. Run automated daily watcher
python3 auto_studio_watcher.py --drive-root "<PATH_TO_GEMINI_NEON_REELS>" --upload-youtube --publish-mode scheduled
```
