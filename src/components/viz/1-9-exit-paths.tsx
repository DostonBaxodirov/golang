"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";

type Path = {
  key: string;
  name: string;
  code: string;
  defers: boolean | "goexit";
  output: string;
  exit: string;
  note: string;
};

/** Har bir holat Go 1.26 da haqiqiy dastur bilan tekshirilgan (natijalar qisqartirilgan). */
const paths: Path[] = [
  {
    key: "return",
    name: "return",
    code: "func main() {\n    defer fmt.Println(\"tozalash\")\n    go worker()\n    fmt.Println(\"ish\")\n}   // oxiriga yetdi",
    defers: true,
    output: "ish\ntozalash",
    exit: "0",
    note: "main qaytganda runtime darhol exit(0) qiladi. Hali ishlayotgan goroutine'lar (worker) ogohlantirishsiz to'xtatiladi — ular uchun defer ham bajarilmaydi.",
  },
  {
    key: "exit",
    name: "os.Exit(3)",
    code: "func main() {\n    defer fmt.Println(\"tozalash\")\n    fmt.Println(\"ish\")\n    os.Exit(3)\n}",
    defers: false,
    output: "ish",
    exit: "3",
    note: "os.Exit jarayonni darhol tugatadi: defer'lar bajarilmaydi, buferlangan yozuvlar (bufio.Writer) yo'qolishi mumkin. Unix'da kod 0–255: os.Exit(256) aslida 0 qaytaradi.",
  },
  {
    key: "fatal",
    name: "log.Fatal",
    code: "func main() {\n    defer fmt.Println(\"tozalash\")\n    log.Fatal(\"konfiguratsiya topilmadi\")\n}",
    defers: false,
    output: "2026/12/24 15:51:15 konfiguratsiya topilmadi",
    exit: "1",
    note: "log.Fatal = log.Print + os.Exit(1). Shuning uchun u ham defer'larni o'tkazib yuboradi. Kutubxona kodida hech qachon ishlatmang.",
  },
  {
    key: "panic",
    name: "panic",
    code: "func main() {\n    defer fmt.Println(\"tozalash\")\n    var m map[string]int\n    m[\"x\"] = 1   // nil map\n}",
    defers: true,
    output: "tozalash\npanic: assignment to entry in nil map\n\ngoroutine 1 [running]:\nmain.main()\n\t/home/user/app/main.go:8 +0x6b",
    exit: "2",
    note: "Panic stack bo'ylab yuqoriga ko'tariladi va yo'lidagi barcha defer'larni bajaradi. Hech kim recover qilmasa, runtime stack trace'ni stderr'ga chiqarib, 2 kodi bilan tugatadi.",
  },
  {
    key: "gpanic",
    name: "goroutine'da panic",
    code: "func main() {\n    defer fmt.Println(\"tozalash\")\n    go func() { panic(\"xato\") }()\n    time.Sleep(time.Second)\n}",
    defers: false,
    output: "panic: xato\n\ngoroutine 7 [running]:\nmain.main.func1()",
    exit: "2",
    note: "Istalgan goroutine'dagi recover qilinmagan panic butun dasturni yiqitadi. main'ning defer'lari bajarilmaydi — ular boshqa goroutine'ning stack'ida.",
  },
  {
    key: "signal",
    name: "Ctrl+C (SIGINT)",
    code: "func main() {\n    defer fmt.Println(\"tozalash\")\n    time.Sleep(time.Hour)\n}\n// foydalanuvchi Ctrl+C bosdi",
    defers: false,
    output: "^C",
    exit: "130 (signal 2)",
    note: "Signal ushlanmagan bo'lsa, OS jarayonni o'ldiradi: defer yo'q, tozalash yo'q. Shell 128+2=130 ko'rsatadi. Yechim — signal.NotifyContext (pastdagi server misoli).",
  },
  {
    key: "goexit",
    name: "runtime.Goexit",
    code: "func main() {\n    defer fmt.Println(\"tozalash\")\n    runtime.Goexit()\n}",
    defers: "goexit",
    output: "tozalash\nfatal error: no goroutines (main called runtime.Goexit) - deadlock!",
    exit: "2",
    note: "Goexit faqat joriy goroutine'ni tugatadi (defer'lar bajariladi), dastur esa boshqa goroutine'lar tugashini kutadi. Hech kim qolmasa — fatal error. Amalda deyarli ishlatilmaydi.",
  },
  {
    key: "deadlock",
    name: "select {}",
    code: "func main() {\n    defer fmt.Println(\"tozalash\")\n    select {}   // abadiy kutish\n}",
    defers: false,
    output: "fatal error: all goroutines are asleep - deadlock!\n\ngoroutine 1 [select (no cases)]:\nmain.main()",
    exit: "2",
    note: "Barcha goroutine'lar bloklangan bo'lsa, runtime buni sezadi. fatal error — panic emas: recover ham, defer ham ishlamaydi.",
  },
];

const totalSteps = 3; // defer → chiqish → exit kodi

export function ExitPaths() {
  const [sel, setSel] = useState(0);
  const [step, setStep] = useState(0);
  const p = paths[sel];

  useEffect(() => {
    if (step >= totalSteps) return;
    const t = setTimeout(() => setStep((s) => s + 1), 700);
    return () => clearTimeout(t);
  }, [step]);

  const deferLabel = p.defers === true ? "bajarildi ✓" : p.defers === "goexit" ? "bajarildi ✓ (faqat shu goroutine)" : "bajarilmadi ✗";
  const exitOk = p.exit === "0";

  return (
    <div className="my-6 rounded-2xl border border-white/10 bg-gradient-to-b from-white/[0.04] to-transparent p-5">
      <div className="mb-3 text-sm font-semibold text-zinc-200">Dastur qanday tugaydi?</div>
      <div className="mb-4 flex flex-wrap gap-2">
        {paths.map((x, i) => (
          <button
            key={x.key}
            type="button"
            onClick={() => {
              setSel(i);
              setStep(0);
            }}
            className={cn(
              "rounded-lg border px-3 py-1 font-mono text-xs transition",
              i === sel ? "border-go bg-go text-black" : "border-white/10 text-zinc-400 hover:bg-white/5",
            )}
          >
            {x.name}
          </button>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <pre className="overflow-x-auto rounded-lg border border-white/10 bg-black/60 p-3 font-mono text-[12px] leading-relaxed text-zinc-300">
          {p.code}
        </pre>
        <div className="space-y-2">
          <AnimatePresence>
            {step >= 1 && (
              <motion.div
                key={`${p.key}-d`}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className={cn(
                  "flex items-center justify-between rounded-lg border px-3 py-2 text-sm",
                  p.defers ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-200" : "border-red-500/40 bg-red-500/10 text-red-200",
                )}
              >
                <span>defer</span>
                <span className="font-mono text-xs">{deferLabel}</span>
              </motion.div>
            )}
            {step >= 2 && (
              <motion.pre
                key={`${p.key}-o`}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="whitespace-pre-wrap rounded-lg border border-white/10 bg-black/60 px-3 py-2 font-mono text-[11px] text-zinc-300"
              >
                {p.output}
              </motion.pre>
            )}
            {step >= 3 && (
              <motion.div
                key={`${p.key}-e`}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className={cn(
                  "flex items-center justify-between rounded-lg border px-3 py-2 text-sm",
                  exitOk ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-200" : "border-amber-500/40 bg-amber-500/10 text-amber-200",
                )}
              >
                <span>echo $?</span>
                <span className="font-mono">{p.exit}</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
      {step >= 3 && <p className="mt-3 text-sm text-zinc-400">{p.note}</p>}
    </div>
  );
}
