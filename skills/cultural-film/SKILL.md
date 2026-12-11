---
name: cultural-film
description: 「文旅宣传片」Skill（英文名 cultural-film，配套「文旅宣传片工作台」by 庆一 AI）。一键复刻 Claude Opus 5.5 发布视频同款「物理锁弧半圆 + 硬鼓点卡点 + 35mm 胶片美学」。第一轮收到主题后一口气交付完整策划案、定制配乐提示词与全部 36 张真实 16:9 锁弧静图（强制跑物理弧线拼图肉眼自检并重绘破圆图），无缝热同步本地工作台审片、图生视频收片、实时听鼓点调序与一键渲染 1080p 成片。
license: Qingyi AI Source-Available Free-Use License (No Derivatives / No Repackaging / No Third-Party Marketplace Listing — see ../../LICENSE)
copyright: Copyright (c) 2026 庆一 AI (Qingyi AI). All Rights Reserved.
---

# 文旅宣传片（cultural-film）· 庆一 AI 导演技能包

> **版权与授权提示**：本 Skill 归 **© 2026 庆一 AI（Qingyi AI）** 所有，遵循本仓库根目录 [LICENSE](../../LICENSE)。你可以免费安装到自己的 Claude Code / Cursor / Codex / Antigravity 中用于创作（你产出的视频成片 100% 归你所有并可商用）；**严禁修改后再分发、二次封装换皮，或上架任何第三方 Skill / 插件市场**。

> **生图前必读参考手册**：执行分镜策划与批量生图前，**必须同时阅读** [references/prompt-playbook.md](references/prompt-playbook.md)（内含 8 大品类黄金锁弧英文 Prompt 范例、破圆反例对照、I2V 锁机位模板与配乐提示词模板）。

---

## 🚨 首轮交付铁律（不可拆分，严禁半路停下！）

**无论用户第一句话说的是「帮我做一部《XX》宣传片」还是「帮我策划一部《XX》宣传片并放进工作台」，第一轮回复必须一次性交付 36 张真实 16:9 锁弧静图进工作台！**

- **严禁偷懒停在文字阶段**：**绝对不允许**第一轮只写策划案和空壳 `project.json`（`stills/` 里 0 张图或残缺）就停下来问“你先确认一下方案/传完音乐我再生图”！用户点开工作台第一眼就必须看到 **36 张已经贴好宽凸半圆的真实成片级静图**（只有当用户亲口明确写着「只写文字、不要画图」时才例外）。
- **第一轮回复结束前，以下 4 条硬门槛必须全部打勾，缺一条绝不准回复用户**：
  1. `projects/<slug>/project.json` 已写入完整 `directorPlan`（故事线、四幕、3 版定制硬鼓点配乐 Prompt）及 36 镜 `assets[]`（`qcStatus: "pending"`、`qcNote: ""`）；
  2. `projects/<slug>/stills/shot_01.jpg ... shot_36.jpg` **全部 36 张真实 16:9 胶片静图已生成落盘**（直接调用你当前环境可用的生图工具/脚本并发批量生成）；
  3. `npm run check-project -- --project <slug> --fix-polarity` **退出码 0**（0 缺图、真实像素亮暗极性已校准）；
  4. `npm run audit-sheets -- --project <slug>` **退出码 0**，且你已**亲眼查看 `work/audit_blind_01..03.jpg` 和 `work/audit_arc_01..03.jpg`**，当场把破圆/不贴黄弧/压青线的镜头重绘并复跑过关！
- **如果当前环境确实缺少生图工具或 API 权限**：不要假装完成，直接明确告知用户“当前 Agent 环境缺少图像生成工具/密钥，无法完成首轮 36 张出图”，并给出配置方法。

---

## 一、环境自检与工作台直达链接（Agent 必先执行）

1. **检查工作台目录与依赖**：若本地尚未克隆，直接引导或执行：
   ```bash
   git clone https://github.com/Qing1AI/cultural-film-studio.git && cd cultural-film-studio && npm install && npm run doctor
   ```
2. **启动本地工作台**：后台运行 `npm run studio`（默认 `http://127.0.0.1:3456`）。
3. **严禁另造外部 HTML 网页**：**绝对不要**在项目目录里手写 `plan.html` 或自制审片 HTML！所有策划案、配乐 Prompt、分镜说明、图生视频提单统一写入 `projects/<slug>/project.json`，工作台会自动实时热同步。
4. **交付直达深链接（不要只发裸首页）**：
   - 首轮交付主入口（36 张真图直接开审）：`http://127.0.0.1:3456/?project=<slug>&tab=stills`
   - 导演策划案与定制配乐（可随时上传新音乐）：`http://127.0.0.1:3456/?project=<slug>&tab=project`
   - 图生视频提单与自动收片：`http://127.0.0.1:3456/?project=<slug>&tab=motion`
   - 听鼓点实时调序：`http://127.0.0.1:3456/?project=<slug>&tab=sorter`
   - 一键渲染 1080p 与三帧验收：`http://127.0.0.1:3456/?project=<slug>&tab=render`

---

## 二、灵魂制作铁律（四条不可妥协的红线）

> ⚠️ **最常见致命翻车警告**：如果生出来的 36 张图只是“好看的普通旅游风景照 / 壁画平拍 / 站立人像 / 方正建筑”，**哪怕画质再高，整部片子也会完全丧失 Opus 5.5 锁弧魔力，等同废片！** 每一镜都必须死守以下四条：

### 铁律 1：严锁宽凸半圆，绝不破圆，绝不畸变
- **精确几何落位**：每镜主体自身的真实物理轮廓，必须从画面最左侧到最右侧撑满下半幅，形成一道**连贯、宽阔、平缓的凸起半圆弧（`∩` 形）**：
  - 弧线最高顶点严格居中在 **`x = 50%`, `y = 50%–54%`**（对应 1080p 主参考弧 `cx=960, apexY=560, R=2200px`）；
  - 向左右两侧平滑自然下降至 **`y = 68%–76%`**（绝不是画幅中间孤零零的小圆球！）；
  - **禁止破圆**：绝不允许塔尖、高楼、树干、旗杆、站立人物或平铺画面刺穿 `y = 52%` 冲进上半幅；
  - **上半幅留白（`y = 0%–48%`）**：必须是平静、干净、无杂物的呼吸感负空间（亮空/浅雾/素墙，或深蓝调夜空/纯黑暗幕），确保第三幕 `#16–#35` 青色叠字带（`y = 42%–52%`）与终幕 `#36`（`y = 31%–40%`）100% 干净可读！
- **绝不强行掰弯**：只通过**选材**与**机位**获得天然半圆；严禁把人脸、直屋脊、方形古建做鱼眼扭曲，也绝不凭空 P 假水池或假拱桥。

### 铁律 2：只选「天然带大凸弧」的地域基因（白名单 vs 破圆黑名单）
每镜在 0.3 秒免标题状态下必须一眼认出地域基因，且**必须能答出“究竟是哪一个真实物体撑起下半幅宽凸半圆”**：

| ✅ 天然带大凸弧白名单（优先选） | ❌ 破圆黑名单（直接枪毙，严禁入选） |
| :--- | :--- |
| **自然凸弧**：沙漠沙脊、圆丘茶山、雪坡山脊、翻涌浪唇、垂弯果枝 | **平铺满屏画幅**：整幅壁画平拍、满屏书画、铺满桌面的斜纸卷 |
| **天然圆穹与拱建**：单孔石拱桥、城门砖券、大剧院/体育场穹顶、土楼瓦顶、天文台半球、凉亭圆顶、锅耳山墙 | **突兀直立建筑**：正中直挺拔起的方城、多层高塔、常规摩天大楼群游客全景照 |
| **圆器、圆盘与非遗器物**：竹蒸笼、大圆瓷盘/漆盘/陶盘、刺绣圆绷、圆形藻井/瓦当/铜镜/印章、圆顶银冠、180° 折扇、大红灯笼顶弧、铜锅沿、12 英寸硅晶圆 | **靠边直立人像**：人站在左侧/右侧 + 大片空黑幕布（毫无半圆关系） |
| **瞬间动作弧 & 长焦借圆**：空中张开的圆渔网、展翼成 `∩` 的大鸟、**600mm 长焦超级巨日/巨月做半圆背景**（让平直大桥/城市天际线自然横切大圆） | **凹形视角 & 游客照**：俯拍两边山坡向上翘的 `∪` 形凹山谷、密密麻麻游客与栏杆、抽象微距、廉价青橙 HDR |

### 铁律 3：Gate 1（出图前拆雷）+ Gate 2（拼图肉眼自检并当场重绘）
- **Gate 1（出图前）**：36 镜分镜表里每镜都必须写清 **承弧物理对象（`arcSource`）** 与 **明暗交替（`polarity: L/D`，争取 ≥30/35）**，凡属破圆黑名单的直接换题材。
- **Gate 2（出图后、交付前必须完成）**：
  - 跑 `npm run audit-sheets -- --project <slug>` 生成 `work/audit_blind_01..03.jpg` 和 `work/audit_arc_01..03.jpg`（叠加亮黄 `R=2200px` 锁弧线 + 青色 `y=454/562` 叠字双线）；
  - **用自己的视觉工具逐张肉眼检查这 6 张拼图**：凡是主体没贴黄弧、刺破青色叠字带、0.3 秒认不出或有明显 AI 畸变的，**当场推倒重绘并重跑 `audit-sheets` 复检**，过关后再交付用户！

### 铁律 4：槽位锁死节奏，先跑真视频再终排
- 时长、重拍爆点（如 `#14` 强锣、`#23` 主高潮）与四幕弧字绑定固定槽位；
- 静图全过后，8–12 个真视频名额全部集中投向 1s+ 长镜、强重拍与 4s 终幕，经工作台收片解锁 `elst` 隐藏帧后再定终排；0.2s 闪切永远放锋利静图。

---

## 三、强制英文生图 Prompt 骨架（每镜必带，严禁删减！）

生成每一张 16:9 静图时，**必须把以下几何与胶片骨架直接拼进英文 Prompt 头部**（完整 8 大品类示范见 [references/prompt-playbook.md](references/prompt-playbook.md)）：

```text
MANDATORY 35MM CINEMA & ARC-LOCK STANDARD (Opus 5.5 / A24 / Leica SL2 / Kodak Vision3 500T or Portra 400):
Authentic 16:9 documentary film still with organic real-world texture, restrained muted natural colors, soft highlight roll-off, delicate 35mm film grain.
STRICT ANTI-AI-SLOP: ZERO oversaturated HDR, ZERO cyan-orange glow, ZERO glossy plastic CGI, ZERO fake circular ponds or invented arches, ZERO distorted/fisheye faces or bent straight roofs, ZERO text, logos, watermarks, or borders.
STRICT UNBROKEN WIDE CONVEX HALF-CIRCLE GEOMETRY (NON-NEGOTIABLE):
ONE dominant, natural, continuous wide gentle convex circular arc ("∩" dome silhouette) formed by the subject's OWN authentic physical shape, spanning 100% edge-to-edge from far left to far right across the lower half:
- Smooth highest apex strictly centered horizontally at x=50%, y=50%-54% from top;
- Sloping gently and symmetrically downward to y=68%-76% at the far left and far right frame edges (NEVER a tiny isolated circle, NEVER flat full-bleed, NEVER pushed to one side, NEVER concave "∪").
- CRITICAL: NOTHING tall may stab vertically upward above y=52% into the upper half! Keep the entire upper half (y=0%-48%) calm, clean, breathing negative space.
```

按每镜明暗极性在后面拼接：
- **亮底镜（`polarity: "L"`，配黑字）**：
  `UPPER NEGATIVE SPACE (LIGHT): Fill the entire upper half above the arc (y=0%-48%) with calm, luminous, completely uncluttered bright negative space (pale overcast mist, soft dawn sky, pale snow haze, or clean warm ivory plaster) for crisp dark serif typography.`
- **暗底镜（`polarity: "D"`，配白字）**：
  `UPPER NEGATIVE SPACE (DARK): Fill the entire upper half above the arc (y=0%-48%) with deep, quiet, completely uncluttered dark negative space (velvety twilight navy, pitch-black night sky, or deep matte darkroom shadow) for crisp warm-white serif typography.`

---

## 四、`project.json` v1.1 写入规范

严格遵守 `shared/schema.ts` 的 `ProjectSchema`：
1. **`directorPlan`（展示在工作台「01 项目与配乐」顶部）**：写入 `logline`、`visualTone`、`acts[]`（四幕）和 `musicPrompts[]`（2–3 条本片定制 116–118 BPM 硬瞬态配乐 Prompt，**禁写** `cinematic orchestral`、`sweeping strings`、`ambient pads`、`reverb wash`）。
2. **`assets[]` 字段分工**：
   - `shotBrief`：分镜画面说明 + 承弧物理对象（`arcSource`）；
   - `imagePrompt`：保存该镜完整英文锁弧生图 Prompt（方便后续定点微调重绘）；
   - `qcStatus`：新图与刚重绘好的图**一律设为 `"pending"`（待审）**，严禁设成 `"redraw"`；
   - `qcNote`：留空 `""`，专供人类在审片卡片填写修改意见；
   - `polarity`：写入初判 `"L"` / `"D"`，随后必跑 `--fix-polarity` 自动按实测像素亮度校准。
3. **`typography.acts`**：支持纯中文（如 `进了门 / 就是 / 自家人 / 山西`）或纯英文（如 `There’s / more to / discover / China`）。
4. **`exportWatermark`（成片右上角水印，严格默认关闭）**：新建项目必须写入 `"enabled": false, "lightBgLogo": "", "darkBgLogo": ""`。本工作台**不内置任何默认成片水印 Logo**，**严禁** Agent 擅自开启成片水印，也**严禁**将工作台界面自用的图标（`shared/assets/brand/`）复制到 `projects/<slug>/brand/`；仅当用户自行在工作台「01 项目与配乐」开启开关并上传自己的透明底 SVG/PNG（或明确提供自己的 Logo 文件）时才启用。

---

## 五、标准 4 轮人机协作闭环

### 第 1 轮（AI 一口气完成，必须一次交齐 36 张贴弧真图！）
1. 初始化 `projects/<slug>/` 与子目录（先拷贝内置参考鼓点音轨，让用户开箱就能试听）；
2. 编写 `directorPlan`（四幕 + 3 版定制配乐 Prompt）与 36 镜锁弧分镜（通过 Gate 1 拆雷，每镜明确承弧物与亮暗交替）；
3. **不暂停、不等待，立刻并发批量生成全部 36 张 16:9 锁弧静图到 `projects/<slug>/stills/shot_01..36.jpg`**，同时为 8–14 镜高潜长镜/重拍候选写好 `motion.tier`/`motionIdea`/`prompt`；
4. 运行 `npm run check-project -- --project <slug> --fix-polarity && npm run audit-sheets -- --project <slug>`，亲眼看遍 6 张拼图，把所有破圆/不贴黄弧/压青线的镜头当场重绘并复跑过关；
5. 一次性把 **`http://127.0.0.1:3456/?project=<slug>&tab=stills`**（36 张真图直接开审！）和 **`tab=project`**（查看策划案 & 上传专属配乐）交给用户！

### 第 2 轮（定向重绘 & 同步用户上传的新配乐）
- 用户在工作台审完 36 张图（或在 01 页上传了新刷的 Lyria/Suno 正式配乐并自动对齐了鼓点）后，点页面一键复制按钮把修改清单或同步指令发回给你；
- **第一步必须重新读取磁盘最新 `projects/<slug>/project.json`**（获取最新 `audio.sourceFile`、鼓点 `slots` 与用户备注），只定向重绘标记 `redraw`/`replace` 的镜头，更新后改回 `pending` 并重跑 `check-project --fix-polarity` & `audit-sheets`，工作台自动无缓存热刷新。

### 第 3 轮（图生视频提单与自动收片体检）
- 全部静图过审后，引导用户打开 `/?project=<slug>&tab=motion` 一键「打包中文首帧图 & 打开」，去 Google Flow (Veo 3.1) / 可灵 / 即梦 / Runway 批量跑片下载到 `~/Downloads`，回来点「扫描 Downloads 自动收片」自动匹配首帧、`-ignore_editlist 1` 解锁隐藏帧、终幕光流延展并出 6 帧体检条。

### 第 4 轮（实时视听调序 & 一键 1080p 渲染三帧验收）
- 用户在 `/?project=<slug>&tab=sorter` 按空格听真实鼓点 + 0ms 预热真视频连播、拖拽互换与单镜微调定稿；
- 在 `/?project=<slug>&tab=render` 点「开始渲染 1080p 终片」（或由 Agent 执行 `npm run render -- --project <slug>`），输出 H.264 CRF 16 1080p24 成片 `projects/<slug>/out/<slug>_master.mp4` 并自动抽取全部动态镜「起 / 中 / 尾」三帧防撞核验图，确认零撞字后交付。
