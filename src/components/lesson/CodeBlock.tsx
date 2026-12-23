import { dedent } from "@/lib/dedent";
import { highlight as highlightCode } from "@/lib/highlight";
import { CopyButton } from "./CopyButton";

type Props = {
  code: string;
  lang?: string;
  /** Fayl nomi yoki sarlavha, masalan "main.go" */
  title?: string;
  /** Ajratib ko'rsatiladigan qatorlar (1 dan), masalan [3, 4] */
  highlight?: number[];
  /** Dastur natijasi — terminal ko'rinishida chiqadi */
  output?: string;
};

/** Server komponent: shiki bilan build vaqtida rang beriladi (brauzerga JS yuklamaydi). */
export async function CodeBlock({ code, lang = "go", title, highlight = [], output }: Props) {
  const src = dedent(code);
  const html = await highlightCode(src, lang, highlight);

  return (
    <figure className="code-block my-6 overflow-hidden rounded-xl border border-white/10 bg-[#0d1117] shadow-lg shadow-black/30">
      <figcaption className="flex items-center justify-between border-b border-white/10 bg-white/[0.03] px-4 py-2">
        <div className="flex items-center gap-2">
          <span className="flex gap-1.5">
            <i className="size-2.5 rounded-full bg-red-500/70" />
            <i className="size-2.5 rounded-full bg-yellow-500/70" />
            <i className="size-2.5 rounded-full bg-green-500/70" />
          </span>
          <span className="ml-2 font-mono text-xs text-zinc-400">{title ?? lang}</span>
        </div>
        <CopyButton text={src} />
      </figcaption>
      <div className="overflow-x-auto text-[13.5px] leading-6" dangerouslySetInnerHTML={{ __html: html }} />
      {output !== undefined && (
        <div className="border-t border-white/10 bg-black/40 px-4 py-3 font-mono text-[13px]">
          <div className="mb-1 text-[11px] uppercase tracking-wider text-zinc-500">Natija</div>
          <pre className="whitespace-pre-wrap text-emerald-300">{dedent(output)}</pre>
        </div>
      )}
    </figure>
  );
}
