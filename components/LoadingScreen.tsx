"use client";
import { useEffect, useState } from "react";
import { useUI } from "@/lib/ui";

export function LoadingScreen({ total }: { total: number }) {
  const ready = useUI((s) => s.ready);
  const loaded = useUI((s) => s.loaded);
  const [gone, setGone] = useState(false);
  useEffect(() => {
    if (!ready) return;
    const t = setTimeout(() => setGone(true), 900);
    return () => clearTimeout(t);
  }, [ready]);
  if (gone) return null;
  const done = ready ? 1 : loaded / total;
  return (
    <div
      data-loader
      role="status"
      className={`fixed inset-0 z-50 grid place-items-center bg-black transition-opacity duration-700 ${ready ? "pointer-events-none opacity-0" : ""}`}
      style={{ "--done": done } as React.CSSProperties}
    >
      <span className="sr-only">Loading the portfolio</span>
      <div aria-hidden className="w-[min(78vw,34rem)]">
        <div className="mark-sweep display text-[min(17vw,7.4rem)]">RAUNAK<sup className="align-super text-[0.28em] tracking-normal">®</sup></div>
        <div className="mt-6 h-[3px] w-full bg-dark">
          <div className="h-full origin-left bg-blue transition-transform duration-500 ease-out" style={{ transform: `scaleX(${done})` }} />
        </div>
      </div>
    </div>
  );
}
