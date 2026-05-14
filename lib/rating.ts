// Standard Elo. Two players, K based on rating volatility band.
export function eloDelta(myRating: number, oppRating: number, result: 0 | 0.5 | 1): number {
  const expected = 1 / (1 + Math.pow(10, (oppRating - myRating) / 400));
  const K = myRating < 1400 ? 32 : myRating < 1800 ? 24 : 16;
  return Math.round(K * (result - expected));
}

// For single-player "against the board": we model the board as having an
// implicit rating based on its size and difficulty. Result is win/loss with a
// performance modifier for time and score.
export function singlePlayerDelta(
  myRating: number,
  boardRating: number,
  won: boolean,
  performance: number  // 0..1, higher is better
): number {
  const baseResult: 0 | 0.5 | 1 = won ? 1 : 0;
  const base = eloDelta(myRating, boardRating, baseResult);
  // Tiny performance modifier so a faster win = slightly more
  const modifier = won ? Math.round((performance - 0.5) * 6) : Math.round(performance * 3);
  return base + modifier;
}

export function boardRatingFor(timeMode: string, difficulty: string): number {
  // Difficulty: Easy 1100, Medium 1300, Hard 1500, Expert 1700.
  // Time mode shifts: Bullet +200, Blitz +100, Rapid 0, Classic -50.
  const base =
    difficulty === "Easy" ? 1100 :
    difficulty === "Medium" ? 1300 :
    difficulty === "Hard" ? 1500 :
    1700;
  const m =
    timeMode === "bullet" ? 200 :
    timeMode === "blitz" ? 100 :
    timeMode === "rapid" ? 0 :
    -50;
  return base + m;
}

// Time mode definitions ------------------------------------------------------
export type TimeMode = "bullet" | "blitz" | "rapid" | "classic";

export const TIME_MODES: Record<TimeMode, {
  id: TimeMode;
  label: string;
  ru: string;
  description: string;
  limitSec: (boardSize: number) => number;  // 0 = no limit
  color: string;
  glyph: string;
}> = {
  bullet: {
    id: "bullet",
    label: "Bullet",
    ru: "Бульет",
    description: "Knife-edge. ~1 sec per tile.",
    limitSec: (n) => Math.max(45, Math.round(n * 0.9)),
    color: "#f25c5c",
    glyph: "⚡",
  },
  blitz: {
    id: "blitz",
    label: "Blitz",
    ru: "Блиц",
    description: "Fast but breathable.",
    limitSec: (n) => Math.max(120, Math.round(n * 2)),
    color: "#f5a623",
    glyph: "⚔️",
  },
  rapid: {
    id: "rapid",
    label: "Rapid",
    ru: "Рапид",
    description: "Comfortable pace.",
    limitSec: (n) => Math.max(300, Math.round(n * 4)),
    color: "#46a87f",
    glyph: "⏳",
  },
  classic: {
    id: "classic",
    label: "Classic",
    ru: "Классика",
    description: "No clock. Pure thinking.",
    limitSec: () => 0,
    color: "#7a9bd3",
    glyph: "♾",
  },
};

export const TIME_MODE_LIST: TimeMode[] = ["bullet", "blitz", "rapid", "classic"];
