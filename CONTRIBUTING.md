# Contributing to Declassified Dossier Studio (ASVPDE v1.0)

Thank you for helping improve the autonomous documentary studio!

## Core Quality & Monetization Standards
Every episode, Remotion scene, or automation pull request must follow these rules:

1. **YouTube Partner Program (YPP) & Copyright Safety**
   - Use **only** verified Public Domain, CC0, CC-BY media, or original procedural Remotion art.
   - Log source URL, author, and license in the episode's `credits.txt`.
   - Zero copyrighted music, unedited third-party video clips, or watermarks.
   - Keep language advertiser-friendly (no graphic gore, profanity, hate speech, or unverified medical claims).

2. **9:16 Safe-Zone & Single-Master Standard**
   - Render **one** `9:16` (`1080x1920`) master per episode for both YouTube Shorts and Instagram Reels.
   - Keep burned-in kinetic captions inside the safe zone (exclude top 15%, bottom 25%, and right 18% UI overlays).

3. **ASVPDE Critic Gate**
   - Run `python asvpde/asvpde_engine.py emit` before opening a PR to verify all run contracts validate cleanly (`>= 85/100`).
   - Never commit `.mp4` renders, `node_modules/`, `.env`, or OAuth credentials.
