// Declassified Dossier Studio v2 — God-Level Remotion Upgrade Add-Ons
// Append these components directly to 00-setup/engine/src/styles/dossier/kit.tsx
// (and optionally replace WorldCam / ParallaxCard / NewspaperClip with the v2 versions below).
import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useVideoConfig, Easing } from "remotion";
import { T } from "./tokens";
import { clamp, ease, easeInOut, K, kf, Pin, printBox, useProg, useSec } from "./kit";


// ---------- UPGRADE 1A: Tactile Highlighter Swipe (SVG Organic Marker Stroke) ----------
export const HighlighterSwipe: React.FC<{
  text: string;
  t0: number;
  dur?: number;
  color?: "yellow" | "crimson";
  fontSize?: number;
}> = ({ text, t0, dur = 0.55, color = "yellow", fontSize = 24 }) => {
  const p = useProg(t0, dur, Easing.out(Easing.cubic));
  const fill = color === "crimson" ? "rgba(184, 38, 43, 0.78)" : "rgba(255, 213, 79, 0.85)";
  const textColor = color === "crimson" ? "#f6eee0" : "#191510";
  return (
    <span style={{ position: "relative", display: "inline-block", padding: "3px 10px", fontFamily: T.font.mono, fontWeight: 700, fontSize, color: textColor, zIndex: 1 }}>
      <svg viewBox="0 0 200 32" preserveAspectRatio="none" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", zIndex: -1, overflow: "visible" }}>
        <path
          d="M2,18 Q60,11 120,16 T198,15"
          pathLength={1}
          strokeDasharray="1 1"
          strokeDashoffset={1 - p}
          stroke={fill}
          strokeWidth={26}
          strokeLinecap="butt"
          fill="none"
        />
      </svg>
      {text}
    </span>
  );
};


// ---------- UPGRADE 1B: Redaction Bar Peel-Back Reveal ----------
export const RedactionReveal: React.FC<{
  text: string;
  t0: number;
  dur?: number;
  size?: number;
  style?: React.CSSProperties;
}> = ({ text, t0, dur = 0.45, size = 28, style }) => {
  const p = useProg(t0, dur, Easing.inOut(Easing.cubic));
  return (
    <div style={{ position: "relative", display: "inline-block", fontFamily: T.font.mono, fontWeight: 700, fontSize: size, letterSpacing: "0.06em", color: T.color.ink, background: T.color.paper, padding: "4px 12px", overflow: "hidden", ...style }}>
      <span>{text}</span>
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: T.color.tape,
          transformOrigin: "right center",
          transform: `scaleX(${(1 - p).toFixed(4)})`,
        }}
      />
    </div>
  );
};


// ---------- UPGRADE 2A: True 3D Perspective Camera + Rack Focus ----------
export type K3D = K & { rx?: number; ry?: number; dof?: number };
export const WorldCam3D: React.FC<{
  keys: K3D[];
  children: React.ReactNode;
  maxBlur?: number;
  vZoom?: number;
  perspective?: number;
}> = ({ keys, children, maxBlur = 4, vZoom = 0.78, perspective = 1200 }) => {
  const { s, fps } = useSec();
  const { width, height } = useVideoConfig();
  const d = 1 / fps;
  const isVertical = height > width;
  const effKeys = React.useMemo(
    () => isVertical ? keys.map((k) => ({ ...k, x: k.vx ?? k.x, y: k.vy ?? k.y, z: k.vz ?? ((k.z ?? 1) * vZoom) })) : keys,
    [isVertical, keys, vZoom]
  );
  const k3 = (p: "rx" | "ry" | "dof") =>
    effKeys.length === 1 ? (effKeys[0][p] ?? 0) : interpolate(s, effKeys.map((k) => k.t), effKeys.map((k) => k[p] ?? 0), { ...clamp, easing: easeInOut });
  const x = kf(effKeys, s, "x"), y = kf(effKeys, s, "y"), z = kf(effKeys, s, "z", 1), r = kf(effKeys, s, "r");
  const rx = k3("rx"), ry = k3("ry"), rackDof = k3("dof");
  const vx = (x - kf(effKeys, s - d, "x")) * z, vy = (y - kf(effKeys, s - d, "y")) * z, vz = Math.abs(z - kf(effKeys, s - d, "z", 1)) * 1200;
  const blur = Math.min(maxBlur, Math.hypot(vx, vy, vz) / 30) + rackDof;
  const cx = width / 2, cy = isVertical ? height * 0.43 : height / 2;
  return (
    <AbsoluteFill style={{ overflow: "hidden", perspective: `${perspective}px` }}>
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          transformOrigin: "0 0",
          transformStyle: "preserve-3d",
          transform: `translate(${cx}px,${cy}px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) rotate(${r}deg) scale(${z}) translate(${-x}px, ${-y}px)`,
          filter: blur > 0.35 ? `blur(${blur.toFixed(2)}px)` : undefined,
        }}
      >
        {children}
      </div>
    </AbsoluteFill>
  );
};


// ---------- UPGRADE 2B: Circular Glass Magnifying Loupe ----------
export const MagnifyingLoupe: React.FC<{
  src: string;
  x: number;
  y: number;
  t0: number;
  radius?: number;
  zoom?: number;
}> = ({ src, x, y, t0, radius = 115, zoom = 1.65 }) => {
  const { f, fr, fps } = useSec();
  if (f < fr(t0)) return null;
  const p = spring({ frame: f - fr(t0), fps, config: { damping: 14, stiffness: 260, mass: 0.7 } });
  return (
    <div
      style={{
        position: "absolute",
        left: x - radius,
        top: y - radius,
        width: radius * 2,
        height: radius * 2,
        borderRadius: "50%",
        overflow: "hidden",
        border: `7px solid #2b231b`,
        boxShadow: "0 18px 40px rgba(0,0,0,0.72), inset 0 0 28px rgba(255,245,220,0.35)",
        transform: `scale(${p.toFixed(3)})`,
        pointerEvents: "none",
      }}
    >
      <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${zoom})`, filter: "contrast(1.12)" }} />
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 30% 28%, rgba(255,255,255,0.28) 0%, transparent 48%, rgba(0,0,0,0.25) 100%)" }} />
    </div>
  );
};


// ---------- UPGRADE 3A: Animated Big-Number Stat Callout Card (ColdFusion / Vox style) ----------
export const StatCalloutCard: React.FC<{
  value: number;
  prefix?: string;
  suffix?: string;
  label: string;
  t0: number;
  x: number;
  y: number;
  barPct?: number;
}> = ({ value, prefix = "", suffix = "", label, t0, x, y, barPct = 88 }) => {
  const { f, fr, fps } = useSec();
  const countProg = useProg(t0, 0.7, Easing.out(Easing.cubic));
  const barProg = useProg(t0 + 0.15, 0.6, Easing.out(Easing.quad));
  if (f < fr(t0)) return null;
  const p = spring({ frame: f - fr(t0), fps, config: { damping: 15, stiffness: 320, mass: 0.6 } });
  const count = Math.round(value * countProg);
  const barW = barPct * barProg;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%, -50%) scale(${(0.85 + 0.15 * p).toFixed(3)})`,
        opacity: Math.min(1, p * 2.2),
        background: "rgba(14, 12, 10, 0.94)",
        borderLeft: `8px solid ${T.color.red}`,
        padding: "18px 28px",
        minWidth: 320,
        boxShadow: "0 18px 42px rgba(0,0,0,0.75)",
      }}
    >
      <div style={{ fontFamily: T.font.mono, fontWeight: 700, fontSize: 56, color: "#ffd54f", lineHeight: 1.05 }}>
        {prefix}{count.toLocaleString()}{suffix}
      </div>
      <div style={{ fontFamily: T.font.mono, fontSize: 18, letterSpacing: "0.1em", color: T.color.tapeText, textTransform: "uppercase", marginTop: 6 }}>
        {label}
      </div>
      <div style={{ marginTop: 12, height: 7, width: "100%", background: "rgba(239,230,210,0.18)" }}>
        <div style={{ height: "100%", width: `${barW}%`, background: T.color.red }} />
      </div>
    </div>
  );
};


// ---------- UPGRADE 3B: Animated Timeline Scrubber Bar ----------
export const TimelineScrubber: React.FC<{
  years: string[];
  t0: number;
  dur?: number;
  x: number;
  y: number;
  w?: number;
}> = ({ years, t0, dur = 1.1, x, y, w = 680 }) => {
  const p = useProg(t0, dur, Easing.inOut(Easing.cubic));
  if (p <= 0 || years.length < 2) return null;
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y, width: w, background: "rgba(14,12,10,0.92)", padding: "18px 26px", boxShadow: "0 14px 36px rgba(0,0,0,0.7)" }}>
      <div style={{ position: "relative", height: 4, background: "rgba(239,230,210,0.25)", margin: "14px 0 22px" }}>
        <div style={{ position: "absolute", left: 0, top: 0, height: 4, width: `${p * 100}%`, background: T.color.red }} />
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", fontFamily: T.font.mono, fontWeight: 700, fontSize: 22, color: T.color.tapeText }}>
        {years.map((yr, i) => {
          const hit = p >= i / (years.length - 1) - 0.05;
          return (
            <span key={yr} style={{ color: hit ? "#ffd54f" : "rgba(239,230,210,0.45)" }}>
              {yr}
            </span>
          );
        })}
      </div>
    </div>
  );
};


// ---------- UPGRADE 4: True 2-Layer 2.5D AI Depth-Map ParallaxCard ----------
export const ParallaxCard25D: React.FC<{
  src: string;
  fgSrc?: string; // Optional transparent foreground PNG from depth_cutout.py
  aspect: number;
  w: number;
  keys: K[];
  t0: number;
  activeUntil?: number;
  from?: [number, number, number];
  children?: React.ReactNode;
}> = ({ src, fgSrc, aspect, w, keys, t0, activeUntil, from = [0, -80, 7], children }) => {
  const { f, s, fr, fps } = useSec();
  if (f < fr(t0)) return null;
  const p = spring({ frame: f - fr(t0), fps, config: T.motion.printIn });
  const { b, W, H } = printBox(w, aspect);
  const x = kf(keys, s, "x") + (1 - p) * from[0];
  const y = kf(keys, s, "y") + (1 - p) * from[1];
  const sc = kf(keys, s, "s", 1) * (1 + 0.22 * (1 - p));
  const r = kf(keys, s, "r") + (1 - p) * from[2];
  const age = Math.max(0, s - t0);
  const bgScale = 1.02 + Math.min(0.06, age * 0.01);
  const bgShiftX = Math.sin(age * 0.6) * -7;
  const fgScale = 1.05 + Math.min(0.11, age * 0.022);
  const fgShiftX = Math.sin(age * 0.6) * 16;
  const isBlurred = activeUntil !== undefined && s > activeUntil;
  const dof = isBlurred ? interpolate(s, [activeUntil, activeUntil + 0.4], [0, 3.0], clamp) : 0;


  return (
    <div
      style={{
        position: "absolute",
        left: x - W / 2,
        top: y - H / 2,
        width: W,
        height: H,
        transform: `rotate(${r}deg) scale(${sc})`,
        opacity: Math.min(1, p * 2.5),
        filter: dof > 0.1 ? `blur(${dof.toFixed(1)}px) brightness(${(1 - dof * 0.08).toFixed(2)})` : undefined,
        padding: b,
        paddingBottom: b * 1.3,
        boxSizing: "border-box",
        background: T.color.paperEdge,
        boxShadow: "0 24px 55px rgba(0,0,0,0.65), 0 3px 8px rgba(0,0,0,0.5)",
      }}
    >
      <div style={{ position: "relative", width: w, height: w / aspect, overflow: "hidden" }}>
        {/* Background Plane (slower drift + subtle depth blur when fgSrc is active) */}
        <Img
          src={staticFile(src)}
          style={{
            width: w,
            height: w / aspect,
            objectFit: "cover",
            display: "block",
            transform: `scale(${bgScale.toFixed(3)}) translateX(${bgShiftX.toFixed(1)}px)`,
            filter: fgSrc ? "contrast(1.06) blur(1.4px) brightness(0.92)" : "contrast(1.08)",
          }}
        />
        {/* Foreground Depth Cutout Plane (2.2x faster parallax + crisp drop shadow) */}
        {fgSrc ? (
          <Img
            src={staticFile(fgSrc)}
            style={{
              position: "absolute",
              inset: 0,
              width: w,
              height: w / aspect,
              objectFit: "cover",
              transform: `scale(${fgScale.toFixed(3)}) translateX(${fgShiftX.toFixed(1)}px)`,
              filter: "contrast(1.1) drop-shadow(0 14px 20px rgba(0,0,0,0.65))",
            }}
          />
        ) : null}
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 50% 42%, transparent 38%, rgba(12,10,8,0.52) 100%)", pointerEvents: "none" }} />
      </div>
      <Pin x={W / 2} y={b * 0.5} />
      {children}
    </div>
  );
};