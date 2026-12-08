import React, { useMemo, useRef, useState } from "react";
import { CheckSquare, Copy, FolderOutput, Magnet, Square, Upload } from "lucide-react";
import type { AssetItem, ProjectData } from "@shared/schema";
import {
  ingestMotionClips,
  packMotionCandidates,
  projectAssetUrl,
  scanDownloadsForMotion,
  type ProjectDetailResponse,
} from "../lib/api";

interface Props {
  project: ProjectData;
  fileMtimes: Record<string, number>;
  onUpdateAsset: (id: string, patch: Partial<AssetItem>) => void;
  onReplaceDetail: (detail: ProjectDetailResponse) => void;
  onToast: (msg: string) => void;
}

export const MotionHubTab: React.FC<Props> = ({
  project,
  fileMtimes,
  onUpdateAsset,
  onReplaceDetail,
  onToast,
}) => {
  const [i2vModel, setI2vModel] = useState("Google Flow (Veo 3.1)");
  const [filterMode, setFilterMode] = useState<"CANDIDATES" | "READY" | "ALL">("CANDIDATES");
  const [busyIngest, setBusyIngest] = useState(false);
  const [busyPack, setBusyPack] = useState(false);
  const [busyScan, setBusyScan] = useState(false);
  const batchVideoRef = useRef<HTMLInputElement | null>(null);

  const fps = project.canvas.fps || 24;

  const slotByAssetId = useMemo(() => {
    const map: Record<string, (typeof project.slots)[number]> = {};
    project.slots.forEach((slot, idx) => {
      const aid = project.order[idx];
      if (aid) map[aid] = slot;
    });
    return map;
  }, [project.slots, project.order]);

  const candidateAssets = project.assets.filter((a) =>
    Boolean(a.motion?.videoFile || a.motion?.tier || a.motion?.prompt)
  );
  const readyCount = project.assets.filter((a) => Boolean(a.motion?.videoFile)).length;
  const submittedCount = candidateAssets.filter((a) => Boolean(a.motion?.submitted || a.motion?.videoFile)).length;

  const displayed = project.assets.filter((a) => {
    if (filterMode === "READY") return Boolean(a.motion?.videoFile);
    if (filterMode === "CANDIDATES") return Boolean(a.motion?.videoFile || a.motion?.tier || a.motion?.prompt);
    return true;
  });

  const handleIngest = async (files: FileList | null, explicitId?: string) => {
    if (!files?.length) return;
    setBusyIngest(true);
    try {
      const res = await ingestMotionClips(project.meta.id, files, explicitId);
      onReplaceDetail(res);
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

  const handlePackCandidates = async () => {
    setBusyPack(true);
    try {
      const res = await packMotionCandidates(project.meta.id, true);
      onToast(`已打包 ${res.packedCount} 张中文命名首帧图到 flow_candidates/ 并在 Finder 打开！`);
    } catch (err) {
      onToast(`打包失败：${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setBusyPack(false);
    }
  };

  const handleScanDownloads = async () => {
    setBusyScan(true);
    try {
      const res = await scanDownloadsForMotion(project.meta.id, 72);
      onReplaceDetail(res);
      if (res.matched.length === 0) {
        onToast(`已扫描 ~/Downloads 近 72 小时 ${res.scannedCount} 个视频，未找到匹配当前项目首帧的新视频`);
      } else {
        const summary = res.matched
          .map((m) => `#${m.assetId} (RMSE ${m.rmse}, ${m.rawFrames}f)`)
          .join("、");
        onToast(`自动收片匹配 ${res.matched.length} 镜并解锁隐藏帧：${summary}`);
      }
    } catch (err) {
      onToast(`自动扫描收片失败：${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setBusyScan(false);
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      {/* Top Action Bar */}
      <div
        className="panel"
        style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 12 }}
      >
        <div>
          <h2 className="panel-title">通用图生视频（I2V）提单与自动收片体检</h2>
          <p className="panel-sub">
            1) 一键打包中文首帧图去 Flow/可灵/即梦生成 → 2) 一键扫描 <span className="mono">~/Downloads</span> 自动首帧匹配 +{" "}
            <span className="mono">-ignore_editlist 1</span> 解锁隐藏帧 + 终幕光流延展 + 6 帧体检条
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

          <button className="btn btn-gold-active" onClick={handlePackCandidates} disabled={busyPack}>
            <FolderOutput size={14} /> {busyPack ? "打包中..." : "打包中文首帧图 & 打开"}
          </button>

          <button className="btn btn-jade" onClick={handleScanDownloads} disabled={busyScan}>
            <Magnet size={14} /> {busyScan ? "扫描匹配解锁中..." : "扫描 Downloads 自动收片"}
          </button>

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
            <Upload size={14} /> {busyIngest ? "收片解锁中..." : "手动导入 MP4"}
          </button>
        </div>
      </div>

      {/* Filter & Status Bar */}
      <div className="flex-row" style={{ justifyContent: "space-between" }}>
        <div className="flex-row">
          <button
            className={`btn btn-xs ${filterMode === "CANDIDATES" ? "btn-active" : ""}`}
            onClick={() => setFilterMode("CANDIDATES")}
          >
            重点动效候选 ({candidateAssets.length})
          </button>
          <button
            className={`btn btn-xs ${filterMode === "READY" ? "btn-jade-active" : ""}`}
            onClick={() => setFilterMode("READY")}
          >
            已收片 ({readyCount})
          </button>
          <button
            className={`btn btn-xs ${filterMode === "ALL" ? "btn-gold-active" : ""}`}
            onClick={() => setFilterMode("ALL")}
          >
            全部 {project.assets.length} 镜（可自由增删候选）
          </button>
          <span className="badge badge-sky">
            提单进度 {submittedCount} / {candidateAssets.length}
          </span>
        </div>
        <span style={{ fontSize: 11.5, color: "var(--text-2)" }}>
          英文运镜 Prompt、提单勾选、起播偏移与倍速均实时自动写入 <span className="mono">project.json</span>
        </span>
      </div>

      <div className="motion-list">
        {displayed.map((item) => {
          const hasVideo = Boolean(item.motion?.videoFile);
          const stillUrl = projectAssetUrl(project.meta.id, item.stillFile, fileMtimes[item.stillFile]);
          const videoUrl = item.motion?.videoFile
            ? projectAssetUrl(project.meta.id, item.motion.videoFile, fileMtimes[item.motion.videoFile])
            : null;
          const stripUrl = item.motion?.stripFile
            ? projectAssetUrl(project.meta.id, item.motion.stripFile, fileMtimes[item.motion.stripFile])
            : null;
          const slot = slotByAssetId[item.id];
          const isSubmitted = Boolean(item.motion?.submitted);

          return (
            <div key={item.id} className="motion-card">
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <div className="frame-16x9" style={{ borderRadius: 8 }}>
                  {videoUrl ? (
                    <video src={videoUrl} poster={stillUrl} controls muted loop playsInline preload="metadata"></video>
                  ) : (
                    <img src={stillUrl} alt={item.zhTitle} loading="lazy" />
                  )}
                  <div style={{ position: "absolute", left: 8, top: 8, display: "flex", gap: 5, flexWrap: "wrap" }}>
                    <span className="slot-num">#{item.id}</span>
                    {slot && (
                      <span className="badge mono" style={{ background: "rgba(11,11,13,0.82)", color: "#F2EFE9" }}>
                        槽#{String(slot.slotIndex).padStart(2, "0")} · {(slot.durationFrames / fps).toFixed(2)}s
                      </span>
                    )}
                    {hasVideo ? (
                      <span className="badge badge-jade">已收片 {item.motion.grade || "OK"}</span>
                    ) : isSubmitted ? (
                      <span className="badge badge-sky">已提单待收片</span>
                    ) : item.motion?.tier ? (
                      <span className="badge badge-gold">待提单</span>
                    ) : (
                      <span className="badge">静帧</span>
                    )}
                  </div>
                </div>

                <div className="flex-row" style={{ gap: 6 }}>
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
                <div className="flex-row" style={{ justifyContent: "space-between", alignItems: "center" }}>
                  <div className="flex-row" style={{ gap: 8 }}>
                    <strong style={{ fontSize: 14 }}>{item.zhTitle}</strong>
                    <select
                      className="select"
                      style={{ width: "auto", padding: "3px 8px", fontSize: 11.5 }}
                      value={item.motion?.tier || ""}
                      onChange={(e) => {
                        const val = e.target.value as "" | "tier1" | "tier2" | "tier3";
                        onUpdateAsset(item.id, {
                          motion: { ...item.motion, tier: val || undefined },
                        });
                      }}
                    >
                      <option value="">非动效候选</option>
                      <option value="tier1">T1 必做（长镜/重拍）</option>
                      <option value="tier2">T2 强推候选</option>
                      <option value="tier3">T3 备选候选</option>
                    </select>
                  </div>

                  <div className="flex-row" style={{ gap: 6 }}>
                    <button
                      className={`btn btn-xs ${isSubmitted ? "btn-sky-active" : ""}`}
                      onClick={() =>
                        onUpdateAsset(item.id, {
                          motion: { ...item.motion, submitted: !isSubmitted },
                        })
                      }
                    >
                      {isSubmitted ? <CheckSquare size={12} /> : <Square size={12} />}
                      {isSubmitted ? "已提单" : "标记已提单"}
                    </button>
                    <button
                      className="btn btn-xs"
                      disabled={!item.motion?.prompt}
                      onClick={() => {
                        if (!item.motion?.prompt) return;
                        navigator.clipboard?.writeText(item.motion.prompt);
                        onToast(`已复制 #${item.id} 英文运镜 Prompt（适配 ${i2vModel}）`);
                      }}
                    >
                      <Copy size={12} /> 复制 I2V Prompt
                    </button>
                  </div>
                </div>

                {/* Inline editable motion idea */}
                <div className="field">
                  <label>中文动作设计 (motionIdea)</label>
                  <input
                    className="input"
                    style={{ padding: "5px 9px", fontSize: 12 }}
                    placeholder="例如：驼队沿沙脊缓慢向右走两步，长影跟随移动，机位死锁..."
                    value={item.motion?.motionIdea || ""}
                    onChange={(e) =>
                      onUpdateAsset(item.id, {
                        motion: { ...item.motion, motionIdea: e.target.value },
                      })
                    }
                  />
                </div>

                {/* Inline editable English I2V Prompt */}
                <div className="field">
                  <label>英文图生视频提单 Prompt（可随时微调，建议保留 Locked-off static camera）</label>
                  <textarea
                    className="input mono prompt-textarea"
                    rows={3}
                    placeholder="Locked-off static tripod camera, 24fps, 35mm film grain... Zero camera pan, tilt, or zoom."
                    value={item.motion?.prompt || ""}
                    onChange={(e) =>
                      onUpdateAsset(item.id, {
                        motion: { ...item.motion, prompt: e.target.value },
                      })
                    }
                  />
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
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
