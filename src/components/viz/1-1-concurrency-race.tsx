"use client";

import { motion } from "motion/react";
import { Play, RotateCcw } from "lucide-react";
import { useState } from "react";

const SERVICES = [
  { name: "users", ms: 300, color: "bg-sky-400" },
  { name: "orders", ms: 200, color: "bg-violet-400" },
  { name: "payments", ms: 100, color: "bg-emerald-400" },
];
const TOTAL_SEQ = SERVICES.reduce((a, s) => a + s.ms, 0); // 600ms
// Ketma-ket rejimda har bir so'rov boshlanish vaqti: oldingilarining yig'indisi
const SEQ_START = SERVICES.map((_, i) => SERVICES.slice(0, i).reduce((a, s) => a + s.ms, 0));
const SCALE = 5; // animatsiya 5 barobar sekinlashtirilgan

/**
 * Ketma-ket va goroutine bilan parallel so'rovlarni vizual taqqoslash.
 * Chap tomonda — har bir so'rov oldingisini kutadi; o'ngda — hammasi bir vaqtda.
 */
export function ConcurrencyRace() {
  const [run, setRun] = useState(0); // har "ijro" da yangi kalit — animatsiya qaytadan boshlanadi

  return (
    <div className="my-6 rounded-2xl border border-white/10 bg-gradient-to-b from-white/[0.04] to-transparent p-5">
      <div className="mb-4 flex items-center justify-between">
        <div className="text-sm font-semibold text-zinc-200">3 ta servisga so'rov: ketma-ket vs goroutine</div>
        <button
          type="button"
          onClick={() => setRun((r) => r + 1)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-go px-3 py-1.5 text-sm font-semibold text-black hover:brightness-110"
        >
          {run === 0 ? <Play size={14} /> : <RotateCcw size={14} />}
          {run === 0 ? "Boshlash" : "Qayta"}
        </button>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Lane key={`seq-${run}`} title="Ketma-ket (bitta oqim)" running={run > 0} sequential />
        <Lane key={`par-${run}`} title="Goroutine'lar bilan" running={run > 0} />
      </div>

      <p className="mt-4 text-xs text-zinc-500">
        Animatsiya {SCALE}× sekinlashtirilgan. Ketma-ket: 300+200+100 = <b className="text-zinc-300">600ms</b>. Parallel: eng sekin
        so'rov qancha bo'lsa, shuncha — <b className="text-go">300ms</b>.
      </p>
    </div>
  );
}

function Lane({ title, running, sequential }: { title: string; running: boolean; sequential?: boolean }) {
  const total = sequential ? TOTAL_SEQ : Math.max(...SERVICES.map((s) => s.ms));

  return (
    <div className="rounded-xl border border-white/10 bg-black/30 p-4">
      <div className="mb-3 flex items-center justify-between text-xs">
        <span className="font-medium text-zinc-300">{title}</span>
        <motion.span
          className="font-mono text-zinc-500"
          initial={{ opacity: 0 }}
          animate={running ? { opacity: 1 } : {}}
          transition={{ delay: (total * SCALE) / 1000 }}
        >
          jami: <b className={sequential ? "text-amber-300" : "text-go"}>{total}ms</b>
        </motion.span>
      </div>
      <div className="space-y-2.5">
        {SERVICES.map((s, i) => {
          const delay = sequential ? SEQ_START[i] : 0;
          return (
            <div key={s.name} className="flex items-center gap-2">
              <span className="w-16 font-mono text-[11px] text-zinc-500">{s.name}</span>
              <div className="relative h-5 flex-1 overflow-hidden rounded bg-white/5">
                <motion.div
                  className={`absolute inset-y-0 ${s.color} rounded`}
                  style={{ left: `${(delay / TOTAL_SEQ) * 100}%` }}
                  initial={{ width: 0 }}
                  animate={running ? { width: `${(s.ms / TOTAL_SEQ) * 100}%` } : {}}
                  transition={{ delay: (delay * SCALE) / 1000, duration: (s.ms * SCALE) / 1000, ease: "linear" }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
