"use client";

import { motion } from "motion/react";

const ROOTS = [
  {
    lang: "C",
    year: "1972",
    gave: "Sintaksis, ifodalar, pointerlar, kompilyatsiya qilinadigan tezkor kod",
    color: "from-sky-500/30",
  },
  {
    lang: "Pascal → Modula → Oberon",
    year: "1970–1987",
    gave: "Paketlar, e'lon sintaksisi (nom oldin, tur keyin), aniq va qat'iy tiplar",
    color: "from-violet-500/30",
  },
  {
    lang: "CSP → Newsqueak → Limbo",
    year: "1978–1995",
    gave: "Goroutine va channel'lar: jarayonlar xabar almashib ishlaydi",
    color: "from-emerald-500/30",
  },
];

/** Go qaysi tillardan nimani olgan — animatsion "DNK" sxemasi. */
export function GoDna() {
  return (
    <div className="my-6 rounded-2xl border border-white/10 bg-gradient-to-b from-white/[0.04] to-transparent p-5">
      <div className="grid gap-3 md:grid-cols-3">
        {ROOTS.map((r, i) => (
          <motion.div
            key={r.lang}
            initial={{ opacity: 0, y: -16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.15 }}
            className={`rounded-xl border border-white/10 bg-gradient-to-b ${r.color} to-transparent p-4`}
          >
            <div className="font-mono text-[11px] text-zinc-500">{r.year}</div>
            <div className="font-semibold text-white">{r.lang}</div>
            <div className="mt-1.5 text-sm text-zinc-300">{r.gave}</div>
          </motion.div>
        ))}
      </div>

      <svg viewBox="0 0 300 50" className="h-12 w-full" preserveAspectRatio="none" aria-hidden>
        {[50, 150, 250].map((x, i) => (
          <motion.path
            key={x}
            d={`M ${x} 0 C ${x} 30, 150 20, 150 50`}
            fill="none"
            stroke="#00add8"
            strokeWidth="1.5"
            vectorEffect="non-scaling-stroke"
            initial={{ pathLength: 0, opacity: 0 }}
            whileInView={{ pathLength: 1, opacity: 0.8 }}
            viewport={{ once: true }}
            transition={{ delay: 0.5 + i * 0.15, duration: 0.6 }}
          />
        ))}
      </svg>

      <motion.div
        initial={{ opacity: 0, scale: 0.85 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        transition={{ delay: 1.1, type: "spring" }}
        className="mx-auto max-w-md rounded-xl border border-go/50 bg-go/10 p-4 text-center"
      >
        <div className="font-mono text-2xl font-black text-go">Go</div>
        <div className="mt-1 text-sm text-zinc-300">
          + garbage collector, interfeyslar, tezkor kompilyatsiya, bitta binary — va <b className="text-white">ataylab olib tashlangan</b>{" "}
          narsalar: meros, exception, makrolar, operator overloading.
        </div>
      </motion.div>
    </div>
  );
}
