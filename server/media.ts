import { execFile } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { promisify } from "node:util";
import type { Polarity, ProjectData } from "../shared/schema";
import { detectChromeExecutable } from "./paths";

const execFileAsync = promisify(execFile);

export interface DoctorReport {
  ok: boolean;
  nodeVersion: string;
  ffmpeg: { ok: boolean; version: string };
  ffprobe: { ok: boolean; version: string };
  chrome: { ok: boolean; path: string };
}

export async function checkSystemDoctor(): Promise<DoctorReport> {
  const probeBin = async (bin: string): Promise<{ ok: boolean; version: string }> => {
    try {
      const { stdout } = await execFileAsync(bin, ["-version"], { timeout: 5000 });
      return { ok: true, version: stdout.split("\n")[0]?.trim() || "available" };
    } catch {
      return { ok: false, version: "not found in PATH" };
    }
  };

  const [ffmpeg, ffprobe] = await Promise.all([probeBin("ffmpeg"), probeBin("ffprobe")]);
  const chromePath = detectChromeExecutable();

  return {
    ok: ffmpeg.ok && ffprobe.ok,
    nodeVersion: process.version,
    ffmpeg,
    ffprobe,
    chrome: {
      ok: true,
      path: chromePath || "Remotion bundled headless shell (auto)",
    },
  };
}

/** Measure average luminance of upper 44% of an image via FFmpeg -> "L" or "D" */
export async function detectImagePolarity(imgPath: string): Promise<Polarity> {
  try {
    const { stdout } = await execFileAsync(
      "ffmpeg",
      [
        "-v", "error",
        "-i", imgPath,
        "-vf", "crop=iw:ih*0.44:0:0,scale=32:16,format=gray",
        "-f", "rawvideo",
        "-pix_fmt", "gray",
        "pipe:1",
      ],
      { encoding: "buffer", maxBuffer: 1024 * 1024 }
    );
    const buf = stdout as unknown as Buffer;
    if (!buf.length) return "L";
    let sum = 0;
    for (let i = 0; i < buf.length; i++) sum += buf[i];
    const avg = sum / buf.length;
    return avg >= 115 ? "L" : "D";
  } catch {
    return "L";
  }
}

/** Probe media duration & video stream metadata */
export async function probeMedia(filePath: string): Promise<{
  durationSec: number;
  width: number;
  height: number;
  nbFrames: number;
}> {
  const { stdout } = await execFileAsync("ffprobe", [
    "-v", "error",
    "-show_entries", "format=duration:stream=codec_type,width,height,nb_frames,duration",
    "-of", "json",
    filePath,
  ]);
  const parsed = JSON.parse(stdout);
  const vStream = (parsed.streams || []).find((s: { codec_type?: string }) => s.codec_type === "video");
  const dur = Number(parsed.format?.duration || vStream?.duration || 0);
  return {
    durationSec: Number.isFinite(dur) ? Number(dur.toFixed(3)) : 0,
    width: Number(vStream?.width || 0),
    height: Number(vStream?.height || 0),
    nbFrames: Number(vStream?.nb_frames || Math.round(dur * 24)),
  };
}

/** Extract 240-bin peak waveform envelope directly from any audio file via FFmpeg */
export async function analyzeAudioWaveform(
  audioPath: string,
  outWaveformJsonPath: string,
  bins = 240
): Promise<{ durationSec: number; peaks: number[] }> {
  const meta = await probeMedia(audioPath);
  const { stdout } = await execFileAsync(
    "ffmpeg",
    [
      "-v", "error",
      "-i", audioPath,
      "-ac", "1",
      "-ar", "8000",
      "-f", "s16le",
      "pipe:1",
    ],
    { encoding: "buffer", maxBuffer: 64 * 1024 * 1024 }
  );

  const raw = stdout as unknown as Buffer;
  const totalSamples = Math.floor(raw.length / 2);
  const step = Math.max(1, totalSamples / bins);
  const peaks: number[] = [];
  let maxPeak = 0.0001;

  for (let b = 0; b < bins; b++) {
    const s0 = Math.floor(b * step);
    const s1 = Math.min(totalSamples, Math.floor((b + 1) * step));
    let pk = 0;
    for (let i = s0; i < s1; i++) {
      const v = Math.abs(raw.readInt16LE(i * 2)) / 32768;
      if (v > pk) pk = v;
    }
    if (pk > maxPeak) maxPeak = pk;
    peaks.push(pk);
  }

  const normalized = peaks.map((p) => Number(Math.min(1, p / maxPeak).toFixed(3)));
  fs.writeFileSync(outWaveformJsonPath, JSON.stringify(normalized), "utf-8");
  return { durationSec: meta.durationSec, peaks: normalized };
}

/** Two-pass FFmpeg EBU R128 loudnorm to -14 LUFS / -1.0 dBTP */
export async function masterAudioLoudnorm(
  inputPath: string,
  outputPath: string
): Promise<{ lufs: number; truePeakDb: number }> {
  const { stderr: pass1Log } = await execFileAsync("ffmpeg", [
    "-y",
    "-i", inputPath,
    "-af", "loudnorm=I=-14:TP=-1.0:LRA=11:print_format=json",
    "-f", "null",
    "-",
  ]);

  const jsonMatch = pass1Log.match(/\{[\s\S]*"input_i"[\s\S]*\}/);
  let filter = "loudnorm=I=-14:TP=-1.0:LRA=11";
  if (jsonMatch) {
    try {
      const m = JSON.parse(jsonMatch[0]);
      filter =
        `loudnorm=I=-14:TP=-1.0:LRA=11:measured_I=${m.input_i}:measured_TP=${m.input_tp}` +
        `:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}:linear=true:print_format=json`;
    } catch {
      // fallback to single-pass loudnorm
    }
  }

  const { stderr: pass2Log } = await execFileAsync("ffmpeg", [
    "-y",
    "-i", inputPath,
    "-af", filter,
    "-ar", "48000",
    "-c:a", "aac",
    "-b:a", "256k",
    "-movflags", "+faststart",
    outputPath,
  ]);

  let lufs = -14.0;
  let truePeakDb = -1.0;
  const outMatch = pass2Log.match(/\{[\s\S]*"output_i"[\s\S]*\}/);
  if (outMatch) {
    try {
      const m2 = JSON.parse(outMatch[0]);
      const parsedI = Number(m2.output_i);
      const parsedTp = Number(m2.output_tp);
      if (Number.isFinite(parsedI)) lufs = Number(parsedI.toFixed(1));
      if (Number.isFinite(parsedTp)) truePeakDb = Number(parsedTp.toFixed(1));
    } catch {
      // keep defaults
    }
  }
  return { lufs, truePeakDb };
}

/** Extract 64x36 RGB24 visual fingerprint for RMSE first-frame matching */
export async function computeRgbSignature(filePath: string, isVideo: boolean): Promise<Buffer> {
  const args = ["-v", "error"];
  if (isVideo) args.push("-ignore_editlist", "1");
  args.push(
    "-i", filePath,
    "-vframes", "1",
    "-vf", "scale=64:36:force_original_aspect_ratio=increase,crop=64:36",
    "-f", "rawvideo",
    "-pix_fmt", "rgb24",
    "pipe:1"
  );
  const { stdout } = await execFileAsync("ffmpeg", args, {
    encoding: "buffer",
    maxBuffer: 1024 * 1024,
  });
  return stdout as unknown as Buffer;
}

export function computeRgbRmse(a: Buffer, b: Buffer): number {
  const len = Math.min(a.length, b.length);
  if (len === 0) return 999;
  let sumSq = 0;
  for (let i = 0; i < len; i++) {
    const d = a[i] - b[i];
    sumSq += d * d;
  }
  return Math.sqrt(sumSq / len);
}

/**
 * Unlock Veo `elst` hidden frames (`-ignore_editlist 1`), optionally extend short closing clips
 * via optical flow `minterpolate`, and generate a 6-frame horizontal inspection strip (`tile=6x1`).
 */
export async function unlockAndInspectMotionClip(
  inputMp4: string,
  outVideoPath: string,
  outStripPath: string,
  opts: { isClosingSlot?: boolean; targetClosingFrames?: number } = {}
): Promise<{ durationSec: number; rawFrames: number; extendedClosing: boolean }> {
  const tmpUnlocked = `${outVideoPath}.unlocked.mp4`;

  // 1. Always unlock elst edit-list hidden frames into clean 24fps faststart H.264
  await execFileAsync("ffmpeg", [
    "-y", "-v", "error",
    "-ignore_editlist", "1",
    "-i", inputMp4,
    "-c:v", "libx264", "-preset", "fast", "-crf", "18",
    "-pix_fmt", "yuv420p", "-an", "-movflags", "+faststart",
    tmpUnlocked,
  ]);

  let meta = await probeMedia(tmpUnlocked);
  let extendedClosing = false;
  const needFrames = opts.targetClosingFrames ?? 102;

  // 2. If assigned to closing slot and shorter than needed frames, smooth-extend via minterpolate
  if (opts.isClosingSlot && meta.nbFrames > 10 && meta.nbFrames < needFrames) {
    const ptsFactor = Number(((needFrames + 2) / meta.nbFrames).toFixed(3));
    await execFileAsync("ffmpeg", [
      "-y", "-v", "error",
      "-i", tmpUnlocked,
      "-vf", `setpts=${ptsFactor}*PTS,minterpolate=fps=24:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1`,
      "-c:v", "libx264", "-preset", "fast", "-crf", "18",
      "-pix_fmt", "yuv420p", "-an", "-movflags", "+faststart",
      outVideoPath,
    ]);
    fs.unlinkSync(tmpUnlocked);
    meta = await probeMedia(outVideoPath);
    extendedClosing = true;
  } else {
    fs.renameSync(tmpUnlocked, outVideoPath);
  }

  // 3. Build 6-frame horizontal inspection strip (6 x 320x180 = 1920x180)
  const dur = Math.max(0.2, meta.durationSec);
  const fpsSelect = (6 / dur).toFixed(4);
  await execFileAsync("ffmpeg", [
    "-y", "-v", "error",
    "-i", outVideoPath,
    "-vf", `fps=${fpsSelect},scale=320:180:force_original_aspect_ratio=increase,crop=320:180,tile=6x1:padding=4:color=0x0B0B0D`,
    "-frames:v", "1",
    "-q:v", "3",
    outStripPath,
  ]);

  return {
    durationSec: meta.durationSec,
    rawFrames: meta.nbFrames,
    extendedClosing,
  };
}

/** Extract real Start / Mid / End frames from rendered master MP4 for every motion shot */
export async function extractRenderedThreeFrameAudit(
  renderedMp4Path: string,
  project: ProjectData,
  projectDir: string
): Promise<NonNullable<ProjectData["lastRender"]>["qcFrames"]> {
  const outDir = path.join(projectDir, "out");
  fs.mkdirSync(outDir, { recursive: true });
  const fps = project.canvas.fps || 24;
  const assetsById = Object.fromEntries(project.assets.map((a) => [a.id, a]));
  const results: NonNullable<ProjectData["lastRender"]>["qcFrames"] = [];

  for (let i = 0; i < project.slots.length; i++) {
    const slot = project.slots[i];
    const asset = assetsById[project.order[i]];
    if (!asset?.motion?.videoFile) continue;

    const fStart = slot.startFrame + 1;
    const fMid = slot.startFrame + Math.floor(slot.durationFrames / 2);
    const fEnd = slot.startFrame + Math.max(1, slot.durationFrames - 2);
    const points = [
      { key: "start", frame: fStart },
      { key: "mid", frame: fMid },
      { key: "end", frame: fEnd },
    ];

    const relPaths: Record<string, string> = {};
    for (const pt of points) {
      const sec = Math.max(0, pt.frame / fps).toFixed(3);
      const fname = `qc_slot${String(slot.slotIndex).padStart(2, "0")}_${asset.id}_${pt.key}.jpg`;
      const absOut = path.join(outDir, fname);
      await execFileAsync("ffmpeg", [
        "-y", "-v", "error",
        "-ss", sec,
        "-i", renderedMp4Path,
        "-frames:v", "1",
        "-vf", "scale=640:360",
        "-q:v", "3",
        absOut,
      ]);
      relPaths[pt.key] = `out/${fname}`;
    }

    const copy =
      slot.textGroup === "none" ? "" : project.typography.acts[slot.textGroup] || "";

    results.push({
      slotIndex: slot.slotIndex,
      assetId: asset.id,
      zhTitle: asset.zhTitle,
      copy,
      startImg: relPaths.start,
      midImg: relPaths.mid,
      endImg: relPaths.end,
    });
  }

  return results;
}
