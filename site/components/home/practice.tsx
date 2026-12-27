"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import {
  ARABIC_101_ROWS,
  type Finger,
  type KeyDef,
  type KeyRow,
} from "@/lib/keyboard/layout";
import { FINGER_GROUPS, type FingerGroup, groupOf } from "@/lib/keyboard/zones";
import styles from "./practice.module.css";
import { usePractice } from "./use-practice";

const FINGER_NAMES: Readonly<Record<Finger, string>> = {
  "left-pinky": "left little finger",
  "left-ring": "left ring finger",
  "left-middle": "left middle finger",
  "left-index": "left index finger",
  "right-index": "right index finger",
  "right-middle": "right middle finger",
  "right-ring": "right ring finger",
  "right-pinky": "right little finger",
  thumb: "thumb",
};

const GROUP_NAMES: Readonly<Record<FingerGroup, string>> = {
  pinky: "Little",
  ring: "Ring",
  middle: "Middle",
  index: "Index",
  thumb: "Thumb",
};

// Widths of the keys without a letter, so every row is 15 keys wide.
const ROW_EDGES: Readonly<Record<KeyRow, readonly [number, number]>> = {
  number: [0, 2],
  top: [1.5, 1.5],
  home: [1.75, 2.25],
  bottom: [2.25, 2.75],
  space: [4, 5],
};

// The index fingers find these two by touch.
const BUMPS: ReadonlySet<string> = new Set(["KeyF", "KeyJ"]);

function letterState(index: number, typed: number) {
  if (index < typed) {
    return "typed";
  }
  return index === typed ? "next" : "waiting";
}

interface KeycapProps {
  keyDef: KeyDef;
  isNext: boolean;
  isPressed: boolean;
  onPress: (key: KeyDef) => void;
}

function Keycap({ keyDef, isNext, isPressed, onPress }: KeycapProps) {
  const { label, base, finger, width, code } = keyDef;
  return (
    <button
      type="button"
      tabIndex={-1}
      className={styles.key}
      style={{ flexGrow: width }}
      data-finger={groupOf(finger)}
      data-next={isNext || undefined}
      data-pressed={isPressed || undefined}
      data-bump={BUMPS.has(code) || undefined}
      aria-label={base === " " ? "Space" : base}
      onMouseDown={(event) => event.preventDefault()}
      onClick={() => onPress(keyDef)}
    >
      {label !== base && <span className={styles.latin}>{label}</span>}
      <span className={styles.arabic} lang="ar">
        {base}
      </span>
    </button>
  );
}

function useOnScreen() {
  const ref = useRef<HTMLDivElement>(null);
  const [isOnScreen, setOnScreen] = useState(false);
  useEffect(() => {
    if (ref.current === null) {
      return;
    }
    const observer = new IntersectionObserver(([entry]) =>
      setOnScreen(entry?.isIntersecting ?? false),
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  return { ref, isOnScreen };
}

export function Practice({ children }: { children: ReactNode }) {
  const { ref, isOnScreen } = useOnScreen();
  const { word, typed, pressed, wrong, next, press } = usePractice(isOnScreen);
  const isDone = typed === word.arabic.length;
  const nextName = isDone ? "the space bar" : next?.base;

  return (
    <section className={styles.practice} aria-label="Try typing in Arabic">
      <div className={styles.top}>
        {children}
        <div className={styles.word}>
          <p className="sr-only" lang="ar">
            {word.arabic}
          </p>
          <p className={styles.letters} lang="ar" dir="rtl" aria-hidden="true">
            {[...word.arabic].map((letter, index) => (
              <span
                // biome-ignore lint/suspicious/noArrayIndexKey: a letter can repeat, and its place in the word never changes
                key={index}
                data-state={letterState(index, typed)}
                data-finger={next && groupOf(next.finger)}
              >
                {letter}
              </span>
            ))}
          </p>
          <p className={styles.meaning}>{word.meaning}</p>
          <p className={styles.hint} aria-live="polite">
            {wrong ? "Not that one. " : ""}
            Press <b lang="ar">{nextName}</b> with your{" "}
            {next && FINGER_NAMES[next.finger]}.
          </p>
        </div>
      </div>
      <div ref={ref} className={styles.case}>
        <div className={styles.keys}>
          {ARABIC_101_ROWS.map((row) => {
            const rowName = row[0]?.row ?? "number";
            const [before, after] = ROW_EDGES[rowName];
            return (
              <div key={rowName} className={styles.row} data-row={rowName}>
                {before > 0 && (
                  <span className={styles.blank} style={{ flexGrow: before }} />
                )}
                {row.map((keyDef) => (
                  <Keycap
                    key={keyDef.code}
                    keyDef={keyDef}
                    isNext={keyDef === next}
                    isPressed={keyDef === pressed}
                    onPress={press}
                  />
                ))}
                <span className={styles.blank} style={{ flexGrow: after }} />
              </div>
            );
          })}
        </div>
        <ul className={styles.fingers} aria-label="Finger colours">
          {FINGER_GROUPS.map((group) => (
            <li key={group} data-finger={group}>
              {GROUP_NAMES[group]}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
