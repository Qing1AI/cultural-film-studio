import React, { useRef, useState } from "react";
import { Copy, Upload } from "lucide-react";
import type { AssetItem, ProjectData } from "@shared/schema";
import { ingestMotionClips, projectAssetUrl } from "../lib/api";

interface Props {
  project: ProjectData;
  onUpdateAsset: (id: string, patch: Partial<AssetItem>) => void;
  onReplaceProject: (p: ProjectData) => void;
  onToast: (msg: string) => void;
}

export const MotionHubTab: React.FC<Props> = ({
  project,
  onUpdateAsset,
  onReplaceProject,
  onToast,
}) => {
  const [i2vModel, setI2vModel] = useState("Google Flow (Veo 3.1)");
  const [filterMode, setFilterMode] = useState<"CANDIDATES" | "READY" | "ALL">("CANDIDATES");
  const [busyIngest, setBusyIngest] = useState(false);
  const batchVideoRef = useRef<HTMLInputElement | null>(null);

  const candidates = project.assets.filter((a) => {
    if (filterMode === "READY") return Boolean(a.motion?.videoFile);
    if (filterMode === "CANDIDATES") return Boolean(a.motion?.videoFile || a.motion?.tier || a.motion?.prompt);
    return true;
  });

  const handleIngest = async (files: FileList | null, explicitId?: string) => {
    if (!files?.length) return;
    setBusyIngest(true);
    try {
      const res = await ingestMotionClips(project.meta.id, files, explicitId);
      onReplaceProject(res.project);
      const summary = res.matched
        .map((m) => `#${m.assetId} (${m.rawFrames}f${m.extendedClosing ? "·已光流延展" : ""})`)
        .join("、");
      onToast(`收片成功！已自动匹配并解锁 elst 隐藏帧：${summary || "完成"}`);
    } catch (err) {
      onToast(`收片失败：${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setBusyIngest(false);
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <div
        className="panel"
        style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 12 }}
      >
        <div>
          <h2 className="panel-title">通用图生视频（I2V）提单与自动收片体检</h2>
          <p className="panel-sub">
            支持拖入任意 MP4/MOV 自动 64×36 首帧视觉匹配、强制 FFmpeg <span className="mono">-ignore_editlist 1</span> 解锁隐藏帧、终幕光流延展并生成 6 帧动效条
          </p>
        </div>

        <div className="flex-row">
          <select
            className="select"
            style={{ width: "auto" }}
            value={i2vModel}
            onChange={(e) => setI2vModel(e.target.value)}
          >
            <option>Google Flow (Veo 3.1)</option>
            <option>可灵 Kling 2.1 / O1</option>
            <option>即梦 Seedance</option>
            <option>Runway Gen-4</option>
          </select>
          <input
            ref={batchVideoRef}
            type="file"
            accept="video/mp4,video/quicktime"
            multiple
            style={{ display: "none" }}
            onChange={(e) => {
              void handleIngest(e.target.files);
              e.target.value = "";
            }}
          />
          <button
            className="btn btn-accent"
            onClick={() => batchVideoRef.current?.click()}
            disabled={busyIngest}
          >
            <Upload size={14} /> {busyIngest ? "FFmpeg 匹配与 elst 解锁中..." : "批量导入 MP4 自动收片"}
          </button>
        </div>
      </div>

      <div className="flex-row" style={{ justifyContent: "space-between" }}>
        <div className="flex-row">
          <button
            className={`btn btn-xs ${filterMode === "CANDIDATES" ? "btn-active" : ""}`}
            onClick={() => setFilterMode("CANDIDATES")}
          >
            重点动效候选 ({project.assets.filter((a) => a.motion?.videoFile || a.motion?.tier).length})
          </button>
          <button
            className={`btn btn-xs ${filterMode === "READY" ? "btn-jade-active" : ""}`}
            onClick={() => setFilterMode("READY")}
          >
            已收片 ({project.assets.filter((a) => a.motion?.videoFile).length})
          </button>
          <button
            className={`btn btn-xs ${filterMode === "ALL" ? "btn-gold-active" : ""}`}
            onClick={() => setFilterMode("ALL")}
          >
            全部 {project.assets.length} 镜
          </button>
        </div>
        <span style={{ fontSize: 11.5, color: "var(--text-2)" }}>
          微调起播偏移与倍速后会自动写入 <span className="mono">project.json</span>，并实时同步到第 04 步舞台与第 05 步渲染
        </span>
      </div>

      <div className="motion-list">
        {candidates.map((item) => {
          const hasVideo = Boolean(item.motion?.videoFile);
          const stillUrl = projectAssetUrl(project.meta.id, item.stillFile);
          const videoUrl = item.motion?.videoFile ? projectAssetUrl(project.meta.id, item.motion.videoFile) : null;
          const stripUrl = item.motion?.stripFile ? projectAssetUrl(project.meta.id, item.motion.stripFile) : null;

          return (
            <div key={item.id} className="motion-card">
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <div className="frame-16x9" style={{ borderRadius: 8 }}>
                  {videoUrl ? (
                    <video src={videoUrl} poster={stillUrl} controls muted loop playsInline preload="metadata"></video>
                  ) : (
                    <img src={stillUrl} alt={item.zhTitle} loading="lazy" />
                  )}
                  <div style={{ position: "absolute", left: 8, top: 8, display: "flex", gap: 5 }}>
                    <span className="slot-num">#{item.id}</span>
                    {hasVideo ? (
                      <span className="badge badge-jade">已收片 {item.motion.grade || "OK"}</span>
                    ) : (
                      <span className="badge badge-gold">待生成</span>
                    )}
                  </div>
                </div>

                <div className="flex-row">
                  {item.motion?.elstUnlocked && (
                    <span className="badge badge-jade">elst 已解锁 · {item.motion.rawFrames || "?"}f</span>
                  )}
                  {item.motion?.extendedClosing && <span className="badge badge-sky">终幕光流延展</span>}
                  <label className="btn btn-xs" style={{ marginLeft: "auto" }}>
                    <Upload size={11} /> 绑定 MP4
                    <input
                      type="file"
                      accept="video/mp4,video/quicktime"
                      style={{ display: "none" }}
                      onChange={(e) => {
                        void handleIngest(e.target.files, item.id);
                        e.target.value = "";
                      }}
                    />
                  </label>
                </div>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                <div className="flex-row" style={{ justifyContent: "space-between" }}>
                  <div>
                    <strong style={{ fontSize: 14 }}>{item.zhTitle}</strong>
                    {item.motion?.motionIdea && (
                      <div style={{ fontSize: 12, color: "var(--text-2)", marginTop: 2 }}>
                        动作设计：{item.motion.motionIdea}
                      </div>
                    )}
                  </div>
                  {item.motion?.prompt && (
                    <button
                      className="btn btn-xs"
                      onClick={() => {
                        navigator.clipboard?.writeText(item.motion.prompt);
                        onToast(`已复制 #${item.id} 英文运镜 Prompt（适配 ${i2vModel}）`);
                      }}
                    >
                      <Copy size={12} /> 复制 I2V Prompt
                    </button>
                  )}
                </div>

                {hasVideo && (
                  <div className="slider-row">
                    <div className="slider-ctrl">
                      <div className="flex-row" style={{ justifyContent: "space-between", fontSize: 11.5 }}>
                        <span>起播秒数偏移 <span className="mono">startOffsetSec</span></span>
                        <strong className="mono" style={{ color: "var(--accent)" }}>
                          {(item.motion.startOffsetSec || 0).toFixed(2)}s
                        </strong>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="3.0"
                        step="0.05"
                        value={item.motion.startOffsetSec || 0}
                        onChange={(e) =>
                          onUpdateAsset(item.id, {
                            motion: { ...item.motion, startOffsetSec: Number(e.target.value) },
                          })
                        }
                      />
                    </div>
                    <div className="slider-ctrl">
                      <div className="flex-row" style={{ justifyContent: "space-between", fontSize: 11.5 }}>
                        <span>播放倍速 <span className="mono">playbackRate</span></span>
                        <strong className="mono" style={{ color: "var(--gold)" }}>
                          {(item.motion.playbackRate || 1).toFixed(2)}×
                        </strong>
                      </div>
                      <input
                        type="range"
                        min="0.75"
                        max="1.8"
                        step="0.05"
                        value={item.motion.playbackRate || 1}
                        onChange={(e) =>
                          onUpdateAsset(item.id, {
                            motion: { ...item.motion, playbackRate: Number(e.target.value) },
                          })
                        }
                      />
                    </div>
                  </div>
                )}

                {stripUrl && (
                  <div>
                    <div style={{ fontSize: 11, fontWeight: 700, color: "var(--jade)" }}>
                      6 帧动效体检条（解锁隐藏帧后全段抽帧）：{item.motion.note}
                    </div>
                    <img className="strip-img" src={stripUrl} alt={`#${item.id} 6-frame strip`} loading="lazy" />
                  </div>
                )}

                {item.motion?.prompt && <div className="prompt-code">{item.motion.prompt}</div>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
