# Redacted_Dossier — Living Self-Evolving Studio Rules (v3.0)

> This file is automatically updated by `critic_qa.py` whenever a render scores below **9.7 / 10**, so defects never repeat across daily batches.

## 1. 100% Commercial-Safe Open-Source Stack
- **Word Timestamps & Silence Detection:** `SYSTRAN/faster-whisper` (MIT) / `pocketsphinx` OOV-safe aligner
- **Automated Pause / Retake Cutting:** `browser-use/video-use` + `00-setup/tools/voice/trim.py`
- **Pacing & Cut-Rhythm Rules:** `nateherkai/herk-edit-kit` + `00-setup/style_generator_v3.py` (5 rotating cut grammars)
- **Motion Graphics & Captions:** `heygen-com/hyperframes` + Remotion (`kit.tsx`, `kit_v2_upgrades.tsx`, `director_presets_v25.tsx`)
- **Procedural Foley SFX:** `Leonxlnx/earshot` + `00-setup/tools/make_sfx_dossier.py` (26 synthesized WAVs)
- **Commercial-Safe Depth & Subject Masking:**
  - `google-ai-edge/mediapipe` Selfie Segmentation (Apache-2.0)
  - `danielgatis/rembg` locked strictly to `-m u2net` (Apache-2.0)
  - `DepthAnything/Depth-Anything-V2` locked strictly to `Depth-Anything-V2-Small` (Apache-2.0)
- **TTS & Mastering:** Kokoro v1.0 `am_michael` (Apache-2.0) + warm documentary EQ + `-14 LUFS` normalization.

### Strictly Banned (Non-Commercial / Paid / Unlicensed)
- **NEVER use:** Paid ElevenLabs, `claude-video-effects`, `bria-rmbg`, or `Depth-Anything-V2` Base/Large/Giant.

## 2. Hard Quality & Anti-Factory Rules
1. **Native Full HD Floor:** Always render `1080x1920`, 30fps, `--scale 1 --crf 18 --image-format=jpeg --jpeg-quality=95` (never < 30 MB).
2. **Anti-Factory Cap:** Maximum **1 Short/day** at `7:30 PM IST` while under 1,000 subs (dedicated 24h Shorts seed window); combine top Part 1/2/3 Shorts into 1 weekly 8–10 min long-form documentary.
3. **Zero `"cached"` or `[VOICE:` Leaks:** Descriptions must always carry real Wikimedia Commons PD/CC-BY attributions and clean prose; captions must contain zero bracket tags.
4. **Viral Shorts Hook & Title Law:** Titles must be **<= 58 characters**, free of Wikipedia-style `(YYYY)` dates, end with `#Shorts`, and scripts should target **28–38 seconds** with a seamless loop ending.
4. **Anti-Saminess Rotation:** Never reuse >50% of `(cut_grammar, hook_move, palette_name, thumb_archetype)` within the last 3 episodes (`.style_history.json`).
5. **5–7 Episode Habit Retirement:** Every 5–7 episodes, retire the most repetitive visual habit in favor of a fresh graphic/transition mechanic.

## 3. Automated Critic QA Log (Auto-Appended on < 9.7 / 10)
