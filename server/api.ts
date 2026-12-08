import fs from "node:fs";
import path from "node:path";
import express from "express";
import multer from "multer";
import { ProjectSchema, type AssetItem, type ProjectData } from "../shared/schema";
import { TIMELINE_PRESETS, buildTimelineSlots } from "../shared/presets";
import {
  analyzeAudioWaveform,
  checkSystemDoctor,
  computeRgbRmse,
  computeRgbSignature,
  detectImagePolarity,
  masterAudioLoudnorm,
  unlockAndInspectMotionClip,
} from "./media";
import {
  PROJECTS_DIR,
  assertSafeSlug,
  ensureProjectSubdirs,
  getProjectDir,
  getProjectJsonPath,
} from "./paths";
import { getRenderEmitter, getRenderJob, startProjectRenderJob } from "./renderer";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 250 * 1024 * 1024 },
});

function readProject(slug: string): ProjectData {
  const jsonPath = getProjectJsonPath(slug);
  if (!fs.existsSync(jsonPath)) {
    throw new Error(`Project "${slug}" not found.`);
  }
  const raw = JSON.parse(fs.readFileSync(jsonPath, "utf-8"));
  return ProjectSchema.parse(raw);
}

function writeProjectAtomic(slug: string, project: ProjectData): ProjectData {
  const valid = ProjectSchema.parse({
    ...project,
    meta: { ...project.meta, updatedAt: new Date().toISOString() },
  });
  const jsonPath = getProjectJsonPath(slug);
  const tmpPath = `${jsonPath}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(valid, null, 2), "utf-8");
  fs.renameSync(tmpPath, jsonPath);
  return valid;
}

export function createApiRouter(getServerOrigin: () => string): express.Router {
  const router = express.Router();

  // 1. System Doctor
  router.get("/system/doctor", async (_req, res) => {
    try {
      const report = await checkSystemDoctor();
      res.json(report);
    } catch (err) {
      res.status(500).json({ error: String(err) });
    }
  });

  // 2. List all projects
  router.get("/projects", (_req, res) => {
    try {
      fs.mkdirSync(PROJECTS_DIR, { recursive: true });
      const entries = fs.readdirSync(PROJECTS_DIR, { withFileTypes: true });
      const list = [];
      for (const e of entries) {
        if (!e.isDirectory()) continue;
        const pJson = path.join(PROJECTS_DIR, e.name, "project.json");
        if (!fs.existsSync(pJson)) continue;
        try {
          const data = ProjectSchema.parse(JSON.parse(fs.readFileSync(pJson, "utf-8")));
          list.push({
            id: data.meta.id,
            title: data.meta.title,
            theme: data.meta.theme,
            updatedAt: data.meta.updatedAt,
            slotCount: data.slots.length,
            assetCount: data.assets.length,
            motionCount: data.assets.filter((a) => Boolean(a.motion?.videoFile)).length,
            durationSec: data.audio.durationSec,
          });
        } catch {
          // ignore malformed folders
        }
      }
      list.sort((a, b) => (a.id === "demo-china" ? -1 : b.id === "demo-china" ? 1 : a.id.localeCompare(b.id)));
      res.json({ projects: list });
    } catch (err) {
      res.status(500).json({ error: String(err) });
    }
  });

  // 3. Create a new project from preset
  router.post("/projects", (req, res) => {
    try {
      const slug = assertSafeSlug(String(req.body?.id || "").trim());
      const title = String(req.body?.title || slug).trim();
      const theme = String(req.body?.theme || title).trim();
      const presetId: "36" | "26" = req.body?.presetId === "26" ? "26" : "36";

      const pDir = getProjectDir(slug);
      if (fs.existsSync(getProjectJsonPath(slug))) {
        res.status(409).json({ error: `项目目录 "${slug}" 已存在` });
        return;
      }

      ensureProjectSubdirs(slug);

      // Copy starter royalty-free beat track from demo-china if available so user can audition right away
      let audioSource = "";
      let waveformFile: string | null = null;
      const demoAudio = path.join(PROJECTS_DIR, "demo-china", "audio", "demo_china_beats_24s.m4a");
      const demoWave = path.join(PROJECTS_DIR, "demo-china", "audio", "waveform.json");
      if (fs.existsSync(demoAudio)) {
        fs.copyFileSync(demoAudio, path.join(pDir, "audio", "starter_beats_24s.m4a"));
        audioSource = "audio/starter_beats_24s.m4a";
      }
      if (fs.existsSync(demoWave)) {
        fs.copyFileSync(demoWave, path.join(pDir, "audio", "waveform.json"));
        waveformFile = "audio/waveform.json";
      }

      const preset = TIMELINE_PRESETS[presetId];
      const now = new Date().toISOString();
      const project: ProjectData = {
        schemaVersion: "1.0.0",
        meta: { id: slug, title, theme, createdAt: now, updatedAt: now },
        canvas: {
          width: 1920,
          height: 1080,
          fps: 24,
          totalFrames: preset.totalFrames,
          arcCx: 960,
          arcApexY: 560,
          arcRadius: 2200,
          filmGrainOpacity: 0.045,
        },
        audio: {
          sourceFile: audioSource,
          masteredFile: null,
          waveformFile,
          durationSec: Number((preset.totalFrames / 24).toFixed(2)),
          lufs: -14.0,
          truePeakDb: -1.0,
          activePresetId: presetId,
        },
        typography: {
          startFrame: preset.typeStartFrame,
          endFrame: preset.typeEndFrame,
          startPx: 74,
          endPx: 224,
          arcRadius: 3400,
          acts: {
            act3_a: "There’s",
            act3_b: "more to",
            act3_c: "discover",
            closing: theme,
          },
        },
        exportWatermark: {
          enabled: false,
          lightBgLogo: "",
          darkBgLogo: "",
          heightPx: 44,
          opacity: 0.4,
        },
        order: [],
        slots: buildTimelineSlots(presetId),
        assets: [],
        lastRender: null,
      };

      const saved = writeProjectAtomic(slug, project);
      res.status(201).json({ project: saved });
    } catch (err) {
      res.status(400).json({ error: err instanceof Error ? err.message : String(err) });
    }
  });

  // 4. Get single project + waveform
  router.get("/projects/:id", (req, res) => {
    try {
      const slug = assertSafeSlug(String(req.params.id));
      const project = readProject(slug);
      let waveform: number[] = [];
      if (project.audio.waveformFile) {
        const wfPath = path.join(getProjectDir(slug), project.audio.waveformFile);
        if (fs.existsSync(wfPath)) {
          waveform = JSON.parse(fs.readFileSync(wfPath, "utf-8"));
        }
      }
      res.json({ project, waveform });
    } catch (err) {
      res.status(404).json({ error: err instanceof Error ? err.message : String(err) });
    }
  });

  // 5. Save full project state (auto-save target)
  router.put("/projects/:id", (req, res) => {
    try {
      const slug = assertSafeSlug(String(req.params.id));
      const saved = writeProjectAtomic(slug, req.body);
      res.json({ project: saved });
    } catch (err) {
      res.status(400).json({ error: err instanceof Error ? err.message : String(err) });
    }
  });

  // 6. Upload stills (single replacement or batch append, auto-detects L/D polarity)
  router.post("/projects/:id/upload/still", upload.array("files", 60), async (req, res) => {
    try {
      const slug = assertSafeSlug(String(req.params.id));
      ensureProjectSubdirs(slug);
      const project = readProject(slug);
      const files = (req.files as Express.Multer.File[]) || [];
      const replaceAssetId = req.body?.assetId ? String(req.body.assetId) : null;

      if (!files.length) {
        res.status(400).json({ error: "请至少选择一个图片文件" });
        return;
      }

      const pDir = getProjectDir(slug);
      const updatedAssets = [...project.assets];
      const updatedOrder = [...project.order];

      for (const file of files) {
        const ext = (path.extname(file.originalname) || ".jpg").toLowerCase().replace(/[^a-z0-9.]/g, "");
        const safeExt = [".png", ".jpg", ".jpeg", ".webp"].includes(ext) ? ext : ".jpg";

        if (replaceAssetId && files.length === 1) {
          const idx = updatedAssets.findIndex((a) => a.id === replaceAssetId);
          if (idx >= 0) {
            const rel = `stills/shot_${replaceAssetId}_${Date.now()}${safeExt}`;
            const abs = path.join(pDir, rel);
            fs.writeFileSync(abs, file.buffer);
            const pol = await detectImagePolarity(abs);
            updatedAssets[idx] = {
              ...updatedAssets[idx],
              stillFile: rel,
              polarity: pol,
              qcStatus: "approved",
            };
            continue;
          }
        }

        const nextNum = updatedAssets.length + 1;
        const newId = String(nextNum).padStart(2, "0");
        const rel = `stills/shot_${newId}_${Date.now()}${safeExt}`;
        const abs = path.join(pDir, rel);
        fs.writeFileSync(abs, file.buffer);
        const pol = await detectImagePolarity(abs);
        const stem = path.basename(file.originalname, path.extname(file.originalname));
        const newItem: AssetItem = {
          id: newId,
          zhTitle: stem || `分镜素材 #${newId}`,
          enTitle: stem,
          area: "自定义上传",
          polarity: pol,
          stillFile: rel,
          qcStatus: "approved",
          qcNote: "",
          vfx: "mist_drift",
          calibration: { scale: 1.04, offsetX: 0, offsetY: 0 },
          motion: {
            motionIdea: "",
            prompt: "",
            videoFile: null,
            stripFile: null,
            elstUnlocked: false,
            extendedClosing: false,
            startOffsetSec: 0,
            playbackRate: 1,
            grade: "",
            note: "",
          },
        };
        updatedAssets.push(newItem);
        updatedOrder.push(newId);
      }

      const saved = writeProjectAtomic(slug, {
        ...project,
        assets: updatedAssets,
        order: updatedOrder,
      });
      res.json({ project: saved, uploadedCount: files.length });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : String(err) });
    }
  });

  // 7. Upload custom BGM audio + real FFmpeg waveform extraction
  router.post("/projects/:id/upload/audio", upload.single("file"), async (req, res) => {
    try {
      const slug = assertSafeSlug(String(req.params.id));
      ensureProjectSubdirs(slug);
      const project = readProject(slug);
      const file = req.file;
      if (!file) {
        res.status(400).json({ error: "请上传音频文件 (MP3 / WAV / M4A)" });
        return;
      }

      const ext = (path.extname(file.originalname) || ".m4a").toLowerCase().replace(/[^a-z0-9.]/g, "");
      const rel = `audio/bgm_${Date.now()}${ext}`;
      const pDir = getProjectDir(slug);
      const abs = path.join(pDir, rel);
      fs.writeFileSync(abs, file.buffer);

      const wfRel = "audio/waveform.json";
      const { durationSec, peaks } = await analyzeAudioWaveform(abs, path.join(pDir, wfRel));

      const saved = writeProjectAtomic(slug, {
        ...project,
        audio: {
          ...project.audio,
          sourceFile: rel,
          masteredFile: null,
          waveformFile: wfRel,
          durationSec,
          lufs: null,
          truePeakDb: null,
        },
      });
      res.json({ project: saved, waveform: peaks });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : String(err) });
    }
  });

  // 8. Real two-pass FFmpeg -14 LUFS loudness mastering
  router.post("/projects/:id/audio/master", async (req, res) => {
    try {
      const slug = assertSafeSlug(String(req.params.id));
      const project = readProject(slug);
      if (!project.audio.sourceFile) {
        res.status(400).json({ error: "当前项目尚未加载音频文件" });
        return;
      }
      const pDir = getProjectDir(slug);
      const inAbs = path.join(pDir, project.audio.sourceFile);
      const outRel = `audio/master_14lufs_${Date.now()}.m4a`;
      const outAbs = path.join(pDir, outRel);

      const { lufs, truePeakDb } = await masterAudioLoudnorm(inAbs, outAbs);
      const wfRel = "audio/waveform.json";
      const { peaks } = await analyzeAudioWaveform(outAbs, path.join(pDir, wfRel));

      const saved = writeProjectAtomic(slug, {
        ...project,
        audio: {
          ...project.audio,
          masteredFile: outRel,
          waveformFile: wfRel,
          lufs,
          truePeakDb,
        },
      });
      res.json({ project: saved, waveform: peaks, lufs, truePeakDb });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : String(err) });
    }
  });

  // 9. Upload user custom export watermark (lightBg or darkBg)
  router.post("/projects/:id/upload/watermark", upload.single("file"), (req, res) => {
    try {
      const slug = assertSafeSlug(String(req.params.id));
      ensureProjectSubdirs(slug);
      const project = readProject(slug);
      const file = req.file;
      const variant = req.body?.variant === "lightBg" ? "lightBg" : "darkBg";
      if (!file) {
        res.status(400).json({ error: "请选择 SVG 或 PNG 水印文件" });
        return;
      }
      const ext = (path.extname(file.originalname) || ".svg").toLowerCase().replace(/[^a-z0-9.]/g, "");
      const rel = `brand/watermark_${variant}_${Date.now()}${ext}`;
      fs.writeFileSync(path.join(getProjectDir(slug), rel), file.buffer);

      const saved = writeProjectAtomic(slug, {
        ...project,
        exportWatermark: {
          ...project.exportWatermark,
          enabled: true,
          ...(variant === "lightBg" ? { lightBgLogo: rel } : { darkBgLogo: rel }),
        },
      });
      res.json({ project: saved });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : String(err) });
    }
  });

  // 10. Universal I2V Motion Ingest: RMSE visual match + `-ignore_editlist 1` unlock + closing minterpolate + 6-frame strip
  router.post("/projects/:id/motion/ingest", upload.array("files", 24), async (req, res) => {
    try {
      const slug = assertSafeSlug(String(req.params.id));
      ensureProjectSubdirs(slug);
      const project = readProject(slug);
      const files = (req.files as Express.Multer.File[]) || [];
      const explicitAssetId = req.body?.assetId ? String(req.body.assetId) : null;

      if (!files.length) {
        res.status(400).json({ error: "请拖入或选择至少一个 MP4 / MOV 视频文件" });
        return;
      }

      const pDir = getProjectDir(slug);
      const updatedAssets = [...project.assets];

      // Precompute visual signatures of all project stills if auto-matching is needed
      const stillSigs: { id: string; sig: Buffer }[] = [];
      if (!explicitAssetId) {
        for (const a of updatedAssets) {
          const stillAbs = path.join(pDir, a.stillFile);
          if (fs.existsSync(stillAbs)) {
            stillSigs.push({ id: a.id, sig: await computeRgbSignature(stillAbs, false) });
          }
        }
      }

      const closingSlot = project.slots[project.slots.length - 1];
      const closingAssetId = project.order[project.slots.length - 1];
      const matched: Array<{ filename: string; assetId: string; rmse: number; rawFrames: number; extendedClosing: boolean }> = [];

      for (const file of files) {
        const tmpIn = path.join(pDir, "tmp", `ingest_${Date.now()}_${Math.random().toString(36).slice(2, 6)}.mp4`);
        fs.writeFileSync(tmpIn, file.buffer);

        let targetId = explicitAssetId;
        let bestRmse = 0;

        if (!targetId) {
          const vidSig = await computeRgbSignature(tmpIn, true);
          let minScore = Infinity;
          for (const cand of stillSigs) {
            const score = computeRgbRmse(vidSig, cand.sig);
            if (score < minScore) {
              minScore = score;
              targetId = cand.id;
            }
          }
          bestRmse = Number(minScore.toFixed(1));
        }

        const idx = updatedAssets.findIndex((a) => a.id === targetId);
        if (idx < 0 || !targetId) {
          fs.unlinkSync(tmpIn);
          continue;
        }

        const outVidRel = `videos/shot_${targetId}.mp4`;
        const outStripRel = `strips/strip_${targetId}.jpg`;
        const isClosing = targetId === closingAssetId;

        const info = await unlockAndInspectMotionClip(
          tmpIn,
          path.join(pDir, outVidRel),
          path.join(pDir, outStripRel),
          {
            isClosingSlot: isClosing,
            targetClosingFrames: (closingSlot?.durationFrames || 100) + 2,
          }
        );
        fs.unlinkSync(tmpIn);

        updatedAssets[idx] = {
          ...updatedAssets[idx],
          motion: {
            ...updatedAssets[idx].motion,
            videoFile: outVidRel,
            stripFile: outStripRel,
            elstUnlocked: true,
            extendedClosing: info.extendedClosing,
            rawFrames: info.rawFrames,
            durationSec: info.durationSec,
            grade: updatedAssets[idx].motion.grade || "S+",
            note:
              updatedAssets[idx].motion.note ||
              `已自动解锁 elst 隐藏帧 (${info.rawFrames}f / ${info.durationSec}s)${info.extendedClosing ? " · 已光流延展防定格" : ""}`,
          },
        };

        matched.push({
          filename: file.originalname,
          assetId: targetId,
          rmse: bestRmse,
          rawFrames: info.rawFrames,
          extendedClosing: info.extendedClosing,
        });
      }

      const saved = writeProjectAtomic(slug, { ...project, assets: updatedAssets });
      res.json({ project: saved, matched });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : String(err) });
    }
  });

  // 11. Trigger real Remotion 1080p24 render + automatic 3-frame collision audit
  router.post("/projects/:id/render", (req, res) => {
    try {
      const slug = assertSafeSlug(String(req.params.id));
      const project = readProject(slug);
      if (!project.assets.length || !project.order.length) {
        res.status(400).json({ error: "该项目暂无可用分镜素材，请先上传静图" });
        return;
      }
      const job = startProjectRenderJob(slug, project, getServerOrigin());
      res.status(202).json(job);
    } catch (err) {
      res.status(400).json({ error: err instanceof Error ? err.message : String(err) });
    }
  });

  // 12. Stream live render progress over Server-Sent Events (SSE)
  router.get("/projects/:id/render/:jobId/stream", (req, res) => {
    const jobId = req.params.jobId;
    const job = getRenderJob(jobId);
    const emitter = getRenderEmitter(jobId);
    if (!job || !emitter) {
      res.status(404).json({ error: "Render job not found" });
      return;
    }

    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");
    res.flushHeaders?.();

    const send = (state: unknown) => {
      res.write(`data: ${JSON.stringify(state)}\n\n`);
    };

    send(job);
    if (job.status === "done" || job.status === "error") {
      res.end();
      return;
    }

    const onUpdate = (state: { status: string }) => {
      send(state);
      if (state.status === "done" || state.status === "error") {
        emitter.off("update", onUpdate);
        res.end();
      }
    };
    emitter.on("update", onUpdate);
    req.on("close", () => emitter.off("update", onUpdate));
  });

  return router;
}
