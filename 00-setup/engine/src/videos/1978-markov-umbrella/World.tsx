// 1978: Georgi Markov & The Poisoned Umbrella — London <-> Sofia Cold War forensic dossier
import React from "react";
import { AbsoluteFill, Audio, interpolate, staticFile } from "remotion";
import { T } from "../../styles/dossier/tokens";
import {
  Arrow, BurnFlash, clamp, CountryFocus, DossierCaptionStrip, FilmLayer, Gate, K,
  MapBase, MapText, mapXY, NATION, PenPath, pinAt, printBox, PulseMarker,
  Roll, Stamp, StringLine, TypeLabel, useProg, useSec, WorldCam, WorldDesk,
  WPrint, wobblyEllipse,
} from "../../styles/dossier/kit";
import TL from "./timeline.json";
import WORDS from "./words.json";
import ASP from "./aspects.json";
import MAP from "../../../public/1978-markov-umbrella/map.json";

const SLUG = "1978-markov-umbrella";
const E = TL.ev;
const monoW = (n: number, size: number) => n * 0.68 * size;
const M = { x: 2550, y: 1450, s: 0.56 };
const mw = (lon: number, lat: number): [number, number] => {
  const [px, py] = mapXY(MAP, lon, lat);
  return [M.x + px * M.s, M.y + py * M.s];
};
const LONDON_W = mw(-0.12, 51.51);
const SOFIA_W = mw(23.32, 42.70);

const BUSSTOP = { w: 860, a: ASP["05_rainy_busstop.jpg"], keys: [{ t: 0, x: 960, y: 540, s: 1, r: -1.5 }] as K[] };
const WATERLOO = {
  w: 840, a: ASP["01_waterloo_bridge.jpg"],
  keys: [
    { t: 11.2, x: 2450, y: 690, s: 1, r: 1.8 },
    { t: 13.4, x: 2450, y: 690, s: 1, r: 1.8 },
    { t: 14.2, x: 2150, y: 610, s: 0.52, r: -6 },
  ] as K[],
};
const BUSH = { w: 760, a: ASP["02_bush_house.jpg"], keys: [{ t: 13.6, x: 2880, y: 740, s: 1, r: 1.4 }] as K[] };
const UMBRELLA = {
  w: 660, a: ASP["04_bulgarian_umbrella.jpg"],
  keys: [
    { t: 23.6, x: 4220, y: 760, s: 1, r: -2.0 },
    { t: 30.2, x: 4220, y: 760, s: 1, r: -2.0 },
    { t: 31.0, x: 3920, y: 690, s: 0.58, r: -5 },
  ] as K[],
};
const MARKOV = { w: 450, a: ASP["03_georgi_markov.jpg"], keys: [{ t: 29.8, x: 4580, y: 820, s: 1, r: 2.5 }] as K[] };
const PELLET = { w: 840, a: ASP["06_pellet_macro.jpg"], keys: [{ t: 36.8, x: 1850, y: 2160, s: 1, r: -1.2 }] as K[] };

const CAM: K[] = [
  { t: 0, x: 960, y: 540, z: 1.0, vx: 960, vy: 540, vz: 0.78 },
  { t: 6.4, x: 960, y: 530, z: 1.06, vx: 960, vy: 535, vz: 0.83 },
  { t: 7.0, x: 960, y: 1480, z: 1.0, vx: 960, vy: 1480, vz: 0.80 },
  { t: 10.8, x: 960, y: 1470, z: 1.05, vx: 960, vy: 1470, vz: 0.84 },
  { t: 11.4, x: 2450, y: 690, z: 1.0, vx: 2450, vy: 690, vz: 0.80 },
  { t: 13.5, x: 2450, y: 690, z: 1.04, vx: 2450, vy: 690, vz: 0.82 },
  { t: 14.2, x: 2880, y: 740, z: 1.02, vx: 2880, vy: 740, vz: 0.82 },
  { t: 17.8, x: 2880, y: 735, z: 1.06, vx: 2880, vy: 735, vz: 0.85 },
  { t: 18.5, x: 3560, y: 2020, z: 1.15, r: -1.5, vx: 3560, vy: 2020, vz: 0.92 },
  { t: 23.2, x: 3480, y: 1980, z: 1.25, r: 0, vx: 3480, vy: 1980, vz: 0.96 },
  { t: 23.9, x: 4220, y: 760, z: 1.04, vx: 4220, vy: 760, vz: 0.85 },
  { t: 30.2, x: 4220, y: 750, z: 1.08, vx: 4220, vy: 750, vz: 0.88 },
  { t: 31.1, x: 4580, y: 820, z: 1.02, vx: 4580, vy: 820, vz: 0.88 },
  { t: 36.2, x: 4580, y: 810, z: 1.08, vx: 4580, vy: 810, vz: 0.92 },
  { t: 37.1, x: 1850, y: 2160, z: 1.02, vx: 1850, vy: 2160, vz: 0.82 },
  { t: 44.5, x: 1850, y: 2145, z: 1.08, vx: 1850, vy: 2145, vz: 0.86 },
  { t: 45.4, x: 3460, y: 2020, z: 1.0, vx: 3460, vy: 2020, vz: 0.82 },
  { t: 54.79, x: 3460, y: 2005, z: 1.06, vx: 3460, vy: 2005, vz: 0.86 },
];

const HookBus: React.FC = () => (
  <WPrint src={`${SLUG}/05_rainy_busstop.jpg`} aspect={BUSSTOP.a} w={BUSSTOP.w} keys={BUSSTOP.keys} t0={0} from={[-100, 150, 7]}>
    <TypeLabel text={E.hook_role.text} t={E.hook_role.t} cps={E.hook_role.cps} size={26} style={{ left: -18, top: -44 }} />
    <TypeLabel text={E.hook_pel.text} t={E.hook_pel.t} cps={E.hook_pel.cps} size={26} style={{ left: 480, top: -44, background: T.color.red, color: "#f6eee0" }} />
  </WPrint>
);

const Date1978: React.FC = () => {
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

const EuropeMap: React.FC = () => {
  const shapes = MAP.shapes as Record<string, string>;
  const [lx, ly] = mapXY(MAP, -0.12, 51.51);
  const [sx, sy] = mapXY(MAP, 23.32, 42.70);
  return (
    <MapBase
      map={MAP} x={M.x} y={M.y} s={M.s} rot={-0.6}
      land={(n) => (n === "United Kingdom" ? "rgba(226,208,166,0.72)" : "rgba(214,196,150,0.48)")}
      svg={
        <>
          <CountryFocus d={shapes["Bulgaria"] || ""} t={E.sofia_map.t} rgb={NATION.aggressor} id="bul78" />
          <CountryFocus d={shapes["United Kingdom"] || ""} t={E.sofia_map.t + 0.3} rgb={NATION.defender} id="uk78" />
          <MapText x={lx - 90} y={ly - 40} text="LONDON" size={32} spacing={0.25} />
          <MapText x={sx} y={sy + 65} text="SOFIA" size={32} spacing={0.25} />
          <PulseMarker x={lx} y={ly} t={E.sofia_map.t + 0.2} r={16} />
          <PulseMarker x={sx} y={sy} t={E.sofia_map.t} r={16} />
          <Arrow a={[sx, sy]} c={[(sx + lx) / 2, ly - 180]} b={[lx + 30, ly + 10]} t={E.sofia_map.t + 0.4} dur={0.9} width={12} />
        </>
      }
    />
  );
};

const EvidenceSequence: React.FC = () => {
  const { s } = useSec();
  const hM = printBox(MARKOV.w, MARKOV.a).H;
  const pMar = pinAt(MARKOV.w, MARKOV.a, MARKOV.keys, s);
  const pPel = pinAt(PELLET.w, PELLET.a, PELLET.keys, s);
  return (
    <>
      <WPrint src={`${SLUG}/01_waterloo_bridge.jpg`} aspect={WATERLOO.a} w={WATERLOO.w} keys={WATERLOO.keys} t0={11.2} from={[-200, 140, 8]} />
      <WPrint src={`${SLUG}/02_bush_house.jpg`} aspect={BUSH.a} w={BUSH.w} keys={BUSH.keys} t0={13.6} from={[280, -80, -7]}>
        <TypeLabel text={E.bbc_lbl.text} t={E.bbc_lbl.t} cps={E.bbc_lbl.cps} size={25} style={{ left: -16, top: -40 }} />
      </WPrint>
      <WPrint src={`${SLUG}/04_bulgarian_umbrella.jpg`} aspect={UMBRELLA.a} w={UMBRELLA.w} keys={UMBRELLA.keys} t0={23.6} from={[260, 120, 7]}>
        <TypeLabel text={E.umb_lbl.text} t={E.umb_lbl.t} cps={E.umb_lbl.cps} size={25} style={{ left: -16, top: -42, background: T.color.red, color: "#f6eee0" }} />
      </WPrint>
      <WPrint src={`${SLUG}/03_georgi_markov.jpg`} aspect={MARKOV.a} w={MARKOV.w} keys={MARKOV.keys} t0={29.8} from={[260, -100, -8]}>
        <TypeLabel text={E.markov_lbl.text} t={E.markov_lbl.t} cps={E.markov_lbl.cps} size={25} style={{ left: 6, top: hM + 12 }} />
      </WPrint>
      <WPrint src={`${SLUG}/06_pellet_macro.jpg`} aspect={PELLET.a} w={PELLET.w} keys={PELLET.keys} t0={36.8} from={[-220, 160, 7]}>
        <svg width={1000} height={700} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
          <PenPath d={wobblyEllipse(455, 315, 165, 165, 6)} t={E.pel_circ.t} dur={E.pel_circ.dur} width={5} />
        </svg>
        <TypeLabel text={E.pel_lbl.text} t={E.pel_lbl.t} cps={E.pel_lbl.cps} size={26} style={{ left: -18, top: -44, background: T.color.red, color: "#f6eee0" }} />
      </WPrint>
      <svg width={5600} height={3400} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        <StringLine a={pPel} b={LONDON_W} t={E.str_sofia.t - 0.3} dur={0.4} sag={60} />
        <StringLine a={LONDON_W} b={SOFIA_W} t={E.str_sofia.t} dur={E.str_sofia.dur} sag={65} />
        <StringLine a={pMar} b={SOFIA_W} t={E.str_sofia.t + 0.15} dur={0.4} sag={65} />
      </svg>
      <Stamp text="NEVER CONVICTED" t={E.stamp_unsolv.t} x={3460} y={2080} size={46} rot={-7} />
    </>
  );
};

export const MarkovUmbrella: React.FC = () => {
  const { s } = useSec();
  const end = interpolate(s, [TL.duration - 0.5, TL.duration], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ background: T.color.desk }}>
      <Gate shakes={[20.48, E.stamp_unsolv.t]}>
        <WorldCam keys={CAM} vZoom={0.78}>
          <WorldDesk w={5600} h={3400} deskSrc={`${SLUG}/desk.jpg`} />
          <HookBus />
          <Date1978 />
          <EuropeMap />
          <EvidenceSequence />
        </WorldCam>
      </Gate>
      <BurnFlash t={20.48} dur={0.35} />
      <FilmLayer vignette={0.88} />
      <DossierCaptionStrip words={WORDS} />
      <AbsoluteFill style={{ background: "#000", opacity: end }} />
      <Audio src={staticFile(`${SLUG}/mix.wav`)} />
    </AbsoluteFill>
  );
};
