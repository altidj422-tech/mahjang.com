// Standard 144-tile mahjong set encoded with Unicode mahjong block (U+1F000–U+1F021)
// plus the 4 flowers (U+1F022–U+1F025) and 4 seasons (U+1F026–U+1F029).
//
// Match rules:
//   * Two suit/wind/dragon/character tiles match iff their codes are equal.
//   * Any flower tile matches any other flower tile.
//   * Any season tile matches any other season tile.

export type TileFace = {
  code: number;
  // group: stable id used for matching. For suits it equals `code`. For flowers
  // and seasons every member of the group shares the same group id.
  group: number;
  label: string;
  category: "wind" | "dragon" | "character" | "bamboo" | "circle" | "flower" | "season";
};

const FLOWER_GROUP = -1;
const SEASON_GROUP = -2;

export function makeFaceUnsafe(code: number): TileFace {
  return makeFace(code);
}

function makeFace(code: number): TileFace {
  // Wind
  if (code >= 0x1f000 && code <= 0x1f003) {
    const winds = ["East Wind", "South Wind", "West Wind", "North Wind"];
    return { code, group: code, label: winds[code - 0x1f000], category: "wind" };
  }
  // Dragon
  if (code >= 0x1f004 && code <= 0x1f006) {
    const drag = ["Red Dragon", "Green Dragon", "White Dragon"];
    return { code, group: code, label: drag[code - 0x1f004], category: "dragon" };
  }
  // Character 1-9
  if (code >= 0x1f007 && code <= 0x1f00f) {
    return { code, group: code, label: `Character ${code - 0x1f007 + 1}`, category: "character" };
  }
  // Bamboo 1-9
  if (code >= 0x1f010 && code <= 0x1f018) {
    return { code, group: code, label: `Bamboo ${code - 0x1f010 + 1}`, category: "bamboo" };
  }
  // Circle 1-9
  if (code >= 0x1f019 && code <= 0x1f021) {
    return { code, group: code, label: `Circle ${code - 0x1f019 + 1}`, category: "circle" };
  }
  // Flowers
  if (code >= 0x1f022 && code <= 0x1f025) {
    const names = ["Plum", "Orchid", "Bamboo Flower", "Chrysanthemum"];
    return { code, group: FLOWER_GROUP, label: names[code - 0x1f022], category: "flower" };
  }
  // Seasons
  if (code >= 0x1f026 && code <= 0x1f029) {
    const names = ["Spring", "Summer", "Autumn", "Winter"];
    return { code, group: SEASON_GROUP, label: names[code - 0x1f026], category: "season" };
  }
  throw new Error("unknown tile code " + code.toString(16));
}

export function glyph(code: number): string {
  return String.fromCodePoint(code);
}

// Build the canonical 144-tile multiset: 4 copies of every "suit" tile (winds,
// dragons, characters, bamboo, circles) and 1 copy of each flower and season.
export function buildStandardSet(): TileFace[] {
  const out: TileFace[] = [];
  for (let code = 0x1f000; code <= 0x1f021; code++) {
    const face = makeFace(code);
    for (let i = 0; i < 4; i++) out.push(face);
  }
  for (let code = 0x1f022; code <= 0x1f029; code++) {
    out.push(makeFace(code));
  }
  return out;
}

export function tilesMatch(a: TileFace, b: TileFace): boolean {
  return a.group === b.group;
}
