import { linearTiming, TransitionSeries } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import { type ComponentType, Fragment } from "react";
import { AbsoluteFill, Audio, staticFile } from "remotion";
import { AdviceScene } from "./advice-scene";
import { GameScene } from "./game-scene";
import { Caption, VIDEO_FONT } from "./motion";
import { PostureScene } from "./posture-scene";
import {
  HomeRowScene,
  OutroScene,
  ReachScene,
  type SceneProps,
  TypingScene,
  WelcomeScene,
  ZonesScene,
} from "./scenes";
import {
  captionOf,
  INTRO_SCENES,
  type IntroScene,
  narrationFile,
  sceneFrames,
  TRANSITION_FRAMES,
} from "./script";

const SCENE_VIEWS: Record<IntroScene, ComponentType<SceneProps>> = {
  welcome: WelcomeScene,
  posture: PostureScene,
  zones: ZonesScene,
  "home-row": HomeRowScene,
  reach: ReachScene,
  typing: TypingScene,
  game: GameScene,
  advice: AdviceScene,
  outro: OutroScene,
};

const SLIDE_INTO: ReadonlySet<IntroScene> = new Set([
  "zones",
  "typing",
  "game",
]);
const TIMING = linearTiming({ durationInFrames: TRANSITION_FRAMES });

function transitionInto(scene: IntroScene) {
  return SLIDE_INTO.has(scene) ? slide({ direction: "from-left" }) : fade();
}

export type IntroVideoProps = {
  captions: boolean;
};

export function IntroVideo({ captions }: IntroVideoProps) {
  return (
    <AbsoluteFill
      dir="rtl"
      lang="ar"
      className="bg-stage text-ink"
      style={{ fontFamily: VIDEO_FONT }}
    >
      <TransitionSeries>
        {INTRO_SCENES.map((scene, index) => {
          const View = SCENE_VIEWS[scene];
          const file = narrationFile(scene);
          const frames = sceneFrames(scene);
          return (
            <Fragment key={scene}>
              {index > 0 ? (
                <TransitionSeries.Transition
                  presentation={transitionInto(scene)}
                  timing={TIMING}
                />
              ) : null}
              <TransitionSeries.Sequence durationInFrames={frames} name={scene}>
                <View frames={frames} />
                {file === undefined ? null : <Audio src={staticFile(file)} />}
                {captions ? <Caption text={captionOf(scene)} /> : null}
              </TransitionSeries.Sequence>
            </Fragment>
          );
        })}
      </TransitionSeries>
    </AbsoluteFill>
  );
}
