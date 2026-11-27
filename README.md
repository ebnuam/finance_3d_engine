# finance-3d-engine

Headless 3D Shorts/Reels production engine built for **Personal Finance, Accounting, Tax & Business Mindset** channels (English), designed for **headless Linux VPS** environments (4 vCPU, 54GB RAM, no GPU).

Uses a **Persistent Studio & Cast Template** architecture: generate new episodes by writing a single `episode.json` file without rebuilding 3D character rigs or stage meshes per video.

---

## Architecture Overview

1. **Deterministic 3D Studio (Vite + React + Three.js / R3F)**
   - `frameloop="demand"` + `window.__SET_FRAME__(frameIdx)` for frame-exact rendering via Playwright Chromium (`--gl=swiftshader` or `--gl=angle`).
   - Output formats: `9:16` (`1080x1920`, default for Shorts/Reels) or `16:9` (`1920x1080`).
2. **Persistent Cast (12-part / 7-pivot Blocky Rig + 9-Viseme Lip-Sync)**
   - `Alex` — Young Founder (`en-US-AndrewNeural`)
   - `Claire` — CPA / Tax Strategist (`en-US-AvaNeural`)
   - `Max` — Impulsive Consumer (`en-US-BrianNeural`)
3. **3 Reusable Location Presets**
   - `ModernAccountingOffice`
   - `CoffeeShopTable`
   - `MinimalistStageWith3DChart`
4. **4 Reusable Finance 3D Props + 9:16 Safe-Zone 2D Overlay**
   - `Floating3DBarChart`, `CashStack`, `TaxDocumentCard`, `LedgerScreen`
   - High-contrast 2D headlines, big-number callouts, and dialogue captions positioned inside the YouTube Shorts / Reels 9:16 safe zone.
5. **Audio & Lip-Sync Pipeline**
   - Primary optional TTS: **ElevenLabs** (`ELEVENLABS_API_KEYS` multi-key automatic fallback).
   - Zero-key free fallback: **msedge-tts** (`en-US-*Neural`).
   - Exact phoneme-to-viseme alignment from 48 kHz mono WAV via `scripts/lib/wav-rms-viseme-aligner.mjs`.
   - Dialogue-first FFmpeg audio mixing with subtle procedural SFX and zero noisy background music.

---

## Headless Linux VPS Setup (Ubuntu / Debian)

```bash
# 1. Install system dependencies (Node.js 20+, FFmpeg, and Chromium runtime libs)
sudo apt-get update
sudo apt-get install -y ffmpeg git curl

# 2. Clone and install npm dependencies
git clone https://github.com/ebnuam/finance_3d_engine.git
cd finance_3d_engine
npm install

# 3. Install Playwright Chromium + Linux headless system libraries
npx playwright install chromium --with-deps

# 4. Build the Vite 3D studio bundle
npm run build
```

Optional `.env` setup (only needed if using ElevenLabs instead of free `msedge-tts`):

```bash
cp .env.example .env
# Edit ELEVENLABS_API_KEYS=key1,key2 (optional)
```

---

## Usage

### Validate an Episode JSON

```bash
node scripts/validate-episode.mjs --episode episodes/demo_tax_writeoff/episode.json
```

### Render Full Episode (`final_1080p.mp4` + Thumbnails + QA Grid)

```bash
node scripts/render-episode.mjs \
  --episode episodes/demo_tax_writeoff/episode.json \
  --out output/demo_tax_writeoff \
  --gl=swiftshader
```

### CLI Options

| Flag | Default | Description |
| :--- | :--- | :--- |
| `--episode <path>` | *(required)* | Path to `episode.json` |
| `--out <dir>` | `output/<episodeId>` | Output directory |
| `--format <9:16\|16:9>` | `9:16` | Override aspect ratio |
| `--fps <number>` | `24` | Output frame rate |
| `--gl <swiftshader\|angle>` | `swiftshader` | Headless WebGL backend (`swiftshader` for no-GPU Linux VPS) |
| `--max-seconds <number>` | *(full episode)* | Render a shorter verification clip |
| `--rebuild` | `false` | Force rebuild Vite `dist/` bundle |
| `--skip-video` | `false` | Run Stage 1 TTS + viseme alignment + audio mix only |

### Output Files in `--out`

* `final_1080p.mp4` — Encoded H.264 + AAC video (`24fps`, `+faststart`)
* `thumbnail_9x16.jpg` — `1080x1920` portrait thumbnail
* `thumbnail_16x9.jpg` — `1280x720` landscape thumbnail
* `grid_check.jpg` — Contact sheet of 9–12 sampled frames for fast visual QA
* `render_meta.json` — Duration, resolution, TTS providers used, media probe, and cleanup confirmation
* `timeline.json` & `audio_mix.wav` — Resolved viseme timeline & mixed audio
* *(Raw `frames/` PNG directory is automatically deleted immediately after encoding to protect VPS disk space.)*

---

## VPS Production Notes (CPU Lock & External Uploader)

* This repository intentionally **excludes** YouTube/IG/FB uploaders. Connect your external VPS uploader to watch `render_meta.json` + `final_1080p.mp4` and delete `.mp4` after upload status becomes `published`.
* To serialize CPU-heavy SwiftShader renders on a 4-vCPU VPS alongside other jobs, wrap the CLI with `flock`:

```bash
flock -x /tmp/video-render.lock \
  node scripts/render-episode.mjs \
  --episode episodes/demo_tax_writeoff/episode.json \
  --out output/demo_tax_writeoff \
  --gl=swiftshader
```
