import React from "react";
import { Composition } from "remotion";
import type { ArcFilmInputProps, ProjectData } from "../shared/schema";
import { buildTimelineSlots } from "../shared/presets";
import { ArcFilm } from "./ArcFilm";

const FALLBACK_PROJECT: ProjectData = {
  schemaVersion: "1.1.0",
  meta: {
    id: "demo-china",
    title: "中国 · 锁弧短片演示",
    theme: "China",
    createdAt: "2026-12-08T00:00:00Z",
    updatedAt: "2026-12-08T00:00:00Z",
  },
  directorPlan: {
    logline: "",
    visualTone: "",
    acts: [],
    musicPrompts: [],
  },
  canvas: {
    width: 1920,
    height: 1080,
    fps: 24,
    totalFrames: 577,
    arcCx: 960,
    arcApexY: 560,
    arcRadius: 2200,
    filmGrainOpacity: 0.045,
  },
  audio: {
    sourceFile: "audio/demo_china_beats_24s.m4a",
    masteredFile: null,
    waveformFile: "audio/waveform.json",
    durationSec: 24.04,
    lufs: -14.0,
    truePeakDb: -1.0,
    activePresetId: "36",
  },
  typography: {
    startFrame: 279,
    endFrame: 476,
    startPx: 74,
    endPx: 224,
    arcRadius: 3400,
    acts: {
      act3_a: "There’s",
      act3_b: "more to",
      act3_c: "discover",
      closing: "China",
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
  slots: buildTimelineSlots("36"),
  assets: [],
  lastRender: null,
};

const DEFAULT_PROPS: ArcFilmInputProps = {
  project: FALLBACK_PROJECT,
  assetBaseUrl: "http://127.0.0.1:3456/projects/demo-china",
  fontUrl: "http://127.0.0.1:3456/shared-assets/fonts/Newsreader-Variable.ttf",
  brandBaseUrl: "http://127.0.0.1:3456/shared-assets/brand",
};

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="ArcFilm"
      component={ArcFilm as unknown as React.FC<Record<string, unknown>>}
      defaultProps={DEFAULT_PROPS as unknown as Record<string, unknown>}
      durationInFrames={577}
      fps={24}
      width={1920}
      height={1080}
      calculateMetadata={({ props }) => {
        const typed = props as unknown as ArcFilmInputProps;
        const c = typed.project.canvas;
        return {
          width: c.width || 1920,
          height: c.height || 1080,
          fps: c.fps || 24,
          durationInFrames: c.totalFrames || 577,
        };
      }}
    />
  );
};
