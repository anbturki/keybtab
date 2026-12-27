import { BRAND_GLYPHS, BRAND_ICON } from "@/lib/brand/glyph-paths";

export function BrandMark() {
  const { size, radius, face, colors, markTransform } = BRAND_ICON;
  return (
    <svg
      width={28}
      height={28}
      viewBox={`0 0 ${size} ${size}`}
      aria-hidden="true"
    >
      <rect width={size} height={size} rx={radius} fill={colors.base} />
      <rect
        x={face.x}
        y={face.y}
        width={face.width}
        height={face.height}
        rx={face.radius}
        fill={colors.face}
      />
      <path
        transform={markTransform}
        d={BRAND_GLYPHS.mark.d}
        fill={colors.mark}
      />
    </svg>
  );
}
