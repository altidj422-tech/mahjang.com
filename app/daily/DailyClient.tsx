"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import GameBoard from "../components/GameBoard";
import Sidebar from "../components/Sidebar";
import GameOverModal from "../components/GameOverModal";
import { generateDailyLeaderboard, LBEntry } from "@/lib/leaderboard";
import {
  GameState, Board, dealSolvable, makeBoard, applyMove, undoMove,
  findHint, findMatchingPairs, freeIndices, isFree, shuffleRemaining,
} from "@/lib/engine";
import { LAYOUTS, getLayout } from "@/lib/layouts";
import { tilesMatch } from "@/lib/tiles";
import { THEMES } from "@/lib/themes";
import {
  useAppState, useHydrated, setDaily, todayISO, setStats,
} from "@/lib/store";
import { useRouter } from "next/navigation";

export default function DailyClient() {
  const state = useAppState();
  const ready = useHydrated();
  const router = useRouter();

  const today = todayISO();
  // Pick today's layout deterministically
  const dailyLayoutId = useMemo(() => {
    let h = 0;
    for (const c of today) h = ((h << 5) - h + c.charCodeAt(0)) | 0;
    const ids = LAYOUTS.filter((l) => !l.pro).map((l) => l.id);
    return ids[Math.abs(h) % ids.length];
  }, [today]);
  const dailySeed = useMemo(() => {
    let h = 1;
    for (const c of today) h = ((h << 5) + h + c.charCodeAt(0)) >>> 0;
    return h;
  }, [today]);

  const layout = getLayout(dailyLayoutId);

  const [game, setGame] = useState<GameState | null>(null);
  const [board, setBoard] = useState<Board | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [hintPair, setHintPair] = useState<[number, number] | null>(null);
  const [hintReason, setHintReason] = useState<string | null>(null);
  const [removingIds, setRemovingIds] = useState<Set<number>>(new Set());
  const [hintsLeft, setHintsLeft] = useState(2);
  const [undosLeft, setUndosLeft] = useState(1);
  const [shufflesLeft, setShufflesLeft] = useState(0);
  const [now, setNow] = useState(Date.now());
  const finalizedRef = useRef(false);

  const theme = THEMES[state.settings.theme];

  function start() {
    const fresh = dealSolvable(layout.positions, dailySeed, layout.id);
    if (!fresh) return;
    setGame(fresh);
    setBoard(makeBoard(fresh));
    setSelected(null);
    setHintPair(null);
    setHintReason(null);
    setHintsLeft(2);
    setUndosLeft(1);
    setShufflesLeft(0);
    finalizedRef.current = false;
  }

  // Tick clock
  useEffect(() => {
    if (!game || game.finished) return;
    const id = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(id);
  }, [game?.finished, game]);

  function onTileClick(idx: number) {
    if (!game || !board || game.finished) return;
    if (!isFree(idx, board)) return;
    if (selected === null) { setSelected(idx); setHintPair(null); return; }
    if (selected === idx) { setSelected(null); return; }
    const a = game.tiles[selected], b = game.tiles[idx];
    if (!tilesMatch(a.face, b.face)) { setSelected(idx); return; }
    const pair = [selected, idx];
    setRemovingIds(new Set(pair));
    setSelected(null);
    setHintPair(null);
    setHintReason(null);
    window.setTimeout(() => {
      setRemovingIds(new Set());
      const next = applyMove(game, pair[0], pair[1], board);
      if (!next) return;
      setGame(next);
      setBoard(makeBoard(next));
      if (next.finished) finalize(next.won, next);
    }, 220);
  }

  function finalize(won: boolean, gs?: GameState) {
    if (finalizedRef.current) return;
    finalizedRef.current = true;
    const finished = gs ?? game!;
    const ms = (finished.moves[finished.moves.length - 1]?.ts ?? Date.now()) - finished.startedAt;
    setDaily({
      date: today,
      finished: true,
      won,
      bestTimeMs: won ? ms : null,
      bestScore: finished.score,
    });
    // Also bump stats
    setStats((s) => ({
      ...s,
      gamesPlayed: s.gamesPlayed + 1,
      wins: s.wins + (won ? 1 : 0),
      losses: s.losses + (won ? 0 : 1),
      totalScore: s.totalScore + finished.score,
      bestScore: Math.max(s.bestScore, finished.score),
    }));
  }

  function onHint() {
    if (!game || !board || hintsLeft === 0) return;
    const h = findHint(game, board);
    if (!h) return;
    setHintPair(h.pair);
    setHintReason(h.reason);
    setHintsLeft(hintsLeft - 1);
  }
  function onUndo() {
    if (!game || undosLeft === 0) return;
    const prev = undoMove(game);
    if (!prev) return;
    setGame(prev);
    setBoard(makeBoard(prev));
    setSelected(null);
    setHintPair(null);
    setUndosLeft(undosLeft - 1);
  }
  function onShuffle() {
    if (!game || !board || shufflesLeft === 0) return;
    const next = shuffleRemaining(game, board);
    setGame(next);
    setBoard(makeBoard(next));
    setShufflesLeft(shufflesLeft - 1);
  }
  function onResign() {
    if (!game || game.finished) return;
    finalize(false);
  }

  if (!ready) return <div className="p-10 text-center text-white/60">Loading…</div>;

  // Already played today
  const playedToday = state.daily && state.daily.date === today;

  if (!game) {
    return <DailyIntro layout={layout} today={today} playedToday={!!playedToday} state={state} onStart={start} />;
  }

  const free = freeIndices(board!).length;
  const pairsLeft = findMatchingPairs(board!).length;
  const elapsedMs = Math.max(0, now - game.startedAt);

  return (
    <div className="px-4 py-4 max-w-7xl mx-auto">
      <div className="text-center mb-3">
        <div className="text-xs uppercase tracking-widest text-white/50">Daily Challenge · {today}</div>
        <h1 className="font-display text-2xl">{layout.name}</h1>
      </div>
      <div className="flex flex-col lg:flex-row gap-4 h-[calc(100vh-160px)]">
        <div className="flex-1 rounded-2xl overflow-hidden card p-0 relative">
          <GameBoard
            state={game}
            board={board!}
            hint={hintPair}
            selected={selected}
            removingIds={removingIds}
            theme={theme}
            showFreeIndicators={state.settings.showFreeIndicators}
            onTileClick={onTileClick}
          />
          {hintReason && (
            <div className="absolute left-3 bottom-3 bg-black/70 border border-brand/40 rounded-lg px-3 py-2 text-sm">
              <span className="text-brand font-medium">Coach: </span>
              <span className="text-white/85">{hintReason}</span>
            </div>
          )}
        </div>

        <Sidebar
          state={game}
          mode={"classic"}
          rating={state.stats.byMode.classic?.rating ?? 1200}
          elapsedMs={elapsedMs}
          timeLeftMs={null}
          pairsLeft={pairsLeft}
          freeCount={free}
          theme={theme}
          hintsLeft={hintsLeft}
          undoLeft={undosLeft}
          shuffleLeft={shufflesLeft}
          onHint={onHint}
          onUndo={onUndo}
          onShuffle={onShuffle}
          onResign={onResign}
          onSettings={() => {}}
        />
      </div>

      {game.finished && (
        <GameOverModal
          won={game.won}
          score={game.score}
          durationMs={elapsedMs}
          ratingBefore={state.stats.byMode.classic?.rating ?? 1200}
          ratingAfter={state.stats.byMode.classic?.rating ?? 1200}
          mode="classic"
          onHome={() => router.push("/")}
          onPlayAgain={() => router.push("/play")}
          onReview={() => router.push("/play")}
        />
      )}
    </div>
  );
}

function DailyIntro({
  layout, today, playedToday, state, onStart,
}: { layout: ReturnType<typeof getLayout>; today: string; playedToday: boolean; state: ReturnType<typeof useAppState>; onStart: () => void }) {
  const lb = useMemo(() => generateDailyLeaderboard(today, 20), [today]);
  const meEntry: LBEntry | null = playedToday && state.daily ? {
    rank: 0, name: state.user?.name ?? "You",
    city: state.user?.city ?? "—", country: "",
    rating: state.daily.bestTimeMs ?? 999999,
    wins: state.daily.bestScore, isYou: true,
  } : null;
  const merged = useMemo(() => {
    if (!meEntry) return lb;
    const out = [...lb, meEntry].sort((a, b) => a.rating - b.rating);
    return out.slice(0, 20).map((e, i) => ({ ...e, rank: i + 1 }));
  }, [lb, meEntry]);

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <div className="text-center mb-6">
        <div className="text-xs uppercase tracking-widest text-brand">Today · {today}</div>
        <h1 className="font-display text-4xl mt-1 mb-2">Daily Challenge</h1>
        <p className="text-white/65 max-w-xl mx-auto">
          One deal. Same tiles for everyone in the world. Same opening position. The clock is your only opponent.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="card p-5">
          <div className="text-xs uppercase text-white/50 tracking-widest">Today's board</div>
          <h2 className="font-display text-2xl mb-1">{layout.name}</h2>
          <div className="text-sm text-white/60 mb-4">{layout.size} tiles · {layout.difficulty}</div>
          <p className="text-white/70 mb-5">{layout.description}</p>
          {playedToday ? (
            <div className="rounded-lg bg-jade/20 border border-jade/40 p-3 text-sm">
              You've played today. Your best: {state.daily?.won ? `${(state.daily.bestTimeMs! / 1000).toFixed(1)}s` : "did not win"} · Score {state.daily?.bestScore}
              <div className="text-[11px] text-white/50 mt-1">Come back tomorrow for the next deal.</div>
            </div>
          ) : (
            <button className="btn-primary w-full" onClick={onStart}>Begin today's challenge</button>
          )}
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between mb-2">
            <h2 className="font-display text-xl">Global Leaderboard</h2>
            <span className="text-xs text-white/50">Top times today</span>
          </div>
          <div className="max-h-[400px] overflow-auto scrollbar-thin">
            <table className="w-full text-sm">
              <thead className="text-left text-white/50 text-xs uppercase">
                <tr><th className="py-1.5">#</th><th>Player</th><th>City</th><th className="text-right">Time</th></tr>
              </thead>
              <tbody>
                {merged.map((e) => (
                  <tr key={e.rank + "-" + e.name} className={"border-t border-white/5 " + (e.isYou ? "bg-brand/10" : "")}>
                    <td className="py-1.5 text-white/40 w-8">{e.rank}</td>
                    <td>{e.name} {e.isYou && <span className="text-[10px] text-brand">YOU</span>}</td>
                    <td className="text-white/55 text-xs">{e.city}</td>
                    <td className="text-right tabular-nums">{(e.rating / 1000).toFixed(1)}s</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
