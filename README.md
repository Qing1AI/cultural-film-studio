<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="shared/assets/brand/logo_white.svg" />
  <source media="(prefers-color-scheme: light)" srcset="shared/assets/brand/logo_ink.svg" />
  <img src="shared/assets/brand/logo_ink.svg" alt="庆一 AI Logo" height="46" />
</picture>

# 文旅宣传片制作工作台

### `qing1AI-culturalfilm-studio` · by 庆一 AI（Qingyi AI）

**简体中文** | [English](./README.en.md)

<p>
  <strong>一键复刻 Claude Opus 5.5 产品发布视频同款锁弧卡点与 35mm 胶片美学，方便你快速创作属于自己的城市文旅与文创宣传片。</strong><br />
  <sub>Recreate the iconic Claude Opus 5.5 launch film aesthetic — arc-locked match cuts, 4-act percussive beat sync, curved editorial serif typography &amp; 35mm film grain — in one turnkey local studio.</sub>
</p>

<p>
  <a href="https://github.com/carpediem67/qing1AI-culturalfilm-studio/releases"><img src="https://img.shields.io/badge/Release-v1.0.0-E85D2F?style=for-the-badge" alt="Release v1.0.0" /></a>
  <a href="https://nodejs.org/"><img src="https://img.shields.io/badge/Node.js-%E2%89%A520-2EAD7B?style=for-the-badge&logo=node.js&logoColor=white" alt="Node.js 20+" /></a>
  <a href="https://www.remotion.dev/"><img src="https://img.shields.io/badge/Remotion-4.x-1A1A20?style=for-the-badge&logo=react&logoColor=61DAFB" alt="Remotion 4" /></a>
  <a href="https://ffmpeg.org/"><img src="https://img.shields.io/badge/FFmpeg-Audio%20%26%20Video-1A1A20?style=for-the-badge&logo=ffmpeg&logoColor=4ADE80" alt="FFmpeg" /></a>
</p>

<p>
  <img src="https://img.shields.io/badge/Style-Opus%205.5%20Arc%20Cut-D9A74A?style=flat-square" alt="Opus 5.5 Arc Cut" />
  <img src="https://img.shields.io/badge/I2V-Veo%203.1%20%7C%20Kling%20%7C%20Seedance%20%7C%20Runway-5A9FD4?style=flat-square" alt="Model Agnostic I2V" />
  <img src="https://img.shields.io/badge/AI%20Agent-SKILL.md%20Included-9B7CE8?style=flat-square" alt="AI Agent Skill Included" />
  <a href="./LICENSE"><img src="https://img.shields.io/badge/License-%E5%85%8D%E8%B4%B9%E8%87%AA%E7%94%A8%20%C2%B7%20%E6%88%90%E7%89%87%E5%8F%AF%E5%95%86%E7%94%A8-2EAD7B?style=flat-square" alt="Free Use Commercial Output" /></a>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/%C2%A9%202026-%E5%BA%86%E4%B8%80%20AI%20%E7%89%88%E6%9D%83%E6%89%80%E6%9C%89-131317?style=flat-square" alt="Copyright 2026 Qingyi AI" /></a>
</p>

[界面与成片效果](#-工作台界面与成片效果) · [5 步工作流](#-5-步闭环-nle-工作流) · [3 步快速上手](#-3-步快速上手) · [AI 导演 Skill](#-ai-agent-双栖联动) · [加入观众群](#-加入庆一-ai-观众交流群) · [授权说明](#-版权与开源使用须知)

</div>

---

## 工作台界面与成片效果

暗室 NLE 左侧栏 5 步可视化工作台 —— 内置完整**《中国》脱敏演示项目**（36 镜精选静图 + 9 镜真视频 + 9 条 6 帧体检条 + 100% 原创零版权 24.04s 硬瞬态鼓点），启动 3 秒即可实时听鼓点体验全流程：

<p align="center">
  <img src="docs/images/studio-workbench.png" alt="文旅宣传片制作工作台暗室 NLE 界面" width="100%" />
</p>

由内置通用 Remotion 引擎直接读取 `projects/demo-china/project.json` 渲染出的真实 **1080p 24fps H.264 CRF 16** 成片帧（含 `Newsreader` 连续线性弧形叠字与 35mm 胶片颗粒融合）：

| 第三幕弧形线性放大叠字（桂林漓江山水） | 终幕 0° 水平居中落版（江南青石拱桥与乌篷船） |
| :---: | :---: |
| <img src="docs/images/demo-frame-theres.jpg" alt="桂林漓江 There's 弧形叠字渲染帧" width="100%" /> | <img src="docs/images/demo-frame-closing.jpg" alt="江南拱桥 China 终幕渲染帧" width="100%" /> |

---

## 为什么做这套工作台？

**Claude Opus 5.5 产品发布视频** 的「宽凸半圆锁弧转场 + 四幕硬鼓点加速剪辑 + 跨镜连续放大弧形衬线字 + 35mm 胶片颗粒」极具电影感，也非常适合用来做中国城市文旅与文创宣传片；但传统剪辑软件里逐帧对齐鼓点、手画 `R=2200px` 弧线、排查动态视频撞字、处理 Veo 隐藏帧都极其繁琐。

**文旅宣传片制作工作台**把整套经多部高播文旅短片验证的导演流水线固化成了**零代码、单栈本地工作室**：

- **零配置一条命令启动**：纯 **Node.js ≥ 20 + FFmpeg**（无需 Python / 虚拟环境），`npm install && npm run studio` 即可在浏览器打开。
- **单一 `project.json` 数据驱动**：每座城/每部片独立存放在 `projects/<slug>/`，拖拽调序、改文案、微调起止帧实时落盘，Remotion 渲染引擎直读 JSON，**永远不用改一行 `.tsx` 源码**。
- **不绑死任何图生视频模型**：通用适配 **Google Flow (Veo 3.1)、可灵 Kling、即梦 Seedance、Runway Gen-4** 等所有 MP4/MOV 视频。

---

## 5 步闭环 NLE 工作流

| 步骤 | 模块 | 核心能力 |
| :---: | :--- | :--- |
| **`01`** | **项目与配乐** | 上传本地 MP3 / WAV / M4A，自动提取实时波形；一键两遍 FFmpeg **`-14 LUFS`** 响度母带；自定义四幕叠字（默认 `There’s / more to / discover / [主题]`）与独立可选的成片右上角水印；内置硬瞬态配乐 Prompt 模板 |
| **`02`** | **静图盲审** | 批量上传 16:9 静图自动检测明暗极性（`L / D`）；一键叠加 **`R=2200px`** 锁弧参考线与叠字净空安全区；逐镜打标 `通过 / 重绘 / 换题材` 与备注，一键导出修改清单给 AI |
| **`03`** | **动效体检** | 批量拖入图生视频 MP4，自动 64×36 首帧视觉 RMSE 匹配对应分镜；强制 FFmpeg **`-ignore_editlist 1`** 解锁 Veo `elst` 隐藏帧；终幕不足自动 `minterpolate` 光流延展防定格；自动生成 **6 帧动效体检条**并滑块锁定起播秒数与倍速 |
| **`04`** | **实时调序** | **核心王牌**：0ms 预热真视频舞台 + 真实音频同步连播 + 实时弧形线性叠字 + 35mm 颗粒；**槽位锁死鼓点时长与文案**，支持 **36 卡 / 26 卡（含备选素材池）**一键切换、互换拖拽、单卡「听节拍」、明暗连镜提示与撤销 |
| **`05`** | **渲染验收** | 一键启动 **1080p 24fps H.264 CRF 16** 渲染（SSE 实时进度条）；完成后自动抽取全部动态镜**「起 / 中 / 尾」三帧叠字防撞核验表**，网页直接播放与下载终片 |

---

## 适用场景

- **城市 / 景区文旅宣传片**：20–24 秒高密度视觉冲击，串联城市地标、非遗工艺、山河奇观、人间烟火与现代科创。
- **博物馆 / 非遗 / 文创短片**：瓷器、漆艺、苏绣、茶道、古建穹顶等天然拱弧题材与锁弧转场天作之合。
- **AI 产品 / 独立开发发布视频**：直接复刻 Claude Opus 5.5 风格，将四幕文案替换为你的产品名与 Slogan。
- **高校 / 展览 / 品牌活动快闪片**：内置 36 卡与 26 卡节奏模板，换上任意硬鼓点配乐即可快速成片。

---

## 3 步快速上手

### 环境要求
- **Node.js ≥ 20**
- **FFmpeg & FFprobe**
  - macOS：`brew install ffmpeg`
  - Ubuntu / Debian：`sudo apt install ffmpeg`
  - Windows：`winget install Gyan.FFmpeg`

### 安装与启动
```bash
# 1. 克隆仓库（仅 ~8 MB，自带完整《中国》脱敏演示包）
git clone https://github.com/carpediem67/qing1AI-culturalfilm-studio.git
cd qing1AI-culturalfilm-studio

# 2. 安装依赖
npm install

# 3. 环境自检（检查 FFmpeg / FFprobe / Chrome）
npm run doctor

# 4. 启动本地工作台（浏览器打开 http://127.0.0.1:3456）
npm run studio
```

### 命令行无头渲染（可选）
```bash
npm run render -- --project demo-china
```
成片默认输出至 `projects/<slug>/out/<slug>_master.mp4`，并同步生成全部动态镜起/中/尾三帧防撞核验图。

---

## AI Agent 双栖联动

仓库内置配套 AI 导演技能包 [skills/arc-film-director/SKILL.md](./skills/arc-film-director/SKILL.md)，可直接在 **Claude Code / Cursor / Codex / Antigravity** 中加载联动：

1. 对你的 AI 助手说：**「按 `skills/arc-film-director` 帮我策划一部《杭州》或《敦煌》文创锁弧宣传片」**；
2. AI 会按锁弧构图铁律完成分镜、批量生图，并直接写入标准 `projects/<slug>/project.json`；
3. 运行 `npm run studio`，你在浏览器里直观听鼓点拖拽排片、微调动效并一键导出 1080p 成片。

<details>
<summary><b>展开查看仓库目录结构</b></summary>

```text
qing1AI-culturalfilm-studio/
├── LICENSE                        # 庆一 AI 源可用免费使用许可（禁止修改再分发与二次封装）
├── THIRD_PARTY_LICENSES.md        # Newsreader (OFL 1.1) & Remotion 第三方授权说明
├── README.md / README.en.md       # 中英双语使用手册
├── shared/
│   ├── brand.config.ts            # 统一品牌与产品信息配置
│   ├── schema.ts                  # project.json 强类型 Zod Schema
│   ├── presets.ts                 # 36 卡 / 26 卡标准鼓点预设 & 硬瞬态配乐 Prompt
│   └── assets/                    # 庆一 AI 双版 Logo SVG & Newsreader 可变字体
├── apps/studio/                   # React + Vite 暗室 NLE 左侧栏 5-Tab 工作台
├── server/                        # Express 本地 API + FFmpeg 音视频处理 + Remotion 渲染队列
├── engine/                        # 通用数据驱动 Remotion 合成引擎
├── skills/arc-film-director/      # 配套 AI 导演 Skill
├── docs/images/                   # README 预览图与 1280×640 社交分享卡片
└── projects/
    └── demo-china/                # 开箱即跑的《中国》脱敏演示项目
```

</details>

---

## 加入庆一 AI 观众交流群

欢迎扫码加入 **庆一 AI 唠唠嗑观众群**，一起交流文旅/文创宣传片制作、Opus 5.5 风格卡点技巧、AI 生图生视频玩法，或者分享你的成片作品与功能建议：

<p align="center">
  <img src="docs/images/community-qr.jpg" alt="庆一 AI 唠唠嗑观众群二维码" width="260" />
</p>

<p align="center">
  <sub>微信扫码入群 · 如二维码过期可提 Issue 获取最新群码</sub>
</p>

---

## 版权与开源使用须知

- **版权归属**：Copyright © 2026 **庆一 AI（Qingyi AI）** 版权所有。
- **免费自用 · 成片可商用**：任何个人与团队均可从 GitHub 免费下载、安装并在本地使用本工作台与配套 Skill；**你用本工具创作的视频成品 100% 归你本人所有，可自由发布与商业变现**。
- **明确禁止**：未经庆一 AI 书面授权，严禁修改后再分发、二次封装/套壳换皮、上架任何第三方 Skill/插件市场、打包进付费课程/SaaS，或移除工作台内的庆一 AI Logo 与版权声明。完整条款请见 [LICENSE](./LICENSE)。
- **第三方声明**：内置 `Newsreader` 字体遵循 SIL OFL 1.1；底层视频渲染依赖 Remotion（个人及 ≤3 人团队免费，超过 3 人商业公司请遵循 Remotion License），详见 [THIRD_PARTY_LICENSES.md](./THIRD_PARTY_LICENSES.md)。

---

<div align="center">
  <sub>如果这个工作台帮到了你，欢迎点亮右上角 <b>Star</b> 支持一下 庆一 AI ✨</sub>
</div>
