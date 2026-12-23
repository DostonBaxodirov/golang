"use client";

import { motion } from "motion/react";
import { useState } from "react";

const PROVERBS = [
  {
    en: "Don't communicate by sharing memory, share memory by communicating.",
    uz: "Xotirani bo'lishib muloqot qilma — muloqot qilib xotirani bo'lish.",
    why: "Bir nechta goroutine bitta o'zgaruvchini qulflab o'zgartirgandan ko'ra, ma'lumotni channel orqali uzatish xavfsizroq va tushunarliroq.",
  },
  {
    en: "Concurrency is not parallelism.",
    uz: "Concurrency — parallelizm emas.",
    why: "Concurrency — dasturni mustaqil qismlarga bo'lib tuzish usuli. Parallelizm — ularni bir vaqtda bir nechta yadroda bajarish. Birinchisi ikkinchisiga imkon beradi, lekin ular bir narsa emas.",
  },
  {
    en: "The bigger the interface, the weaker the abstraction.",
    uz: "Interfeys qancha katta bo'lsa, abstraksiya shuncha zaif.",
    why: "io.Reader faqat bitta metodga ega — shuning uchun minglab turlar uni amalga oshiradi va hamma joyda ishlatiladi.",
  },
  {
    en: "Make the zero value useful.",
    uz: "Nol qiymatni foydali qil.",
    why: "var buf bytes.Buffer yoki var mu sync.Mutex — konstruktorsiz darhol ishlaydi. Bu kodni soddalashtiradi va xatolarni kamaytiradi.",
  },
  {
    en: "Clear is better than clever.",
    uz: "Aniq kod aqlli kod'dan yaxshiroq.",
    why: "Kod bir marta yoziladi, lekin yuzlab marta o'qiladi. Jamoadagi har kim tushunadigan kod — eng yaxshi kod.",
  },
  {
    en: "Errors are values.",
    uz: "Xatolar — bu qiymatlar.",
    why: "Xato oddiy qiymat sifatida qaytariladi va dasturlashtiriladi: tekshiriladi, o'raladi, solishtiriladi. Yashirin exception oqimi yo'q.",
  },
  {
    en: "A little copying is better than a little dependency.",
    uz: "Ozgina nusxa ko'chirish ozgina bog'liqlikdan yaxshiroq.",
    why: "3 qatorlik funksiya uchun butun kutubxonani ulash — xavfsizlik, versiya va build muammolarini olib keladi.",
  },
  {
    en: "Gofmt's style is no one's favorite, yet gofmt is everyone's favorite.",
    uz: "Gofmt uslubi hech kimning sevimlisi emas, lekin gofmt hammaning sevimlisi.",
    why: "Formatlash haqida bahslar tugadi: butun dunyo Go kodi bir xil ko'rinadi, code review mazmunga qaratiladi.",
  },
];

/** Rob Pike'ning Go maqollari — bosilganda aylanadigan kartalar. */
export function ProverbCards() {
  return (
    <div className="my-6 grid gap-3 sm:grid-cols-2">
      {PROVERBS.map((p, i) => (
        <Card key={i} {...p} />
      ))}
    </div>
  );
}

function Card({ en, uz, why }: { en: string; uz: string; why: string }) {
  const [flipped, setFlipped] = useState(false);
  return (
    <button
      type="button"
      onClick={() => setFlipped((f) => !f)}
      className="h-44 text-left [perspective:1000px]"
      aria-label={flipped ? "Maqolni ko'rish" : "Izohni ko'rish"}
    >
      <motion.div
        className="relative h-full w-full [transform-style:preserve-3d]"
        animate={{ rotateY: flipped ? 180 : 0 }}
        transition={{ duration: 0.5, ease: "easeInOut" }}
      >
        <div className="absolute inset-0 flex flex-col justify-between rounded-xl border border-white/10 bg-white/[0.03] p-4 [backface-visibility:hidden]">
          <p className="font-medium italic text-white">“{en}”</p>
          <div>
            <p className="text-sm text-go">{uz}</p>
            <p className="mt-1 text-[11px] text-zinc-600">bosing → izoh</p>
          </div>
        </div>
        <div className="absolute inset-0 flex items-center rounded-xl border border-go/40 bg-go/10 p-4 [backface-visibility:hidden] [transform:rotateY(180deg)]">
          <p className="text-sm leading-relaxed text-zinc-200">{why}</p>
        </div>
      </motion.div>
    </button>
  );
}
