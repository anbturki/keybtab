import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { join } from "node:path";
import { initWasm, Resvg } from "@resvg/resvg-wasm";
import {
  BRAND_GLYPHS,
  BRAND_ICON,
  type BrandGlyph,
} from "@/lib/brand/glyph-paths";
import { DEFAULT_SETTINGS, type Settings } from "@/lib/settings/schema";
import { FONTS_DIR } from "../paths";
import { escapeMarkup } from "./markup";

export const SHARE_SIZE = { width: 1200, height: 630 } as const;
export const TOUCH_ICON_SIZE = 180;
export const PAPER = "#f3f3f3";

const MUTED = "#6b6b6b";
const NAME_BOX = { width: 520, height: 170 } as const;
const TAGLINE_BOX = { width: 860, height: 70 } as const;
const GAP = 44;
const BAR = { width: 160, height: 8, radius: 4 } as const;
const MEASURE_SIZE = 100;

type Renderer = InstanceType<typeof Resvg>;

interface Box {
  width: number;
  height: number;
}

interface Drawing extends Box {
  svg: string;
}

let ready: Promise<Uint8Array[]> | undefined;

async function prepare(): Promise<Uint8Array[]> {
  const wasm = createRequire(import.meta.url).resolve(
    "@resvg/resvg-wasm/index_bg.wasm",
  );
  await initWasm(await readFile(wasm));
  return Promise.all(
    ["share-name.ttf", "share-tagline.ttf"].map((file) =>
      readFile(join(FONTS_DIR, file)),
    ),
  );
}

async function render(svg: string): Promise<Renderer> {
  ready ??= prepare();
  return new Resvg(svg, { font: { fontBuffers: await ready } });
}

function drawGlyph(glyph: BrandGlyph, width: number, fill: string): Drawing {
  const scale = width / glyph.width;
  return {
    width,
    height: glyph.height * scale,
    svg: `<path transform="scale(${scale})" fill="${fill}" d="${glyph.d}"/>`,
  };
}

async function drawText(
  text: string,
  family: string,
  fill: string,
  room: Box,
): Promise<Drawing> {
  const element = `<text font-family="${family}" font-size="${MEASURE_SIZE}" fill="${fill}">${escapeMarkup(text)}</text>`;
  const probe = await render(
    `<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10">${element}</svg>`,
  );
  const bounds = probe.innerBBox() ?? probe.getBBox();
  if (bounds === undefined) {
    return { width: 0, height: 0, svg: "" };
  }
  const scale = Math.min(
    room.width / bounds.width,
    room.height / bounds.height,
  );
  return {
    width: bounds.width * scale,
    height: bounds.height * scale,
    svg: `<g transform="scale(${scale}) translate(${-bounds.x} ${-bounds.y})">${element}</g>`,
  };
}

function usesDefaultWords({ name, tagline, language }: Settings): boolean {
  return (
    language.default === DEFAULT_SETTINGS.language.default &&
    name.ar === DEFAULT_SETTINGS.name.ar &&
    tagline.ar === DEFAULT_SETTINGS.tagline.ar
  );
}

async function drawWords(settings: Settings): Promise<Drawing[]> {
  const ink = settings.colors.brandDeep;
  if (usesDefaultWords(settings)) {
    return [
      drawGlyph(BRAND_GLYPHS.name, NAME_BOX.width, ink),
      drawGlyph(BRAND_GLYPHS.tagline, TAGLINE_BOX.width, MUTED),
    ];
  }
  const language = settings.language.default;
  return Promise.all([
    drawText(settings.name[language], "Share Name", ink, NAME_BOX),
    drawText(settings.tagline[language], "Share Tagline", MUTED, TAGLINE_BOX),
  ]);
}

async function shareSvg(settings: Settings): Promise<string> {
  const bar: Drawing = {
    ...BAR,
    svg: `<rect width="${BAR.width}" height="${BAR.height}" rx="${BAR.radius}" fill="${settings.colors.brand}"/>`,
  };
  const rows = [...(await drawWords(settings)), bar];
  const height =
    rows.reduce((sum, row) => sum + row.height, 0) + GAP * (rows.length - 1);
  let top = (SHARE_SIZE.height - height) / 2;
  const placed = rows.map((row) => {
    const left = (SHARE_SIZE.width - row.width) / 2;
    const group = `<g transform="translate(${left} ${top})">${row.svg}</g>`;
    top += row.height + GAP;
    return group;
  });
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${SHARE_SIZE.width}" height="${SHARE_SIZE.height}">`,
    `<rect width="100%" height="100%" fill="${PAPER}"/>`,
    ...placed,
    "</svg>",
  ].join("");
}

export function iconSvg({ colors }: Settings): string {
  const { size, radius, face, markTransform } = BRAND_ICON;
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}">`,
    `  <rect width="${size}" height="${size}" rx="${radius}" fill="${colors.brandDeep}"/>`,
    `  <rect x="${face.x}" y="${face.y}" width="${face.width}" height="${face.height}" rx="${face.radius}" fill="${colors.brand}"/>`,
    `  <path transform="${markTransform}" fill="${BRAND_ICON.colors.mark}" d="${BRAND_GLYPHS.mark.d}"/>`,
    "</svg>",
    "",
  ].join("\n");
}

async function toPng(svg: string): Promise<Uint8Array> {
  return (await render(svg)).render().asPng();
}

export async function sharePng(settings: Settings): Promise<Uint8Array> {
  return toPng(await shareSvg(settings));
}

export async function touchIconPng(settings: Settings): Promise<Uint8Array> {
  const size = `width="${TOUCH_ICON_SIZE}" height="${TOUCH_ICON_SIZE}"`;
  return toPng(iconSvg(settings).replace("<svg ", `<svg ${size} `));
}
