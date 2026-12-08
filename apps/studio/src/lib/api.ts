import type { ProjectData } from "@shared/schema";

export interface ProjectSummary {
  id: string;
  title: string;
  theme: string;
  updatedAt: string;
  slotCount: number;
  assetCount: number;
  motionCount: number;
  durationSec: number;
}

export interface DoctorStatus {
  ok: boolean;
  nodeVersion: string;
  ffmpeg: { ok: boolean; version: string };
  ffprobe: { ok: boolean; version: string };
  chrome: { ok: boolean; path: string };
}

export interface RenderStatus {
  jobId: string;
  projectId: string;
  status: "queued" | "bundling" | "rendering" | "auditing" | "done" | "error";
  progress: number;
  message: string;
  mp4File?: string;
  sizeBytes?: number;
  qcFrames?: NonNullable<ProjectData["lastRender"]>["qcFrames"];
  error?: string;
}

export function projectAssetUrl(projectId: string, relPath: string): string {
  return `/projects/${encodeURIComponent(projectId)}/${relPath.replace(/^\/+/, "")}`;
}

export async function fetchDoctor(): Promise<DoctorStatus> {
  const res = await fetch("/api/system/doctor");
  return res.json();
}

export async function fetchProjects(): Promise<ProjectSummary[]> {
  const res = await fetch("/api/projects");
  const data = await res.json();
  return data.projects || [];
}

export async function createProject(payload: {
  id: string;
  title: string;
  theme: string;
  presetId: "36" | "26";
}): Promise<ProjectData> {
  const res = await fetch("/api/projects", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "创建项目失败");
  return data.project;
}

export async function fetchProjectDetail(
  id: string
): Promise<{ project: ProjectData; waveform: number[] }> {
  const res = await fetch(`/api/projects/${encodeURIComponent(id)}`);
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "加载项目失败");
  return data;
}

export async function saveProjectState(project: ProjectData): Promise<ProjectData> {
  const res = await fetch(`/api/projects/${encodeURIComponent(project.meta.id)}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(project),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "保存 project.json 失败");
  return data.project;
}

export async function uploadStills(
  projectId: string,
  files: FileList | File[],
  replaceAssetId?: string
): Promise<{ project: ProjectData; uploadedCount: number }> {
  const fd = new FormData();
  Array.from(files).forEach((f) => fd.append("files", f));
  if (replaceAssetId) fd.append("assetId", replaceAssetId);
  const res = await fetch(`/api/projects/${encodeURIComponent(projectId)}/upload/still`, {
    method: "POST",
    body: fd,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "静图上传失败");
  return data;
}

export async function uploadAudio(
  projectId: string,
  file: File
): Promise<{ project: ProjectData; waveform: number[] }> {
  const fd = new FormData();
  fd.append("file", file);
  const res = await fetch(`/api/projects/${encodeURIComponent(projectId)}/upload/audio`, {
    method: "POST",
    body: fd,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "配乐上传失败");
  return data;
}

export async function masterAudio(
  projectId: string
): Promise<{ project: ProjectData; waveform: number[]; lufs: number; truePeakDb: number }> {
  const res = await fetch(`/api/projects/${encodeURIComponent(projectId)}/audio/master`, {
    method: "POST",
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "音频母带化失败");
  return data;
}

export async function uploadWatermark(
  projectId: string,
  file: File,
  variant: "lightBg" | "darkBg"
): Promise<{ project: ProjectData }> {
  const fd = new FormData();
  fd.append("file", file);
  fd.append("variant", variant);
  const res = await fetch(`/api/projects/${encodeURIComponent(projectId)}/upload/watermark`, {
    method: "POST",
    body: fd,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "水印上传失败");
  return data;
}

export async function ingestMotionClips(
  projectId: string,
  files: FileList | File[],
  explicitAssetId?: string
): Promise<{
  project: ProjectData;
  matched: Array<{ filename: string; assetId: string; rmse: number; rawFrames: number; extendedClosing: boolean }>;
}> {
  const fd = new FormData();
  Array.from(files).forEach((f) => fd.append("files", f));
  if (explicitAssetId) fd.append("assetId", explicitAssetId);
  const res = await fetch(`/api/projects/${encodeURIComponent(projectId)}/motion/ingest`, {
    method: "POST",
    body: fd,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "视频收片解锁失败");
  return data;
}

export async function startRender(projectId: string): Promise<RenderStatus> {
  const res = await fetch(`/api/projects/${encodeURIComponent(projectId)}/render`, {
    method: "POST",
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "启动渲染失败");
  return data;
}

export function subscribeRenderStream(
  projectId: string,
  jobId: string,
  onUpdate: (state: RenderStatus) => void
): () => void {
  const url = `/api/projects/${encodeURIComponent(projectId)}/render/${encodeURIComponent(jobId)}/stream`;
  const es = new EventSource(url);
  es.onmessage = (ev) => {
    try {
      const state = JSON.parse(ev.data) as RenderStatus;
      onUpdate(state);
      if (state.status === "done" || state.status === "error") es.close();
    } catch {
      // ignore
    }
  };
  es.onerror = () => es.close();
  return () => es.close();
}
