import {
  captionOf,
  INTRO_SCENES,
  type IntroScene,
  sceneFrames,
  sceneStart,
} from "./script";

const SENTENCE_BREAK = /(?<=[.:])\s+/;

export interface CaptionCue {
  id: string;
  from: number;
  to: number;
  text: string;
}

function sceneCues(scene: IntroScene): CaptionCue[] {
  const sentences = captionOf(scene).split(SENTENCE_BREAK);
  const totalChars = sentences.reduce((sum, part) => sum + part.length, 0);
  const start = sceneStart(scene);
  const spoken = sceneFrames(scene);
  let cursor = start;
  return sentences.map((text, index) => {
    const share = Math.round((text.length / totalChars) * spoken);
    const isLast = index === sentences.length - 1;
    const to = isLast ? start + spoken : cursor + share;
    const cue = { id: `${scene}-${index + 1}`, from: cursor, to, text };
    cursor = to;
    return cue;
  });
}

export const CAPTION_CUES: readonly CaptionCue[] =
  INTRO_SCENES.flatMap(sceneCues);

export function cueAt(frame: number): CaptionCue | undefined {
  return CAPTION_CUES.findLast((cue) => frame >= cue.from && frame < cue.to);
}
