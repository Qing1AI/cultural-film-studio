import React, { useMemo, useRef, useState } from "react";
import { Compass, Copy, Eye, Upload, X } from "lucide-react";
import { buildMasterArcSvgPath, type AssetItem, type ProjectData } from "@shared/schema";
import { projectAssetUrl, uploadStills } from "../lib/api";

interface Props {
  project: ProjectData;
  onUpdateAsset: (id: string, patch: Partial<AssetItem>) => void;
  onReplaceProject: (p: ProjectData) => void;
  onToast: (msg: string) => void;
}

export const StillsQcTab: React.FC<Props> = ({
  project,
  onUpdateAsset,
  onReplaceProject,
  onToast,
}) => {
  const [showArc, setShowArc] = useState(true);
  const [showSafe, setShowSafe] = useState(false);
  const [polFilter, setPolFilter] = useState<"ALL" | "L" | "D">("ALL");
  const [onlyRevision, setOnlyRevision] = useState(false);
  const [inspectId, setInspectId] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const batchInputRef = useRef<HTMLInputElement | null>(null);
  const replaceInputRef = useRef<HTMLInputElement | null>(null);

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

  const approvedCount = project.assets.filter((a) => a.qcStatus === "approved").length;
  const revisionCount = project.assets.length - approvedCount;

  const filtered = project.assets.filter((a) => {
    if (polFilter !== "ALL" && a.polarity !== polFilter) return false;
    if (onlyRevision && a.qcStatus === "approved") return false;
    return true;
  });

  const inspected = project.assets.find((a) => a.id === inspectId) || null;

  const handleUploadFiles = async (files: FileList | null, replaceId?: string) => {
    if (!files?.length) return;
    setUploading(true);
    try {
      const res = await uploadStills(project.meta.id, files, replaceId);
      onReplaceProject(res.project);
      onToast(
        replaceId
          ? `已替换素材 #${replaceId} 并自动检测明暗极性`
          : `已批量导入 ${res.uploadedCount} 张静图并自动检测明暗极性`
      );
    } catch (err) {
      onToast(`上传失败：${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setUploading(false);
    }
  };

  const exportRevisionList = () => {
    const revs = project.assets.filter((a) => a.qcStatus !== "approved");
    if (!revs.length) {
      onToast(`当前 ${project.assets.length}/${project.assets.length} 静图全部通过！可推进第 03 步动效体检`);
      return;
    }
    const text = revs
      .map(
        (r) =>
          `#${r.id} [${r.qcStatus === "redraw" ? "重绘" : "换题材"}] ${r.zhTitle}${r.qcNote ? ` — 备注：${r.qcNote}` : ""}`
      )
      .join("\n");
    navigator.clipboard?.writeText(text);
    onToast(`已复制 ${revs.length} 条静图修改清单，可直接发给 AI 批量重绘`);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <div className="filter-bar">
        <div className="flex-row">
          <span className="badge badge-jade">已通过 {approvedCount} / {project.assets.length}</span>
          {revisionCount > 0 && <span className="badge badge-accent">待修改 {revisionCount}</span>}
          <button
            className={`btn btn-xs ${showArc ? "btn-gold-active" : ""}`}
            onClick={() => setShowArc((v) => !v)}
          >
            <Compass size={12} /> R={project.canvas.arcRadius}px 锁弧线：{showArc ? "开" : "关"}
          </button>
          <button
            className={`btn btn-xs ${showSafe ? "btn-active" : ""}`}
            onClick={() => setShowSafe((v) => !v)}
          >
            <Eye size={12} /> 叠字安全区：{showSafe ? "开" : "关"}
          </button>
        </div>

        <div className="flex-row">
          {(["ALL", "L", "D"] as const).map((p) => (
            <button
              key={p}
              className={`btn btn-xs ${polFilter === p ? "btn-active" : ""}`}
              onClick={() => setPolFilter(p)}
            >
              {p === "ALL" ? "全部明暗" : p === "L" ? "亮底 L" : "暗底 D"}
            </button>
          ))}
          <button
            className={`btn btn-xs ${onlyRevision ? "btn-active" : ""}`}
            onClick={() => setOnlyRevision((v) => !v)}
          >
            仅看需修改 ({revisionCount})
          </button>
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
          <button className="btn btn-accent btn-xs" onClick={() => batchInputRef.current?.click()} disabled={uploading}>
            <Upload size={12} /> {uploading ? "处理中..." : "批量上传静图"}
          </button>
          <button className="btn btn-xs" onClick={exportRevisionList}>
            <Copy size={12} /> 导出修改清单
          </button>
        </div>
      </div>

      {!filtered.length ? (
        <div className="panel" style={{ textAlign: "center", padding: 48, color: "var(--text-2)" }}>
          暂无符合筛选条件的静图素材。点击右上角「批量上传静图」即可拖入 16:9 静帧并自动计算明暗极性。
        </div>
      ) : (
        <div className="stills-grid">
          {filtered.map((asset) => {
            const imgUrl = projectAssetUrl(project.meta.id, asset.stillFile);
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
                  <div style={{ position: "absolute", left: 8, top: 8, display: "flex", gap: 5 }}>
                    <span className="slot-num">#{asset.id}</span>
                    <span className={`badge badge-${asset.polarity}`}>
                      {asset.polarity === "L" ? "亮底 L" : "暗底 D"}
                    </span>
                  </div>
                  {asset.motion?.videoFile && (
                    <span className="veo-chip" style={{ left: "auto", right: 8 }}>
                      真视频 {asset.motion.grade || "OK"}
                    </span>
                  )}
                </div>

                <div className="card-body">
                  <div className="card-title">{asset.zhTitle}</div>
                  <div className="flex-row" style={{ justifyContent: "space-between" }}>
                    <span style={{ fontSize: 11, color: "var(--text-3)" }}>{asset.area || "分镜素材"}</span>
                    <button
                      className="btn btn-ghost btn-xs"
                      onClick={() => onUpdateAsset(asset.id, { polarity: asset.polarity === "L" ? "D" : "L" })}
                    >
                      切 {asset.polarity === "L" ? "D" : "L"}
                    </button>
                  </div>

                  <div className="flex-row" style={{ marginTop: "auto", paddingTop: 4 }}>
                    <button
                      className={`btn btn-xs ${asset.qcStatus === "approved" ? "btn-jade-active" : ""}`}
                      style={{ flex: 1 }}
                      onClick={() => onUpdateAsset(asset.id, { qcStatus: "approved" })}
                    >
                      通过
                    </button>
                    <button
                      className={`btn btn-xs ${asset.qcStatus === "redraw" ? "btn-active" : ""}`}
                      style={{ flex: 1 }}
                      onClick={() => onUpdateAsset(asset.id, { qcStatus: "redraw" })}
                    >
                      重绘
                    </button>
                    <button
                      className={`btn btn-xs ${asset.qcStatus === "replace" ? "btn-gold-active" : ""}`}
                      style={{ flex: 1 }}
                      onClick={() => onUpdateAsset(asset.id, { qcStatus: "replace" })}
                    >
                      换题材
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {inspected && (
        <div className="modal-backdrop" onClick={() => setInspectId(null)}>
          <div
            className="modal-card"
            role="dialog"
            aria-modal="true"
            style={{ maxWidth: 880 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex-row" style={{ justifyContent: "space-between" }}>
              <div className="flex-row">
                <span className="slot-num">#{inspected.id}</span>
                <strong>{inspected.zhTitle}</strong>
                <span className={`badge badge-${inspected.polarity}`}>
                  {inspected.polarity === "L" ? "亮底 L（黑字）" : "暗底 D（白字）"}
                </span>
              </div>
              <button className="btn btn-ghost btn-icon" aria-label="关闭弹窗" onClick={() => setInspectId(null)}>
                <X size={15} />
              </button>
            </div>

            <div className="frame-16x9" style={{ borderRadius: 10 }}>
              <img src={projectAssetUrl(project.meta.id, inspected.stillFile)} alt={inspected.zhTitle} />
              <svg className="overlay-svg" viewBox="0 0 1920 1080" preserveAspectRatio="none">
                <path
                  d={arcPath}
                  fill="none"
                  stroke="rgba(217, 167, 74, 0.9)"
                  strokeWidth="3.5"
                  strokeDasharray="16 10"
                ></path>
              </svg>
              <div className="safe-mask">叠字净空安全区（弧字区域）</div>
            </div>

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
                <label>审核修改备注</label>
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
                <button
                  className={`btn btn-xs ${inspected.qcStatus === "approved" ? "btn-jade-active" : ""}`}
                  onClick={() => onUpdateAsset(inspected.id, { qcStatus: "approved" })}
                >
                  标记通过
                </button>
                <button
                  className={`btn btn-xs ${inspected.qcStatus === "redraw" ? "btn-active" : ""}`}
                  onClick={() => onUpdateAsset(inspected.id, { qcStatus: "redraw" })}
                >
                  标记重绘
                </button>
                <button
                  className={`btn btn-xs ${inspected.qcStatus === "replace" ? "btn-gold-active" : ""}`}
                  onClick={() => onUpdateAsset(inspected.id, { qcStatus: "replace" })}
                >
                  标记换题材
                </button>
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
