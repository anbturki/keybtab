import { loadFont } from "@remotion/google-fonts/NotoSansArabic";
import { Composition, Still } from "remotion";
import { IntroVideo, type IntroVideoProps } from "./intro/intro-video";
import {
  INTRO_FPS,
  INTRO_HEIGHT,
  INTRO_WIDTH,
  introFrames,
} from "./intro/script";
import { type CarouselProps, CarouselStill } from "./social/carousel";
import {
  CARD_HEIGHT,
  CARD_WIDTH,
  REEL_HEIGHT,
  REEL_WIDTH,
  SOCIAL_FPS,
} from "./social/parts";
import { INTRO_REEL_FRAMES, IntroReel } from "./social/reels";
import { STORY_REEL_FRAMES, StoryReel } from "./social/story-reel";
import "../app/globals.css";

loadFont("normal", { subsets: ["arabic", "latin"] });

const DEFAULT_PROPS: IntroVideoProps = { captions: true };
const FIRST_CARD: CarouselProps = { card: "hook" };

export function VideoRoot() {
  return (
    <>
      <Composition
        id="intro"
        component={IntroVideo}
        durationInFrames={introFrames()}
        fps={INTRO_FPS}
        width={INTRO_WIDTH}
        height={INTRO_HEIGHT}
        defaultProps={DEFAULT_PROPS}
      />
      <Still
        id="carousel"
        component={CarouselStill}
        width={CARD_WIDTH}
        height={CARD_HEIGHT}
        defaultProps={FIRST_CARD}
      />
      <Composition
        id="reel-story"
        component={StoryReel}
        durationInFrames={STORY_REEL_FRAMES}
        fps={SOCIAL_FPS}
        width={REEL_WIDTH}
        height={REEL_HEIGHT}
      />
      <Composition
        id="reel-intro"
        component={IntroReel}
        durationInFrames={INTRO_REEL_FRAMES}
        fps={INTRO_FPS}
        width={REEL_WIDTH}
        height={REEL_HEIGHT}
      />
    </>
  );
}
