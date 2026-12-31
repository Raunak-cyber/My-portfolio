"use client";
import { useEffect, useRef } from "react";
import { workSrc, workSrcSet } from "@/lib/assets";
import { onFrame, projectScroll } from "@/lib/journey";
import { projects } from "@/lib/site";
import { openProject, useUI } from "@/lib/ui";
import { pressCursor } from "@/lib/cursorIntent";

export function WorkSection() {
  const mode = useUI((s) => s.mode);
  const head = useRef<HTMLDivElement>(null);
  const items = useRef<(HTMLElement | null)[]>([]);

  // Project text is scrubbed by the same gallery position as the panels.
  useEffect(() => {
    if (mode !== "cinema") return;
    const els = items.current as HTMLElement[];
    const stop = onFrame(({ p, head: h }) => {
      head.current!.style.opacity = String(h);
      head.current!.style.transform = `translateY(${(1 - h) * -40}px)`;
      els.forEach((el, i) => {
        const u = i - Math.min(p, projects.length - 1), o = Math.max(0, 1 - Math.abs(u) * 2.6);
        el.style.opacity = String(o);
        el.style.transform = `translateY(${u * 90}px)`;
        el.style.pointerEvents = o > 0.6 ? "auto" : "none";
      });
    });
    return () => { stop(); [head.current!, ...els].forEach((el) => el.removeAttribute("style")); };
  }, [mode]);

  return (
    <section id="work" tabIndex={-1} aria-labelledby="work-title" className="relative z-30 cinema:pointer-events-none cinema:h-[725svh]">
      <div className="gutter relative cinema:sticky cinema:top-0 cinema:h-svh cinema:overflow-clip">
        <div ref={head} className="pb-14 pt-28 cinema:absolute cinema:inset-0 cinema:flex cinema:flex-col cinema:justify-center cinema:py-0 cinema:opacity-0 cinema:gutter cinema:compact:pb-[26svh]">
          <h2 id="work-title" className="display t-xl">Selected<br />work.</h2>
          <p className="copy mt-6 max-w-[22rem] text-soft">A collection of ideas, brands and digital experiences.</p>
        </div>
        <ol className="grid gap-20 pb-28 cinema:contents wide:grid-cols-2">
          {projects.map((p, i) => (
            <li key={p.slug} className="cinema:contents">
              <article
                ref={(el) => { items.current[i] = el; }}
                className="cinema:gutter cinema:absolute cinema:inset-x-0 cinema:bottom-0 cinema:pb-7 cinema:opacity-0 cinema:wide:inset-y-0 cinema:wide:flex cinema:wide:w-[42vw] cinema:wide:flex-col cinema:wide:justify-end cinema:wide:pb-[9svh]"
              >
                <button type="button" tabIndex={-1} aria-hidden className="mb-6 block w-full cinema:hidden" onClick={(e) => openProject(i, e.currentTarget.getBoundingClientRect())}>
                  <img src={workSrc(p.slug, 1200)} srcSet={workSrcSet(p.slug)} sizes="(min-width: 760px) 46vw, 92vw" width={1600} height={1000} loading="lazy" decoding="async" alt="" className="w-full" />
                </button>
                <p className="meta flex gap-4 text-muted">
                  <span className="text-bright">0{i + 1}</span>
                  <span>{p.category}</span>
                </p>
                <h3 className="display t-md mt-3 wide:mt-4">{p.title}</h3>
                <p className="mt-3 max-w-[25rem] text-[0.9375rem] leading-normal text-soft wide:mt-5 wide:text-base wide:leading-[1.55]">{p.description}</p>
                <button
                  type="button"
                  className="btn btn-line mt-5 self-start wide:mt-7"
                  aria-haspopup="dialog"
                  aria-label={`View project: ${p.title}`}
                  onFocus={(e) => {
                    // Keyboard users tabbing through are taken to the matching panel.
                    if (mode === "cinema" && e.currentTarget.matches(":focus-visible") && +getComputedStyle(items.current[i]!).opacity < 0.5) scrollTo({ top: projectScroll(i) });
                  }}
                  onClick={(e) => {
                    pressCursor();
                    openProject(i, mode === "cinema" ? undefined : (e.currentTarget.parentElement!.querySelector("img") as Element).getBoundingClientRect());
                  }}
                >
                  View project
                </button>
              </article>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
