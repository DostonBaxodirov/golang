"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";

export function CopyButton({ text }: { text: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      aria-label="Kodni nusxalash"
      onClick={async () => {
        await navigator.clipboard.writeText(text);
        setDone(true);
        setTimeout(() => setDone(false), 1500);
      }}
      className="rounded-md p-1.5 text-zinc-400 transition hover:bg-white/10 hover:text-white"
    >
      {done ? <Check size={15} className="text-emerald-400" /> : <Copy size={15} />}
    </button>
  );
}
