"use client";
import { useEffect, useRef } from "react";
import { asset } from "@/lib/assets";
import { useUI } from "@/lib/ui";

const LETTERS = [..."RAUNAK"];

export function IntroSection() {
  const mode = useUI((s) => s.mode);
  const word = useRef<HTMLHeadingElement>(null);

  // Letters leave at different speeds, as if the cursor's wake pulled them up.
  useEffect(() => {
    if (mode !== "cinema") return;
    const chars = [...word.current!.querySelectorAll<HTMLElement>(".ch")];
    let queued = false;
    const draw = () => {
      queued = false;
      const s = Math.min(scrollY / innerHeight, 1.6);
      chars.forEach((c, i) => { c.style.translate = `0 ${-s * innerHeight * (0.12 + ((i * 3) % 5) * 0.11)}px`; });
    };
    const on = () => { if (!queued) { queued = true; requestAnimationFrame(draw); } };
    draw();
    addEventListener("scroll", on, { passive: true });
    return () => { removeEventListener("scroll", on); chars.forEach((c) => (c.style.translate = "")); };
  }, [mode]);

  return (
    <section id="intro" tabIndex={-1} aria-label="Intro" className="relative z-10 cinema:h-[150svh]">
      <div className="gutter relative flex min-h-svh flex-col pb-7 pt-20 cinema:sticky cinema:top-0 cinema:h-svh wide:pb-10 wide:pt-24">
        <p className="reveal meta text-muted">(01) Available for creative projects</p>
        <h1 ref={word} aria-label="RAUNAK" className="wordmark my-auto whitespace-nowrap">
          {LETTERS.map((l, i) => (
            <span key={i} aria-hidden>
              <span className="ch" style={{ "--i": i } as React.CSSProperties}><span>{l}</span></span>
              {i === 2 && <br className="wide:hidden" />}
            </span>
          ))}
        </h1>
        <img
          src={asset("/cursor.webp")} alt="" width={507} height={750}
          className="pointer-events-none absolute left-1/2 top-1/2 hidden h-[min(74svh,90vw)] w-auto -translate-x-1/3 -translate-y-1/2 [[data-mode=static]_&]:block"
        />
        <div className="reveal relative grid gap-4 wide:grid-cols-[1fr_minmax(0,24rem)] wide:items-end">
          <p className="font-display text-[clamp(1.5rem,min(2.9vw,5svh),2.75rem)] font-semibold leading-[1.02] tracking-[-0.04em]">
            Creative thinking.<br />Digital execution.
          </p>
          <p className="copy max-w-[24rem] text-soft">
            Designing identities, building websites and creating experiences that leave an impression.
          </p>
        </div>
      </div>
    </section>
  );
}
