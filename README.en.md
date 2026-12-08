<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="shared/assets/brand/logo_white.svg" />
  <source media="(prefers-color-scheme: light)" srcset="shared/assets/brand/logo_ink.svg" />
  <img src="shared/assets/brand/logo_ink.svg" alt="Qingyi AI Logo" height="46" />
</picture>

# Cultural Film Studio

### `cultural-film-studio` · 文旅宣传片工作台 by Qingyi AI（庆一 AI）

[简体中文](./README.md) | **English**

<p>
  <strong>An Agent-native studio &amp; Skill kit for recreating the Claude Opus 5.5 launch film aesthetic.</strong><br />
  Ships with the <code>cultural-film</code> Agent Skill + a local visual NLE workbench:<br />
  <strong>Your AI Agent plans the storyboard, generates stills, and wires the project — you simply review, drag-sort on the beat, and export 1080p MP4s.</strong>
</p>

<p>
  <a href="https://github.com/carpediem67/cultural-film-studio/releases"><img src="https://img.shields.io/badge/Version-v1.0.0-E85D2F?style=for-the-badge" alt="v1.0.0" /></a>
  <img src="https://img.shields.io/badge/AI%20Agent-Claude%20Code%20%7C%20Cursor%20%7C%20Codex%20%7C%20Antigravity-9B7CE8?style=for-the-badge" alt="AI Agent Ready" />
  <a href="./LICENSE"><img src="https://img.shields.io/badge/Free%20Use-Commercial%20Videos%20OK-2EAD7B?style=for-the-badge" alt="Free Use Commercial Output OK" /></a>
</p>

</div>

---

## Preview (Ships with Ready-to-Play China Demo)

<p align="center">
  <img src="docs/images/studio-workbench.png" alt="Cultural Film Studio Workbench" width="100%" />
</p>

| Continuous Curved Titles on the Beat | Quiet Centered Closing Lockup |
| :---: | :---: |
| <img src="docs/images/demo-frame-theres.jpg" alt="Guilin curved title frame" width="100%" /> | <img src="docs/images/demo-frame-closing.jpg" alt="Jiangnan closing title frame" width="100%" /> |

---

## Install via Your AI Agent (1 Sentence)

Copy and paste this straight into **Claude Code, Cursor, Codex, Antigravity, or OpenClaw**:

```text
Install Cultural Film Studio and register its `cultural-film` Skill, then launch the local workbench for me:
https://github.com/carpediem67/cultural-film-studio
```

Or install the Skill directly via CLI:
```bash
npx skills add carpediem67/cultural-film-studio --skill cultural-film
```

<details>
<summary><b>Auto-Install Steps for AI Agents</b></summary>

1. Verify `node -v` (≥ 20) and `ffmpeg -version`.
2. Run `git clone https://github.com/carpediem67/cultural-film-studio.git && cd cultural-film-studio && npm install && npm run doctor`.
3. Copy or symlink `skills/cultural-film/` into your Agent's skills directory (`~/.agents/skills/cultural-film` or `.claude/skills/cultural-film`).
4. Start `npm run studio` in the background and open `http://127.0.0.1:3456`.

</details>

---

## How Human + Agent Work Together

1. **Prompt your Agent**: *"Use the `cultural-film` Skill to direct a 24-second Opus 5.5 style film for Kyoto."*
2. **Review Stills in Browser**: Your Agent writes the storyboard & stills into `projects/<slug>/project.json` and opens the workbench — toggle the golden arc guide and mark keep/redraw.
3. **Drop Motion Clips (Optional)**: Animate 8–10 hero shots with **Veo, Kling, Seedance, or Runway**, then drag the MP4s into Tab 03 for automatic photo matching, hidden-frame unlocking, and trim sliders.
4. **Beat-Sort & Export 1080p**: Press **Space** in Tab 04 to drag-sort cards live on the beat, then click **Export 1080p** in Tab 05 for the final MP4 + automatic 3-frame collision check sheet.

---

## Community & License

<p align="center">
  <img src="docs/images/community-qr.jpg" alt="Qingyi AI Community QR Code" width="240" />
</p>

- **Copyright**: © 2026 **Qingyi AI (庆一 AI)**. All Rights Reserved.
- **Free Use + Commercial Videos OK**: Free for personal and team use; **all exported videos belong 100% to you and may be monetized commercially**.
- **No Repackaging / No Third-Party Marketplace Listing**: Redistribution of modified copies, repackaging/rebranding the tool or Skill, listing `cultural-film` on third-party Skill marketplaces, or removing Qingyi AI branding is prohibited. See [LICENSE](./LICENSE) and [THIRD_PARTY_LICENSES.md](./THIRD_PARTY_LICENSES.md).
