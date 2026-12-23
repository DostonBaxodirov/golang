import { CheckCircle2, XCircle } from "lucide-react";
import type { ReactNode } from "react";

/** Best practice: chapda noto'g'ri, o'ngda to'g'ri yondashuv. */
export function DoDont({ bad, good, badLabel = "Yomon", goodLabel = "Yaxshi" }: { bad: ReactNode; good: ReactNode; badLabel?: string; goodLabel?: string }) {
  return (
    <div className="my-6 grid gap-4 lg:grid-cols-2">
      <div className="rounded-xl border border-red-500/30 bg-red-500/[0.04] p-3">
        <div className="mb-1 flex items-center gap-2 text-sm font-semibold text-red-400">
          <XCircle size={16} /> {badLabel}
        </div>
        <div className="[&_.code-block]:my-2">{bad}</div>
      </div>
      <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/[0.04] p-3">
        <div className="mb-1 flex items-center gap-2 text-sm font-semibold text-emerald-400">
          <CheckCircle2 size={16} /> {goodLabel}
        </div>
        <div className="[&_.code-block]:my-2">{good}</div>
      </div>
    </div>
  );
}
