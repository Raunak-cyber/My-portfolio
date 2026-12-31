"use client";
import { useEffect, useRef } from "react";
import { edgeY, onFrame, slope } from "@/lib/journey";
import { useUI } from "@/lib/ui";

/** Scroll distance during which a diagonal crosses the screen. */
export const DiagonalSpacer = ({ id, className }: { id: string; className: string }) => (
  <div id={id} aria-hidden className={className} />
);

/**
 * The fixed backdrop: dark studio, white surface, navy contact set. Each surface is
 * cut with a clip-path computed from the same edge the 3D cursor rides on.
 */
export function DiagonalTransition() {
  const mode = useUI((s) => s.mode);
  const refs = useRef<Record<string, HTMLDivElement | null>>({});
  const ref = (k: string) => (el: HTMLDivElement | null) => { refs.current[k] = el; };

  useEffect(() => {
    if (mode !== "cinema") return;
    const cut = (el: HTMLElement, d: number, k: number, dir: 1 | -1, lift = 0) => {
      const show = d > 0.001;
      el.style.visibility = show ? "visible" : "hidden";
      if (show) el.style.clipPath = `polygon(0 ${(edgeY(d, 0, k, dir) - lift) * 100}%, 100% ${(edgeY(d, 1, k, dir) - lift) * 100}%, 100% 101%, 0 101%)`;
    };
    return onFrame(({ d1, d2 }) => {
      const r = refs.current, k = slope(innerWidth, innerHeight);
      const lift = (d: number) => 0.004 + 0.022 * Math.sin(Math.PI * Math.min(1, d));
      cut(r.line1!, d1, k, 1, lift(d1));
      cut(r.white!, d1, k, 1);
      cut(r.line2!, d2, k, -1, lift(d2) * 0.6);
      cut(r.navy!, d2, k, -1);
    });
  }, [mode]);

  if (mode !== "cinema") return null;
  return (
    <div aria-hidden className="fixed inset-0 z-0 overflow-clip bg-[radial-gradient(90vw_90vh_at_68%_40%,#111827_0%,#080b12_70%)]">
      <div ref={ref("line1")} className="invisible absolute inset-0 bg-blue" />
      <div ref={ref("white")} className="invisible absolute inset-0 bg-[linear-gradient(180deg,#fff_30%,#e8edf5)]" />
      <div ref={ref("line2")} className="invisible absolute inset-0 bg-blue" />
      <div ref={ref("navy")} className="invisible absolute inset-0 bg-[linear-gradient(180deg,#080b12_0%,#0d1730_60%,#12275a_75.8%,#0a1124_76%,#080b12_100%)]">
        {/* light pooling on the wet floor under the cursor */}
        <div className="absolute left-[62%] top-[76%] h-[24%] w-[80vw] -translate-x-1/2 bg-[radial-gradient(50%_90%_at_50%_0%,#176bff66,transparent)] wide:left-[76%] wide:w-[60vw]" />
      </div>
    </div>
  );
}
