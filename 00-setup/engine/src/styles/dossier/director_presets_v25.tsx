import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";


/**
 * Declassified Dossier Studio — v2.5 Anti-Repetition Director Engine
 * Prevents visual fatigue across daily 5-reel batches by rotating:
 *   - 5 distinct Visual Director Presets (desk palette, grain, accent, HUD)
 *   - 6 non-repeating Camera Choreography Moves (angle, zoom, tilt, whip-pan)
 *   - 5 Dynamic Photo Layout & Size Profiles (hero bleed, polaroid fan, split, inset, macro)
 *   - 4 Kinetic Caption Styles
 *   - 3 Brand-New Signature VFX (RedPenCircle, TargetLockReticle, SplitCompareReveal)
 */


export type VisualStyleId =
  | "NOIR_CORKBOARD"
  | "CIA_MICROFILM"
  | "TACTICAL_SATELLITE"
  | "ARCHIVE_NEWSPAPER"
  | "VAULT_BLUEPRINT";


export type CameraMoveId =
  | "whip_snap_left"
  | "dutch_tilt_push"
  | "crane_drop_in"
  | "rack_focus_drift"
  | "pendulum_orbit_3d"
  | "micro_punch_zoom";


export type PhotoLayoutId =
  | "HERO_FULL_BLEED"
  | "ASYMMETRIC_POLAROID"
  | "DIAGONAL_PIN_CARD"
  | "SPLIT_INSET_DUO"
  | "TIGHT_MACRO_CROP";


export type CaptionStyleId =
  | "TYPEWRITER_BAR"
  | "BOLD_STAMP_POP"
  | "HIGHLIGHT_MARKER_WORD"
  | "CLASSIFIED_TERMINAL";


export interface DirectorPreset {
  id: VisualStyleId;
  label: string;
  deskBg: string;
  gridOverlay: string;
  accentHex: string;
  secondaryHex: string;
  paperTint: string;
  vignetteStrength: number;
  captionStyle: CaptionStyleId;
  cameraSequence: CameraMoveId[];
  layoutSequence: PhotoLayoutId[];
}


export const DIRECTOR_PRESETS: Record<VisualStyleId, DirectorPreset> = {
  NOIR_CORKBOARD: {
    id: "NOIR_CORKBOARD",
    label: "Noir Corkboard Evidence Wall",
    deskBg: "radial-gradient(circle at 50% 35%, #231d17 0%, #120e0b 100%)",
    gridOverlay: "none",
    accentHex: "#c92a2a",
    secondaryHex: "#f5c518",
    paperTint: "#f4eedf",
    vignetteStrength: 0.58,
    captionStyle: "TYPEWRITER_BAR",
    cameraSequence: [
      "micro_punch_zoom",
      "pendulum_orbit_3d",
      "rack_focus_drift",
      "dutch_tilt_push",
      "crane_drop_in",
    ],
    layoutSequence: [
      "HERO_FULL_BLEED",
      "ASYMMETRIC_POLAROID",
      "DIAGONAL_PIN_CARD",
      "SPLIT_INSET_DUO",
      "TIGHT_MACRO_CROP",
    ],
  },
  CIA_MICROFILM: {
    id: "CIA_MICROFILM",
    label: "Cold War Microfilm Intercept",
    deskBg: "radial-gradient(circle at 50% 40%, #132226 0%, #070d0f 100%)",
    gridOverlay:
      "repeating-linear-gradient(0deg, rgba(160,255,220,0.03) 0px, rgba(160,255,220,0.03) 1px, transparent 1px, transparent 4px)",
    accentHex: "#ff3b30",
    secondaryHex: "#30d158",
    paperTint: "#e3ece8",
    vignetteStrength: 0.65,
    captionStyle: "CLASSIFIED_TERMINAL",
    cameraSequence: [
      "whip_snap_left",
      "rack_focus_drift",
      "micro_punch_zoom",
      "pendulum_orbit_3d",
      "dutch_tilt_push",
    ],
    layoutSequence: [
      "TIGHT_MACRO_CROP",
      "SPLIT_INSET_DUO",
      "HERO_FULL_BLEED",
      "DIAGONAL_PIN_CARD",
      "ASYMMETRIC_POLAROID",
    ],
  },
  TACTICAL_SATELLITE: {
    id: "TACTICAL_SATELLITE",
    label: "Orbital Geo-Intel Recon",
    deskBg: "radial-gradient(circle at 50% 50%, #161b22 0%, #06080c 100%)",
    gridOverlay:
      "linear-gradient(rgba(56,189,248,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(56,189,248,0.06) 1px, transparent 1px)",
    accentHex: "#38bdf8",
    secondaryHex: "#f43f5e",
    paperTint: "#e8eef5",
    vignetteStrength: 0.52,
    captionStyle: "BOLD_STAMP_POP",
    cameraSequence: [
      "crane_drop_in",
      "whip_snap_left",
      "dutch_tilt_push",
      "micro_punch_zoom",
      "pendulum_orbit_3d",
    ],
    layoutSequence: [
      "DIAGONAL_PIN_CARD",
      "HERO_FULL_BLEED",
      "TIGHT_MACRO_CROP",
      "ASYMMETRIC_POLAROID",
      "SPLIT_INSET_DUO",
    ],
  },
  ARCHIVE_NEWSPAPER: {
    id: "ARCHIVE_NEWSPAPER",
    label: "Investigative Broadsheet Press",
    deskBg: "radial-gradient(circle at 50% 30%, #2b241b 0%, #14100b 100%)",
    gridOverlay: "none",
    accentHex: "#b91c1c",
    secondaryHex: "#eab308",
    paperTint: "#f7f0dc",
    vignetteStrength: 0.48,
    captionStyle: "HIGHLIGHT_MARKER_WORD",
    cameraSequence: [
      "dutch_tilt_push",
      "crane_drop_in",
      "pendulum_orbit_3d",
      "whip_snap_left",
      "rack_focus_drift",
    ],
    layoutSequence: [
      "ASYMMETRIC_POLAROID",
      "DIAGONAL_PIN_CARD",
      "SPLIT_INSET_DUO",
      "HERO_FULL_BLEED",
      "TIGHT_MACRO_CROP",
    ],
  },
  VAULT_BLUEPRINT: {
    id: "VAULT_BLUEPRINT",
    label: "Heist Schematic Blueprint",
    deskBg: "radial-gradient(circle at 50% 45%, #0c2340 0%, #050d1a 100%)",
    gridOverlay:
      "linear-gradient(rgba(147,197,253,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(147,197,253,0.08) 1px, transparent 1px)",
    accentHex: "#f59e0b",
    secondaryHex: "#60a5fa",
    paperTint: "#eef4ff",
    vignetteStrength: 0.6,
    captionStyle: "BOLD_STAMP_POP",
    cameraSequence: [
      "pendulum_orbit_3d",
      "micro_punch_zoom",
      "whip_snap_left",
      "crane_drop_in",
      "dutch_tilt_push",
    ],
    layoutSequence: [
      "SPLIT_INSET_DUO",
      "TIGHT_MACRO_CROP",
      "ASYMMETRIC_POLAROID",
      "HERO_FULL_BLEED",
      "DIAGONAL_PIN_CARD",
    ],
  },
};


export const PHOTO_LAYOUT_SPECS: Record<
  PhotoLayoutId,
  { widthPct: number; rotateDeg: number; offsetX: number; offsetY: number; innerScale: number }
> = {
  HERO_FULL_BLEED: { widthPct: 90, rotateDeg: 0, offsetX: 0, offsetY: -20, innerScale: 1.06 },
  ASYMMETRIC_POLAROID: { widthPct: 68, rotateDeg: -3.5, offsetX: -55, offsetY: -35, innerScale: 1.0 },
  DIAGONAL_PIN_CARD: { widthPct: 76, rotateDeg: 4.2, offsetX: 40, offsetY: 15, innerScale: 1.04 },
  SPLIT_INSET_DUO: { widthPct: 58, rotateDeg: -1.8, offsetX: 85, offsetY: -45, innerScale: 1.08 },
  TIGHT_MACRO_CROP: { widthPct: 84, rotateDeg: 1.5, offsetX: -20, offsetY: 10, innerScale: 1.24 },
};


/**
 * Computes per-beat dynamic 3D camera transform so consecutive beats never share
 * the same angle, zoom curve, or tilt direction.
 */
export function computeDynamicCameraTransform(
  move: CameraMoveId,
  localFrame: number,
  fps: number,
  durationFrames: number
): string {
  const t = Math.max(0, Math.min(1, localFrame / Math.max(1, durationFrames)));
  const snap = spring({ frame: localFrame, fps, config: { damping: 14, stiffness: 180 } });


  switch (move) {
    case "whip_snap_left": {
      const tx = interpolate(snap, [0, 1], [160, 0]) - t * 24;
      const ry = interpolate(snap, [0, 1], [-12, 2.5]);
      return `perspective(1200px) translateX(${tx}px) rotateY(${ry}deg) scale(${1.04 + t * 0.05})`;
    }
    case "dutch_tilt_push": {
      const rz = interpolate(t, [0, 1], [-3.8, 2.2]);
      const sc = interpolate(t, [0, 1], [1.0, 1.13]);
      return `perspective(1200px) rotateZ(${rz}deg) rotateX(4deg) scale(${sc})`;
    }
    case "crane_drop_in": {
      const ty = interpolate(snap, [0, 1], [-140, 0]) + t * 28;
      const rx = interpolate(snap, [0, 1], [14, -2]);
      return `perspective(1200px) translateY(${ty}px) rotateX(${rx}deg) scale(${1.08 - t * 0.05})`;
    }
    case "rack_focus_drift": {
      const tx = interpolate(t, [0, 1], [-28, 28]);
      const ry = interpolate(t, [0, 1], [-4.5, 4.5]);
      return `perspective(1200px) translateX(${tx}px) rotateY(${ry}deg) scale(${1.05 + Math.sin(t * Math.PI) * 0.04})`;
    }
    case "pendulum_orbit_3d": {
      const ry = Math.sin(t * Math.PI * 1.2) * 7.5;
      const rx = Math.cos(t * Math.PI) * 3.5;
      return `perspective(1200px) rotateY(${ry}deg) rotateX(${rx}deg) scale(${1.03 + t * 0.07})`;
    }
    case "micro_punch_zoom":
    default: {
      const sc = interpolate(snap, [0, 1], [1.22, 1.04]) + t * 0.06;
      return `perspective(1200px) scale(${sc}) rotateZ(${interpolate(t, [0, 1], [1.2, -1.2])}deg)`;
    }
  }
}


/**
 * NEW VFX #1: Hand-drawn animated Red Pen Circle (Vox / Johnny Harris style)
 * Circles a key face, date, or map coordinate on screen.
 */
export const RedPenCircle: React.FC<{
  x: number;
  y: number;
  rx?: number;
  ry?: number;
  startSec: number;
  color?: string;
}> = ({ x, y, rx = 110, ry = 65, startSec, color = "#e03131" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const local = frame - Math.round(startSec * fps);
  const prog = interpolate(local, [0, 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  if (local < 0) return null;


  const perim = 2 * Math.PI * Math.sqrt((rx * rx + ry * ry) / 2);
  return (
    <svg
      style={{
        position: "absolute",
        left: x - rx - 16,
        top: y - ry - 16,
        width: (rx + 16) * 2,
        height: (ry + 16) * 2,
        pointerEvents: "none",
        overflow: "visible",
      }}
    >
      <ellipse
        cx={rx + 16}
        cy={ry + 16}
        rx={rx}
        ry={ry}
        fill="none"
        stroke={color}
        strokeWidth={6}
        strokeLinecap="round"
        strokeDasharray={perim}
        strokeDashoffset={perim * (1 - prog)}
        transform={`rotate(-5 ${rx + 16} ${ry + 16})`}
      />
    </svg>
  );
};


/**
 * NEW VFX #2: Tactical Satellite Target-Lock Reticle
 * Snaps onto a photo subject or map coordinate with rotating brackets + telemetry readout.
 */
export const TargetLockReticle: React.FC<{
  x: number;
  y: number;
  label: string;
  startSec: number;
  color?: string;
}> = ({ x, y, label, startSec, color = "#38bdf8" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const local = frame - Math.round(startSec * fps);
  const snap = spring({ frame: Math.max(0, local), fps, config: { damping: 13, stiffness: 200 } });
  if (local < 0) return null;


  const scale = interpolate(snap, [0, 1], [1.9, 1.0]);
  const rot = interpolate(snap, [0, 1], [45, 0]);
  return (
    <div
      style={{
        position: "absolute",
        left: x - 95,
        top: y - 95,
        width: 190,
        height: 190,
        transform: `scale(${scale}) rotate(${rot}deg)`,
        opacity: Math.min(1, snap * 1.4),
        pointerEvents: "none",
      }}
    >
      <svg width={190} height={190} viewBox="0 0 190 190">
        <circle cx={95} cy={95} r={76} fill="none" stroke={color} strokeWidth={2} strokeDasharray="10 8" opacity={0.85} />
        <path d="M20 55 L20 20 L55 20 M135 20 L170 20 L170 55 M170 135 L170 170 L135 170 M55 170 L20 170 L20 135" fill="none" stroke={color} strokeWidth={4} />
        <line x1={95} y1={5} x2={95} y2={35} stroke={color} strokeWidth={2} />
        <line x1={95} y1={155} x2={95} y2={185} stroke={color} strokeWidth={2} />
        <line x1={5} y1={95} x2={35} y2={95} stroke={color} strokeWidth={2} />
        <line x1={155} y1={95} x2={185} y2={95} stroke={color} strokeWidth={2} />
      </svg>
      <div
        style={{
          position: "absolute",
          bottom: -26,
          left: "50%",
          transform: "translateX(-50%)",
          background: "rgba(5,10,18,0.88)",
          border: `1px solid ${color}`,
          color,
          fontFamily: "monospace",
          fontSize: 15,
          fontWeight: 700,
          padding: "3px 10px",
          letterSpacing: 1.5,
          whiteSpace: "nowrap",
        }}
      >
        {label}
      </div>
    </div>
  );
};


/**
 * NEW VFX #3: Split-Screen Before/After Comparison Wipe
 * Sweeps a glowing vertical scanner bar across two archival images.
 */
export const SplitCompareReveal: React.FC<{
  leftSrc: string;
  rightSrc: string;
  startSec: number;
  width?: number;
  height?: number;
  accentColor?: string;
}> = ({ leftSrc, rightSrc, startSec, width = 880, height = 560, accentColor = "#ff3b30" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const local = frame - Math.round(startSec * fps);
  const wipe = interpolate(local, [0, 32], [12, 82], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  if (local < 0) return null;


  return (
    <div
      style={{
        position: "relative",
        width,
        height,
        overflow: "hidden",
        border: "6px solid #f4eedf",
        boxShadow: "0 20px 50px rgba(0,0,0,0.65)",
      }}
    >
      <img src={rightSrc} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
      <div style={{ position: "absolute", inset: 0, width: `${wipe}%`, overflow: "hidden" }}>
        <img src={leftSrc} style={{ width, height, objectFit: "cover" }} />
      </div>
      <div
        style={{
          position: "absolute",
          top: 0,
          bottom: 0,
          left: `${wipe}%`,
          width: 4,
          background: accentColor,
          boxShadow: `0 0 18px ${accentColor}`,
        }}
      />
    </div>
  );
};