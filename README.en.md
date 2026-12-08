<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="shared/assets/brand/logo_white.svg" />
  <source media="(prefers-color-scheme: light)" srcset="shared/assets/brand/logo_ink.svg" />
  <img src="shared/assets/brand/logo_ink.svg" alt="Qingyi AI Logo" height="46" />
</picture>

# Cultural & Tourism Film Studio

### `cultural-film-studio` · 文旅宣传片工作台 by Qingyi AI（庆一 AI）

[简体中文](./README.md) | **English**

<p>
  <strong>Recreate the viral Claude Opus 5.5 launch film style without touching Premiere or After Effects.</strong><br />
  Drop in your photos, music, and a few AI video clips, drag to reorder on the beat, and export your own 1080p cultural or tourism film in minutes.
</p>

<p>
  <a href="https://github.com/carpediem67/cultural-film-studio/releases"><img src="https://img.shields.io/badge/Version-v1.0.0-E85D2F?style=for-the-badge" alt="v1.0.0" /></a>
  <img src="https://img.shields.io/badge/Style-Opus%205.5%20Arc%20Cut-D9A74A?style=for-the-badge" alt="Opus 5.5 Style" />
  <a href="./LICENSE"><img src="https://img.shields.io/badge/Free%20Use-Commercial%20Videos%20OK-2EAD7B?style=for-the-badge" alt="Free Use Commercial Output OK" /></a>
</p>

</div>

---

## See What It Makes (Ready to Play Out of the Box)

The studio comes preloaded with a complete **China Cultural Film Demo** — open the workbench and press **Space** to preview the full 24-second beat-synced cut immediately:

<p align="center">
  <img src="docs/images/studio-workbench.png" alt="Cultural Film Studio Workbench" width="100%" />
</p>

| Continuous Curved Titles on the Beat | Quiet Centered Closing Title (Swap in Your City or Brand) |
| :---: | :---: |
| <img src="docs/images/demo-frame-theres.jpg" alt="Guilin curved title frame" width="100%" /> | <img src="docs/images/demo-frame-closing.jpg" alt="Jiangnan closing title frame" width="100%" /> |

---

## Start in 3 Easy Steps

1. Make sure your computer has **Node.js (v20+)** ([nodejs.org](https://nodejs.org/)) and **FFmpeg** (`brew install ffmpeg` on Mac / `winget install Gyan.FFmpeg` on Windows).
2. Run these 4 commands in your terminal:
   ```bash
   git clone https://github.com/carpediem67/cultural-film-studio.git
   cd cultural-film-studio
   npm install
   npm run studio
   ```
3. Open **http://127.0.0.1:3456** in your browser — everything runs 100% locally on your own machine.

---

## How to Make Your Own Film (5 Visual Steps)

Follow the 5 tabs on the left sidebar from top to bottom:
1. **`01 Project & Beat`** — Drop in your drum track, edit the 4-act text (swap `"China"` for your own city/brand), and optionally toggle your own corner logo watermark.
2. **`02 Stills & Arc QC`** — Upload your 16:9 photos; toggle the golden arc guide to check composition and clean title space at a glance.
3. **`03 Motion / I2V Hub`** *(Optional)* — Animate 8–10 favorite shots with **Veo, Kling, Seedance, or Runway**, then drag the MP4s in. The studio automatically matches them to your photos, fixes hidden/short frames, and lets you pick the best moment with sliders.
4. **`04 Live Beat Sorter`** — Drag cards around like Lego blocks while listening to the live track. Beat timings and text stay locked so your cuts never drift off-beat.
5. **`05 Render & QC Master`** — Click **Export 1080p** and download your finished MP4 along with an automatic 3-frame collision check sheet.

> **Using Claude Code / Cursor / Codex / Antigravity?** Load the included `cultural-film` Skill (`skills/cultural-film/SKILL.md`) and ask your AI assistant to plan a new city film straight into the workbench!

---

## Community (WeChat Group)

Scan to join the **Qingyi AI Community Group** to share your films and swap tips:

<p align="center">
  <img src="docs/images/community-qr.jpg" alt="Qingyi AI Community QR Code" width="260" />
</p>

---

## License & Copyright

- **Copyright**: © 2026 **Qingyi AI (庆一 AI)**. All Rights Reserved.
- **Free to Use + Commercial Output OK**: Free to download and use locally for personal or team projects. **All videos you create belong 100% to you and can be published or monetized commercially.**
- **No Repackaging / No Redistribution**: Please do not redistribute modified versions, rebrand/repackage the tool or Skill as your own product, list the Skill on third-party marketplaces, or remove Qingyi AI branding. See [LICENSE](./LICENSE) and [THIRD_PARTY_LICENSES.md](./THIRD_PARTY_LICENSES.md) for details.
