"use client";
import { useEffect, useState } from "react";
import { expertiseScroll } from "@/lib/journey";
import { expertise } from "@/lib/site";
import { scrollToY, useUI } from "@/lib/ui";

export function ExpertiseSection() {
  const cinema = useUI((s) => s.mode === "cinema");
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (!cinema) return;
    const read = () => {
      const r = document.getElementById("expertise")!.getBoundingClientRect();
      const t = -r.top / (r.height - innerHeight);
      setActive(Math.min(4, Math.max(0, Math.floor(t * 5))));
    };
    read();
    addEventListener("scroll", read, { passive: true });
    return () => removeEventListener("scroll", read);
  }, [cinema]);

  return (
    <section id="expertise" tabIndex={-1} aria-labelledby="expertise-title" className="relative z-30 bg-white text-black cinema:pointer-events-none cinema:h-[360svh] cinema:bg-transparent">
      <div className="gutter py-24 cinema:sticky cinema:top-0 cinema:flex cinema:h-svh cinema:flex-col cinema:justify-between cinema:pb-8 cinema:pt-20 cinema:wide:pb-12 cinema:wide:pt-28 cinema:short:pb-2 cinema:short:pt-16">
        <h2 id="expertise-title" className="display t-lg max-w-[11ch] wide:max-w-none short:text-[2rem]">More than just good&nbsp;design.</h2>
        <ol className="mt-12 cinema:mt-6 cinema:short:mt-2 cinema:compact:my-auto cinema:wide:w-[66vw]">
          {expertise.map((e, i) => {
            const on = !cinema || active === i;
            return (
              <li key={e.title} data-active-row={cinema && on ? "" : undefined}>
                <button
                  type="button"
                  disabled={!cinema}
                  aria-expanded={cinema ? on : undefined}
                  onClick={() => scrollToY(expertiseScroll(i))}
                  className={`pointer-events-auto flex w-full items-baseline gap-4 py-1.5 short:py-0.5 compact:py-[1.15svh] text-left transition-colors duration-500 disabled:cursor-default wide:gap-8 cinema:compact:w-[76vw] ${on ? "text-black" : "text-[#6b7488] hover:text-black"}`}
                >
                  <span className={`meta w-6 shrink-0 transition-colors duration-500 ${on ? "text-blue" : ""}`}>0{i + 1}</span>
                  <span
                    data-row-title
                    className={`font-display font-semibold leading-none tracking-[-0.045em] transition-[font-size] duration-700 ease-out ${on ? "text-[clamp(1.6rem,min(4.6vw,8.6svh),4.6rem)] short:text-2xl compact:text-[clamp(1.3rem,6.6vw,3.4rem)]" : "text-[clamp(1.3rem,min(2.7vw,5svh),2.6rem)] compact:text-[clamp(1.15rem,5.6vw,2.8rem)]"}`}
                  >
                    {e.title}
                  </span>
                </button>
                <div className={`grid transition-[grid-template-rows,opacity] duration-700 ease-out ${on ? "grid-rows-[1fr]" : "grid-rows-[0fr] opacity-0"}`}>
                  <p className="copy max-w-[34rem] overflow-hidden pl-10 text-slate cinema:compact:max-w-[72vw] wide:pl-14">
                    <span className="block pb-4 pt-2 short:py-1 short:text-sm">{e.text}</span>
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
