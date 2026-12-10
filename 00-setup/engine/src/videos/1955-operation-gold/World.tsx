import React from "react";
import { AbsoluteFill, Audio, interpolate, staticFile } from "remotion";
import { T } from "../../styles/dossier/tokens";
import {
  BurnFlash, clamp, CountryFocus, DossierCaptionStrip,
  FilmLayer, Gate, K, MapBase, MapText, mapXY, NATION, NewspaperClip,
  PulseMarker, Stamp, StringLine,
  TypeLabel, useSec, WorldDesk, pinAt,
} from "../../styles/dossier/kit";
import {
  K3D, ParallaxCard25D, RedactionReveal, StatCalloutCard, TimelineScrubber, WorldCam3D,
} from "../../styles/dossier/kit_v2_upgrades";
import TL from "./timeline.json";
import WORDS from "./words.json";
import ASP from "./aspects.json";
import MAP from "../../../public/1955-operation-gold/map.json";

const SLUG = "1955-operation-gold";
const E = TL.ev;
const D = TL.duration;
const M = { x: 2500, y: 1500, s: 0.56 };
const mw = (lon: number, lat: number): [number, number] => {
  const [px, py] = mapXY(MAP, lon, lat);
  return [M.x + px * M.s, M.y + py * M.s];
};
const FOCUS_PT = mw(13.405, 52.52);

const P1 = { w: 860, a: ASP["01_hook.jpg"] ?? 1.5, keys: [{ t: 0, x: 960, y: 540, s: 1, r: -1.8 }] as K[] };
const P2 = { w: 820, a: ASP["02_berlin_radar.jpg"] ?? 1.5, keys: [{ t: D * 0.2, x: 3500, y: 740, s: 1, r: 2.0 }, { t: D * 0.42, x: 3180, y: 660, s: 0.54, r: -5.5 }] as K[] };
const P3 = { w: 840, a: ASP["03_wiretap_cables.jpg"] ?? 1.5, keys: [{ t: D * 0.36, x: 4160, y: 820, s: 1, r: -1.5 }] as K[] };
const P4 = { w: 820, a: ASP["04_george_blake.jpg"] ?? 1.5, keys: [{ t: D * 0.52, x: 1850, y: 1960, s: 1, r: 2.2 }] as K[] };
const P5 = { w: 780, a: ASP["05_tunnel_discovery.jpg"] ?? 1.5, keys: [{ t: D * 0.72, x: 3420, y: 2180, s: 1, r: -2.0 }] as K[] };

const CAM: K3D[] = [
  { t: 0, x: 960, y: 540, z: 1.08, rx: 1.8, ry: -1.8, vx: 960, vy: 540, vz: 0.84 },
  { t: D * 0.16, x: 960, y: 530, z: 1.02, rx: 0, ry: 0, vx: 960, vy: 535, vz: 0.80 },
  { t: D * 0.22, x: 2550, y: 1480, z: 0.65, r: -1.6, rx: -2.0, ry: 2.0, vx: 2550, vy: 1480, vz: 0.58 },
  { t: D * 0.35, x: 3500, y: 740, z: 1.0, r: 1.0, rx: 1.2, ry: -1.4, vx: 3500, vy: 740, vz: 0.80 },
  { t: D * 0.48, x: 4160, y: 820, z: 1.02, rx: 0, ry: 1.5, vx: 4160, vy: 820, vz: 0.82 },
  { t: D * 0.62, x: 1850, y: 1960, z: 1.02, rx: -1.4, ry: -1.2, vx: 1850, vy: 1960, vz: 0.84 },
  { t: D * 0.80, x: 3420, y: 2180, z: 1.04, rx: 0.8, ry: 1.0, vx: 3420, vy: 2180, vz: 0.86 },
  { t: D, x: 3420, y: 2165, z: 1.09, rx: 0, ry: 0, vx: 3420, vy: 2165, vz: 0.90 },
];

export const OperationGold: React.FC = () => {
  const { s } = useSec();
  const end = interpolate(s, [D - 0.35, D], [0, 1], clamp);
  const shapes = MAP.shapes as Record<string, string>;
  const [mx, my] = mapXY(MAP, 13.405, 52.52);
  const p4 = pinAt(P4.w, P4.a, P4.keys, s);
  const p5 = pinAt(P5.w, P5.a, P5.keys, s);
  const highlights: string[] = ["East Germany", "West Germany"];

  return (
    <AbsoluteFill style={{ background: T.color.desk }}>
      <Gate shakes={[E.stamp1.t, E.stamp2.t]}>
        <WorldCam3D keys={CAM} vZoom={0.78}>
          <WorldDesk w={5600} h={3400} deskSrc={`${SLUG}/desk.jpg`} />
          <ParallaxCard25D src={`${SLUG}/01_hook.jpg`} fgSrc={`${SLUG}/01_hook_fg.png`} aspect={P1.a} w={P1.w} keys={P1.keys} t0={0} activeUntil={D * 0.22} from={[-60, 90, 4]}>
            <TypeLabel text={E.hook_label.text} t={E.hook_label.t} cps={E.hook_label.cps} size={28} style={{ left: -16, top: -44, background: T.color.red, color: "#f6eee0" }} />
            <RedactionReveal text={E.sub_label.text} t0={E.sub_label.t} size={26} style={{ left: -16, top: 8 }} />
          </ParallaxCard25D>
          <MapBase
            map={MAP} x={M.x} y={M.y} s={M.s} rot={-0.6}
            land={() => "rgba(214,196,150,0.48)"}
            svg={
              <>
                {highlights.map((name, idx) => (
                  <CountryFocus key={name} d={shapes[name] || ""} t={1.4 + idx * 0.4} rgb={idx === 0 ? NATION.defender : NATION.aggressor} id={`cf_${idx}`} />
                ))}
                <MapText x={mx} y={my - 55} text={"OPERATION GOLD"} size={34} spacing={0.28} />
                <PulseMarker x={mx} y={my} t={1.8} r={18} />
              </>
            }
          />
          <ParallaxCard25D src={`${SLUG}/02_berlin_radar.jpg`} aspect={P2.a} w={P2.w} keys={P2.keys} t0={D * 0.2} activeUntil={D * 0.4} from={[280, -80, 6]} />
          <ParallaxCard25D src={`${SLUG}/03_wiretap_cables.jpg`} fgSrc={`${SLUG}/03_wiretap_cables_fg.png`} aspect={P3.a} w={P3.w} keys={P3.keys} t0={D * 0.36} activeUntil={D * 0.56} from={[320, 70, -6]}>
            <TypeLabel text={E.mid_label.text} t={E.mid_label.t} cps={E.mid_label.cps} size={26} style={{ left: -16, top: -42, background: T.color.red, color: "#f6eee0" }} />
          </ParallaxCard25D>
          <NewspaperClip
            headline={"SECRET ALLIED SPY TUNNEL UNCOVERED BENEATH EAST BERLIN"}
            date={"APRIL 22, 1956"}
            highlight={"SOVIET MOLE KNEW FROM DAY ONE"}
            subhead={"Eleven months of tapped Red Army cables end in stunning Cold War counter-espionage twist"}
            x={2480} y={1920} t0={D * 0.48}
          />
          <ParallaxCard25D src={`${SLUG}/04_george_blake.jpg`} aspect={P4.a} w={P4.w} keys={P4.keys} t0={D * 0.52} activeUntil={D * 0.74} from={[-200, 100, 6]} />
          <ParallaxCard25D src={`${SLUG}/05_tunnel_discovery.jpg`} aspect={P5.a} w={P5.w} keys={P5.keys} t0={D * 0.72} from={[200, -70, 5]}>
            <TypeLabel text={E.end_label.text} t={E.end_label.t} cps={E.end_label.cps} size={26} style={{ left: -16, top: -42 }} />
          </ParallaxCard25D>
          <svg width={5600} height={3400} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
            <StringLine a={p4} b={FOCUS_PT} t={E.stamp1.t} dur={0.6} sag={55} />
            <StringLine a={p5} b={p4} t={E.stamp2.t - 0.5} dur={0.6} sag={60} />
          </svg>
          <StatCalloutCard
            value={1476}
            prefix={""}
            suffix={" FT"}
            label={"SECRET TUNNEL BENEATH EAST BERLIN"}
            t0={D * 0.62}
            x={1850}
            y={1640}
          />
          <TimelineScrubber years={["1954", "1955", "1956"]} t0={D * 0.74} x={3420} y={1840} />
          <Stamp text={"OPERATION GOLD TOP SECRET"} t={E.stamp1.t} x={1850} y={2140} size={46} rot={-6} />
          <Stamp text={"COMPROMISED DOUBLE CROSS"} t={E.stamp2.t} x={3420} y={2360} size={44} rot={-5} />
        </WorldCam3D>
      </Gate>
      <BurnFlash t={E.stamp1.t} dur={0.35} />
      <BurnFlash t={E.stamp2.t} dur={0.35} />
      <FilmLayer vignette={0.88} />
      <DossierCaptionStrip words={WORDS} />
      <AbsoluteFill style={{ background: "#000", opacity: end }} />
      <Audio src={staticFile(`${SLUG}/mix.wav`)} />
    </AbsoluteFill>
  );
};
