import {
  BRAND_GLYPHS,
  BRAND_ICON,
  type BrandGlyph,
} from "@/lib/brand/glyph-paths";

interface GlyphProps {
  glyph: BrandGlyph;
  width: number;
  color: string;
}

export function Glyph({ glyph, width, color }: GlyphProps) {
  const height = (glyph.height / glyph.width) * width;
  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${glyph.width} ${glyph.height}`}
      aria-hidden="true"
    >
      <path d={glyph.d} fill={color} />
    </svg>
  );
}

export function KeycapMark({ size }: { size: number }) {
  const { face, colors } = BRAND_ICON;
  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${BRAND_ICON.size} ${BRAND_ICON.size}`}
      aria-hidden="true"
    >
      <rect
        width={BRAND_ICON.size}
        height={BRAND_ICON.size}
        rx={BRAND_ICON.radius}
        fill={colors.base}
      />
      <rect
        x={face.x}
        y={face.y}
        width={face.width}
        height={face.height}
        rx={face.radius}
        fill={colors.face}
      />
      <path
        transform={BRAND_ICON.markTransform}
        d={BRAND_GLYPHS.mark.d}
        fill={colors.mark}
      />
    </svg>
  );
}
