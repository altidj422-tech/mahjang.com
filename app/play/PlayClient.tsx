"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import GameBoard from "../components/GameBoard";
import Sidebar from "../components/Sidebar";
import ModePicker from "../components/ModePicker";
import GameOverModal from "../components/GameOverModal";
import AIReviewModal from "../components/AIReviewModal";
import SettingsPanel from "../components/SettingsPanel";

import {
  GameState, Board, dealSolvable, makeBoard, applyMove, undoMove, shuffleRemaining,
  findHint, findMatchingPairs, freeIndices, isFree, mulberry32,
} from "@/lib/engine";
import { LAYOUTS, getLayout } from "@/lib/layouts";
import { TimeMode, TIME_MODES, boardRatingFor, singlePlayerDelta } from "@/lib/rating";
import { tilesMatch } from "@/lib/tiles";
import { THEMES } from "@/lib/themes";
import {
  useAppState, useHydrated, setStats, bumpAiReview, canUseAiReview,
} from "@/lib/store";
import { GameReview, replayHistory, reviewGame } from "@/lib/ai";
import { useRouter } from "next/navigation";

const FREE_HINTS = 3;
const FREE_UNDOS = 3;
const FREE_SHUFFLES = 1;

export default function PlayClient() {
  const state = useAppState();
  const ready = useHydrated();
  const router = useRouter();

  const [game, setGame] = useState<GameState | null>(null);
  const [initial, setInitial] = useState<GameState | null>(null);
  const [board, setBoard] = useState<Board | null>(null);
  const [layoutId, setLayoutId] = useState("turtle");
  const [mode, setMode] = useState<TimeMode>("rapid");
  const [selected, setSelected] = useState<number | null>(null);
  const [hintPair, setHintPair] = useState<[number, number] | null>(null);
  const [hintReason, setHintReason] = useState<string | null>(null);
  const [removingIds, setRemovingIds] = useState<Set<number>>(new Set());
  const [hintsLeft, setHintsLeft] = useState(FREE_HINTS);
  const [undosLeft, setUndosLeft] = useState(FREE_UNDOS);
  const [shufflesLeft, setShufflesLeft] = useState(FREE_SHUFFLES);
  const [now, setNow] = useState<number>(Date.now());
  const [showSettings, setShowSettings] = useState(false);
  const [review, setReview] = useState<GameReview | null>(null);
  const [reviewGated, setReviewGated] = useState<{ reason: string } | null>(null);
  const [ratingDelta, setRatingDelta] = useState<{ before: number; after: number } | null>(null);
  const finalizedRef = useRef(false);

  const isPro = !!state.user?.pro;
  const theme = THEMES[state.settings.theme];

  // Tick clock
  useEffect(() => {
    if (!game || game.finished) return;
    const id = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(id);
  }, [game?.finished, game]);

  // Compute timer
  const limitSec = useMemo(() => {
    if (!game) return 0;
    const layout = getLayout(game.layoutId);
    return TIME_MODES[mode].limitSec(layout.size);
  }, [game, mode]);

  const elapsedMs = game ? Math.max(0, now - game.startedAt) : 0;
  const timeLeftMs = limitSec === 0 ? null : Math.max(0, limitSec * 1000 - elapsedMs);

  // Auto-loss on time expiry
  useEffect(() => {
    if (!game || game.finished || timeLeftMs === null) return;
    if (timeLeftMs === 0) {
      finalize(false);
    }
  }, [timeLeftMs, game]);

  const startGame = useCallback((layoutId: string, m: TimeMode) => {
    const layout = getLayout(layoutId);
    if (layout.pro && !isPro) return;
    const seed = Math.floor(Math.random() * 1_000_000_000);
    const fresh = dealSolvable(layout.positions, seed, layoutId);
    if (!fresh) return;
    setLayoutId(layoutId);
    setMode(m);
    setGame(fresh);
    setInitial(fresh);
    setBoard(makeBoard(fresh));
    setSelected(null);
    setHintPair(null);
    setHintReason(null);
    setHintsLeft(isPro ? -1 : FREE_HINTS);
    setUndosLeft(isPro ? -1 : FREE_UNDOS);
    setShufflesLeft(isPro ? -1 : FREE_SHUFFLES);
    setRatingDelta(null);
    setReview(null);
    setReviewGated(null);
    finalizedRef.current = false;
  }, [isPro]);

  function onTileClick(idx: number) {
    if (!game || !board || game.finished) return;
    if (!isFree(idx, board)) return;
    if (selected === null) {
      setSelected(idx);
      setHintPair(null);
      return;
    }
    if (selected === idx) {
      setSelected(null);
      return;
    }
    const a = game.tiles[selected];
    const b = game.tiles[idx];
    if (!tilesMatch(a.face, b.face)) {
      setSelected(idx);  // pivot selection
      return;
    }
    // Animate then apply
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
      const nextBoard = makeBoard(next);
      setBoard(nextBoard);
      if (next.finished) {
        finalize(next.won, next);
      }
    }, 220);
  }

  function onHint() {
    if (!game || !board) return;
    if (hintsLeft === 0) return;
    const h = findHint(game, board);
    if (!h) return;
    setHintPair(h.pair);
    setHintReason(h.reason);
    if (hintsLeft > 0) setHintsLeft(hintsLeft - 1);
  }

  function onUndo() {
    if (!game || undosLeft === 0) return;
    const prev = undoMove(game);
    if (!prev) return;
    setGame(prev);
    setBoard(makeBoard(prev));
    setSelected(null);
    setHintPair(null);
    if (undosLeft > 0) setUndosLeft(undosLeft - 1);
  }

  function onShuffle() {
    if (!game || !board || shufflesLeft === 0) return;
    const next = shuffleRemaining(game, board);
    setGame(next);
    setBoard(makeBoard(next));
    if (shufflesLeft > 0) setShufflesLeft(shufflesLeft - 1);
  }

  function onResign() {
    if (!game || game.finished) return;
    finalize(false);
  }

  function finalize(won: boolean, gs?: GameState) {
    if (finalizedRef.current) return;
    finalizedRef.current = true;
    const finishedGame: GameState = { ...(gs ?? game!), finished: true, won };
    setGame(finishedGame);

    const layout = getLayout(finishedGame.layoutId);
    const m = mode;
    const ratingBefore = state.stats.byMode[m]?.rating ?? 1200;
    const boardRating = boardRatingFor(m, layout.difficulty);

    const durationMs = (finishedGame.moves[finishedGame.moves.length - 1]?.ts ?? Date.now()) - finishedGame.startedAt;
    const limitMs = limitSec ? limitSec * 1000 : durationMs * 2;
    const performance = won
      ? Math.max(0, Math.min(1, 1 - durationMs / limitMs))
      : Math.max(0, finishedGame.tiles.filter(t => t.removed).length / finishedGame.tiles.length);

    const delta = singlePlayerDelta(ratingBefore, boardRating, won, performance);
    const ratingAfter = Math.max(400, ratingBefore + delta);
    setRatingDelta({ before: ratingBefore, after: ratingAfter });

    setStats((s) => {
      const modeS = s.byMode[m] || { games: 0, wins: 0, rating: 1200 };
      const newRecent = [{
        layoutId: finishedGame.layoutId,
        mode: m,
        won, score: finishedGame.score,
        durationMs, ratingBefore, ratingAfter,
        finishedAt: Date.now(),
      }, ...s.recentResults].slice(0, 50);
      return {
        ...s,
        gamesPlayed: s.gamesPlayed + 1,
        wins: s.wins + (won ? 1 : 0),
        losses: s.losses + (won ? 0 : 1),
        totalScore: s.totalScore + finishedGame.score,
        bestScore: Math.max(s.bestScore, finishedGame.score),
        fastestWinMs: won ? (s.fastestWinMs === null ? durationMs : Math.min(s.fastestWinMs, durationMs)) : s.fastestWinMs,
        byMode: {
          ...s.byMode,
          [m]: { games: modeS.games + 1, wins: modeS.wins + (won ? 1 : 0), rating: ratingAfter },
        },
        recentResults: newRecent,
      };
    });
  }

  function openReview() {
    if (!game || !initial) return;
    const allow = canUseAiReview(state);
    if (!allow.ok) {
      setReviewGated({ reason: allow.reason });
      return;
    }
    const states = replayHistory(initial, game.moves);
    const r = reviewGame(states, game);
    setReview(r);
    bumpAiReview();
  }

  if (!ready) return <div className="p-10 text-center text-white/60">Loading…</div>;

  if (!game || !board) {
    return <ModePicker onStart={startGame} />;
  }

  const free = freeIndices(board).length;
  const pairsLeft = findMatchingPairs(board).length;

  return (
    <div className="px-4 py-4 max-w-7xl mx-auto">
      <div className="flex flex-col lg:flex-row gap-4 h-[calc(100vh-100px)]">
        <div className="flex-1 rounded-2xl overflow-hidden card p-0 relative">
          <GameBoard
            state={game}
            board={board}
            hint={hintPair}
            selected={selected}
            removingIds={removingIds}
            theme={theme}
            showFreeIndicators={state.settings.showFreeIndicators}
            onTileClick={onTileClick}
          />
          {hintReason && (
            <div className="absolute left-3 bottom-3 right-3 lg:right-auto lg:max-w-md bg-black/70 border border-brand/40 rounded-lg px-3 py-2 text-sm">
              <span className="text-brand font-medium">Coach: </span>
              <span className="text-white/85">{hintReason}</span>
            </div>
          )}
        </div>

        <Sidebar
          state={game}
          mode={mode}
          rating={state.stats.byMode[mode]?.rating ?? 1200}
          elapsedMs={elapsedMs}
          timeLeftMs={timeLeftMs}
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
          onSettings={() => setShowSettings(true)}
        />
      </div>

      {showSettings && <SettingsPanel onClose={() => setShowSettings(false)} />}

      {game.finished && ratingDelta && !review && !reviewGated && (
        <GameOverModal
          won={game.won}
          score={game.score}
          durationMs={(game.moves[game.moves.length - 1]?.ts ?? now) - game.startedAt}
          ratingBefore={ratingDelta.before}
          ratingAfter={ratingDelta.after}
          mode={mode}
          onHome={() => router.push("/")}
          onPlayAgain={() => startGame(layoutId, mode)}
          onReview={openReview}
        />
      )}

      {review && <AIReviewModal review={review} onClose={() => setReview(null)} />}
      {reviewGated && (
        <AIReviewModal
          review={null}
          onClose={() => setReviewGated(null)}
          gated={{ reason: reviewGated.reason, onUpgrade: () => { setReviewGated(null); router.push("/pro"); } }}
        />
      )}
    </div>
  );
}
