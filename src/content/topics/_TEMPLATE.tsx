/**
 * DARS SHABLONI — yangi mavzu uchun nusxa oling: `cp _TEMPLATE.tsx <slug>.tsx`
 * So'ng `src/content/registry.ts` ga qo'shing. Tuzilish PROGRESS.md 3-bo'limida tavsiflangan.
 * Bu fayl registry'ga QO'SHILMAYDI.
 */
import {
  Callout,
  CodeBlock,
  DoDont,
  Exercise,
  Interview,
  KeyPoints,
  Quiz,
  Section,
  StepPlayer,
  UseCases,
} from "@/components/lesson";
import type { TopicMeta } from "../types";

export const meta: TopicMeta = {
  id: "0.0",
  summary: "Mavzuning 1–2 jumlali qisqa tavsifi.",
  level: "boshlang'ich",
  minutes: 15,
  prerequisites: [],
};

export default function Lesson() {
  return (
    <>
      <Section id="nima-uchun" title="Nima uchun kerak?">
        <p>Muammo va motivatsiya.</p>
      </Section>

      <Section id="oxshatish" title="Hayotiy o'xshatish">
        <Callout type="analogy">
          <p>Kundalik hayotdan misol.</p>
        </Callout>
      </Section>

      <Section id="nazariya" title="Nazariya">
        <h3>1. Birinchi qism</h3>
        <p>Maydalab tushuntirish.</p>
      </Section>

      <Section id="vizual" title="Vizualizatsiya">
        <StepPlayer
          title="Jarayon qadam-baqadam"
          steps={[
            { title: "1-qadam", body: <p>…</p> },
            { title: "2-qadam", body: <p>…</p> },
          ]}
        />
      </Section>

      <Section id="kod" title="Kod misollari">
        <CodeBlock
          title="main.go"
          highlight={[6]}
          code={`
            package main

            import "fmt"

            func main() {
                fmt.Println("Salom, Go!")
            }
          `}
          output={`Salom, Go!`}
        />
      </Section>

      <Section id="ichki" title="Under the hood">
        <Callout type="senior">
          <p>Runtime / kompilyator darajasidagi tafsilotlar.</p>
        </Callout>
      </Section>

      <Section id="qayerda" title="Ishlatilish o'rinlari">
        <UseCases items={[{ icon: "🌐", title: "Web servislar", body: "…" }]} />
      </Section>

      <Section id="best-practices" title="Best practices">
        <DoDont bad={<CodeBlock code={`// yomon`} />} good={<CodeBlock code={`// yaxshi`} />} />
      </Section>

      <Section id="xatolar" title="Keng tarqalgan xatolar">
        <Callout type="warning">
          <p>Pitfall va undan qochish yo&apos;li.</p>
        </Callout>
      </Section>

      <Section id="intervyu" title="Intervyu savollari">
        <Interview items={[{ q: "Savol?", a: <p>Javob.</p> }]} />
      </Section>

      <Section id="test" title="O'zingizni tekshiring">
        <Quiz questions={[{ q: "Savol?", options: ["A", "B", "C"], answer: 0, explain: "Izoh." }]} />
      </Section>

      <Section id="mashq" title="Amaliy mashq">
        <Exercise title="Mashq nomi" level="boshlang'ich" solution={<CodeBlock code={`// yechim`} />}>
          <p>Mashq sharti.</p>
        </Exercise>
      </Section>

      <Section id="xulosa" title="Xulosa">
        <KeyPoints items={["Birinchi asosiy fikr", "Ikkinchi asosiy fikr"]} />
      </Section>
    </>
  );
}
