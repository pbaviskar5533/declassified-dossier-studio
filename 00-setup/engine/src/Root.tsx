import React from "react";
import { Composition } from "remotion";
import { SelfTest } from "./selftest/SelfTest";
import { ArkhipovB59 } from "./videos/1962-arkhipov-b59/World";
import tl1 from "./videos/1962-arkhipov-b59/timeline.json";
import { NagarwalaHeist } from "./videos/1971-nagarwala-heist/World";
import tl2 from "./videos/1971-nagarwala-heist/timeline.json";
import { AgentSilver } from "./videos/1941-agent-silver/World";
import tl3 from "./videos/1941-agent-silver/timeline.json";
import { MarkovUmbrella } from "./videos/1978-markov-umbrella/World";
import tl4 from "./videos/1978-markov-umbrella/timeline.json";
import { OperationMincemeat } from "./videos/1943-operation-mincemeat/World";
import tl5 from "./videos/1943-operation-mincemeat/timeline.json";
import { PuruliaArmsDrop } from "./videos/1995-purulia-arms-drop/World";
import tl6 from "./videos/1995-purulia-arms-drop/timeline.json";
import { OperationTrident } from "./videos/1971-operation-trident/World";
import tl7 from "./videos/1971-operation-trident/timeline.json";
import { DbCooper } from "./videos/1971-db-cooper/World";
import tl8 from "./videos/1971-db-cooper/timeline.json";
import { MonaLisaHeist } from "./videos/1911-mona-lisa-heist/World";
import tl9 from "./videos/1911-mona-lisa-heist/timeline.json";
import { PetrovDoomsday } from "./videos/1983-petrov-doomsday/World";
import tl10 from "./videos/1983-petrov-doomsday/timeline.json";

import { NandaDeviPlutonium } from "./videos/1965-nanda-devi-plutonium/World";
import tl_1965_nanda_devi_plutonium from "./videos/1965-nanda-devi-plutonium/timeline.json";

import { PokhranSatelliteBlind } from "./videos/1998-pokhran-satellite-blind/World";
import tl_1998_pokhran_satellite_blind from "./videos/1998-pokhran-satellite-blind/timeline.json";

import { OperationGold } from "./videos/1955-operation-gold/World";
import tl_1955_operation_gold from "./videos/1955-operation-gold/timeline.json";

import { MillionYenHeist } from "./videos/1968-300-million-yen-heist/World";
import tl_1968_300_million_yen_heist from "./videos/1968-300-million-yen-heist/timeline.json";

import { AntwerpDiamondHeist } from "./videos/2003-antwerp-diamond-heist/World";
import tl_2003_antwerp_diamond_heist from "./videos/2003-antwerp-diamond-heist/timeline.json";

const EPISODES = [
  { id: "ArkhipovB59", component: ArkhipovB59, dur: tl1.duration },
  { id: "NagarwalaHeist", component: NagarwalaHeist, dur: tl2.duration },
  { id: "AgentSilver", component: AgentSilver, dur: tl3.duration },
  { id: "MarkovUmbrella", component: MarkovUmbrella, dur: tl4.duration },
  { id: "OperationMincemeat", component: OperationMincemeat, dur: tl5.duration },
  { id: "PuruliaArmsDrop", component: PuruliaArmsDrop, dur: tl6.duration },
  { id: "OperationTrident", component: OperationTrident, dur: tl7.duration },
  { id: "DbCooper", component: DbCooper, dur: tl8.duration },
  { id: "MonaLisaHeist", component: MonaLisaHeist, dur: tl9.duration },
  { id: "PetrovDoomsday", component: PetrovDoomsday, dur: tl10.duration },
  { id: "NandaDeviPlutonium", component: NandaDeviPlutonium, dur: tl_1965_nanda_devi_plutonium.duration },
  { id: "PokhranSatelliteBlind", component: PokhranSatelliteBlind, dur: tl_1998_pokhran_satellite_blind.duration },
  { id: "OperationGold", component: OperationGold, dur: tl_1955_operation_gold.duration },
  { id: "MillionYenHeist", component: MillionYenHeist, dur: tl_1968_300_million_yen_heist.duration },
  { id: "AntwerpDiamondHeist", component: AntwerpDiamondHeist, dur: tl_2003_antwerp_diamond_heist.duration },
];

export const Root: React.FC = () => (
  <>
    <Composition id="SelfTest" component={SelfTest} width={1920} height={1080} fps={30} durationInFrames={120} />
    {EPISODES.map((ep) => (
      <React.Fragment key={ep.id}>
        <Composition
          id={`${ep.id}16x9`}
          component={ep.component}
          width={1920}
          height={1080}
          fps={30}
          durationInFrames={Math.ceil(ep.dur * 30)}
        />
        <Composition
          id={`${ep.id}9x16`}
          component={ep.component}
          width={1080}
          height={1920}
          fps={30}
          durationInFrames={Math.ceil(ep.dur * 30)}
        />
      </React.Fragment>
    ))}
  </>
);
