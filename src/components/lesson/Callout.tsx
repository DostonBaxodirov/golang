import { AlertTriangle, Flame, Info, Lightbulb, Sparkles, XOctagon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

const variants = {
  info: { icon: Info, label: "Ma'lumot", cls: "border-sky-500/40 bg-sky-500/[0.07] text-sky-300" },
  tip: { icon: Lightbulb, label: "Maslahat", cls: "border-emerald-500/40 bg-emerald-500/[0.07] text-emerald-300" },
  warning: { icon: AlertTriangle, label: "Diqqat", cls: "border-amber-500/40 bg-amber-500/[0.07] text-amber-300" },
  danger: { icon: XOctagon, label: "Xavfli", cls: "border-red-500/40 bg-red-500/[0.07] text-red-300" },
  senior: { icon: Flame, label: "Senior insight", cls: "border-fuchsia-500/40 bg-fuchsia-500/[0.07] text-fuchsia-300" },
  analogy: { icon: Sparkles, label: "Hayotiy o'xshatish", cls: "border-cyan-500/40 bg-cyan-500/[0.07] text-cyan-300" },
} as const;

export type CalloutType = keyof typeof variants;

export function Callout({ type = "info", title, children }: { type?: CalloutType; title?: string; children: ReactNode }) {
  const v = variants[type];
  const Icon = v.icon;
  return (
    <aside className={cn("my-6 rounded-xl border-l-4 border p-4", v.cls)}>
      <div className="mb-1.5 flex items-center gap-2 text-sm font-semibold">
        <Icon size={16} />
        {title ?? v.label}
      </div>
      <div className="prose-sm text-zinc-300 [&_p]:my-1.5">{children}</div>
    </aside>
  );
}
