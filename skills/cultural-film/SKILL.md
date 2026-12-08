---
name: cultural-film
description: 「文旅宣传片」Skill（英文名 cultural-film，配套「文旅宣传片工作台」by 庆一 AI）。一键复刻 Opus 5.5 产品发布视频同款锁弧卡点与 35mm 胶片美学，指导 AI 编程助手完成地域与文创选题、36 镜锁弧分镜、无标签盲审、通用图生视频提单，并将分镜与素材直接写入标准 `projects/<slug>/project.json`，无缝联动本地可视化工作台定序与一键渲染 1080p 成片。
license: Qingyi AI Source-Available Free-Use License (No Derivatives / No Repackaging / No Third-Party Marketplace Listing — see ../../LICENSE)
copyright: Copyright (c) 2026 庆一 AI (Qingyi AI). All Rights Reserved.
---

# 文旅宣传片（cultural-film）· 庆一 AI 导演技能包

> **版权与授权提示**：本 Skill 归 **© 2026 庆一 AI（Qingyi AI）** 所有，遵循本仓库根目录 [LICENSE](../../LICENSE)。你可以免费安装到自己的 Claude Code / Cursor / Codex / Antigravity 中用于创作（你产出的视频成片 100% 归你所有并可商用）；**严禁修改后再分发、二次封装换皮，或上架任何第三方 Skill / 插件市场**。

---

## 首次使用：环境与工作台自检（Agent 必先执行）

每次被用户唤醒制作新宣传片前，先确认本地是否已有 `cultural-film-studio` 工作台目录：
1. 若用户尚未克隆工作台，引导或直接执行：`git clone https://github.com/carpediem67/cultural-film-studio.git && cd cultural-film-studio && npm install && npm run doctor`（确认 Node.js ≥ 20 与 FFmpeg 就绪）。
2. 启动后台本地工作台：`npm run studio`（默认运行在 `http://127.0.0.1:3456`），将网址发给用户以便实时审图、听鼓点排片与一键渲染。
3. **分工原则**：分镜策划、生成静图、写入 `projects/<slug>/project.json`、生成 I2V 英文运镜提示词与无头渲染（`npm run render -- --project <slug>`）由 **AI Agent** 完成；审美拍板、静图过审、听鼓点拖顺序与终片确认交给 **人类在浏览器工作台完成**。

---

## 核心制作铁律（四条红线）

1. **大致半圆，绝不变形**：构图沿自然宽凸弧过渡（主参考弧顶点 `y=52%`，半径 `R=2200px`），只选天然带弧或可用长焦日月借圆的主体；严禁把人脸、直屋脊或常规建筑鱼眼掰弯，也不凭空编造假水池或假拱桥。确保第三幕叠字镜中央上方干净可读。
2. **0.3 秒免标题认出**：每镜遮掉标题必须一眼看懂是什么，且具备不可替代的地域基因；拒绝泛化风景、抽象微距和廉价青橙 HDR。
3. **先静图盲审 → 先跑真视频体检 → 最后定终排**：全部静图在工作台「02 静图盲审」全过前不推进；先挑选 8–12 镜高潜动态候选生成图生视频并导入工作台「03 动效体检」解锁隐藏帧与确认起播秒数，最后在「04 实时调序」结合真实动效成色、故事线与物理合理的明暗交替敲定 1→N 顺序。
4. **槽位锁死节奏，动效给长镜与重拍**：时长、音频鼓点重拍（如 `#14` 强锣、`#23` 主高潮）与四幕弧字永远跟槽位走；0.2s 极速闪切放锋利静帧，真视频全部投向 1s+ 长镜与重拍位。

---

## 标准 6 步工作流（与本地工作台联动）

### 第 1 步：初始化项目目录与 `project.json`
在仓库 `projects/<slug>/` 下创建项目目录（或通过工作台右上角「+ 新建项目」创建）：
- `projects/<slug>/project.json`（严格符合 `shared/schema.ts` 的 `ProjectSchema`）
- 子目录：`stills/`、`videos/`、`strips/`、`audio/`、`brand/`、`out/`

同步给用户 2–3 条硬瞬态配乐 Prompt（116–118 BPM 干脆实鼓，**禁写** `cinematic orchestral`、`sweeping strings`、`ambient pads`、`reverb wash`），让用户上传到「01 项目与配乐」或先用内置原创鼓点试排。

### 第 2 步：36 镜分镜策划与方案拆雷
- 覆盖地域的非遗工艺、地标建筑、自然山河、美食烟火、当代科技与人文温度，规划不撞车的首尾呼应闭环（第 `#36` 终幕留出安静开阔天光以承载 0° 水平居中主标题）。
- 逐镜预检：淘汰易破圆、AI 高幻觉复杂地标和泛化空景。

### 第 3 步：批量生成 16:9 胶片静图并写入 `project.json`
- 生成 16:9 35mm 胶片质感静图写入 `projects/<slug>/stills/shot_01.jpg ... shot_36.jpg`。
- 更新 `projects/<slug>/project.json` 的 `assets[]` 与 `order[]`，并运行 `npm run studio` 让用户在浏览器「02 静图盲审」打开 `R=2200px` 锁弧线逐镜审片；若用户导出修改清单，针对标记 `redraw`/`replace` 的镜头定向重绘。

### 第 4 步：图生视频（I2V）提单与自动收片体检
- 为 8–14 镜高潜动态候选写入 `motion.tier`、`motion.motionIdea` 与锁定机位的英文 `motion.prompt`（始终包含 `Locked-off static ... camera, 24fps, 35mm film grain ... Zero camera pan, tilt, or zoom.`）。
- 用户用 Veo 3.1 / 可灵 / 即梦 / Seedance / Runway 生成 MP4 后，在工作台「03 动效体检」一键批量拖入，服务端会自动执行：
  1. 64×36 首帧 RGB RMSE 视觉匹配对应分镜；
  2. 强制 `ffmpeg -ignore_editlist 1` 解锁 `elst` 隐藏帧；
  3. 终幕不足时长自动 `minterpolate` 光流延展防定格；
  4. 自动拼接 6 帧动效条供人工滑块锁死 `startOffsetSec` 与 `playbackRate`。

### 第 5 步：实时视听调序定稿
让用户在工作台「04 实时调序」按空格键同步试听真实鼓点与 0ms 预热真视频连播，通过默认「互换模式」拖拽或切换 36 卡 / 26 卡定稿——每次调整都会自动落盘至 `projects/<slug>/project.json`。

### 第 6 步：一键 1080p 终片渲染与三帧防撞验收
- 用户在工作台「05 渲染验收」点「开始渲染 1080p 终片」（或终端执行 `npm run render -- --project <slug>`）。
- 服务端驱动通用 Remotion 引擎（`engine/ArcFilm.tsx`）以 H.264 CRF 16、24fps 输出 `projects/<slug>/out/<slug>_master.mp4`，并自动抽取全部动态镜「起 / 中 / 尾」三帧核验图，确认零撞字后交付。
