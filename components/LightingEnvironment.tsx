"use client";
import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { live } from "@/lib/journey";

/**
 * A small photo studio that only the chrome can see. Softboxes, blue strips and black
 * flags are re-lit as the page moves between its three moods (dark, white, navy) and
 * baked into an environment map. It only re-bakes while the mood is actually changing.
 */
type Light = [color: string, intensity: number];
type Panel = { size: [number, number]; at: [number, number, number]; moods: [Light, Light, Light] };

const ROOM: [Light, Light, Light] = [["#080c16", 1], ["#aab6cb", 0.8], ["#0a1530", 1]];
const PANELS: Panel[] = [
  // key softbox, high left
  { size: [7, 5], at: [-6, 7, 6], moods: [["#ffffff", 7], ["#ffffff", 5], ["#f3f7ff", 6]] },
  // long strip, left
  { size: [1.6, 14], at: [-10, 0, 1.5], moods: [["#ffffff", 5], ["#070a12", 1], ["#ffffff", 3]] },
  // blue rim, right
  { size: [2.6, 13], at: [10, 1, -1.5], moods: [["#176bff", 7], ["#176bff", 4], ["#176bff", 10]] },
  // thin white kicker, front right
  { size: [0.8, 10], at: [6, 1, 8], moods: [["#ffffff", 5], ["#05070d", 1], ["#e8edf5", 4]] },
  // overhead
  { size: [12, 3], at: [0, 11, -2], moods: [["#e8edf5", 2.4], ["#0a1020", 1], ["#3985ff", 3]] },
  // floor bounce
  { size: [16, 12], at: [0, -9, 0], moods: [["#0b1830", 1], ["#1c2a45", 0.8], ["#12409c", 1.1]] },
  // front card, what the flat faces mostly see
  { size: [9, 4], at: [2, -3.5, 10], moods: [["#7f90b3", 0.6], ["#05080f", 1], ["#101f42", 1]] },
  // back light
  { size: [6, 9], at: [-3, 1, -10], moods: [["#3985ff", 2], ["#0c1322", 1], ["#176bff", 4]] },
];

const linear = ([hex, i]: Light) => new THREE.Color(hex).multiplyScalar(i);

export function LightingEnvironment({ compact, onReady }: { compact: boolean; onReady: () => void }) {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const key = useRef<THREE.DirectionalLight>(null);
  const rim = useRef<THREE.PointLight>(null);

  const studio = useMemo(() => {
    const s = new THREE.Scene();
    const add = (geo: THREE.BufferGeometry, moods: Panel["moods"], side: THREE.Side) => {
      const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ side }));
      s.add(mesh);
      return { mesh, moods: moods.map(linear) };
    };
    const parts = [add(new THREE.SphereGeometry(20, 24, 16), ROOM, THREE.BackSide)];
    for (const p of PANELS) {
      const part = add(new THREE.PlaneGeometry(...p.size), p.moods, THREE.DoubleSide);
      part.mesh.position.set(...p.at);
      part.mesh.lookAt(0, 0, 0);
      parts.push(part);
    }
    return { scene: s, parts, pmrem: new THREE.PMREMGenerator(gl), baked: null as THREE.WebGLRenderTarget | null, w: -1, n: -1 };
  }, [gl]);

  const bake = (white: number, navy: number) => {
    for (const { mesh, moods } of studio.parts)
      (mesh.material as THREE.MeshBasicMaterial).color.copy(moods[0]).lerp(moods[1], white).lerp(moods[2], navy);
    const next = studio.pmrem.fromScene(studio.scene, 0.012, 0.1, 60);
    scene.environment = next.texture;
    studio.baked?.dispose();
    studio.baked = next;
    studio.w = white;
    studio.n = navy;
  };

  useEffect(() => {
    bake(live.white, live.navy);
    onReady();
    return () => {
      scene.environment = null;
      studio.baked?.dispose();
      studio.pmrem.dispose();
      studio.parts.forEach(({ mesh }) => (mesh.geometry.dispose(), (mesh.material as THREE.Material).dispose()));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [studio]);

  const tolerance = compact ? 0.07 : 0.035;
  useFrame(({ clock }) => {
    const { white, navy } = live;
    if (Math.abs(white - studio.w) + Math.abs(navy - studio.n) > tolerance) bake(white, navy);
    // The studio turns slowly around the cursor, so highlights slide even at rest.
    scene.environmentRotation.y = Math.sin(clock.elapsedTime * 0.25) * 0.18 + live.p * 0.12;
    if (key.current) key.current.intensity = 1.6 + white * 0.8 * (1 - navy);
    if (rim.current) rim.current.intensity = 60 + navy * 60;
  });

  return (
    <>
      <directionalLight ref={key} position={[-4, 6, 7]} />
      <pointLight ref={rim} color="#176bff" position={[6, 1, -2]} decay={2} />
    </>
  );
}
