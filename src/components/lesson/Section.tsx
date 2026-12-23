import type { ReactNode } from "react";
import { FadeIn } from "@/components/anim/FadeIn";

/**
 * Darsning asosiy bo'limi. `id` — o'ngdagi mundarija (TOC) uchun anchor.
 * h2 dagi data-toc atributi orqali TOC avtomatik yig'iladi.
 */
export function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-24 py-6">
      <FadeIn>
        <h2 data-toc={title} className="group mb-4 text-2xl font-bold tracking-tight text-white">
          <a href={`#${id}`} className="no-underline">
            {title}
            <span className="ml-2 text-go opacity-0 transition group-hover:opacity-100">#</span>
          </a>
        </h2>
      </FadeIn>
      <div className="lesson-body">{children}</div>
    </section>
  );
}
