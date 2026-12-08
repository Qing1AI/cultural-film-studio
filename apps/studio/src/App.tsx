import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  CheckCircle2,
  Download,
  Film,
  LayoutGrid,
  Music,
  Plus,
  Shield,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import { BRAND_CONFIG } from "@shared/brand.config";
import { TIMELINE_PRESETS, buildTimelineSlots } from "@shared/presets";
import type { AssetItem, ProjectData } from "@shared/schema";
import {
  createProject,
  fetchDoctor,
  fetchProjectDetail,
  fetchProjects,
  projectAssetUrl,
  saveProjectState,
  type DoctorStatus,
  type ProjectSummary,
} from "./lib/api";
import { ProjectAudioTab } from "./components/ProjectAudioTab";
import { StillsQcTab } from "./components/StillsQcTab";
import { MotionHubTab } from "./components/MotionHubTab";
import { LiveSorterTab } from "./components/LiveSorterTab";
import { RenderMasterTab } from "./components/RenderMasterTab";
import { LicenseModal, NewProjectModal } from "./components/Modals";

type TabId = "project" | "stills" | "motion" | "sorter" | "render";

const TABS: Array<{ id: TabId; step: string; label: string; icon: React.ComponentType<{ size?: number }> }> = [
  { id: "project", step: "01", label: "项目与配乐", icon: Music },
  { id: "stills", step: "02", label: "静图盲审", icon: LayoutGrid },
  { id: "motion", step: "03", label: "动效体检", icon: Film },
  { id: "sorter", step: "04", label: "实时调序", icon: SlidersHorizontal },
  { id: "render", step: "05", label: "渲染验收", icon: Download },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>("sorter");
  const [projects, setProjects] = useState<ProjectSummary[]>([]);
  const [project, setProject] = useState<ProjectData | null>(null);
  const [waveform, setWaveform] = useState<number[]>([]);
  const [doctor, setDoctor] = useState<DoctorStatus | null>(null);
  const [saveState, setSaveState] = useState<"saved" | "saving" | "error">("saved");
  const [history, setHistory] = useState<string[][]>([]);

  const [showLicense, setShowLicense] = useState(false);
  const [showNewProject, setShowNewProject] = useState(false);
  const [toast, setToast] = useState("");

  // Live audio + stage video pool state
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const videoPoolRef = useRef<HTMLDivElement | null>(null);
  const auditionStopRef = useRef<number | null>(null);
  const lastSyncedKeyRef = useRef("");
  const saveTimerRef = useRef<number | null>(null);

  const [audioState, setAudioState] = useState({ isPlaying: false, currentTime: 0 });
  const [activeSlotIdx, setActiveSlotIdx] = useState(0);
  const [beatFlash, setBeatFlash] = useState(false);

  const showToast = useCallback((msg: string) => setToast(msg), []);
  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(""), 3000);
    return () => window.clearTimeout(t);
  }, [toast]);

  const loadProject = useCallback(async (slug: string) => {
    const detail = await fetchProjectDetail(slug);
    setProject(detail.project);
    setWaveform(detail.waveform || []);
    setHistory([]);
    setActiveSlotIdx(0);
    setSaveState("saved");
  }, []);

  const refreshProjectList = useCallback(async () => {
    const list = await fetchProjects();
    setProjects(list);
    return list;
  }, []);

  // Initial bootstrap
  useEffect(() => {
    void (async () => {
      try {
        const [doc, list] = await Promise.all([fetchDoctor(), refreshProjectList()]);
        setDoctor(doc);
        if (list.length) {
          await loadProject(list[0].id);
        }
      } catch (err) {
        showToast(`初始化失败：${err instanceof Error ? err.message : String(err)}`);
      }
    })();
  }, [loadProject, refreshProjectList, showToast]);

  // Debounced auto-save to PUT /api/projects/:id
  const scheduleSave = useCallback((nextProject: ProjectData) => {
    setSaveState("saving");
    if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    saveTimerRef.current = window.setTimeout(async () => {
      try {
        await saveProjectState(nextProject);
        setSaveState("saved");
      } catch {
        setSaveState("error");
      }
    }, 320);
  }, []);

  const updateProject = useCallback(
    (updater: (p: ProjectData) => ProjectData) => {
      setProject((prev) => {
        if (!prev) return prev;
        const next = updater(prev);
        scheduleSave(next);
        return next;
      });
    },
    [scheduleSave]
  );

  const replaceProject = useCallback(
    (next: ProjectData, nextWave?: number[]) => {
      setProject(next);
      if (nextWave) setWaveform(nextWave);
      setSaveState("saved");
      void refreshProjectList();
    },
    [refreshProjectList]
  );

  const assetsById = useMemo(() => {
    const map: Record<string, AssetItem> = {};
    if (project) {
      for (const a of project.assets) map[a.id] = a;
    }
    return map;
  }, [project]);

  // Sync active video inside 0ms stage pool
  const syncStageVideo = useCallback(
    (slotIdx: number, currentSec: number, isPlaying: boolean) => {
      const pool = videoPoolRef.current;
      if (!pool || !project) return;
      const fps = project.canvas.fps || 24;
      const slot = project.slots[slotIdx];
      const aid = project.order[slotIdx];
      const asset = assetsById[aid];
      const videos = pool.querySelectorAll("video");
      const key = `${slotIdx}:${aid}`;

      videos.forEach((v) => {
        const vidAid = v.getAttribute("data-asset-id");
        if (asset?.motion?.videoFile && slot && vidAid === aid) {
          const offset = asset.motion.startOffsetSec || 0;
          const rate = asset.motion.playbackRate || 1.0;
          const slotStartSec = slot.startFrame / fps;
          const localElapsed = Math.max(0, currentSec - slotStartSec);
          const targetT = offset + localElapsed * rate;
          v.playbackRate = rate;

          if (lastSyncedKeyRef.current !== key || Math.abs((v.currentTime || 0) - targetT) > 0.28) {
            try {
              v.currentTime = targetT;
            } catch {
              // ignore seek before metadata
            }
          }
          if (isPlaying && v.paused) {
            v.play().catch(() => {});
          } else if (!isPlaying && !v.paused) {
            v.pause();
          }
        } else if (!v.paused) {
          v.pause();
        }
      });
      lastSyncedKeyRef.current = key;
    },
    [project, assetsById]
  );

  // High-precision rAF clock synced to <audio>
  useEffect(() => {
    if (!project) return;
    let rafId = 0;
    let prevIdx = activeSlotIdx;
    const fps = project.canvas.fps || 24;

    const tick = () => {
      const el = audioRef.current;
      if (el) {
        const t = el.currentTime || 0;
        const playing = !el.paused && !el.ended;

        if (auditionStopRef.current !== null && t >= auditionStopRef.current) {
          el.pause();
          auditionStopRef.current = null;
        }

        let idx = Math.max(0, project.slots.length - 1);
        for (let i = 0; i < project.slots.length; i++) {
          const endSec = (project.slots[i].startFrame + project.slots[i].durationFrames) / fps;
          if (t < endSec) {
            idx = i;
            break;
          }
        }

        setAudioState({ isPlaying: playing, currentTime: t });
        if (idx !== prevIdx) {
          prevIdx = idx;
          setActiveSlotIdx(idx);
          if (playing && project.slots[idx]?.beatLevel === "heavy") {
            setBeatFlash(true);
            window.setTimeout(() => setBeatFlash(false), 110);
          }
        }
        syncStageVideo(idx, t, playing);
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [project, syncStageVideo]);

  const handleTogglePlay = useCallback(() => {
    const el = audioRef.current;
    if (!el) return;
    auditionStopRef.current = null;
    if (el.paused) {
      if (el.duration && el.currentTime >= el.duration - 0.08) el.currentTime = 0;
      el.play().catch(() => {});
    } else {
      el.pause();
    }
  }, []);

  const handleRestart = useCallback(() => {
    const el = audioRef.current;
    if (!el) return;
    auditionStopRef.current = null;
    el.currentTime = 0;
    el.play().catch(() => {});
  }, []);

  const handleSeekToSec = useCallback((sec: number, autoplay = false) => {
    const el = audioRef.current;
    if (!el) return;
    auditionStopRef.current = null;
    const maxSec = el.duration || 24.04;
    el.currentTime = Math.max(0, Math.min(maxSec - 0.02, sec));
    if (autoplay) el.play().catch(() => {});
  }, []);

  const handleSeekToSlot = useCallback(
    (idx: number, autoplay = false) => {
      if (!project) return;
      const s = project.slots[idx];
      if (!s) return;
      setActiveSlotIdx(idx);
      handleSeekToSec(s.startFrame / (project.canvas.fps || 24) + 0.004, autoplay);
    },
    [project, handleSeekToSec]
  );

  const handleAuditionSlot = useCallback(
    (idx: number) => {
      if (!project || !audioRef.current) return;
      const s = project.slots[idx];
      if (!s) return;
      const fps = project.canvas.fps || 24;
      setActiveSlotIdx(idx);
      audioRef.current.currentTime = s.startFrame / fps;
      auditionStopRef.current = (s.startFrame + s.durationFrames) / fps;
      audioRef.current.play().catch(() => {});
    },
    [project]
  );

  const handleSwitchPreset = useCallback(
    (presetId: "36" | "26") => {
      updateProject((p) => {
        const nextSlots = buildTimelineSlots(presetId);
        const closingId = p.order[p.slots.length - 1];
        const withoutClosing = p.order.filter((id) => id !== closingId);
        const nextOrder =
          closingId && p.order.length >= nextSlots.length
            ? [
                ...withoutClosing.slice(0, nextSlots.length - 1),
                closingId,
                ...withoutClosing.slice(nextSlots.length - 1),
              ]
            : p.order;
        return {
          ...p,
          audio: { ...p.audio, activePresetId: presetId },
          slots: nextSlots,
          order: nextOrder,
        };
      });
      setActiveSlotIdx(0);
      showToast(`已切换至 ${TIMELINE_PRESETS[presetId].label}（终幕已自动锁定末位并落盘）`);
    },
    [updateProject, showToast]
  );

  const handleReorder = useCallback(
    (fromIdx: number, toIdx: number, mode: "swap" | "insert") => {
      if (!project || fromIdx === toIdx) return;
      setHistory((h) => [...h.slice(-24), project.order]);
      updateProject((p) => {
        const next = [...p.order];
        if (mode === "swap") {
          const tmp = next[fromIdx];
          next[fromIdx] = next[toIdx];
          next[toIdx] = tmp;
        } else {
          const [moved] = next.splice(fromIdx, 1);
          next.splice(toIdx, 0, moved);
        }
        return { ...p, order: next };
      });
      showToast(
        mode === "swap"
          ? `已互换槽位 #${fromIdx + 1} ⇄ #${toIdx + 1}`
          : `已插入顺移至 #${toIdx + 1}`
      );
    },
    [project, updateProject, showToast]
  );

  const handleUndo = useCallback(() => {
    if (!history.length) return;
    const prevOrder = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    updateProject((p) => ({ ...p, order: prevOrder }));
    showToast("已撤销上一步调序");
  }, [history, updateProject, showToast]);

  const handleUpdateAsset = useCallback(
    (id: string, patch: Partial<AssetItem>) => {
      updateProject((p) => ({
        ...p,
        assets: p.assets.map((a) => (a.id === id ? { ...a, ...patch } : a)),
      }));
    },
    [updateProject]
  );

  const handleCreateProject = async (payload: {
    id: string;
    title: string;
    theme: string;
    presetId: "36" | "26";
  }) => {
    const created = await createProject(payload);
    await refreshProjectList();
    setProject(created);
    setActiveTab("project");
    showToast(`已创建新项目 projects/${created.meta.id}/`);
  };

  // Global keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = ((e.target as HTMLElement | null)?.tagName || "").toLowerCase();
      if (tag === "input" || tag === "textarea" || tag === "select") return;
      if (e.code === "Space") {
        e.preventDefault();
        handleTogglePlay();
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        handleUndo();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [handleTogglePlay, handleUndo]);

  const activeAudioSrc = useMemo(() => {
    if (!project) return "";
    const rel = project.audio.masteredFile || project.audio.sourceFile;
    return rel ? projectAssetUrl(project.meta.id, rel) : "";
  }, [project]);

  const tabCounts: Partial<Record<TabId, string>> = project
    ? {
        stills: `${project.assets.filter((a) => a.qcStatus === "approved").length}/${project.assets.length}`,
        motion: `${project.assets.filter((a) => Boolean(a.motion?.videoFile)).length} 镜`,
        sorter: `${project.slots.length} 卡`,
      }
    : {};

  return (
    <div className="app-shell">
      <audio ref={audioRef} src={activeAudioSrc} preload="auto"></audio>

      {/* Top Studio Header */}
      <header className="studio-header">
        <div className="brand-lockup" title={BRAND_CONFIG.subtitleZh}>
          <img src="/shared-assets/brand/logo_white.svg" alt="庆一 AI Logo" className="brand-logo-img" />
          <span className="brand-title">{BRAND_CONFIG.productName}</span>
          <span className="brand-by">by {BRAND_CONFIG.ownerZh}</span>
          <span
            style={{
              fontSize: 11.5,
              color: "var(--text-3)",
              paddingLeft: 8,
              borderLeft: "1px solid var(--border)",
              maxWidth: 420,
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            复刻 Opus 5.5 发布视频美学 · 创作专属文旅与文创宣传片
          </span>
        </div>

        <div className="header-actions">
          <select
            className="project-select"
            aria-label="切换项目"
            value={project?.meta.id || ""}
            onChange={(e) => void loadProject(e.target.value)}
          >
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.id} · {p.title}
              </option>
            ))}
          </select>
          <button className="btn btn-xs" onClick={() => setShowNewProject(true)}>
            <Plus size={12} /> 新建项目
          </button>
          <button className="btn btn-accent btn-xs" onClick={() => setActiveTab("render")}>
            <Download size={12} /> 导出 1080p
          </button>
        </div>
      </header>

      {/* Main Left NLE Sidebar + Content Viewport */}
      <div className="workspace-frame">
        <aside className="left-rail" aria-label="制作流水线导航">
          <div className="rail-section-lbl">制作管线 · Pipeline</div>
          {TABS.map((t) => {
            const IconComp = t.icon;
            return (
              <button
                key={t.id}
                className={`rail-item ${activeTab === t.id ? "active" : ""}`}
                onClick={() => setActiveTab(t.id)}
              >
                <span className="rail-item-left">
                  <span
                    className="mono"
                    style={{ fontSize: 11, color: activeTab === t.id ? "var(--accent)" : "var(--text-3)" }}
                  >
                    {t.step}
                  </span>
                  <IconComp size={14} />
                  <span>{t.label}</span>
                </span>
                {tabCounts[t.id] && <span className="nav-count">{tabCounts[t.id]}</span>}
              </button>
            );
          })}

          <div className="rail-meta-card">
            <div className="flex-row" style={{ gap: 6 }}>
              <Sparkles size={13} style={{ color: "var(--gold)" }} />
              <strong style={{ fontSize: 11.5 }}>AI Agent 双栖联动</strong>
            </div>
            <div style={{ fontSize: 11, color: "var(--text-2)", lineHeight: 1.5 }}>
              已内置「文旅宣传片」Skill（<code className="mono">skills/cultural-film</code>），支持 AI 直接读写{" "}
              <code className="mono">project.json</code>。
            </div>
            <div className="divider"></div>
            <div className="flex-row" style={{ justifyContent: "space-between", fontSize: 11 }}>
              <span style={{ color: "var(--text-3)" }}>本地 FFmpeg</span>
              <span
                style={{
                  color: doctor?.ffmpeg.ok ? "var(--jade)" : "var(--accent)",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 4,
                  fontWeight: 700,
                }}
              >
                <CheckCircle2 size={11} />
                {doctor ? (doctor.ffmpeg.ok ? "已就绪" : "未检测到") : "检测中..."}
              </span>
            </div>
          </div>
        </aside>

        <main className="main-viewport">
          {!project ? (
            <div className="panel" style={{ padding: 48, textAlign: "center", color: "var(--text-2)" }}>
              正在加载工作台项目数据...
            </div>
          ) : (
            <>
              {activeTab === "project" && (
                <ProjectAudioTab
                  project={project}
                  waveform={waveform}
                  audioState={audioState}
                  onTogglePlay={handleTogglePlay}
                  onSeekToSec={handleSeekToSec}
                  onUpdateProject={updateProject}
                  onReplaceProject={replaceProject}
                  onSwitchPreset={handleSwitchPreset}
                  onOpenNewProject={() => setShowNewProject(true)}
                  onToast={showToast}
                />
              )}
              {activeTab === "stills" && (
                <StillsQcTab
                  project={project}
                  onUpdateAsset={handleUpdateAsset}
                  onReplaceProject={replaceProject}
                  onToast={showToast}
                />
              )}
              {activeTab === "motion" && (
                <MotionHubTab
                  project={project}
                  onUpdateAsset={handleUpdateAsset}
                  onReplaceProject={replaceProject}
                  onToast={showToast}
                />
              )}
              {activeTab === "sorter" && (
                <LiveSorterTab
                  project={project}
                  audioState={audioState}
                  activeSlotIdx={activeSlotIdx}
                  beatFlash={beatFlash}
                  videoPoolRef={videoPoolRef}
                  onTogglePlay={handleTogglePlay}
                  onRestart={handleRestart}
                  onSeekToSlot={handleSeekToSlot}
                  onAuditionSlot={handleAuditionSlot}
                  onSwitchPreset={handleSwitchPreset}
                  onReorder={handleReorder}
                  canUndo={history.length > 0}
                  onUndo={handleUndo}
                  onToast={showToast}
                />
              )}
              {activeTab === "render" && (
                <RenderMasterTab
                  project={project}
                  onRefreshProject={async () => {
                    await loadProject(project.meta.id);
                    await refreshProjectList();
                  }}
                  onToast={showToast}
                />
              )}
            </>
          )}
        </main>
      </div>

      {/* Persistent Global Brand & Copyright Footer */}
      <footer className="studio-footer">
        <div className="flex-row" style={{ gap: 12 }}>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
            <span className={`project-dot ${saveState === "saving" ? "saving" : ""}`}></span>
            <span className="mono">
              {project ? `projects/${project.meta.id}/project.json` : "未加载"}
            </span>
            <span style={{ color: "var(--text-3)" }}>
              {saveState === "saving" ? "正在保存..." : saveState === "error" ? "保存失败" : "已同步"}
            </span>
          </span>
          {project && (
            <span className="mono" style={{ color: "var(--text-3)" }}>
              {project.canvas.width}×{project.canvas.height} · {project.canvas.fps}fps · {project.slots.length} 卡
            </span>
          )}
        </div>

        <div className="footer-brand">
          <img src="/shared-assets/brand/logo_white.svg" alt="庆一 AI Logo" className="footer-logo" />
          <strong style={{ color: "var(--text)" }}>{BRAND_CONFIG.copyrightNotice}</strong>
          <span style={{ color: "var(--text-3)" }}>·</span>
          <button className="license-pill-btn" onClick={() => setShowLicense(true)}>
            <Shield size={11} /> {BRAND_CONFIG.licenseShortLabel}
          </button>
        </div>
      </footer>

      {showLicense && <LicenseModal onClose={() => setShowLicense(false)} />}
      {showNewProject && (
        <NewProjectModal onClose={() => setShowNewProject(false)} onCreate={handleCreateProject} />
      )}
      {toast && <div className="toast-banner">{toast}</div>}
    </div>
  );
}
