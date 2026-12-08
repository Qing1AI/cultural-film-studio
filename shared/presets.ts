import type { BeatLevel, TextGroup, TimelineSlot } from "./schema";

type RawSlotRow = [
  startFrame: number,
  act: string,
  textGroup: TextGroup,
  beatLevel: BeatLevel,
  beatLabel: string,
  tip: string,
  baselineY?: number
];

export interface TimelinePresetSpec {
  id: "36" | "26";
  label: string;
  totalFrames: number;
  typeStartFrame: number;
  typeEndFrame: number;
  rows: RawSlotRow[];
}

export const TIMELINE_PRESETS: Record<"36" | "26", TimelinePresetSpec> = {
  "36": {
    id: "36",
    label: "36 卡 · 24.04s 经典四幕",
    totalFrames: 577,
    typeStartFrame: 279,
    typeEndFrame: 476,
    rows: [
      [0,   "开篇",    "none",    "heavy",   "开篇主音 2.29s",   "0.00s–2.29s：电影级定调长镜（强推真视频）"],
      [55,  "第一幕",  "none",    "long",    "黄金长镜 1.04s",   "2.29s–3.33s：首拍 1.04s 呼吸长镜"],
      [80,  "第一幕",  "none",    "long",    "黄金长镜 1.04s",   "3.33s–4.38s：第二拍 1.04s 呼吸长镜"],
      [105, "第一幕",  "none",    "long",    "黄金长镜 1.04s",   "4.38s–5.42s：第三拍 1.04s 呼吸长镜"],
      [130, "第一幕",  "none",    "mid",     "抬升长镜 1.04s",   "5.42s–6.46s：第一幕尾拍，准备入鼓"],
      [155, "第二幕",  "none",    "mid",     "二幕加速 0.50s",   "6.46s–6.96s：切速翻倍进入第二幕"],
      [167, "第二幕",  "none",    "normal",  "推进拍 0.50s",     "6.96s–7.46s：稳健中速推进"],
      [179, "第二幕",  "none",    "mid",     "鼓点重击 0.50s",   "7.46s–7.96s：清晰军鼓切点"],
      [191, "第二幕",  "none",    "normal",  "推进拍 0.54s",     "7.96s–8.50s：视觉明暗交替位"],
      [204, "第二幕",  "none",    "mid",     "中重拍 0.50s",     "8.50s–9.00s：中速节奏重拍"],
      [216, "第二幕",  "none",    "normal",  "承接拍 0.54s",     "9.00s–9.54s：承接推进"],
      [229, "第二幕",  "none",    "heavy",   "强重拍 0.50s",     "9.54s–10.04s：音频强瞬态重拍"],
      [241, "第二幕",  "none",    "normal",  "蓄力拍 0.54s",     "10.04s–10.58s：紧接第 #14 强锣爆点"],
      [254, "第二幕",  "none",    "heavy",   "强锣爆闪 0.50s",   "10.58s–11.08s：全片最强锣声爆点（强冲击真视频）"],
      [266, "第二幕",  "none",    "normal",  "起字前导 0.54s",   "11.08s–11.62s：锣声余韵，下一拍起字"],
      [279, "第三幕A", "act3_a",  "heavy",   "起字重拍 1.00s",   "11.62s–12.62s：1.00s 长镜炸出首段弧字", 486],
      [303, "第三幕A", "act3_a",  "mid",     "起字推进 0.54s",   "12.62s–13.17s：弧字持续线性放大", 530],
      [316, "第三幕A", "act3_a",  "flash",   "急切闪切 0.25s",   "13.17s–13.42s：6 帧锋利静图闪切", 528],
      [322, "第三幕A", "act3_a",  "flash",   "急切闪切 0.25s",   "13.42s–13.67s：6 帧锋利静图闪切", 508],
      [328, "第三幕B", "act3_b",  "heavy",   "切字长镜 1.04s",   "13.67s–14.71s：1.04s 黄金长镜切入第二段字", 504],
      [353, "第三幕B", "act3_b",  "mid",     "推进重拍 0.50s",   "14.71s–15.21s：节奏加速蓄能", 526],
      [365, "第三幕B", "act3_b",  "normal",  "高潮前夜 0.46s",   "15.21s–15.67s：紧接主高潮炸点", 526],
      [376, "第三幕C", "act3_c",  "heavy",   "主高潮爆点 0.58s", "15.67s–16.25s：全片最大瞬态砸落第三段字", 522],
      [390, "第三幕C", "act3_c",  "normal",  "高潮连击 0.46s",   "16.25s–16.71s：高能连击推进", 520],
      [401, "第三幕C", "act3_c",  "mid",     "高潮重拍 0.50s",   "16.71s–17.21s：强鼓推进", 518],
      [413, "第三幕C", "act3_c",  "heavy",   "入狂飙拍 0.46s",   "17.21s–17.67s：下一拍进入 8 连极速闪切", 516],
      [424, "闪切8连", "act3_c",  "heavy",   "闪切首击 0.25s",   "17.67s–17.92s：6 帧极速连切起跑", 518],
      [430, "闪切8连", "act3_c",  "flash",   "极速闪切 0.21s",   "17.92s–18.12s：5 帧秒认地标静帧", 526],
      [435, "闪切8连", "act3_c",  "flash",   "极速闪切 0.21s",   "18.12s–18.33s：5 帧秒认地标静帧", 516],
      [440, "闪切8连", "act3_c",  "flash",   "极速闪切 0.21s",   "18.33s–18.54s：5 帧秒认地标静帧", 524],
      [445, "闪切8连", "act3_c",  "heavy",   "闪切中击 0.25s",   "18.54s–18.79s：6 帧中段强鼓点", 522],
      [451, "闪切8连", "act3_c",  "flash",   "极速闪切 0.21s",   "18.79s–19.00s：5 帧秒认地标静帧", 526],
      [456, "闪切8连", "act3_c",  "mid",     "闪切小拍 0.21s",   "19.00s–19.21s：5 帧暗底呼吸反差", 518],
      [461, "闪切8连", "act3_c",  "flash",   "闪切尾拍 0.21s",   "19.21s–19.42s：5 帧冲向终极落点", 512],
      [466, "高潮落点","act3_c",  "heavy",   "终极重砸 0.46s",   "19.42s–19.88s：最后一记重砸戛然而止", 516],
      [477, "终幕收尾","closing", "closing", "4.17s 宁静落版",   "19.88s–24.04s：骤静落版 + 0° 水平居中主标题", 368],
    ],
  },
  "26": {
    id: "26",
    label: "26 卡 · 24.04s 舒展精编",
    totalFrames: 577,
    typeStartFrame: 279,
    typeEndFrame: 476,
    rows: [
      [0,   "开篇",    "none",    "heavy",   "开篇主音 2.29s",   "0.00s–2.29s：舒展电影开篇"],
      [55,  "第一幕",  "none",    "long",    "黄金长镜 1.04s",   "2.29s–3.33s：首拍 1.04s 呼吸长镜"],
      [80,  "第一幕",  "none",    "long",    "黄金长镜 1.04s",   "3.33s–4.38s：第二拍 1.04s 呼吸长镜"],
      [105, "第一幕",  "none",    "long",    "黄金长镜 1.04s",   "4.38s–5.42s：第三拍 1.04s 呼吸长镜"],
      [130, "第一幕",  "none",    "mid",     "抬升长镜 1.04s",   "5.42s–6.46s：迎二幕入鼓"],
      [155, "第二幕",  "none",    "mid",     "二幕加速 1.00s",   "6.46s–7.46s：舒展双拍推进"],
      [179, "第二幕",  "none",    "mid",     "鼓点重击 1.04s",   "7.46s–8.50s：双拍重击"],
      [204, "第二幕",  "none",    "mid",     "中重拍 1.04s",     "8.50s–9.54s：稳健推进"],
      [229, "第二幕",  "none",    "heavy",   "强重拍 1.04s",     "9.54s–10.58s：蓄力迎强锣"],
      [254, "第二幕",  "none",    "heavy",   "强锣爆闪 0.50s",   "10.58s–11.08s：全片最强锣声爆点"],
      [266, "第二幕",  "none",    "normal",  "起字前导 0.54s",   "11.08s–11.62s：锣声余韵"],
      [279, "第三幕A", "act3_a",  "heavy",   "起字重拍 1.00s",   "11.62s–12.62s：首段弧字", 498],
      [303, "第三幕A", "act3_a",  "mid",     "起字推进 0.54s",   "12.62s–13.17s：推进", 526],
      [316, "第三幕A", "act3_a",  "mid",     "急切过渡 0.50s",   "13.17s–13.67s：切入第二段字", 518],
      [328, "第三幕B", "act3_b",  "heavy",   "切字长镜 1.04s",   "13.67s–14.71s：黄金长镜", 506],
      [353, "第三幕B", "act3_b",  "mid",     "推进重拍 0.50s",   "14.71s–15.21s：蓄能", 524],
      [365, "第三幕B", "act3_b",  "normal",  "高潮前夜 0.46s",   "15.21s–15.67s：迎主高潮", 524],
      [376, "第三幕C", "act3_c",  "heavy",   "主高潮爆点 0.58s", "15.67s–16.25s：主高潮砸落", 520],
      [390, "第三幕C", "act3_c",  "normal",  "高潮连击 0.46s",   "16.25s–16.71s：连击", 520],
      [401, "第三幕C", "act3_c",  "mid",     "高潮重拍 0.50s",   "16.71s–17.21s：强鼓", 518],
      [413, "第三幕C", "act3_c",  "heavy",   "入狂飙拍 0.46s",   "17.21s–17.67s：入冲刺", 516],
      [424, "冲刺",    "act3_c",  "heavy",   "冲刺重拍 0.46s",   "17.67s–18.12s：冲刺第一击", 518],
      [435, "冲刺",    "act3_c",  "flash",   "冲刺快切 0.42s",   "18.12s–18.54s：冲刺第二击", 518],
      [445, "冲刺",    "act3_c",  "heavy",   "冲刺强鼓 0.46s",   "18.54s–19.00s：冲刺第三击", 520],
      [456, "高潮落点","act3_c",  "heavy",   "终极重砸 0.88s",   "19.00s–19.88s：终极收束重砸", 516],
      [477, "终幕收尾","closing", "closing", "4.17s 宁静落版",   "19.88s–24.04s：骤静落版 + 0° 水平居中主标题", 368],
    ],
  },
};

export function buildTimelineSlots(presetId: "36" | "26"): TimelineSlot[] {
  const spec = TIMELINE_PRESETS[presetId];
  return spec.rows.map((row, idx) => {
    const [startFrame, act, textGroup, beatLevel, beatLabel, tip, baselineY] = row;
    const nextStart = idx + 1 < spec.rows.length ? spec.rows[idx + 1][0] : spec.totalFrames;
    return {
      slotIndex: idx + 1,
      startFrame,
      durationFrames: Math.max(1, nextStart - startFrame),
      act,
      textGroup,
      beatLevel,
      beatLabel,
      tip,
      baselineY,
    };
  });
}

export const MUSIC_PROMPT_TEMPLATES = [
  {
    id: "lyria-classic",
    title: "117 BPM 东方极简硬瞬态鼓点（推荐首刷）",
    engine: "Lyria 3.5 / Suno v4.5",
    prompt:
      "117 BPM minimalist dry acoustic percussion track, 24 seconds exact structure. Tight dry kick drum, crisp wooden rim-clicks, taut frame drum, zero lush strings, zero ambient pads, zero reverb wash. 0-6s spacious slow pulse; 6-11s doubled taut pulse culminating in a single sharp ceremonial bronze gong hit at 10.6s; 11.6-19.8s escalating crisp staccato drum acceleration; 19.9-24s sudden silence with a single delicate resonant pentatonic bell decay.",
  },
  {
    id: "modern-tech",
    title: "118 BPM 现代都市硬切脉冲（科技/城市通用）",
    engine: "Lyria 3.5 / Udio",
    prompt:
      "118 BPM ultra-clean minimalist percussive editorial score, 20-24s. Punchy dry sub-kick, surgical mechanical clicks, muted taiko accents, zero cinematic orchestral brass, zero ambient drone. Builds cleanly in four distinct acts with razor-sharp transient spikes for frame-accurate match cuts, ending abruptly into 4 seconds of serene quiet chime space.",
  },
  {
    id: "heritage-drum",
    title: "116 BPM 非遗大鼓与木鱼节拍（人文/古建）",
    engine: "Lyria 3.5 / Suno",
    prompt:
      "116 BPM dry intimate studio percussion track, 24 seconds. Crisp Chinese woodblock ticks, deep dry ceremonial drum hits, clear transient attacks with tight silence between beats, zero orchestral swell, zero reverb tail, dramatic single gong crash at 10.6s, escalating fast percussion ticks from 15.6s to 19.8s, abrupt quietness with one soft warm bell harmonics fade from 19.9s to 24.0s.",
  },
];
