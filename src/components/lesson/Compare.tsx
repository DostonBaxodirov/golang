import type { ReactNode } from "react";

/** Taqqoslash jadvali (masalan Go vs Java vs Python). */
export function Compare({ head, rows }: { head: string[]; rows: ReactNode[][] }) {
  return (
    <div className="my-6 overflow-x-auto rounded-xl border border-white/10">
      <table className="w-full text-left text-sm">
        <thead className="bg-white/[0.05] text-zinc-200">
          <tr>{head.map((h) => <th key={h} className="px-4 py-2.5 font-semibold">{h}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-t border-white/5 text-zinc-400 even:bg-white/[0.015]">
              {r.map((c, j) => <td key={j} className={j === 0 ? "px-4 py-2.5 font-medium text-zinc-200" : "px-4 py-2.5"}>{c}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
