/** Template literal ichidagi umumiy chap bo'shliqni olib tashlaydi. */
export function dedent(src: string): string {
  const lines = src.replace(/^\n/, "").replace(/\s+$/, "").split("\n");
  const indents = lines
    .filter((l) => l.trim().length > 0)
    .map((l) => l.match(/^[ \t]*/)![0].length);
  const min = indents.length ? Math.min(...indents) : 0;
  return lines.map((l) => l.slice(min)).join("\n");
}
