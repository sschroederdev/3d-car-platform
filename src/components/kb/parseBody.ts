/** Blocks split on blank lines; a block's "- " lines become a list, any line before them a lead paragraph. */
export function parseBody(body: string): { text: string[]; items: string[] }[] {
  return body.split(/\n\s*\n/).map((block) => {
    const lines = block.split("\n");
    return {
      text: lines.filter((l) => !l.startsWith("- ")),
      items: lines.filter((l) => l.startsWith("- ")).map((l) => l.slice(2)),
    };
  });
}
