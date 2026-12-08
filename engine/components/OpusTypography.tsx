import React, { useEffect, useMemo, useState } from "react";
import { continueRender, delayRender, interpolate } from "remotion";
import type { AssetItem, ProjectData, TimelineSlot } from "../../shared/schema";

interface OpusTypographyProps {
  activeSlot: TimelineSlot | undefined;
  activeAsset: AssetItem | undefined;
  project: ProjectData;
  globalFrame: number;
}

interface GlyphPlacement {
  char: string;
  x: number;
  y: number;
  deg: number;
}

function measureCurvedGlyphs(
  text: string,
  fontSize: number,
  arcCx: number,
  radius: number,
  baselineApexY: number,
  trackingEm: number,
  fontReady: boolean
): GlyphPlacement[] {
  const chars = Array.from(text);
  const cy = baselineApexY + radius;

  const starts: number[] = [];
  const ends: number[] = [];
  let totalWidth = 0;

  if (typeof document !== "undefined" && fontReady) {
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.font = `485 ${fontSize}px 'NewsreaderLocal', 'Songti SC', Georgia, serif`;
      const extraTrack = fontSize * trackingEm;
      let cursor = 0;
      for (let i = 0; i < chars.length; i++) {
        const prevW = i === 0 ? 0 : ctx.measureText(chars.slice(0, i).join("")).width;
        const nextW = ctx.measureText(chars.slice(0, i + 1).join("")).width;
        const adv = Math.max(fontSize * 0.16, nextW - prevW);
        starts.push(cursor);
        ends.push(cursor + adv);
        cursor += adv + (i < chars.length - 1 ? extraTrack : 0);
      }
      totalWidth = cursor;
    }
  }

  if (starts.length !== chars.length) {
    let cursor = 0;
    const extraTrack = fontSize * trackingEm;
    for (let i = 0; i < chars.length; i++) {
      const ch = chars[i];
      const w =
        ch === " "
          ? fontSize * 0.25
          : "ijl’'".includes(ch)
            ? fontSize * 0.28
            : "frt".includes(ch)
              ? fontSize * 0.38
              : "mMwW".includes(ch)
                ? fontSize * 0.82
                : /[\u4e00-\u9fa5]/.test(ch)
                  ? fontSize * 0.96
                  : fontSize * 0.54;
      starts.push(cursor);
      ends.push(cursor + w);
      cursor += w + (i < chars.length - 1 ? extraTrack : 0);
    }
    totalWidth = cursor;
  }

  return chars.map((char, i) => {
    const mid = (starts[i] + ends[i]) / 2;
    const arcLen = mid - totalWidth / 2;
    const theta = arcLen / radius;
    const gx = arcCx + radius * Math.sin(theta);
    const gy = cy - radius * Math.cos(theta);
    const deg = (theta * 180) / Math.PI;
    return { char, x: gx, y: gy, deg };
  });
}

export const OpusTypography: React.FC<OpusTypographyProps> = ({
  activeSlot,
  activeAsset,
  project,
  globalFrame,
}) => {
  const [fontReady, setFontReady] = useState(false);
  const [handle] = useState(() => delayRender("Waiting for NewsreaderLocal font"));

  useEffect(() => {
    let alive = true;
    const done = () => {
      if (alive) {
        setFontReady(true);
        continueRender(handle);
      }
    };
    if (typeof document !== "undefined" && "fonts" in document) {
      document.fonts
        .load("485 120px 'NewsreaderLocal'")
        .then(() => document.fonts.ready)
        .then(done)
        .catch(done);
    } else {
      done();
    }
    return () => {
      alive = false;
    };
  }, [handle]);

  const typo = project.typography;
  const canvas = project.canvas;
  const textGroup = activeSlot?.textGroup ?? "none";
  const copy = textGroup === "none" ? "" : typo.acts[textGroup] ?? "";
  const isClosing = textGroup === "closing";

  const continuousFontSize = interpolate(
    globalFrame,
    [typo.startFrame, typo.endFrame],
    [typo.startPx, typo.endPx],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const trackingEm = interpolate(
    globalFrame,
    [typo.startFrame, typo.endFrame],
    [-0.014, -0.028],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const baselineY = activeSlot?.baselineY ?? (isClosing ? 368 : 520);

  const glyphs = useMemo(() => {
    if (!copy || isClosing) return [];
    return measureCurvedGlyphs(
      copy,
      continuousFontSize,
      canvas.arcCx,
      typo.arcRadius,
      baselineY,
      trackingEm,
      fontReady
    );
  }, [copy, isClosing, continuousFontSize, canvas.arcCx, typo.arcRadius, baselineY, trackingEm, fontReady]);

  if (!copy) return null;

  const isLightInk = (activeAsset?.polarity ?? "D") === "D";
  const fillColor = isLightInk ? "#EFECE3" : "#1A1815";
  const inkOpacity = isLightInk ? 0.96 : 0.91;

  const filmicFilter = isLightInk
    ? activeSlot?.softLift
      ? "blur(0.24px) drop-shadow(0px 1px 6px rgba(0,0,0,0.28))"
      : "blur(0.22px) drop-shadow(0px 1px 3px rgba(0,0,0,0.16))"
    : "blur(0.20px)";

  if (isClosing) {
    return (
      <svg
        width={canvas.width}
        height={canvas.height}
        viewBox={`0 0 ${canvas.width} ${canvas.height}`}
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          opacity: inkOpacity,
          filter: filmicFilter,
        }}
      >
        <text
          x={canvas.arcCx}
          y={baselineY}
          textAnchor="middle"
          fill={fillColor}
          fontFamily="'NewsreaderLocal', 'Songti SC', Georgia, serif"
          fontSize={94}
          fontWeight={480}
          letterSpacing="-0.015em"
          style={{
            fontVariationSettings: "'opsz' 26, 'wght' 480",
            fontKerning: "normal",
            textRendering: "geometricPrecision",
          }}
        >
          {copy}
        </text>
      </svg>
    );
  }

  const opsz = Math.round(
    interpolate(continuousFontSize, [74, 224], [18, 24], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    })
  );

  return (
    <svg
      width={canvas.width}
      height={canvas.height}
      viewBox={`0 0 ${canvas.width} ${canvas.height}`}
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        opacity: inkOpacity,
        filter: filmicFilter,
      }}
    >
      {glyphs.map((g, idx) =>
        g.char === " " ? null : (
          <text
            key={`${copy}-${idx}`}
            x={0}
            y={0}
            textAnchor="middle"
            fill={fillColor}
            fontFamily="'NewsreaderLocal', 'Songti SC', Georgia, serif"
            fontSize={continuousFontSize}
            fontWeight={485}
            transform={`translate(${g.x.toFixed(2)}, ${g.y.toFixed(2)}) rotate(${g.deg.toFixed(3)})`}
            style={{
              fontVariationSettings: `'opsz' ${opsz}, 'wght' 485`,
              textRendering: "geometricPrecision",
            }}
          >
            {g.char}
          </text>
        )
      )}
    </svg>
  );
};
