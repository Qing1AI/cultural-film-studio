<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="shared/assets/brand/logo_white.svg" />
  <source media="(prefers-color-scheme: light)" srcset="shared/assets/brand/logo_ink.svg" />
  <img src="shared/assets/brand/logo_ink.svg" alt="Qingyi AI Logo" height="46" />
</picture>

# Qingyi AI Cultural Film Studio

### `qing1AI-culturalfilm-studio` · 文旅宣传片制作工作台 by Qingyi AI（庆一 AI）

[简体中文](./README.md) | **English**

<p>
  <strong>Recreate the iconic Claude Opus 5.5 launch film aesthetic in minutes — craft arc-locked, beat-synced cultural, tourism, and creative promo films in a local NLE studio.</strong>
</p>

<p>
  <a href="https://github.com/carpediem67/qing1AI-culturalfilm-studio/releases"><img src="https://img.shields.io/badge/Release-v1.0.0-E85D2F?style=for-the-badge" alt="Release v1.0.0" /></a>
  <a href="https://nodejs.org/"><img src="https://img.shields.io/badge/Node.js-%E2%89%A520-2EAD7B?style=for-the-badge&logo=node.js&logoColor=white" alt="Node.js 20+" /></a>
  <a href="https://www.remotion.dev/"><img src="https://img.shields.io/badge/Remotion-4.x-1A1A20?style=for-the-badge&logo=react&logoColor=61DAFB" alt="Remotion 4" /></a>
  <a href="https://ffmpeg.org/"><img src="https://img.shields.io/badge/FFmpeg-Audio%20%26%20Video-1A1A20?style=for-the-badge&logo=ffmpeg&logoColor=4ADE80" alt="FFmpeg" /></a>
</p>

<p>
  <img src="https://img.shields.io/badge/Aesthetic-Opus%205.5%20Arc%20Cut-D9A74A?style=flat-square" alt="Opus 5.5 Arc Cut" />
  <img src="https://img.shields.io/badge/I2V-Veo%203.1%20%7C%20Kling%20%7C%20Seedance%20%7C%20Runway-5A9FD4?style=flat-square" alt="Model Agnostic I2V" />
  <img src="https://img.shields.io/badge/AI%20Agent-SKILL.md%20Ready-9B7CE8?style=flat-square" alt="AI Agent Skill Ready" />
  <a href="./LICENSE"><img src="https://img.shields.io/badge/License-Free%20Use%20%C2%B7%20Commercial%20Output%20OK-2EAD7B?style=flat-square" alt="Free Use Commercial Output OK" /></a>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/%C2%A9%202026-Qingyi%20AI-131317?style=flat-square" alt="Copyright 2026 Qingyi AI" /></a>
</p>

</div>

---

## Studio Preview & Real Rendered Frames

Darkroom Left-Rail NLE Workbench with an included, fully desensitized **China Cultural Film Demo** (`projects/demo-china/`, ~6.8 MB: 36 stills, 9 real AI motion clips, 9 six-frame inspection strips, and an original 24.04s royalty-free synthesized percussion track):

<p align="center">
  <img src="docs/images/studio-workbench.png" alt="Qingyi AI Cultural Film Studio Workbench" width="100%" />
</p>

Real **1080p 24fps H.264 CRF 16** output frames rendered straight from `projects/demo-china/project.json` via our universal Remotion engine (continuous curved `Newsreader` typography + unified 35mm film grain):

| Act III Continuous Curved Serif (`There’s` · Guilin) | Closing Horizontal Lockup (`China` · Jiangnan Bridge) |
| :---: | :---: |
| <img src="docs/images/demo-frame-theres.jpg" alt="Guilin curved typography frame" width="100%" /> | <img src="docs/images/demo-frame-closing.jpg" alt="Jiangnan closing lockup frame" width="100%" /> |

---

## Key Capabilities

- **Zero-Config Single Stack**: Pure **Node.js ≥ 20 + FFmpeg** (no Python environment required). Run `npm install && npm run studio` and open `http://127.0.0.1:3456`.
- **100% JSON-Driven Rendering**: Every project lives cleanly in `projects/<slug>/project.json`. Reorder shots, edit curved titles, or tweak video start offsets in the UI — Remotion renders directly from `project.json` without editing any `.tsx` code.
- **5-Stage NLE Workflow**:
  1. **`01 Project & Beat`**: Upload any MP3/WAV/M4A with real-time waveform visualization, one-click two-pass FFmpeg **`-14 LUFS`** loudness mastering, live 4-act typography editing, and optional user-configurable adaptive light/dark export watermark.
  2. **`02 Stills & Arc QC`**: Batch upload 16:9 stills with automatic upper-frame brightness polarity detection (`L` / `D`), toggleable **`R=2200px`** master horizon arc guide & typography safe-zone mask, plus per-shot QC status & revision export.
  3. **`03 Motion / I2V Hub`**: Model-agnostic support for **Google Flow (Veo 3.1), Kling, Seedance, and Runway**. Drop MP4/MOV clips for automatic 64×36 first-frame visual RMSE matching, mandatory FFmpeg **`-ignore_editlist 1`** Veo `elst` hidden-frame unlocking, automatic optical-flow `minterpolate` closing extension, and **6-frame inspection strips** with trim/speed sliders.
  4. **`04 Live Beat Sorter`**: Preloaded 0ms real-video cinema stage synced frame-accurately to audio, with live curved `Newsreader` typography, 36-cut / 26-cut presets (with active ↔ reserve pool swapping), drag-and-drop swap/insert modes, per-slot audio snippet audition, polarity clash indicators, and Undo.
  5. **`05 Render & QC Master`**: One-click **1080p24 H.264 CRF 16** rendering with live SSE progress streaming, in-browser MP4 playback & download, and automated **Start / Mid / End 3-frame typography collision audits** for every motion shot.
- **AI Agent Native**: Ships with [skills/arc-film-director/SKILL.md](./skills/arc-film-director/SKILL.md) for **Claude Code, Cursor, Codex, and Antigravity** to plan storyboards, generate stills, write `project.json`, and hand off directly to the browser studio.

---

## Quick Start

### Prerequisites
- **Node.js ≥ 20**
- **FFmpeg & FFprobe** (`brew install ffmpeg` on macOS / `sudo apt install ffmpeg` on Linux / `winget install Gyan.FFmpeg` on Windows)

### Run Locally
```bash
git clone https://github.com/carpediem67/qing1AI-culturalfilm-studio.git
cd qing1AI-culturalfilm-studio
npm install
npm run doctor
npm run studio
```

Then open **http://127.0.0.1:3456** in your browser.

### Headless CLI Render (Optional)
```bash
npm run render -- --project demo-china
```

---

## Community / WeChat Group

Scan to join the **Qingyi AI Community Group (庆一 AI 唠唠嗑观众群)** to share your cultural & tourism films, exchange AI filmmaking workflows, and request features:

<p align="center">
  <img src="docs/images/community-qr.jpg" alt="Qingyi AI Community WeChat QR Code" width="260" />
</p>

---

## License & Copyright

- **Copyright**: Copyright © 2026 **Qingyi AI (庆一 AI)**. All Rights Reserved.
- **Permitted (Free Use + Commercial Output)**: Anyone may download, install, and use the workbench, rendering engine, and AI Director Skill (`skills/`) free of charge for personal or internal team work. **All videos you create belong 100% to you and may be published or monetized commercially without royalties.**
- **Prohibited**: Without prior written permission from Qingyi AI, you may **NOT** redistribute modified versions, repackage/rebrand/wrap the tool or Skill as your own product/Skill/SaaS, list it (or derivatives) on third-party Skill or plugin marketplaces, bundle it into paid courses, remove Qingyi AI branding/copyright notices, or extract `projects/demo-china/` media for commercial resale. See [LICENSE](./LICENSE) for full terms.
- **Third-Party Notices**: Bundled `Newsreader` font is licensed under SIL OFL 1.1; underlying video rendering uses Remotion (free for individuals & teams up to 3 people; see Remotion License for larger commercial teams). Details in [THIRD_PARTY_LICENSES.md](./THIRD_PARTY_LICENSES.md).
