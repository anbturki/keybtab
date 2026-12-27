import type { ReactNode } from "react";
import {
  centerOf,
  KEY_RECTS,
  KEYBOARD_HEIGHT,
  KEYBOARD_WIDTH,
  type Point,
  SCENE_HEIGHT,
} from "@/lib/keyboard/geometry";
import {
  drawHand,
  FINGER_HOMES,
  HAND_SIDES,
  type HandArt,
  type HandSide,
  type Reaches,
} from "@/lib/keyboard/hand-art";
import {
  type Finger,
  HOME_ROW_CODES,
  type KeyStroke,
  keyForCode,
} from "@/lib/keyboard/layout";
import { type FingerGroup, groupOf, zoneFor } from "@/lib/keyboard/zones";
import { useMessages } from "@/lib/settings/store";

const BRAND = "var(--brand)";
const ACTIVE_FINGER = "var(--finger)";
const HAND_FILL = "var(--hand)";
const HAND_STROKE = "var(--hand-line)";
const NAIL_STROKE = "var(--hand-nail)";
const REST: Point = { x: 0, y: 0 };

export function restingReaches(): Reaches {
  const reaches = {} as Reaches;
  for (const home of FINGER_HOMES) {
    reaches[home.finger] = REST;
  }
  return reaches;
}

export function goalReaches(target: KeyStroke | undefined): Reaches {
  const reaches = restingReaches();
  const home = FINGER_HOMES.find(
    (entry) => entry.finger === target?.key.finger,
  );
  if (target === undefined || home === undefined) {
    return reaches;
  }
  const to = centerOf(target.key.code);
  const from = centerOf(home.homeCode);
  reaches[home.finger] = { x: to.x - from.x, y: to.y - from.y };
  return reaches;
}

function shiftCodeFor(finger: Finger): string {
  return finger.startsWith("left") ? "ShiftRight" : "ShiftLeft";
}

function highlightedCodes(target: KeyStroke | undefined): Set<string> {
  const codes = new Set<string>();
  if (target === undefined) {
    return codes;
  }
  codes.add(target.key.code);
  if (target.shift) {
    codes.add(shiftCodeFor(target.key.finger));
  }
  return codes;
}

function labelFor(code: string, target: KeyStroke | undefined): string {
  const keyDef = keyForCode(code);
  if (keyDef === undefined) {
    return "";
  }
  const isTargetKey = target?.key.code === code;
  return isTargetKey && target.shift ? keyDef.shift : keyDef.base.trim();
}

function activeStrokeFor(
  finger: Finger | undefined,
  hands: Record<HandSide, HandArt>,
): string | undefined {
  if (finger === undefined) {
    return undefined;
  }
  if (finger === "thumb") {
    return hands.right.thumbHighlight;
  }
  const home = FINGER_HOMES.find((entry) => entry.finger === finger);
  return home === undefined
    ? undefined
    : hands[home.side].fingerHighlight[finger];
}

interface KeyPaint {
  fill: string;
  fillOpacity: number;
  stroke: string;
}

function showsZone(
  finger: Finger | undefined,
  zones: boolean,
  visibleZones: ReadonlySet<FingerGroup> | undefined,
): finger is Finger {
  if (!zones || finger === undefined) {
    return false;
  }
  return visibleZones === undefined || visibleZones.has(groupOf(finger));
}

function keyPaint(
  code: string,
  highlighted: ReadonlySet<string>,
  zones: boolean,
  visibleZones: ReadonlySet<FingerGroup> | undefined,
): KeyPaint {
  if (highlighted.has(code)) {
    return { fill: BRAND, fillOpacity: 0.78, stroke: BRAND };
  }
  const finger = keyForCode(code)?.finger;
  if (showsZone(finger, zones, visibleZones)) {
    const zone = zoneFor(finger);
    return { fill: zone.fill, fillOpacity: 1, stroke: zone.line };
  }
  return { fill: "var(--key)", fillOpacity: 1, stroke: "var(--key-line)" };
}

export interface HandsKeyboardViewProps {
  target: KeyStroke | undefined;
  reaches: Reaches;
  labeledCodes: ReadonlySet<string>;
  showHands: boolean;
  zones?: boolean;
  visibleZones?: ReadonlySet<FingerGroup>;
  overlay?: ReactNode;
  className?: string;
}

export function HandsKeyboardView({
  target,
  reaches,
  labeledCodes,
  showHands,
  zones = false,
  visibleZones,
  overlay,
  className,
}: HandsKeyboardViewProps) {
  const { lesson } = useMessages();
  const highlighted = highlightedCodes(target);
  const showHalo = target !== undefined && target.key.finger !== "thumb";
  const targetCenter =
    target === undefined ? undefined : centerOf(target.key.code);

  const hands = {} as Record<HandSide, HandArt>;
  for (const side of HAND_SIDES) {
    hands[side] = drawHand(side, reaches);
  }
  const activeStroke = activeStrokeFor(target?.key.finger, hands);

  return (
    <svg
      role="img"
      aria-label={lesson.keyboardDrawing}
      viewBox={`0 0 ${KEYBOARD_WIDTH} ${showHands ? SCENE_HEIGHT : KEYBOARD_HEIGHT}`}
      className={className}
      preserveAspectRatio="xMidYMid meet"
    >
      <rect
        x={2}
        y={2}
        width={KEYBOARD_WIDTH - 4}
        height={KEYBOARD_HEIGHT - 4}
        rx={18}
        fill="var(--board)"
        stroke="var(--board-line)"
        strokeWidth={2}
      />
      {KEY_RECTS.map((rect) => {
        const paint = keyPaint(rect.code, highlighted, zones, visibleZones);
        return (
          <rect
            key={rect.code}
            x={rect.x}
            y={rect.y}
            width={rect.width}
            height={rect.height}
            rx={6}
            fill={paint.fill}
            fillOpacity={paint.fillOpacity}
            stroke={paint.stroke}
            strokeWidth={1.5}
          />
        );
      })}
      {showHalo && targetCenter !== undefined ? (
        <>
          <circle
            cx={targetCenter.x}
            cy={targetCenter.y}
            r={58}
            fill={BRAND}
            opacity={0.1}
          />
          <circle
            cx={targetCenter.x}
            cy={targetCenter.y}
            r={40}
            fill={BRAND}
            opacity={0.12}
          />
        </>
      ) : null}
      {KEY_RECTS.map((rect) => {
        const isLabeled =
          labeledCodes.has(rect.code) ||
          highlighted.has(rect.code) ||
          HOME_ROW_CODES.some((code) => code === rect.code);
        const label = isLabeled ? labelFor(rect.code, target) : "";
        if (label === "") {
          return null;
        }
        const isTargetKey = target?.key.code === rect.code;
        return (
          <text
            key={rect.code}
            x={rect.x + rect.width / 2}
            y={rect.y + rect.height / 2}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={30}
            fill={isTargetKey ? "#ffffff" : "var(--key-ink)"}
          >
            {label}
          </text>
        );
      })}
      {showHands ? (
        <g strokeLinecap="round" strokeLinejoin="round">
          {HAND_SIDES.map((side) => (
            <path
              key={`${side}-fill`}
              d={hands[side].fill}
              fill={HAND_FILL}
              fillOpacity={0.4}
              stroke="none"
            />
          ))}
          {HAND_SIDES.map((side) => (
            <path
              key={`${side}-lines`}
              d={hands[side].lines}
              fill="none"
              stroke={HAND_STROKE}
              strokeWidth={2.8}
            />
          ))}
          {HAND_SIDES.map((side) => (
            <path
              key={`${side}-nail`}
              d={hands[side].nail}
              fill="none"
              stroke={NAIL_STROKE}
              strokeWidth={1.8}
            />
          ))}
          {activeStroke === undefined ? null : (
            <path
              d={activeStroke}
              fill="none"
              stroke={ACTIVE_FINGER}
              strokeWidth={4}
            />
          )}
        </g>
      ) : null}
      {overlay}
    </svg>
  );
}
