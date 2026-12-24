"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { cn } from "@/lib/cn";

type LayerKey = "os" | "user" | "goroot" | "builtin";
type Var = {
  name: string;
  /** har bir qatlamdagi namunaviy qiymat; null — bu qatlamda umuman bo'lmaydi */
  values: Record<LayerKey, string | null>;
  note: string;
};

/** Qiymatlar va ustuvorlik Go 1.26 da tekshirilgan (izolyatsiyalangan HOME bilan). */
const vars: Var[] = [
  {
    name: "GOPROXY",
    values: { os: "direct", user: "https://goproxy.io,direct", goroot: "https://proxy.golang.org,direct", builtin: null },
    note: "Standart qiymat Go ichida emas, $GOROOT/go.env faylida. Korporativ proxy odatda go env -w bilan yoziladi.",
  },
  {
    name: "GOTOOLCHAIN",
    values: { os: "local", user: "go1.27.4", goroot: "auto", builtin: null },
    note: "go.env dagi auto — go.mod talab qilsa yangi toolchain yuklab olinadi (1.3 dars). CI'da ko'pincha GOTOOLCHAIN=local muhit o'zgaruvchisi qo'yiladi.",
  },
  {
    name: "GOPATH",
    values: { os: "/work", user: "/data/go", goroot: null, builtin: "$HOME/go" },
    note: "go.env da yo'q: standart qiymatni go o'zi hisoblaydi (1.5 dars). go env -w GOPATH nisbiy yo'lni rad etadi.",
  },
  {
    name: "GOFLAGS",
    values: { os: "-mod=vendor", user: "-mod=readonly -trimpath", goroot: null, builtin: "" },
    note: "Har bir go buyrug'iga qo'shiladigan bayroqlar. go env -w ularni tekshirmasdan saqlaydi — noto'g'ri qiymat barcha buyruqlarni buzadi.",
  },
];

const layers: { key: LayerKey; title: string; how: string }[] = [
  { key: "os", title: "1. OS muhit o'zgaruvchisi", how: "export GOPROXY=…  yoki  GOPROXY=… go build" },
  { key: "user", title: "2. go env -w fayli", how: "~/.config/go/env  (go env GOENV)" },
  { key: "goroot", title: "3. $GOROOT/go.env", how: "Go distributivi bilan keladi, tahrirlanmaydi" },
  { key: "builtin", title: "4. Ichki standart", how: "go buyrug'i o'zi hisoblaydi" },
];

export function EnvLayers() {
  const [vi, setVi] = useState(0);
  const [on, setOn] = useState<Record<LayerKey, boolean>>({ os: false, user: true, goroot: true, builtin: true });
  const [goenvOff, setGoenvOff] = useState(false);
  const v = vars[vi];

  const active = (k: LayerKey) => v.values[k] !== null && (k === "goroot" || k === "builtin" || on[k]) && !(k === "user" && goenvOff);
  const winner = layers.find((l) => active(l.key))?.key;
  const value = winner ? v.values[winner] : "";

  return (
    <div className="my-6 rounded-2xl border border-white/10 bg-gradient-to-b from-white/[0.04] to-transparent p-5">
      <div className="mb-3 text-sm font-semibold text-zinc-200">Qaysi qiymat yutadi?</div>
      <div className="mb-4 flex flex-wrap gap-2">
        {vars.map((x, i) => (
          <button
            key={x.name}
            type="button"
            onClick={() => setVi(i)}
            className={cn(
              "rounded-lg border px-3 py-1 font-mono text-xs transition",
              i === vi ? "border-go bg-go text-black" : "border-white/10 text-zinc-400 hover:bg-white/5",
            )}
          >
            {x.name}
          </button>
        ))}
        <label className="ml-auto flex cursor-pointer items-center gap-2 text-xs text-zinc-400">
          <input type="checkbox" checked={goenvOff} onChange={(e) => setGoenvOff(e.target.checked)} className="accent-[var(--color-go)]" />
          <code>GOENV=off</code>
        </label>
      </div>

      <div className="space-y-2">
        {layers.map((l) => {
          const val = v.values[l.key];
          const toggleable = l.key === "os" || l.key === "user";
          const disabled = val === null || (l.key === "user" && goenvOff);
          const isWinner = winner === l.key;
          return (
            <motion.div
              key={l.key}
              layout
              className={cn(
                "flex flex-col gap-2 rounded-lg border px-3 py-2 sm:flex-row sm:items-center sm:justify-between",
                isWinner ? "border-go bg-go/15" : active(l.key) ? "border-white/15 bg-white/[0.03] opacity-60" : "border-white/5 opacity-40",
              )}
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-sm text-zinc-200">
                  {l.title}
                  {isWinner && <span className="rounded bg-go px-1.5 text-[10px] font-semibold text-black">YUTDI</span>}
                  {!isWinner && active(l.key) && <span className="text-[10px] text-zinc-500">bosib o'tildi</span>}
                </div>
                <div className="font-mono text-[11px] text-zinc-500">{l.how}</div>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <code className="break-all text-xs text-zinc-300">
                  {val === null ? "— bu yerda yo'q" : l.key === "goroot" || l.key === "builtin" ? val || "(bo'sh)" : `${v.name}=${val}`}
                </code>
                {toggleable && (
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() => setOn((o) => ({ ...o, [l.key]: !o[l.key] }))}
                    className={cn(
                      "rounded-md border px-2 py-0.5 text-[11px] transition disabled:cursor-not-allowed disabled:opacity-40",
                      on[l.key] && !disabled ? "border-go text-go" : "border-white/15 text-zinc-500",
                    )}
                  >
                    {on[l.key] && !disabled ? "o'rnatilgan" : "yo'q"}
                  </button>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={`${vi}-${winner}-${goenvOff}`}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-4 rounded-xl border border-white/10 bg-black/50 p-3"
        >
          <div className="font-mono text-[13px] text-emerald-200">
            $ go env {v.name}
            <br />
            {value || <span className="text-zinc-500">(bo'sh qator)</span>}
          </div>
          <p className="mt-2 text-sm text-zinc-400">{v.note}</p>
          {goenvOff && (
            <p className="mt-1 text-sm text-amber-300/90">
              GOENV=off: foydalanuvchi fayli butunlay o'qilmaydi. Bu “toza” muhitda xatoni takrorlash uchun qulay.
            </p>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
