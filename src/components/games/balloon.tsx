import type { Balloon as BalloonState } from "@/lib/games/balloons";
import { cn } from "@/lib/utils";

interface BalloonProps {
  balloon: BalloonState;
}

export function BalloonShape({ color, char }: { color: string; char: string }) {
  return (
    <svg
      viewBox="0 0 80 124"
      aria-hidden="true"
      className="h-full w-full overflow-visible"
    >
      <path
        d="M40 4 C14 4 3 28 8 50 C12 70 30 84 40 88 C50 84 68 70 72 50 C77 28 66 4 40 4 Z"
        fill={color}
      />
      <ellipse
        cx="27"
        cy="26"
        rx="8"
        ry="13"
        fill="#fff"
        opacity="0.32"
        transform="rotate(25 27 26)"
      />
      <path d="M40 88 L33 98 L47 98 Z" fill={color} />
      <path
        d="M40 98 C31 108 49 114 40 124"
        fill="none"
        stroke="#9aa5b1"
        strokeWidth="1.5"
      />
      <text
        x="40"
        y="50"
        textAnchor="middle"
        dominantBaseline="central"
        fontSize="36"
        fontWeight="700"
        fill="#fff"
      >
        {char}
      </text>
    </svg>
  );
}

export function Balloon({ balloon }: BalloonProps) {
  const popped = balloon.poppedAt !== undefined;
  return (
    <div
      className={cn(
        "absolute h-[132px] w-[86px] -translate-x-1/2 -translate-y-1/2 transition-[transform,opacity] duration-300",
        popped && "scale-150 opacity-0",
      )}
      style={{ left: `${balloon.x}%`, top: `${balloon.y}%` }}
    >
      <BalloonShape color={balloon.color} char={balloon.char} />
    </div>
  );
}
