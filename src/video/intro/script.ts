import timings from "./narration.json";

export const INTRO_SCENES = [
  "welcome",
  "posture",
  "zones",
  "home-row",
  "reach",
  "typing",
  "game",
  "advice",
  "outro",
] as const;
export type IntroScene = (typeof INTRO_SCENES)[number];

export const CHAPTERS: Record<IntroScene, string> = {
  welcome: "البداية",
  posture: "الجلسة",
  zones: "الأصابع",
  "home-row": "الصف الأوسط",
  reach: "حركة الإصبع",
  typing: "الصح والخطأ",
  game: "الألعاب",
  advice: "نصائح",
  outro: "لنبدأ",
};

export const NARRATION: Record<IntroScene, string> = {
  welcome: "تَعَلَّمِ الكِتَابَةَ بِاللَّمْسِ، دُونَ النَّظَرِ إِلَى لَوْحَةِ المَفَاتِيحِ.",
  posture:
    "الجِلْسَةُ أَوَّلًا. لَا تَنْحَنِ نَحْوَ الشَّاشَةِ. اِجْلِسْ وَظَهْرُكَ مُسْتَقِيمٌ، وَالشَّاشَةُ بِمُسْتَوَى عَيْنَيْكَ، وَالمِرْفَقَانِ بِزَاوِيَةٍ قَائِمَةٍ، وَالقَدَمَانِ عَلَى الأَرْضِ.",
  zones:
    "لِكُلِّ إِصْبَعٍ مَفَاتِيحُهُ. الخِنْصَرُ، ثُمَّ البِنْصَرُ، ثُمَّ الوُسْطَى، ثُمَّ السَّبَّابَةُ. وَالإِبْهَامُ لِلْمَسَافَةِ.",
  "home-row":
    "ضَعْ سَبَّابَتَكَ اليُسْرَى عَلَى البَاءِ، وَاليُمْنَى عَلَى التَّاءِ. عَلَيْهِمَا نُتُوءٌ صَغِيرٌ تَعْرِفُهُ بِاللَّمْسِ. وَبَقِيَّةُ الأَصَابِعِ بِجَانِبِهِمَا.",
  reach: "يَتَحَرَّكُ إِصْبَعٌ وَاحِدٌ فَقَطْ إِلَى المِفْتَاحِ، ثُمَّ يَعُودُ إِلَى مَكَانِهِ.",
  typing: "الحَرْفُ الصَّحِيحُ يَظْهَرُ بِالأَخْضَرِ، وَالخَطَأُ بِالأَحْمَرِ. وَسُرْعَتُكَ وَدِقَّتُكَ فِي الزَّاوِيَةِ.",
  game: "وَبَيْنَ الدُّرُوسِ أَلْعَابٌ لِلتَّدْرِيبِ. اُكْتُبِ الحَرْفَ قَبْلَ أَنْ يَصِلَ البَالُونُ إِلَى الأَعْلَى.",
  advice:
    "نَصَائِحُ لِلْبِدَايَةِ: الدِّقَّةُ أَوَّلًا، وَالسُّرْعَةُ تَأْتِي مَعَ التَّمْرِينِ. لَا تَنْظُرْ إِلَى لَوْحَةِ المَفَاتِيحِ. أَعِدْ أَصَابِعَكَ إِلَى الصَّفِّ الأَوْسَطِ بَعْدَ كُلِّ حَرْفٍ. وَتَدَرَّبْ قَلِيلًا كُلَّ يَوْمٍ.",
  outro: "هَيَّا نَبْدَأُ بِالبَاءِ وَالتَّاءِ.",
};

const DIACRITICS = /[ً-ْٰ]/g;

export function captionOf(scene: IntroScene): string {
  return NARRATION[scene].replace(DIACRITICS, "");
}

export const INTRO_FPS = 30;
export const INTRO_WIDTH = 1280;
export const INTRO_HEIGHT = 720;
export const TRANSITION_FRAMES = 15;

const ESTIMATED_CHARS_PER_SECOND = 11;
const SCENE_PADDING_SECONDS = 1;

interface NarrationTiming {
  seconds: number;
  file: string;
}

const NARRATION_TIMINGS: Partial<Record<IntroScene, NarrationTiming>> = timings;

export function narrationFile(scene: IntroScene): string | undefined {
  return NARRATION_TIMINGS[scene]?.file;
}

export function sceneFrames(scene: IntroScene): number {
  const spoken =
    NARRATION_TIMINGS[scene]?.seconds ??
    captionOf(scene).length / ESTIMATED_CHARS_PER_SECOND;
  return Math.ceil((spoken + SCENE_PADDING_SECONDS) * INTRO_FPS);
}

export function sceneStart(scene: IntroScene): number {
  const index = INTRO_SCENES.indexOf(scene);
  const before = INTRO_SCENES.slice(0, index).reduce(
    (sum, entry) => sum + sceneFrames(entry),
    0,
  );
  return before - index * TRANSITION_FRAMES;
}

export function introFrames(): number {
  const last = INTRO_SCENES[INTRO_SCENES.length - 1];
  return sceneStart(last) + sceneFrames(last);
}
