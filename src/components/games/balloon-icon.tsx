interface BalloonIconProps {
  className?: string;
}

export function BalloonIcon({ className }: BalloonIconProps) {
  return (
    <svg
      viewBox="0 0 48 64"
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinejoin="round"
    >
      <path d="M24 3 C9 3 3 16 6 28 C8 38 18 46 24 48 C30 46 40 38 42 28 C45 16 39 3 24 3 Z" />
      <path d="M24 3 C16 12 16 38 24 48 M24 3 C32 12 32 38 24 48" />
      <path d="M19 52 H29 M20 56 H28 M21 60 H27" />
    </svg>
  );
}
