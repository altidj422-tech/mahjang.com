"use client";

import { useMemo, useState } from "react";
import { ALL_CITIES, generateLeaderboard, LBEntry } from "@/lib/leaderboard";
import { TimeMode, TIME_MODE_LIST, TIME_MODES } from "@/lib/rating";
import { useAppState, useHydrated, todayISO } from "@/lib/store";

export default function LeaderboardClient() {
  const state = useAppState();
  const ready = useHydrated();
  const [mode, setMode] = useState<TimeMode | "all">("all");
  const [scope, setScope] = useState<"global" | "city">("global");

  const today = todayISO();
  const lb = useMemo(() => generateLeaderboard(mode, today, 50), [mode, today]);

  const merged = useMemo(() => {
    if (!ready || !state.user) return lb;
    const myRating = mode === "all"
      ? Math.round(Object.values(state.stats.byMode).reduce((s, m) => s + m.rating, 0) / 4)
      : state.stats.byMode[mode].rating;
    const me: LBEntry = {
      rank: 0,
      name: state.user.name,
      city: state.user.city,
      country: "",
      rating: myRating,
      wins: state.stats.wins,
      isYou: true,
    };
    const out = [...lb, me].sort((a, b) => b.rating - a.rating).slice(0, 50);
    return out.map((e, i) => ({ ...e, rank: i + 1 }));
  }, [lb, ready, state, mode]);

  const visible = useMemo(() => {
    if (scope === "global") return merged;
    if (!state.user) return merged;
    return merged.filter((e) => e.city === state.user!.city);
  }, [merged, scope, state.user]);

  if (!ready) return <div className="p-10 text-center text-white/60">Loading…</div>;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="text-center mb-6">
        <h1 className="font-display text-4xl mb-2">Leaderboards</h1>
        <p className="text-white/60">Compete globally — or just inside your city.</p>
      </div>

      <div className="card p-4 mb-4 flex flex-wrap gap-3 items-center justify-between">
        <div className="flex gap-1 flex-wrap">
          <Chip active={mode === "all"} onClick={() => setMode("all")}>All modes</Chip>
          {TIME_MODE_LIST.map((m) => (
            <Chip key={m} active={mode === m} onClick={() => setMode(m)}>{TIME_MODES[m].label}</Chip>
          ))}
        </div>
        <div className="flex gap-1">
          <Chip active={scope === "global"} onClick={() => setScope("global")}>🌐 Global</Chip>
          <Chip active={scope === "city"} onClick={() => setScope("city")}>📍 {state.user?.city ?? "Your city"}</Chip>
        </div>
      </div>

      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="text-left text-white/50 text-xs uppercase tracking-wider">
            <tr>
              <th className="py-2 pl-4">#</th>
              <th>Player</th>
              <th>City</th>
              <th className="text-right">Rating</th>
              <th className="text-right pr-4">Wins</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((e) => (
              <tr key={e.rank + ":" + e.name} className={"border-t border-white/5 " + (e.isYou ? "bg-brand/10" : "")}>
                <td className="py-1.5 pl-4 text-white/40 w-12">{e.rank <= 3 ? <span style={{ color: e.rank === 1 ? "#f1c876" : e.rank === 2 ? "#dadada" : "#c98e57" }}>● </span> : null}{e.rank}</td>
                <td className="font-medium">{e.name} {e.isYou && <span className="text-[10px] text-brand ml-1">YOU</span>}</td>
                <td className="text-white/55 text-xs">{e.city}{e.country ? `, ${e.country}` : ""}</td>
                <td className="text-right tabular-nums font-display text-base">{Math.round(e.rating)}</td>
                <td className="text-right pr-4 tabular-nums">{e.wins}</td>
              </tr>
            ))}
            {visible.length === 0 && (
              <tr><td colSpan={5} className="text-center py-6 text-white/45">No players from your city yet. Be the first!</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <p className="text-center text-[11px] text-white/40 mt-4">
        Leaderboards regenerate daily. Mock data in this build — backend wiring (Supabase / Firebase) is the next milestone.
      </p>
    </div>
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={"px-3 py-1.5 rounded-md text-sm transition " + (active ? "bg-brand text-ink font-medium" : "bg-white/5 text-white/70 hover:bg-white/10")}
    >
      {children}
    </button>
  );
}
