"use client";
import { useEffect, useRef, useState } from "react";
import { nav } from "@/lib/site";
import { goTo } from "@/lib/ui";

export function useCurrentSection() {
  const [current, setCurrent] = useState<string>("intro");
  useEffect(() => {
    let queued = false;
    const read = () => {
      queued = false;
      let id: string = nav[0].id;
      for (const n of nav) {
        const el = document.getElementById(n.id);
        if (el && el.getBoundingClientRect().top <= innerHeight * 0.45) id = n.id;
      }
      setCurrent(id);
    };
    const on = () => { if (!queued) { queued = true; requestAnimationFrame(read); } };
    read();
    addEventListener("scroll", on, { passive: true });
    addEventListener("resize", on);
    return () => { removeEventListener("scroll", on); removeEventListener("resize", on); };
  }, []);
  return current;
}

const go = (id: string) => (e: React.MouseEvent) => { e.preventDefault(); goTo(id); };

export function Navigation() {
  const current = useCurrentSection();
  const menu = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const close = () => menu.current?.close();

  return (
    <>
      {/* "difference" lets the white bar invert itself exactly where the diagonal crosses it */}
      <header className="reveal gutter fixed inset-x-0 top-0 z-40 flex h-16 items-center justify-between mix-blend-difference wide:h-20">
        <a href="#intro" onClick={go("intro")} className="py-3 font-display text-xl font-bold tracking-[-0.05em] focus-visible:outline-white">
          RAUNAK<sup className="text-[0.55em] tracking-normal">®</sup>
        </a>
        <nav aria-label="Main" className="hidden wide:block">
          <ul className="flex gap-8">
            {nav.map((n) => (
              <li key={n.id}>
                <a
                  href={`#${n.id}`}
                  onClick={go(n.id)}
                  aria-current={current === n.id ? "location" : undefined}
                  className="meta relative block py-3 after:absolute after:inset-x-0 after:bottom-1.5 after:h-px after:origin-left after:scale-x-0 after:bg-white after:transition-transform after:duration-500 hover:after:scale-x-100 focus-visible:outline-white aria-[current]:after:scale-x-100"
                >
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <button
          type="button"
          className="meta -mr-3 min-h-11 px-3 focus-visible:outline-white wide:hidden"
          aria-haspopup="dialog"
          aria-expanded={open}
          onClick={() => { menu.current?.showModal(); setOpen(true); }}
        >
          Menu
        </button>
      </header>
      <dialog
        ref={menu}
        aria-label="Menu"
        onClose={() => setOpen(false)}
        className="fixed inset-0 h-dvh w-screen bg-blue text-white"
      >
        <div className="gutter flex h-full flex-col">
          <div className="flex h-16 shrink-0 items-center justify-between">
            <span className="font-display text-xl font-bold tracking-[-0.05em]">RAUNAK<sup className="text-[0.55em]">®</sup></span>
            <button type="button" className="meta -mr-3 min-h-11 px-3 focus-visible:outline-white" onClick={close}>Close</button>
          </div>
          <ul className="my-auto">
            {nav.map((n) => (
              <li key={n.id}>
                <a
                  href={`#${n.id}`}
                  className="display block py-3 text-[clamp(2.6rem,14vw,5rem)] focus-visible:outline-white"
                  aria-current={current === n.id ? "location" : undefined}
                  onClick={(e) => { e.preventDefault(); close(); goTo(n.id); }}
                >
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </dialog>
    </>
  );
}
