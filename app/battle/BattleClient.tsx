"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import GameBoard from "../components/GameBoard";
import {
  GameState, Board, dealSolvable, makeBoard, applyMove,
  findHint, findMatchingPairs, freeIndices, isFree,
} from "@/lib/engine";
import { getLayout, LAYOUTS } from "@/lib/layouts";
import { tilesMatch } from "@/lib/tiles";
import { THEMES } from "@/lib/themes";
import { useAppState, useHydrated, setStats } from "@/lib/store";
import { eloDelta } from "@/lib/rating";
import { useRouter } from "next/navigation";

// Opponent skill levels. Lower thinkMs = faster moves.
type Skill = "rookie" | "regular" | "expert";
const SKILL: Record<Skill, { rating: number; thinkMin: number; thinkMax: number; mistakeRate: number; label: string }> = {
  rookie: { rating: 900, thinkMin: 1400, thinkMax: 2600, mistakeRate: 0.25, label: "Rookie" },
  regular: { rating: 1300, thinkMin: 900, thinkMax: 1800, mistakeRate: 0.1, label: "Regular" },
  expert: { rating: 1700, thinkMin: 500, thinkMax: 1200, mistakeRate: 0.02, label: "Expert" },
};

const OPPONENTS = [
  { name: "Aigerim K.", city: "Almaty" },
  { name: "Yuki Sato", city: "Tokyo" },
  { name: "Liu Wei", city: "Shanghai" },
  { name: "Sofia Petrov", city: "Moscow" },
  { name: "Min-jun Park", city: "Seoul" },
  { name: "Daulet B.", city: "Astana" },
  { name: "Hana Müller", city: "Berlin" },
];

export default function BattleClient() {
  const state = useAppState();
  const ready = useHydrated();
  const router = useRouter();
  const theme = THEMES[state.settings.theme];

  const [skill, setSkill] = useState<Skill>("regular");
  const [opp, setOpp] = useState(OPPONENTS[0]);
  const [myGame, setMyGame] = useState<GameState | null>(null);
  const [myBoard, setMyBoard] = useState<Board | null>(null);
  const [oppGame, setOppGame] = useState<GameState | null>(null);
  const [oppBoard, setOppBoard] = useState<Board | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [removingIds, setRemovingIds] = useState<Set<number>>(new Set());
  const [phase, setPhase] = useState<"lobby" | "playing" | "result">("lobby");
  const [winner, setWinner] = useState<"me" | "opp" | "draw" | null>(null);
  const [startedAt, setStartedAt] = useState(0);
  const [now, setNow] = useState(Date.now());
  const finalizedRef = useRef(false);
  const oppTimerRef = useRef<number | null>(null);

  // Used to keep board freshness across re-renders
  function rebuildOppBoard(g: GameState) { return makeBoard(g); }

  const myRating = state.stats.byMode.blitz?.rating ?? 1200;

  function findMatch() {
    const o = OPPONENTS[Math.floor(Math.random() * OPPONENTS.length)];
    setOpp(o);
    const seed = Math.floor(Math.random() * 1_000_000_000);
    const layout = getLayout("turtle");
    const fresh = dealSolvable(layout.positions, seed, layout.id);
    if (!fresh) return;
    setMyGame(fresh);
    setMyBoard(makeBoard(fresh));
    // Opponent gets the same deal (deterministic from seed)
    const oppFresh = dealSolvable(layout.positions, seed, layout.id);
    setOppGame(oppFresh);
    setOppBoard(oppFresh ? makeBoard(oppFresh) : null);
    setSelected(null);
    setPhase("playing");
    setWinner(null);
    setStartedAt(Date.now());
    finalizedRef.current = false;
  }

  // Tick
  useEffect(() => {
    if (phase !== "playing") return;
    const id = setInterval(() => setNow(Date.now()), 200);
    return () => clearInterval(id);
  }, [phase]);

  // Opponent AI loop
  useEffect(() => {
    if (phase !== "playing" || !oppGame || !oppBoard || oppGame.finished) return;
    const sk = SKILL[skill];
    const thinkMs = sk.thinkMin + Math.random() * (sk.thinkMax - sk.thinkMin);
    oppTimerRef.current = window.setTimeout(() => {
      const pairs = findMatchingPairs(oppBoard);
      if (pairs.length === 0) {
        // Opp loses (board stuck)
        finalize(oppGame.tiles.filter(t => t.removed).length === oppGame.tiles.length ? "draw" : "me");
        return;
      }
      let pickedPair: [number, number] | null = null;
      // Either pick best (hint) or random based on mistakeRate
      if (Math.random() > sk.mistakeRate) {
        const h = findHint(oppGame, oppBoard);
        if (h) pickedPair = h.pair;
      }
      if (!pickedPair) {
        pickedPair = pairs[Math.floor(Math.random() * pairs.length)];
      }
      const next = applyMove(oppGame, pickedPair[0], pickedPair[1], oppBoard);
      if (next) {
        setOppGame(next);
        setOppBoard(rebuildOppBoard(next));
        if (next.finished) {
          finalize(next.won ? "opp" : "me");
        }
      }
    }, thinkMs);
    return () => {
      if (oppTimerRef.current) clearTimeout(oppTimerRef.current);
    };
  }, [oppGame, oppBoard, phase, skill]);

  function onTileClick(idx: number) {
    if (!myGame || !myBoard || phase !== "playing") return;
    if (!isFree(idx, myBoard)) return;
    if (selected === null) { setSelected(idx); return; }
    if (selected === idx) { setSelected(null); return; }
    const a = myGame.tiles[selected], b = myGame.tiles[idx];
    if (!tilesMatch(a.face, b.face)) { setSelected(idx); return; }
    const pair = [selected, idx];
    setRemovingIds(new Set(pair));
    setSelected(null);
    window.setTimeout(() => {
      setRemovingIds(new Set());
      const next = applyMove(myGame, pair[0], pair[1], myBoard);
      if (!next) return;
      setMyGame(next);
      setMyBoard(makeBoard(next));
      if (next.finished) finalize(next.won ? "me" : "opp");
    }, 200);
  }

  function finalize(w: "me" | "opp" | "draw") {
    if (finalizedRef.current) return;
    finalizedRef.current = true;
    setWinner(w);
    setPhase("result");
    const result: 0 | 0.5 | 1 = w === "me" ? 1 : w === "draw" ? 0.5 : 0;
    const delta = eloDelta(myRating, SKILL[skill].rating, result);
    setStats((s) => {
      const m = s.byMode.blitz || { games: 0, wins: 0, rating: 1200 };
      return {
        ...s,
        gamesPlayed: s.gamesPlayed + 1,
        wins: s.wins + (w === "me" ? 1 : 0),
        losses: s.losses + (w === "opp" ? 1 : 0),
        byMode: {
          ...s.byMode,
          blitz: { games: m.games + 1, wins: m.wins + (w === "me" ? 1 : 0), rating: m.rating + delta },
        },
      };
    });
  }

  if (!ready) return <div className="p-10 text-center text-white/60">Loading…</div>;

  if (phase === "lobby") {
    return (
      <div className="max-w-3xl mx-auto px-4 py-10">
        <div className="text-center mb-6">
          <div className="text-xs uppercase tracking-widest text-brand">Live · Multiplayer Beta</div>
          <h1 className="font-display text-4xl mt-1 mb-2">1v1 Battle</h1>
          <p className="text-white/65">
            Same deal, two boards, race to clear. First to finish wins. Loses freeze when the board jams.
          </p>
        </div>

        <div className="card p-5 mb-6">
          <div className="text-xs uppercase tracking-widest text-white/50 mb-2">Opponent skill</div>
          <div className="grid grid-cols-3 gap-2">
            {(Object.keys(SKILL) as Skill[]).map((s) => {
              const v = SKILL[s];
              const sel = s === skill;
              return (
                <button
                  key={s}
                  className={`rounded-xl p-3 border text-left ${sel ? "border-brand bg-white/5" : "border-white/10 hover:border-white/20"}`}
                  onClick={() => setSkill(s)}
                >
                  <div className="font-display text-lg">{v.label}</div>
                  <div className="text-[11px] text-white/55">~{v.rating} rating</div>
                </button>
              );
            })}
          </div>
        </div>

        <button className="btn-primary w-full text-lg py-3" onClick={findMatch}>
          Find a match
        </button>
        <p className="text-center text-xs text-white/40 mt-3">
          MVP note: the opponent is simulated client-side at the chosen skill. Same seed, same deal, same fairness.
        </p>
      </div>
    );
  }

  if (!myGame || !myBoard) return null;
  const elapsed = Math.max(0, now - startedAt);
  const myRemaining = myGame.tiles.filter(t => !t.removed).length;
  const oppRemaining = oppGame ? oppGame.tiles.filter(t => !t.removed).length : 0;
  const totalTiles = myGame.tiles.length;

  return (
    <div className="px-2 lg:px-4 py-2 lg:py-4 max-w-7xl mx-auto">
      <div className="grid lg:grid-cols-[1fr_240px_1fr] gap-3 lg:gap-4">
        <div className="card p-2 relative overflow-hidden" style={{ minHeight: 360 }}>
          <PlayerHeader name={state.user?.name ?? "You"} city={state.user?.city ?? "—"} rating={myRating} remaining={myRemaining} total={totalTiles} self />
          <div className="h-[55vh] lg:h-[68vh] overflow-hidden">
            <GameBoard
              state={myGame}
              board={myBoard}
              hint={null}
              selected={selected}
              removingIds={removingIds}
              theme={theme}
              showFreeIndicators={state.settings.showFreeIndicators}
              onTileClick={onTileClick}
            />
          </div>
        </div>

        <div className="card p-4 text-center">
          <div className="text-xs uppercase text-white/50 tracking-widest">Match Time</div>
          <div className="font-display text-4xl tabular-nums mt-1">
            {Math.floor(elapsed / 1000 / 60)}:{(Math.floor(elapsed / 1000) % 60).toString().padStart(2, "0")}
          </div>
          <div className="mt-6 text-xs uppercase text-white/50 tracking-widest">Tile delta</div>
          <div className="font-display text-3xl mt-1" style={{ color: myRemaining < oppRemaining ? "#46a87f" : myRemaining > oppRemaining ? "#ee4855" : "#aaa" }}>
            {oppRemaining - myRemaining > 0 ? "+" : ""}{oppRemaining - myRemaining}
          </div>
          <div className="text-xs text-white/50">
            {myRemaining < oppRemaining ? "You're ahead" : myRemaining > oppRemaining ? "Falling behind" : "Tied"}
          </div>
          <div className="mt-6 text-[11px] text-white/40">
            Both boards have the <strong>identical</strong> deal. Pure skill.
          </div>
        </div>

        <div className="card p-2 relative overflow-hidden">
          <PlayerHeader name={opp.name} city={opp.city} rating={SKILL[skill].rating} remaining={oppRemaining} total={totalTiles} />
          {oppGame && oppBoard && (
            <div className="h-[55vh] lg:h-[68vh] overflow-hidden pointer-events-none">
              <GameBoard
                state={oppGame}
                board={oppBoard}
                hint={null}
                selected={null}
                removingIds={new Set()}
                theme={theme}
                showFreeIndicators={false}
                onTileClick={() => {}}
              />
            </div>
          )}
        </div>
      </div>

      {phase === "result" && winner && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="card max-w-md w-full p-6 text-center">
            <div className="text-xs uppercase text-white/50 tracking-widest">{winner === "me" ? "Victory" : winner === "opp" ? "Defeat" : "Draw"}</div>
            <h2 className="font-display text-3xl mb-2 mt-1">
              {winner === "me" ? "You won!" : winner === "opp" ? `${opp.name} wins` : "It's a tie"}
            </h2>
            <p className="text-white/65 mb-4">
              {winner === "me" ? "Clean execution. Your rating climbed." : winner === "opp" ? "They were faster this time." : "Both boards stuck."}
            </p>
            <div className="flex gap-2 justify-center">
              <button className="btn-ghost" onClick={() => setPhase("lobby")}>Lobby</button>
              <button className="btn-primary" onClick={findMatch}>Rematch</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function PlayerHeader({ name, city, rating, remaining, total, self }: { name: string; city: string; rating: number; remaining: number; total: number; self?: boolean }) {
  const progress = ((total - remaining) / total) * 100;
  return (
    <div className="flex items-center gap-2 mb-2 px-2 pt-2">
      <div className={"w-9 h-9 rounded-full flex items-center justify-center font-bold " + (self ? "bg-brand text-ink" : "bg-jade text-white")}>
        {name[0]?.toUpperCase()}
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-sm font-medium truncate">{name}</div>
        <div className="text-[11px] text-white/50 truncate">{city} · {Math.round(rating)}</div>
      </div>
      <div className="text-right text-xs text-white/60">
        <div className="tabular-nums">{total - remaining}/{total}</div>
        <div className="w-20 h-1.5 mt-1 rounded-full bg-white/10 overflow-hidden">
          <div className="h-full transition-all" style={{ width: `${progress}%`, background: self ? "#d4a04a" : "#2f7d5c" }} />
        </div>
      </div>
    </div>
  );
}
