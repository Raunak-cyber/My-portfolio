type Overrides = Record<string, string>;

/** Resolves a file in /public, honouring basePath (and the single-file preview build). */
export function asset(path: string): string {
  const inline = (globalThis as { __ASSETS__?: Overrides }).__ASSETS__?.[path];
  return inline ?? `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${path}`;
}

const WIDTHS = [720, 1200, 2000];
export const workSrc = (slug: string, width: number | "square") => asset(`/work/${slug}-${width}.webp`);
export const workSrcSet = (slug: string) => WIDTHS.map((w) => `${workSrc(slug, w)} ${w}w`).join(", ");
