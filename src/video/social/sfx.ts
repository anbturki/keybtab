interface SfxSpec {
  expression: string;
  seconds: number;
  filter: string;
}

export const SFX = {
  step: {
    expression:
      "(lt(t,0.14)*sin(2*PI*659.25*t)*exp(-t*47)+gte(t,0.09)*sin(2*PI*880*t)*exp(-(t-0.09)*47))*0.4",
    seconds: 0.25,
    filter: "afade=t=out:st=0.2:d=0.05",
  },
  wrong: {
    expression:
      "(lt(t,0.12)*sin(2*PI*247*t)+gte(t,0.16)*lt(t,0.34)*sin(2*PI*196*t))*0.35",
    seconds: 0.4,
    filter: "lowpass=f=1500,afade=t=out:st=0.3:d=0.1",
  },
  pop: {
    expression: "sin(2*PI*(400*t+3000*t*t))*exp(-t*35)*0.5",
    seconds: 0.15,
    filter: "highpass=f=200",
  },
  balloon: {
    expression: "(random(0)*2-1)*exp(-t*55)*0.9",
    seconds: 0.12,
    filter: "bandpass=f=1400:width_type=q:w=0.8",
  },
  chime: {
    expression:
      "(sin(2*PI*880*t)*exp(-t*5)+gte(t,0.15)*sin(2*PI*1318.5*t)*exp(-(t-0.15)*4))*0.3",
    seconds: 1.3,
    filter: "afade=t=out:st=1:d=0.3",
  },
} as const satisfies Record<string, SfxSpec>;

export type SfxName = keyof typeof SFX;
export const SFX_NAMES = Object.keys(SFX) as SfxName[];

export function sfxFile(name: SfxName): string {
  return `sfx/${name}.wav`;
}
