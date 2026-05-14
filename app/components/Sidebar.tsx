"use client";

import { TimeMode, TIME_MODES } from "@/lib/rating";
import { GameState } from "@/lib/engine";
import { Theme } from "@/lib/themes";

type Props = {
  state: GameState;
  mode: TimeMode;
  rating: number;
  elapsedMs: number;
  timeLeftMs: number | null;
  pairsLeft: number;
  freeCount: number;
  theme: Theme;
  hintsLeft: number;
  undoLeft: number;
  shuffleLeft: number;
  onHint: () => void;
  onUndo: () => void;
  onShuffle: () => void;
  onResign: () => void;
  onSettings: () => void;
};

export default function Sidebar(p: Props) {
  const remaining = p.state.tiles.filter((t) => !t.removed).length;
  const total = p.state.tiles.length;
  const progress = ((total - remaining) / total) * 100;
  const m = TIME_MODES[p.mode];

  return (
    <aside className="card p-4 flex flex-col gap-4 w-full lg:w-[300px]">
      <div>
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <span style={{ fontSize: 22 }}>{m.glyph}</span>
            <div>
              <div className="font-display text-lg leading-none">{m.label}</div>
              <div className="text-xs text-white/50">{m.description}</div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-[11px] text-white/50 uppercase tracking-wider">Rating</div>
            <div className="font-display text-xl">{Math.round(p.rating)}</div>
          </div>
        </div>
      </div>

      <Clock elapsedMs={p.elapsedMs} timeLeftMs={p.timeLeftMs} color={m.color} />

      <div>
        <div className="flex justify-between text-xs text-white/60 mb-1">
          <span>Progress</span>
          <span>{Math.round(progress)}%</span>
        </div>
        <div className="h-2 rounded-full bg-white/5 overflow-hidden">
          <div
            className="h-full transition-all"
            style={{ width: `${progress}%`, background: `linear-gradient(90deg, ${p.theme.accent}, #f1c876)` }}
          />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3 text-center">
        <Stat label="Score" value={p.state.score.toString()} />
        <Stat label="Tiles" value={`${total - remaining} / ${total}`} />
        <Stat label="Free" value={p.freeCount.toString()} />
      </div>

      <div className="grid grid-cols-2 gap-2">
        <button className="btn-ghost text-sm flex flex-col py-2" onClick={p.onHint} disabled={p.hintsLeft === 0}>
          <span>💡 Hint</span>
          <span className="text-[10px] text-white/50">{p.hintsLeft === -1 ? "∞" : `${p.hintsLeft} left`}</span>
        </button>
        <button className="btn-ghost text-sm flex flex-col py-2" onClick={p.onUndo} disabled={p.undoLeft === 0 || p.state.moves.length === 0}>
          <span>↶ Undo</span>
          <span className="text-[10px] text-white/50">{p.undoLeft === -1 ? "∞" : `${p.undoLeft} left`}</span>
        </button>
        <button className="btn-ghost text-sm flex flex-col py-2" onClick={p.onShuffle} disabled={p.shuffleLeft === 0}>
          <span>🔀 Shuffle</span>
          <span className="text-[10px] text-white/50">{p.shuffleLeft === -1 ? "∞" : `${p.shuffleLeft} left`}</span>
        </button>
        <button className="btn-ghost text-sm flex flex-col py-2" onClick={p.onSettings}>
          <span>⚙ Settings</span>
          <span className="text-[10px] text-white/50">Theme · Hints</span>
        </button>
      </div>

      <button className="btn-danger text-sm" onClick={p.onResign}>Resign</button>

      <div className="text-[11px] text-white/45 leading-relaxed">
        Match two free tiles of the same kind to remove them.<br />
        Flowers and seasons match any other flower / season.
      </div>
    </aside>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-white/5 py-2 px-1">
      <div className="text-[10px] uppercase tracking-wider text-white/45">{label}</div>
      <div className="font-display text-lg">{value}</div>
    </div>
  );
}

function Clock({ elapsedMs, timeLeftMs, color }: { elapsedMs: number; timeLeftMs: number | null; color: string }) {
  const total = timeLeftMs === null ? elapsedMs : timeLeftMs;
  const danger = timeLeftMs !== null && timeLeftMs < 10000;
  const seconds = Math.max(0, Math.floor(total / 1000));
  const mm = Math.floor(seconds / 60);
  const ss = seconds % 60;
  const text = `${mm}:${ss.toString().padStart(2, "0")}`;
  return (
    <div
      className="rounded-xl p-3 text-center font-display text-3xl tabular-nums"
      style={{
        background: danger ? "rgba(229, 80, 80, 0.18)" : "rgba(255,255,255,0.04)",
        color: danger ? "#ff8c8c" : color,
        letterSpacing: "0.05em",
      }}
    >
      {timeLeftMs === null ? "∞ " : ""}{text}
      <div className="text-[10px] uppercase tracking-widest text-white/50 mt-1">
        {timeLeftMs === null ? "Elapsed" : "Time left"}
      </div>
    </div>
  );
}
