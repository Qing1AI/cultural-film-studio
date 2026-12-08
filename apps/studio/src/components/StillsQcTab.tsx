import React, { useMemo, useRef, useState } from "react";
import { CheckCheck, ChevronLeft, ChevronRight, Compass, Copy, Eye, Type, Upload, X } from "lucide-react";
import { buildMasterArcSvgPath, type AssetItem, type ProjectData, type QcStatus } from "@shared/schema";
import { projectAssetUrl, uploadStills, type ProjectDetailResponse } from "../lib/api";
import { TypographyOverlay } from "./TypographyOverlay";

interface Props {
  project: ProjectData;
  fileMtimes: Record<string, number>;
  onUpdateAsset: (id: string, patch: Partial<AssetItem>) => void;
  onUpdateProject: (updater: (p: ProjectData) => ProjectData) => void;
  onReplaceDetail: (detail: ProjectDetailResponse) => void;
  onToast: (msg: string) => void;
}

const QC_LABELS: Record<QcStatus, string> = {
  pending: "待审",
  approved: "通过",
  redraw: "重绘",
  replace: "换题材",
};

export const StillsQcTab: React.FC<Props> = ({
  project,
  fileMtimes,
  onUpdateAsset,
  onUpdateProject,
  onReplaceDetail,
  onToast,
}) => {
  const [showArc, setShowArc] = useState(true);
  const [showSafe, setShowSafe] = useState(false);
  const [showCopyPreview, setShowCopyPreview] = useState(true);
  const [polFilter, setPolFilter] = useState<"ALL" | "L" | "D">("ALL");
  const [statusFilter, setStatusFilter] = useState<"ALL" | QcStatus>("ALL");
  const [inspectId, setInspectId] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const batchInputRef = useRef<HTMLInputElement | null>(null);
  const replaceInputRef = useRef<HTMLInputElement | null>(null);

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

  // Map each asset ID to its currently assigned timeline slot (for duration + live text overlay preview!)
  const slotByAssetId = useMemo(() => {
    const map: Record<string, (typeof project.slots)[number]> = {};
    project.slots.forEach((slot, idx) => {
      const aid = project.order[idx];
      if (aid) map[aid] = slot;
    });
    return map;
  }, [project.slots, project.order]);

  const counts = useMemo(() => {
    const c = { pending: 0, approved: 0, redraw: 0, replace: 0 };
    for (const a of project.assets) {
      c[a.qcStatus] = (c[a.qcStatus] || 0) + 1;
    }
    return c;
  }, [project.assets]);

  const filtered = project.assets.filter((a) => {
    if (polFilter !== "ALL" && a.polarity !== polFilter) return false;
    if (statusFilter !== "ALL" && a.qcStatus !== statusFilter) return false;
    return true;
  });

  const inspectedIdx = filtered.findIndex((a) => a.id === inspectId);
  const inspected = inspectedIdx >= 0 ? filtered[inspectedIdx] : project.assets.find((a) => a.id === inspectId) || null;

  const getSlotTextMeta = (asset: AssetItem) => {
    const slot = slotByAssetId[asset.id];
    if (!slot || slot.textGroup === "none") {
      return { slot, copy: "", isClosing: false, fontSize: 120 };
    }
    const typo = project.typography;
    const midFrame = slot.startFrame + Math.floor(slot.durationFrames / 2);
    const rampP = Math.min(
      1,
      Math.max(0, (midFrame - typo.startFrame) / Math.max(1, typo.endFrame - typo.startFrame))
    );
    const fontSize = typo.startPx + rampP * (typo.endPx - typo.startPx);
    return {
      slot,
      copy: typo.acts[slot.textGroup] || "",
      isClosing: slot.textGroup === "closing",
      fontSize,
    };
  };

  const handleUploadFiles = async (files: FileList | null, replaceId?: string) => {
    if (!files?.length) return;
    setUploading(true);
    try {
      const res = await uploadStills(project.meta.id, files, replaceId);
      onReplaceDetail(res);
      onToast(
        replaceId
          ? `已替换素材 #${replaceId} 并自动刷新缓存与明暗极性`
          : `已批量导入 ${res.uploadedCount} 张静图并自动检测明暗极性`
      );
    } catch (err) {
      onToast(`上传失败：${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setUploading(false);
    }
  };

  const handleApproveAllPending = () => {
    const targetCount = counts.pending;
    if (!targetCount) {
      onToast("当前没有待审镜头");
      return;
    }
    onUpdateProject((p) => ({
      ...p,
      assets: p.assets.map((a) => (a.qcStatus === "pending" ? { ...a, qcStatus: "approved" } : a)),
    }));
    onToast(`已将 ${targetCount} 张待审静图一键标记为「通过」`);
  };

  const exportRevisionList = () => {
    const revs = project.assets.filter((a) => a.qcStatus === "redraw" || a.qcStatus === "replace");
    const pendings = project.assets.filter((a) => a.qcStatus === "pending");

    if (!revs.length) {
      if (pendings.length > 0) {
        onToast(`当前无「重绘/换题材」项，还有 ${pendings.length} 张「待审」静图尚未拍板`);
      } else {
        onToast(`当前 ${project.assets.length}/${project.assets.length} 静图全部通过！可推进第 03 步动效体检`);
      }
      return;
    }

    const lines = [
      `# 静图审片修改清单 · ${project.meta.title} (\`projects/${project.meta.id}/project.json\`)`,
      `共需处理 **${revs.length}** 镜（重绘 ${counts.redraw} / 换题材 ${counts.replace}，已通过 ${counts.approved}/${project.assets.length}）：`,
      "",
      ...revs.map((r) => {
        const slot = slotByAssetId[r.id];
        const tag = r.qcStatus === "redraw" ? "重绘" : "换题材";
        const slotText = slot ? `槽#${String(slot.slotIndex).padStart(2, "0")} (${(slot.durationFrames / fps).toFixed(2)}s)` : "未排入槽位";
        const notePart = r.qcNote ? `\n  - 修改意见：${r.qcNote}` : "";
        const briefPart = r.shotBrief ? `\n  - 原分镜说明：${r.shotBrief}` : "";
        return `- **#${r.id} [${tag}] ${r.zhTitle}**（${slotText} · ${r.polarity === "L" ? "亮底L" : "暗底D"} · \`${r.stillFile}\`）${notePart}${briefPart}`;
      }),
      "",
      `请按以上意见定向更新对应静图并回写 \`projects/${project.meta.id}/project.json\`（重绘完成后将 \`qcStatus\` 设为 \`"pending"\`，并运行 \`npm run check-project -- --project ${project.meta.id} --fix-polarity\`）。`,
    ];

    navigator.clipboard?.writeText(lines.join("\n"));
    onToast(`已复制 ${revs.length} 条 Agent 专用修改清单，直接粘贴给 Codex / Claude Code 即可定点重绘`);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      {/* Top Filter & Batch Action Bar */}
      <div className="filter-bar">
        <div className="flex-row" style={{ gap: 6 }}>
          <button
            className={`btn btn-xs ${statusFilter === "ALL" ? "btn-active" : ""}`}
            onClick={() => setStatusFilter("ALL")}
          >
            全部 ({project.assets.length})
          </button>
          <button
            className={`btn btn-xs ${statusFilter === "pending" ? "btn-sky-active" : ""}`}
            onClick={() => setStatusFilter("pending")}
          >
            待审 ({counts.pending})
          </button>
          <button
            className={`btn btn-xs ${statusFilter === "approved" ? "btn-jade-active" : ""}`}
            onClick={() => setStatusFilter("approved")}
          >
            通过 ({counts.approved})
          </button>
          <button
            className={`btn btn-xs ${statusFilter === "redraw" ? "btn-active" : ""}`}
            onClick={() => setStatusFilter("redraw")}
          >
            重绘 ({counts.redraw})
          </button>
          <button
            className={`btn btn-xs ${statusFilter === "replace" ? "btn-gold-active" : ""}`}
            onClick={() => setStatusFilter("replace")}
          >
            换题材 ({counts.replace})
          </button>

          <div style={{ width: 1, height: 16, background: "var(--border-strong)" }}></div>

          {(["ALL", "L", "D"] as const).map((p) => (
            <button
              key={p}
              className={`btn btn-xs ${polFilter === p ? "btn-active" : ""}`}
              onClick={() => setPolFilter(p)}
            >
              {p === "ALL" ? "全部明暗" : p === "L" ? "亮底 L" : "暗底 D"}
            </button>
          ))}
        </div>

        <div className="flex-row" style={{ gap: 6 }}>
          <button
            className={`btn btn-xs ${showArc ? "btn-gold-active" : ""}`}
            onClick={() => setShowArc((v) => !v)}
          >
            <Compass size={12} /> 锁弧线：{showArc ? "开" : "关"}
          </button>
          <button
            className={`btn btn-xs ${showCopyPreview ? "btn-active" : ""}`}
            onClick={() => setShowCopyPreview((v) => !v)}
          >
            <Type size={12} /> 叠字预览：{showCopyPreview ? "开" : "关"}
          </button>
          <button
            className={`btn btn-xs ${showSafe ? "btn-active" : ""}`}
            onClick={() => setShowSafe((v) => !v)}
          >
            <Eye size={12} /> 安全区：{showSafe ? "开" : "关"}
          </button>
          {counts.pending > 0 && (
            <button className="btn btn-jade btn-xs" onClick={handleApproveAllPending}>
              <CheckCheck size={12} /> 待审一键全过 ({counts.pending})
            </button>
          )}
          <input
            ref={batchInputRef}
            type="file"
            accept="image/*"
            multiple
            style={{ display: "none" }}
            onChange={(e) => {
              void handleUploadFiles(e.target.files);
              e.target.value = "";
            }}
          />
          <button className="btn btn-xs" onClick={() => batchInputRef.current?.click()} disabled={uploading}>
            <Upload size={12} /> {uploading ? "处理中..." : "上传静图"}
          </button>
          <button className="btn btn-accent btn-xs" onClick={exportRevisionList}>
            <Copy size={12} /> 复制修改清单发 AI ({counts.redraw + counts.replace})
          </button>
        </div>
      </div>

      {!filtered.length ? (
        <div className="panel" style={{ textAlign: "center", padding: 48, color: "var(--text-2)" }}>
          当前筛选条件下暂无静图素材。可切回「全部」查看，或点击右上角「上传静图」批量导入 16:9 静帧。
        </div>
      ) : (
        <div className="stills-grid">
          {filtered.map((asset) => {
            const imgUrl = projectAssetUrl(project.meta.id, asset.stillFile, fileMtimes[asset.stillFile]);
            const { slot, copy, isClosing, fontSize } = getSlotTextMeta(asset);
            const ink: "white" | "black" = asset.polarity === "L" ? "black" : "white";

            return (
              <div key={asset.id} className={`still-card qc-${asset.qcStatus}`}>
                <div className="frame-16x9" style={{ cursor: "zoom-in" }} onClick={() => setInspectId(asset.id)}>
                  <img src={imgUrl} alt={asset.zhTitle} loading="lazy" />
                  {showArc && (
                    <svg className="overlay-svg" viewBox="0 0 1920 1080" preserveAspectRatio="none">
                      <path
                        d={arcPath}
                        fill="none"
                        stroke="rgba(217, 167, 74, 0.85)"
                        strokeWidth="4"
                        strokeDasharray="16 10"
                      ></path>
                    </svg>
                  )}
                  {showSafe && <div className="safe-mask">叠字净空安全区</div>}
                  {showCopyPreview && copy && (
                    <TypographyOverlay
                      text={copy}
                      isClosing={isClosing}
                      ink={ink}
                      fontSize={fontSize}
                      baselineY={slot?.baselineY}
                      arcRadius={project.typography.arcRadius}
                      show={true}
                    />
                  )}
                  <div style={{ position: "absolute", left: 8, top: 8, display: "flex", gap: 4, flexWrap: "wrap", zIndex: 8 }}>
                    <span className="slot-num">#{asset.id}</span>
                    {slot && (
                      <span className="badge mono" style={{ background: "rgba(11,11,13,0.8)", color: "#F2EFE9" }}>
                        {(slot.durationFrames / fps).toFixed(2)}s
                      </span>
                    )}
                    <span className={`badge badge-${asset.polarity}`}>
                      {asset.polarity === "L" ? "亮 L" : "暗 D"}
                    </span>
                  </div>
                  <div style={{ position: "absolute", right: 8, top: 8, display: "flex", gap: 4, zIndex: 8 }}>
                    {asset.motion?.videoFile && (
                      <span className="badge badge-jade" style={{ background: "rgba(16,185,129,0.92)", color: "#042419" }}>
                        真视频
                      </span>
                    )}
                    {!asset.motion?.videoFile && asset.motion?.tier && (
                      <span className="badge badge-gold" style={{ background: "rgba(217,167,74,0.92)", color: "#191408" }}>
                        动效候选
                      </span>
                    )}
                  </div>
                  {copy && (
                    <span
                      className="badge badge-violet"
                      style={{ position: "absolute", left: 8, bottom: 8, zIndex: 8, background: "rgba(20,16,32,0.86)" }}
                    >
                      叠字 “{copy}”
                    </span>
                  )}
                </div>

                <div className="card-body">
                  <div className="flex-row" style={{ justifyContent: "space-between", alignItems: "flex-start" }}>
                    <div className="card-title">{asset.zhTitle}</div>
                    <button
                      className="btn btn-ghost btn-xs"
                      title="切换亮/暗明暗极性（影响叠字黑白与水印颜色）"
                      onClick={() => onUpdateAsset(asset.id, { polarity: asset.polarity === "L" ? "D" : "L" })}
                    >
                      切 {asset.polarity === "L" ? "D" : "L"}
                    </button>
                  </div>

                  {asset.area && (
                    <div style={{ fontSize: 11, color: "var(--text-3)", marginTop: -4 }}>
                      {asset.area}
                      {slot ? ` · ${slot.act}（槽#${String(slot.slotIndex).padStart(2, "0")}）` : ""}
                    </div>
                  )}

                  {asset.shotBrief && (
                    <div className="shot-brief-clamp" title={asset.shotBrief}>
                      {asset.shotBrief}
                    </div>
                  )}

                  {/* Inline editable QC note right on the card! */}
                  <input
                    className="input inline-qc-input"
                    placeholder="写审片意见（自动保存，点顶部即可复制给 AI）..."
                    value={asset.qcNote}
                    onChange={(e) => onUpdateAsset(asset.id, { qcNote: e.target.value })}
                  />

                  <div className="flex-row" style={{ marginTop: "auto", gap: 4 }}>
                    {(["pending", "approved", "redraw", "replace"] as QcStatus[]).map((st) => {
                      const activeCls =
                        asset.qcStatus === st
                          ? st === "approved"
                            ? "btn-jade-active"
                            : st === "redraw"
                              ? "btn-active"
                              : st === "replace"
                                ? "btn-gold-active"
                                : "btn-sky-active"
                          : "";
                      return (
                        <button
                          key={st}
                          className={`btn btn-xs ${activeCls}`}
                          style={{ flex: 1, padding: "3px 4px" }}
                          onClick={() => onUpdateAsset(asset.id, { qcStatus: st })}
                        >
                          {QC_LABELS[st]}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Fullscreen Lightbox Inspection Modal */}
      {inspected && (
        <div className="modal-backdrop" onClick={() => setInspectId(null)}>
          <div
            className="modal-card"
            role="dialog"
            aria-modal="true"
            style={{ maxWidth: 920 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex-row" style={{ justifyContent: "space-between" }}>
              <div className="flex-row">
                <span className="slot-num">#{inspected.id}</span>
                <strong>{inspected.zhTitle}</strong>
                <span className={`badge badge-${inspected.polarity}`}>
                  {inspected.polarity === "L" ? "亮底 L（黑字）" : "暗底 D（白字）"}
                </span>
                <span className="badge">{QC_LABELS[inspected.qcStatus]}</span>
              </div>
              <div className="flex-row">
                <button
                  className="btn btn-xs"
                  disabled={inspectedIdx <= 0}
                  onClick={() => inspectedIdx > 0 && setInspectId(filtered[inspectedIdx - 1].id)}
                >
                  <ChevronLeft size={13} /> 上一镜
                </button>
                <button
                  className="btn btn-xs"
                  disabled={inspectedIdx < 0 || inspectedIdx >= filtered.length - 1}
                  onClick={() =>
                    inspectedIdx >= 0 &&
                    inspectedIdx < filtered.length - 1 &&
                    setInspectId(filtered[inspectedIdx + 1].id)
                  }
                >
                  下一镜 <ChevronRight size={13} />
                </button>
                <button className="btn btn-ghost btn-icon" aria-label="关闭弹窗" onClick={() => setInspectId(null)}>
                  <X size={15} />
                </button>
              </div>
            </div>

            {(() => {
              const meta = getSlotTextMeta(inspected);
              const ink: "white" | "black" = inspected.polarity === "L" ? "black" : "white";
              return (
                <div className="frame-16x9" style={{ borderRadius: 10 }}>
                  <img
                    src={projectAssetUrl(project.meta.id, inspected.stillFile, fileMtimes[inspected.stillFile])}
                    alt={inspected.zhTitle}
                  />
                  {showArc && (
                    <svg className="overlay-svg" viewBox="0 0 1920 1080" preserveAspectRatio="none">
                      <path
                        d={arcPath}
                        fill="none"
                        stroke="rgba(217, 167, 74, 0.9)"
                        strokeWidth="3.5"
                        strokeDasharray="16 10"
                      ></path>
                    </svg>
                  )}
                  {showSafe && <div className="safe-mask">叠字净空安全区（弧字区域）</div>}
                  {showCopyPreview && meta.copy && (
                    <TypographyOverlay
                      text={meta.copy}
                      isClosing={meta.isClosing}
                      ink={ink}
                      fontSize={meta.fontSize}
                      baselineY={meta.slot?.baselineY}
                      arcRadius={project.typography.arcRadius}
                      show={true}
                    />
                  )}
                </div>
              );
            })()}

            {inspected.shotBrief && (
              <div className="info-box" style={{ fontSize: 12, color: "var(--text-2)" }}>
                <strong style={{ color: "var(--text)" }}>导演分镜说明：</strong>
                {inspected.shotBrief}
              </div>
            )}

            <div className="field-grid">
              <div className="field">
                <label>镜头中文标题</label>
                <input
                  className="input"
                  value={inspected.zhTitle}
                  onChange={(e) => onUpdateAsset(inspected.id, { zhTitle: e.target.value })}
                />
              </div>
              <div className="field">
                <label>审核修改意见（导出修改清单发给 AI）</label>
                <input
                  className="input"
                  placeholder="例如：上方留白更干净 / 换天然拱弧主体..."
                  value={inspected.qcNote}
                  onChange={(e) => onUpdateAsset(inspected.id, { qcNote: e.target.value })}
                />
              </div>
            </div>

            <div className="flex-row" style={{ justifyContent: "space-between" }}>
              <div className="flex-row">
                {(["pending", "approved", "redraw", "replace"] as QcStatus[]).map((st) => {
                  const activeCls =
                    inspected.qcStatus === st
                      ? st === "approved"
                        ? "btn-jade-active"
                        : st === "redraw"
                          ? "btn-active"
                          : st === "replace"
                            ? "btn-gold-active"
                            : "btn-sky-active"
                      : "";
                  return (
                    <button
                      key={st}
                      className={`btn btn-xs ${activeCls}`}
                      onClick={() => onUpdateAsset(inspected.id, { qcStatus: st })}
                    >
                      标记{QC_LABELS[st]}
                    </button>
                  );
                })}
              </div>
              <div className="flex-row">
                <input
                  ref={replaceInputRef}
                  type="file"
                  accept="image/*"
                  style={{ display: "none" }}
                  onChange={(e) => {
                    void handleUploadFiles(e.target.files, inspected.id);
                    e.target.value = "";
                  }}
                />
                <button className="btn btn-xs" onClick={() => replaceInputRef.current?.click()}>
                  <Upload size={12} /> 替换此镜静图
                </button>
                <button
                  className="btn btn-xs"
                  onClick={() =>
                    onUpdateAsset(inspected.id, { polarity: inspected.polarity === "L" ? "D" : "L" })
                  }
                >
                  切明暗极性 ({inspected.polarity} → {inspected.polarity === "L" ? "D" : "L"})
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
