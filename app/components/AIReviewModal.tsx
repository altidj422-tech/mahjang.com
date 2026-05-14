"use client";

import { GameReview } from "@/lib/ai";

const VERDICT_COLOR: Record<string, string> = {
  Brilliant: "#46c8ff",
  Best: "#46a87f",
  Good: "#9bc25b",
  Inaccuracy: "#f5a623",
  Mistake: "#ee774c",
  Blunder: "#ee4855",
};

export default function AIReviewModal({
  review,
  onClose,
  gated,
}: {
  review: GameReview | null;
  onClose: () => void;
  gated?: { reason: string; onUpgrade: () => void } | null;
}) {
  if (gated) {
    return (
      <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
        <div className="card max-w-md w-full p-6" onClick={(e) => e.stopPropagation()}>
          <h2 className="font-display text-2xl mb-2">AI Game Review</h2>
          <p className="text-white/70 mb-4">{gated.reason}</p>
          <div className="rounded-lg bg-brand/10 border border-brand/30 p-4 mb-4">
            <div className="font-display text-lg mb-1">Get unlimited reviews with Pro</div>
            <ul className="text-sm text-white/70 space-y-1 list-disc list-inside">
              <li>Unlimited post-game analysis from the AI coach</li>
              <li>Move-by-move accuracy breakdown</li>
              <li>Alternative move suggestions for every position</li>
            </ul>
          </div>
          <div className="flex gap-2">
            <button className="btn-ghost flex-1" onClick={onClose}>Maybe later</button>
            <button className="btn-primary flex-1" onClick={gated.onUpgrade}>Upgrade to Pro</button>
          </div>
        </div>
      </div>
    );
  }

  if (!review) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <div className="card max-w-2xl w-full p-6 max-h-[88vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between mb-3">
          <div>
            <div className="text-xs uppercase text-white/50 tracking-widest">AI Game Review</div>
            <h2 className="font-display text-2xl">Accuracy {review.accuracy}%</h2>
          </div>
          <button className="btn-ghost text-sm" onClick={onClose}>Close</button>
        </div>

        <p className="text-white/80 mb-4">{review.summary}</p>

        <div className="grid grid-cols-3 gap-3 mb-4">
          <Stat label="Brilliants" value={review.brilliantCount} color="#46c8ff" />
          <Stat label="Blunders" value={review.blunderCount} color="#ee4855" />
          <Stat label="Total moves" value={review.moves.length} color="#d4a04a" />
        </div>

        <div className="overflow-auto scrollbar-thin pr-2 flex-1">
          <table className="w-full text-sm">
            <thead className="text-left text-white/50 text-xs uppercase tracking-wider">
              <tr>
                <th className="py-1">#</th>
                <th>Verdict</th>
                <th>Move</th>
                <th className="text-right">Δ</th>
              </tr>
            </thead>
            <tbody>
              {review.moves.map((m) => (
                <tr key={m.index} className="border-t border-white/5">
                  <td className="py-1.5 text-white/40">{m.index + 1}</td>
                  <td>
                    <span
                      className="inline-block px-2 py-0.5 rounded text-xs font-medium"
                      style={{ background: VERDICT_COLOR[m.verdict] + "22", color: VERDICT_COLOR[m.verdict] }}
                    >
                      {m.verdict}
                    </span>
                  </td>
                  <td className="text-white/70">{m.reason}</td>
                  <td className="text-right tabular-nums text-white/60">{m.delta > 0 ? "+" : ""}{m.delta}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="rounded-lg bg-white/5 p-3">
      <div className="text-[11px] uppercase text-white/50">{label}</div>
      <div className="font-display text-2xl" style={{ color }}>{value}</div>
    </div>
  );
}
