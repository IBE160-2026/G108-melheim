/**
 * Read static markup from `renderToStaticMarkup` in Vitest, which runs in Node
 * without a DOM. The markup is plain React output, with no nested elements of
 * the same tag inside the ones read here.
 */
export type Attrs = Record<string, string>;

export function attrsOf(tag: string): Attrs {
  return Object.fromEntries([...tag.matchAll(/([\w-]+)="([^"]*)"/g)].map((m) => [m[1], m[2]]));
}

export function tags(html: string, name: string): Attrs[] {
  return [...html.matchAll(new RegExp(`<${name}\\b[^>]*>`, "g"))].map((m) => attrsOf(m[0]));
}

export function inputNamed(html: string, name: string): Attrs {
  const found = tags(html, "input").find((attrs) => attrs.name === name);
  if (!found) throw new Error(`no input ${name}`);
  return found;
}

export function textOf(inner: string): string {
  return inner.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&");
}

export function textById(html: string, id: string): string {
  const match = html.match(new RegExp(`<(\\w+)[^>]*\\bid="${id}"[^>]*>([\\s\\S]*?)</\\1>`));
  return match ? textOf(match[2]) : `missing #${id}`;
}

export function alertText(html: string): string {
  const match = html.match(/<div[^>]*role="alert"[^>]*>([\s\S]*?)<\/div>/);
  return match ? textOf(match[1]) : "missing alert";
}

export function submitButton(html: string): { attrs: Attrs; text: string } {
  const match = html.match(/(<button[^>]*type="submit"[^>]*>)([\s\S]*?)<\/button>/);
  if (!match) throw new Error("no submit button");
  return { attrs: attrsOf(match[1]), text: textOf(match[2]) };
}

/** Texts that the input's aria-describedby points at, in order. */
export function describedBy(html: string, name: string): string[] {
  const ids = inputNamed(html, name)["aria-describedby"]?.split(" ") ?? [];
  return ids.map((id) => textById(html, id));
}
