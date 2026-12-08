---
name: cultural-film
description: 「文旅宣传片」Skill（英文名 cultural-film，配套「文旅宣传片工作台」by 庆一 AI）。一键复刻 Opus 5.5 产品发布视频同款锁弧卡点与 35mm 胶片美学，指导 AI 编程助手完成地域与文创选题、导演策划案、36 镜锁弧分镜、无标签盲审、通用图生视频提单，并将全部策划案与素材直接写入标准 `projects/<slug>/project.json`，无缝联动本地可视化工作台热同步审片、定序与一键渲染 1080p 成片。
license: Qingyi AI Source-Available Free-Use License (No Derivatives / No Repackaging / No Third-Party Marketplace Listing — see ../../LICENSE)
copyright: Copyright (c) 2026 庆一 AI (Qingyi AI). All Rights Reserved.
---

# 文旅宣传片（cultural-film）· 庆一 AI 导演技能包

> **版权与授权提示**：本 Skill 归 **© 2026 庆一 AI（Qingyi AI）** 所有，遵循本仓库根目录 [LICENSE](../../LICENSE)。你可以免费安装到自己的 Claude Code / Cursor / Codex / Antigravity 中用于创作（你产出的视频成片 100% 归你所有并可商用）；**严禁修改后再分发、二次封装换皮，或上架任何第三方 Skill / 插件市场**。

---

## 首次使用：环境与工作台自检（Agent 必先执行）

每次被用户唤醒制作新宣传片前，先确认本地是否已有 `cultural-film-studio` 工作台目录：
1. 若用户尚未克隆工作台，引导或直接执行：`git clone https://github.com/Qing1AI/cultural-film-studio.git && cd cultural-film-studio && npm install && npm run doctor`（确认 Node.js ≥ 20 与 FFmpeg 就绪）。
2. 启动后台本地工作台：`npm run studio`（默认运行在 `http://127.0.0.1:3456`）。
3. **严禁另造外部 HTML 页面**：不要在项目目录里手写 `plan.html` / 审片网页！所有导演策划案、四幕结构、专属配乐 Prompt、每镜分镜说明、图生视频提单都**直接写入 `projects/<slug>/project.json`**，工作台会通过文件监听实时热同步显示。
4. **交付直达深链接（硬规范）**：每次写完或更新完 `project.json` / 静图后，必须先跑校验命令：
   ```bash
   npm run check-project -- --project <slug> --fix-polarity
   ```
   然后把对应的精确深链接发给用户，不要只发裸首页 `http://127.0.0.1:3456/`：
   - 看导演策划案与定制配乐：`http://127.0.0.1:3456/?project=<slug>&tab=project`
   - 审 36 张静图：`http://127.0.0.1:3456/?project=<slug>&tab=stills`
   - 打包首帧图 / 跑图生视频与自动收片：`http://127.0.0.1:3456/?project=<slug>&tab=motion`
   - 听鼓点实时调序：`http://127.0.0.1:3456/?project=<slug>&tab=sorter`
   - 一键渲染 1080p 与三帧验收：`http://127.0.0.1:3456/?project=<slug>&tab=render`

---

## 核心制作铁律（四条红线）

1. **大致半圆，绝不变形**：构图沿自然宽凸弧过渡（主参考弧顶点 `y=52%`，半径 `R=2200px`），只选天然带弧或可用长焦日月借圆的主体；严禁把人脸、直屋脊或常规建筑鱼眼掰弯，也不凭空编造假水池或假拱桥。确保第三幕叠字镜（`#16–#35`）中央上方干净可读。
2. **0.3 秒免标题认出**：每镜遮掉标题必须一眼看懂是什么，且具备不可替代的地域基因；拒绝泛化风景、抽象微距、廉价青橙 HDR 和 AI 高幻觉古建。
3. **先静图盲审 → 先跑真视频体检 → 最后定终排**：全部静图在工作台「02 静图盲审」全过前不推进；先挑选 8–12 镜高潜动态候选生成图生视频并在「03 动效体检」一键扫描收片解锁隐藏帧，最后在「04 实时调序」结合真实动效成色、故事线与物理合理的明暗交替敲定 1→N 顺序。
4. **槽位锁死节奏，动效给长镜与重拍**：时长、音频鼓点重拍（如 `#14` 强锣、`#23` 主高潮）与四幕弧字永远跟槽位走；0.2s 极速闪切放锋利静帧，真视频全部投向 1s+ 长镜与重拍位。

---

## `project.json` v1.1 写入规范（Agent 必读）

严格遵守 `shared/schema.ts` 的 `ProjectSchema`，以下字段务必写对：

1. **`directorPlan`（展示在工作台「01 项目与配乐」顶部，取代外部 plan.html）**：
   - `logline`：2–4 句全片一句话导演故事线。
   - `visualTone`：影调、锁弧逻辑、重点切点与材质统一策略。
   - `acts[]`：四幕拆解，每项 `{ range: "#01–05", title: "第一幕名", summary: "..." }`。
   - `musicPrompts[]`：2–3 条为本城市/主题**专属定制**的硬瞬态配乐 Prompt（每项 `{ title, engine, prompt }`），工作台会在「01 项目与配乐」自动高亮置顶供用户一键复制刷曲。
2. **`assets[]` 字段分工（切勿混淆 `shotBrief` 与 `qcNote`）**：
   - `shotBrief`：写入 AI 导演的**分镜画面说明与锁弧依据**（会直接显示在每张审片卡片上）。
   - `qcStatus`：新生成的静图或刚重绘完成的静图**一律设为 `"pending"`（待审）**！**严禁**把待人工验收的新图设成 `"redraw"`（红框报错态）。
   - `qcNote`：留空 `""`，专供人类用户在审片卡片输入框中填写修改意见！当用户复制修改清单发回来时，你按清单重绘后将对应镜头的 `qcStatus` 改回 `"pending"`、`qcNote` 清空。
   - `polarity`：写入初判 `"L"`（亮底配黑字）或 `"D"`（暗底配白字），但最终务必运行 `npm run check-project -- --project <slug> --fix-polarity` 由 FFmpeg 按叠字区真实像素亮度自动校准！
3. **`typography.acts`**：
   - 支持纯中文（如 `一笔 / 又一笔 / 到今天 / 敦煌`）或纯英文（如 `There’s / more to / discover / China`），引擎已针对中文衬线字距与字号做专属电影排版优化。
4. **`slots[]` 与 `audio.activePresetId`**：
   - 默认支持 `"36"`（24.04s 经典四幕）、`"28"` / `"26"` / `"24"`（20s 精编版），换新曲后用户可在工作台一键「按当前配乐自动对齐真鼓点」用 FFmpeg RMS 瞬态自动吸附切点。

---

## 标准 6 步工作流（与本地工作台热联动）

### 第 1 步：定调、写导演策划案与定制配乐 Prompt
在 `projects/<slug>/` 下初始化项目与子目录（`stills/`、`videos/`、`strips/`、`audio/`、`brand/`、`out/`），将 `directorPlan`（故事线、四幕、3 条本片定制硬瞬态配乐 Prompt，116–118 BPM 干脆实鼓，**禁写** `cinematic orchestral`、`sweeping strings`、`ambient pads`、`reverb wash`）写入 `project.json`。
把 `http://127.0.0.1:3456/?project=<slug>&tab=project` 发给用户确认方向并同步刷配乐。

### 第 2 步：36 镜分镜策划与方案拆雷
- 覆盖地域的非遗工艺、地标建筑、自然山河、美食烟火、当代生活与人文温度，规划首尾呼应闭环（末镜 `#36` 留出干净开阔天空承载 0° 水平居中主标题）。
- 逐镜自查拆雷：淘汰易破圆、AI 高幻觉复杂地标和泛化空景。

### 第 3 步：批量生成 16:9 胶片静图 → 校验 → 盲审过关
- 批量生成 16:9 35mm 胶片质感无字静图写入 `projects/<slug>/stills/shot_01.jpg ... shot_36.jpg`。
- 完整写入 `assets[]`（含 `shotBrief`，`qcStatus: "pending"`，`qcNote: ""`）与 `order[]`。
- 运行 `npm run check-project -- --project <slug> --fix-polarity` 自动校验缺图、生成音频波形并按实测亮度修正 `L/D` 极性。
- 发给用户 `http://127.0.0.1:3456/?project=<slug>&tab=stills` 审图；工作台会自动无缓存加载新图。用户可在每张卡上直接写修改意见并点「复制修改清单发 AI」，你收到清单后只定点重绘标记 `redraw` / `replace` 的镜头，更新后改回 `pending` 即可热刷新。

### 第 4 步：图生视频（I2V）提单与自动收片体检
- 为 8–14 镜高潜动态候选写入 `motion.tier`（`"tier1" | "tier2" | "tier3"`）、`motion.motionIdea` 与锁定机位的英文 `motion.prompt`（必须含 `Locked-off static ... camera, 24fps, 35mm film grain ... Zero camera pan, tilt, or zoom.`）。
- 发给用户 `http://127.0.0.1:3456/?project=<slug>&tab=motion`：
  1. 点「打包中文首帧图 & 打开」自动把所有候选首帧拷贝成带中文编号的文件到 `flow_candidates/` 并弹出 Finder；
  2. 用户在 Google Flow (Veo 3.1) / 可灵 / 即梦 / Seedance / Runway 批量出片下载到 `~/Downloads`；
  3. 回工作台点「扫描 Downloads 自动收片」（或手动导入 MP4），服务端自动 64×36 RGB RMSE 匹配首帧、强制 `-ignore_editlist 1` 解锁 `elst` 隐藏帧、终幕 `minterpolate` 光流延展防定格并生成 6 帧体检条。

### 第 5 步：实时视听调序与单镜构图微调
发给用户 `http://127.0.0.1:3456/?project=<slug>&tab=sorter`：
- 空格键同步听真鼓点 + 0ms 预热真视频连播，支持拖拽底部音频进度条任意精查；
- 默认「互换模式」+「终幕已锁」安全调序，支持 36/28/26/24 卡切换；
- 每张卡片可展开「微调」直接校准单镜 `scale / offsetY / baselineY`，实时落盘至 `project.json`。

### 第 6 步：一键 1080p 终片渲染与三帧防撞验收
- 用户在 `http://127.0.0.1:3456/?project=<slug>&tab=render` 点「开始渲染 1080p 终片」（或由 Agent 执行 `npm run render -- --project <slug>`）。
- 通用 Remotion 引擎（`engine/ArcFilm.tsx`）以 H.264 CRF 16、24fps 输出 `projects/<slug>/out/<slug>_master.mp4`，并自动抽取全部动态镜「起 / 中 / 尾」三帧核验图，确认零撞字后交付。
