// Splits highlight.js HTML into one HTML string per source line, closing the
// spans still open at each line break and reopening them on the next line, so
// every line can be its own wrapped row next to its line number.
//
// highlight.js output only contains `<span class="...">`, `</span>` and
// escaped text, which is all this handles.
export function splitHighlighted(html: string): string[] {
  const lines: string[] = [];
  const open: string[] = [];
  let current = '';
  const token = /<span[^>]*>|<\/span>|\n|[^<\n]+/g;
  let match: RegExpExecArray | null;
  while ((match = token.exec(html))) {
    const t = match[0];
    if (t === '\n') {
      current += '</span>'.repeat(open.length);
      lines.push(current);
      current = open.join('');
    } else if (t === '</span>') {
      open.pop();
      current += t;
    } else if (t.startsWith('<span')) {
      open.push(t);
      current += t;
    } else {
      current += t;
    }
  }
  current += '</span>'.repeat(open.length);
  lines.push(current);
  return lines;
}
