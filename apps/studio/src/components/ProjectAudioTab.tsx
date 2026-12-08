import React, { useEffect, useRef, useState } from "react";
import { Copy, Pause, Play, Sparkles, Upload } from "lucide-react";
import { MUSIC_PROMPT_TEMPLATES, TIMELINE_PRESETS } from "@shared/presets";
import type { ProjectData } from "@shared/schema";
import { masterAudio, uploadAudio, uploadWatermark } from "../lib/api";

interface Props {
  project: ProjectData;
  waveform: number[];
  audioState: { isPlaying: boolean; currentTime: number };
  onTogglePlay: () => void;
  onSeekToSec: (sec: number, autoplay?: boolean) => void;
  onUpdateProject: (updater: (p: ProjectData) => ProjectData) => void;
  onReplaceProject: (p: ProjectData, nextWave?: number[]) => void;
  onSwitchPreset: (presetId: "36" | "26") => void;
  onOpenNewProject: () => void;
  onToast: (msg: string) => void;
}

export const ProjectAudioTab: React.FC<Props> = ({
  project,
  waveform,
  audioState,
  onTogglePlay,
  onSeekToSec,
  onUpdateProject,
  onReplaceProject,
  onSwitchPreset,
  onOpenNewProject,
  onToast,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioInputRef = useRef<HTMLInputElement | null>(null);
  const lightLogoInputRef = useRef<HTMLInputElement | null>(null);
  const darkLogoInputRef = useRef<HTMLInputElement | null>(null);
  const [busyMaster, setBusyMaster] = useState(false);
  const [busyAudio, setBusyAudio] = useState(false);
  const [showPrompts, setShowPrompts] = useState(false);

  const totalSec = project.canvas.totalFrames / (project.canvas.fps || 24);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(300, rect.width);
    const h = Math.max(100, rect.height);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, w, h);

    ctx.strokeStyle = "rgba(255,255,255,0.06)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, h / 2);
    ctx.lineTo(w, h / 2);
    ctx.stroke();

    const progressRatio = Math.min(1, Math.max(0, audioState.currentTime / Math.max(0.1, totalSec)));
    const bins = waveform.length ? waveform : new Array(120).fill(0.18);
    const barW = w / bins.length;
    for (let i = 0; i < bins.length; i++) {
      const pk = bins[i];
      const bh = Math.max(3, pk * (h * 0.78));
      const x = i * barW;
      const y = (h - bh) / 2;
      const played = i / bins.length <= progressRatio;
      ctx.fillStyle = played ? "rgba(232, 93, 47, 0.92)" : "rgba(242, 239, 233, 0.28)";
      ctx.fillRect(x + 0.5, y, Math.max(1.5, barW - 1.2), bh);
    }

    const fps = project.canvas.fps || 24;
    project.slots.forEach((s) => {
      const startSec = s.startFrame / fps;
      const x = (startSec / Math.max(0.1, totalSec)) * w;
      const col =
        s.beatLevel === "heavy"
          ? "rgba(232, 93, 47, 0.95)"
          : s.beatLevel === "closing"
            ? "rgba(90, 159, 212, 0.95)"
            : s.beatLevel === "long"
              ? "rgba(155, 124, 232, 0.75)"
              : "rgba(217, 167, 74, 0.45)";
      ctx.strokeStyle = col;
      ctx.lineWidth = s.beatLevel === "heavy" || s.beatLevel === "closing" ? 1.5 : 1;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();

      if (s.slotIndex === 14 || s.slotIndex === 16 || s.slotIndex === 23 || s.textGroup === "closing") {
        ctx.fillStyle = col;
        ctx.font = "600 10px ui-monospace, Menlo, monospace";
        const tag =
          s.slotIndex === 14
            ? "#14 强锣"
            : s.slotIndex === 16
              ? "#16 起字"
              : s.slotIndex === 23
                ? "#23 主高潮"
                : `#${s.slotIndex} 落版`;
        const labelY = s.slotIndex === 16 ? 26 : 13;
        ctx.fillText(tag, Math.min(w - 58, x + 4), labelY);
      }
    });

    const px = progressRatio * w;
    ctx.strokeStyle = "#FFFFFF";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(px, 0);
    ctx.lineTo(px, h);
    ctx.stroke();
  }, [waveform, project.slots, project.canvas, audioState.currentTime, totalSec]);

  const handleAudioUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusyAudio(true);
    try {
      const res = await uploadAudio(project.meta.id, file);
      onReplaceProject(res.project, res.waveform);
      onToast(`已导入配乐并提取实时波形（时长 ${res.project.audio.durationSec.toFixed(2)}s）`);
    } catch (err) {
      onToast(`配乐上传失败：${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setBusyAudio(false);
      e.target.value = "";
    }
  };

  const handleMasterAudio = async () => {
    setBusyMaster(true);
    try {
      const res = await masterAudio(project.meta.id);
      onReplaceProject(res.project, res.waveform);
      onToast(`已完成真实两遍 FFmpeg 响度母带化：${res.lufs} LUFS / ${res.truePeakDb} dBTP`);
    } catch (err) {
      onToast(`母带化失败：${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setBusyMaster(false);
    }
  };

  const handleWatermarkUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    variant: "lightBg" | "darkBg"
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const res = await uploadWatermark(project.meta.id, file, variant);
      onReplaceProject(res.project);
      onToast(`已上传成片${variant === "lightBg" ? "亮景墨色" : "暗景白色"}水印 Logo`);
    } catch (err) {
      onToast(`水印上传失败：${err instanceof Error ? err.message : String(err)}`);
    } finally {
      e.target.value = "";
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div className="grid-2">
        {/* Left: Waveform & Beat Presets */}
        <div className="panel" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div className="panel-header" style={{ marginBottom: 0 }}>
            <div>
              <h2 className="panel-title">配乐波形与真鼓点时间轴</h2>
              <p className="panel-sub">
                支持拖入任意 MP3 / WAV / M4A 自动提取实时波形并执行两遍 FFmpeg <span className="mono">-14 LUFS</span> 母带化
              </p>
            </div>
            <div className="flex-row">
              <input
                ref={audioInputRef}
                type="file"
                accept="audio/*"
                style={{ display: "none" }}
                onChange={handleAudioUpload}
              />
              <button className="btn btn-xs" onClick={() => audioInputRef.current?.click()} disabled={busyAudio}>
                <Upload size={12} /> {busyAudio ? "分析波形中..." : "上传本地配乐"}
              </button>
              <button
                className={`btn btn-xs ${showPrompts ? "btn-gold-active" : ""}`}
                onClick={() => setShowPrompts((v) => !v)}
              >
                <Sparkles size={12} /> AI 配乐 Prompt
              </button>
            </div>
          </div>

          <div className="waveform-box">
            <div className="flex-row" style={{ justifyContent: "space-between" }}>
              <div className="flex-row">
                <button className="btn btn-accent btn-xs" onClick={onTogglePlay}>
                  {audioState.isPlaying ? <Pause size={12} /> : <Play size={12} />}
                  {audioState.isPlaying ? "暂停试听" : "播放波形"}
                </button>
                <span className="mono" style={{ fontSize: 12, fontWeight: 700 }}>
                  {audioState.currentTime.toFixed(2)}s / {totalSec.toFixed(2)}s
                </span>
                {project.audio.masteredFile && <span className="badge badge-jade">已启用 -14 LUFS 母带</span>}
              </div>
              <div className="flex-row">
                <span className="badge mono">
                  {project.audio.lufs !== null ? `${project.audio.lufs} LUFS · ${project.audio.truePeakDb ?? -1.0} dBTP` : "原始音频"}
                </span>
                <button className="btn btn-xs" onClick={handleMasterAudio} disabled={busyMaster}>
                  {busyMaster ? "FFmpeg 两遍母带中..." : "一键 -14 LUFS 母带"}
                </button>
              </div>
            </div>

            <div
              className="waveform-canvas-wrap"
              title="点击波形任意位置直接跳播"
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const frac = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
                onSeekToSec(frac * totalSec, true);
              }}
            >
              <canvas ref={canvasRef}></canvas>
            </div>

            <div className="flex-row" style={{ justifyContent: "space-between", fontSize: 11, color: "var(--text-2)" }}>
              <div className="flex-row" style={{ gap: 12 }}>
                <span><strong style={{ color: "var(--accent)" }}>|</strong> 重拍/强锣/主爆点</span>
                <span><strong style={{ color: "var(--violet)" }}>|</strong> 1s+ 真视频长镜位</span>
                <span><strong style={{ color: "var(--sky)" }}>|</strong> 4.17s 宁静落版</span>
              </div>
              <span className="mono">{project.audio.masteredFile || project.audio.sourceFile || "未载入音频"}</span>
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: "var(--text-2)" }}>
              节奏槽位预设（实时联动第 04 步调序台并写入 <span className="mono">project.json</span>）
            </div>
            <div className="flex-row">
              {(["36", "26"] as const).map((key) => (
                <button
                  key={key}
                  className={`btn ${project.audio.activePresetId === key ? "btn-active" : ""}`}
                  onClick={() => onSwitchPreset(key)}
                >
                  {TIMELINE_PRESETS[key].label}
                </button>
              ))}
            </div>
          </div>

          {showPrompts && (
            <div style={{ display: "flex", flexDirection: "column", gap: 10, paddingTop: 4 }}>
              <div className="divider"></div>
              <div style={{ fontSize: 12, fontWeight: 700 }}>
                内置硬瞬态配乐 Prompt 模板（已规避绵软弦乐与大混响禁词）
              </div>
              {MUSIC_PROMPT_TEMPLATES.map((tpl) => (
                <div key={tpl.id} className="info-box">
                  <div className="flex-row" style={{ justifyContent: "space-between" }}>
                    <strong style={{ fontSize: 12.5 }}>{tpl.title}</strong>
                    <div className="flex-row">
                      <span className="badge badge-gold">{tpl.engine}</span>
                      <button
                        className="btn btn-xs"
                        onClick={() => {
                          navigator.clipboard?.writeText(tpl.prompt);
                          onToast(`已复制「${tpl.title}」Prompt`);
                        }}
                      >
                        <Copy size={11} /> 复制
                      </button>
                    </div>
                  </div>
                  <div className="prompt-code">{tpl.prompt}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right: Project Metadata, 4-Act Copy & Custom Export Watermark */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div className="panel" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <div className="panel-header" style={{ marginBottom: 0 }}>
              <div>
                <h2 className="panel-title">项目信息与四幕弧形叠字</h2>
                <p className="panel-sub">实时自动落盘至 <span className="mono">projects/{project.meta.id}/project.json</span></p>
              </div>
              <button className="btn btn-xs" onClick={onOpenNewProject}>+ 新建项目</button>
            </div>

            <div className="field-grid">
              <div className="field">
                <label>项目显示名称</label>
                <input
                  className="input"
                  value={project.meta.title}
                  onChange={(e) =>
                    onUpdateProject((p) => ({ ...p, meta: { ...p.meta, title: e.target.value } }))
                  }
                />
              </div>
              <div className="field">
                <label>画幅与帧率</label>
                <input
                  className="input mono"
                  value={`${project.canvas.width} × ${project.canvas.height} · ${project.canvas.fps}fps`}
                  readOnly
                />
              </div>
            </div>

            <div className="divider"></div>

            <div className="field-grid">
              <div className="field">
                <label>第三幕 A · 弧形叠字</label>
                <input
                  className="input"
                  value={project.typography.acts.act3_a}
                  onChange={(e) =>
                    onUpdateProject((p) => ({
                      ...p,
                      typography: { ...p.typography, acts: { ...p.typography.acts, act3_a: e.target.value } },
                    }))
                  }
                />
              </div>
              <div className="field">
                <label>第三幕 B · 弧形叠字</label>
                <input
                  className="input"
                  value={project.typography.acts.act3_b}
                  onChange={(e) =>
                    onUpdateProject((p) => ({
                      ...p,
                      typography: { ...p.typography, acts: { ...p.typography.acts, act3_b: e.target.value } },
                    }))
                  }
                />
              </div>
              <div className="field">
                <label>第三幕 C · 冲刺叠字</label>
                <input
                  className="input"
                  value={project.typography.acts.act3_c}
                  onChange={(e) =>
                    onUpdateProject((p) => ({
                      ...p,
                      typography: { ...p.typography, acts: { ...p.typography.acts, act3_c: e.target.value } },
                    }))
                  }
                />
              </div>
              <div className="field">
                <label>终幕落版 · 0° 水平居中</label>
                <input
                  className="input"
                  value={project.typography.acts.closing}
                  onChange={(e) =>
                    onUpdateProject((p) => ({
                      ...p,
                      typography: { ...p.typography, acts: { ...p.typography.acts, closing: e.target.value } },
                    }))
                  }
                />
              </div>
            </div>

            <div style={{ fontSize: 11.5, color: "var(--text-2)" }}>
              字体：<span className="mono">Newsreader Variable (OFL 1.1)</span> · 连续线性放大{" "}
              <span className="mono">{project.typography.startPx}px → {project.typography.endPx}px</span> · 弧半径{" "}
              <span className="mono">R={project.typography.arcRadius}px</span>
            </div>
          </div>

          {/* Independent Export Watermark */}
          <div className="panel" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <div className="panel-header" style={{ marginBottom: 0 }}>
              <div>
                <h2 className="panel-title">成片右上角自定义水印（用户可配）</h2>
                <p className="panel-sub">与工作台自身的「庆一 AI 品牌标识」独立分离：你可上传自己的双版 Logo 或关闭</p>
              </div>
              <button
                className={`btn btn-xs ${project.exportWatermark.enabled ? "btn-jade-active" : ""}`}
                onClick={() =>
                  onUpdateProject((p) => ({
                    ...p,
                    exportWatermark: { ...p.exportWatermark, enabled: !p.exportWatermark.enabled },
                  }))
                }
              >
                {project.exportWatermark.enabled ? "成片水印：开" : "成片水印：关"}
              </button>
            </div>

            <div className="field-grid">
              <div className="field">
                <label>水印不透明度 ({Math.round(project.exportWatermark.opacity * 100)}%)</label>
                <input
                  type="range"
                  min="0.15"
                  max="0.85"
                  step="0.05"
                  value={project.exportWatermark.opacity}
                  disabled={!project.exportWatermark.enabled}
                  onChange={(e) =>
                    onUpdateProject((p) => ({
                      ...p,
                      exportWatermark: { ...p.exportWatermark, opacity: Number(e.target.value) },
                    }))
                  }
                />
              </div>
              <div className="field">
                <label>上传自定义浅/深背景水印 SVG/PNG</label>
                <div className="flex-row">
                  <input
                    ref={darkLogoInputRef}
                    type="file"
                    accept="image/svg+xml,image/png"
                    style={{ display: "none" }}
                    onChange={(e) => handleWatermarkUpload(e, "darkBg")}
                  />
                  <input
                    ref={lightLogoInputRef}
                    type="file"
                    accept="image/svg+xml,image/png"
                    style={{ display: "none" }}
                    onChange={(e) => handleWatermarkUpload(e, "lightBg")}
                  />
                  <button className="btn btn-xs" onClick={() => darkLogoInputRef.current?.click()}>
                    暗景白 Logo
                  </button>
                  <button className="btn btn-xs" onClick={() => lightLogoInputRef.current?.click()}>
                    亮景黑 Logo
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
