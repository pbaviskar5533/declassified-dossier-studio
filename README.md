<div align="center">

# 🎬 Declassified Dossier Studio (v2.5)

**Autonomous, Zero-Token, Zero-API-Cost Documentary Shorts Engine**  
*From Cloud AI Story Batch → 2.5D AI-Cutout Remotion Master (`1080×1920`, CRF 18) → Google Drive → Staggered YouTube Shorts Auto-Publisher.*

[![Engine](https://img.shields.io/badge/Remotion-v4_1080x1920-0B84F3?style=for-the-badge&logo=react)](00-setup/engine/src/styles/dossier/kit_v2_upgrades.tsx)
[![Voice](https://img.shields.io/badge/Kokoro_v1.0-Multi--Voice_TTS-7C3AED?style=for-the-badge)](00-setup/tools/voice/align.py)
[![Depth](https://img.shields.io/badge/rembg_u2net-2.5D_AI_Cutouts-10B981?style=for-the-badge)](00-setup/tools/build_from_json.py)
[![Cost](https://img.shields.io/badge/LLM_%26_Render_Cost-₹0_Per_Video-F59E0B?style=for-the-badge)](#zero-token-daily-automation)
[![YouTube](https://img.shields.io/badge/YouTube_Data_API-Resumable_v3-FF0000?style=for-the-badge&logo=youtube)](youtube_auto_uploader.py)

</div>

---

## 📸 Real Rendered Outputs (1080×1920 Master & 1280×720 Thumbnails)

Every frame below is rendered locally at **native Full HD (`1080×1920`, 30fps, `--scale 1 --crf 18`)** using **verified Wikimedia Commons PD/CC-BY archives**, **2.5D `rembg` foreground cutouts**, **procedural foley**, and **kinetic redaction-tape captions**:

### Live Rendered `9:16` Frames (`1965-nanda-devi-plutonium` — 85.83 MB Master)

| Hook & 2.5D Parallax Card (`frame 95`) | Stat Callout & Timeline Scrubber (`frame 860`) |
| :---: | :---: |
| <img src="docs/assets/frame_nanda_hook.jpg" width="320" alt="1965 Nanda Devi Hook Frame"/> | <img src="docs/assets/frame_nanda_stat.jpg" width="320" alt="1965 Nanda Devi Stat Frame"/> |
| *`ParallaxCard25D` + `RedactionReveal` + `DossierCaptionStrip`* | *`StatCalloutCard` + `TimelineScrubber` + `WorldCam3D`* |

### High-CTR `1280×720` Custom Thumbnails (`generate_thumb`)

| | |
| :---: | :---: |
| <img src="docs/assets/thumb_nanda_devi.jpg" width="420" alt="Nanda Devi Plutonium Thumbnail"/><br/>**1965 Nanda Devi Plutonium** | <img src="docs/assets/thumb_arkhipov.jpg" width="420" alt="Vasili Arkhipov B-59 Thumbnail"/><br/>**1962 Arkhipov Submarine B-59** |
| <img src="docs/assets/thumb_db_cooper.jpg" width="420" alt="D.B. Cooper Thumbnail"/><br/>**1971 D.B. Cooper Hijacking** | <img src="docs/assets/thumb_petrov.jpg" width="420" alt="Stanislav Petrov Thumbnail"/><br/>**1983 Petrov Doomsday False Alarm** |

---

## 🧠 Multiversal Architecture: Zero-Token Cloud-to-Local Pipeline

All creative ideation happens once in **Gemini (8:30 AM IST)** in the cloud. Everything on your PC — **preset rotation, Wikimedia sourcing, 2.5D depth separation, TTS, forced alignment, foley synthesis, Full HD rendering, Drive sync, and YouTube scheduling** — runs **100% deterministically with zero Antigravity LLM tokens**.

```mermaid
flowchart LR
    A["Cloud Gemini (8:30 AM IST)<br/>Generates 5-Episode JSON Batch"] -->|"Google Drive Sync"| B["02_Daily_Episode_JSON_Batches/"]
    B -->|"OS Scheduler (8:45 AM IST)<br/>StartWhenAvailable = true"| C["auto_studio_watcher.py"]
    C -->|"Rotate 5 Presets"| D["director_variation_v25.py<br/>Anti-Repetition Engine"]
    D --> E["build_from_json.py<br/>--scale 1 --crf 18"]
    E -->|"1080x1920 MP4 + Thumb + Credits"| F["01_Ready_To_Post/<slug>/"]
    F -->|"10 MB Resumable Chunks"| G["youtube_auto_uploader.py<br/>YouTube Data API v3"]
    G --> H["5 Staggered IST Slots<br/>11:00 | 14:00 | 17:00 | 20:00 | 22:30"]
```

---

## 🎨 v2.5 Visual Engine & Anti-Repetition Matrix

To prevent algorithmic fatigue across 5 daily Shorts, [`director_variation_v25.py`](00-setup/director_variation_v25.py) deterministically assigns a **unique Visual Director Preset**, **5 non-repeating camera moves**, **shifting photo scales (`58%–92%`)**, and **signature VFX** to every episode in the batch:

```mermaid
flowchart TB
    subgraph PRESETS["5 Rotating Visual Director Presets (director_presets_v25.tsx)"]
        P1["NOIR_CORKBOARD<br/>Warm Evidence Desk + Crimson Pin"]
        P2["CIA_MICROFILM<br/>Cold Cyan Archive + Film Grain"]
        P3["TACTICAL_SATELLITE<br/>Recon Grid + TargetLockReticle"]
        P4["ARCHIVE_NEWSPAPER<br/>Halftone Print + HighlighterSwipe"]
        P5["VAULT_BLUEPRINT<br/>Classified Cyanotype + RedactionReveal"]
    end
    subgraph VFX["v2.5 Remotion Components (kit_v2_upgrades.tsx)"]
        V1["WorldCam3D<br/>perspective(1200px) + rx/ry Tilt + Rack Focus"]
        V2["ParallaxCard25D<br/>Dual-Plane rembg u2net Foreground Cutout"]
        V3["StatCalloutCard & TimelineScrubber<br/>Vox/ColdFusion Data Pop-Ups"]
        V4["RedPenCircle & SplitCompareReveal<br/>Hand-Drawn Ink + Before/After Wipe"]
    end
    PRESETS --> VFX
```

---

## 🔊 4-Layer Audio & Self-Healing Alignment Stack

```mermaid
sequenceDiagram
    participant S as Script ([VOICE:...] tags)
    participant K as Kokoro v1.0 TTS
    participant T as trim.py (Pause Pruner)
    participant A as align.py (Pocketsphinx + Auto-OOV)
    participant F as make_sfx_dossier.py + mix.py
    S->>K: Multi-voice synthesis (dossier_uk / thriller / adam / female)
    K->>T: Raw WAV -> prune dead air > 0.25s
    T->>A: Trimmed WAV -> auto-ARPAbet for OOV proper nouns
    A->>F: Word-level timestamps (words.json) -> DossierCaptionStrip
    F->>F: Layer Voice + Drone + Riser + Subhit + Marker/Shutter/Redaction (-14 LUFS)
```

- **Self-Healing OOV Alignment ([`align.py`](00-setup/tools/voice/align.py)):** Unseen names and locations (e.g., `Nanda`, `Devi`, `Pokhran`) automatically receive deterministic ARPAbet phoneme mappings (with proportional-duration fallback) so unattended 8:45 AM runs never crash.
- **Procedural Foley Pack ([`make_sfx_dossier.py`](00-setup/tools/make_sfx_dossier.py)):** Synthesizes 26 studio WAVs locally at 48 kHz (`drone`, `riser`, `subhit`, `marker`, `shutter`, `redaction`, `whoosh_deep`, `stamp`, `string`, `pen`, `key0..3`, `carriage`).

---

## 🛡️ Hard Quality Floor & YouTube Monetization Safeguards

| Safeguard | Enforcement in Code | Verified Result |
| :--- | :--- | :--- |
| **Native Full HD Floor** | `build_from_json.py --scale 1 --crf 18 --image-format=jpeg --jpeg-quality=95` | `1080×1920`, `30fps`, `85.83 MB` (`1965-nanda-devi-plutonium_9x16.mp4`) |
| **Copyright / YPP Safety** | Wikimedia Commons PD/CC-BY fetcher + `<slug>-credits.txt` in YouTube description | Full author + license attribution per image |
| **Kids & Spam Compliance** | `selfDeclaredMadeForKids: False` + 5 staggered IST publish slots | `11:00`, `14:00`, `17:00`, `20:00`, `22:30` IST |
| **Duplicate Prevention** | `.processed_batches.json` state tracking + `StartWhenAvailable = true` | Zero duplicate renders or uploads |
| **Secret Isolation** | `.gitignore` blocks `client_secret.json`, `youtube_token.json`, `*.mp4`, `*.onnx` | Clean repository history |

---

## ⚡ Quickstart & Manual Run

### 1. Prerequisites
```powershell
cd 00-setup/engine
npm install
npx tsc --noEmit -p .

cd ../..
pip install google-api-python-client google-auth-oauthlib google-auth-httplib2 rembg onnxruntime
```

### 2. One-Time YouTube OAuth Setup
1. Enable **YouTube Data API v3** in Google Cloud Console and download your **OAuth 2.0 Desktop App** JSON as `client_secret.json` in the repo root.
2. Run once to generate `youtube_token.json`:
   ```powershell
   python youtube_auto_uploader.py --auth-only
   ```

### 3. Run Watcher On Demand (Zero LLM Tokens)
```powershell
python auto_studio_watcher.py --drive-root "G:\My Drive\Gemini Neon Reels" --upload-youtube --publish-mode private
```
*(Flip `--publish-mode private` → `--publish-mode scheduled` in [`00-setup/tools/run_daily_studio.cmd`](00-setup/tools/run_daily_studio.cmd) once your Google Cloud OAuth app is published.)*

---

## 📁 Repository Map

```text
declassified-dossier-studio/
├── auto_studio_watcher.py             # Daily Drive watcher -> variation -> build -> Drive -> YouTube
├── youtube_auto_uploader.py           # Resumable 10 MB chunked YouTube Data API v3 uploader
├── docs/assets/                       # Verified 1080x1920 rendered frames & 1280x720 thumbnails
└── 00-setup/
    ├── director_variation_v25.py      # Anti-repetition preset, camera & VFX scheduler
    ├── engine/src/styles/dossier/
    │   ├── kit.tsx                    # Core Remotion desk, film grain, map, caption primitives
    │   ├── kit_v2_upgrades.tsx        # WorldCam3D, ParallaxCard25D, StatCalloutCard, RedactionReveal
    │   └── director_presets_v25.tsx   # 5 Visual Director Presets + RedPenCircle / TargetLockReticle
    └── tools/
        ├── build_from_json.py         # Full JSON -> Wikimedia + rembg + Kokoro + Remotion pipeline
        ├── make_sfx_dossier.py        # Procedural 48 kHz foley synthesizer (26 WAVs)
        ├── mix.py                     # 4-layer audio mixer (-14 LUFS)
        ├── run_daily_studio.cmd       # Windows Task Scheduler 8:45 AM IST launcher
        └── voice/align.py             # Self-healing pocketsphinx forced aligner (auto-OOV)
```
