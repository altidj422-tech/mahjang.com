"use client";

import { useAppState, setSettings } from "@/lib/store";
import { THEME_LIST, ThemeId } from "@/lib/themes";
import ProBadge from "./ProBadge";

export default function SettingsPanel({ onClose }: { onClose: () => void }) {
  const state = useAppState();
  const isPro = !!state.user?.pro;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <div className="card max-w-md w-full p-6" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between mb-4">
          <h2 className="font-display text-2xl">Settings</h2>
          <button className="btn-ghost text-sm" onClick={onClose}>Close</button>
        </div>

        <div className="mb-5">
          <div className="text-xs uppercase text-white/50 tracking-widest mb-2">Tile Theme</div>
          <div className="grid grid-cols-2 gap-2">
            {THEME_LIST.map((t) => {
              const locked = t.pro && !isPro;
              const selected = state.settings.theme === t.id;
              return (
                <button
                  key={t.id}
                  className={`rounded-lg p-3 text-left border transition relative ${selected ? "border-brand" : "border-white/10 hover:border-white/30"}`}
                  style={{ background: t.tileFace, color: t.tileText }}
                  onClick={() => !locked && setSettings((s) => ({ ...s, theme: t.id as ThemeId }))}
                >
                  <div className="text-sm font-medium flex items-center gap-1">
                    {t.name}
                    {t.pro && <ProBadge small />}
                  </div>
                  <div className="text-[11px] opacity-70 mt-0.5">{t.description}</div>
                  {locked && (
                    <div className="absolute inset-0 bg-black/55 rounded-lg flex items-center justify-center text-white text-xs">
                      Pro only
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-2">
          <Toggle
            label="Highlight free tiles"
            checked={state.settings.showFreeIndicators}
            onChange={(v) => setSettings((s) => ({ ...s, showFreeIndicators: v }))}
          />
          <Toggle
            label="Coach hints enabled"
            checked={state.settings.showHints}
            onChange={(v) => setSettings((s) => ({ ...s, showHints: v }))}
          />
          <Toggle
            label="Sound effects"
            checked={state.settings.soundOn}
            onChange={(v) => setSettings((s) => ({ ...s, soundOn: v }))}
          />
        </div>
      </div>
    </div>
  );
}

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex items-center justify-between cursor-pointer">
      <span className="text-sm">{label}</span>
      <span
        className={`w-10 h-6 rounded-full p-0.5 transition ${checked ? "bg-brand" : "bg-white/10"}`}
        onClick={() => onChange(!checked)}
      >
        <span className={`block w-5 h-5 rounded-full bg-white transition ${checked ? "translate-x-4" : ""}`} />
      </span>
    </label>
  );
}
