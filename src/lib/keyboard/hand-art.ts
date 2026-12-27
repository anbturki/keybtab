import { type Point, SCENE_HEIGHT } from "@/lib/keyboard/geometry";
import type { Finger } from "@/lib/keyboard/layout";

export const HAND_SIDES = ["left", "right"] as const;
export type HandSide = (typeof HAND_SIDES)[number];

export type TypingFinger = Exclude<Finger, "thumb">;

type Polyline = readonly Point[];

interface FingerSpec {
  finger: TypingFinger;
  homeCode: string;
  peak: Point;
  halfWidth: number;
  leftSide: Polyline;
  leftSideIsPalm: boolean;
}

interface ThumbSpec {
  outer: Polyline;
  peak: Point;
  inner: Polyline;
  nail: Polyline;
}

interface HandSpec {
  fingersLeftToRight: readonly FingerSpec[];
  rightEdge: Polyline;
  rightEdgeIsPalm: boolean;
  scaleCenterX: number;
  thumb: ThumbSpec;
}

function pts(...pairs: readonly [number, number][]): Polyline {
  return pairs.map(([x, y]) => ({ x, y }));
}

const WRIST_Y = SCENE_HEIGHT + 30;

const HANDS: Record<HandSide, HandSpec> = {
  left: {
    scaleCenterX: 262,
    fingersLeftToRight: [
      {
        finger: "left-pinky",
        homeCode: "KeyA",
        peak: { x: 169, y: 158 },
        halfWidth: 23,
        leftSideIsPalm: true,
        leftSide: pts(
          [136, 187],
          [112, 240],
          [88, 312],
          [66, 392],
          [58, 470],
          [50, 560],
          [14, WRIST_Y],
        ),
      },
      {
        finger: "left-ring",
        homeCode: "KeyS",
        peak: { x: 228, y: 155 },
        halfWidth: 26,
        leftSideIsPalm: false,
        leftSide: pts(
          [191, 177],
          [158, 222],
          [132, 275],
          [116, 330],
          [106, 352],
        ),
      },
      {
        finger: "left-middle",
        homeCode: "KeyD",
        peak: { x: 293, y: 154 },
        halfWidth: 26,
        leftSideIsPalm: false,
        leftSide: pts(
          [262, 175],
          [225, 212],
          [190, 270],
          [170, 322],
          [161, 346],
        ),
      },
      {
        finger: "left-index",
        homeCode: "KeyF",
        peak: { x: 358, y: 157 },
        halfWidth: 26,
        leftSideIsPalm: false,
        leftSide: pts([327, 197], [300, 245], [272, 295], [251, 341]),
      },
    ],
    rightEdge: pts([384, 197], [377, 240], [362, 300], [342, 356], [323, 386]),
    rightEdgeIsPalm: false,
    thumb: {
      outer: pts([346, 318], [340, 360], [335, 388], [324, 410], [316, 437]),
      peak: { x: 372, y: 294 },
      inner: pts(
        [398, 300],
        [395, 345],
        [402, 385],
        [396, 432],
        [382, 485],
        [366, 527],
        [330, 568],
        [282, 612],
        [246, 642],
        [234, WRIST_Y],
      ),
      nail: pts([383, 304], [389, 319], [384, 334]),
    },
  },
  right: {
    scaleCenterX: 645,
    fingersLeftToRight: [
      {
        finger: "right-index",
        homeCode: "KeyJ",
        peak: { x: 553, y: 157 },
        halfWidth: 26,
        leftSideIsPalm: false,
        leftSide: pts(
          [524, 190],
          [521, 250],
          [526, 330],
          [533, 410],
          [535, 460],
          [529, 496],
        ),
      },
      {
        finger: "right-middle",
        homeCode: "KeyK",
        peak: { x: 613, y: 149 },
        halfWidth: 26,
        leftSideIsPalm: false,
        leftSide: pts([581, 180], [585, 240], [593, 300], [611, 374]),
      },
      {
        finger: "right-ring",
        homeCode: "KeyL",
        peak: { x: 676, y: 153 },
        halfWidth: 26,
        leftSideIsPalm: false,
        leftSide: pts([642, 177], [662, 228], [673, 282], [683, 351]),
      },
      {
        finger: "right-pinky",
        homeCode: "Semicolon",
        peak: { x: 737, y: 163 },
        halfWidth: 23,
        leftSideIsPalm: false,
        leftSide: pts([705, 180], [726, 236], [737, 290], [740, 346]),
      },
    ],
    rightEdge: pts(
      [766, 190],
      [785, 245],
      [792, 310],
      [797, 400],
      [802, 490],
      [808, 580],
      [832, WRIST_Y],
    ),
    rightEdgeIsPalm: true,
    thumb: {
      outer: pts([514, 296], [521, 313], [524, 332]),
      peak: { x: 489, y: 279 },
      inner: pts(
        [464, 291],
        [474, 325],
        [477, 360],
        [475, 392],
        [479, 430],
        [490, 475],
        [500, 515],
        [530, 560],
        [570, 605],
        [604, 638],
        [614, WRIST_Y],
      ),
      nail: pts([476, 302], [470, 317], [475, 332]),
    },
  },
};

export interface FingerHome {
  finger: TypingFinger;
  side: HandSide;
  homeCode: string;
}

export const FINGER_HOMES: readonly FingerHome[] = HAND_SIDES.flatMap((side) =>
  HANDS[side].fingersLeftToRight.map((spec) => ({
    finger: spec.finger,
    side,
    homeCode: spec.homeCode,
  })),
);

const SCALE_ANCHOR_Y = 170;
const HAND_SCALE = { x: 0.92, y: 0.88 };
const PALM_FOLLOW = 0.12;
const PALM_EDGE_FALLOFF = 240;
const TUCK_DEPTH = 24;
const PALM_TOP_DEPTH = 44;
const HIGHLIGHT_LENGTH = 190;
const THUMB_HIGHLIGHT_LENGTH = 150;
const CURVE_HANDLE = 0.56;
const MOVED_THRESHOLD = 0.5;

function fmt(point: Point): string {
  return `${point.x.toFixed(1)} ${point.y.toFixed(1)}`;
}

function smooth(points: Polyline, withMove: boolean): string {
  let d = withMove ? `M ${fmt(points[0])}` : "";
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? p2;
    const c1 = { x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6 };
    const c2 = { x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6 };
    d += ` C ${fmt(c1)} ${fmt(c2)} ${fmt(p2)}`;
  }
  return d;
}

function tipCurve(from: Point, peak: Point, to: Point): string {
  const a1 = { x: from.x, y: from.y - (from.y - peak.y) * CURVE_HANDLE };
  const a2 = { x: peak.x - (peak.x - from.x) * CURVE_HANDLE, y: peak.y };
  const b1 = { x: peak.x + (to.x - peak.x) * CURVE_HANDLE, y: peak.y };
  const b2 = { x: to.x, y: to.y - (to.y - peak.y) * CURVE_HANDLE };
  return ` C ${fmt(a1)} ${fmt(a2)} ${fmt(peak)} C ${fmt(b1)} ${fmt(b2)} ${fmt(to)}`;
}

function lengthsOf(points: Polyline): number[] {
  const lengths = [0];
  for (let i = 1; i < points.length; i++) {
    const step = Math.hypot(
      points[i].x - points[i - 1].x,
      points[i].y - points[i - 1].y,
    );
    lengths.push(lengths[i - 1] + step);
  }
  return lengths;
}

function pointAt(points: Polyline, distance: number): Point {
  const lengths = lengthsOf(points);
  for (let i = 1; i < points.length; i++) {
    if (lengths[i] >= distance) {
      const t = (distance - lengths[i - 1]) / (lengths[i] - lengths[i - 1]);
      return {
        x: points[i - 1].x + (points[i].x - points[i - 1].x) * t,
        y: points[i - 1].y + (points[i].y - points[i - 1].y) * t,
      };
    }
  }
  return points[points.length - 1];
}

function truncated(points: Polyline, maxLength: number): Polyline {
  const end = lengthsOf(points).findIndex((length) => length >= maxLength);
  if (end === -1) {
    return points;
  }
  return [...points.slice(0, end), pointAt(points, maxLength)];
}

function startingAt(points: Polyline, distance: number): Polyline {
  const lengths = lengthsOf(points);
  const rest = points.filter((_, i) => lengths[i] > distance);
  return [pointAt(points, distance), ...rest];
}

function bent(
  points: Polyline,
  delta: Point,
  falloff: number | undefined,
): Polyline {
  const lengths = lengthsOf(points);
  const span = falloff ?? lengths[lengths.length - 1];
  return points.map((point, i) => {
    const weight = (1 - Math.min(lengths[i] / span, 1)) ** 2;
    return { x: point.x + delta.x * weight, y: point.y + delta.y * weight };
  });
}

function reversed(points: Polyline): Polyline {
  return [...points].reverse();
}

function withTop(points: Polyline, top: Point): Polyline {
  return [top, ...points.slice(1)];
}

export type Reaches = Record<TypingFinger, Point>;

export interface HandArt {
  fill: string;
  lines: string;
  nail: string;
  fingerHighlight: Partial<Record<TypingFinger, string>>;
  thumbHighlight: string;
}

interface PlacedFinger {
  spec: FingerSpec;
  peak: Point;
  tipRight: Point;
  left: Polyline;
  fullRight: Polyline;
  bend: Point;
  moved: boolean;
}

function isMoved(reach: Point): boolean {
  return Math.abs(reach.x) + Math.abs(reach.y) > MOVED_THRESHOLD;
}

function palmShift(hand: HandSpec, reaches: Reaches): Point {
  let x = 0;
  let y = 0;
  for (const spec of hand.fingersLeftToRight) {
    x += reaches[spec.finger].x;
    y += reaches[spec.finger].y;
  }
  return { x: x * PALM_FOLLOW, y: y * PALM_FOLLOW };
}

function placer(hand: HandSpec, palm: Point) {
  return (points: Polyline): Polyline =>
    points.map((p) => ({
      x: hand.scaleCenterX + (p.x - hand.scaleCenterX) * HAND_SCALE.x + palm.x,
      y: SCALE_ANCHOR_Y + (p.y - SCALE_ANCHOR_Y) * HAND_SCALE.y + palm.y,
    }));
}

function placeFingers(
  hand: HandSpec,
  reaches: Reaches,
  palm: Point,
): PlacedFinger[] {
  const place = placer(hand, palm);
  const placed: PlacedFinger[] = hand.fingersLeftToRight.map((spec) => {
    const peak = { x: spec.peak.x + palm.x, y: spec.peak.y + palm.y };
    const tipLeft = { x: peak.x - spec.halfWidth, y: peak.y + spec.halfWidth };
    const reach = reaches[spec.finger];
    return {
      spec,
      peak,
      tipRight: { x: peak.x + spec.halfWidth, y: peak.y + spec.halfWidth },
      left: withTop(place(spec.leftSide), tipLeft),
      fullRight: [],
      bend: { x: reach.x - palm.x, y: reach.y - palm.y },
      moved: isMoved(reach),
    };
  });
  const edge = place(hand.rightEdge);
  placed.forEach((finger, index) => {
    const nextLeft = placed[index + 1]?.left ?? edge;
    finger.fullRight = withTop(nextLeft, finger.tipRight);
  });
  return placed;
}

function placeThumb(hand: HandSpec, palm: Point): ThumbSpec {
  const place = placer(hand, palm);
  return {
    outer: place(hand.thumb.outer),
    inner: place(hand.thumb.inner),
    peak: place([hand.thumb.peak])[0],
    nail: place(hand.thumb.nail),
  };
}

function palmFill(
  side: HandSide,
  fingers: readonly PlacedFinger[],
  thumb: ThumbSpec,
  thumbFromInner: string,
): string {
  const palmLeft = startingAt(fingers[0].left, PALM_TOP_DEPTH);
  const palmRight = startingAt(
    fingers[fingers.length - 1].fullRight,
    PALM_TOP_DEPTH,
  );
  if (side === "right") {
    return ` ${thumbFromInner} L ${fmt(palmLeft[0])} L ${fmt(palmRight[0])}${smooth(palmRight, false)} Z`;
  }
  const outerBottom = thumb.outer[thumb.outer.length - 1];
  const thumbTip = tipCurve(thumb.outer[0], thumb.peak, thumb.inner[0]);
  return ` M ${fmt(palmLeft[palmLeft.length - 1])}${smooth(reversed(palmLeft), false)} L ${fmt(palmRight[0])}${smooth(palmRight, false)} L ${fmt(outerBottom)}${smooth(reversed(thumb.outer), false)}${thumbTip}${smooth(thumb.inner, false)} Z`;
}

export function drawHand(side: HandSide, reaches: Reaches): HandArt {
  const hand = HANDS[side];
  const palm = palmShift(hand, reaches);
  const fingers = placeFingers(hand, reaches, palm);
  const thumb = placeThumb(hand, palm);

  let lines = "";
  let fill = "";
  const fingerHighlight: Partial<Record<TypingFinger, string>> = {};

  fingers.forEach((finger, index) => {
    const next = fingers[index + 1];
    const isLast = next === undefined;
    let left = finger.left;
    let right = finger.fullRight;
    let peak = finger.peak;
    if (finger.moved) {
      const leftFalloff = finger.spec.leftSideIsPalm
        ? PALM_EDGE_FALLOFF
        : undefined;
      const rightFalloff =
        isLast && hand.rightEdgeIsPalm ? PALM_EDGE_FALLOFF : undefined;
      left = bent(left, finger.bend, leftFalloff);
      right = bent(right, finger.bend, rightFalloff);
      peak = { x: peak.x + finger.bend.x, y: peak.y + finger.bend.y };
    }
    const tip = tipCurve(left[0], peak, right[0]);

    lines += ` ${smooth(left, true)} M ${fmt(left[0])}${tip}`;
    if (isLast || finger.moved || next.moved) {
      lines += ` ${smooth(right, true)}`;
    } else {
      const tuckEnd = pointAt(next.left, TUCK_DEPTH);
      lines += ` Q ${fmt({ x: right[0].x, y: tuckEnd.y })} ${fmt(tuckEnd)}`;
    }

    fill += ` M ${fmt(left[left.length - 1])}${smooth(reversed(left), false)}${tip}${smooth(right, false)} Z`;

    const highlightLeft = truncated(left, HIGHLIGHT_LENGTH);
    const highlightRight = truncated(right, HIGHLIGHT_LENGTH);
    fingerHighlight[finger.spec.finger] =
      `${smooth(highlightLeft, true)} M ${fmt(highlightLeft[0])}${tip} ${smooth(highlightRight, true)}`;
  });

  const thumbTip = tipCurve(thumb.inner[0], thumb.peak, thumb.outer[0]);
  const innerBottom = thumb.inner[thumb.inner.length - 1];
  const thumbFromInner = `M ${fmt(innerBottom)}${smooth(reversed(thumb.inner), false)}${thumbTip}${smooth(thumb.outer, false)}`;
  lines += ` ${thumbFromInner}`;
  fill += palmFill(side, fingers, thumb, thumbFromInner);

  const thumbInnerHighlight = truncated(thumb.inner, THUMB_HIGHLIGHT_LENGTH);
  return {
    fill,
    lines,
    nail: smooth(thumb.nail, true),
    fingerHighlight,
    thumbHighlight: `M ${fmt(thumb.inner[0])}${thumbTip}${smooth(thumb.outer, false)} ${smooth(thumbInnerHighlight, true)}`,
  };
}
