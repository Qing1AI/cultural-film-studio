<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="shared/assets/brand/logo_white.svg" />
  <source media="(prefers-color-scheme: light)" srcset="shared/assets/brand/logo_ink.svg" />
  <img src="shared/assets/brand/logo_ink.svg" alt="庆一 AI Logo" height="46" />
</picture>

# 文旅宣传片制作工作台

**简体中文** | [English](./README.en.md)

<p>
  <strong>把刷屏的「Claude Opus 5.5 产品发布视频」做成了一个人人能上手的本地工作台。</strong><br />
  不用学剪映 / Pr / AE，不用一帧帧对鼓点 —— 放进照片、音乐和几段 AI 视频，拖一拖顺序，就能一键做出属于你自己的 1080p 文旅与文创大片！
</p>

<p>
  <a href="https://github.com/carpediem67/qing1AI-culturalfilm-studio/releases"><img src="https://img.shields.io/badge/版本-v1.0.0-E85D2F?style=for-the-badge" alt="v1.0.0" /></a>
  <img src="https://img.shields.io/badge/风格-Opus%205.5%20同款锁弧卡点-D9A74A?style=for-the-badge" alt="Opus 5.5 风格" />
  <a href="./LICENSE"><img src="https://img.shields.io/badge/免费自用-成片%20100%25%20归你可商用-2EAD7B?style=for-the-badge" alt="免费自用成片可商用" /></a>
</p>

<p>
  <img src="https://img.shields.io/badge/零剪辑基础-网页里点点拖拖就能出片-1A1A20?style=flat-square" alt="零剪辑基础" />
  <img src="https://img.shields.io/badge/支持所有图生视频-Veo%20%7C%20可灵%20%7C%20即梦%20%7C%20Runway-5A9FD4?style=flat-square" alt="支持主流图生视频" />
  <img src="https://img.shields.io/badge/自带示例-开机即玩《中国》完整工程-9B7CE8?style=flat-square" alt="自带中国示例" />
  <a href="./LICENSE"><img src="https://img.shields.io/badge/%C2%A9%202026-庆一%20AI%20版权所有-131317?style=flat-square" alt="庆一 AI 版权所有" /></a>
</p>

[先看效果](#-先看效果打开就能玩) · [3 步打开工作台](#-3-步打开工作台小白照抄就行) · [5 步做出你的大片](#-怎么用5-步做出属于你的宣传片) · [常见问题](#-小白常见问题) · [加入观众群](#-加入庆一-ai-观众交流群)

</div>

---

## 先看效果（打开就能玩）

你打开后看到的就是这样一个**全中文可视化工作台**。里面已经帮你装好了一套完整的**《中国》演示工程**，刚打开按一下 **空格键**，就能直接听着鼓点看完整套 24 秒大片效果：

<p align="center">
  <img src="docs/images/studio-workbench.png" alt="文旅宣传片制作工作台界面" width="100%" />
</p>

工作台直接导出的 1080p 高清成片画面（自带优雅的弧形衬线大字 + 电影胶片颗粒感）：

| 伴随鼓点由小变大的弧形大字 | 最后 4 秒安静收尾的居中标题（可改成你的城市名） |
| :---: | :---: |
| <img src="docs/images/demo-frame-theres.jpg" alt="桂林漓江成片效果" width="100%" /> | <img src="docs/images/demo-frame-closing.jpg" alt="江南拱桥结尾成片效果" width="100%" /> |

---

## 你能用它做什么？

- **给家乡 / 城市做宣传片**：24 秒快节奏串联地标、美食、非遗、山水和夜景，发抖音 / 小红书 / 视频号自带高级电影感。
- **给文创 / 博物馆 / 景区做短片**：瓷器、茶道、刺绣、古建拱顶这类天然带弧度的画面，做出来效果尤其惊艳。
- **复刻 Opus 5.5 风格发产品**：把结尾大字换成你的品牌或产品名，直接秒出同款发布会级别预告片。

---

## 3 步打开工作台（小白照抄就行）

### 准备工作（电脑上装 2 个免费基础软件）
如果你电脑里还没装过它们，点链接装一下就行（装一次以后一直能用）：
1. **Node.js**（去 [nodejs.org](https://nodejs.org/) 下载左边的「长期维护版 / LTS」一路点下一步安装）
2. **FFmpeg**（用于自动合成视频和调音量）：
   - **苹果 Mac**：打开「终端」，粘贴 `brew install ffmpeg` 回车
   - **Windows**：打开「命令提示符 / PowerShell」，粘贴 `winget install Gyan.FFmpeg` 回车

### 下载并启动（复制下面 4 行命令回车）
```bash
git clone https://github.com/carpediem67/qing1AI-culturalfilm-studio.git
cd qing1AI-culturalfilm-studio
npm install
npm run studio
```
看到终端里出现 **`http://127.0.0.1:3456`** 后，用浏览器打开它就能开始做视频啦！（完全在自己电脑本地运行，不上传隐私，也不用买会员）

---

## 怎么用？5 步做出属于你的宣传片

打开网页后，照着**左侧菜单从 01 点到 05** 就全部搞定：

1. **01 项目与配乐 —— 换音乐、改大字**
   - 点右上角「+ 新建项目」起个名字，把你喜欢的鼓点音乐拖进去（想自己用 AI 生成配乐的话，里面还藏了现成的提示词模板，一点就能复制）。
   - 顺手把视频里的四段大字改成你想说的话（比如把结尾的 `China` 改成你的城市名或品牌名），还可以按需决定要不要在成片右上角挂上自己的 Logo 水印。
2. **02 静图盲审 —— 传照片、对弧线**
   - 把准备好的横屏（16:9）照片批量传进来，工作台会自动帮你画好一条**金色锁弧参考线**，一眼就能看清哪张构图够稳、哪张文字区太杂需要换图。
3. **03 动效体检 —— 给重点画面加动态（可选）**
   - 挑出 8–10 张最想让它动起来的画面，丢进你习惯的 AI 视频工具（**Veo / 可灵 / 即梦 / Runway 全都行**）生成小视频。
   - 把生成的 MP4 批量拖进来，工作台会**自动帮每段视频找到对应的照片**、自动修复常见视频开头卡顿或结尾定格问题，你只要拖一下滑块挑出最好看的那一秒就行。
4. **04 实时调序 —— 听鼓点、像拼乐高一样排顺序（最爽的一步！）**
   - 鼓点和文字已经帮你死死卡好节奏了！你只要**直接拖动卡片换位置**，或者按 **空格键** 边听音乐边看全片实时连播，觉得哪张卡在重鼓点上最爽就放哪儿。
   - 照片不够 36 张？点一下切换成 **26 卡精编版**，一样严丝合缝踩鼓点！
5. **05 渲染验收 —— 一键导出 1080p 高清成片**
   - 排满意后点「开始渲染 1080p 终片」，稍等一分钟就能直接在网页里播放和下载 MP4，工作台还会自动把所有动态镜头的「起 / 中 / 尾」画面截出来给你核对，确保文字绝对不挡脸、不挡主体。

---

## 懒人进阶玩法：让 AI 帮你一条龙干活

如果你平时在用 **Claude Code / Cursor / Codex / Antigravity** 这类 AI 助手，仓库里已经自带了一套「庆一 AI 导演说明书」（`skills/arc-film-director/SKILL.md`）。

克隆仓库后，你直接跟 AI 说一句：
> **「照着 `skills/arc-film-director`，帮我策划一部《杭州》的锁弧文旅宣传片并把素材放进工作台」**

AI 就会帮你把分镜规划好、填进工作台，你最后打开浏览器拖一拖顺序、点一键导出就行！

---

## 小白常见问题

**Q：这个工具收费吗？做出来的视频能发小红书 / 抖音 / 接商单吗？**
> 工具免费下载自用！你用它创作出来的视频成品 **100% 归你本人所有**，发任意平台、接商单变现都完全可以，不需要给庆一 AI 分成。

**Q：我完全不懂代码，真的能用吗？**
> 完全不用写一行代码！唯一用到终端的地方就是上面那 4 行打开命令，打开浏览器后全部是中文界面、鼠标点点拖拖就能完成。

**Q：必须全套都用 AI 生成视频吗？只有照片行不行？**
> 只有照片也能直接出片（工作台内置了轻微电影推拉和胶片质感）！如果你顺手给开头、高潮和结尾的 8–10 张重点图配上 AI 动态视频，成片质感会直接拉满。

---

## 加入庆一 AI 观众交流群

卡在安装步骤、想交流文旅/文创选题和提示词，或者做好大片想来群里秀一下，欢迎扫码进群一起唠嗑：

<p align="center">
  <img src="docs/images/community-qr.jpg" alt="庆一 AI 唠唠嗑观众群二维码" width="260" />
</p>

<p align="center">
  <sub>微信扫码入群 · 如果二维码过期，欢迎在右上角 Issues 里留言提醒我更新</sub>
</p>

---

## 使用约定与版权声明

- **版权所有**：© 2026 **庆一 AI（Qingyi AI）** 版权所有。
- **欢迎大家免费用**：个人与团队都可以免费下载在自己电脑里使用，你创作出的成片视频版权完全归你所有、允许商用。
- **请尊重原创，严禁以下行为**：未经庆一 AI 书面许可，**禁止修改后二次分发、禁止换皮包装成你自己的工具/课程/插件、禁止把配套 Skill 上架到任何第三方 Skill 市场**，也请不要移除工作台内的庆一 AI Logo 与版权声明。完整条款见 [LICENSE](./LICENSE)。

<details>
<summary><b>给开发者看：技术架构、目录结构与第三方许可说明（小白可跳过）</b></summary>

- **技术栈**：纯 Node.js + TypeScript 单栈（React 19 + Vite 6 + Express + Zod + FFmpeg + Remotion 4），无 Python 依赖。
- **数据驱动**：每个项目独立存放在 `projects/<slug>/project.json`，Remotion 渲染引擎（`engine/ArcFilm.tsx`）动态读取 JSON 渲染 1080p24 H.264 CRF 16 MP4，支持无头命令 `npm run render -- --project demo-china` 与环境检查 `npm run doctor`。
- **核心自动化**：FFmpeg 两遍 `-14 LUFS` 响度母带、静图亮/暗极性自动检测、64×36 首帧 RMSE 视觉匹配、`-ignore_editlist 1` 解锁 Veo `elst` 隐藏帧、终幕不足时长 `minterpolate` 光流延展、6 帧体检条与成片三帧防撞抽检。
- **目录结构**：`apps/studio/`（前端工作台）· `server/`（本地服务与音视频处理）· `engine/`（通用 Remotion 引擎）· `shared/`（品牌配置/Schema/字体）· `skills/arc-film-director/`（AI 导演 Skill）· `projects/demo-china/`（《中国》脱敏演示包）。
- **第三方许可**：内置 `Newsreader` 字体遵循 SIL OFL 1.1；底层视频渲染依赖 Remotion（个人及 ≤3 人小团队免费，超过 3 人商业公司请遵循 Remotion License），详见 [THIRD_PARTY_LICENSES.md](./THIRD_PARTY_LICENSES.md)。

</details>

---

<div align="center">
  <sub>觉得好用的话，欢迎点亮右上角的 <b>⭐ Star</b> 支持一下 庆一 AI，让更多创作者看到它！</sub>
</div>
