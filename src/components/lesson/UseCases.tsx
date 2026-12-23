import type { ReactNode } from "react";

/** "Qayerda ishlatiladi" — real loyihalardagi qo'llanish kartalari. */
export function UseCases({ items }: { items: { title: string; body: ReactNode; icon?: string }[] }) {
  return (
    <div className="my-6 grid gap-3 sm:grid-cols-2">
      {items.map((it) => (
        <div key={it.title} className="rounded-xl border border-white/10 bg-white/[0.03] p-4 transition hover:border-go/40 hover:bg-white/[0.05]">
          <div className="mb-1 font-semibold text-white">
            {it.icon && <span className="mr-2">{it.icon}</span>}
            {it.title}
          </div>
          <div className="text-sm text-zinc-400">{it.body}</div>
        </div>
      ))}
    </div>
  );
}
