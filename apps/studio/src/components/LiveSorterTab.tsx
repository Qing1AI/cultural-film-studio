import React, { useMemo, useState } from "react";
import { ArrowLeftRight, Compass, Pause, Play, RotateCcw, SkipBack } from "lucide-react";
import { buildMasterArcSvgPath, type AssetItem, type ProjectData } from "@shared/schema";
import { projectAssetUrl } from "../lib/api";
import { TypographyOverlay } from "./TypographyOverlay";

interface Props {
  project: ProjectData;
  audioState: { isPlaying: boolean; currentTime: number };
  activeSlotIdx: number;
  beatFlash: boolean;
  videoPoolRef: React.RefObject<HTMLDivElement | null>;
  onTogglePlay: () => void;
  onRestart: () => void;
  onSeekToSlot: (idx: number, autoplay?: boolean) => void;
  onAuditionSlot: (idx: number) => void;
  onSwitchPreset: (presetId: "36" | "26") => void;
  onReorder: (fromIdx: number, toIdx: number, mode: "swap" | "insert") => void;
  canUndo: boolean;
  onUndo: () => void;
  onToast: (msg: string) => void;
}

export const LiveSorterTab: React.FC<Props> = ({
  project,
  audioState,
  activeSlotIdx,
  beatFlash,
  videoPoolRef,
  onTogglePlay,
  onRestart,
  onSeekToSlot,
  onAuditionSlot,
  onSwitchPreset,
  onReorder,
  canUndo,
  onUndo,
  onToast,
}) => {
  const [sortMode, setSortMode] = useState<"swap" | "insert">("swap");
  const [showText, setShowText] = useState(true);
  const [showArc, setShowArc] = useState(false);
  const [highlightVeo, setHighlightVeo] = useState(false);
  const [dragFrom, setDragFrom] = useState<number | null>(null);
  const [dragOver, setDragOver] = useState<number | null>(null);
  const [playingCardId, setPlayingCardId] = useState<string | null>(null);
  const [jumpDrafts, setJumpDrafts] = useState<Record<number, string>>({});

  const fps = project.canvas.fps || 24;
  const arcPath = useMemo(
    () =>
      buildMasterArcSvgPath(
        project.canvas.arcCx,
        project.canvas.arcApexY,
        project.canvas.arcRadius,
        project.canvas.width
      ),
    [project.canvas]
  );

  const assetsById = useMemo(() => {
    const map: Record<string, AssetItem> = {};
    for (const a of project.assets) map[a.id] = a;
    return map;
  }, [project.assets]);

  const activeCount = project.slots.length;
  const activeIds = project.order.slice(0, activeCount);
  const reserveIds = project.order.slice(activeCount);

  if (!project.assets.length || !activeIds.length) {
    return (
      <div className="panel" style={{ textAlign: "center", padding: 48, color: "var(--text-2)" }}>
        当前项目尚未导入分镜素材。请先在左侧「02 静图盲审」上传静图，再回到实时调序台试看排片。
      </div>
    );
  }

  const safeIdx = Math.min(activeSlotIdx, activeCount - 1);
  const curSlot = project.slots[safeIdx] || project.slots[0];
  const curAsset = assetsById[activeIds[safeIdx]] || project.assets[0];

  const curFrame = Math.floor(audioState.currentTime * fps);
  const typo = project.typography;
  const rampP = Math.min(
    1,
    Math.max(0, (curFrame - typo.startFrame) / Math.max(1, typo.endFrame - typo.startFrame))
  );
  const continuousPx = typo.startPx + rampP * (typo.endPx - typo.startPx);
  const curCopy = curSlot.textGroup === "none" ? "" : typo.acts[curSlot.textGroup] || "";
  const isClosing = curSlot.textGroup === "closing";
  const curInk: "white" | "black" = curAsset.polarity === "L" ? "black" : "white";

  const activeVeoCount = activeIds.filter((id) => Boolean(assetsById[id]?.motion?.videoFile)).length;
  const veoFrames = project.slots.reduce(
    (acc, s, i) => acc + (assetsById[activeIds[i]]?.motion?.videoFile ? s.durationFrames : 0),
    0
  );
  const veoPct = Math.round((veoFrames / Math.max(1, project.canvas.totalFrames)) * 100);

  const watermarkSrc =
    curAsset.polarity === "L"
      ? project.exportWatermark.lightBgLogo
        ? projectAssetUrl(project.meta.id, project.exportWatermark.lightBgLogo)
        : "/shared-assets/brand/logo_ink.svg"
      : project.exportWatermark.darkBgLogo
        ? projectAssetUrl(project.meta.id, project.exportWatermark.darkBgLogo)
        : "/shared-assets/brand/logo_white.svg";

  const handleDropOn = (targetPos: number) => {
    if (dragFrom !== null && dragFrom !== targetPos) {
      onReorder(dragFrom, targetPos, sortMode);
    }
    setDragFrom(null);
    setDragOver(null);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      {/* Toolbar */}
      <div className="filter-bar">
        <div className="flex-row">
          <button className="btn btn-jade" onClick={onTogglePlay}>
            {audioState.isPlaying ? <Pause size={13} /> : <Play size={13} />}
            {audioState.isPlaying ? "暂停舞台 (Space)" : "从头试看全片"}
          </button>
          <button className="btn btn-xs" onClick={onRestart}>
            <SkipBack size={12} /> 重头
          </button>
          <div style={{ width: 1, height: 18, background: "var(--border-strong)" }}></div>
          {(["36", "26"] as const).map((pk) => (
            <button
              key={pk}
              className={`btn btn-xs ${project.audio.activePresetId === pk ? "btn-active" : ""}`}
              onClick={() => onSwitchPreset(pk)}
            >
              {pk} 卡{pk === "36" ? "（经典满编）" : "（精编 + 备选池）"}
            </button>
          ))}
          <div style={{ width: 1, height: 18, background: "var(--border-strong)" }}></div>
          <button
            className={`btn btn-xs ${sortMode === "swap" ? "btn-active" : ""}`}
            onClick={() => setSortMode("swap")}
          >
            <ArrowLeftRight size={12} /> 互换模式
          </button>
          <button
            className={`btn btn-xs ${sortMode === "insert" ? "btn-active" : ""}`}
            onClick={() => setSortMode("insert")}
          >
            插入顺移
          </button>
        </div>

        <div className="flex-row">
          <button
            className={`btn btn-xs ${highlightVeo ? "btn-jade-active" : ""}`}
            onClick={() => setHighlightVeo((v) => !v)}
          >
            高亮真视频 ({activeVeoCount})
          </button>
          <button className={`btn btn-xs ${showText ? "btn-active" : ""}`} onClick={() => setShowText((v) => !v)}>
            叠字：{showText ? "开" : "关"}
          </button>
          <button
            className={`btn btn-xs ${showArc ? "btn-gold-active" : ""}`}
            onClick={() => setShowArc((v) => !v)}
          >
            <Compass size={12} /> 锁弧线：{showArc ? "开" : "关"}
          </button>
          <button className="btn btn-xs" onClick={onUndo} disabled={!canUndo}>
            <RotateCcw size={12} /> 撤销
          </button>
        </div>
      </div>

      {/* Docked Live Cinema Stage */}
      <div className="stage-dock">
        <div className={`cinema-stage ${beatFlash ? "beat-flash" : ""}`}>
          <img className="still-bg" src={projectAssetUrl(project.meta.id, curAsset.stillFile)} alt={curAsset.zhTitle} />

          <div className="vid-pool" ref={videoPoolRef}>
            {project.assets
              .filter((a) => Boolean(a.motion?.videoFile))
              .map((a) => (
                <video
                  key={a.id}
                  data-asset-id={a.id}
                  src={projectAssetUrl(project.meta.id, a.motion.videoFile!)}
                  muted
                  playsInline
                  preload="auto"
                  className={curAsset.id === a.id && Boolean(curAsset.motion?.videoFile) ? "active" : ""}
                ></video>
              ))}
          </div>

          {showArc && (
            <svg className="overlay-svg" viewBox="0 0 1920 1080" preserveAspectRatio="none" style={{ zIndex: 5 }}>
              <path
                d={arcPath}
                fill="none"
                stroke="rgba(217, 167, 74, 0.85)"
                strokeWidth="4"
                strokeDasharray="16 10"
              ></path>
            </svg>
          )}

          {project.exportWatermark.enabled && (
            <img
              className="stage-watermark"
              style={{ opacity: project.exportWatermark.opacity }}
              src={watermarkSrc}
              alt="成片水印预览"
            />
          )}

          <TypographyOverlay
            text={curCopy}
            isClosing={isClosing}
            ink={curInk}
            fontSize={continuousPx}
            baselineY={curSlot.baselineY}
            arcRadius={typo.arcRadius}
            show={showText}
          />

          <div className="stage-grain"></div>

          <div className="stage-hud">
            <span>#{String(curSlot.slotIndex).padStart(2, "0")} / {activeCount}</span>
            <span style={{ color: "var(--gold)" }}>{audioState.currentTime.toFixed(2)}s</span>
            {curAsset.motion?.videoFile && (
              <span style={{ color: "#4ADE80" }}>VEO {curAsset.motion.playbackRate}×</span>
            )}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 11 }}>
          <div className="flex-row" style={{ justifyContent: "space-between" }}>
            <div>
              <strong style={{ fontSize: 14.5 }}>
                #{String(curSlot.slotIndex).padStart(2, "0")} · {curAsset.zhTitle}
              </strong>
              <div style={{ fontSize: 12, color: "var(--text-2)", marginTop: 2 }}>
                {curSlot.act} · {(curSlot.startFrame / fps).toFixed(2)}s–
                {((curSlot.startFrame + curSlot.durationFrames) / fps).toFixed(2)}s ({curSlot.durationFrames}f) ·{" "}
                {curSlot.tip}
              </div>
            </div>
            <div className="flex-row">
              <span className="badge badge-jade">真视频占片长 {veoPct}%</span>
              <span className={`badge badge-${curAsset.polarity}`}>
                {curAsset.polarity === "L" ? "亮底 L" : "暗底 D"}
              </span>
            </div>
          </div>

          <div className="timeline-track">
            {project.slots.map((s, idx) => {
              const asset = assetsById[activeIds[idx]];
              return (
                <div
                  key={s.slotIndex}
                  className={`tl-block ${s.beatLevel} ${idx === safeIdx ? "active" : ""} ${asset?.motion?.videoFile ? "has-veo" : ""}`}
                  style={{ flex: s.durationFrames }}
                  title={`#${s.slotIndex} · ${asset?.zhTitle || ""}`}
                  onClick={() => onSeekToSlot(idx, true)}
                ></div>
              );
            })}
          </div>

          <div className="flex-row" style={{ justifyContent: "space-between", fontSize: 11.5, color: "var(--text-2)" }}>
            <div className="flex-row" style={{ gap: 10 }}>
              <span><strong style={{ color: "var(--accent)" }}>■</strong> 强重拍/爆点</span>
              <span><strong style={{ color: "var(--violet)" }}>■</strong> 1s+ 长镜位</span>
              <span><strong style={{ color: "var(--sky)" }}>■</strong> 4.17s 终幕</span>
              <span><strong style={{ color: "#4ADE80" }}>▂</strong> 真视频</span>
            </div>
            <span className="mono">拖拽卡片即刻自动保存 project.json</span>
          </div>

          <div className="info-box" style={{ padding: "9px 12px" }}>
            <div style={{ fontSize: 11.5, color: "var(--text-2)", lineHeight: 1.6 }}>
              <strong style={{ color: "var(--text)" }}>槽位锁死原则：</strong>
              时长、重拍切点与四幕弧字绑定在固定槽位上，拖拽卡片只交换素材位置。点击单卡「听节拍」可精确试听该槽位配乐切片，完成后切至「05 渲染验收」直接出片。
            </div>
          </div>
        </div>
      </div>

      {/* Active Slots Grid */}
      <div className="flex-row" style={{ justifyContent: "space-between" }}>
        <strong style={{ fontSize: 14 }}>入选成片槽位（共 {activeCount} 卡）</strong>
        <span style={{ fontSize: 11.5, color: "var(--text-2)" }}>
          当前模式：{sortMode === "swap" ? "互换位置（推荐）" : "插入顺移"}
        </span>
      </div>

      <div className="sorter-grid">
        {project.slots.map((slot, idx) => {
          const aid = activeIds[idx];
          const asset = assetsById[aid];
          if (!asset) return null;
          const prevPol = idx > 0 ? assetsById[activeIds[idx - 1]]?.polarity : null;
          const hasClash = prevPol && prevPol === asset.polarity && idx < activeCount - 1;
          const slotCopy = slot.textGroup === "none" ? "" : typo.acts[slot.textGroup];
          const hasVeo = Boolean(asset.motion?.videoFile);
          const isDim = highlightVeo && !hasVeo;
          const startSec = slot.startFrame / fps;
          const endSec = (slot.startFrame + slot.durationFrames) / fps;

          return (
            <div
              key={slot.slotIndex}
              className={`slot-card beat-${slot.beatLevel} ${idx === safeIdx ? "playing-now" : ""} ${dragOver === idx ? "drag-over" : ""} ${isDim ? "dimmed" : ""}`}
              onDragOver={(e) => {
                e.preventDefault();
                if (dragOver !== idx) setDragOver(idx);
              }}
              onDragLeave={() => setDragOver(null)}
              onDrop={(e) => {
                e.preventDefault();
                handleDropOn(idx);
              }}
            >
              <div className="slot-top">
                <div className="slot-row">
                  <div className="flex-row" style={{ gap: 5 }}>
                    <span className="slot-num">#{String(slot.slotIndex).padStart(2, "0")}</span>
                    <span className="badge mono">{(slot.durationFrames / fps).toFixed(2)}s · {slot.durationFrames}f</span>
                    {slotCopy && <span className="badge badge-violet">“{slotCopy}”</span>}
                  </div>
                  <button className="btn btn-xs" onClick={() => onAuditionSlot(idx)}>
                    <Play size={10} /> 听节拍
                  </button>
                </div>
                <div className="slot-row">
                  <span
                    style={{
                      fontSize: 11,
                      fontWeight: 700,
                      color: slot.beatLevel === "heavy" ? "var(--accent)" : "var(--text-2)",
                    }}
                  >
                    {slot.beatLabel}
                  </span>
                  <span className="mono" style={{ fontSize: 10.5, color: "var(--text-3)" }}>
                    {startSec.toFixed(2)}s–{endSec.toFixed(2)}s
                  </span>
                </div>
              </div>

              <div
                className="drag-body"
                draggable
                onDragStart={() => setDragFrom(idx)}
                onDragEnd={() => {
                  setDragFrom(null);
                  setDragOver(null);
                }}
              >
                <div className="frame-16x9" onClick={() => onSeekToSlot(idx, false)}>
                  {playingCardId === asset.id && hasVeo ? (
                    <video
                      src={projectAssetUrl(project.meta.id, asset.motion.videoFile!)}
                      autoPlay
                      muted
                      loop
                      playsInline
                    ></video>
                  ) : (
                    <img src={projectAssetUrl(project.meta.id, asset.stillFile)} alt={asset.zhTitle} loading="lazy" />
                  )}
                  {showArc && (
                    <svg className="overlay-svg" viewBox="0 0 1920 1080" preserveAspectRatio="none">
                      <path
                        d={arcPath}
                        fill="none"
                        stroke="rgba(217, 167, 74, 0.78)"
                        strokeWidth="4"
                        strokeDasharray="16 10"
                      ></path>
                    </svg>
                  )}
                  {hasVeo && (
                    <>
                      <span className="veo-chip">真视频 {asset.motion.grade || "OK"}</span>
                      <button
                        className="veo-inline-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          setPlayingCardId((cur) => (cur === asset.id ? null : asset.id));
                        }}
                      >
                        {playingCardId === asset.id ? "停止预览" : "试看动效"}
                      </button>
                    </>
                  )}
                </div>

                <div className="card-body">
                  <div className="card-title">{asset.zhTitle}</div>
                  <div className="flex-row" style={{ gap: 5 }}>
                    <span className={`badge badge-${asset.polarity}`}>
                      {asset.polarity === "L" ? "亮底 L" : "暗底 D"}
                    </span>
                    <span className="badge mono">素材 #{asset.id}</span>
                    {hasClash && <span className="badge badge-gold">同明暗连镜</span>}
                  </div>

                  <div className="flex-row" style={{ marginTop: "auto", paddingTop: 4, justifyContent: "space-between" }}>
                    <div className="flex-row" style={{ gap: 4 }}>
                      <button className="btn btn-xs" disabled={idx === 0} onClick={() => onReorder(idx, idx - 1, "swap")}>
                        ◀
                      </button>
                      <button
                        className="btn btn-xs"
                        disabled={idx === activeCount - 1}
                        onClick={() => onReorder(idx, idx + 1, "swap")}
                      >
                        ▶
                      </button>
                    </div>
                    <div className="flex-row" style={{ gap: 4 }}>
                      <span style={{ fontSize: 11, color: "var(--text-3)" }}>换至 #</span>
                      <input
                        className="jump-input"
                        value={jumpDrafts[idx] ?? ""}
                        placeholder={String(slot.slotIndex)}
                        onChange={(e) => setJumpDrafts((d) => ({ ...d, [idx]: e.target.value }))}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            const n = parseInt(jumpDrafts[idx] || "", 10);
                            if (n >= 1 && n <= activeCount && n - 1 !== idx) {
                              onReorder(idx, n - 1, sortMode);
                              setJumpDrafts((d) => ({ ...d, [idx]: "" }));
                            }
                          }
                        }}
                      />
                      <button
                        className="btn btn-xs"
                        onClick={() => {
                          const n = parseInt(jumpDrafts[idx] || "", 10);
                          if (n >= 1 && n <= activeCount && n - 1 !== idx) {
                            onReorder(idx, n - 1, sortMode);
                            setJumpDrafts((d) => ({ ...d, [idx]: "" }));
                          } else {
                            onToast(`请输入 1–${activeCount} 之间的目标槽位号`);
                          }
                        }}
                      >
                        跳转
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Reserve Pool */}
      {reserveIds.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 10 }}>
          <div className="divider"></div>
          <strong style={{ fontSize: 14 }}>
            备选 / 淘汰素材池（剩余 {reserveIds.length} 镜 · 可直接拖入上方任意槽位互换）
          </strong>
          <div className="reserve-grid">
            {reserveIds.map((aid, rIdx) => {
              const globalIdx = activeCount + rIdx;
              const asset = assetsById[aid];
              if (!asset) return null;
              return (
                <div
                  key={aid}
                  className="reserve-card"
                  draggable
                  onDragStart={() => setDragFrom(globalIdx)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    handleDropOn(globalIdx);
                  }}
                >
                  <div className="frame-16x9">
                    <img src={projectAssetUrl(project.meta.id, asset.stillFile)} alt={asset.zhTitle} loading="lazy" />
                    {asset.motion?.videoFile && <span className="veo-chip">真视频 {asset.motion.grade || "OK"}</span>}
                  </div>
                  <div className="card-body">
                    <div className="card-title">#{asset.id} · {asset.zhTitle}</div>
                    <div className="flex-row" style={{ justifyContent: "space-between" }}>
                      <span className={`badge badge-${asset.polarity}`}>
                        {asset.polarity === "L" ? "亮底 L" : "暗底 D"}
                      </span>
                      <button className="btn btn-xs btn-active" onClick={() => onReorder(globalIdx, 0, "swap")}>
                        换入 #01
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
