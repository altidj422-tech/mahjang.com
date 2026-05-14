"use client";

import { TimeMode } from "@/lib/rating";

type Props = {
  won: boolean;
  score: number;
  durationMs: number;
  ratingBefore: number;
  ratingAfter: number;
  mode: TimeMode;
  onPlayAgain: () => void;
  onReview: () => void;
  onHome: () => void;
};

export default function GameOverModal(p: Props) {
  const delta = p.ratingAfter - p.ratingBefore;
  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="card max-w-lg w-full p-6">
        <div className="text-xs uppercase tracking-widest text-white/50">{p.mode}</div>
        <h2 className="font-display text-3xl mb-1">
          {p.won ? "Victory" : "Out of moves"}
        </h2>
        <p className="text-white/70 mb-4">
          {p.won
            ? `Cleared in ${formatMs(p.durationMs)} with a final score of ${p.score}.`
            : `The board jammed up. ${p.score} points secured before the loss.`}
        </p>

        <div className="grid grid-cols-3 gap-3 mb-5">
          <Cell label="Score" value={p.score.toString()} />
          <Cell label="Time" value={formatMs(p.durationMs)} />
          <Cell
            label="Rating"
            value={`${Math.round(p.ratingAfter)}`}
            sub={delta > 0 ? `+${delta}` : `${delta}`}
            subColor={delta > 0 ? "#46a87f" : delta < 0 ? "#ee4855" : "#aaa"}
          />
        </div>

        <div className="grid grid-cols-3 gap-2">
          <button className="btn-ghost" onClick={p.onHome}>Home</button>
          <button className="btn-ghost" onClick={p.onReview}>AI Review</button>
          <button className="btn-primary" onClick={p.onPlayAgain}>Play again</button>
        </div>
      </div>
    </div>
  );
}

function Cell({ label, value, sub, subColor }: { label: string; value: string; sub?: string; subColor?: string }) {
  return (
    <div className="rounded-lg bg-white/5 p-3 text-center">
      <div className="text-[10px] uppercase tracking-wider text-white/50">{label}</div>
      <div className="font-display text-2xl">{value}</div>
      {sub && <div className="text-xs" style={{ color: subColor }}>{sub}</div>}
    </div>
  );
}

function formatMs(ms: number): string {
  const s = Math.floor(ms / 1000);
  const m = Math.floor(s / 60);
  return `${m}:${(s % 60).toString().padStart(2, "0")}`;
}
