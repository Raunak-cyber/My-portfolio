"use client";
import { useEffect, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { stepJourney } from "@/lib/journey";
import { isCompact, setUI, useUI } from "@/lib/ui";
import { ChromeCursor } from "./ChromeCursor";
import { LightingEnvironment } from "./LightingEnvironment";
import { ProjectGallery } from "./ProjectGallery";
import { CAM_Z, FOV } from "./three-math";

/** Advances the shared scroll state first, so everything drawn this frame agrees. */
function Director() {
  useFrame((_, dt) => stepJourney(Math.min(dt, 0.05)), -1);
  // A negative priority keeps React Three Fiber's automatic rendering on.
  return null;
}

/** Compiles shaders before the curtain lifts, and trades resolution for smoothness if a device struggles. */
function Quality({ onReady }: { onReady: () => void }) {
  const { gl, scene, camera, setDpr, viewport } = useThree();
  const slow = useRef({ n: 0, sum: 0, dpr: viewport.dpr });
  useEffect(() => {
    let alive = true;
    const done = () => alive && requestAnimationFrame(onReady);
    gl.compileAsync(scene, camera).then(done, done);
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useFrame((_, dt) => {
    const s = slow.current;
    if (dt > 0.2 || document.documentElement.dataset.quality === "fixed") return;
    s.sum += dt;
    if (++s.n < 50) return;
    if (s.sum / s.n > 0.026 && s.dpr > 0.75) setDpr((s.dpr = Math.max(0.75, s.dpr * 0.8)));
    s.n = s.sum = 0;
  });
  return null;
}

export default function ThreeScene({ onStep }: { onStep: (name: string) => void }) {
  const [compact, setCompact] = useState(isCompact);
  const [covered, setCovered] = useState(false);
  const project = useUI((s) => s.project);

  useEffect(() => {
    const on = () => setCompact(isCompact());
    addEventListener("resize", on);
    return () => removeEventListener("resize", on);
  }, []);
  // Rest the GPU while a full-screen preview covers the scene.
  useEffect(() => {
    if (!project) return setCovered(false);
    const t = setTimeout(() => setCovered(true), 1100);
    return () => clearTimeout(t);
  }, [project]);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-20" data-scene>
      <Canvas
        frameloop={covered ? "never" : "always"}
        dpr={[1, compact ? 1.5 : 1.75]}
        camera={{ position: [0, 0, CAM_Z], fov: FOV, near: 0.5, far: 60 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        eventSource={document.getElementById("app")!}
        eventPrefix="client"
        style={{ pointerEvents: "none" }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.05;
          gl.domElement.addEventListener("webglcontextlost", () => setUI({ mode: "static", ready: true }));
        }}
      >
        <Director />
        <LightingEnvironment compact={compact} onReady={() => onStep("light")} />
        <ProjectGallery compact={compact} onReady={() => onStep("work")} />
        <ChromeCursor compact={compact} onReady={() => onStep("cursor")} />
        <Quality onReady={() => onStep("shaders")} />
      </Canvas>
    </div>
  );
}
