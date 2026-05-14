// "AI Coach" + "AI Review" deterministic engines.
//
// We don't actually call an LLM here — that would require network keys and a
// runtime. Instead we use a transparent heuristic that mirrors what a thinking
// player would consider. The output is written in chess.com's voice
// (Brilliant / Best / Good / Inaccuracy / Mistake / Blunder) so it feels like
// a real coach.

import { Board, GameState, Move, applyMove, findHint, findMatchingPairs, freeIndices, isFree, makeBoard } from "./engine";

export type MoveVerdict = "Brilliant" | "Best" | "Good" | "Inaccuracy" | "Mistake" | "Blunder";

export type AnalyzedMove = {
  index: number;
  verdict: MoveVerdict;
  delta: number;          // heuristic score difference vs best alternative
  pair: [number, number];
  reason: string;
  alternative: { pair: [number, number]; reason: string } | null;
};

export type GameReview = {
  moves: AnalyzedMove[];
  summary: string;
  accuracy: number;       // 0..100
  brilliantCount: number;
  blunderCount: number;
  highlights: { brilliants: AnalyzedMove[]; blunders: AnalyzedMove[] };
};

function evaluatePosition(state: GameState, board: Board): number {
  // Higher is better for the player still-to-move. We approximate "how solvable"
  // the position looks: free tile count + matching pair count - stuck tiles.
  const free = freeIndices(board);
  const pairs = findMatchingPairs(board);
  const remaining = state.tiles.filter((t) => !t.removed).length;
  if (remaining === 0) return 1000;
  if (pairs.length === 0) return -500;
  // group safety: tiles whose entire group is still on board but blocked
  let stuckPairs = 0;
  const groups = new Map<number, number[]>();
  for (let i = 0; i < state.tiles.length; i++) {
    const t = state.tiles[i];
    if (t.removed) continue;
    const arr = groups.get(t.face.group) || [];
    arr.push(i);
    groups.set(t.face.group, arr);
  }
  for (const idxs of groups.values()) {
    const fr = idxs.filter((i) => isFree(i, board)).length;
    if (idxs.length >= 2 && fr === 0) stuckPairs += 1;
  }
  return free.length * 2 + pairs.length * 3 - stuckPairs * 8 - remaining * 0.4;
}

// Coach: in-game hint with reasoning. Reuses engine.findHint but augments with
// a richer explanation.
export type Coach = {
  pair: [number, number];
  reason: string;
  alternatives: number;
};

export function coachHint(state: GameState, board: Board): Coach | null {
  const pairs = findMatchingPairs(board);
  if (pairs.length === 0) return null;
  const h = findHint(state, board);
  if (!h) return null;
  return {
    pair: h.pair,
    reason: h.reason,
    alternatives: pairs.length - 1,
  };
}

// Full game review — walks the move history, for each move computes the
// heuristic value of the position before and after, plus the value of the best
// available alternative move at that decision point.
export function reviewGame(history: GameState[], finalState: GameState): GameReview {
  const out: AnalyzedMove[] = [];
  let brilliantCount = 0;
  let blunderCount = 0;
  let totalAcc = 0;

  for (let m = 0; m < finalState.moves.length; m++) {
    const before = history[m];
    const after = history[m + 1] ?? finalState;
    const board = makeBoard(before);
    const movePair: [number, number] = [finalState.moves[m].a, finalState.moves[m].b];

    // Evaluate played move
    const playedAfterVal = evaluatePosition(after, makeBoard(after));

    // Evaluate the best alternative
    const pairs = findMatchingPairs(board);
    let bestAltVal = -Infinity;
    let bestAltPair: [number, number] | null = null;
    let bestAltReason = "";
    for (const [a, b] of pairs) {
      if ((a === movePair[0] && b === movePair[1]) || (a === movePair[1] && b === movePair[0])) continue;
      const next = applyMove(before, a, b, board);
      if (!next) continue;
      const v = evaluatePosition(next, makeBoard(next));
      if (v > bestAltVal) {
        bestAltVal = v;
        bestAltPair = [a, b];
        const depth = Math.max(before.tiles[a].pos.z, before.tiles[b].pos.z);
        bestAltReason = depth >= 2 ? "would have opened up the upper stack" : "would have kept more tiles available";
      }
    }

    const delta = bestAltVal === -Infinity ? 0 : playedAfterVal - bestAltVal;

    let verdict: MoveVerdict;
    if (pairs.length <= 1) verdict = "Best";
    else if (delta >= 3) verdict = "Brilliant";
    else if (delta >= 0) verdict = "Best";
    else if (delta >= -1.5) verdict = "Good";
    else if (delta >= -4) verdict = "Inaccuracy";
    else if (delta >= -8) verdict = "Mistake";
    else verdict = "Blunder";

    if (verdict === "Brilliant") brilliantCount += 1;
    if (verdict === "Blunder") blunderCount += 1;

    const accForMove =
      verdict === "Brilliant" || verdict === "Best" ? 100 :
      verdict === "Good" ? 90 :
      verdict === "Inaccuracy" ? 70 :
      verdict === "Mistake" ? 45 :
      20;
    totalAcc += accForMove;

    const t1 = before.tiles[movePair[0]].face;
    const playedReason = `Removed pair of ${t1.label}.` + (verdict === "Brilliant" ? " Excellent — kept the board breathing." :
      verdict === "Best" ? "" :
      verdict === "Good" ? " Reasonable." :
      verdict === "Inaccuracy" ? " A better pair existed." :
      verdict === "Mistake" ? " This narrowed your options significantly." :
      " This move drained your future moves.");

    out.push({
      index: m,
      verdict,
      delta: Math.round(delta * 10) / 10,
      pair: movePair,
      reason: playedReason,
      alternative: bestAltPair ? { pair: bestAltPair, reason: bestAltReason } : null,
    });
  }

  const accuracy = out.length ? Math.round(totalAcc / out.length) : 100;

  const summary =
    blunderCount === 0 && brilliantCount > 0
      ? `Clean game with ${brilliantCount} brilliant moves. Your tile-priority instincts are sharp.`
      : blunderCount > 2
      ? `Several moves dragged the position. The pattern: rushing matches without checking the upper stack.`
      : finalState.won
      ? `Solid win. Average accuracy ${accuracy}%. A couple of small leaks worth reviewing.`
      : `The board closed in around move ${blunderCount > 0 ? out.findIndex((m) => m.verdict === "Blunder") + 1 : Math.floor(out.length / 2)}. Review the highlighted positions.`;

  return {
    moves: out,
    summary,
    accuracy,
    brilliantCount,
    blunderCount,
    highlights: {
      brilliants: out.filter((m) => m.verdict === "Brilliant").slice(0, 3),
      blunders: out.filter((m) => m.verdict === "Blunder").slice(0, 3),
    },
  };
}

// Replays history from move 0 forward so the reviewer can examine intermediate
// states. `initial` is the freshly-dealt state, `moves` is the played sequence.
export function replayHistory(initial: GameState, moves: Move[]): GameState[] {
  const out: GameState[] = [initial];
  let cur = initial;
  for (const mv of moves) {
    const next = applyMove(cur, mv.a, mv.b, makeBoard(cur));
    if (!next) break;
    out.push(next);
    cur = next;
  }
  return out;
}
