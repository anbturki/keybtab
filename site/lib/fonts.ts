import { Alexandria, DM_Mono } from "next/font/google";

const alexandria = Alexandria({
  subsets: ["arabic", "latin"],
  variable: "--font-alexandria",
});

const dmMono = DM_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-dm-mono",
});

export const fontVariables = `${alexandria.variable} ${dmMono.variable}`;
