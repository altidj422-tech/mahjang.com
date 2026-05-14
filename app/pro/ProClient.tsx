"use client";

import { useState } from "react";
import { useAppState, useHydrated } from "@/lib/store";
import { upgradeToPro } from "@/lib/auth";
import ProBadge from "../components/ProBadge";

type Plan = "monthly" | "yearly" | "lifetime";
const PRICE: Record<Plan, { label: string; sub: string; total: string; save?: string }> = {
  monthly: { label: "Monthly", sub: "Billed monthly", total: "$4.99 / mo" },
  yearly: { label: "Yearly", sub: "Billed annually", total: "$39 / year", save: "Save 35%" },
  lifetime: { label: "Lifetime", sub: "One payment", total: "$129", save: "Best value" },
};

export default function ProClient() {
  const state = useAppState();
  const ready = useHydrated();
  const [plan, setPlan] = useState<Plan>("yearly");
  const [checkout, setCheckout] = useState(false);
  const [success, setSuccess] = useState(false);

  if (!ready) return <div className="p-10 text-center text-white/60">Loading…</div>;
  const isPro = !!state.user?.pro;

  function startCheckout() {
    if (!state.user) {
      alert("Sign in first to upgrade.");
      return;
    }
    setCheckout(true);
  }

  function completePurchase() {
    if (!state.user) return;
    // Demo "Stripe" checkout — in production this would redirect to Stripe Checkout
    // session URL returned from a server-side /api/checkout call.
    upgradeToPro(state.user.email);
    setCheckout(false);
    setSuccess(true);
  }

  if (isPro) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <ProBadge />
        <h1 className="font-display text-4xl mt-3 mb-2">You're Pro</h1>
        <p className="text-white/65 mb-6">
          Unlimited AI reviews, every layout, the full curriculum, and exclusive event boards. Thank you for supporting the project.
        </p>
        <a href="/play" className="btn-primary">Back to playing</a>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <div className="text-center mb-8">
        <ProBadge />
        <h1 className="font-display text-5xl mt-3">Mahjong Pro</h1>
        <p className="text-white/70 mt-2 max-w-2xl mx-auto">
          One subscription. Every board, every coaching tool, every event. We keep the free tier fully playable — Pro is for the people who fall in love with the game.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6 mb-8">
        <div className="card p-5">
          <h2 className="font-display text-2xl mb-3">Free</h2>
          <ul className="space-y-2 text-white/70 text-sm">
            <Tick>Unlimited matches in every time mode</Tick>
            <Tick>Rated play with separate Bullet/Blitz/Rapid/Classic ratings</Tick>
            <Tick>Daily Challenge + global leaderboard</Tick>
            <Tick>3 hints, 3 undos, 1 shuffle per game</Tick>
            <Tick>1 AI Review per day</Tick>
            <Tick>3 lessons per day</Tick>
          </ul>
        </div>

        <div className="card p-5 ring-1 ring-brand/40" style={{ background: "linear-gradient(180deg, rgba(212,160,74,0.06) 0%, rgba(212,160,74,0.02) 100%)" }}>
          <div className="flex items-center gap-2 mb-3">
            <h2 className="font-display text-2xl">Pro</h2>
            <ProBadge />
          </div>
          <ul className="space-y-2 text-white/85 text-sm">
            <Tick gold><b>Unlimited AI reviews</b> — replay every game move-by-move</Tick>
            <Tick gold>All <b>Pro layouts</b> + monthly event boards (Phoenix, Lucky Cat, …)</Tick>
            <Tick gold>Exclusive <b>tile themes</b> (Imperial Jade, Neon Night)</Tick>
            <Tick gold><b>Unlimited courses</b> + advanced Mastery chapter</Tick>
            <Tick gold>Unlimited hints, undos, shuffles in casual mode</Tick>
            <Tick gold>"Pro" badge on every leaderboard</Tick>
            <Tick gold>Cancel anytime, no questions</Tick>
          </ul>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-6">
        {(Object.keys(PRICE) as Plan[]).map((p) => {
          const pr = PRICE[p];
          const sel = p === plan;
          return (
            <button
              key={p}
              onClick={() => setPlan(p)}
              className={"card p-4 text-left transition " + (sel ? "ring-1 ring-brand" : "hover:bg-white/5")}
            >
              <div className="flex items-center justify-between">
                <div className="font-display text-lg">{pr.label}</div>
                {pr.save && <span className="text-[10px] px-2 py-0.5 rounded bg-jade/30 text-jade-light">{pr.save}</span>}
              </div>
              <div className="text-2xl font-display mt-2">{pr.total}</div>
              <div className="text-xs text-white/55">{pr.sub}</div>
            </button>
          );
        })}
      </div>

      <button className="btn-primary w-full text-lg py-3" onClick={startCheckout}>
        Upgrade to Pro · {PRICE[plan].total}
      </button>
      <p className="text-center text-[11px] text-white/40 mt-3">
        Powered by Stripe. Demo mode in this build — clicking "Upgrade" will unlock Pro locally for this account.
      </p>

      {checkout && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setCheckout(false)}>
          <div className="card max-w-md w-full p-6" onClick={(e) => e.stopPropagation()}>
            <h2 className="font-display text-2xl mb-1">Confirm purchase</h2>
            <p className="text-white/60 text-sm mb-4">
              Plan: <strong>{PRICE[plan].label}</strong> — {PRICE[plan].total}
            </p>
            <div className="rounded-lg bg-black/30 border border-white/10 p-3 mb-4 font-mono text-sm">
              <div className="flex justify-between mb-1"><span className="text-white/50">Card</span><span>•••• 4242</span></div>
              <div className="flex justify-between mb-1"><span className="text-white/50">Expiry</span><span>04 / 28</span></div>
              <div className="flex justify-between"><span className="text-white/50">CVC</span><span>•••</span></div>
            </div>
            <div className="flex gap-2">
              <button className="btn-ghost flex-1" onClick={() => setCheckout(false)}>Cancel</button>
              <button className="btn-primary flex-1" onClick={completePurchase}>Pay {PRICE[plan].total}</button>
            </div>
          </div>
        </div>
      )}

      {success && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="card max-w-md w-full p-6 text-center">
            <div className="text-5xl mb-2">★</div>
            <h2 className="font-display text-2xl mb-2">Welcome to Pro</h2>
            <p className="text-white/70 mb-4">Everything is unlocked. Enjoy the gallery.</p>
            <button className="btn-primary" onClick={() => setSuccess(false)}>Start playing</button>
          </div>
        </div>
      )}
    </div>
  );
}

function Tick({ children, gold }: { children: React.ReactNode; gold?: boolean }) {
  return (
    <li className="flex gap-2">
      <span style={{ color: gold ? "#f1c876" : "#46a87f" }} className="flex-none">✓</span>
      <span>{children}</span>
    </li>
  );
}
