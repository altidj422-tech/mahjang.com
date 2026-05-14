import { makeFaceUnsafe, TileFace, tilesMatch } from "./tiles";
import { Pos } from "./layouts";

export type Tile = {
  id: number;
  face: TileFace;
  pos: Pos;
  removed: boolean;
};

export type Move = {
  a: number;
  b: number;
  scoreDelta: number;
  ts: number;
};

export type GameState = {
  tiles: Tile[];
  moves: Move[];
  score: number;
  startedAt: number;
  layoutId: string;
  finished: boolean;
  won: boolean;
};

// Deterministic PRNG so layouts and daily challenges are reproducible.
export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle<T>(arr: T[], rng: () => number): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function posKey(p: Pos) {
  return `${p.x},${p.y},${p.z}`;
}

// Two tiles overlap if their 2x2 footprints share area.
function footprintsOverlap(a: Pos, b: Pos) {
  return Math.abs(a.x - b.x) < 2 && Math.abs(a.y - b.y) < 2;
}

// Precompute neighbor relations for fast freeness checks ----------------------
type Neighbors = {
  above: number[];        // tile indices at z+1 overlapping
  leftSame: number[];     // tiles at same z touching the left edge
  rightSame: number[];    // tiles at same z touching the right edge
};

function buildNeighbors(tiles: Tile[]): Neighbors[] {
  const n: Neighbors[] = tiles.map(() => ({ above: [], leftSame: [], rightSame: [] }));
  for (let i = 0; i < tiles.length; i++) {
    const pi = tiles[i].pos;
    for (let j = 0; j < tiles.length; j++) {
      if (i === j) continue;
      const pj = tiles[j].pos;
      if (pj.z === pi.z + 1 && footprintsOverlap(pi, pj)) n[i].above.push(j);
      if (pj.z === pi.z && Math.abs(pj.y - pi.y) < 2) {
        if (pj.x === pi.x - 2) n[i].leftSame.push(j);
        if (pj.x === pi.x + 2) n[i].rightSame.push(j);
      }
    }
  }
  return n;
}

export type Board = {
  tiles: Tile[];
  neighbors: Neighbors[];
};

export function isFree(idx: number, board: Board): boolean {
  const t = board.tiles[idx];
  if (t.removed) return false;
  const n = board.neighbors[idx];
  for (const i of n.above) if (!board.tiles[i].removed) return false;
  let leftBlocked = false;
  for (const i of n.leftSame) if (!board.tiles[i].removed) { leftBlocked = true; break; }
  if (!leftBlocked) return true;
  for (const i of n.rightSame) if (!board.tiles[i].removed) return false;
  return true;
}

export function freeIndices(board: Board): number[] {
  const out: number[] = [];
  for (let i = 0; i < board.tiles.length; i++) if (isFree(i, board)) out.push(i);
  return out;
}

// Build tile-pair list of length nPairs. Each pair contains 2 tile faces sharing
// the same match-group. Drawn from the standard 144-tile multiset, with
// scaling for smaller boards.
function generateTilePairs(nPairs: number, rng: () => number): TileFace[][] {
  const pool: TileFace[][] = [];
  // Suit codes (34 codes -> 2 pairs each = 68 pairs)
  for (let code = 0x1f000; code <= 0x1f021; code++) {
    const face = makeFaceUnsafe(code);
    pool.push([face, face]);
    pool.push([face, face]);
  }
  // Flowers (4 distinct codes, all same group -> 2 pairs)
  const flowers = [0x1f022, 0x1f023, 0x1f024, 0x1f025].map(makeFaceUnsafe);
  pool.push([flowers[0], flowers[1]]);
  pool.push([flowers[2], flowers[3]]);
  // Seasons
  const seasons = [0x1f026, 0x1f027, 0x1f028, 0x1f029].map(makeFaceUnsafe);
  pool.push([seasons[0], seasons[1]]);
  pool.push([seasons[2], seasons[3]]);

  const shuffled = shuffle(pool, rng);
  return shuffled.slice(0, nPairs);
}

// Generate a guaranteed-solvable deal by running the removal in reverse and
// pairing positions, then assigning matching tiles to each pair.
export function dealSolvable(positions: Pos[], seed: number, layoutId: string): GameState | null {
  if (positions.length % 2 !== 0) return null;
  const rng = mulberry32(seed);

  for (let attempt = 0; attempt < 30; attempt++) {
    const tiles: Tile[] = positions.map((p, i) => ({
      id: i,
      face: makeFaceUnsafe(0x1f000),
      pos: p,
      removed: false,
    }));
    const board: Board = { tiles, neighbors: buildNeighbors(tiles) };
    const pairs: [number, number][] = [];
    let ok = true;

    while (true) {
      const free = freeIndices(board);
      if (free.length === 0) break;
      if (free.length === 1) { ok = false; break; }
      const shuffled = shuffle(free, rng);
      const a = shuffled[0];
      const b = shuffled[1];
      pairs.push([a, b]);
      tiles[a].removed = true;
      tiles[b].removed = true;
    }

    if (!ok) continue;
    if (pairs.length * 2 !== positions.length) continue;

    // Now assign tile faces. The pairs[] order is the REMOVAL order during the
    // generation simulation. To play forward we just need any consistent
    // assignment of matching groups to the pairs.
    const tilePairs = generateTilePairs(pairs.length, rng);
    for (let i = 0; i < pairs.length; i++) {
      const [a, b] = pairs[i];
      const [fa, fb] = tilePairs[i];
      tiles[a].face = fa;
      tiles[b].face = fb;
      tiles[a].removed = false;
      tiles[b].removed = false;
    }

    return {
      tiles,
      moves: [],
      score: 0,
      startedAt: Date.now(),
      layoutId,
      finished: false,
      won: false,
    };
  }
  return null;
}

export function makeBoard(state: GameState): Board {
  return { tiles: state.tiles, neighbors: buildNeighbors(state.tiles) };
}

export function findMatchingPairs(board: Board): [number, number][] {
  const free = freeIndices(board);
  const pairs: [number, number][] = [];
  for (let i = 0; i < free.length; i++) {
    for (let j = i + 1; j < free.length; j++) {
      if (tilesMatch(board.tiles[free[i]].face, board.tiles[free[j]].face)) {
        pairs.push([free[i], free[j]]);
      }
    }
  }
  return pairs;
}

export function applyMove(state: GameState, a: number, b: number, board: Board): GameState | null {
  if (a === b) return null;
  const ta = state.tiles[a], tb = state.tiles[b];
  if (ta.removed || tb.removed) return null;
  if (!isFree(a, board) || !isFree(b, board)) return null;
  if (!tilesMatch(ta.face, tb.face)) return null;

  // scoring: 10 base + 5 per stack depth (above-empty bonus) + combo bonus
  const depthBonus = Math.max(ta.pos.z, tb.pos.z) * 3;
  const base = 10;
  const scoreDelta = base + depthBonus;

  const newTiles = state.tiles.slice();
  newTiles[a] = { ...ta, removed: true };
  newTiles[b] = { ...tb, removed: true };
  const newMoves = state.moves.concat({ a, b, scoreDelta, ts: Date.now() });
  const remaining = newTiles.filter((t) => !t.removed).length;
  const newScore = state.score + scoreDelta;

  let finished = state.finished;
  let won = state.won;
  if (remaining === 0) {
    finished = true;
    won = true;
  } else {
    // Check if there are still any matching pairs available
    const tempBoard: Board = { tiles: newTiles, neighbors: board.neighbors };
    if (findMatchingPairs(tempBoard).length === 0) {
      finished = true;
      won = false;
    }
  }
  return { ...state, tiles: newTiles, moves: newMoves, score: newScore, finished, won };
}

export function undoMove(state: GameState): GameState | null {
  const last = state.moves[state.moves.length - 1];
  if (!last) return null;
  const tiles = state.tiles.slice();
  tiles[last.a] = { ...tiles[last.a], removed: false };
  tiles[last.b] = { ...tiles[last.b], removed: false };
  return {
    ...state,
    tiles,
    moves: state.moves.slice(0, -1),
    score: Math.max(0, state.score - last.scoreDelta),
    finished: false,
    won: false,
  };
}

// Shuffle: re-deal remaining tiles' faces while preserving positions and
// remaining count. Penalises score by 25.
export function shuffleRemaining(state: GameState, board: Board): GameState {
  const remainingIdx = state.tiles
    .map((t, i) => (t.removed ? -1 : i))
    .filter((i) => i >= 0);
  const faces = remainingIdx.map((i) => state.tiles[i].face);
  // Fisher-Yates with Math.random — shuffles aren't reproducible by design.
  for (let i = faces.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [faces[i], faces[j]] = [faces[j], faces[i]];
  }
  const tiles = state.tiles.slice();
  remainingIdx.forEach((idx, k) => {
    tiles[idx] = { ...tiles[idx], face: faces[k] };
  });
  return { ...state, tiles, score: Math.max(0, state.score - 25) };
}

// Heuristic hint — score each possible matching pair by:
//   * how many tiles it unblocks  (good)
//   * how many sibling tiles it leaves stranded (bad)
// returns best pair or null.
export type HintResult = {
  pair: [number, number];
  reason: string;
};

export function findHint(state: GameState, board: Board): HintResult | null {
  const pairs = findMatchingPairs(board);
  if (pairs.length === 0) return null;
  let best: { pair: [number, number]; gain: number; reason: string } | null = null;
  for (const [a, b] of pairs) {
    const newTiles = state.tiles.slice();
    newTiles[a] = { ...newTiles[a], removed: true };
    newTiles[b] = { ...newTiles[b], removed: true };
    const tempBoard: Board = { tiles: newTiles, neighbors: board.neighbors };
    const freedNow = freeIndices(tempBoard).length - freeIndices(board).length + 2;
    const groupCount = state.tiles.filter((t) => !t.removed && t.face.group === state.tiles[a].face.group).length;
    const safety = groupCount === 4 ? 1 : groupCount === 2 ? 4 : 0;
    const depth = Math.max(state.tiles[a].pos.z, state.tiles[b].pos.z);
    const gain = freedNow * 3 + safety + depth * 2;
    if (!best || gain > best.gain) {
      const reason =
        groupCount === 2
          ? "Last pair of this tile — safe to clear."
          : depth >= 2
          ? "High-stack pair: removing exposes lower layers."
          : freedNow > 0
          ? "Unblocks new positions for future moves."
          : "Available, low risk.";
      best = { pair: [a, b], gain, reason };
    }
  }
  return best ? { pair: best.pair, reason: best.reason } : null;
}

// Best-effort solver (greedy with the same heuristic). Returns true if the
// current state appears solvable.
export function solvable(state: GameState, board: Board, maxSteps = 500): boolean {
  let cur = state;
  let cb = board;
  for (let step = 0; step < maxSteps; step++) {
    const remaining = cur.tiles.filter((t) => !t.removed).length;
    if (remaining === 0) return true;
    const hint = findHint(cur, cb);
    if (!hint) return false;
    const next = applyMove(cur, hint.pair[0], hint.pair[1], cb);
    if (!next) return false;
    cur = next;
    cb = { tiles: cur.tiles, neighbors: cb.neighbors };
  }
  return false;
}
