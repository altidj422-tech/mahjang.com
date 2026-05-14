"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { LAYOUTS, LayoutMeta } from "@/lib/layouts";
import { useAppState, useHydrated } from "@/lib/store";
import ProBadge from "../components/ProBadge";

export default function LayoutsClient() {
  const state = useAppState();
  const ready = useHydrated();
  const router = useRouter();
  const isPro = !!state.user?.pro;

  const free = LAYOUTS.filter((l) => !l.pro);
  const pro = LAYOUTS.filter((l) => l.pro);

  if (!ready) return <div className="p-10 text-center text-white/60">Loading…</div>;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="text-center mb-8">
        <h1 className="font-display text-4xl mb-2">All board layouts</h1>
        <p className="text-white/60">Pick your shape. Pro members unlock collectible boards and limited-time events.</p>
      </div>

      <h2 className="font-display text-xl mb-3">Free for everyone</h2>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-10">
        {free.map((l) => <Card key={l.id} l={l} isPro={isPro} onPlay={() => router.push("/play")} />)}
      </div>

      <h2 className="font-display text-xl mb-3 flex items-center gap-2">
        Pro & Event boards <ProBadge />
      </h2>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {pro.map((l) => <Card key={l.id} l={l} isPro={isPro} onPlay={() => router.push("/play")} />)}
      </div>

      {!isPro && (
        <div className="mt-10 card p-6 text-center">
          <h3 className="font-display text-2xl mb-2">Unlock the full gallery</h3>
          <p className="text-white/60 mb-4">
            Pro members get every layout, including limited-time event boards like the Phoenix.
          </p>
          <Link href="/pro" className="btn-primary">See Pro plans →</Link>
        </div>
      )}
    </div>
  );
}

function Card({ l, isPro, onPlay }: { l: LayoutMeta; isPro: boolean; onPlay: () => void }) {
  const locked = l.pro && !isPro;
  return (
    <div className={"card p-4 relative overflow-hidden " + (l.event ? "ring-1 ring-ruby-light/40" : "")}>
      <Preview layout={l} />
      <div className="flex items-center justify-between mt-3">
        <h3 className="font-display text-lg">{l.name}</h3>
        <div className="flex items-center gap-1">
          {l.event && <span className="text-[9px] px-1.5 py-0.5 bg-ruby/30 text-ruby-light rounded">EVENT</span>}
          {l.pro && <ProBadge small />}
        </div>
      </div>
      <div className="text-[11px] text-white/55">{l.size} tiles · {l.difficulty}</div>
      <p className="text-sm text-white/70 mt-1 mb-3 line-clamp-2">{l.description}</p>
      <button className={locked ? "btn-ghost w-full text-sm" : "btn-primary w-full text-sm"} onClick={onPlay} disabled={locked}>
        {locked ? "🔒 Pro only" : "Play"}
      </button>
    </div>
  );
}

function Preview({ layout }: { layout: LayoutMeta }) {
  // Render miniature outline (just rectangles for footprint)
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const p of layout.positions) {
    minX = Math.min(minX, p.x);
    maxX = Math.max(maxX, p.x + 2);
    minY = Math.min(minY, p.y);
    maxY = Math.max(maxY, p.y + 2);
  }
  const W = maxX - minX, H = maxY - minY;
  const px = 6;
  return (
    <div className="aspect-[5/3] w-full rounded-lg overflow-hidden relative" style={{ background: "rgba(0,0,0,0.35)" }}>
      <div className="absolute inset-0 flex items-center justify-center">
        <div style={{ width: W * px, height: H * px, position: "relative" }}>
          {layout.positions.map((p, i) => (
            <div
              key={i}
              style={{
                position: "absolute",
                left: (p.x - minX) * px,
                top: (p.y - minY) * px,
                width: 2 * px - 1,
                height: 2 * px - 1,
                background: `hsl(${(p.z * 40 + 30) % 360}, 35%, ${50 + p.z * 8}%)`,
                opacity: 0.7 + p.z * 0.08,
                borderRadius: 2,
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
