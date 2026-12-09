// 1995: The Purulia Arms Drop — Night radar flight, crate drop, MiG-21 intercept & Mumbai escape
import React from "react";
import { AbsoluteFill, Audio, interpolate, staticFile } from "remotion";
import { T } from "../../styles/dossier/tokens";
import {
  BurnFlash, clamp, CountryFocus, DossierCaptionStrip, FilmLayer, Gate, K,
  MapBase, MapText, mapXY, NATION, PenPath, pinAt, PlaneIcon, printBox,
  PulseMarker, Roll, RouteLine, Stamp, StringLine, TypeLabel, useProg, useSec,
  WorldCam, WorldDesk, WPrint, wobblyEllipse,
} from "../../styles/dossier/kit";
import TL from "./timeline.json";
import WORDS from "./words.json";
import ASP from "./aspects.json";
import MAP from "../../../public/1995-purulia-arms-drop/map.json";

const SLUG = "1995-purulia-arms-drop";
const E = TL.ev;
const monoW = (n: number, size: number) => n * 0.68 * size;
const M = { x: 2500, y: 1450, s: 0.58 };
const mw = (lon: number, lat: number): [number, number] => {
  const [px, py] = mapXY(MAP, lon, lat);
  return [M.x + px * M.s, M.y + py * M.s];
};
const MUMBAI_W = mw(72.88, 19.08);
const PURULIA_W = mw(86.37, 23.33);

const NIGHT_DROP = { w: 860, a: ASP["05_night_drop.jpg"], keys: [{ t: 0, x: 960, y: 540, s: 1, r: -1.6 }] as K[] };
const CRATE = { w: 840, a: ASP["06_split_crate.jpg"], keys: [{ t: 15.8, x: 2460, y: 690, s: 1, r: 1.8 }] as K[] };
const AN26 = {
  w: 800, a: ASP["01_an26.jpg"],
  keys: [
    { t: 21.8, x: 4060, y: 720, s: 1, r: -1.8 },
    { t: 27.0, x: 4060, y: 720, s: 1, r: -1.8 },
    { t: 27.8, x: 3740, y: 640, s: 0.54, r: -6 },
  ] as K[],
};
const MIG21 = { w: 800, a: ASP["02_mig21.jpg"], keys: [{ t: 27.3, x: 4460, y: 800, s: 1, r: 2.0 }] as K[] };
const BASU = { w: 720, a: ASP["03_jyoti_basu.jpg"], keys: [{ t: 32.8, x: 1750, y: 2180, s: 1, r: -2.0 }] as K[] };
const RAO = { w: 540, a: ASP["04_narasimha_rao.jpg"], keys: [{ t: 43.0, x: 4520, y: 2160, s: 1, r: 2.4 }] as K[] };

const CAM: K[] = [
  { t: 0, x: 960, y: 540, z: 1.0, vx: 960, vy: 540, vz: 0.78 },
  { t: 6.4, x: 960, y: 530, z: 1.06, vx: 960, vy: 535, vz: 0.83 },
  { t: 7.0, x: 960, y: 1480, z: 1.0, vx: 960, vy: 1480, vz: 0.80 },
  { t: 10.2, x: 960, y: 1470, z: 1.05, vx: 960, vy: 1470, vz: 0.84 },
  { t: 10.8, x: 3680, y: 2120, z: 1.18, r: -1.5, vx: 3680, vy: 2120, vz: 0.94 },
  { t: 15.6, x: 3740, y: 2110, z: 1.26, r: 0, vx: 3740, vy: 2110, vz: 0.98 },
  { t: 16.2, x: 2460, y: 690, z: 1.02, vx: 2460, vy: 690, vz: 0.82 },
  { t: 21.4, x: 2460, y: 680, z: 1.08, vx: 2460, vy: 680, vz: 0.86 },
  { t: 22.1, x: 4060, y: 720, z: 1.0, vx: 4060, vy: 720, vz: 0.82 },
  { t: 27.1, x: 4060, y: 715, z: 1.05, vx: 4060, vy: 715, vz: 0.85 },
  { t: 27.8, x: 4460, y: 800, z: 1.02, vx: 4460, vy: 800, vz: 0.82 },
  { t: 32.5, x: 4460, y: 790, z: 1.07, vx: 4460, vy: 790, vz: 0.86 },
  { t: 33.3, x: 1750, y: 2180, z: 1.0, vx: 1750, vy: 2180, vz: 0.82 },
  { t: 42.6, x: 1750, y: 2170, z: 1.06, vx: 1750, vy: 2170, vz: 0.86 },
  { t: 43.3, x: 4520, y: 2160, z: 0.96, vx: 4520, vy: 2160, vz: 0.86 },
  { t: 53.79, x: 4520, y: 2145, z: 1.04, vx: 4520, vy: 2145, vz: 0.90 },
];

const HookDrop: React.FC = () => (
  <WPrint src={`${SLUG}/05_night_drop.jpg`} aspect={NIGHT_DROP.a} w={NIGHT_DROP.w} keys={NIGHT_DROP.keys} t0={0} from={[-100, 150, 7]}>
    <TypeLabel text={E.hook_role.text} t={E.hook_role.t} cps={E.hook_role.cps} size={26} style={{ left: -18, top: -44 }} />
    <TypeLabel text={E.hook_van.text} t={E.hook_van.t} cps={E.hook_van.cps} size={26} style={{ left: 500, top: -44, background: T.color.red, color: "#f6eee0" }} />
  </WPrint>
);

const Date1995: React.FC = () => {
  const { s } = useSec();
  const rule = useProg(E.date_yr.t, 0.45);
  const yOp = interpolate(s, [E.date_day.t - 0.1, E.date_day.t + 0.12], [0, 1], clamp);
  return (
    <>
      <TypeLabel text={E.date_day.text} t={E.date_day.t} cps={E.date_day.cps} size={32} bar={false} style={{ color: T.color.title, left: 960 - monoW(E.date_day.text.length, 32) / 2, top: 1320 }} />
      <div style={{ position: "absolute", left: 0, width: 1920, top: 1375, textAlign: "center", fontFamily: T.font.serif, fontWeight: 700, fontSize: 185, color: T.color.title, opacity: yOp, textShadow: "0 6px 30px rgba(0,0,0,0.65)" }}>
        <Roll from={E.date_yr.from} to={E.date_yr.to} t={E.date_yr.t} t2={E.date_yr.t2} /><span style={{ color: T.color.red }}>.</span>
      </div>
      <div style={{ position: "absolute", top: 1490, left: 960 - 260 - 240 * rule, width: 240 * rule, height: 2, background: "rgba(239,230,210,0.55)" }} />
      <div style={{ position: "absolute", top: 1490, left: 960 + 260, width: 240 * rule, height: 2, background: "rgba(239,230,210,0.55)" }} />
    </>
  );
};

const India1995Map: React.FC = () => {
  const shapes = MAP.shapes as Record<string, string>;
  const [kx, ky] = mapXY(MAP, 67.01, 24.86);  // Karachi
  const [px, py] = mapXY(MAP, 86.37, 23.33);  // Purulia
  const [mx, my] = mapXY(MAP, 72.88, 19.08);  // Mumbai
  const [tx, ty] = mapXY(MAP, 98.39, 7.88);   // Phuket
  return (
    <MapBase
      map={MAP} x={M.x} y={M.y} s={M.s} rot={0.5}
      land={(n) => (n === "India" ? "rgba(226,208,166,0.72)" : "rgba(214,196,150,0.48)")}
      svg={
        <>
          <CountryFocus d={shapes["India"] || ""} t={10.5} rgb={NATION.defender} id="ind95" />
          <MapText x={px + 60} y={py - 40} text="PURULIA" size={32} spacing={0.25} />
          <MapText x={mx - 80} y={my + 45} text="MUMBAI" size={32} spacing={0.25} />
          <PulseMarker x={px} y={py} t={10.8} r={16} />
          <PulseMarker x={mx} y={my} t={28.5} r={16} />
          <RouteLine d={`M${kx},${ky} L${px},${py} L${tx},${ty}`} t={11.0} dur={1.4} width={9} />
          <PlaneIcon a={[kx, ky]} b={[px, py]} t={11.2} t2={15.6} size={115} />
        </>
      }
    />
  );
};

const InterceptionBoard: React.FC = () => {
  const { s } = useSec();
  const hR = printBox(RAO.w, RAO.a).H;
  const pRao = pinAt(RAO.w, RAO.a, RAO.keys, s);
  return (
    <>
      <WPrint src={`${SLUG}/06_split_crate.jpg`} aspect={CRATE.a} w={CRATE.w} keys={CRATE.keys} t0={15.8} from={[-200, 140, 7]}>
        <svg width={1000} height={700} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
          <PenPath d={wobblyEllipse(430, 310, 250, 150, 7)} t={E.crate_circ.t} dur={E.crate_circ.dur} width={5} />
        </svg>
        <TypeLabel text={E.crate_lbl.text} t={E.crate_lbl.t} cps={E.crate_lbl.cps} size={26} style={{ left: -18, top: -44, background: T.color.red, color: "#f6eee0" }} />
      </WPrint>
      <WPrint src={`${SLUG}/01_an26.jpg`} aspect={AN26.a} w={AN26.w} keys={AN26.keys} t0={21.8} from={[260, -80, -8]} />
      <WPrint src={`${SLUG}/02_mig21.jpg`} aspect={MIG21.a} w={MIG21.w} keys={MIG21.keys} t0={27.3} from={[280, 140, 8]}>
        <TypeLabel text={E.mig_lbl.text} t={E.mig_lbl.t} cps={E.mig_lbl.cps} size={26} style={{ left: -18, top: -44, background: T.color.red, color: "#f6eee0" }} />
      </WPrint>
      <WPrint src={`${SLUG}/03_jyoti_basu.jpg`} aspect={BASU.a} w={BASU.w} keys={BASU.keys} t0={32.8} from={[-220, 140, 7]}>
        <TypeLabel text={E.bleach_lbl.text} t={E.bleach_lbl.t} cps={E.bleach_lbl.cps} size={25} style={{ left: -18, top: -42 }} />
        <TypeLabel text={E.davy_lbl.text} t={E.davy_lbl.t} cps={E.davy_lbl.cps} size={25} style={{ left: 360, top: -42, background: T.color.red, color: "#f6eee0" }} />
      </WPrint>
      <WPrint src={`${SLUG}/04_narasimha_rao.jpg`} aspect={RAO.a} w={RAO.w} keys={RAO.keys} t0={43.0} from={[240, 160, -8]}>
        <TypeLabel text="DENMARK // NO EXTRADITION" t={44.6} cps={22} size={24} style={{ left: 6, top: hR + 12 }} />
      </WPrint>
      <svg width={5600} height={3400} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        <StringLine a={pRao} b={MUMBAI_W} t={44.0} dur={0.45} sag={55} />
        <StringLine a={MUMBAI_W} b={PURULIA_W} t={44.4} dur={0.45} sag={45} />
      </svg>
      <Stamp text="ESCAPED TO DENMARK" t={E.stamp_ref.t} x={4520} y={2320} size={40} rot={-7} />
    </>
  );
};

export const PuruliaArmsDrop: React.FC = () => {
  const { s } = useSec();
  const end = interpolate(s, [TL.duration - 0.5, TL.duration], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ background: T.color.desk }}>
      <Gate shakes={[E.stamp_ref.t]}>
        <WorldCam keys={CAM} vZoom={0.78}>
          <WorldDesk w={5600} h={3400} deskSrc={`${SLUG}/desk.jpg`} />
          <HookDrop />
          <Date1995 />
          <India1995Map />
          <InterceptionBoard />
        </WorldCam>
      </Gate>
      <BurnFlash t={E.mig_lbl.t} dur={0.35} />
      <FilmLayer vignette={0.88} />
      <DossierCaptionStrip words={WORDS} />
      <AbsoluteFill style={{ background: "#000", opacity: end }} />
      <Audio src={staticFile(`${SLUG}/mix.wav`)} />
    </AbsoluteFill>
  );
};
