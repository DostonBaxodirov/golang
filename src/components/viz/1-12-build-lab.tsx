"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { cn } from "@/lib/cn";

/**
 * go build laboratoriyasi. Barcha natijalar Go 1.26 da example.com/shop loyihasida
 * (main.go + internal/greet + cmd/api + cmd/worker) tekshirilgan; o'lchamlar baytda o'lchangan.
 */

type Target = "." | "./cmd/api" | "./cmd/..." | "./internal/greet";
type Out = "" | "bin/" | "bin/app";
type Plat = "linux/amd64" | "windows/amd64" | "darwin/arm64";

const targets: { v: Target; hint: string }[] = [
  { v: ".", hint: "modul ildizidagi main" },
  { v: "./cmd/api", hint: "bitta dastur" },
  { v: "./cmd/...", hint: "api + worker" },
  { v: "./internal/greet", hint: "kutubxona" },
];
const outs: { v: Out; label: string }[] = [
  { v: "", label: "-o yo'q" },
  { v: "bin/", label: "-o bin/" },
  { v: "bin/app", label: "-o bin/app" },
];
const plats: Plat[] = ["linux/amd64", "windows/amd64", "darwin/arm64"];

/** O'lchangan o'lchamlar (shop binary, Go 1.26). */
const sizes: Record<Plat, { base: number; sw: number }> = {
  "linux/amd64": { base: 2473188, sw: 1638562 },
  "windows/amd64": { base: 2539520, sw: 1723392 },
  "darwin/arm64": { base: 2545362, sw: 1691442 },
};
const raceSize = { base: 3118071, sw: 2175241 };

function mb(n: number) {
  return (n / 1024 / 1024).toFixed(2) + " MB";
}

function Toggle({ on, set, children }: { on: boolean; set: (v: boolean) => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={() => set(!on)}
      className={cn(
        "rounded-md border px-2 py-0.5 font-mono text-[11px] transition",
        on ? "border-amber-400/60 bg-amber-500/15 text-amber-200" : "border-white/10 text-zinc-500 hover:bg-white/5",
      )}
    >
      {children}
    </button>
  );
}

function Pills<T extends string>({
  items,
  value,
  set,
}: {
  items: { v: T; label: string }[];
  value: T;
  set: (v: T) => void;
}) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {items.map((x) => (
        <button
          key={x.v || "none"}
          type="button"
          onClick={() => set(x.v)}
          className={cn(
            "rounded-md border px-2 py-0.5 font-mono text-[11px] transition",
            x.v === value ? "border-go bg-go text-black" : "border-white/10 text-zinc-400 hover:bg-white/5",
          )}
        >
          {x.label}
        </button>
      ))}
    </div>
  );
}

type Result =
  | { ok: false; err: string; why: string }
  | { ok: true; files: string[]; size?: string; link?: string; notes: string[] };

export function BuildLab() {
  const [target, setTarget] = useState<Target>(".");
  const [out, setOut] = useState<Out>("");
  const [plat, setPlat] = useState<Plat>("linux/amd64");
  const [cgo0, setCgo0] = useState(false);
  const [trim, setTrim] = useState(false);
  const [sw, setSw] = useState(false);
  const [ver, setVer] = useState(false);
  const [race, setRace] = useState(false);
  const [net, setNet] = useState(false);

  const [goos, goarch] = plat.split("/");
  const native = plat === "linux/amd64";
  const cgo = native && !cgo0; // cross-compile'da cgo standart bo'yicha o'chiq
  const exe = goos === "windows" ? ".exe" : "";

  const ld = [sw ? "-s -w" : "", ver ? "-X main.version=1.2.0" : ""].filter(Boolean).join(" ");
  const env = [cgo0 ? "CGO_ENABLED=0" : "", !native ? `GOOS=${goos} GOARCH=${goarch}` : ""].filter(Boolean).join(" ");
  const cmd = [
    env,
    "go build",
    race ? "-race" : "",
    trim ? "-trimpath" : "",
    ld ? `-ldflags="${ld}"` : "",
    out ? `-o ${out}` : "",
    target === "." && !out ? "" : target,
  ]
    .filter(Boolean)
    .join(" ");

  const result: Result = (() => {
    if (race && !cgo) {
      return {
        ok: false,
        err: cgo0 ? "go: -race requires cgo; enable cgo by setting CGO_ENABLED=1" : "go: -race requires cgo",
        why: cgo0
          ? "Race detektor C runtime'ga tayanadi — CGO_ENABLED=0 bilan ishlamaydi."
          : "Cross-compile'da cgo standart bo'yicha o'chiq, shuning uchun -race ishlamaydi. Race'ni o'z platformangizda tekshiring.",
      };
    }
    const multi = target === "./cmd/...";
    const lib = target === "./internal/greet";
    if (multi && out === "bin/app") {
      return {
        ok: false,
        err: "go: cannot write multiple packages to non-directory bin/app",
        why: "Bir nechta dastur bitta faylga yozilmaydi. -o oxiriga / qo'ying — u papka sifatida tushuniladi.",
      };
    }
    if (lib && out === "bin/") {
      return {
        ok: false,
        err: "go: no main packages to build",
        why: "-o papka bo'lsa, go faqat main paketlarni yozadi. Kutubxonada main yo'q.",
      };
    }
    const notes: string[] = [];
    let files: string[] = [];
    if (lib) {
      if (out === "bin/app") {
        files = ["bin/app  (ar arxiv — bajariladigan fayl emas!)"];
        notes.push("Kutubxona uchun -o fayl: kompilyatsiya qilingan paket arxivi yoziladi. Odatda bu kerak emas.");
      } else {
        notes.push("Kutubxona kompilyatsiya qilinadi va natija tashlanadi — faqat xatolar tekshiriladi (natija keshda qoladi).");
      }
      return { ok: true, files, notes };
    }
    if (multi && !out) {
      notes.push("Bir nechta main paket va -o yo'q: hammasi kompilyatsiya qilinadi, lekin hech narsa yozilmaydi. CI'da “hammasi build bo'ladimi?” tekshiruvi uchun.");
      return { ok: true, files, notes };
    }
    const base = target === "." ? "shop" : "api";
    if (multi) files = [`bin/api${exe}`, `bin/worker${exe}`];
    else if (out === "bin/") files = [`bin/${base}${exe}`];
    else if (out === "bin/app") {
      files = ["bin/app"];
      if (exe) notes.push("-o aniq fayl nomi bo'lsa, .exe qo'shilmaydi — Windows uchun o'zingiz bin/app.exe deb yozing.");
    } else files = [`./${base}${exe}`];
    if (!out && !multi) {
      notes.push(
        target === "."
          ? "Nom modul yo'lining oxirgi elementidan: example.com/shop → shop."
          : "Nom papka nomidan: ./cmd/api → api.",
      );
    }

    const s = race ? raceSize : sizes[plat];
    const size = mb(sw ? s.sw : s.base) + (race ? " (race runtime bilan)" : "");

    let link: string;
    if (goos === "windows") link = "PE32+ (Windows exe)";
    else if (goos === "darwin") link = "Mach-O arm64 — macOS'da tizim kutubxonasi (libSystem) orqali";
    else if (net && cgo) link = "dynamically linked — libc.so.6 kerak (net + cgo resolver)";
    else link = "statically linked — hech qanday .so kerak emas";

    if (native && net && cgo) notes.push("net paketi cgo yoqilganda tizim resolver'idan foydalanadi → libc'ga bog'lanadi. scratch/distroless:static image'da ishlamaydi. CGO_ENABLED=0 yoki -tags netgo → statik.");
    if (cgo0 && native) notes.push("CGO_ENABLED=0: sof Go — statik binary, istalgan Linux'da ishlaydi.");
    if (!native) notes.push("Cross-compile: hech qanday qo'shimcha vosita kerak emas (cgo o'chiq bo'lsa).");
    if (sw) notes.push("-s -w: simvollar jadvali va DWARF olib tashlanadi (~30% kichik). Stack trace'lar ishlaydi, lekin debugger (dlv) va ba'zi profilerlar qiynaladi.");
    if (ver) notes.push("-X main.version=1.2.0: string o'zgaruvchiga link vaqtida qiymat yoziladi → dastur “version: 1.2.0” chiqaradi.");
    if (trim) notes.push("-trimpath: binary'da sizning /home/... yo'llaringiz qolmaydi; build takrorlanuvchan bo'ladi (bir xil sha256).");
    if (race) notes.push("-race: binary katta va sekin (2–20×). Faqat test va lokal sinov uchun, production'ga emas.");
    return { ok: true, files, size, link, notes };
  })();

  return (
    <div className="my-6 rounded-2xl border border-white/10 bg-gradient-to-b from-white/[0.04] to-transparent p-5">
      <div className="mb-3 text-sm font-semibold text-zinc-200">go build laboratoriyasi</div>

      <div className="grid gap-3 text-xs text-zinc-400 sm:grid-cols-[110px_1fr] sm:items-center">
        <span>Paket</span>
        <Pills items={targets.map((t) => ({ v: t.v, label: `${t.v}  (${t.hint})` }))} value={target} set={setTarget} />
        <span>Chiqish</span>
        <Pills items={outs} value={out} set={setOut} />
        <span>Platforma</span>
        <Pills items={plats.map((p) => ({ v: p, label: p + (p === "linux/amd64" ? " (joriy)" : "") }))} value={plat} set={setPlat} />
        <span>Bayroqlar</span>
        <div className="flex flex-wrap gap-1.5">
          <Toggle on={trim} set={setTrim}>-trimpath</Toggle>
          <Toggle on={sw} set={setSw}>-ldflags -s -w</Toggle>
          <Toggle on={ver} set={setVer}>-X main.version</Toggle>
          <Toggle on={race} set={setRace}>-race</Toggle>
          <Toggle on={cgo0} set={setCgo0}>CGO_ENABLED=0</Toggle>
        </div>
        <span>Kod</span>
        <div>
          <Toggle on={net} set={setNet}>import &quot;net&quot;</Toggle>
        </div>
      </div>

      <div className="mt-4 overflow-x-auto rounded-lg border border-white/10 bg-black/60 px-3 py-3 font-mono text-[12.5px] text-zinc-200">
        <span className="text-go">$ </span>
        {cmd}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={cmd + net}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="mt-3"
        >
          {result.ok ? (
            <div className="space-y-2">
              <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/5 p-3 font-mono text-[12px]">
                {result.files.length ? (
                  result.files.map((f) => (
                    <div key={f} className="text-emerald-300">
                      + {f}
                    </div>
                  ))
                ) : (
                  <div className="text-zinc-400">(hech qanday fayl yozilmadi, exit 0)</div>
                )}
                {result.size && <div className="mt-1 text-zinc-400">hajm: {result.size}</div>}
                {result.link && <div className="text-zinc-400">file: {result.link}</div>}
              </div>
              <ul className="list-disc space-y-1 pl-5 text-[12px] text-zinc-400">
                {result.notes.map((n) => (
                  <li key={n}>{n}</li>
                ))}
              </ul>
            </div>
          ) : (
            <div className="rounded-lg border border-red-500/30 bg-red-500/5 p-3">
              <div className="font-mono text-[12px] text-red-300">{result.err}</div>
              <div className="mt-1 text-[12px] text-zinc-400">{result.why}</div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
