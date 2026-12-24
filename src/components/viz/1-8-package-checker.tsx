"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { cn } from "@/lib/cn";

/**
 * Papkadagi fayllarning package qatori o'zgarsa, go build / go run nima deydi.
 * Barcha xato matnlari Go 1.26 da tekshirilgan (modul: example.com/hello, papka: hello/).
 */
const mainPkgs = ["main", "Main", "greet"] as const;
const greetPkgs = ["main", "Main", "greet"] as const;

type Out = { ok: boolean; build: string; run: string; note: string };

function evaluate(mainPkg: string, hasMainFunc: boolean, greetPkg: string, genOn: boolean, genIgnored: boolean): Out {
  // build ignore'siz gen.go ham paketga kiradi
  // go fayllarni nom bo'yicha tartiblab o'qiydi: gen.go, greet.go, main.go
  const files: [string, string][] = [];
  if (genOn && !genIgnored) files.push(["gen.go", "main"]);
  files.push(["greet.go", greetPkg], ["main.go", mainPkg]);

  const names = [...new Set(files.map((f) => f[1]))];
  if (names.length > 1) {
    const a = files.find((f) => f[1] === names[0])!;
    const b = files.find((f) => f[1] === names[1])!;
    const msg = `found packages ${a[1]} (${a[0]}) and ${b[1]} (${b[0]}) in /home/user/hello`;
    return {
      ok: false,
      build: msg,
      run: msg,
      note:
        genOn && !genIgnored && names.includes("main") && mainPkg !== "main"
          ? "gen.go da //go:build ignore yo'q — u oddiy fayl sifatida paketga qo'shildi. Qatorni yoqing."
          : "Bitta papka = bitta paket. Papkadagi barcha (test bo'lmagan) .go fayllar bir xil package nomiga ega bo'lishi shart.",
    };
  }

  const pkg = names[0];
  if (pkg !== "main") {
    return {
      ok: true,
      build: "(hech narsa yozilmaydi — kod faqat kompilyatsiya qilinib tekshiriladi)",
      run: "package example.com/hello is not a main package",
      note:
        pkg === "Main"
          ? "package Main — bu ham kutubxona! Go katta-kichik harfni farqlaydi: dastur faqat aynan kichik harfli main paketidan yasaladi."
          : "Bu kutubxona paketi: boshqa paketlar uni import qiladi. Undan dastur yasab bo'lmaydi.",
    };
  }

  const mainFuncSomewhere = hasMainFunc || (genOn && !genIgnored);
  if (!mainFuncSomewhere) {
    const msg = "# example.com/hello\nruntime.main_main·f: function main is undeclared in the main package";
    return {
      ok: false,
      build: msg,
      run: msg,
      note: "Kompilyator xato bermaydi — bu linker xatosi: runtime main.main funksiyasini qidiradi va topolmaydi. go vet ham buni ushlamaydi.",
    };
  }
  if (genOn && !genIgnored && hasMainFunc) {
    return {
      ok: false,
      build: "# example.com/hello\n./main.go:5:6: main redeclared in this block\n\t./gen.go:5:6: other declaration of main",
      run: "# example.com/hello\n./main.go:5:6: main redeclared in this block",
      note: "Ikkala fayl ham package main va ikkalasida ham func main bor. gen.go ga //go:build ignore qo'shilsa, u oddiy build'dan chiqariladi va faqat go run gen.go bilan ishlaydi.",
    };
  }
  if (genOn && !genIgnored) {
    return {
      ok: true,
      build: "→ ./hello  (binary nomi = papka nomi)",
      run: "gen",
      note: "Kutilmagan natija: main.go da func main yo'q, lekin gen.go dagi main dastur bo'lib qoldi. //go:build ignore unutilsa, yordamchi skript asosiy dasturga aylanib ketishi mumkin.",
    };
  }
  return {
    ok: true,
    build: "→ ./hello  (binary nomi = papka nomi)",
    run: "Salom!",
    note:
      greetPkg === "main"
        ? "Dastur ikki fayldan iborat: main.go va greet.go bitta paket, bir-birining funksiyalarini import'siz ko'radi. go run main.go esa greet.go ni ko'rmaydi — go run . ishlating."
        : "Dastur tayyor.",
  };
}

function Seg<T extends string>({ items, value, onChange }: { items: readonly T[]; value: T; onChange: (v: T) => void }) {
  return (
    <span className="inline-flex overflow-hidden rounded-md border border-white/10">
      {items.map((x) => (
        <button
          key={x}
          type="button"
          onClick={() => onChange(x)}
          className={cn("px-2 py-0.5 font-mono text-[11px] transition", x === value ? "bg-go text-black" : "text-zinc-400 hover:bg-white/5")}
        >
          {x}
        </button>
      ))}
    </span>
  );
}

export function PackageChecker() {
  const [mainPkg, setMainPkg] = useState<(typeof mainPkgs)[number]>("main");
  const [hasMainFunc, setHasMainFunc] = useState(true);
  const [greetPkg, setGreetPkg] = useState<(typeof greetPkgs)[number]>("main");
  const [genOn, setGenOn] = useState(false);
  const [genIgnored, setGenIgnored] = useState(true);
  const r = evaluate(mainPkg, hasMainFunc, greetPkg, genOn, genIgnored);
  const key = [mainPkg, hasMainFunc, greetPkg, genOn, genIgnored].join("|");

  return (
    <div className="my-6 rounded-2xl border border-white/10 bg-gradient-to-b from-white/[0.04] to-transparent p-5">
      <div className="mb-4 text-sm font-semibold text-zinc-200">
        Papka <code>hello/</code>: fayllarni o'zgartiring
      </div>
      <div className="grid gap-3 font-mono text-[12px] md:grid-cols-3">
        <div className="rounded-lg border border-white/10 bg-black/40 p-3">
          <div className="mb-2 text-zinc-500">main.go</div>
          <div className="flex items-center gap-2 text-zinc-300">
            package <Seg items={mainPkgs} value={mainPkg} onChange={setMainPkg} />
          </div>
          <label className="mt-2 flex cursor-pointer items-center gap-2 text-zinc-400">
            <input type="checkbox" checked={hasMainFunc} onChange={(e) => setHasMainFunc(e.target.checked)} />
            func main() {"{ … }"}
          </label>
        </div>
        <div className="rounded-lg border border-white/10 bg-black/40 p-3">
          <div className="mb-2 text-zinc-500">greet.go</div>
          <div className="flex items-center gap-2 text-zinc-300">
            package <Seg items={greetPkgs} value={greetPkg} onChange={setGreetPkg} />
          </div>
          <div className="mt-2 text-zinc-500">func greeting() string</div>
        </div>
        <div className={cn("rounded-lg border p-3", genOn ? "border-white/10 bg-black/40" : "border-dashed border-white/10 opacity-60")}>
          <label className="mb-2 flex cursor-pointer items-center gap-2 text-zinc-500">
            <input type="checkbox" checked={genOn} onChange={(e) => setGenOn(e.target.checked)} />
            gen.go (skript)
          </label>
          {genOn && (
            <>
              <label className="flex cursor-pointer items-center gap-2 text-amber-300/90">
                <input type="checkbox" checked={genIgnored} onChange={(e) => setGenIgnored(e.target.checked)} />
                {"//go:build ignore"}
              </label>
              <div className="mt-1 text-zinc-300">package main</div>
              <div className="text-zinc-500">func main() {"{ … }"}</div>
            </>
          )}
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={key}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="mt-4 space-y-2"
        >
          {(
            [
              ["go build .", r.build],
              ["go run .", r.run],
            ] as const
          ).map(([cmd, out]) => {
            const bad = !r.ok || out.startsWith("package ");
            return (
              <div key={cmd} className={cn("rounded-lg border px-3 py-2", bad ? "border-red-500/40 bg-red-500/10" : "border-emerald-500/40 bg-emerald-500/10")}>
                <div className="font-mono text-xs text-zinc-400">$ {cmd}</div>
                <pre className={cn("mt-1 whitespace-pre-wrap break-all font-mono text-[12px]", bad ? "text-red-200" : "text-emerald-200")}>{out}</pre>
              </div>
            );
          })}
          <p className="text-sm text-zinc-400">{r.note}</p>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
