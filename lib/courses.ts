export type Lesson = {
  id: string;
  title: string;
  minutes: number;
  level: "beginner" | "intermediate" | "advanced";
  preview: string;
  body: string[];
  pro?: boolean;
};

export type Course = {
  id: string;
  title: string;
  level: "beginner" | "intermediate" | "advanced";
  description: string;
  lessons: Lesson[];
  pro?: boolean;
};

// MVP content. The platform is wired so a real curriculum drops straight in.
export const COURSES: Course[] = [
  {
    id: "fundamentals",
    title: "Mahjong Fundamentals",
    level: "beginner",
    description: "Tiles, matching rules, free positions — the basics that every player needs.",
    lessons: [
      {
        id: "f1",
        title: "Lesson 1 · Meeting the Tiles",
        minutes: 6,
        level: "beginner",
        preview: "144 tiles, 5 categories. Learn what each one means before you ever play.",
        body: [
          "The classic mahjong set has 144 tiles arranged in five major categories: Circles, Bamboo, Characters, Winds, and Dragons.",
          "Beyond those there are 8 bonus tiles — 4 flowers and 4 seasons — which use a special matching rule.",
          "Spend a few minutes hovering over the tile palette: every glyph carries cultural meaning beyond a simple symbol.",
        ],
      },
      {
        id: "f2",
        title: "Lesson 2 · What is a Free Tile?",
        minutes: 7,
        level: "beginner",
        preview: "Three conditions decide whether a tile can move. Memorise them.",
        body: [
          "A tile is free if and only if (a) no tile is sitting on top of it, and (b) it is not pinned by another tile on BOTH its left and right sides.",
          "If just one side is exposed — the tile is free.",
          "Train your eye to scan corners and edges first. They almost always offer the most legal moves.",
        ],
      },
      {
        id: "f3",
        title: "Lesson 3 · Flowers & Seasons",
        minutes: 4,
        level: "beginner",
        preview: "The only tiles that don't need an exact match.",
        body: [
          "Any flower matches any other flower; any season matches any other season.",
          "Since flowers and seasons appear only once each, they form natural early-clearing opportunities.",
          "Pro tip: when both flowers are free at the start, take them — they almost never block anything important.",
        ],
      },
    ],
  },
  {
    id: "strategy",
    title: "Strategy: Reading the Stack",
    level: "intermediate",
    description: "Stop matching the first pair you see. Start reading dependencies.",
    lessons: [
      {
        id: "s1",
        title: "Lesson 1 · The Dependency Graph",
        minutes: 9,
        level: "intermediate",
        preview: "Every tile depends on others. Visualising it changes everything.",
        body: [
          "Behind every layout sits a hidden directed graph: each tile has predecessors (above it, beside it) that must be cleared first.",
          "Pause and trace the longest dependency chain — that path will be your bottleneck.",
        ],
      },
      {
        id: "s2",
        title: "Lesson 2 · Pair Economy",
        minutes: 8,
        level: "intermediate",
        preview: "When 4 of a kind appear, the order you take them matters.",
        body: [
          "Each suit tile appears 4 times. You will need to remove them as two pairs. The mistake is letting the last 2 instances both get buried before you grab the first pair.",
          "Whenever a suit shows 2 free copies AND 2 unreachable copies, remove the free 2 immediately.",
        ],
      },
    ],
  },
  {
    id: "mastery",
    title: "Mastery: Bullet & Blitz",
    level: "advanced",
    description: "Pattern recognition for time-pressured play. Pro-only.",
    pro: true,
    lessons: [
      {
        id: "m1",
        title: "Lesson 1 · The 3-Tile Look-Ahead",
        minutes: 12,
        level: "advanced",
        pro: true,
        preview: "How elite Bullet players think one full pair-cycle ahead.",
        body: [
          "Top players do not see individual tiles in Bullet — they see triangles of dependency that can be cleared as a single beat.",
          "Practice spotting 'unlock chains' where one removal exposes a guaranteed second pair within 0.5 seconds.",
        ],
      },
      {
        id: "m2",
        title: "Lesson 2 · Avoiding Dead-Stacks",
        minutes: 10,
        level: "advanced",
        pro: true,
        preview: "What separates a 1700 player from a 2000 player.",
        body: [
          "A dead-stack is a group of 4 tiles where you removed the first pair too quickly and stranded the last two beneath blockers.",
          "Recognising the formation before it cements is the single highest-leverage skill at the top level.",
        ],
      },
    ],
  },
];
