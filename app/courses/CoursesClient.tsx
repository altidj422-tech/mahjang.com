"use client";

import Link from "next/link";
import { useState } from "react";
import { COURSES, Lesson } from "@/lib/courses";
import { useAppState, useHydrated, canTakeLesson, bumpLesson, setCourse, FREE_LESSONS_PER_DAY } from "@/lib/store";
import ProBadge from "../components/ProBadge";

export default function CoursesClient() {
  const state = useAppState();
  const ready = useHydrated();
  const isPro = !!state.user?.pro;
  const [openLesson, setOpenLesson] = useState<Lesson | null>(null);
  const [gated, setGated] = useState<string | null>(null);

  if (!ready) return <div className="p-10 text-center text-white/60">Loading…</div>;

  function tryOpen(c: typeof COURSES[number], l: Lesson) {
    if ((c.pro || l.pro) && !isPro) {
      setGated("This lesson is Pro-only.");
      return;
    }
    const allowed = canTakeLesson(state);
    if (!allowed.ok) {
      setGated(allowed.reason);
      return;
    }
    setOpenLesson(l);
  }

  function completeLesson(l: Lesson) {
    if (!state.course.completedLessons.includes(l.id)) {
      bumpLesson();
      setCourse((c) => ({ ...c, completedLessons: [...c.completedLessons, l.id] }));
    }
    setOpenLesson(null);
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="flex items-end justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="font-display text-4xl">Learn Mahjong</h1>
          <p className="text-white/60 mt-1">Structured lessons from absolute beginner to Bullet-mode mastery.</p>
        </div>
        <div className="text-right">
          <div className="text-xs text-white/55">
            {isPro ? "Pro · unlimited lessons" : `${FREE_LESSONS_PER_DAY - state.quotas.lessonsCompleted} lessons left today`}
          </div>
          {!isPro && (
            <Link href="/pro" className="text-brand text-sm hover:underline">Unlock unlimited →</Link>
          )}
        </div>
      </div>

      <div className="space-y-6">
        {COURSES.map((c) => {
          const courseLocked = c.pro && !isPro;
          return (
            <div key={c.id} className="card p-5">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <div className="text-xs uppercase tracking-widest text-white/50">{c.level}</div>
                  <h2 className="font-display text-2xl flex items-center gap-2">
                    {c.title} {c.pro && <ProBadge small />}
                  </h2>
                  <p className="text-white/65 mt-1">{c.description}</p>
                </div>
              </div>
              <div className="grid md:grid-cols-2 gap-2 mt-4">
                {c.lessons.map((l) => {
                  const done = state.course.completedLessons.includes(l.id);
                  const locked = (c.pro || l.pro) && !isPro;
                  return (
                    <button
                      key={l.id}
                      className={"text-left rounded-xl p-3 border transition relative " + (locked ? "border-white/5 opacity-70" : "border-white/10 hover:border-white/30")}
                      onClick={() => tryOpen(c, l)}
                      disabled={locked}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-medium">{l.title}</span>
                        <span className="text-[11px] text-white/45">{l.minutes} min</span>
                      </div>
                      <p className="text-sm text-white/60 mt-1 line-clamp-2">{l.preview}</p>
                      <div className="flex items-center gap-2 mt-2">
                        {done && <span className="text-[10px] px-1.5 py-0.5 bg-jade/30 text-jade-light rounded">DONE</span>}
                        {l.pro && <ProBadge small />}
                        {locked && <span className="text-[10px] text-white/40">Pro</span>}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-8 text-center text-white/40 text-sm">
        More lessons land every month. The curriculum below is the MVP framework — full chapters drop in continuously.
      </div>

      {openLesson && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setOpenLesson(null)}>
          <div className="card max-w-2xl w-full p-6" onClick={(e) => e.stopPropagation()}>
            <div className="text-xs uppercase tracking-widest text-brand">{openLesson.level}</div>
            <h2 className="font-display text-2xl mb-3">{openLesson.title}</h2>
            <div className="space-y-3 text-white/80 mb-5">
              {openLesson.body.map((b, i) => <p key={i}>{b}</p>)}
            </div>
            <div className="flex gap-2 justify-end">
              <button className="btn-ghost" onClick={() => setOpenLesson(null)}>Close</button>
              <button className="btn-primary" onClick={() => completeLesson(openLesson)}>
                {state.course.completedLessons.includes(openLesson.id) ? "Done" : "Mark complete"}
              </button>
            </div>
          </div>
        </div>
      )}

      {gated && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setGated(null)}>
          <div className="card max-w-md w-full p-6 text-center" onClick={(e) => e.stopPropagation()}>
            <h2 className="font-display text-2xl mb-2">Learning quota</h2>
            <p className="text-white/70 mb-4">{gated}</p>
            <div className="flex gap-2 justify-center">
              <button className="btn-ghost" onClick={() => setGated(null)}>Close</button>
              <Link href="/pro" className="btn-primary">Get Pro</Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
