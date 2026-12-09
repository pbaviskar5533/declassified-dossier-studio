// 1962: Vasili Arkhipov & Submarine B-59 — One continuous dark-desk world, dual-aspect 16:9 + 9:16
import React from "react";
import { AbsoluteFill, Audio, interpolate, staticFile } from "remotion";
import { T } from "../../styles/dossier/tokens";
import {
  Arrow, BurstIcon, BurnFlash, clamp, CountryFocus, DossierCaptionStrip,
  FilmLayer, Gate, K, MapBase, MapText, mapXY, NATION, PenPath, pinAt,
  printBox, PulseMarker, Roll, ShipIcon, Stamp, StringLine, TypeLabel,
  useProg, useSec, WorldCam, WorldDesk, WPrint, wobblyEllipse,
} from "../../styles/dossier/kit";
import TL from "./timeline.json";
import WORDS from "./words.json";
import ASP from "./aspects.json";
import MAP from "../../../public/1962-arkhipov-b59/map.json";

const SLUG = "1962-arkhipov-b59";
const E = TL.ev;
const monoW = (n: number, size: number) => n * 0.68 * size;
const M = { x: 2550, y: 1450, s: 0.56 };
const mw = (lon: number, lat: number): [number, number] => {
  const [px, py] = mapXY(MAP, lon, lat);
  return [M.x + px * M.s, M.y + py * M.s];
};
const SARGASSO = mw(-68.0, 25.0);

// World layout (5600 x 3400 desk) — zero adjacent beats share layout or camera move
const SUB_CTRL = { w: 860, a: ASP["05_sub_control.jpg"], keys: [{ t: 0, x: 960, y: 540, s: 1, r: -1.8 }, { t: 5.5, x: 960, y: 540, s: 1, r: -1.8 }] as K[] };
const US_DEST = {
  w: 840, a: ASP["02_randolph_destroyer.jpg"],
  keys: [
    { t: 12.1, x: 3500, y: 690, s: 1, r: 2.1 },
    { t: 16.5, x: 3500, y: 690, s: 1, r: 2.1 },
    { t: 17.3, x: 3180, y: 600, s: 0.52, r: -6.5 },
  ] as K[],
};
const TORP_BAY = { w: 860, a: ASP["06_torpedo_bay.jpg"], keys: [{ t: 17.3, x: 4120, y: 760, s: 1, r: 1.5 }] as K[] };
const B59_SUB = { w: 720, a: ASP["01_b59_sub.jpg"], keys: [{ t: 28.0, x: 1850, y: 1920, s: 1, r: -2.4 }, { t: 54.0, x: 1850, y: 1920, s: 1, r: -2.4 }, { t: 55.2, x: 1620, y: 1880, s: 0.58, r: -5 }] as K[] };
const ARKHIPOV = { w: 460, a: ASP["03_arkhipov.jpg"], keys: [{ t: 44.5, x: 3440, y: 2150, s: 1, r: 3.0 }] as K[] };
const RECON = { w: 760, a: ASP["04_cuba_recon.jpg"], keys: [{ t: 57.0, x: 2560, y: 2420, s: 1, r: -1.4 }] as K[] };

const CAM: K[] = [
  { t: 0, x: 960, y: 540, z: 1.0, vx: 960, vy: 540, vz: 0.78 },
  { t: 5.5, x: 960, y: 530, z: 1.06, vx: 960, vy: 535, vz: 0.82 },
  { t: 6.2, x: 2400, y: 1200, z: 0.62, r: -1.8, vx: 2400, vy: 1200, vz: 0.56 },
  { t: 6.9, x: 3580, y: 2010, z: 1.38, r: 0, vx: 3580, vy: 2010, vz: 1.08 },
  { t: 11.7, x: 3630, y: 2000, z: 1.46, vx: 3630, vy: 2000, vz: 1.12 },
  { t: 12.4, x: 3500, y: 700, z: 1.0, r: 1.2, vx: 3500, vy: 700, vz: 0.80 },
  { t: 16.6, x: 3500, y: 690, z: 1.05, r: 0, vx: 3500, vy: 690, vz: 0.84 },
  { t: 17.6, x: 4080, y: 760, z: 0.98, vx: 4120, vy: 760, vz: 0.79 },
  { t: 23.2, x: 4100, y: 750, z: 1.05, vx: 4120, vy: 755, vz: 0.84 },
  { t: 24.0, x: 1080, y: 1580, z: 1.0, vx: 1080, vy: 1580, vz: 0.80 },
  { t: 28.0, x: 1080, y: 1570, z: 1.06, vx: 1080, vy: 1575, vz: 0.84 },
  { t: 28.8, x: 1850, y: 1920, z: 1.0, r: -1, vx: 1850, vy: 1920, vz: 0.82 },
  { t: 37.8, x: 1860, y: 1900, z: 1.06, r: 0, vx: 1860, vy: 1900, vz: 0.86 },
  { t: 38.6, x: 2650, y: 2050, z: 0.72, vx: 2450, vy: 2050, vz: 0.65 },
  { t: 44.5, x: 3440, y: 2140, z: 1.02, vx: 3440, vy: 2140, vz: 0.86 },
  { t: 56.2, x: 3440, y: 2130, z: 1.08, vx: 3440, vy: 2130, vz: 0.90 },
  { t: 57.3, x: 2560, y: 2420, z: 1.02, vx: 2560, vy: 2420, vz: 0.82 },
  { t: 65.86, x: 2560, y: 2405, z: 1.08, vx: 2560, vy: 2405, vz: 0.86 },
];

const HookBoard: React.FC = () => {
  const { b } = printBox(SUB_CTRL.w, SUB_CTRL.a);
  const k = SUB_CTRL.w / 785;
  return (
    <WPrint src={`${SLUG}/05_sub_control.jpg`} aspect={SUB_CTRL.a} w={SUB_CTRL.w} keys={SUB_CTRL.keys} t0={0} from={[-80, 140, 6]}>
      <svg width={1100} height={800} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        <PenPath d={wobblyEllipse(b + 380 * k, b + 230 * k, 320, 145, 3)} t={E.hook_circ.t} dur={E.hook_circ.dur} width={5} />
      </svg>
      <TypeLabel text={E.hook_role.text} t={E.hook_role.t} cps={E.hook_role.cps} size={26} style={{ left: -18, top: -44 }} />
      <TypeLabel text={E.hook_vote.text} t={E.hook_vote.t} cps={E.hook_vote.cps} size={26} style={{ left: 530, top: -48, background: T.color.red, color: "#f6eee0" }} />
      <TypeLabel text={E.hook_veto.text} t={E.hook_veto.t} cps={E.hook_veto.cps} size={26} style={{ left: -18, top: 4 }} />
    </WPrint>
  );
};

const CaribbeanMap: React.FC = () => {
  const shapes = MAP.shapes as Record<string, string>;
  const pad = 70;
  const [hx, hy] = mapXY(MAP, -82.36, 23.11); // Havana
  const [sx, sy] = mapXY(MAP, -68.0, 25.0);   // Sargasso patrol
  const [fx, fy] = mapXY(MAP, -80.19, 25.76); // Miami/US blockade
  return (
    <MapBase
      map={MAP} x={M.x} y={M.y} s={M.s} rot={-0.7}
      land={(n) => (n === "Cuba" ? "rgba(226,205,160,0.72)" : "rgba(214,196,150,0.48)")}
      svg={
        <>
          <CountryFocus d={shapes["Cuba"] || ""} t={E.map_show.t} rgb={NATION.aggressor} id="cuba" />
          <CountryFocus d={shapes["United States"] || ""} t={E.map_show.t + 0.5} rgb={NATION.defender} id="usa" />
          <MapText x={hx} y={hy + 50} text="CUBA" size={38} spacing={0.3} />
          <MapText x={sx + 40} y={sy - 140} text="ATLANTIC QUARANTINE" size={34} spacing={0.35} />
          <PulseMarker x={sx} y={sy} t={E.map_show.t + 0.4} r={16} />
          <ShipIcon x={sx - 120} y={sy + 20} t={E.map_cuba.t} size={130} />
          <Arrow a={[fx + 60, fy]} c={[(fx + sx) / 2, sy - 140]} b={[sx - 40, sy]} t={E.map_cuba.t + 0.3} dur={0.7} width={12} />
          <BurstIcon x={sx - 30} y={sy - 20} t={E.depth_burst.t} size={120} />
        </>
      }
    >
      <TypeLabel text={E.map_cuba.text} t={E.map_cuba.t} cps={E.map_cuba.cps} size={34} style={{ left: sx - 210, top: sy + 70 }} />
      <div style={{ position: "absolute", left: -pad, top: -pad, pointerEvents: "none" }} />
    </MapBase>
  );
};

const TorpedoHeat: React.FC = () => {
  const { s } = useSec();
  const op = interpolate(s, [E.temp_roll.t - 0.2, E.temp_roll.t + 0.1], [0, 1], clamp);
  return (
    <>
      <WPrint src={`${SLUG}/02_randolph_destroyer.jpg`} aspect={US_DEST.a} w={US_DEST.w} keys={US_DEST.keys} t0={12.1} from={[360, -120, 8]}>
        <TypeLabel text={E.us_ship.text} t={E.us_ship.t} cps={E.us_ship.cps} size={26} style={{ left: -20, top: -42 }} />
      </WPrint>
      <WPrint src={`${SLUG}/06_torpedo_bay.jpg`} aspect={TORP_BAY.a} w={TORP_BAY.w} keys={TORP_BAY.keys} t0={17.3} from={[420, 60, -9]}>
        <TypeLabel text={E.radio_dead.text} t={E.radio_dead.t} cps={E.radio_dead.cps} size={26} style={{ left: -20, top: -44, background: T.color.red, color: "#f6eee0" }} />
        <div style={{ position: "absolute", left: 560, top: 430, opacity: op, background: T.color.tape, padding: "10px 22px", boxShadow: "0 10px 25px rgba(0,0,0,0.7)", borderLeft: `6px solid ${T.color.red}` }}>
          <div style={{ fontFamily: T.font.mono, fontSize: 18, color: T.color.tapeText, letterSpacing: "0.1em" }}>CABIN TEMP</div>
          <div style={{ fontFamily: T.font.serif, fontWeight: 700, fontSize: 64, color: "#ff8a80" }}>
            <Roll from={E.temp_roll.from} to={E.temp_roll.to} t={E.temp_roll.t} t2={E.temp_roll.t2} />°C
          </div>
        </div>
      </WPrint>
    </>
  );
};

const DateCard1962: React.FC = () => {
  const { s } = useSec();
  const rule = useProg(E.date_yr.t, 0.45);
  const yOp = interpolate(s, [E.date_day.t - 0.1, E.date_day.t + 0.12], [0, 1], clamp);
  return (
    <>
      <TypeLabel text={E.date_day.text} t={E.date_day.t} cps={E.date_day.cps} size={32} bar={false} style={{ color: T.color.title, left: 1080 - monoW(E.date_day.text.length, 32) / 2, top: 1410 }} />
      <div style={{ position: "absolute", left: 120, width: 1920, top: 1465, textAlign: "center", fontFamily: T.font.serif, fontWeight: 700, fontSize: 185, color: T.color.title, opacity: yOp, textShadow: "0 6px 30px rgba(0,0,0,0.65)" }}>
        <Roll from={E.date_yr.from} to={E.date_yr.to} t={E.date_yr.t} t2={E.date_yr.t2} /><span style={{ color: T.color.red }}>.</span>
      </div>
      <div style={{ position: "absolute", top: 1580, left: 1080 - 260 - 240 * rule, width: 240 * rule, height: 2, background: "rgba(239,230,210,0.55)" }} />
      <div style={{ position: "absolute", top: 1580, left: 1080 + 260, width: 240 * rule, height: 2, background: "rgba(239,230,210,0.55)" }} />
    </>
  );
};

const ClimaxBoard: React.FC = () => {
  const { s } = useSec();
  const pSub = pinAt(B59_SUB.w, B59_SUB.a, B59_SUB.keys, s);
  const pArk = pinAt(ARKHIPOV.w, ARKHIPOV.a, ARKHIPOV.keys, s);
  const hA = printBox(ARKHIPOV.w, ARKHIPOV.a).H;
  return (
    <>
      <WPrint src={`${SLUG}/01_b59_sub.jpg`} aspect={B59_SUB.a} w={B59_SUB.w} keys={B59_SUB.keys} t0={28.0} from={[-260, 140, 8]}>
        <TypeLabel text={E.torp_label.text} t={E.torp_label.t} cps={E.torp_label.cps} size={24} style={{ left: -16, top: -40, background: T.color.red, color: "#f6eee0" }} />
        <TypeLabel text={E.vote1.text} t={E.vote1.t} cps={E.vote1.cps} size={24} style={{ left: -16, top: 8 }} />
        <TypeLabel text={E.vote2.text} t={E.vote2.t} cps={E.vote2.cps} size={24} style={{ left: -16, top: 52 }} />
      </WPrint>
      <WPrint src={`${SLUG}/03_arkhipov.jpg`} aspect={ARKHIPOV.a} w={ARKHIPOV.w} keys={ARKHIPOV.keys} t0={44.5} from={[280, -80, 10]}>
        <TypeLabel text={E.ark_label.text} t={E.ark_label.t} cps={E.ark_label.cps} size={26} style={{ left: 6, top: hA + 12 }} />
      </WPrint>
      <svg width={5600} height={3400} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        <StringLine a={pArk} b={pSub} t={E.ark_str.t} dur={E.ark_str.dur} sag={65} />
        <StringLine a={pArk} b={SARGASSO} t={E.ark_str.t + 0.15} dur={E.ark_str.dur} sag={50} />
      </svg>
      <Stamp text="LAUNCH BLOCKED" t={E.stamp_veto.t} x={3440} y={2320} size={46} rot={-7} />
      <WPrint src={`${SLUG}/04_cuba_recon.jpg`} aspect={RECON.a} w={RECON.w} keys={RECON.keys} t0={57.0} from={[-220, 260, -8]}>
        <TypeLabel text={E.end_note.text} t={E.end_note.t} cps={E.end_note.cps} size={25} style={{ left: -16, top: -42 }} />
      </WPrint>
    </>
  );
};

export const ArkhipovB59: React.FC = () => {
  const { s } = useSec();
  const end = interpolate(s, [TL.duration - 0.5, TL.duration], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ background: T.color.desk }}>
      <Gate shakes={[E.depth_burst.t, E.stamp_veto.t]}>
        <WorldCam keys={CAM} vZoom={0.78}>
          <WorldDesk w={5600} h={3400} deskSrc={`${SLUG}/desk.jpg`} />
          <HookBoard />
          <CaribbeanMap />
          <TorpedoHeat />
          <DateCard1962 />
          <ClimaxBoard />
        </WorldCam>
      </Gate>
      <BurnFlash t={E.depth_burst.t} dur={0.4} />
      <BurnFlash t={E.stamp_veto.t} dur={0.35} />
      <FilmLayer vignette={0.88} />
      <DossierCaptionStrip words={WORDS} />
      <AbsoluteFill style={{ background: "#000", opacity: end }} />
      <Audio src={staticFile(`${SLUG}/mix.wav`)} />
    </AbsoluteFill>
  );
};
