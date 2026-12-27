export const BALLOON_COLORS = [
  "#f87171",
  "#fb923c",
  "#facc15",
  "#4ade80",
  "#38bdf8",
  "#a78bfa",
  "#f472b6",
] as const;

export const GAME_PHASES = ["ready", "playing", "done"] as const;
export type GamePhase = (typeof GAME_PHASES)[number];

export const BALLOON_TOTAL = 24;
const LANES = [10, 26, 42, 58, 74, 90] as const;
const START_Y = 112;
const ESCAPE_Y = -14;
const POP_SECONDS = 0.3;
const FIRST_SPAWN_SECONDS = 0.4;
const MIN_INTERVAL = 0.85;
const START_INTERVAL = 1.7;
const INTERVAL_STEP = 0.03;
const BASE_SPEED = 15;
const SPEED_SPREAD = 6;
const SPEED_GROWTH = 0.18;
const SPEED_CAP = 30;
const RECENT_LANES = 2;

export interface Balloon {
  id: number;
  char: string;
  x: number;
  y: number;
  speed: number;
  color: string;
  poppedAt: number | undefined;
}

export interface GameState {
  phase: GamePhase;
  chars: readonly string[];
  total: number;
  balloons: readonly Balloon[];
  spawned: number;
  popped: number;
  missed: number;
  errors: number;
  elapsed: number;
  nextSpawnAt: number;
  recentLanes: readonly number[];
}

export function createGame(
  chars: readonly string[],
  total: number = BALLOON_TOTAL,
): GameState {
  return {
    phase: "ready",
    chars,
    total,
    balloons: [],
    spawned: 0,
    popped: 0,
    missed: 0,
    errors: 0,
    elapsed: 0,
    nextSpawnAt: FIRST_SPAWN_SECONDS,
    recentLanes: [],
  };
}

export function startGame(state: GameState): GameState {
  return state.phase === "ready" ? { ...state, phase: "playing" } : state;
}

function pickLane(recent: readonly number[], random: () => number): number {
  const free = LANES.map((_, lane) => lane).filter(
    (lane) => !recent.includes(lane),
  );
  return free[Math.floor(random() * free.length)];
}

function spawnOne(state: GameState, random: () => number): GameState {
  const lane = pickLane(state.recentLanes, random);
  const char = state.chars[Math.floor(random() * state.chars.length)];
  const speed = Math.min(
    BASE_SPEED + random() * SPEED_SPREAD + state.spawned * SPEED_GROWTH,
    SPEED_CAP,
  );
  const balloon: Balloon = {
    id: state.spawned,
    char,
    x: LANES[lane],
    y: START_Y,
    speed,
    color: BALLOON_COLORS[state.spawned % BALLOON_COLORS.length],
    poppedAt: undefined,
  };
  const interval = Math.max(
    MIN_INTERVAL,
    START_INTERVAL - state.spawned * INTERVAL_STEP,
  );
  return {
    ...state,
    balloons: [...state.balloons, balloon],
    spawned: state.spawned + 1,
    nextSpawnAt: state.nextSpawnAt + interval,
    recentLanes: [...state.recentLanes, lane].slice(-RECENT_LANES),
  };
}

export function stepGame(
  state: GameState,
  seconds: number,
  random: () => number,
): GameState {
  if (state.phase !== "playing") {
    return state;
  }
  const elapsed = state.elapsed + seconds;
  let missed = state.missed;
  const balloons: Balloon[] = [];
  for (const balloon of state.balloons) {
    if (balloon.poppedAt !== undefined) {
      if (elapsed - balloon.poppedAt < POP_SECONDS) {
        balloons.push(balloon);
      }
      continue;
    }
    const y = balloon.y - balloon.speed * seconds;
    if (y < ESCAPE_Y) {
      missed += 1;
    } else {
      balloons.push({ ...balloon, y });
    }
  }
  let next: GameState = { ...state, elapsed, missed, balloons };
  while (next.spawned < next.total && elapsed >= next.nextSpawnAt) {
    next = spawnOne(next, random);
  }
  const finished = next.spawned >= next.total && next.balloons.length === 0;
  return finished ? { ...next, phase: "done" } : next;
}

export function popBalloon(state: GameState, char: string): GameState {
  if (state.phase !== "playing") {
    return state;
  }
  const candidates = state.balloons.filter(
    (balloon) => balloon.char === char && balloon.poppedAt === undefined,
  );
  if (candidates.length === 0) {
    return { ...state, errors: state.errors + 1 };
  }
  const target = candidates.reduce((best, balloon) =>
    balloon.y < best.y ? balloon : best,
  );
  return {
    ...state,
    popped: state.popped + 1,
    balloons: state.balloons.map((balloon) =>
      balloon.id === target.id
        ? { ...balloon, poppedAt: state.elapsed }
        : balloon,
    ),
  };
}

export function gameStars(state: GameState): number {
  const ratio = state.popped / state.total;
  if (ratio >= 0.95) {
    return 3;
  }
  if (ratio >= 0.8) {
    return 2;
  }
  return ratio >= 0.5 ? 1 : 0;
}
