import type { ReactNode } from "react";
import { BalloonShape } from "@/components/games/balloon";
import {
  goalReaches,
  HandsKeyboardView,
} from "@/components/keyboard/hands-keyboard-view";
import { Keycap } from "@/components/lesson-ui/primitives";
import { TypedText } from "@/components/lesson-ui/typed-text";
import { BALLOON_COLORS } from "@/lib/games/balloons";
import { ARABIC_101_KEYS, strokeForChar } from "@/lib/keyboard/layout";
import { ALL_LESSONS } from "@/lib/lessons/curriculum";
import { LessonTiles } from "./lesson-tiles";
import { Canvas, CardFooter } from "./parts";

export const CAROUSEL_CARDS = [
  "hook",
  "search",
  "built",
  "hands",
  "path",
  "games",
] as const;
export type CarouselCard = (typeof CAROUSEL_CARDS)[number];

const ALL_CODES: ReadonlySet<string> = new Set(
  ARABIC_101_KEYS.map((keyDef) => keyDef.code),
);
const TILE_IDS = [
  "home-row-01",
  "home-row-03",
  "home-row-07",
  "home-row-14",
  "words-01",
  "tests-01",
] as const;

function Keyboard({ char }: { char: string | undefined }) {
  const target = char === undefined ? undefined : strokeForChar(char);
  return (
    <HandsKeyboardView
      target={target}
      reaches={goalReaches(target)}
      labeledCodes={ALL_CODES}
      showHands
      className="w-full"
    />
  );
}

function Headline({ children }: { children: ReactNode }) {
  return (
    <h1 className="text-[76px] leading-[1.25] font-extrabold tracking-tight">
      {children}
    </h1>
  );
}

function Body({ children }: { children: ReactNode }) {
  return <p className="text-ink-soft text-[40px] leading-[1.6]">{children}</p>;
}

function Card({ page, children }: { page: number; children: ReactNode }) {
  return (
    <Canvas>
      <div className="flex size-full flex-col gap-10 px-20 pt-24 pb-40">
        {children}
      </div>
      <CardFooter page={page} total={CAROUSEL_CARDS.length} />
    </Canvas>
  );
}

function HookCard() {
  return (
    <>
      <Headline>بكتب إنجليزي من غير ما أبص على الكيبورد.</Headline>
      <p className="text-bad text-[64px] font-extrabold">
        لكن معرفش أعمل ده بالعربي.
      </p>
      <div className="mt-auto">
        <Keyboard char={undefined} />
      </div>
    </>
  );
}

function SearchCard() {
  return (
    <>
      <Headline>الفترة دي بكتب عربي كتير.</Headline>
      <Body>
        دورت على طريقة عربي أتعلم بيها الكتابة من غير ما أبص، وأتمرن عليها كل
        يوم.
      </Body>
      <div className="border-line mt-auto rounded-[36px] border-[3px] border-dashed bg-white px-12 py-14 text-center">
        <p className="text-ink-faint text-[48px] font-bold">
          ملقتش حاجة مناسبة.
        </p>
      </div>
    </>
  );
}

const BUILT_DEMO = "نبدأ بخطوة صغيرة";

function BuiltCard() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-20 text-center">
      <Headline>فعملت حاجة سريعة بكلود.</Headline>
      <TypedText
        text={BUILT_DEMO}
        index={Math.ceil(BUILT_DEMO.length / 2)}
        hasError={false}
        size="poster"
      />
    </div>
  );
}

function HandsCard() {
  return (
    <>
      <span className="bg-brand-wash text-brand-deep self-start rounded-full px-8 py-3 text-[34px] font-bold">
        كل حرف بصباعه
      </span>
      <Headline>إيدين على الشاشة بتوريك تدوس بأنهي صباع.</Headline>
      <div className="mt-auto flex items-center gap-6 text-[44px] text-[#3d4450]">
        اكتب
        <span className="scale-[1.4] px-4">
          <Keycap size="md">ي</Keycap>
        </span>
        بالوسطى الشمال
      </div>
      <Keyboard char="ي" />
    </>
  );
}

function PathCard() {
  return (
    <>
      <Headline>من الصف الأوسط لحد الجمل واختبارات السرعة.</Headline>
      <Body>
        {ALL_LESSONS.length} درس بالترتيب، كل درس بيبني على اللي قبله.
      </Body>
      <div className="mt-auto">
        <LessonTiles ids={TILE_IDS} />
      </div>
    </>
  );
}

const BALLOONS = [
  ["ب", 14, 62],
  ["ت", 38, 44],
  ["ي", 62, 66],
  ["ن", 84, 40],
] as const;

function GamesCard() {
  return (
    <>
      <Headline>وفيه ألعاب بين الدروس.</Headline>
      <Body>اكتب الحرف قبل ما البالونة توصل فوق.</Body>
      <div className="relative mt-auto h-[620px] overflow-hidden rounded-[40px] bg-[#e3f2fa]">
        {BALLOONS.map(([char, x, y], index) => (
          <div
            key={char}
            className="absolute h-[250px] w-[160px] -translate-x-1/2 -translate-y-1/2"
            style={{ left: `${x}%`, top: `${y}%` }}
          >
            <BalloonShape
              color={BALLOON_COLORS[(index * 2) % BALLOON_COLORS.length]}
              char={char}
            />
          </div>
        ))}
      </div>
    </>
  );
}

const CARD_VIEWS: Record<CarouselCard, () => ReactNode> = {
  hook: HookCard,
  search: SearchCard,
  built: BuiltCard,
  hands: HandsCard,
  path: PathCard,
  games: GamesCard,
};

export type CarouselProps = {
  card: CarouselCard;
};

export function CarouselStill({ card }: CarouselProps) {
  const View = CARD_VIEWS[card];
  return (
    <Card page={CAROUSEL_CARDS.indexOf(card) + 1}>
      <View />
    </Card>
  );
}
