import { codeToHtml } from "shiki";

/**
 * Go/boshqa kodni HTML'ga aylantiradi. "use cache" — natija build vaqtida keshlanadi,
 * shiki ichidagi Date.now() prerender'ga xalaqit bermaydi.
 */
export async function highlight(code: string, lang: string, lines: number[]): Promise<string> {
  "use cache";
  return codeToHtml(code, {
    lang,
    theme: "github-dark-default",
    transformers: [
      {
        line(node, line) {
          if (lines.includes(line)) this.addClassToHast(node, "hl");
        },
      },
    ],
  });
}
