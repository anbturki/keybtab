export interface PracticeWord {
  arabic: string;
  meaning: string;
}

export const PRACTICE_WORDS: readonly [PracticeWord, ...PracticeWord[]] = [
  { arabic: "سلام", meaning: "peace, hello" },
  { arabic: "كتاب", meaning: "book" },
  { arabic: "شمس", meaning: "sun" },
  { arabic: "قلم", meaning: "pen" },
  { arabic: "بيت", meaning: "house" },
  { arabic: "نجوم", meaning: "stars" },
  { arabic: "مدرسة", meaning: "school" },
];
