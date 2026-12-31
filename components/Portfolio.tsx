"use client";
import { lazy, Suspense, useCallback, useEffect, useRef } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { buildJourney, snapJourney } from "@/lib/journey";
import { getUI, setUI, useUI } from "@/lib/ui";
import { AboutSection } from "./AboutSection";
import { BriefDialog } from "./BriefDialog";
import { ContactSection } from "./ContactSection";
import { CustomScrollbar } from "./CustomScrollbar";
import { DiagonalSpacer, DiagonalTransition } from "./DiagonalTransition";
import { ExpertiseSection } from "./ExpertiseSection";
import { IntroSection } from "./IntroSection";
import { LoadingScreen } from "./LoadingScreen";
import { Navigation } from "./Navigation";
import { ProjectModal } from "./ProjectModal";
import { WorkSection } from "./WorkSection";

const ThreeScene = lazy(() => import("./ThreeScene"));

/** Real loading jobs. The bar moves when one of these actually finishes. */
export const JOBS = ["fonts", "light", "work", "cursor", "shaders"];

function hasWebGL() {
  try {
    const gl = document.createElement("canvas").getContext("webgl2");
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    return !!gl;
  } catch {
    return false;
  }
}

export function Portfolio() {
  const mode = useUI((s) => s.mode);
  const ready = useUI((s) => s.ready);
  const locked = useUI((s) => !!s.project || s.brief);
  const done = useRef(new Set<string>());

  const step = useCallback((name: string) => {
    done.current.add(name);
    setUI({ loaded: done.current.size });
    if (done.current.size < JOBS.length || getUI().ready) return;
    snapJourney();
    setTimeout(() => setUI({ ready: true }), 450); // let the bar finish its last move
  }, []);

  // Choose the film or the calm page, and follow the setting if it changes.
  useEffect(() => {
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    const webgl = hasWebGL();
    const pick = () => {
      const cinema = webgl && !calm.matches;
      setUI(cinema ? { mode: "cinema" } : { mode: "static", ready: true });
    };
    pick();
    document.fonts.ready.then(() => step("fonts"));
    calm.addEventListener("change", pick);
    return () => calm.removeEventListener("change", pick);
  }, [step]);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.mode = mode;
    if (mode !== "cinema") return;
    let dispose = buildJourney();
    let width = innerWidth, height = innerHeight, timer = 0;
    const resize = () => {
      // Ignore the small height changes caused by mobile address bars.
      if (innerWidth === width && Math.abs(innerHeight - height) < 120) return;
      width = innerWidth;
      height = innerHeight;
      clearTimeout(timer);
      timer = window.setTimeout(() => { dispose = buildJourney(); ScrollTrigger.refresh(); }, 120);
    };
    document.fonts.ready.then(() => { dispose = buildJourney(); });
    addEventListener("resize", resize);
    return () => { removeEventListener("resize", resize); clearTimeout(timer); dispose(); };
  }, [mode]);

  useEffect(() => { document.documentElement.toggleAttribute("data-ready", ready); }, [ready]);
  useEffect(() => {
    document.documentElement.toggleAttribute("data-locked", !ready || locked);
  }, [ready, locked]);

  return (
    <div id="app">
      <a href="#work" className="fixed left-4 top-4 z-[60] -translate-y-24 bg-white px-4 py-3 font-semibold text-black focus:translate-y-0">
        Skip to work
      </a>
      <DiagonalTransition />
      {mode === "cinema" && (
        <Suspense fallback={null}>
          <ThreeScene onStep={step} />
        </Suspense>
      )}
      <Navigation />
      <main id="film" className="cinema:relative">
        <IntroSection />
        <WorkSection />
        <DiagonalSpacer id="diagonal" className="cinema:h-[145svh]" />
        <ExpertiseSection />
        <AboutSection />
        <DiagonalSpacer id="diagonal-2" className="cinema:h-[110svh]" />
        <ContactSection />
      </main>
      <CustomScrollbar />
      <ProjectModal />
      <BriefDialog />
      <LoadingScreen total={JOBS.length} />
    </div>
  );
}
