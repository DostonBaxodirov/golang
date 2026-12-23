"use client";

import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from "lucide-react";
import { type ReactNode, useEffect, useState } from "react";
import { cn } from "@/lib/cn";

export type Step = { title: string; body: ReactNode };

/**
 * Jarayonni qadam-baqadam animatsiya bilan ko'rsatadi
 * (masalan: kompilyatsiya bosqichlari, goroutine scheduling, slice o'sishi).
 * `body` ichiga istalgan JSX/vizual qo'yish mumkin.
 */
export function StepPlayer({ steps, title, interval = 3500 }: { steps: Step[]; title?: string; interval?: number }) {
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(false);
  const last = steps.length - 1;

  useEffect(() => {
    if (!playing) return;
    const t = setTimeout(() => {
      const n = Math.min(last, i + 1);
      setI(n);
      if (n >= last) setPlaying(false);
    }, interval);
    return () => clearTimeout(t);
  }, [playing, i, last, interval]);

  return (
    <div className="my-6 overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-b from-white/[0.04] to-transparent">
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5">
        <span className="text-sm font-semibold text-zinc-200">{title ?? "Vizualizatsiya"}</span>
        <span className="font-mono text-xs text-zinc-500">{i + 1} / {steps.length}</span>
      </div>

      <div className="flex gap-1 px-4 pt-3">
        {steps.map((_, k) => (
          <button key={k} type="button" aria-label={`Qadam ${k + 1}`} onClick={() => setI(k)} className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
            <motion.div className="h-full bg-go" initial={false} animate={{ width: k <= i ? "100%" : "0%" }} transition={{ duration: 0.4 }} />
          </button>
        ))}
      </div>

      <div className="relative min-h-48 px-5 py-5">
        <AnimatePresence mode="wait">
          <motion.div key={i} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.3 }}>
            <h4 className="mb-2 font-semibold text-go">{steps[i].title}</h4>
            <div className="text-zinc-300">{steps[i].body}</div>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="flex items-center justify-center gap-2 border-t border-white/10 px-4 py-2.5">
        <Ctrl label="Boshiga" onClick={() => { setI(0); setPlaying(false); }}><RotateCcw size={16} /></Ctrl>
        <Ctrl label="Oldingi" disabled={i === 0} onClick={() => setI((x) => Math.max(0, x - 1))}><ChevronLeft size={18} /></Ctrl>
        <Ctrl label={playing ? "To'xtatish" : "Ijro etish"} primary onClick={() => { if (i >= last) setI(0); setPlaying((p) => !p); }}>
          {playing ? <Pause size={16} /> : <Play size={16} />}
        </Ctrl>
        <Ctrl label="Keyingi" disabled={i === last} onClick={() => setI((x) => Math.min(last, x + 1))}><ChevronRight size={18} /></Ctrl>
      </div>
    </div>
  );
}

function Ctrl({ children, onClick, disabled, primary, label }: { children: ReactNode; onClick: () => void; disabled?: boolean; primary?: boolean; label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "grid size-9 place-items-center rounded-full transition disabled:opacity-30",
        primary ? "bg-go text-black hover:brightness-110" : "text-zinc-300 hover:bg-white/10",
      )}
    >
      {children}
    </button>
  );
}
