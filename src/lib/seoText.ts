/** Search results cut titles after about 60 characters and descriptions after about 160. */
export const MAX_TITLE = 60;
export const MAX_DESCRIPTION = 160;

function cutAtWord(text: string, max: number): string {
  const cut = text.slice(0, max - 1);
  const space = cut.lastIndexOf(" ");
  return `${(space > max * 0.6 ? cut.slice(0, space) : cut).replace(/[\s,;:–—|-]+$/, "")}…`;
}

/** Keeps the full title when it fits; otherwise drops the brand suffix, then a trailing segment, then cuts at a word. */
export function fitTitle(title: string): string {
  let out = title.trim();
  if (out.length <= MAX_TITLE) return out;
  out = out.replace(/\s*[|–—-]\s*Valorform$/, "");
  if (out.length <= MAX_TITLE) return out;
  const separator = Math.max(out.lastIndexOf(" | "), out.lastIndexOf(" — "));
  if (separator > 20 && separator <= MAX_TITLE) return out.slice(0, separator);
  return cutAtWord(out, MAX_TITLE);
}

/** Keeps whole sentences that fit; otherwise cuts at a word. */
export function fitDescription(description: string): string {
  const out = description.trim().replace(/\s+/g, " ");
  if (out.length <= MAX_DESCRIPTION) return out;
  const head = out.slice(0, MAX_DESCRIPTION);
  const sentence = Math.max(head.lastIndexOf(". "), head.lastIndexOf("! "), head.lastIndexOf("? "));
  if (sentence >= 90) return head.slice(0, sentence + 1);
  return cutAtWord(out, MAX_DESCRIPTION);
}
