// 1941-1945: Bhagat Ram Talwar (Agent Silver) — Sequential 5-Agency Reveal (anti-spiderweb!)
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
import MAP from "../../../public/1941-agent-silver/map.json";

const SLUG = "1941-agent-silver";
const E = TL.ev;
const monoW = (n: number, size: number) => n * 0.68 * size;
const M = { x: 2500, y: 1450, s: 0.58 };
const mw = (lon: number, lat: number): [number, number] => {
  const [px, py] = mapXY(MAP, lon, lat);
  return [M.x + px * M.s, M.y + py * M.s];
};
const KABUL_W = mw(69.18, 34.53);

const ESCAPE = { w: 860, a: ASP["05_mountain_escape.jpg"], keys: [{ t: 0, x: 960, y: 540, s: 1, r: -1.6 }] as K[] };
const BOSE = {
  w: 440, a: ASP["01_bose.jpg"],
  keys: [
    { t: 10.2, x: 2150, y: 1420, s: 1, r: -3.0 },
    { t: 17.5, x: 2150, y: 1420, s: 1, r: -3.0 },
    { t: 18.2, x: 1840, y: 1360, s: 0.64, r: -6 },
  ] as K[],
};
const TALWAR = { w: 460, a: ASP["02_talwar.jpg"], keys: [{ t: 17.5, x: 2520, y: 1450, s: 1, r: 2.8 }] as K[] };
const SPY_DESK = { w: 880, a: ASP["06_spy_desk.jpg"], keys: [{ t: 23.2, x: 4050, y: 740, s: 1, r: 1.4 }] as K[] };
const KHYBER = {
  w: 780, a: ASP["03_khyber_pass.jpg"],
  keys: [
    { t: 40.5, x: 4100, y: 2050, s: 1, r: -1.8 },
    { t: 47.2, x: 4100, y: 2050, s: 1, r: -1.8 },
    { t: 47.9, x: 3720, y: 1960, s: 0.56, r: -6 },
  ] as K[],
};
const KABUL_HIS = { w: 460, a: ASP["04_kabul_historic.jpg"], keys: [{ t: 47.5, x: 4480, y: 2150, s: 1, r: 2.5 }] as K[] };

const CAM: K[] = [
  { t: 0, x: 960, y: 540, z: 1.0, vx: 960, vy: 540, vz: 0.78 },
  { t: 6.5, x: 960, y: 530, z: 1.06, vx: 960, vy: 535, vz: 0.83 },
  { t: 7.2, x: 960, y: 1480, z: 1.0, vx: 960, vy: 1480, vz: 0.80 },
  { t: 10.2, x: 960, y: 1470, z: 1.05, vx: 960, vy: 1470, vz: 0.84 },
  { t: 10.9, x: 2150, y: 1420, z: 1.02, vx: 2150, vy: 1420, vz: 0.88 },
  { t: 14.8, x: 2150, y: 1420, z: 1.05, vx: 2150, vy: 1420, vz: 0.90 },
  { t: 15.5, x: 3360, y: 1850, z: 1.28, r: -1.5, vx: 3360, vy: 1850, vz: 1.02 },
  { t: 17.5, x: 3390, y: 1840, z: 1.35, r: 0, vx: 3390, vy: 1840, vz: 1.06 },
  { t: 18.2, x: 2520, y: 1450, z: 1.0, vx: 2520, vy: 1450, vz: 0.88 },
  { t: 22.8, x: 2520, y: 1440, z: 1.06, vx: 2520, vy: 1440, vz: 0.92 },
  { t: 23.5, x: 4050, y: 740, z: 1.0, vx: 4050, vy: 740, vz: 0.80 },
  { t: 40.2, x: 4050, y: 730, z: 1.06, vx: 4050, vy: 730, vz: 0.84 },
  { t: 40.9, x: 4100, y: 2050, z: 1.02, vx: 4100, vy: 2050, vz: 0.82 },
  { t: 47.2, x: 4100, y: 2040, z: 1.06, vx: 4100, vy: 2040, vz: 0.86 },
  { t: 47.9, x: 4480, y: 2150, z: 1.0, vx: 4480, vy: 2150, vz: 0.88 },
  { t: 58.82, x: 4480, y: 2135, z: 1.07, vx: 4480, vy: 2135, vz: 0.92 },
];

const HookEscape: React.FC = () => (
  <WPrint src={`${SLUG}/05_mountain_escape.jpg`} aspect={ESCAPE.a} w={ESCAPE.w} keys={ESCAPE.keys} t0={0} from={[-100, 160, 7]}>
    <TypeLabel text={E.hook_role.text} t={E.hook_role.t} cps={E.hook_role.cps} size={26} style={{ left: -18, top: -44 }} />
    <TypeLabel text={E.hook_five.text} t={E.hook_five.t} cps={E.hook_five.cps} size={26} style={{ left: 480, top: -44, background: T.color.red, color: "#f6eee0" }} />
  </WPrint>
);

const Date1941: React.FC = () => {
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

const FrontierMap: React.FC = () => {
  const shapes = MAP.shapes as Record<string, string>;
  const [px, py] = mapXY(MAP, 71.57, 34.01); // Peshawar
  const [kx, ky] = mapXY(MAP, 69.18, 34.53); // Kabul
  const [cx, cy] = mapXY(MAP, 88.36, 22.57); // Calcutta
  return (
    <MapBase
      map={MAP} x={M.x} y={M.y} s={M.s} rot={-0.5}
      land={(n) => (n === "British Raj" ? "rgba(226,204,160,0.72)" : "rgba(214,196,150,0.48)")}
      svg={
        <>
          <CountryFocus d={shapes["British Raj"] || ""} t={E.kabul_rt.t - 0.5} rgb={NATION.aggressor} id="raj41" />
          <CountryFocus d={shapes["Afghanistan"] || ""} t={E.kabul_rt.t} rgb={NATION.neutral} id="afg41" />
          <MapText x={px + 90} y={py + 45} text="PESHAWAR" size={28} spacing={0.2} />
          <MapText x={kx - 70} y={ky - 40} text="KABUL" size={32} spacing={0.25} />
          <PulseMarker x={px} y={py} t={E.kabul_rt.t - 0.4} r={14} />
          <PulseMarker x={kx} y={ky} t={E.kabul_rt.t} r={16} />
          <RouteLine d={`M${cx},${cy} Q${(cx + px) / 2},${py + 120} ${px},${py} L${kx},${ky}`} t={E.kabul_rt.t - 0.3} dur={1.1} width={10} />
        </>
      }
    />
  );
};

const FiveAgenciesDesk: React.FC = () => {
  const { s } = useSec();
  // Sequential one-at-a-time agency reveal (anti-spiderweb rule: previous dims!)
  const agencies = [
    { ev: E.ag1, next: E.ag2.t, y: 120 },
    { ev: E.ag2, next: E.ag3.t, y: 190 },
    { ev: E.ag3, next: E.ag4.t, y: 260 },
    { ev: E.ag4, next: E.ag5.t, y: 330 },
    { ev: E.ag5, next: 99, y: 400 },
  ];
  return (
    <WPrint src={`${SLUG}/06_spy_desk.jpg`} aspect={SPY_DESK.a} w={SPY_DESK.w} keys={SPY_DESK.keys} t0={23.2} from={[260, -100, -8]}>
      {agencies.map((a, i) => {
        const isOld = s >= a.next;
        return (
          <div key={i} style={{ opacity: isOld ? 0.42 : 1, transition: "none" }}>
            <TypeLabel
              text={a.ev.text}
              t={a.ev.t}
              cps={a.ev.cps}
              size={28}
              style={{ left: 30, top: a.y, background: isOld ? T.color.tape : T.color.red, color: "#f6eee0" }}
            />
          </div>
        );
      })}
    </WPrint>
  );
};

const PeopleAndEnd: React.FC = () => {
  const { s } = useSec();
  const hB = printBox(BOSE.w, BOSE.a).H;
  const hT = printBox(TALWAR.w, TALWAR.a).H;
  const pTal = pinAt(TALWAR.w, TALWAR.a, TALWAR.keys, s);
  const rollOp = interpolate(s, [E.pass_roll.t - 0.15, E.pass_roll.t + 0.1], [0, 1], clamp);
  return (
    <>
      <WPrint src={`${SLUG}/01_bose.jpg`} aspect={BOSE.a} w={BOSE.w} keys={BOSE.keys} t0={10.2} from={[-180, 120, 7]}>
        <TypeLabel text={E.bose_lbl.text} t={E.bose_lbl.t} cps={E.bose_lbl.cps} size={22} style={{ left: 4, top: hB + 12 }} />
      </WPrint>
      <WPrint src={`${SLUG}/02_talwar.jpg`} aspect={TALWAR.a} w={TALWAR.w} keys={TALWAR.keys} t0={17.5} from={[240, -100, -9]}>
        <TypeLabel text={E.tal_lbl.text} t={E.tal_lbl.t} cps={E.tal_lbl.cps} size={24} style={{ left: 4, top: hT + 12 }} />
      </WPrint>
      <svg width={5600} height={3400} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        <StringLine a={pTal} b={KABUL_W} t={19.0} dur={0.45} sag={55} />
      </svg>
      <WPrint src={`${SLUG}/03_khyber_pass.jpg`} aspect={KHYBER.a} w={KHYBER.w} keys={KHYBER.keys} t0={40.5} from={[-200, 180, 6]}>
        <TypeLabel text={E.silver_lbl.text} t={E.silver_lbl.t} cps={E.silver_lbl.cps} size={26} style={{ left: -18, top: -42, background: T.color.red, color: "#f6eee0" }} />
        <div style={{ position: "absolute", left: 480, top: 340, opacity: rollOp, background: T.color.tape, padding: "10px 20px", borderLeft: `6px solid ${T.color.red}` }}>
          <div style={{ fontFamily: T.font.mono, fontSize: 18, color: T.color.tapeText }}>BORDER CROSSINGS</div>
          <div style={{ fontFamily: T.font.serif, fontWeight: 700, fontSize: 64, color: "#ff8a80" }}>
            <Roll from={E.pass_roll.from} to={E.pass_roll.to} t={E.pass_roll.t} t2={E.pass_roll.t2} />×
          </div>
        </div>
      </WPrint>
      <WPrint src={`${SLUG}/04_kabul_historic.jpg`} aspect={KABUL_HIS.a} w={KABUL_HIS.w} keys={KABUL_HIS.keys} t0={47.5} from={[260, 140, -8]}>
        <svg width={600} height={800} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
          <PenPath d={wobblyEllipse(240, 260, 155, 190, 5)} t={49.0} dur={0.5} width={5} />
        </svg>
      </WPrint>
      <Stamp text="HERO OR SPY?" t={E.stamp_end.t} x={4480} y={2320} size={46} rot={-8} />
    </>
  );
};

export const AgentSilver: React.FC = () => {
  const { s } = useSec();
  const end = interpolate(s, [TL.duration - 0.5, TL.duration], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ background: T.color.desk }}>
      <Gate shakes={[E.stamp_end.t]}>
        <WorldCam keys={CAM} vZoom={0.78}>
          <WorldDesk w={5600} h={3400} deskSrc={`${SLUG}/desk.jpg`} />
          <HookEscape />
          <Date1941 />
          <FrontierMap />
          <FiveAgenciesDesk />
          <PeopleAndEnd />
        </WorldCam>
      </Gate>
      <BurnFlash t={E.ag1.t} dur={0.35} />
      <FilmLayer vignette={0.88} />
      <DossierCaptionStrip words={WORDS} />
      <AbsoluteFill style={{ background: "#000", opacity: end }} />
      <Audio src={staticFile(`${SLUG}/mix.wav`)} />
    </AbsoluteFill>
  );
};
