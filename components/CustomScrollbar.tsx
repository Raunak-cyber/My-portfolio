"use client";
import { useEffect, useRef } from "react";
import { useUI } from "@/lib/ui";

/** Slim draggable scrollbar for mouse users. Touch and keyboard scrolling stay native. */
export function CustomScrollbar() {
  const cinema = useUI((s) => s.mode === "cinema" && s.ready);
  const track = useRef<HTMLDivElement>(null);
  const thumb = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!cinema) return;
    const max = () => document.documentElement.scrollHeight - innerHeight;
    const travel = () => track.current!.clientHeight - thumb.current!.clientHeight;
    const draw = () => { thumb.current!.style.transform = `translateY(${(scrollY / max()) * travel()}px)`; };
    const down = (e: PointerEvent) => {
      e.preventDefault();
      const el = track.current!, onThumb = e.target === thumb.current;
      const grab = onThumb ? e.clientY - thumb.current!.getBoundingClientRect().top : thumb.current!.clientHeight / 2;
      const move = (m: PointerEvent) => scrollTo({ top: ((m.clientY - el.getBoundingClientRect().top - grab) / travel()) * max() });
      el.setPointerCapture(e.pointerId);
      move(e);
      el.addEventListener("pointermove", move);
      el.addEventListener("lostpointercapture", () => el.removeEventListener("pointermove", move), { once: true });
    };
    const el = track.current!;
    draw();
    addEventListener("scroll", draw, { passive: true });
    addEventListener("resize", draw);
    el.addEventListener("pointerdown", down);
    return () => { removeEventListener("scroll", draw); removeEventListener("resize", draw); el.removeEventListener("pointerdown", down); };
  }, [cinema]);

  if (!cinema) return null;
  return (
    <div ref={track} data-scrollbar aria-hidden className="group fixed inset-y-2 right-0 z-40 hidden w-4 touch-none mix-blend-difference [@media(hover:hover)_and_(pointer:fine)]:block">
      <div ref={thumb} className="absolute right-1.5 h-16 w-[3px] bg-white transition-[width] group-hover:w-[6px]" />
    </div>
  );
}
