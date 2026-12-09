// 1943: Operation Mincemeat — London -> Spain -> Sicily deception dossier
import React from "react";
import { AbsoluteFill, Audio, interpolate, staticFile } from "remotion";
import { T } from "../../styles/dossier/tokens";
import {
  Arrow, BurnFlash, clamp, CountryFocus, DossierCaptionStrip, FilmLayer, Gate, K,
  MapBase, MapText, mapXY, NATION, PenPath, pinAt, printBox, PulseMarker,
  Roll, RouteLine, ShipIcon, Stamp, StringLine, TypeLabel, useProg, useSec,
  WorldCam, WorldDesk, WPrint, wobblyEllipse,
} from "../../styles/dossier/kit";
import TL from "./timeline.json";
import WORDS from "./words.json";
import ASP from "./aspects.json";
import MAP from "../../../public/1943-operation-mincemeat/map.json";

const SLUG = "1943-operation-mincemeat";
const E = TL.ev;
const monoW = (n: number, size: number) => n * 0.68 * size;
const M = { x: 2500, y: 1420, s: 0.56 };
const mw = (lon: number, lat: number): [number, number] => {
  const [px, py] = mapXY(MAP, lon, lat);
  return [M.x + px * M.s, M.y + py * M.s];
};
const HUELVA_W = mw(-6.95, 37.25);
const BERLIN_W = mw(13.40, 52.52);

const ID_CARD = { w: 800, a: ASP["01_william_martin_id.jpg"], keys: [{ t: 0, x: 960, y: 540, s: 1, r: -1.8 }] as K[] };
const LETTERS = {
  w: 840, a: ASP["06_fake_letters.jpg"],
  keys: [
    { t: 14.5, x: 2450, y: 700, s: 1, r: 1.6 },
    { t: 23.0, x: 2450, y: 700, s: 1, r: 1.6 },
    { t: 23.8, x: 2140, y: 620, s: 0.54, r: -6 },
  ] as K[],
};
const BRIEFCASE = { w: 840, a: ASP["05_briefcase_surf.jpg"], keys: [{ t: 23.5, x: 4050, y: 740, s: 1, r: -1.5 }] as K[] };
const SERAPH = { w: 640, a: ASP["02_hms_seraph.jpg"], keys: [{ t: 30.2, x: 1480, y: 2050, s: 1, r: 2.2 }] as K[] };
const SICILY = { w: 460, a: ASP["04_sicily_1943.jpg"], keys: [{ t: 39.2, x: 4460, y: 2150, s: 1, r: -2.0 }] as K[] };
const GRAVE = { w: 480, a: ASP["03_huelva_grave.jpg"], keys: [{ t: 45.2, x: 1960, y: 2420, s: 1, r: 2.4 }] as K[] };

const CAM: K[] = [
  { t: 0, x: 960, y: 540, z: 1.0, vx: 960, vy: 540, vz: 0.78 },
  { t: 5.8, x: 960, y: 530, z: 1.06, vx: 960, vy: 535, vz: 0.83 },
  { t: 6.4, x: 3560, y: 2180, z: 1.25, r: -1.5, vx: 3560, vy: 2180, vz: 0.96 },
  { t: 14.2, x: 3620, y: 2160, z: 1.32, r: 0, vx: 3620, vy: 2160, vz: 1.02 },
  { t: 14.8, x: 2450, y: 700, z: 1.02, vx: 2450, vy: 700, vz: 0.82 },
  { t: 23.0, x: 2450, y: 690, z: 1.07, vx: 2450, vy: 690, vz: 0.86 },
  { t: 23.8, x: 4050, y: 740, z: 1.02, vx: 4050, vy: 740, vz: 0.82 },
  { t: 29.8, x: 4050, y: 730, z: 1.07, vx: 4050, vy: 730, vz: 0.86 },
  { t: 30.6, x: 2740, y: 2180, z: 1.15, r: 1, vx: 2740, vy: 2180, vz: 0.92 },
  { t: 36.2, x: 2820, y: 2140, z: 1.24, r: 0, vx: 2820, vy: 2140, vz: 0.98 },
  { t: 37.0, x: 3420, y: 1780, z: 0.82, vx: 3420, vy: 1780, vz: 0.72 },
  { t: 39.8, x: 4460, y: 2150, z: 1.02, vx: 4460, vy: 2150, vz: 0.88 },
  { t: 44.8, x: 4460, y: 2135, z: 1.07, vx: 4460, vy: 2135, vz: 0.92 },
  { t: 45.6, x: 1960, y: 2420, z: 1.0, vx: 1960, vy: 2420, vz: 0.86 },
  { t: 53.44, x: 1960, y: 2405, z: 1.06, vx: 1960, vy: 2405, vz: 0.90 },
];

const HookID: React.FC = () => (
  <WPrint src={`${SLUG}/01_william_martin_id.jpg`} aspect={ID_CARD.a} w={ID_CARD.w} keys={ID_CARD.keys} t0={0} from={[-100, 150, 7]}>
    <TypeLabel text={E.hook_role.text} t={E.hook_role.t} cps={E.hook_role.cps} size={26} style={{ left: -18, top: -44 }} />
    <TypeLabel text={E.hook_fian.text} t={E.hook_fian.t} cps={E.hook_fian.cps} size={26} style={{ left: 450, top: -44, background: T.color.red, color: "#f6eee0" }} />
  </WPrint>
);

const MedMap: React.FC = () => {
  const { s } = useSec();
  const shapes = MAP.shapes as Record<string, string>;
  const [hx, hy] = mapXY(MAP, -6.95, 37.25);  // Huelva
  const [sx, sy] = mapXY(MAP, 14.01, 37.60);  // Sicily
  const [gx, gy] = mapXY(MAP, 22.0, 38.5);    // Greece edge
  const [bx, by] = mapXY(MAP, 13.40, 52.52);  // Berlin
  const [lx, ly] = mapXY(MAP, -0.13, 51.51);  // London
  const yrOp = interpolate(s, [E.date_yr.t - 0.1, E.date_yr.t + 0.12], [0, 1], clamp);
  return (
    <MapBase
      map={MAP} x={M.x} y={M.y} s={M.s} rot={-0.5}
      land={(n) => (n === "Italy" || n === "Germany" ? "rgba(226,204,160,0.72)" : "rgba(214,196,150,0.48)")}
      svg={
        <>
          <CountryFocus d={shapes["Italy"] || ""} t={E.sic_lbl.t - 0.4} rgb={NATION.aggressor} id="ita43" />
          <CountryFocus d={shapes["Germany"] || ""} t={37.5} rgb={NATION.aggressor} id="ger43" />
          <CountryFocus d={shapes["United Kingdom"] || ""} t={13.0} rgb={NATION.ally} id="uk43" />
          <MapText x={sx} y={sy + 60} text="SICILY" size={32} spacing={0.25} />
          <MapText x={hx} y={hy + 60} text="HUELVA" size={30} spacing={0.2} />
          <MapText x={bx} y={by - 40} text="BERLIN" size={32} spacing={0.25} />
          <PulseMarker x={sx} y={sy} t={E.sic_lbl.t} r={16} />
          <PulseMarker x={hx} y={hy} t={E.spain_lbl.t} r={16} />
          <ShipIcon x={hx - 90} y={hy + 30} t={31.2} size={120} />
          <RouteLine d={`M${lx},${ly} Q${hx - 350},${(ly + hy) / 2} ${hx},${hy}`} t={30.5} dur={1.1} width={10} />
          <Arrow a={[hx, hy]} c={[(hx + bx) / 2 - 80, (hy + by) / 2 - 140]} b={[bx, by]} t={37.2} dur={0.9} width={12} />
          <Arrow a={[sx, sy]} c={[(sx + gx) / 2, sy - 90]} b={[gx, gy]} t={40.6} dur={0.8} width={11} />
        </>
      }
    >
      <div style={{ position: "absolute", left: sx - 160, top: sy - 230, opacity: yrOp, fontFamily: T.font.serif, fontWeight: 700, fontSize: 130, color: T.color.ink, textShadow: "0 4px 12px rgba(255,255,255,0.4)" }}>
        <Roll from={E.date_yr.from} to={E.date_yr.to} t={E.date_yr.t} t2={E.date_yr.t2} />
      </div>
      <TypeLabel text={E.sic_lbl.text} t={E.sic_lbl.t} cps={E.sic_lbl.cps} size={32} style={{ left: sx - 120, top: sy + 90 }} />
      <TypeLabel text={E.spain_lbl.text} t={E.spain_lbl.t} cps={E.spain_lbl.cps} size={32} style={{ left: hx - 120, top: hy - 110, background: T.color.red, color: "#f6eee0" }} />
    </MapBase>
  );
};

const MincemeatPrints: React.FC = () => {
  const { s } = useSec();
  const hS = printBox(SICILY.w, SICILY.a).H;
  const hG = printBox(GRAVE.w, GRAVE.a).H;
  const pSic = pinAt(SICILY.w, SICILY.a, SICILY.keys, s);
  return (
    <>
      <WPrint src={`${SLUG}/06_fake_letters.jpg`} aspect={LETTERS.a} w={LETTERS.w} keys={LETTERS.keys} t0={14.5} from={[260, -100, -7]}>
        <TypeLabel text={E.op_lbl.text} t={E.op_lbl.t} cps={E.op_lbl.cps} size={26} style={{ left: -18, top: -44, background: T.color.red, color: "#f6eee0" }} />
      </WPrint>
      <WPrint src={`${SLUG}/05_briefcase_surf.jpg`} aspect={BRIEFCASE.a} w={BRIEFCASE.w} keys={BRIEFCASE.keys} t0={23.5} from={[280, 120, 8]}>
        <TypeLabel text={E.brief_lbl.text} t={E.brief_lbl.t} cps={E.brief_lbl.cps} size={25} style={{ left: -18, top: -42 }} />
        <TypeLabel text={E.greece_lbl.text} t={E.greece_lbl.t} cps={E.greece_lbl.cps} size={25} style={{ left: 480, top: -42, background: T.color.red, color: "#f6eee0" }} />
        <svg width={900} height={600} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
          <PenPath d="M480,8 L770,8" t={E.greece_lbl.t + 0.5} dur={0.35} width={6} />
        </svg>
      </WPrint>
      <WPrint src={`${SLUG}/02_hms_seraph.jpg`} aspect={SERAPH.a} w={SERAPH.w} keys={SERAPH.keys} t0={30.2} from={[-220, 140, 8]}>
        <TypeLabel text="HMS SERAPH" t={31.4} cps={20} size={24} style={{ left: -14, top: -38 }} />
      </WPrint>
      <WPrint src={`${SLUG}/04_sicily_1943.jpg`} aspect={SICILY.a} w={SICILY.w} keys={SICILY.keys} t0={39.2} from={[240, 140, -7]}>
        <TypeLabel text="OPERATION HUSKY" t={42.4} cps={22} size={24} style={{ left: 6, top: hS + 12 }} />
      </WPrint>
      <svg width={5600} height={3400} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        <StringLine a={HUELVA_W} b={BERLIN_W} t={38.8} dur={0.45} sag={60} />
        <StringLine a={pSic} b={BERLIN_W} t={40.0} dur={0.45} sag={55} />
      </svg>
      <Stamp text="FOOLED HITLER" t={E.stamp_fool.t} x={4460} y={2320} size={48} rot={-8} />
      <WPrint src={`${SLUG}/03_huelva_grave.jpg`} aspect={GRAVE.a} w={GRAVE.w} keys={GRAVE.keys} t0={45.2} from={[-200, 180, 7]}>
        <TypeLabel text={E.grave_lbl.text} t={E.grave_lbl.t} cps={E.grave_lbl.cps} size={25} style={{ left: 6, top: hG + 12 }} />
      </WPrint>
    </>
  );
};

export const OperationMincemeat: React.FC = () => {
  const { s } = useSec();
  const end = interpolate(s, [TL.duration - 0.5, TL.duration], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ background: T.color.desk }}>
      <Gate shakes={[E.stamp_fool.t]}>
        <WorldCam keys={CAM} vZoom={0.78}>
          <WorldDesk w={5600} h={3400} deskSrc={`${SLUG}/desk.jpg`} />
          <HookID />
          <MedMap />
          <MincemeatPrints />
        </WorldCam>
      </Gate>
      <BurnFlash t={E.stamp_fool.t} dur={0.35} />
      <FilmLayer vignette={0.88} />
      <DossierCaptionStrip words={WORDS} />
      <AbsoluteFill style={{ background: "#000", opacity: end }} />
      <Audio src={staticFile(`${SLUG}/mix.wav`)} />
    </AbsoluteFill>
  );
};
