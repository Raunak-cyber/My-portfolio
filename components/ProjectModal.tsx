"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { workSrc, workSrcSet } from "@/lib/assets";
import { projectScroll } from "@/lib/journey";
import { projects } from "@/lib/site";
import { getUI, panelRect, setUI, useUI } from "@/lib/ui";

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Grows out of the clicked panel into a full-screen presentation, and folds back into it. */
export function ProjectModal() {
  const open = useUI((s) => s.project);
  const dialog = useRef<HTMLDialogElement>(null);
  const slot = useRef<HTMLDivElement>(null);
  const art = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const closing = useRef(false);

  useEffect(() => {
    if (!open) return;
    const d = dialog.current!, a = art.current!;
    setIndex(open.index);
    closing.current = false;
    d.showModal();
    d.scrollTop = 0;
    if (calm()) return;
    const to = slot.current!.getBoundingClientRect();
    const f = open.from;
    const ctx = gsap.context(() => {
      gsap.fromTo(a,
        { x: f.left - to.left, y: f.top - to.top, width: f.width, height: f.height },
        { x: 0, y: 0, width: to.width, height: to.height, duration: 0.95, ease: "expo.inOut", clearProps: "all" });
      gsap.fromTo("[data-veil]", { opacity: 0 }, { opacity: 1, duration: 0.6, ease: "power1.inOut" });
      gsap.fromTo("[data-info] > *", { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.05, delay: 0.6, ease: "power3.out", clearProps: "all" });
    }, d);
    return () => ctx.revert();
  }, [open]);

  const close = useCallback(() => {
    const state = getUI().project;
    if (!state || closing.current) return;
    closing.current = true;
    const d = dialog.current!, a = art.current!;
    const finish = () => {
      d.close();
      gsap.set([a, d.querySelector("[data-veil]"), d.querySelector("[data-info]")], { clearProps: "all" });
      setUI({ project: null });
    };
    if (calm()) return finish();
    const from = slot.current!.getBoundingClientRect();
    const to = (index !== state.index && panelRect.get?.(index)) || state.from;
    gsap.to(d.querySelector("[data-info]"), { opacity: 0, duration: 0.25 });
    gsap.to(d.querySelector("[data-veil]"), { opacity: 0, duration: 0.6, delay: 0.15 });
    gsap.fromTo(a, { x: 0, y: 0, width: from.width, height: from.height },
      { x: to.left - from.left, y: to.top - from.top, width: to.width, height: to.height, duration: 0.75, ease: "expo.inOut", onComplete: finish });
  }, [index]);

  const step = (by: number) => {
    const next = (index + by + projects.length) % projects.length;
    setIndex(next);
    dialog.current!.scrollTo({ top: 0 });
    // Keep the film underneath in step, so closing lands on the project being viewed.
    if (getUI().mode === "cinema") {
      scrollTo({ top: projectScroll(next) });
      const from = getUI().project!.from;
      Object.assign(from, { left: innerWidth / 2 - 1, top: innerHeight, width: 2, height: 2 });
    }
    if (!calm()) gsap.fromTo(art.current!, { clipPath: by > 0 ? "inset(0 0 0 100%)" : "inset(0 100% 0 0)" }, { clipPath: "inset(0 0 0 0%)", duration: 0.7, ease: "expo.out", clearProps: "clipPath" });
  };

  const p = projects[index];
  return (
    <dialog
      ref={dialog}
      aria-labelledby="project-title"
      onCancel={(e) => { e.preventDefault(); close(); }}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") step(1);
        if (e.key === "ArrowLeft") step(-1);
      }}
      className="fixed inset-0 h-dvh w-screen overflow-x-hidden overflow-y-auto overscroll-contain text-white wide:overflow-hidden"
    >
      <div data-veil className="fixed inset-0 bg-black" />
      <div className="relative wide:grid wide:h-dvh wide:grid-cols-[1fr_clamp(20rem,30vw,28rem)]">
        <div ref={slot} className="relative h-[52dvh] wide:h-dvh">
          <div ref={art} className="absolute left-0 top-0 h-full w-full overflow-hidden will-change-transform">
            <picture>
            <source media="not all and (min-width: 760px) and (min-aspect-ratio: 11/10)" srcSet={workSrc(p.slug, "square")} />
            <img
              key={p.slug}
              src={workSrc(p.slug, 1200)} srcSet={workSrcSet(p.slug)} sizes="(min-width: 760px) 100vw, 160vw"
              alt={open ? p.alt : ""} loading="lazy" className="h-full w-full object-contain"
            />
            </picture>
          </div>
        </div>
        <div data-info className="relative flex flex-col p-6 pb-8 wide:h-dvh wide:overflow-y-auto wide:p-9">
          <div className="flex items-center justify-between">
            <p className="meta text-bright">0{index + 1} <span className="text-muted">/ 0{projects.length}</span></p>
            <button type="button" className="btn btn-line -my-1 min-h-11 px-5 compact:fixed compact:right-4 compact:top-4 compact:z-10 compact:my-0 compact:border-0 compact:bg-black" onClick={close}>Close</button>
          </div>
          <h2 id="project-title" className="display mt-8 text-[clamp(2.4rem,min(4vw,9dvh),4.4rem)] wide:mt-auto">{p.title}</h2>
          <p className="meta mt-4 text-muted">{p.category}</p>
          <p className="copy mt-6 text-soft">{p.description}</p>
          <dl className="mt-8 grid gap-4">
            <div className="grid grid-cols-[5rem_1fr] border-t border-white/20 pt-3">
              <dt className="meta pt-0.5 text-muted">Scope</dt>
              <dd className="text-[0.9375rem] leading-relaxed">{p.scope.join(", ")}</dd>
            </div>
            {p.tools && (
              <div className="grid grid-cols-[5rem_1fr] border-t border-white/20 pt-3">
                <dt className="meta pt-0.5 text-muted">Tools</dt>
                <dd className="text-[0.9375rem] leading-relaxed">{p.tools.join(", ")}</dd>
              </div>
            )}
            <div className="grid grid-cols-[5rem_1fr] border-t border-white/20 pt-3">
              <dt className="meta pt-0.5 text-muted">Image</dt>
              <dd className="text-[0.9375rem] leading-relaxed">Concept visual</dd>
            </div>
          </dl>
          <div className="mt-8 flex gap-3">
            <button type="button" className="btn btn-line flex-1" onClick={() => step(-1)}>Previous</button>
            <button type="button" className="btn btn-primary flex-1" onClick={() => step(1)}>Next</button>
          </div>
        </div>
      </div>
    </dialog>
  );
}
