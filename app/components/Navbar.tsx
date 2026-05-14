"use client";

import Link from "next/link";
import { useState } from "react";
import { useAppState, useHydrated, setUser } from "@/lib/store";
import AuthModal from "./AuthModal";
import ProBadge from "./ProBadge";

export default function Navbar() {
  const state = useAppState();
  const ready = useHydrated();
  const [open, setOpen] = useState<"signin" | "signup" | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 nav-shadow"
      style={{
        background: "linear-gradient(180deg, rgba(12,15,21,0.97) 0%, rgba(12,15,21,0.85) 100%)",
        backdropFilter: "blur(12px)",
        borderBottom: "1px solid rgba(255,255,255,0.06)",
      }}
    >
      <div className="max-w-7xl mx-auto h-[60px] px-4 flex items-center gap-6">
        <Link href="/" className="flex items-center gap-2 group">
          <span className="text-2xl tile-glyph">🀄</span>
          <span className="font-display text-xl font-semibold tracking-wide text-white">
            mahjong<span className="text-brand">.com</span>
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-1 text-sm">
          <NavLink href="/play">Play</NavLink>
          <NavLink href="/daily">Daily Challenge</NavLink>
          <NavLink href="/battle">1v1 Battle</NavLink>
          <NavLink href="/layouts">Layouts</NavLink>
          <NavLink href="/leaderboard">Leaderboard</NavLink>
          <NavLink href="/courses">Learn</NavLink>
        </nav>

        <div className="ml-auto flex items-center gap-2">
          {ready && state.user ? (
            <>
              <Link href="/pro" className="btn-primary text-sm">
                {state.user.pro ? "Pro ★" : "Upgrade"}
              </Link>
              <Link href="/profile" className="btn-ghost text-sm flex items-center gap-2">
                <span className="w-7 h-7 rounded-full bg-brand text-ink flex items-center justify-center font-bold">
                  {state.user.name[0]?.toUpperCase()}
                </span>
                <span className="hide-mobile">{state.user.name.split(" ")[0]}</span>
                {state.user.pro && <ProBadge />}
              </Link>
            </>
          ) : ready ? (
            <>
              <button className="btn-ghost text-sm" onClick={() => setOpen("signin")}>Sign in</button>
              <button className="btn-primary text-sm" onClick={() => setOpen("signup")}>Sign up</button>
            </>
          ) : null}
          <button
            className="md:hidden btn-ghost px-2 py-2"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="menu"
          >
            ☰
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="md:hidden border-t border-white/5 px-4 py-3 flex flex-col gap-1">
          <NavLink href="/play" onClick={() => setMenuOpen(false)}>Play</NavLink>
          <NavLink href="/daily" onClick={() => setMenuOpen(false)}>Daily Challenge</NavLink>
          <NavLink href="/battle" onClick={() => setMenuOpen(false)}>1v1 Battle</NavLink>
          <NavLink href="/layouts" onClick={() => setMenuOpen(false)}>Layouts</NavLink>
          <NavLink href="/leaderboard" onClick={() => setMenuOpen(false)}>Leaderboard</NavLink>
          <NavLink href="/courses" onClick={() => setMenuOpen(false)}>Learn</NavLink>
        </div>
      )}

      {open && (
        <AuthModal mode={open} onClose={() => setOpen(null)} onSwitch={(m) => setOpen(m)} />
      )}
    </header>
  );
}

function NavLink({ href, children, onClick }: { href: string; children: React.ReactNode; onClick?: () => void }) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className="px-3 py-2 rounded-md text-white/80 hover:text-white hover:bg-white/5 transition"
    >
      {children}
    </Link>
  );
}
