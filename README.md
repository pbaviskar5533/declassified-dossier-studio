# Declassified Dossier Studio (`ASVPDE v1.0`)

**An Autonomous, \$0-Render-Cost Viral Documentary Engine for YouTube Shorts & Instagram Reels — from Historical Topic Research to Remotion Motion Graphics, Critic QA Gate, Local Desktop Control Center, and Daily Scheduled Publishing.**

[![License: MIT](https://img.shields.io/badge/License-MIT-crimson.svg)](LICENSE)
[![Engine: Remotion + React](https://img.shields.io/badge/Render-Remotion%20%2B%20FFmpeg-blue.svg)](#3-architecture--end-to-end-flow)
[![AI System: ASVPDE v1.0](https://img.shields.io/badge/Pipeline-ASVPDE%20v1.0-red.svg)](#4-asvpde-v10-self-improving-pipeline)
[![Monetization: YPP Safe](https://img.shields.io/badge/YouTube-Monetization%20%26%20Copyright%20Safe-brightgreen.svg)](#6-youtube-monetization--copyright-compliance)

---

## Why This Project Exists

Most AI video tools either spit out generic CapCut slideshows (which get flagged by YouTube's **Reused Content** policy) or burn \$50–\$200/month on ElevenLabs + Runway + cloud SaaS editors.

**Declassified Dossier Studio** flips that model:
- **\$0 Local Video Rendering:** Combines **Edge-TTS** neural narration, **PocketSphinx** word-level forced alignment, **NumPy procedural foley SFX**, verified **Public Domain / Creative Commons** archival imagery, and a custom **Remotion (`1080x1920`)** archival desk camera engine running locally on your machine.
- **Single-Master Cross-Platform Reuse:** Renders **one** `9:16` vertical master MP4 per episode — reused seamlessly across **YouTube Shorts** and **Instagram Reels** (cutting render time and AI quota in half).
- **ASVPDE v1.0 Quality Ratchet:** Every script is scored against a strict **100-Point Adversarial Critic Gate** before rendering (`Score >= max(85, PrevScore + 1)`), with persistent `STRATEGY_MEMORY.json` and closed-loop telemetry optimization.
- **Full A–Z Desktop Control Center (`http://127.0.0.1:8765`):** Inspect every video in an in-browser player, queue MP4s to Google Drive with automatic rate-limit retries, log post-publish analytics (`CTR`, `30s Retention`, `APV`, `Shares`), and trigger daily **10:00 AM IST** automated publishing via Zapier.

---

## Table of Contents

1. [System Capabilities at a Glance](#1-system-capabilities-at-a-glance)
2. [Architecture & End-to-End Flow](#2-architecture--end-to-end-flow)
3. [ASVPDE v1.0 Self-Improving Pipeline](#3-asvpde-v10-self-improving-pipeline)
4. [Shipped Episode Examples (Real Outputs)](#4-shipped-episode-examples-real-outputs)
5. [A–Z Local Control Center Dashboard](#5-az-local-control-center-dashboard)
6. [YouTube Monetization & Copyright Compliance](#6-youtube-monetization--copyright-compliance)
7. [Quickstart Installation](#7-quickstart-installation)
8. [Repository Structure](#8-repository-structure)
9. [Credits & License](#9-credits--license)

---

## 1. System Capabilities at a Glance

| Layer | Technology | Cost | Purpose |
| :--- | :--- | :--- | :--- |
| **Research & Hooks** | `asvpde/` + Competitor Corpus | Pro / LLM Quota | Extracts outlier hooks, loop structure & retention beats |
| **Narration & Timing** | `edge-tts` + `pocketsphinx` + `mix.py` | **\$0 (Local)** | Crisp `-16.5 LUFS` voiceover, word timestamps & procedural SFX |
| **Motion Graphics** | **Remotion** (`WorldCam`, `DossierCaptionStrip`) | **\$0 (Local)** | Continuous 1-world archival desk camera + safe-zone kinetic captions |
| **QA Ratchet Gate** | `asvpde_engine.py` (100-pt rubric) | **\$0 (Local)** | Blocks weak hooks, dead 5s spans, or UI-clipped captions |
| **A–Z Control UI** | Python HTTP Server + Web Dashboard (`:8765`) | **\$0 (Local)** | Preview MP4s, manage Drive queue, log telemetry, build prompts |
| **Cloud Staging & Publish** | `sync_to_youtube_queue.ps1` + Zapier (`10 AM IST`) | Free Tier / Plan | Picks next MP4 daily, applies SEO `#tags` + CTA, archives to `Published` |

---

## 2. Architecture & End-to-End Flow

```mermaid
flowchart TD
    A["1. Viral Topic Discovery\n(Outlier Ratio >= 3.0x)"] --> B["2. Script & Loop Engineering\n(0-3s Hook + Micro-Loops)"]
    B --> C{"3. ASVPDE Critic Gate\nScore >= 85/100?"}
    C -- "Rejected (<85)" --> B
    C -- "Approved (97/100)" --> D["4. Local Media Assembly ($0)\nEdge-TTS + Forced Alignment + NumPy SFX"]
    D --> E["5. Remotion 1080x1920 Render\nContinuous Desk Cam + Safe-Zone Captions"]
    E --> F["6. Local Control Center (:8765)\nIn-Browser QA + Telemetry + Metadata"]
    F --> G["7. Google Drive Staging\n(YouTube Daily Queue)"]
    G --> H["8. Daily 10:00 AM IST Publisher\nAuto SEO Title, Tags, License & Subscribe CTA"]
    H --> I["YouTube Shorts + Instagram Reels"]
    H --> J["Auto-Move File -> YouTube Published Archive"]
    I --> K["9. Stage-6 Telemetry Optimizer\nCTR / 30s Retention / APV -> Updates Strategy Memory"]
    K --> A
```

---

## 3. ASVPDE v1.0 Self-Improving Pipeline

The **Autonomous Self-Improving Video Production & Distribution Engine (`asvpde/`)** treats video growth as a measurable control loop:

$$J(V_t) = w_1(\text{CTR}) + w_2(\text{APV}) + w_3(\text{30s Retention}) + w_4(\text{Share/Save Velocity}) + w_5(\text{Sub/Follow Conversion})$$

```mermaid
flowchart LR
    DNA["CHANNEL_DNA.json\nBrand + YPP Compliance"] --> ENG["asvpde_engine.py"]
    MEM["STRATEGY_MEMORY.json\nProven Hooks + Anti-Patterns"] --> ENG
    QTA["QUOTA_GOVERNOR.json\nSingle 9:16 Master + Daily Cap"] --> ENG
    ENG --> RUNS["asvpde/runs/*.json\nDeterministic Production Contracts"]
    RUNS --> TEL["TELEMETRY_LOG.json\nT+6h / T+24h / T+72h / T+7d"]
    TEL -->|"python asvpde_engine.py optimize"| MEM
```

### Diagnostic Attribution Matrix (Closed-Loop Optimizer)
Run `python asvpde/asvpde_engine.py optimize` after logging metrics in the Dashboard:
- **Low CTR + High APV** → Packaging bottleneck (triggers A/B title/thumbnail swap).
- **High CTR + Steep 0–30s Drop** → Hook mismatch (tightens 0–5s payoff, logs anti-pattern).
- **High 30s Retention + Mid-Video Drop** → Pacing deficit (increases pattern interrupts to `2.0–3.5s`).
- **High APV + Low Shares/Saves** → Utility/emotion deficit (sharpens closing debate question).

---

## 4. Shipped Episode Examples (Real Outputs)

Six full episodes produced and audited at **97/100** inside [`asvpde/runs/`](asvpde/runs/):

| Episode Slug | Viral Title | 0–3s Hook Mechanic | QA Score |
| :--- | :--- | :--- | :---: |
| `1962-arkhipov-b59` | *Two Men Voted YES to Launch a Nuke. One Man Said No.* | Binary life-or-death vote (zero dates/names in 0–3s) | `97/100` |
| `1971-nagarwala-heist` | *He Faked the PM's Voice and Walked Out With ₹60 Lakh* | Everyday prop + impossible institutional heist | `97/100` |
| `1941-agent-silver` | *The Indian Spy Paid by Hitler, Stalin, Japan & Britain* | Contradiction payoff across 5 rival empires | `97/100` |
| `1978-markov-umbrella` | *Murdered on a London Bridge by a Poisoned Umbrella* | Visceral street prop + forensic reveal | `97/100` |
| `1943-operation-mincemeat` | *How a Dead Homeless Man & Fake Fiancée Fooled Hitler* | Dark irony intelligence deception | `97/100` |
| `1995-purulia-arms-drop` | *The Night Rifles Rained Over Bengal — And He Walked Free* | Aviation mystery + unresolved escape | `97/100` |

---

## 5. A–Z Local Control Center Dashboard

Launch locally via [`Launch Studio Dashboard.bat`](Launch%20Studio%20Dashboard.bat) (or [`dashboard/server.py`](dashboard/server.py)) at `http://127.0.0.1:8765`:

1. **Command Center:** Live KPIs (`Episodes`, `Drive Queue`, `Published Archive`, `QA Gate`), 1-click queue sync, and upcoming 10:00 AM IST upload rotation.
2. **Videos & Packaging:** Stream local `.mp4` renders directly in an HTML5 Range-enabled modal, copy titles/descriptions, and inspect A/B hooks.
3. **Drive Queue & Schedule:** Inspect `YouTube Daily Queue` vs `YouTube Published` and move items cleanly with confirmation.
4. **ASVPDE AI, Quota & Telemetry:** Inspect `QUOTA_GOVERNOR.json`, log post-publish `T+6h`–`T+7d` stats, and trigger the Stage-6 optimizer.
5. **New Video Brief:** Generate quota-governed episode briefs with a single click.

---

## 6. YouTube Monetization & Copyright Compliance

Built-in rules inside [`asvpde/CHANNEL_DNA.json`](asvpde/CHANNEL_DNA.json) ensure every Short stays safe from demonetization or copyright strikes:
- **Anti-Reused-Content Architecture:** Original scripts, synthesized narration, bespoke React/Remotion motion graphics, burned-in safe-zone captions, and procedural sound design — never raw slideshows or unedited clips.
- **Verified Media Licensing:** Only Public Domain / CC0 / CC-BY archival visuals and basemaps (logged per episode in `credits.txt` + educational/licensing note in video descriptions).
- **Spam-Free Shorts Metadata:** Clean titles (`< 65 chars`), focused search tags, and **3–5 relevant `#hashtags`** (including `#shorts`), explicitly marked `license: "youtube"` and `made_for_kids: "false"`.
- **Advertiser-Friendly Guardrails:** Strict ban on graphic gore, profanity, hate speech, and unverified medical claims.

---

## 7. Quickstart Installation

### Prerequisites
- **Node.js 18+** (for Remotion rendering engine in [`00-setup/engine/`](00-setup/engine/))
- **Python 3.10+** + **FFmpeg** on `PATH`
- *(Optional)* `gdrive` CLI for automated Google Drive queue syncing

### 1. Clone & Install Dependencies
```bash
git clone https://github.com/pbaviskar5533/declassified-dossier-studio.git
cd declassified-dossier-studio

pip install -r requirements.txt
cd 00-setup/engine
npm install
cd ../..
```

### 2. Run the ASVPDE Audit & Contract Generator
```bash
python asvpde/asvpde_engine.py emit
```

### 3. Launch the A–Z Control Center Dashboard
```bash
# Windows (or double-click "Launch Studio Dashboard.bat")
powershell -NoProfile -ExecutionPolicy Bypass -File dashboard/launch_dashboard.ps1

# Or cross-platform direct start
python dashboard/server.py
```
Open **http://127.0.0.1:8765** in your browser.

### 4. Sync New `9:16` Renders to Google Drive Queue
```bash
python asvpde/asvpde_engine.py sync-drive --format 9x16
```

---

## 8. Repository Structure

```text
.
├── 00-setup/                 # Remotion engine, WorldCam, DossierCaptionStrip, TTS & audio mix tools
├── 01-assets/                # Shared parchment textures, historical basemaps & procedural SFX
├── 02-videos/                # Per-episode scripts, timelines & attribution credits
├── asvpde/                   # Autonomous engine: DNA, Strategy Memory, Quota Governor, Telemetry & runs/
├── dashboard/                # Local A-Z Control Center (server.py, index.html, launcher scripts)
├── 99-exports/               # Rendered MP4 destination (gitignored) + launch playbook
├── MASTER-PROMPT.md          # Core production specification
├── START-HERE.md             # Studio onboarding guide
├── sync_to_youtube_queue.ps1 # Idempotent Drive queue uploader with 403 rate-limit backoff
├── Launch Studio Dashboard.bat
├── requirements.txt
├── CONTRIBUTING.md
└── LICENSE
```

---

## 9. Credits & License

- Released under the [MIT License](LICENSE).
- Base Remotion studio structure adapted from *Documentary Videos Studio by RANAsVFX*; expanded with **ASVPDE v1.0**, safe-zone `9:16` kinetic captions, single-master quota governance, local A–Z Web Control Center, and automated Drive→YouTube scheduling.
- Historical basemaps attribution: *Andre Ourednik (`historical-basemaps`)*.
