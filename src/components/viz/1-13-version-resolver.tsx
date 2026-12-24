"use client";

import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";

/**
 * go install pkg@QUERY → qaysi versiya o'rnatiladi. Natijalar Go 1.26 da lokal file:// proxy'dagi
 * example.com/devtools moduli bilan tekshirilgan (v1.2.1 go.mod'ida `retract v1.2.0`).
 */

type V = { v: string; pre?: boolean; retracted?: boolean };
const versions: V[] = [
  { v: "v1.0.0" },
  { v: "v1.1.0" },
  { v: "v1.2.0", retracted: true },
  { v: "v1.2.1" },
  { v: "v1.3.0-rc.1", pre: true },
];

type Rule = "release" | "noRetract" | "prefix11" | "lt121" | "exact120" | "exactRc" | "major1";
type Query = {
  q: string;
  steps: { label: string; rule: Rule }[];
  pick: string | null;
  out: string;
  note: string;
};

const queries: Query[] = [
  {
    q: "@latest",
    steps: [
      { label: "prerelease'lar chiqariladi (reliz bor ekan)", rule: "release" },
      { label: "retract qilinganlar chiqariladi", rule: "noRetract" },
    ],
    pick: "v1.2.1",
    out: "lint v1.2.1",
    note: "Eng yuqori reliz, retract qilinmagan. v1.3.0-rc.1 kattaroq bo'lsa ham tanlanmaydi — prerelease faqat reliz umuman bo'lmasa olinadi.",
  },
  {
    q: "@v1",
    steps: [
      { label: "faqat v1.x.x", rule: "major1" },
      { label: "prerelease va retract chiqariladi", rule: "noRetract" },
    ],
    pick: "v1.2.1",
    out: "lint v1.2.1",
    note: "Qisman versiya: shu prefiksli eng yuqori reliz.",
  },
  {
    q: "@v1.1",
    steps: [{ label: "faqat v1.1.x", rule: "prefix11" }],
    pick: "v1.1.0",
    out: "lint v1.1.0",
    note: "@v1.1 = v1.1.x ichidagi eng yangisi. Patch yangilanishlarini olish, minor'ni esa qotirish uchun.",
  },
  {
    q: "@<v1.2.1",
    steps: [
      { label: "v1.2.1 dan kichiklar", rule: "lt121" },
      { label: "retract qilinganlar chiqariladi", rule: "noRetract" },
    ],
    pick: "v1.1.0",
    out: "lint v1.1.0",
    note: "Taqqoslash so'rovi (<, <=, >, >=): mos keladigan eng yaqin versiya. v1.2.0 retract qilingani uchun o'tkazib yuborildi.",
  },
  {
    q: "@v1.2.0",
    steps: [{ label: "aniq versiya — filtrlarsiz", rule: "exact120" }],
    pick: "v1.2.0",
    out: "lint v1.2.0",
    note: "Aniq versiya retract qilingan bo'lsa ham o'rnatiladi va go install hech qanday ogohlantirish chiqarmaydi! Retract faqat so'rovlarga (@latest, @v1, <…) ta'sir qiladi.",
  },
  {
    q: "@v1.3.0-rc.1",
    steps: [{ label: "aniq versiya", rule: "exactRc" }],
    pick: "v1.3.0-rc.1",
    out: "lint v1.3.0-rc.1",
    note: "Prerelease'ni faqat aniq so'rasangiz olasiz — beta-testerlar uchun.",
  },
];

function passes(v: V, rule: Rule): boolean {
  switch (rule) {
    case "release":
      return !v.pre;
    case "noRetract":
      return !v.pre && !v.retracted;
    case "prefix11":
      return v.v.startsWith("v1.1.") && !v.pre;
    case "lt121":
      return ["v1.0.0", "v1.1.0", "v1.2.0"].includes(v.v);
    case "exact120":
      return v.v === "v1.2.0";
    case "exactRc":
      return v.v === "v1.3.0-rc.1";
    case "major1":
      return v.v.startsWith("v1.");
  }
}

export function VersionResolver() {
  const [qi, setQi] = useState(0);
  const [step, setStep] = useState(0);
  const q = queries[qi];
  const total = q.steps.length + 2; // ro'yxat + filtrlar + tanlov

  useEffect(() => {
    if (step >= total) return;
    const t = setTimeout(() => setStep((s) => s + 1), 750);
    return () => clearTimeout(t);
  }, [step, total]);

  const alive = (v: V) => {
    const applied = Math.max(0, Math.min(step - 1, q.steps.length));
    return q.steps.slice(0, applied).every((s) => passes(v, s.rule));
  };
  const done = step >= total;

  return (
    <div className="my-6 rounded-2xl border border-white/10 bg-gradient-to-b from-white/[0.04] to-transparent p-5">
      <div className="mb-1 text-sm font-semibold text-zinc-200">Versiya so'rovi qanday hal qilinadi</div>
      <div className="mb-3 text-xs text-zinc-500">
        Modul <code>example.com/devtools</code>: proxy'dagi <code>@v/list</code> + v1.2.1 go.mod'idagi{" "}
        <code>retract v1.2.0</code>
      </div>

      <div className="mb-4 flex flex-wrap gap-1.5">
        {queries.map((x, i) => (
          <button
            key={x.q}
            type="button"
            onClick={() => {
              setQi(i);
              setStep(0);
            }}
            className={cn(
              "rounded-md border px-2 py-0.5 font-mono text-[11px] transition",
              i === qi ? "border-go bg-go text-black" : "border-white/10 text-zinc-400 hover:bg-white/5",
            )}
          >
            {x.q}
          </button>
        ))}
      </div>

      <div className="rounded-lg border border-white/10 bg-black/60 px-3 py-2 font-mono text-[12.5px] text-zinc-200">
        <span className="text-go">$ </span>go install example.com/devtools/cmd/lint{q.q}
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {versions.map((v) => {
          const on = step === 0 ? false : alive(v);
          const picked = done && v.v === q.pick;
          return (
            <motion.div
              key={v.v}
              animate={{ opacity: step === 0 ? 0.3 : on ? 1 : 0.25, scale: picked ? 1.08 : 1 }}
              className={cn(
                "relative rounded-lg border px-3 py-2 font-mono text-[12px]",
                picked
                  ? "border-emerald-400 bg-emerald-500/15 text-emerald-200"
                  : on
                    ? "border-go/50 bg-go/10 text-zinc-100"
                    : "border-white/10 text-zinc-500 line-through",
              )}
            >
              {v.v}
              <div className="mt-0.5 text-[10px] no-underline">
                {v.retracted ? <span className="text-red-300">retracted</span> : v.pre ? <span className="text-amber-300">prerelease</span> : <span className="text-zinc-500">reliz</span>}
              </div>
            </motion.div>
          );
        })}
      </div>

      <ol className="mt-4 space-y-1 text-[12px]">
        <li className={cn(step >= 1 ? "text-zinc-300" : "text-zinc-600")}>1. Proxy'dan versiyalar ro'yxati olinadi</li>
        {q.steps.map((s, i) => (
          <li key={s.label} className={cn(step >= i + 2 ? "text-zinc-300" : "text-zinc-600")}>
            {i + 2}. {s.label}
          </li>
        ))}
        <li className={cn(done ? "text-emerald-300" : "text-zinc-600")}>
          {q.steps.length + 2}. Tanlov: {done ? q.pick : "…"} → yuklab olish, build, GOBIN'ga yozish
        </li>
      </ol>

      {done && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-3 space-y-2">
          <pre className="rounded-lg border border-white/10 bg-black/60 p-3 font-mono text-[12px] text-zinc-300">
            {`go: downloading example.com/devtools ${q.pick}\n$ lint\n${q.out}`}
          </pre>
          <p className="text-[12px] text-zinc-400">{q.note}</p>
        </motion.div>
      )}
    </div>
  );
}
