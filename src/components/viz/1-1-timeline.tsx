"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { cn } from "@/lib/cn";

type Milestone = {
  year: string;
  date: string;
  title: string;
  body: string;
  tag?: string;
};

const MILESTONES: Milestone[] = [
  {
    year: "2007",
    date: "21-sentabr, 2007",
    title: "Doskadagi g'oya",
    tag: "Google",
    body: "Robert Griesemer, Rob Pike va Ken Thompson katta C++ loyihasi kompilyatsiya bo'lishini kutib o'tirib, yangi til g'oyasini doskaga yozishadi. Maqsad: C++ dek tez, Python dek qulay, ko'p yadroli serverlar uchun yaratilgan til.",
  },
  {
    year: "2008",
    date: "2008",
    title: "Birinchi kompilyatorlar",
    body: "Ken Thompson birinchi kompilyatorni yozadi (C tilida). Ian Lance Taylor mustaqil ravishda GCC asosidagi gccgo'ni yaratadi — bu spetsifikatsiya aniq ekanini isbotlaydi. Russ Cox jamoaga qo'shiladi.",
  },
  {
    year: "2009",
    date: "10-noyabr, 2009",
    title: "Ochiq kodli e'lon",
    tag: "open source",
    body: "Go ommaga ochiq kod sifatida e'lon qilinadi. Renée French chizgan Gopher maskoti paydo bo'ladi.",
  },
  {
    year: "2012",
    date: "28-mart, 2012",
    title: "Go 1.0 va moslik va'dasi",
    tag: "barqarorlik",
    body: "Birinchi barqaror versiya. Go 1 moslik va'dasi: Go 1 uchun yozilgan kod keyingi barcha Go 1.x versiyalarida kompilyatsiya bo'laverishi kerak. Korxonalar Go'ga ishonishni boshlaydi.",
  },
  {
    year: "2015",
    date: "Avgust, 2015 · Go 1.5",
    title: "O'zini o'zi kompilyatsiya qiladi",
    body: "Kompilyator va runtime C'dan Go'ga to'liq o'tkaziladi (self-hosting). Yangi concurrent garbage collector pauzalarni millisekunddan ham qisqa qiladi.",
  },
  {
    year: "2018",
    date: "Avgust, 2018 · Go 1.11",
    title: "Go modullari",
    body: "GOPATH muammolarini hal qiluvchi modul tizimi (go.mod) paydo bo'ladi. Bog'liqliklarni versiyalash standartga aylanadi.",
  },
  {
    year: "2022",
    date: "Mart, 2022 · Go 1.18",
    title: "Generics",
    tag: "katta o'zgarish",
    body: "12 yillik muhokamadan keyin type parametrlar (generics) qo'shiladi. Shu bilan birga ichki fuzzing ham keladi. Go jamoasi shoshilmadi — to'g'ri dizaynni kutdi.",
  },
  {
    year: "2023",
    date: "Avgust, 2023 · Go 1.21",
    title: "Toolchain boshqaruvi",
    body: "go.mod'dagi toolchain direktivasi, log/slog strukturaviy logger, min/max/clear built-in funksiyalari.",
  },
  {
    year: "2024",
    date: "2024 · Go 1.22 / 1.23",
    title: "Loop va iteratorlar",
    body: "1.22: har bir iteratsiyada yangi loop o'zgaruvchisi (eski klassik xato yo'qoldi), range over int, net/http'da metod va path parametrli routing. 1.23: range over func — iteratorlar.",
  },
  {
    year: "2025",
    date: "2025 · Go 1.24 / 1.25",
    title: "Runtime tezlashadi",
    body: "1.24: Swiss Table asosidagi yangi map, generic type alias'lar. 1.25: konteynerni hisobga oluvchi GOMAXPROCS, sync.WaitGroup.Go, testing/synctest.",
  },
  {
    year: "2026",
    date: "2026 · Go 1.26 / 1.27",
    title: "Bugun",
    tag: "kursimiz",
    body: "1.26 da Green Tea garbage collector standart bo'ldi. Ushbu kurs Go 1.27 asosida yozilgan — eng zamonaviy idiomlar bilan.",
  },
];

/** Go tarixi — bosiladigan interaktiv vaqt chizig'i. */
export function GoTimeline() {
  const [active, setActive] = useState(0);
  const m = MILESTONES[active];

  return (
    <div className="my-6 overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-b from-white/[0.04] to-transparent p-5">
      <div className="relative overflow-x-auto pb-2">
        <div className="relative flex min-w-[640px] items-center justify-between px-2 pt-2">
          <div className="absolute left-4 right-4 top-[22px] h-0.5 bg-white/10" />
          <motion.div
            className="absolute left-4 top-[22px] h-0.5 bg-go"
            initial={false}
            animate={{ width: `calc(${(active / (MILESTONES.length - 1)) * 100}% - ${(active / (MILESTONES.length - 1)) * 2}rem)` }}
            transition={{ type: "spring", stiffness: 120, damping: 20 }}
          />
          {MILESTONES.map((x, i) => (
            <button
              key={x.year + i}
              type="button"
              onClick={() => setActive(i)}
              className="group relative z-10 flex flex-col items-center gap-2"
              aria-label={`${x.year}: ${x.title}`}
            >
              <motion.span
                className={cn(
                  "grid size-7 place-items-center rounded-full border-2 transition-colors",
                  i <= active ? "border-go bg-go" : "border-white/20 bg-[#0b0f16] group-hover:border-go/60",
                )}
                animate={{ scale: i === active ? 1.25 : 1 }}
              >
                {i === active && <span className="size-2 rounded-full bg-black" />}
              </motion.span>
              <span className={cn("font-mono text-[11px]", i === active ? "text-go" : "text-zinc-500")}>{x.year}</span>
            </button>
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={active}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.25 }}
          className="mt-4 rounded-xl border border-white/10 bg-black/30 p-5"
        >
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs text-zinc-500">{m.date}</span>
            {m.tag && <span className="rounded-full bg-go/15 px-2 py-0.5 text-[11px] text-go">{m.tag}</span>}
          </div>
          <h4 className="mt-1.5 text-lg font-semibold text-white">{m.title}</h4>
          <p className="mt-2 leading-relaxed text-zinc-300">{m.body}</p>
        </motion.div>
      </AnimatePresence>

      <div className="mt-3 flex justify-between text-sm">
        <button type="button" disabled={active === 0} onClick={() => setActive((a) => a - 1)} className="text-zinc-400 hover:text-go disabled:opacity-30">
          ← oldingi
        </button>
        <button type="button" disabled={active === MILESTONES.length - 1} onClick={() => setActive((a) => a + 1)} className="text-zinc-400 hover:text-go disabled:opacity-30">
          keyingi →
        </button>
      </div>
    </div>
  );
}
