"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useMemo, useState } from "react";

type Pkg = "main" | "api" | "db" | "config";
const P = "example.com/once";
const path: Record<Pkg, string> = { main: P, api: `${P}/api`, db: `${P}/db`, config: `${P}/config` };
const file: Record<Pkg, string> = { main: "main.go", api: "api.go", db: "db.go", config: "config.go" };
const pos: Record<Pkg, { x: number; y: number }> = {
  main: { x: 200, y: 30 },
  api: { x: 90, y: 120 },
  db: { x: 310, y: 120 },
  config: { x: 200, y: 210 },
};

/**
 * Go 1.21+ init tartibi: paketlar import yo'li bo'yicha saralanadi; har qadamda barcha importlari
 * init bo'lgan birinchi paket init qilinadi. Natijalar va sikl xabari Go 1.26 da tekshirilgan.
 */
function initOrder(edges: Record<Pkg, Pkg[]>): Pkg[] {
  const sorted = (Object.keys(path) as Pkg[]).sort((a, b) => path[a].localeCompare(path[b]));
  const done: Pkg[] = [];
  while (done.length < sorted.length) {
    const next = sorted.find((p) => !done.includes(p) && edges[p].every((d) => done.includes(d)));
    if (!next) break;
    done.push(next);
  }
  return done;
}

/** go buyrug'i kabi: main'dan importlar tartibida DFS, birinchi uchragan sikl. */
function findCycle(edges: Record<Pkg, Pkg[]>): Pkg[] | null {
  const stack: Pkg[] = [];
  const seen = new Set<Pkg>();
  const dfs = (p: Pkg): Pkg[] | null => {
    const i = stack.indexOf(p);
    if (i >= 0) return [...stack, p];
    if (seen.has(p)) return null;
    seen.add(p);
    stack.push(p);
    for (const d of [...edges[p]].sort((a, b) => path[a].localeCompare(path[b]))) {
      const c = dfs(d);
      if (c) return c;
    }
    stack.pop();
    return null;
  };
  return dfs("main");
}

export function ImportGraph() {
  const [dbApi, setDbApi] = useState(false);
  const [cfgDb, setCfgDb] = useState(false);
  const [step, setStep] = useState(0);

  const edges = useMemo<Record<Pkg, Pkg[]>>(
    () => ({
      main: ["api", "db"],
      api: ["config"],
      db: dbApi ? ["api", "config"] : ["config"],
      config: cfgDb ? ["db"] : [],
    }),
    [dbApi, cfgDb],
  );
  const cycle = findCycle(edges);
  const order = cycle ? [] : initOrder(edges);

  useEffect(() => {
    if (cycle || step >= order.length) return;
    const t = setTimeout(() => setStep((s) => s + 1), 800);
    return () => clearTimeout(t);
  }, [step, order.length, cycle]);

  const restart = () => setStep(0);
  const inCycle = (a: Pkg, b: Pkg) => {
    if (!cycle) return false;
    const start = cycle.indexOf(cycle[cycle.length - 1]);
    const loop = cycle.slice(start);
    return loop.some((x, i) => x === a && loop[i + 1] === b);
  };

  const cycleMsg = cycle
    ? [`package ${path.main}`, ...cycle.slice(1).map((p, i) => `\timports ${path[p]} from ${file[cycle[i]]}`)].join("\n") +
      ": import cycle not allowed"
    : "";

  return (
    <div className="my-6 rounded-2xl border border-white/10 bg-gradient-to-b from-white/[0.04] to-transparent p-5">
      <div className="mb-3 flex flex-wrap items-center gap-4 text-sm">
        <span className="font-semibold text-zinc-200">Import grafi va init tartibi</span>
        <label className="flex cursor-pointer items-center gap-2 text-xs text-zinc-400">
          <input type="checkbox" checked={dbApi} onChange={(e) => { setDbApi(e.target.checked); restart(); }} />
          db → api import qilsin
        </label>
        <label className="flex cursor-pointer items-center gap-2 text-xs text-zinc-400">
          <input type="checkbox" checked={cfgDb} onChange={(e) => { setCfgDb(e.target.checked); restart(); }} />
          config → db import qilsin
        </label>
        <button type="button" onClick={restart} className="ml-auto text-xs text-zinc-500 hover:text-zinc-300">
          ↻ qayta
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <svg viewBox="0 0 400 250" className="w-full rounded-xl border border-white/10 bg-black/40">
          <defs>
            <marker id="arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="#71717a" />
            </marker>
            <marker id="arr-red" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="#f87171" />
            </marker>
          </defs>
          {(Object.keys(edges) as Pkg[]).flatMap((a) =>
            edges[a].map((b) => {
              const A = pos[a];
              const B = pos[b];
              const dx = B.x - A.x;
              const dy = B.y - A.y;
              const len = Math.hypot(dx, dy);
              const k = 30 / len;
              const red = inCycle(a, b);
              // ikki tomonlama yo'nalishda chiziqlar ustma-ust tushmasligi uchun biroz egamiz
              const mx = (A.x + B.x) / 2 - dy * 0.15;
              const my = (A.y + B.y) / 2 + dx * 0.15;
              return (
                <path
                  key={`${a}-${b}`}
                  d={`M ${A.x + dx * k} ${A.y + dy * k} Q ${mx} ${my} ${B.x - dx * k} ${B.y - dy * k}`}
                  fill="none"
                  stroke={red ? "#f87171" : "#52525b"}
                  strokeWidth={red ? 2.5 : 1.5}
                  markerEnd={red ? "url(#arr-red)" : "url(#arr)"}
                />
              );
            }),
          )}
          {(Object.keys(pos) as Pkg[]).map((p) => {
            const idx = order.indexOf(p);
            const lit = !cycle && idx >= 0 && idx < step;
            return (
              <g key={p}>
                <motion.circle
                  cx={pos[p].x}
                  cy={pos[p].y}
                  r={26}
                  animate={{ fill: lit ? "#00add8" : "#18181b", stroke: cycle && cycle.includes(p) ? "#f87171" : "#3f3f46" }}
                  strokeWidth={2}
                />
                <text x={pos[p].x} y={pos[p].y + 4} textAnchor="middle" className="font-mono" fontSize="12" fill={lit ? "#000" : "#e4e4e7"}>
                  {p}
                </text>
                {lit && (
                  <text x={pos[p].x + 24} y={pos[p].y - 18} fontSize="11" fill="#5dc9e2" className="font-mono">
                    {idx + 1}
                  </text>
                )}
              </g>
            );
          })}
        </svg>

        <AnimatePresence mode="wait">
          <motion.div key={`${dbApi}-${cfgDb}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-2">
            {cycle ? (
              <>
                <pre className="whitespace-pre-wrap rounded-lg border border-red-500/40 bg-red-500/10 p-3 font-mono text-[11px] text-red-200">
                  {"$ go build .\n" + cycleMsg}
                </pre>
                <p className="text-sm text-zinc-400">
                  Go'da import sikli taqiqlangan — hatto ikki paket bir-birini bilvosita import qilsa ham. Yechim: umumiy
                  qismni uchinchi paketga chiqarish yoki bog'liqlikni interfeys orqali teskari aylantirish.
                </p>
              </>
            ) : (
              <>
                <pre className="rounded-lg border border-white/10 bg-black/60 p-3 font-mono text-[12px] text-zinc-300">
                  {"$ go run .\n"}
                  {order.slice(0, step).map((p) => (
                    <motion.span key={p} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="block text-emerald-200">
                      {p}: init
                    </motion.span>
                  ))}
                  {step >= order.length && <span className="block text-zinc-400">main()</span>}
                </pre>
                <p className="text-sm text-zinc-400">
                  config ikki paketdan import qilinadi, lekin init <strong>bir marta</strong> bo'ladi. Tartib qoidasi (Go
                  1.21+): paketlar import yo'li bo'yicha saralanadi va har qadamda barcha importlari tayyor bo'lgan birinchi
                  paket init qilinadi. main — har doim oxirida.
                </p>
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
