import { CheckCheck } from "lucide-react";

/** Xulosa / eslab qolish kerak bo'lgan asosiy fikrlar. */
export function KeyPoints({ title = "Asosiy fikrlar", items }: { title?: string; items: string[] }) {
  return (
    <div className="my-6 rounded-2xl border border-go/30 bg-gradient-to-br from-go/10 to-transparent p-5">
      <h3 className="mb-3 font-semibold text-go">{title}</h3>
      <ul className="space-y-2">
        {items.map((it, i) => (
          <li key={i} className="flex gap-2.5 text-zinc-300">
            <CheckCheck size={18} className="mt-0.5 shrink-0 text-go" />
            <span>{it}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
