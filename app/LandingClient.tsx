"use client";

import Link from "next/link";
import { useAppState, useHydrated } from "@/lib/store";
import { TIME_MODE_LIST, TIME_MODES } from "@/lib/rating";

export default function LandingClient() {
  const state = useAppState();
  const ready = useHydrated();

  return (
    <div>
      <Hero ready={ready} loggedIn={!!state.user} />
      <Modes />
      <Features />
      <DailyTeaser />
      <ProTeaser pro={!!state.user?.pro} />
      <Footer />
    </div>
  );
}

function Hero({ ready, loggedIn }: { ready: boolean; loggedIn: boolean }) {
  return (
    <section className="relative overflow-hidden">
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse at 50% 0%, rgba(212,160,74,0.18), transparent 60%), radial-gradient(ellipse at 80% 100%, rgba(70,200,255,0.08), transparent 50%)",
        }}
      />
      <div className="relative max-w-6xl mx-auto px-4 pt-20 pb-16 text-center">
        <div className="text-6xl mb-3">🀄</div>
        <div className="text-xs uppercase tracking-widest text-brand">
          The chess.com for Mahjong Solitaire
        </div>
        <h1 className="font-display text-5xl md:text-7xl mt-2 mb-4 leading-[1.05]">
          Rated. Reviewed.<br />
          <span className="text-brand">Properly played.</span>
        </h1>
        <p className="text-white/70 max-w-2xl mx-auto text-lg mb-7">
          Bullet, Blitz, Rapid, Classic. Daily Challenges. 1v1 battles. AI game review.
          Mahjong Solitaire as a competitive sport — not a relic of Windows 7.
        </p>
        <div className="flex gap-3 justify-center flex-wrap">
          <Link href="/play" className="btn-primary text-lg px-7 py-3">
            ▶ Play now
          </Link>
          <Link href="/daily" className="btn-ghost text-lg px-7 py-3">
            Today's Challenge
          </Link>
        </div>
        {ready && loggedIn && (
          <p className="mt-4 text-white/45 text-sm">Your rating is waiting. Welcome back.</p>
        )}
      </div>
    </section>
  );
}

function Modes() {
  return (
    <section className="max-w-6xl mx-auto px-4 py-12">
      <div className="text-center mb-8">
        <div className="text-xs uppercase tracking-widest text-white/50">Time controls</div>
        <h2 className="font-display text-3xl mt-1">Pick your pace</h2>
        <p className="text-white/60 mt-2">Separate rating per mode. Move up — or down — every game.</p>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {TIME_MODE_LIST.map((m) => {
          const tm = TIME_MODES[m];
          return (
            <div key={m} className="card p-5">
              <div className="text-3xl" style={{ color: tm.color }}>{tm.glyph}</div>
              <div className="font-display text-2xl mt-1">{tm.label}</div>
              <div className="text-sm text-white/55">{tm.description}</div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function Features() {
  const items = [
    { icon: "🤖", title: "AI Game Review", body: "After every match, the coach grades your moves chess.com-style — Brilliant, Best, Inaccuracy, Blunder. One review free per day; unlimited on Pro." },
    { icon: "🥊", title: "1v1 Battle", body: "Same deal, two boards, race to clear. Matched by rating. Pure skill — no luck differential." },
    { icon: "📅", title: "Daily Challenge", body: "One identical board for every player in the world today. Global leaderboard ranks by clearing time." },
    { icon: "🎨", title: "Cultural Themes", body: "Sakura porcelain, Imperial jade, Neon cyber, Bamboo grove. The board you play on says something about you." },
    { icon: "🏙", title: "City Leaderboards", body: "Compete with the world — or just claim the top spot in Almaty. Or Tokyo. Or your neighbourhood." },
    { icon: "📚", title: "Learn the Game", body: "Structured courses from absolute beginner to Bullet mastery. Mahjong as something you can actually get better at." },
  ];
  return (
    <section className="max-w-6xl mx-auto px-4 py-12">
      <div className="text-center mb-8">
        <div className="text-xs uppercase tracking-widest text-white/50">What makes this different</div>
        <h2 className="font-display text-3xl mt-1">Built for repeat play</h2>
      </div>
      <div className="grid md:grid-cols-3 gap-4">
        {items.map((it, i) => (
          <div key={i} className="card p-5">
            <div className="text-3xl mb-2">{it.icon}</div>
            <h3 className="font-display text-xl mb-1">{it.title}</h3>
            <p className="text-white/65 text-sm">{it.body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function DailyTeaser() {
  return (
    <section className="max-w-5xl mx-auto px-4 py-12">
      <div className="card p-8 md:p-10 text-center" style={{ background: "linear-gradient(180deg, rgba(212,160,74,0.08), rgba(212,160,74,0.02))" }}>
        <div className="text-xs uppercase tracking-widest text-brand">Daily challenge</div>
        <h2 className="font-display text-4xl mt-1 mb-3">One board. The whole world.</h2>
        <p className="text-white/70 max-w-2xl mx-auto mb-5">
          Every player faces the same opening today. The clock starts when you arrive. The leaderboard freezes at midnight.
        </p>
        <Link href="/daily" className="btn-primary text-lg px-7 py-3">Play today's deal →</Link>
      </div>
    </section>
  );
}

function ProTeaser({ pro }: { pro: boolean }) {
  if (pro) return null;
  return (
    <section className="max-w-5xl mx-auto px-4 py-12">
      <div className="card p-8 md:p-10 grid md:grid-cols-2 gap-8 items-center">
        <div>
          <div className="text-xs uppercase tracking-widest text-brand">Mahjong Pro</div>
          <h2 className="font-display text-3xl mt-1 mb-3">Unlimited everything</h2>
          <p className="text-white/70 mb-5">
            Unlimited AI reviews. Every layout. Every theme. Every course. Limited-time event boards.
          </p>
          <Link href="/pro" className="btn-primary">See plans →</Link>
        </div>
        <ul className="space-y-2 text-white/80 text-sm">
          <li>★ Unlimited AI game review</li>
          <li>★ Exclusive Phoenix, Lucky Cat, and event boards</li>
          <li>★ Imperial Jade and Neon Night themes</li>
          <li>★ Advanced Mastery curriculum</li>
          <li>★ Unlimited hints, undos, shuffles</li>
        </ul>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-white/5 mt-12 py-8 text-center text-white/40 text-sm">
      <div className="max-w-6xl mx-auto px-4">
        <div className="text-xl mb-2 tile-glyph">🀄</div>
        <div>mahjong.com — Mahjong Solitaire, but proper.</div>
        <div className="text-xs mt-2">Demo build · all data stored locally in your browser.</div>
      </div>
    </footer>
  );
}
