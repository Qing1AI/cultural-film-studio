import React from "react";
import { interpolate } from "remotion";
import type { AssetItem, ProjectData, TimelineSlot } from "../../shared/schema";

interface ShotVFXProps {
  asset: AssetItem;
  slot: TimelineSlot;
  canvas: ProjectData["canvas"];
  localFrame: number;
  hasRealVideo: boolean;
}

/**
 * Dual-layer bleed-free motion split:
 * - outerTransform: pure arc-centered rotation around (arcCx, arcApexY + arcRadius)
 * - innerTransform: centered translate + scale with mathematical bleed guard (ZERO black edges)
 */
export function computeShotMotion(
  asset: AssetItem,
  slot: TimelineSlot,
  canvas: ProjectData["canvas"],
  localFrame: number,
  hasRealVideo: boolean
): {
  outerTransform: string;
  outerOrigin: string;
  innerTransform: string;
  innerOrigin: string;
  filter: string;
} {
  const p = localFrame / Math.max(1, slot.durationFrames - 1);
  const cal = asset.calibration;
  const arcCx = canvas.arcCx;
  const arcCy = canvas.arcApexY + canvas.arcRadius;

  let scaleMult = 1.0;
  let tx = 0;
  let ty = 0;
  let arcRotDeg = 0;
  let extraFilter = "";

  if (hasRealVideo) {
    scaleMult = 1 + 0.012 * p;
  } else {
    switch (asset.vfx) {
      case "desert_dawn":
        scaleMult = interpolate(p, [0, 1], [1.0, 1.05]);
        tx = interpolate(p, [0, 1], [-10, 10]);
        break;
      case "mist_drift":
        scaleMult = interpolate(p, [0, 1], [1.0, 1.042]);
        tx = interpolate(p, [0, 1], [-9, 9]);
        break;
      case "warm_glow":
        scaleMult = interpolate(p, [0, 1], [1.0, 1.045]);
        extraFilter = `brightness(${(1.0 + 0.045 * Math.sin(p * Math.PI)).toFixed(3)})`;
        break;
      case "tea_steam":
      case "hotpot_steam":
        scaleMult = interpolate(p, [0, 1], [1.0, 1.048]);
        break;
      case "tide_surge":
        scaleMult = interpolate(p, [0, 1], [1.0, 1.06]);
        ty = interpolate(p, [0, 1], [10, -10]);
        break;
      case "arc_rotate_cw":
        arcRotDeg = interpolate(p, [0, 1], [-0.9, 0.9]);
        scaleMult = interpolate(p, [0, 1], [1.015, 1.045]);
        break;
      case "arc_rotate_ccw":
        arcRotDeg = interpolate(p, [0, 1], [0.9, -0.9]);
        scaleMult = interpolate(p, [0, 1], [1.015, 1.045]);
        break;
      case "gong_flash": {
        const flash = Math.exp(-localFrame * 0.42);
        const bright = 1.0 + 1.05 * flash;
        tx = Math.sin(localFrame * 2.8) * 3.2 * flash;
        ty = Math.cos(localFrame * 3.5) * 2.6 * flash;
        scaleMult = 1.0 + 0.036 * flash;
        extraFilter = `brightness(${bright.toFixed(3)}) contrast(${(1.04 + 0.2 * flash).toFixed(3)})`;
        break;
      }
      case "go_focus":
      case "rapid_punch":
        scaleMult = interpolate(p, [0, 1], [1.045, 1.0]);
        break;
      case "fast_aerial":
        scaleMult = interpolate(p, [0, 1], [1.0, 1.055]);
        break;
      case "highway_trails":
        scaleMult = interpolate(p, [0, 1], [1.0, 1.048]);
        break;
      case "horse_burst": {
        const hit = Math.exp(-Math.max(0, localFrame - 1) * 0.52);
        ty = hit * 6.5 * Math.cos(localFrame * 2.1);
        scaleMult = 1.0 + 0.035 * hit + 0.025 * p;
        break;
      }
      case "dragon_boat":
        scaleMult = interpolate(p, [0, 1], [1.0, 1.052]);
        tx = interpolate(p, [0, 1], [-12, 12]);
        break;
      case "ice_snow":
      case "aurora_shimmer":
        scaleMult = interpolate(p, [0, 1], [1.0, 1.048]);
        extraFilter = `brightness(${(1.01 + 0.06 * Math.sin(p * Math.PI)).toFixed(3)})`;
        break;
      case "lunar_horizon":
        scaleMult = interpolate(p, [0, 1], [1.0, 1.05]);
        break;
      case "namtso_dawn":
        scaleMult = interpolate(p, [0, 1], [1.0, 1.036]);
        break;
    }
  }

  const totalTx = cal.offsetX + tx;
  const totalTy = cal.offsetY + ty;
  const rotRad = (Math.abs(arcRotDeg) * Math.PI) / 180;
  const rotBleedX = arcCy * Math.sin(rotRad);
  const rotBleedY = arcCx * Math.sin(rotRad);
  const minScaleForY = 1 + (Math.abs(totalTy) + rotBleedY + 8) / (canvas.height / 2);
  const minScaleForX = 1 + (Math.abs(totalTx) + rotBleedX + 8) / (canvas.width / 2);
  const finalScale = Math.max(cal.scale * scaleMult, minScaleForY, minScaleForX);

  const baseFilter = cal.filter ?? "contrast(1.02) saturate(1.02)";
  return {
    outerTransform: `rotate(${arcRotDeg.toFixed(3)}deg)`,
    outerOrigin: `${arcCx}px ${arcCy}px`,
    innerTransform: `translate(${totalTx.toFixed(2)}px, ${totalTy.toFixed(2)}px) scale(${finalScale.toFixed(4)}) rotate(${(cal.rotateDeg ?? 0).toFixed(3)}deg)`,
    innerOrigin: "50% 50%",
    filter: extraFilter ? `${baseFilter} ${extraFilter}` : baseFilter,
  };
}

export const ShotVFXOverlay: React.FC<ShotVFXProps> = ({
  asset,
  slot,
  canvas,
  localFrame,
  hasRealVideo,
}) => {
  const p = localFrame / Math.max(1, slot.durationFrames - 1);

  if (asset.vfx === "gong_flash") {
    const opacity = Math.exp(-localFrame * 0.45) * 0.42;
    if (opacity < 0.01) return null;
    return (
      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          background:
            "radial-gradient(circle at 50% 62%, rgba(255,220,140,0.95) 0%, rgba(255,140,40,0.3) 48%, rgba(0,0,0,0) 80%)",
          opacity,
          mixBlendMode: "screen",
        }}
      />
    );
  }

  if (asset.vfx === "desert_dawn" && !hasRealVideo) {
    const sandX = interpolate(p, [0, 1], [-90, 110]);
    return (
      <div style={{ position: "absolute", inset: 0, pointerEvents: "none", overflow: "hidden" }}>
        <div
          style={{
            position: "absolute",
            left: -180,
            top: "46%",
            width: canvas.width + 360,
            height: 220,
            transform: `translateX(${sandX.toFixed(1)}px)`,
            background:
              "linear-gradient(90deg, rgba(255,232,190,0) 0%, rgba(255,232,190,0.12) 45%, rgba(255,232,190,0) 100%)",
            filter: "blur(24px)",
          }}
        />
      </div>
    );
  }

  return null;
};
