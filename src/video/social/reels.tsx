import {
  interpolate,
  OffthreadVideo,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { cueAt } from "../intro/captions";
import { introFrames, sceneStart, TRANSITION_FRAMES } from "../intro/script";
import { Canvas } from "./parts";

const VIDEO_TOP = 520;

// Starts after the opening scene, which shows the product name.
export const INTRO_REEL_SKIP = sceneStart("posture");
export const INTRO_REEL_FRAMES = introFrames() - INTRO_REEL_SKIP;
const COVER_FADE_FRAMES = 8;

export function IntroReel() {
  const frame = useCurrentFrame();
  const cue = cueAt(frame + INTRO_REEL_SKIP);
  const cover = interpolate(
    frame,
    [TRANSITION_FRAMES, TRANSITION_FRAMES + COVER_FADE_FRAMES],
    [1, 0],
    {
      extrapolateRight: "clamp",
    },
  );
  return (
    <Canvas>
      <div className="absolute inset-x-16 top-40 flex flex-col items-start gap-8">
        <h1 className="text-[76px] leading-[1.25] font-extrabold">
          كيف تتعلّم الكتابة باللمس بالعربية
        </h1>
      </div>
      <div
        className="border-line absolute inset-x-0 overflow-hidden border-y-2 bg-white"
        style={{ top: VIDEO_TOP }}
      >
        <OffthreadVideo
          src={staticFile("video/intro.mp4")}
          trimBefore={INTRO_REEL_SKIP}
          className="w-full"
        />
        <div className="absolute inset-0 bg-white" style={{ opacity: cover }} />
      </div>
      <div className="absolute inset-x-16 top-[1220px] flex justify-center">
        {cue === undefined ? null : (
          <p className="rounded-3xl bg-[#1f2328] px-10 py-6 text-center text-[50px] leading-[1.55] font-bold text-white">
            {cue.text}
          </p>
        )}
      </div>
    </Canvas>
  );
}
