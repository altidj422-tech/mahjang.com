// Layout definitions. Each tile occupies a 2x2 unit footprint at integer (x,y,z)
// coordinates (top-left of the tile). Two tiles overlap iff their footprints
// overlap on x and y. A tile is free iff:
//   * No tile sits on top of it (a tile at z+1 whose footprint overlaps).
//   * Either its left or right neighbor at the same z is missing.
//
// All "full" layouts must contain an even number of positions (so all tiles can
// be paired). For the classic 144-tile set, layouts contain exactly 144 spots.

export type Pos = { x: number; y: number; z: number };

export type LayoutMeta = {
  id: string;
  name: string;
  nameRu: string;
  size: number;
  difficulty: "Easy" | "Medium" | "Hard" | "Expert";
  pro?: boolean;
  event?: boolean;
  description: string;
  positions: Pos[];
};

// Helpers for building positions ------------------------------------------------
function rect(z: number, x0: number, y0: number, cols: number, rows: number): Pos[] {
  const out: Pos[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      out.push({ x: x0 + c * 2, y: y0 + r * 2, z });
    }
  }
  return out;
}

function row(z: number, y: number, xs: number[]): Pos[] {
  return xs.map((x) => ({ x, y, z }));
}

// --- Turtle (Classic, 144) ----------------------------------------------------
function turtleLayout(): Pos[] {
  const out: Pos[] = [];
  // Layer 0 — turtle shell outline (84 tiles)
  out.push(...row(0, 0,  [4, 6, 8, 10, 12, 14, 16, 18, 20, 22]));            // 10
  out.push(...row(0, 2,  [6, 8, 10, 12, 14, 16, 18, 20]));                    // 8
  out.push(...row(0, 4,  [4, 6, 8, 10, 12, 14, 16, 18, 20, 22]));             // 10
  out.push(...row(0, 6,  [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26]));// 14
  out.push(...row(0, 8,  [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26]));// 14
  out.push(...row(0, 10, [4, 6, 8, 10, 12, 14, 16, 18, 20, 22]));             // 10
  out.push(...row(0, 12, [6, 8, 10, 12, 14, 16, 18, 20]));                    // 8
  out.push(...row(0, 14, [4, 6, 8, 10, 12, 14, 16, 18, 20, 22]));             // 10
  // 84 so far
  // Layer 1 — 8x5 interior (40 tiles)
  out.push(...rect(1, 6, 2, 8, 5));
  // Layer 2 — 4x4 interior (16 tiles)
  out.push(...rect(2, 10, 4, 4, 4));
  // Layer 3 — 2x2 interior (4 tiles)
  out.push(...rect(3, 12, 6, 2, 2));
  return out; // 84 + 40 + 16 + 4 = 144
}

// --- Pyramid (144) ------------------------------------------------------------
function pyramidLayout(): Pos[] {
  const out: Pos[] = [];
  // L0: 12x7 = 84
  out.push(...rect(0, 0, 0, 12, 7));
  // L1: 10x5 = 50, centered
  out.push(...rect(1, 2, 2, 10, 5));
  // would be 134. Need 10 more.
  // L2: 5x2 = 10
  out.push(...rect(2, 7, 4, 5, 2));
  // 84+50+10 = 144 ✓ — actually let me restructure to look more pyramidal:
  return out;
}

// --- Fortress (144) -----------------------------------------------------------
function fortressLayout(): Pos[] {
  const out: Pos[] = [];
  // Outer ring on L0
  // Top + bottom: 12 tiles wide
  out.push(...row(0, 0,  [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22]));
  out.push(...row(0, 14, [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22]));
  // Sides
  for (let y = 2; y <= 12; y += 2) {
    out.push(...row(0, y, [0, 2, 18, 20, 22]));
  }
  // Inner courtyard L0
  for (let y = 4; y <= 10; y += 2) {
    out.push(...row(0, y, [6, 8, 10, 12, 14]));
  }
  // 12+12 + 6*5 + 4*5 = 24+30+20 = 74. Need 70 more.
  // L1 inner walls
  for (let y = 2; y <= 12; y += 2) {
    out.push(...row(1, y, [4, 6, 8, 10, 12, 14, 16]));
  }
  // 74 + 6*7 = 74+42 = 116. Need 28 more.
  // L2 top
  out.push(...rect(2, 6, 4, 5, 4));
  // 116 + 20 = 136. Need 8.
  out.push(...rect(3, 8, 6, 4, 2));
  // 136 + 8 = 144 ✓
  return out;
}

// --- Dragon (144) -------------------------------------------------------------
function dragonLayout(): Pos[] {
  const out: Pos[] = [];
  // Long serpentine body at L0 (88 tiles)
  out.push(...row(0, 0,  [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26])); // 14
  out.push(...row(0, 2,  [24, 26]));                                            // 2
  out.push(...row(0, 4,  [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26])); // 14
  out.push(...row(0, 6,  [0, 2]));                                              // 2
  out.push(...row(0, 8,  [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26])); // 14
  out.push(...row(0, 10, [24, 26]));                                            // 2
  out.push(...row(0, 12, [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26])); // 14
  // running tail
  out.push(...row(0, 14, [4, 6, 8, 10, 12, 14, 16, 18, 20, 22]));               // 10
  out.push(...row(0, 16, [6, 8, 10, 12, 14, 16, 18, 20]));                      // 8
  out.push(...row(0, 18, [8, 10, 12, 14, 16, 18]));                             // 6
  out.push(...row(0, 20, [10, 12, 14, 16]));                                    // 4
  // 14+2+14+2+14+2+14+10+8+6+4 = 90. (slightly over)
  // Layer 1 spine along the middle
  out.push(...row(1, 0,  [4, 6, 8, 10, 12, 14, 16, 18, 20, 22]));   // 10
  out.push(...row(1, 4,  [4, 6, 8, 10, 12, 14, 16, 18, 20, 22]));   // 10
  out.push(...row(1, 8,  [4, 6, 8, 10, 12, 14, 16, 18, 20, 22]));   // 10
  out.push(...row(1, 12, [4, 6, 8, 10, 12, 14, 16, 18, 20, 22]));   // 10
  // 90 + 40 = 130. Need 14 more.
  out.push(...row(2, 0,  [6, 8, 10, 12, 14, 16, 18]));   // 7
  out.push(...row(2, 4,  [6, 8, 10, 12, 14, 16, 18]));   // 7
  // 130 + 14 = 144 ✓
  return out;
}

// --- Crab (144) ---------------------------------------------------------------
function crabLayout(): Pos[] {
  const out: Pos[] = [];
  // Big oval body L0
  out.push(...row(0, 2,  [6, 8, 10, 12, 14, 16, 18, 20]));
  out.push(...row(0, 4,  [4, 6, 8, 10, 12, 14, 16, 18, 20, 22]));
  out.push(...row(0, 6,  [4, 6, 8, 10, 12, 14, 16, 18, 20, 22]));
  out.push(...row(0, 8,  [2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24]));
  out.push(...row(0, 10, [4, 6, 8, 10, 12, 14, 16, 18, 20, 22]));
  out.push(...row(0, 12, [4, 6, 8, 10, 12, 14, 16, 18, 20, 22]));
  // Claws (left and right protrusions)
  out.push(...row(0, 6, [-4, -2, 26, 28]));
  out.push(...row(0, 8, [-4, -2, 26, 28]));
  // Legs
  out.push(...row(0, 14, [4, 8, 12, 16, 20]));
  out.push(...row(0, 16, [6, 10, 14, 18]));
  out.push(...row(0, 0, [10, 12, 14, 16]));
  // Count layer 0: 8+10+10+12+10+10 + 4+4 + 5+4 + 4 = 60 + 8 + 9 + 4 = 81
  // Layer 1 shell
  out.push(...rect(1, 6, 4, 8, 4));
  // 81 + 32 = 113
  // Layer 2
  out.push(...rect(2, 8, 6, 6, 3));
  // 113 + 18 = 131
  // Layer 3 cap
  out.push(...rect(3, 10, 8, 4, 2));
  // 131 + 8 = 139. Need 5 more for 144.
  // Add 5 more on layer 0 antennae:
  out.push(...row(0, 18, [8, 12, 16]));
  out.push(...row(0, 2, [2, 24]));
  // 139 + 5 = 144 ✓
  return out;
}

// --- Spider (144) -------------------------------------------------------------
function spiderLayout(): Pos[] {
  const out: Pos[] = [];
  // L0 body cluster
  out.push(...rect(0, 4, 4, 10, 6));   // 60
  // 8 legs reaching outward
  out.push(...row(0, 4, [0, 2, 22, 24])); // upper legs
  out.push(...row(0, 6, [-2, 26]));
  out.push(...row(0, 10, [-2, 26]));
  out.push(...row(0, 12, [0, 2, 22, 24]));
  // top and bottom appendages
  out.push(...row(0, 0, [10, 12, 14, 16]));
  out.push(...row(0, 2, [8, 18]));
  out.push(...row(0, 16, [8, 18]));
  out.push(...row(0, 18, [10, 12, 14, 16]));
  // 60 + 4+2+2+4 + 4+2+2+4 = 60+12+12 = 84
  // L1
  out.push(...rect(1, 6, 6, 8, 4));   // 32
  // L2
  out.push(...rect(2, 8, 8, 6, 2));   // 12 -> total 84+32+12=128
  // L3
  out.push(...rect(3, 10, 8, 4, 2));  // 8 -> 136
  // L4
  out.push(...rect(4, 12, 10, 2, 1)); // 2 -> 138
  // need 6 more — extra antennae
  out.push(...row(0, 8, [-4, 28]));
  out.push(...row(0, 14, [4, 10, 14, 20]));
  // 138 + 2 + 4 = 144
  return out;
}

// --- Cat (144) — Pro ----------------------------------------------------------
function catLayout(): Pos[] {
  const out: Pos[] = [];
  // L0 cat silhouette
  // Head
  out.push(...row(0, 0, [4, 6, 8, 10, 12, 14, 16, 18, 20, 22]));   // 10
  out.push(...row(0, 2, [2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24])); // 12
  out.push(...row(0, 4, [2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24])); // 12
  // Ears (triangles at the top)
  out.push(...row(0, -2, [2, 4, 20, 22]));                     // 4
  // Body
  out.push(...row(0, 6, [4, 6, 8, 10, 12, 14, 16, 18, 20, 22]));        // 10
  out.push(...row(0, 8, [6, 8, 10, 12, 14, 16, 18, 20]));               // 8
  out.push(...row(0, 10, [8, 10, 12, 14, 16, 18]));                     // 6
  // Tail
  out.push(...row(0, 6, [24, 26]));                                     // 2
  out.push(...row(0, 8, [26]));                                         // 1
  // Paws
  out.push(...row(0, 12, [8, 12, 14, 18]));                             // 4
  // Total L0: 10+12+12+4+10+8+6+2+1+4 = 69
  // L1
  out.push(...rect(1, 4, 0, 10, 3));     // 30 -> 99
  out.push(...rect(1, 6, 6, 8, 2));      // 16 -> 115
  // L2
  out.push(...rect(2, 6, 0, 8, 3));      // 24 -> 139
  // need 5 more
  out.push(...row(2, 8, [8, 10, 12, 14, 16]));  // 5 -> 144
  return out;
}

// --- Phoenix (144) — Pro -------------------------------------------------------
function phoenixLayout(): Pos[] {
  const out: Pos[] = [];
  // Symmetric wings on L0 (about x=14)
  // central body
  out.push(...row(0, 0,  [12, 14, 16]));        // 3
  out.push(...row(0, 2,  [10, 12, 14, 16, 18]));// 5
  out.push(...row(0, 4,  [10, 12, 14, 16, 18]));// 5
  out.push(...row(0, 6,  [12, 14, 16]));        // 3
  out.push(...row(0, 8,  [12, 14, 16]));        // 3
  out.push(...row(0, 10, [10, 12, 14, 16, 18]));// 5
  out.push(...row(0, 12, [10, 12, 14, 16, 18]));// 5
  // wings
  out.push(...row(0, 4, [0, 2, 4, 6, 8, 20, 22, 24, 26, 28]));   // 10
  out.push(...row(0, 6, [0, 2, 4, 6, 8, 20, 22, 24, 26, 28]));   // 10
  out.push(...row(0, 8, [2, 4, 6, 8, 20, 22, 24, 26]));          // 8
  out.push(...row(0, 10, [4, 6, 8, 20, 22, 24]));                // 6
  out.push(...row(0, 12, [6, 8, 20, 22]));                       // 4
  // tail feathers
  out.push(...row(0, 14, [12, 14, 16]));        // 3
  out.push(...row(0, 16, [10, 12, 14, 16, 18]));// 5
  out.push(...row(0, 18, [12, 14, 16]));        // 3
  // Total L0: 3+5+5+3+3+5+5+10+10+8+6+4+3+5+3 = 78
  // L1
  out.push(...rect(1, 10, 2, 5, 6));   // 30 -> 108
  // L2
  out.push(...rect(2, 10, 4, 5, 4));   // 20 -> 128
  // L3
  out.push(...rect(3, 12, 6, 3, 2));   // 6 -> 134
  // need 10
  out.push(...row(1, 14, [4, 6, 8, 20, 22]));
  out.push(...row(1, 16, [12, 14, 16, 18, 20]));
  // 134 + 5 + 5 = 144
  return out;
}

// Compact rectangle layout for fast bullet games (64 tiles)
function smallRect(): Pos[] {
  const out: Pos[] = [];
  out.push(...rect(0, 0, 0, 8, 4));  // 32
  out.push(...rect(1, 2, 1, 6, 3));  // 18
  out.push(...rect(2, 4, 2, 4, 2));  // 8
  out.push(...rect(3, 5, 2, 3, 2));  // 6 -> 64
  return out;
}

// --- Pyramid V2 — true triangular profile (100) -------------------------------
function pyramidStrict(): Pos[] {
  const out: Pos[] = [];
  out.push(...rect(0, 0, 0, 10, 5));  // 50
  out.push(...rect(1, 2, 1, 8, 4));   // 32
  out.push(...rect(2, 4, 2, 6, 2));   // 12
  out.push(...rect(3, 6, 2, 4, 1));   // 4 -> 98
  out.push(...rect(4, 8, 2, 2, 1));   // 2 -> 100
  return out;
}

// --- Bridge (144) -------------------------------------------------------------
function bridgeLayout(): Pos[] {
  const out: Pos[] = [];
  // Two columns (left + right tower) plus span
  // Left tower L0..L3
  out.push(...rect(0, 0, 0, 4, 6));  // 24
  out.push(...rect(1, 0, 1, 4, 5));  // 20
  out.push(...rect(2, 0, 2, 4, 4));  // 16
  out.push(...rect(3, 1, 3, 2, 2));  // 4 -> 64
  // Right tower
  out.push(...rect(0, 18, 0, 4, 6)); // 24
  out.push(...rect(1, 18, 1, 4, 5)); // 20
  // 64+24+20 = 108. need 36
  out.push(...rect(2, 18, 2, 4, 4));  // 16 -> 124
  out.push(...rect(3, 19, 3, 2, 2));  // 4 -> 128
  // Span at top
  out.push(...row(3, 1, [6, 8, 10, 12, 14, 16])); // 6
  out.push(...row(2, 4, [6, 8, 10, 12, 14, 16])); // 6
  out.push(...row(2, 6, [6, 8, 10, 12])); // 4 -> 144
  return out;
}

// Generate and freeze each layout
const turtle = turtleLayout();
const pyramid = pyramidLayout();
const fortress = fortressLayout();
const dragon = dragonLayout();
const crab = crabLayout();
const spider = spiderLayout();
const cat = catLayout();
const phoenix = phoenixLayout();
const pyramidS = pyramidStrict();
const small = smallRect();
const bridge = bridgeLayout();

export const LAYOUTS: LayoutMeta[] = [
  {
    id: "turtle",
    name: "Turtle",
    nameRu: "Черепаха",
    size: turtle.length,
    difficulty: "Medium",
    description: "The original Mahjong Solitaire arrangement. Begin here.",
    positions: turtle,
  },
  {
    id: "pyramid",
    name: "Pyramid",
    nameRu: "Пирамида",
    size: pyramid.length,
    difficulty: "Easy",
    description: "Wide base, tapered ascent. Friendly for newcomers.",
    positions: pyramid,
  },
  {
    id: "dragon",
    name: "Dragon",
    nameRu: "Дракон",
    size: dragon.length,
    difficulty: "Hard",
    description: "Serpentine body. Watch the chained dependencies.",
    positions: dragon,
  },
  {
    id: "fortress",
    name: "Fortress",
    nameRu: "Крепость",
    size: fortress.length,
    difficulty: "Hard",
    description: "Walls and gates. Plan your siege carefully.",
    positions: fortress,
  },
  {
    id: "spider",
    name: "Spider",
    nameRu: "Паук",
    size: spider.length,
    difficulty: "Expert",
    description: "Eight reaching legs — explore the periphery first.",
    positions: spider,
  },
  {
    id: "bridge",
    name: "Bridge",
    nameRu: "Мост",
    size: bridge.length,
    difficulty: "Medium",
    description: "Twin towers connected by a high span.",
    positions: bridge,
  },
  {
    id: "crab",
    name: "Crab",
    nameRu: "Краб",
    size: crab.length,
    difficulty: "Hard",
    pro: true,
    description: "Sidewinding claws. A Pro shape for daring players.",
    positions: crab,
  },
  {
    id: "cat",
    name: "Lucky Cat",
    nameRu: "Кошка",
    size: cat.length,
    difficulty: "Medium",
    pro: true,
    description: "Maneki-neko silhouette. A Pro-only good fortune board.",
    positions: cat,
  },
  {
    id: "phoenix",
    name: "Phoenix",
    nameRu: "Феникс",
    size: phoenix.length,
    difficulty: "Expert",
    pro: true,
    event: true,
    description: "Limited spring event. Two flame wings, fragile tail.",
    positions: phoenix,
  },
  {
    id: "pyramid-strict",
    name: "Tea House",
    nameRu: "Чайный дом",
    size: pyramidS.length,
    difficulty: "Easy",
    description: "100 tiles. Compact and meditative — great for Blitz.",
    positions: pyramidS,
  },
  {
    id: "small-rect",
    name: "Bullet Block",
    nameRu: "Бульет-блок",
    size: small.length,
    difficulty: "Easy",
    description: "64-tile sprint board built for Bullet timeframes.",
    positions: small,
  },
];

export function getLayout(id: string): LayoutMeta {
  const l = LAYOUTS.find((x) => x.id === id);
  if (!l) return LAYOUTS[0];
  return l;
}
