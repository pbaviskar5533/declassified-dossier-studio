// 1971: The Nagarwala 60-Lakh SBI Phone-Call Heist — Unique desk & case-file choreography
import React from "react";
import { AbsoluteFill, Audio, interpolate, staticFile } from "remotion";
import { T } from "../../styles/dossier/tokens";
import {
  BurnFlash, clamp, CountryFocus, DossierCaptionStrip, FilmLayer, Gate, K,
  MapBase, MapText, mapXY, NATION, PenPath, pinAt, printBox, PulseMarker,
  Roll, RouteLine, Stamp, StringLine, TypeLabel, useProg, useSec, WorldCam,
  WorldDesk, WPrint, wobblyEllipse,
} from "../../styles/dossier/kit";
import TL from "./timeline.json";
import WORDS from "./words.json";
import ASP from "./aspects.json";
import MAP from "../../../public/1971-nagarwala-heist/map.json";

const SLUG = "1971-nagarwala-heist";
const E = TL.ev;
const monoW = (n: number, size: number) => n * 0.68 * size;
const M = { x: 2500, y: 1420, s: 0.56 };
const mw = (lon: number, lat: number): [number, number] => {
  const [px, py] = mapXY(MAP, lon, lat);
  return [M.x + px * M.s, M.y + py * M.s];
};
const DELHI = mw(77.21, 28.62);

const PHONE = { w: 860, a: ASP["05_rotary_phone.jpg"], keys: [{ t: 0, x: 960, y: 540, s: 1, r: 1.8 }] as K[] };
const INDIRA = {
  w: 620, a: ASP["02_indira_1971.jpg"],
  keys: [
    { t: 12.6, x: 2450, y: 690, s: 1, r: -2.5 },
    { t: 19.6, x: 2450, y: 690, s: 1, r: -2.5 },
    { t: 20.5, x: 2150, y: 620, s: 0.54, r: -7 },
  ] as K[],
};
const TRUNKS = {
  w: 820, a: ASP["06_cash_trunks.jpg"],
  keys: [
    { t: 25.0, x: 4050, y: 740, s: 1, r: 2.0 },
    { t: 33.2, x: 4050, y: 740, s: 1, r: 2.0 },
    { t: 34.0, x: 3740, y: 660, s: 0.55, r: -5 },
  ] as K[],
};
const RUPEES = { w: 740, a: ASP["03_rupees_vintage.jpg"], keys: [{ t: 33.5, x: 4460, y: 1840, s: 1, r: -1.8 }] as K[] };
const SBI = { w: 760, a: ASP["01_sbi_delhi.jpg"], keys: [{ t: 39.5, x: 2520, y: 2360, s: 1, r: 1.5 }] as K[] };
const PARL = { w: 740, a: ASP["04_parliament_delhi.jpg"], keys: [{ t: 44.5, x: 1420, y: 2150, s: 1, r: -2.2 }] as K[] };

const CAM: K[] = [
  { t: 0, x: 960, y: 540, z: 1.0, vx: 960, vy: 540, vz: 0.78 },
  { t: 6.2, x: 960, y: 530, z: 1.06, vx: 960, vy: 535, vz: 0.83 },
  { t: 7.0, x: 960, y: 1480, z: 1.0, vx: 960, vy: 1480, vz: 0.80 },
  { t: 12.2, x: 960, y: 1470, z: 1.06, vx: 960, vy: 1475, vz: 0.85 },
  { t: 13.1, x: 2450, y: 690, z: 1.02, r: 1, vx: 2450, vy: 690, vz: 0.84 },
  { t: 19.8, x: 2450, y: 682, z: 1.08, r: 0, vx: 2450, vy: 682, vz: 0.88 },
  { t: 20.6, x: 3420, y: 1980, z: 1.32, r: -1.5, vx: 3420, vy: 1980, vz: 1.04 },
  { t: 24.6, x: 3460, y: 1970, z: 1.40, r: 0, vx: 3460, vy: 1970, vz: 1.08 },
  { t: 25.3, x: 4050, y: 740, z: 1.0, vx: 4050, vy: 740, vz: 0.80 },
  { t: 33.2, x: 4050, y: 730, z: 1.06, vx: 4050, vy: 730, vz: 0.84 },
  { t: 34.0, x: 4460, y: 1840, z: 1.02, vx: 4460, vy: 1840, vz: 0.82 },
  { t: 39.2, x: 4460, y: 1830, z: 1.07, vx: 4460, vy: 1830, vz: 0.86 },
  { t: 39.8, x: 2520, y: 2360, z: 1.0, vx: 2520, vy: 2360, vz: 0.82 },
  { t: 44.3, x: 2520, y: 2350, z: 1.05, vx: 2520, vy: 2350, vz: 0.86 },
  { t: 45.0, x: 1850, y: 2180, z: 0.78, vx: 1420, vy: 2150, vz: 0.78 },
  { t: 56.03, x: 1860, y: 2165, z: 0.84, vx: 1440, vy: 2140, vz: 0.84 },
];

const HookPhone: React.FC = () => (
  <WPrint src={`${SLUG}/05_rotary_phone.jpg`} aspect={PHONE.a} w={PHONE.w} keys={PHONE.keys} t0={0} from={[120, 180, -8]}>
    <TypeLabel text={E.hook_role.text} t={E.hook_role.t} cps={E.hook_role.cps} size={26} style={{ left: -18, top: -44 }} />
    <TypeLabel text={E.hook_bank.text} t={E.hook_bank.t} cps={E.hook_bank.cps} size={26} style={{ left: 490, top: -44, background: T.color.red, color: "#f6eee0" }} />
  </WPrint>
);

const Date1971: React.FC = () => {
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

const India1971Map: React.FC = () => {
  const { s } = useSec();
  const shapes = MAP.shapes as Record<string, string>;
  const [dx, dy] = mapXY(MAP, 77.21, 28.62); // New Delhi
  const [bx, by] = mapXY(MAP, 90.41, 23.81); // Dhaka (East Pakistan May 1971)
  const rollOp = interpolate(s, [E.lakh_roll.t - 0.15, E.lakh_roll.t + 0.1], [0, 1], clamp);
  return (
    <MapBase
      map={MAP} x={M.x} y={M.y} s={M.s} rot={0.5}
      land={(n) => (n === "India" ? "rgba(226,208,166,0.72)" : "rgba(214,196,150,0.48)")}
      svg={
        <>
          <CountryFocus d={shapes["India"] || ""} t={E.map_show.t} rgb={NATION.defender} id="ind71" />
          <CountryFocus d={shapes["Pakistan"] || ""} t={E.map_show.t + 0.4} rgb={NATION.neutral} id="pak71" />
          <MapText x={dx} y={dy - 50} text="NEW DELHI" size={34} spacing={0.25} />
          <MapText x={bx + 20} y={by + 70} text="EAST PAKISTAN" size={28} spacing={0.2} />
          <PulseMarker x={dx} y={dy} t={E.map_show.t} r={16} />
          <PulseMarker x={bx} y={by} t={E.map_show.t + 0.25} r={16} />
          <RouteLine d={`M${dx},${dy} Q${(dx + bx) / 2},${dy - 140} ${bx},${by}`} t={E.map_show.t + 0.3} dur={0.8} width={10} />
        </>
      }
    >
      <div style={{ position: "absolute", left: dx + 120, top: dy + 120, opacity: rollOp, background: T.color.tape, padding: "14px 26px", boxShadow: "0 12px 30px rgba(0,0,0,0.75)", borderLeft: `8px solid ${T.color.red}` }}>
        <div style={{ fontFamily: T.font.mono, fontSize: 24, color: T.color.tapeText, letterSpacing: "0.08em" }}>CASH DEMANDED</div>
        <div style={{ fontFamily: T.font.serif, fontWeight: 700, fontSize: 82, color: "#ff8a80" }}>
          ₹<Roll from={E.lakh_roll.from} to={E.lakh_roll.to} t={E.lakh_roll.t} t2={E.lakh_roll.t2} /> LAKH
        </div>
      </div>
    </MapBase>
  );
};

const CaseBoard: React.FC = () => {
  const { s } = useSec();
  const { b } = printBox(INDIRA.w, INDIRA.a);
  const k = INDIRA.w / 785;
  const pSbi = pinAt(SBI.w, SBI.a, SBI.keys, s);
  const pParl = pinAt(PARL.w, PARL.a, PARL.keys, s);
  return (
    <>
      <WPrint src={`${SLUG}/02_indira_1971.jpg`} aspect={INDIRA.a} w={INDIRA.w} keys={INDIRA.keys} t0={12.6} from={[-220, 120, 8]}>
        <svg width={800} height={800} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
          <PenPath d={wobblyEllipse(b + 380 * k, b + 340 * k, 210, 210, 4)} t={E.pm_circ.t} dur={E.pm_circ.dur} width={5} />
        </svg>
        <TypeLabel text={E.pm_label.text} t={E.pm_label.t} cps={E.pm_label.cps} size={25} style={{ left: -18, top: -42 }} />
      </WPrint>
      <WPrint src={`${SLUG}/06_cash_trunks.jpg`} aspect={TRUNKS.a} w={TRUNKS.w} keys={TRUNKS.keys} t0={25.0} from={[280, -80, -7]}>
        <TypeLabel text={E.nag_label.text} t={E.nag_label.t} cps={E.nag_label.cps} size={26} style={{ left: -18, top: -44 }} />
        <TypeLabel text={E.cash_label.text} t={E.cash_label.t} cps={E.cash_label.cps} size={26} style={{ left: 470, top: -44, background: T.color.red, color: "#f6eee0" }} />
      </WPrint>
      <WPrint src={`${SLUG}/03_rupees_vintage.jpg`} aspect={RUPEES.a} w={RUPEES.w} keys={RUPEES.keys} t0={33.5} from={[300, 160, 9]}>
        <TypeLabel text="PM AUTHORIZATION" t={34.2} cps={24} size={25} style={{ left: -18, top: -44 }} />
        <svg width={900} height={600} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
          <PenPath d="M-24,-22 L310,-22" t={E.strike_fake.t} dur={E.strike_fake.dur} width={7} />
        </svg>
        <TypeLabel text={E.no_call.text} t={E.no_call.t} cps={E.no_call.cps} size={26} style={{ left: -18, top: 6, background: T.color.red, color: "#f6eee0" }} />
      </WPrint>
      <WPrint src={`${SLUG}/01_sbi_delhi.jpg`} aspect={SBI.a} w={SBI.w} keys={SBI.keys} t0={39.5} from={[200, 220, 6]} />
      <Stamp text="3-DAY CONVICTION" t={E.stamp_conv.t} x={2520} y={2480} size={44} rot={-6} />
      <WPrint src={`${SLUG}/04_parliament_delhi.jpg`} aspect={PARL.a} w={PARL.w} keys={PARL.keys} t0={44.5} from={[-300, 140, -9]} />
      <svg width={5600} height={3400} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        <StringLine a={pParl} b={pSbi} t={E.end_str.t} dur={E.end_str.dur} sag={60} />
        <StringLine a={pSbi} b={DELHI} t={E.end_str.t + 0.2} dur={E.end_str.dur} sag={55} />
      </svg>
      <Stamp text="UNANSWERED" t={E.stamp_unans.t} x={1420} y={2290} size={52} rot={-8} />
    </>
  );
};

export const NagarwalaHeist: React.FC = () => {
  const { s } = useSec();
  const end = interpolate(s, [TL.duration - 0.5, TL.duration], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ background: T.color.desk }}>
      <Gate shakes={[E.stamp_conv.t, E.stamp_unans.t]}>
        <WorldCam keys={CAM} vZoom={0.78}>
          <WorldDesk w={5600} h={3400} deskSrc={`${SLUG}/desk.jpg`} />
          <HookPhone />
          <Date1971 />
          <India1971Map />
          <CaseBoard />
        </WorldCam>
      </Gate>
      <BurnFlash t={E.stamp_conv.t} dur={0.35} />
      <FilmLayer vignette={0.88} />
      <DossierCaptionStrip words={WORDS} />
      <AbsoluteFill style={{ background: "#000", opacity: end }} />
      <Audio src={staticFile(`${SLUG}/mix.wav`)} />
    </AbsoluteFill>
  );
};
