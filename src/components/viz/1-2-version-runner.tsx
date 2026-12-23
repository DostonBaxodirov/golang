"use client";

import { motion } from "motion/react";
import { Play } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/cn";

type Cell = { v: string; out: string; kind: "ok" | "changed" | "refuse" };

const SCENARIOS: { id: string; title: string; note: string; cells: Cell[] }[] = [
  {
    id: "old",
    title: "2012-yilgi kod (ioutil.ReadAll)",
    note: "io/ioutil Go 1.16 dan beri “deprecated”, lekin olib tashlanmagan — va hech qachon olib tashlanmaydi. Kod 14 yildan keyin ham o'zgarishsiz ishlaydi.",
    cells: ["1.0", "1.5", "1.11", "1.16", "1.18", "1.21", "1.22", "1.24", "1.26", "1.27"].map((v) => ({ v, out: "✓", kind: "ok" as const })),
  },
  {
    id: "loop121",
    title: "Loop + closure, go.mod: go 1.21",
    note: "Yangi toolchain eski modulni eski semantika bilan kompilyatsiya qiladi: go.mod 1.21 desa, natija har doim “3 3 3”.",
    cells: ["1.21", "1.22", "1.23", "1.24", "1.25", "1.26", "1.27"].map((v) => ({ v, out: "3 3 3", kind: "ok" as const })),
  },
  {
    id: "loop122",
    title: "Loop + closure, go.mod: go 1.22",
    note: "Modul o'zi “go 1.22” deb e'lon qilgandagina yangi semantika yoqiladi. Eski 1.21 toolchain esa bunday modulni qurishdan bosh tortadi (yoki GOTOOLCHAIN=auto bo'lsa yangi toolchain'ni yuklab oladi).",
    cells: [
      { v: "1.21", out: "go ≥ 1.22 kerak", kind: "refuse" },
      ...["1.22", "1.23", "1.24", "1.25", "1.26", "1.27"].map((v) => ({ v, out: "0 1 2", kind: "changed" as const })),
    ],
  },
];

/** Bir xil kodni turli Go toolchain versiyalarida “ishga tushirish” animatsiyasi. */
export function VersionRunner() {
  const [sid, setSid] = useState(SCENARIOS[0].id);
  const [run, setRun] = useState(0);
  const s = SCENARIOS.find((x) => x.id === sid)!;

  return (
    <div className="my-6 rounded-2xl border border-white/10 bg-gradient-to-b from-white/[0.04] to-transparent p-5">
      <div className="mb-4 flex flex-wrap items-center gap-2">
        {SCENARIOS.map((x) => (
          <button
            key={x.id}
            type="button"
            onClick={() => {
              setSid(x.id);
              setRun(0);
            }}
            className={cn("rounded-lg border px-3 py-1.5 text-xs transition", sid === x.id ? "border-go bg-go/15 text-go" : "border-white/10 text-zinc-400 hover:border-white/25")}
          >
            {x.title}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setRun((r) => r + 1)}
          className="ml-auto inline-flex items-center gap-1.5 rounded-lg bg-go px-3 py-1.5 text-sm font-semibold text-black hover:brightness-110"
        >
          <Play size={14} /> Barcha versiyalarda
        </button>
      </div>

      <div key={`${sid}-${run}`} className="grid grid-cols-2 gap-2 sm:grid-cols-4 md:grid-cols-5">
        {s.cells.map((c, i) => (
          <div key={c.v} className="rounded-lg border border-white/10 bg-black/30 p-2.5 text-center">
            <div className="font-mono text-[11px] text-zinc-500">Go {c.v}</div>
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={run > 0 ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: i * 0.18 }}
              className={cn(
                "mt-1 font-mono text-sm",
                c.kind === "ok" && "text-emerald-400",
                c.kind === "changed" && "text-go",
                c.kind === "refuse" && "text-xs text-amber-400",
              )}
            >
              {c.out}
            </motion.div>
            {run === 0 && <div className="mt-1 font-mono text-sm text-zinc-700">…</div>}
          </div>
        ))}
      </div>
      <p className="mt-4 text-sm text-zinc-400">{s.note}</p>
    </div>
  );
}
