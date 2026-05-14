"use client";

import { useState } from "react";
import { LAYOUTS, LayoutMeta } from "@/lib/layouts";
import { TIME_MODES, TimeMode, TIME_MODE_LIST } from "@/lib/rating";
import { useAppState } from "@/lib/store";
import ProBadge from "./ProBadge";

type Props = {
  onStart: (layoutId: string, mode: TimeMode) => void;
  initialLayoutId?: string;
  initialMode?: TimeMode;
};

export default function ModePicker({ onStart, initialLayoutId = "turtle", initialMode = "rapid" }: Props) {
  const state = useAppState();
  const [layoutId, setLayoutId] = useState(initialLayoutId);
  const [mode, setMode] = useState<TimeMode>(initialMode);
  const isPro = !!state.user?.pro;
  const layout = LAYOUTS.find((l) => l.id === layoutId)!;
  const lockedLayout = layout.pro && !isPro;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="text-center mb-6">
        <h1 className="font-display text-4xl mb-2">Choose your game</h1>
        <p className="text-white/60">Pick a board and a time control. Your rating updates after every game.</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <section className="card p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-display text-xl">Time control</h2>
            <span className="text-xs text-white/50">Separate rating per mode</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {TIME_MODE_LIST.map((m) => {
              const tm = TIME_MODES[m];
              const r = state.stats.byMode[m]?.rating ?? 1200;
              const selected = m === mode;
              return (
                <button
                  key={m}
                  onClick={() => setMode(m)}
                  className={`rounded-xl p-3 border text-left transition ${selected ? "border-brand bg-white/5" : "border-white/10 hover:border-white/20"}`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-2xl" style={{ color: tm.color }}>{tm.glyph}</span>
                    <span className="text-xs text-white/50 tabular-nums">{Math.round(r)}</span>
                  </div>
                  <div className="font-display text-lg mt-1">{tm.label}</div>
                  <div className="text-[11px] text-white/55">{tm.description}</div>
                </button>
              );
            })}
          </div>
        </section>

        <section className="card p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-display text-xl">Board layout</h2>
            <a href="/layouts" className="text-xs text-brand hover:underline">View all →</a>
          </div>
          <div className="grid grid-cols-2 gap-2 max-h-[280px] overflow-auto scrollbar-thin pr-1">
            {LAYOUTS.map((l) => (
              <LayoutCard key={l.id} l={l} selected={l.id === layoutId} onPick={() => setLayoutId(l.id)} isPro={isPro} />
            ))}
          </div>
        </section>
      </div>

      <div className="mt-6 flex flex-col items-center gap-2">
        <button
          className="btn-primary text-lg px-8 py-3"
          disabled={lockedLayout}
          onClick={() => onStart(layoutId, mode)}
        >
          {lockedLayout ? "Pro layout — upgrade to play" : `Start ${TIME_MODES[mode].label} · ${layout.name}`}
        </button>
        {lockedLayout && (
          <a href="/pro" className="text-sm text-brand hover:underline">Get Pro to unlock {layout.name}</a>
        )}
      </div>
    </div>
  );
}

function LayoutCard({ l, selected, onPick, isPro }: { l: LayoutMeta; selected: boolean; onPick: () => void; isPro: boolean }) {
  const locked = l.pro && !isPro;
  return (
    <button
      onClick={onPick}
      className={`rounded-xl p-3 border text-left transition relative ${selected ? "border-brand bg-white/5" : "border-white/10 hover:border-white/20"}`}
    >
      <div className="flex items-center justify-between">
        <span className="font-medium">{l.name}</span>
        <div className="flex items-center gap-1">
          {l.event && <span className="text-[9px] px-1.5 py-0.5 bg-ruby/30 text-ruby-light rounded">EVENT</span>}
          {l.pro && <ProBadge small />}
        </div>
      </div>
      <div className="text-[11px] text-white/55 mt-0.5">{l.size} tiles · {l.difficulty}</div>
      <div className="text-[11px] text-white/40 mt-1 line-clamp-2">{l.description}</div>
      {locked && (
        <div className="absolute inset-0 bg-black/45 rounded-xl flex items-center justify-center text-xs">
          🔒 Pro
        </div>
      )}
    </button>
  );
}
