"use client";

import { motion, useInView } from "motion/react";
import { useEffect, useRef, useState } from "react";

export type TermLine = { cmd?: string; out?: string };

/** Terminalda buyruqlar "yozilayotgandek" animatsiya qilinadi. */
export function Terminal({ lines, title = "terminal" }: { lines: TermLine[]; title?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  const [shown, setShown] = useState(0); // nechta qator to'liq ko'rsatilgan
  const [typed, setTyped] = useState(""); // joriy buyruqning yozilgan qismi

  useEffect(() => {
    if (!inView || shown >= lines.length) return;
    const line = lines[shown];
    const cmd = line.cmd ?? "";
    if (typed.length < cmd.length) {
      const t = setTimeout(() => setTyped(cmd.slice(0, typed.length + 1)), 35);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => { setShown((s) => s + 1); setTyped(""); }, line.out ? 450 : 250);
    return () => clearTimeout(t);
  }, [inView, shown, typed, lines]);

  return (
    <div ref={ref} className="my-6 overflow-hidden rounded-xl border border-white/10 bg-black font-mono text-[13px] shadow-lg shadow-black/40">
      <div className="flex items-center gap-2 border-b border-white/10 bg-white/[0.04] px-4 py-2 text-xs text-zinc-500">
        <span className="flex gap-1.5">
          <i className="size-2.5 rounded-full bg-red-500/70" />
          <i className="size-2.5 rounded-full bg-yellow-500/70" />
          <i className="size-2.5 rounded-full bg-green-500/70" />
        </span>
        <span className="ml-2">{title}</span>
        <button type="button" onClick={() => { setShown(0); setTyped(""); }} className="ml-auto hover:text-zinc-300">↻ qayta</button>
      </div>
      <div className="space-y-1 p-4">
        {lines.slice(0, shown).map((l, i) => (
          <motion.div key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            {l.cmd !== undefined && <div><span className="text-go">$</span> <span className="text-zinc-100">{l.cmd}</span></div>}
            {l.out && <pre className="whitespace-pre-wrap text-zinc-400">{l.out}</pre>}
          </motion.div>
        ))}
        {shown < lines.length && (
          <div>
            <span className="text-go">$</span> <span className="text-zinc-100">{typed}</span>
            <span className="ml-0.5 inline-block h-4 w-2 translate-y-0.5 animate-pulse bg-zinc-300" />
          </div>
        )}
      </div>
    </div>
  );
}
