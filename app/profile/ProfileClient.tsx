"use client";

import Link from "next/link";
import { useAppState, useHydrated, resetAll } from "@/lib/store";
import { signOut } from "@/lib/auth";
import { TIME_MODE_LIST, TIME_MODES } from "@/lib/rating";
import ProBadge from "../components/ProBadge";
import { getLayout } from "@/lib/layouts";

export default function ProfileClient() {
  const state = useAppState();
  const ready = useHydrated();

  if (!ready) return <div className="p-10 text-center text-white/60">Loading…</div>;

  if (!state.user) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center">
        <h1 className="font-display text-3xl mb-3">Not signed in</h1>
        <p className="text-white/60 mb-6">Create an account to start tracking your rating, stats, and game history.</p>
        <Link href="/" className="btn-primary">Back home</Link>
      </div>
    );
  }

  const u = state.user;
  const winRate = state.stats.gamesPlayed > 0 ? Math.round((state.stats.wins / state.stats.gamesPlayed) * 100) : 0;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <header className="card p-5 flex items-center gap-4 mb-6">
        <div className="w-16 h-16 rounded-full bg-brand text-ink flex items-center justify-center text-2xl font-bold">
          {u.name[0]?.toUpperCase()}
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <h1 className="font-display text-2xl">{u.name}</h1>
            {u.pro && <ProBadge />}
          </div>
          <div className="text-sm text-white/60">{u.email}</div>
          <div className="text-xs text-white/45">{u.city} · joined {new Date(u.joinedAt).toLocaleDateString()}</div>
        </div>
        <button className="btn-ghost" onClick={signOut}>Sign out</button>
      </header>

      <section className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        <StatBox label="Games" value={state.stats.gamesPlayed} />
        <StatBox label="Wins" value={state.stats.wins} color="#46a87f" />
        <StatBox label="Win rate" value={`${winRate}%`} />
        <StatBox label="Best score" value={state.stats.bestScore} color="#f1c876" />
      </section>

      <section className="card p-5 mb-6">
        <h2 className="font-display text-xl mb-3">Rating by time control</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {TIME_MODE_LIST.map((m) => {
            const s = state.stats.byMode[m];
            const wr = s.games ? Math.round((s.wins / s.games) * 100) : 0;
            const tm = TIME_MODES[m];
            return (
              <div key={m} className="rounded-xl p-3" style={{ background: "rgba(255,255,255,0.04)" }}>
                <div className="flex items-center gap-2">
                  <span style={{ fontSize: 18, color: tm.color }}>{tm.glyph}</span>
                  <span className="text-sm">{tm.label}</span>
                </div>
                <div className="font-display text-3xl mt-1">{Math.round(s.rating)}</div>
                <div className="text-[11px] text-white/55">{s.games} games · {wr}% win</div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="card p-5 mb-6">
        <h2 className="font-display text-xl mb-3">Recent games</h2>
        {state.stats.recentResults.length === 0 ? (
          <p className="text-white/55 text-sm">No games yet. <Link href="/play" className="text-brand hover:underline">Play your first →</Link></p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-white/50 text-xs uppercase tracking-wider">
                <tr>
                  <th className="py-1.5">Result</th>
                  <th>Layout</th>
                  <th>Mode</th>
                  <th>Score</th>
                  <th>Time</th>
                  <th className="text-right">Rating</th>
                </tr>
              </thead>
              <tbody>
                {state.stats.recentResults.slice(0, 15).map((r, i) => (
                  <tr key={i} className="border-t border-white/5">
                    <td className="py-1.5">
                      <span style={{ color: r.won ? "#46a87f" : "#ee4855" }}>
                        {r.won ? "Win" : "Loss"}
                      </span>
                    </td>
                    <td>{getLayout(r.layoutId).name}</td>
                    <td className="text-white/65">{TIME_MODES[r.mode].label}</td>
                    <td className="tabular-nums">{r.score}</td>
                    <td className="tabular-nums text-white/65">
                      {Math.floor(r.durationMs / 60000)}:{(Math.floor(r.durationMs / 1000) % 60).toString().padStart(2, "0")}
                    </td>
                    <td className="text-right tabular-nums">
                      {Math.round(r.ratingAfter)}
                      <span className={"ml-1 text-[10px] " + (r.ratingAfter > r.ratingBefore ? "text-jade-light" : "text-ruby-light")}>
                        ({r.ratingAfter > r.ratingBefore ? "+" : ""}{Math.round(r.ratingAfter - r.ratingBefore)})
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="card p-5">
        <h2 className="font-display text-xl mb-2">Account</h2>
        <div className="flex flex-wrap gap-2">
          {!u.pro && <Link href="/pro" className="btn-primary">Upgrade to Pro</Link>}
          <button className="btn-ghost" onClick={() => {
            if (confirm("Reset all stats? This cannot be undone.")) resetAll();
          }}>Reset stats</button>
        </div>
      </section>
    </div>
  );
}

function StatBox({ label, value, color }: { label: string; value: string | number; color?: string }) {
  return (
    <div className="card p-4">
      <div className="text-xs uppercase tracking-wider text-white/50">{label}</div>
      <div className="font-display text-3xl" style={{ color: color || "white" }}>{value}</div>
    </div>
  );
}
