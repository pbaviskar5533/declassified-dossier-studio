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

const EPISODES = [
  { id: "ArkhipovB59", component: ArkhipovB59, dur: tl1.duration },
  { id: "NagarwalaHeist", component: NagarwalaHeist, dur: tl2.duration },
  { id: "AgentSilver", component: AgentSilver, dur: tl3.duration },
  { id: "MarkovUmbrella", component: MarkovUmbrella, dur: tl4.duration },
  { id: "OperationMincemeat", component: OperationMincemeat, dur: tl5.duration },
  { id: "PuruliaArmsDrop", component: PuruliaArmsDrop, dur: tl6.duration },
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
