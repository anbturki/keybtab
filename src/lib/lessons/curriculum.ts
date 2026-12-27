import type { Localized } from "@/lib/i18n/languages";
import { POSTURE_TEXTS, SENTENCES, WORDS } from "./corpus";
import { joinDisplay } from "./display";
import type { Lesson, Stage } from "./types";

const SPACE = " ";
const HARAKAT = new Set(Array.from("ًٌٍَُِّْ"));
const ARABIC_LETTER = /[ء-ي]/;
const LINE_LIMIT = 30;
const CARD_COUNT = 7;
const TEST_SENTENCES = 6;

type Spec =
  | {
      kind: "learn" | "review" | "practice";
      chars: readonly string[];
      title?: Localized;
    }
  | { kind: "space" }
  | {
      kind: "summary" | "hand" | "words";
      title: Localized;
      chars?: readonly string[];
    }
  | { kind: "posture"; title: Localized; text: string }
  | { kind: "play"; title: Localized; chars: readonly string[] }
  | { kind: "video"; title: Localized };

interface StagePlan {
  id: string;
  title: Localized;
  summary: Localized;
  specs: readonly Spec[];
}

function letters(text: string): string[] {
  return Array.from(text);
}

function learnPair(chars: readonly string[], title?: Localized): Spec[] {
  return [
    { kind: "learn", chars, title },
    { kind: "review", chars },
    { kind: "practice", chars },
  ];
}

const HOME_ROW: StagePlan = {
  id: "home-row",
  title: { ar: "الصف الأوسط", en: "Home row" },
  summary: {
    ar: "ضع أصابعك على الصف الأوسط وتعلم الحروف الأساسية واحدا تلو الآخر",
    en: "Rest your fingers on the home row and learn the basic letters one by one",
  },
  specs: [
    { kind: "learn", chars: ["ب", "ت"] },
    { kind: "space" },
    { kind: "review", chars: ["ب", "ت"] },
    ...learnPair(["ي", "ن"]),
    {
      kind: "play",
      title: { ar: "لعبة: ب ت ي ن", en: "Game: ب ت ي ن" },
      chars: letters("بتين"),
    },
    ...learnPair(["س", "م"]),
    { kind: "learn", chars: ["ش", "ك"] },
    { kind: "review", chars: ["ش", "ك"] },
    {
      kind: "summary",
      title: { ar: "أول ٨ مفاتيح", en: "First 8 keys" },
      chars: letters("شسيبتنمك"),
    },
    {
      kind: "hand",
      title: { ar: "الصف الأوسط: اليد اليسرى", en: "Home row: left hand" },
      chars: letters("شسيب"),
    },
    {
      kind: "hand",
      title: { ar: "الصف الأوسط: اليد اليمنى", en: "Home row: right hand" },
      chars: letters("تنمك"),
    },
    {
      kind: "play",
      title: { ar: "لعبة: أول ٨ مفاتيح", en: "Game: first 8 keys" },
      chars: letters("شسيبتنمك"),
    },
    ...learnPair(["ل", "ا"]),
    ...learnPair(["ط"]),
    {
      kind: "summary",
      title: { ar: "مراجعة الصف الأوسط", en: "Home row review" },
      chars: letters("شسيبلاتنمكط"),
    },
    { kind: "words", title: { ar: "كلمات الصف الأوسط", en: "Home row words" } },
    {
      kind: "words",
      title: { ar: "كلمات الصف الأوسط ٢", en: "Home row words 2" },
    },
    {
      kind: "play",
      title: { ar: "العب بالصف الأوسط", en: "Play with the home row" },
      chars: letters("شسيبلاتنمكط"),
    },
  ],
};

const TOP_ROW: StagePlan = {
  id: "top-row",
  title: { ar: "الصف العلوي", en: "Top row" },
  summary: {
    ar: "مد أصابعك إلى الأعلى ثم عد إلى الصف الأوسط",
    en: "Reach up, then return to the home row",
  },
  specs: [
    ...learnPair(["ق", "ع"]),
    ...learnPair(["ث", "ه"]),
    {
      kind: "play",
      title: { ar: "لعبة: قعثه", en: "Game: ق ع ث ه" },
      chars: letters("قعثه"),
    },
    {
      kind: "posture",
      title: { ar: "اجلس بشكل مستقيم", en: "Sit up straight" },
      text: POSTURE_TEXTS[0],
    },
    {
      kind: "summary",
      title: {
        ar: "مراجعة: الصف الأوسط + قعثه",
        en: "Review: home row + ق ع ث ه",
      },
      chars: letters("شسيبلاتنمكطقعثه"),
    },
    ...learnPair(["ص", "خ"]),
    ...learnPair(["ض", "غ"]),
    {
      kind: "play",
      title: { ar: "لعبة: ٦ مفاتيح علوية", en: "Game: 6 top keys" },
      chars: letters("قعثهصخ"),
    },
    ...learnPair(["ح", "ف"]),
    ...learnPair(["ج", "د"]),
    {
      kind: "posture",
      title: {
        ar: "فكر في الكلمات وليس في الأصابع",
        en: "Think in words, not fingers",
      },
      text: POSTURE_TEXTS[1],
    },
    {
      kind: "hand",
      title: { ar: "الصف العلوي: اليد اليسرى", en: "Top row: left hand" },
      chars: letters("ضصثقف"),
    },
    {
      kind: "hand",
      title: { ar: "الصف العلوي: اليد اليمنى", en: "Top row: right hand" },
      chars: letters("غعهخحجد"),
    },
    {
      kind: "summary",
      title: {
        ar: "مراجعة: الصف الأوسط + الصف العلوي",
        en: "Review: home row + top row",
      },
      chars: letters("شسيبلاتنمكطضصثقفغعهخحجد"),
    },
    { kind: "words", title: { ar: "كلمات الصف العلوي", en: "Top row words" } },
    {
      kind: "words",
      title: { ar: "كلمات الصف العلوي ٢", en: "Top row words 2" },
    },
    {
      kind: "play",
      title: { ar: "العب بالصف العلوي", en: "Play with the top row" },
      chars: letters("ضصثقفغعهخحجد"),
    },
  ],
};

const BOTTOM_ROW: StagePlan = {
  id: "bottom-row",
  title: { ar: "الصف السفلي", en: "Bottom row" },
  summary: {
    ar: "الحروف الأقل استخداما في الصف السفلي",
    en: "The less common letters on the bottom row",
  },
  specs: [
    ...learnPair(["ر", "ة"]),
    ...learnPair(["ؤ", "و"]),
    ...learnPair(["ء", "ز"]),
    ...learnPair(["ئ", "ظ"]),
    ...learnPair(["لا", "ى"], { ar: "مفتاحا لا و ى", en: "Keys لا and ى" }),
    {
      kind: "hand",
      title: { ar: "الصف السفلي: اليد اليسرى", en: "Bottom row: left hand" },
      chars: letters("ئءؤر"),
    },
    {
      kind: "hand",
      title: { ar: "الصف السفلي: اليد اليمنى", en: "Bottom row: right hand" },
      chars: letters("ىةوزظ"),
    },
    {
      kind: "summary",
      title: { ar: "مراجعة الحروف كلها", en: "Review every letter" },
      chars: letters("شسيبلاتنمكطضصثقفغعهخحجدئءؤرىةوزظ"),
    },
    {
      kind: "words",
      title: { ar: "كلمات بكل الحروف", en: "Words with every letter" },
    },
    {
      kind: "words",
      title: { ar: "كلمات بكل الحروف ٢", en: "Words with every letter 2" },
    },
    {
      kind: "play",
      title: { ar: "العب بالصف السفلي", en: "Play with the bottom row" },
      chars: letters("رةؤوءزئظ"),
    },
  ],
};

const HAMZA: StagePlan = {
  id: "hamza",
  title: { ar: "الهمزات", en: "Hamza" },
  summary: { ar: "استخدم Shift لكتابة الهمزات", en: "Use Shift to type hamza" },
  specs: [
    ...learnPair(["أ", "إ", "آ"], { ar: "مفاتيح الهمزات", en: "Hamza keys" }),
    { kind: "words", title: { ar: "كلمات بالهمزات", en: "Words with hamza" } },
  ],
};

const HARAKAT_STAGE: StagePlan = {
  id: "harakat",
  title: { ar: "الحركات", en: "Vowel marks" },
  summary: {
    ar: "الفتحة والضمة والكسرة والتنوين والسكون والشدة",
    en: "Fatha, damma, kasra, tanween, sukun and shadda",
  },
  specs: [
    ...learnPair(["َ", "ُ", "ِ"], {
      ar: "الفتحة والضمة والكسرة",
      en: "Fatha, damma and kasra",
    }),
    ...learnPair(["ً", "ٌ", "ٍ"], { ar: "التنوين", en: "Tanween" }),
    ...learnPair(["ْ", "ّ"], { ar: "السكون والشدة", en: "Sukun and shadda" }),
  ],
};

const SYMBOLS: StagePlan = {
  id: "symbols",
  title: { ar: "الأرقام وعلامات الترقيم", en: "Numbers and punctuation" },
  summary: {
    ar: "الفاصلة والفاصلة المنقوطة وعلامة الاستفهام والأرقام",
    en: "The comma, semicolon, question mark and digits",
  },
  specs: [
    ...learnPair(["،", "؛", "؟"], { ar: "علامات الترقيم", en: "Punctuation" }),
    ...learnPair(["1", "2"]),
    ...learnPair(["3", "4"]),
    ...learnPair(["5", "6"]),
    ...learnPair(["7", "8"]),
    ...learnPair(["9", "0"]),
  ],
};

const INTRO: StagePlan = {
  id: "intro",
  title: { ar: "مقدمة", en: "Introduction" },
  summary: {
    ar: "تعرف على الجلسة الصحيحة ووضع الأصابع قبل أول درس",
    en: "How to sit and where your fingers go, before the first lesson",
  },
  specs: [{ kind: "video", title: { ar: "كيف تبدأ", en: "How to start" } }],
};

const KEY_STAGES: readonly StagePlan[] = [
  INTRO,
  HOME_ROW,
  TOP_ROW,
  BOTTOM_ROW,
  HAMZA,
  HARAKAT_STAGE,
  SYMBOLS,
];

function hashString(value: string): number {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function createRandom(seed: string): () => number {
  let state = hashString(seed);
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
}

function pick<T>(items: readonly T[], random: () => number): T {
  return items[Math.floor(random() * items.length)];
}

function shuffle<T>(items: readonly T[], random: () => number): T[] {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(random() * (index + 1));
    [copy[index], copy[swap]] = [copy[swap], copy[index]];
  }
  return copy;
}

function isHaraka(char: string): boolean {
  return HARAKAT.has(char);
}

function arabicLettersOf(known: ReadonlySet<string>): string[] {
  return [...known].filter((char) => ARABIC_LETTER.test(char));
}

function joinLine(tokens: readonly string[], maxLength: number): string {
  const line: string[] = [];
  let length = 0;
  for (const token of tokens) {
    const added = token.length + (line.length > 0 ? 1 : 0);
    if (length + added > maxLength) {
      break;
    }
    line.push(token);
    length += added;
  }
  return line.join(SPACE);
}

function pseudoWord(pool: readonly string[], random: () => number): string {
  const length = 2 + Math.floor(random() * 4);
  return Array.from({ length }, () => pick(pool, random)).join("");
}

function markedWord(
  base: readonly string[],
  marks: readonly string[],
  random: () => number,
): string {
  const length = 2 + Math.floor(random() * 3);
  return Array.from(
    { length },
    () => `${pick(base, random)}${pick(marks, random)}`,
  ).join("");
}

function usableWords(known: ReadonlySet<string>): string[] {
  return WORDS.filter((word) => letters(word).every((char) => known.has(char)));
}

function usableSentences(known: ReadonlySet<string>): string[] {
  return SENTENCES.filter((sentence) =>
    letters(sentence).every((char) => char === SPACE || known.has(char)),
  );
}

function cardRun(char: string, count: number): string {
  return char.repeat(Math.max(1, Math.floor(count / letters(char).length)));
}

const AND: Localized = { ar: " و ", en: " and " };
const REVIEW: Localized = { ar: "مراجعة", en: "Review" };
const PRACTICE: Localized = { ar: "تدريب", en: "Practice" };

function lettersTitle(chars: readonly string[]): Localized {
  return { ar: joinDisplay(chars, AND.ar), en: joinDisplay(chars, AND.en) };
}

function learnTitle(chars: readonly string[]): Localized {
  const names = lettersTitle(chars);
  return {
    ar: `${chars.length === 2 ? "مفتاحا" : "مفتاح"} ${names.ar}`,
    en: `${chars.length === 1 ? "Key" : "Keys"} ${names.en}`,
  };
}

function prefixed(prefix: Localized, title: Localized): Localized {
  return {
    ar: `${prefix.ar}: ${title.ar}`,
    en: `${prefix.en}: ${title.en}`,
  };
}

function learnSteps(
  chars: readonly string[],
  base: readonly string[],
  random: () => number,
): string[] {
  if (chars.every(isHaraka)) {
    const single = chars.map((mark) =>
      Array.from({ length: 5 }, () => `${pick(base, random)}${mark}`).join(""),
    );
    const mixed = Array.from({ length: 2 }, () =>
      Array.from(
        { length: 5 },
        () => `${pick(base, random)}${pick(chars, random)}`,
      ).join(""),
    );
    return [...single, ...mixed];
  }
  if (chars.length === 1) {
    return [cardRun(chars[0], CARD_COUNT), cardRun(chars[0], CARD_COUNT)];
  }
  const pairs = chars.map((char, index) => {
    const next = chars[(index + 1) % chars.length];
    return `${cardRun(char, 4)}${cardRun(next, 3)}`;
  });
  const mixed = Array.from({ length: 2 }, () =>
    Array.from({ length: CARD_COUNT }, () => pick(chars, random)).join(""),
  );
  return [...pairs, ...mixed];
}

function drillLines(
  focus: readonly string[],
  known: ReadonlySet<string>,
  random: () => number,
  lineCount: number,
  tokensPerLine: number,
  wordShare: number,
): string[] {
  const marks = focus.filter(isHaraka);
  const base = arabicLettersOf(known);
  const words = usableWords(known).filter((word) =>
    letters(word).some((char) => focus.includes(char)),
  );
  const extras = Array.from({ length: focus.length }, () =>
    pick(base.length > 0 ? base : focus, random),
  );
  const pool = [...focus, ...focus, ...extras];
  return Array.from({ length: lineCount }, () => {
    const tokens = Array.from({ length: tokensPerLine }, () => {
      if (marks.length > 0) {
        return markedWord(base, marks, random);
      }
      const useWord = words.length >= 4 && random() < wordShare;
      return useWord ? pick(words, random) : pseudoWord(pool, random);
    });
    return joinLine(tokens, LINE_LIMIT);
  });
}

interface LessonDraft {
  title: Localized;
  steps: readonly string[];
  newChars: readonly string[];
}

function wordSteps(known: ReadonlySet<string>, random: () => number): string[] {
  const shuffled = shuffle(usableWords(known), random);
  return [0, 1, 2, 3, 4]
    .map((step) => joinLine(shuffled.slice(step * 6, step * 6 + 8), 38))
    .filter((step) => step.length > 0);
}

function draftFor(
  spec: Spec,
  known: ReadonlySet<string>,
  stageId: string,
  index: number,
): LessonDraft {
  const random = createRandom(`${stageId}.${index}`);
  switch (spec.kind) {
    case "learn":
      return {
        title: spec.title ?? learnTitle(spec.chars),
        steps: learnSteps(spec.chars, arabicLettersOf(known), random),
        newChars: spec.chars,
      };
    case "space": {
      const pool = arabicLettersOf(known);
      const steps = Array.from({ length: 4 }, () =>
        joinLine(
          Array.from({ length: 8 }, () => pseudoWord(pool, random)),
          LINE_LIMIT,
        ),
      );
      return {
        title: { ar: "مفتاح المسافة", en: "The space bar" },
        steps,
        newChars: [SPACE],
      };
    }
    case "review":
      return {
        title: prefixed(REVIEW, spec.title ?? lettersTitle(spec.chars)),
        steps: drillLines(spec.chars, known, random, 4, 6, 0.25),
        newChars: [],
      };
    case "practice":
      return {
        title: prefixed(PRACTICE, spec.title ?? lettersTitle(spec.chars)),
        steps: drillLines(spec.chars, known, random, 5, 8, 0.5),
        newChars: [],
      };
    case "summary":
    case "hand":
      return {
        title: spec.title,
        steps: drillLines(spec.chars ?? [...known], known, random, 5, 8, 0.7),
        newChars: [],
      };
    case "words":
      return {
        title: spec.title,
        steps: wordSteps(known, random),
        newChars: [],
      };
    case "posture":
      return { title: spec.title, steps: [spec.text], newChars: [] };
    case "play":
      return {
        title: spec.title,
        steps: [spec.chars.join("")],
        newChars: [],
      };
    case "video":
      return { title: spec.title, steps: [], newChars: [] };
  }
}

function buildStage(
  plan: StagePlan,
  known: Set<string>,
  startOrder: number,
): Stage {
  const lessons = plan.specs.map((spec, index): Lesson => {
    if (spec.kind === "learn") {
      for (const char of spec.chars) {
        for (const part of letters(char)) {
          known.add(part);
        }
      }
    }
    if (spec.kind === "space") {
      known.add(SPACE);
    }
    const draft = draftFor(spec, known, plan.id, index);
    return {
      id: `${plan.id}-${String(index + 1).padStart(2, "0")}`,
      stageId: plan.id,
      kind: spec.kind,
      title: draft.title,
      steps: draft.steps,
      newChars: draft.newChars,
      knownChars: [...known],
      gameChars: spec.kind === "play" ? spec.chars : undefined,
      order: startOrder + index,
    };
  });
  return { id: plan.id, title: plan.title, summary: plan.summary, lessons };
}

interface PracticeStagePlan {
  id: string;
  title: Localized;
  summary: Localized;
  kind: "words" | "sentences" | "test";
  count: number;
  titleFor: (n: number) => Localized;
  stepsFor: (random: () => number) => string[];
  orderFor: (n: number) => number;
}

function buildPracticeStages(
  known: ReadonlySet<string>,
  startOrder: number,
): Stage[] {
  const sentences = usableSentences(known);
  const knownChars = [...known];
  const plans: PracticeStagePlan[] = [
    {
      id: "words",
      title: { ar: "الكلمات", en: "Words" },
      summary: {
        ar: "اكتب كلمات عربية حقيقية من كل الحروف التي تعلمتها",
        en: "Type real Arabic words with every letter you have learned",
      },
      kind: "words",
      count: 12,
      titleFor: (n) => ({ ar: `كلمات ${n}`, en: `Words ${n}` }),
      stepsFor: (random) => wordSteps(known, random),
      orderFor: (n) => startOrder + n,
    },
    {
      id: "sentences",
      title: { ar: "الجمل", en: "Sentences" },
      summary: {
        ar: "جمل وأمثال وعبارات يومية",
        en: "Sentences, proverbs and everyday phrases",
      },
      kind: "sentences",
      count: 14,
      titleFor: (n) => ({ ar: `جمل ${n}`, en: `Sentences ${n}` }),
      stepsFor: (random) => shuffle(sentences, random).slice(0, 4),
      orderFor: (n) => startOrder + 12 + n,
    },
    {
      id: "tests",
      title: { ar: "اختبارات السرعة", en: "Speed tests" },
      summary: {
        ar: "اكتب فقرة كاملة وقس سرعتك ودقتك",
        en: "Type a full passage and measure your speed and accuracy",
      },
      kind: "test",
      count: 6,
      titleFor: (n) => ({ ar: `اختبار السرعة ${n}`, en: `Speed test ${n}` }),
      stepsFor: (random) => [
        shuffle(sentences, random).slice(0, TEST_SENTENCES).join(SPACE),
      ],
      orderFor: (n) => n,
    },
  ];
  return plans.map((plan) => {
    const random = createRandom(`${plan.id}-stage`);
    const lessons = Array.from({ length: plan.count }, (_, index): Lesson => {
      const number = index + 1;
      return {
        id: `${plan.id}-${String(number).padStart(2, "0")}`,
        stageId: plan.id,
        kind: plan.kind,
        title: plan.titleFor(number),
        newChars: [],
        knownChars,
        steps: plan.stepsFor(random),
        order: plan.orderFor(number),
      };
    });
    return { id: plan.id, title: plan.title, summary: plan.summary, lessons };
  });
}

function buildCurriculum(): Stage[] {
  const known = new Set<string>();
  const stages: Stage[] = [];
  let order = 0;
  for (const plan of KEY_STAGES) {
    const stage = buildStage(plan, known, order);
    stages.push(stage);
    order += stage.lessons.length;
  }
  stages.push(...buildPracticeStages(known, order));
  return stages;
}

export const CURRICULUM: readonly Stage[] = buildCurriculum();

export const ALL_LESSONS: readonly Lesson[] = CURRICULUM.flatMap(
  (stage) => stage.lessons,
);

export const STAGE_IDS = CURRICULUM.map((stage) => stage.id);
export const LESSON_IDS = ALL_LESSONS.map((lesson) => lesson.id);
export const GAME_IDS = ALL_LESSONS.filter(
  (lesson) => lesson.kind === "play",
).map((lesson) => lesson.id);
