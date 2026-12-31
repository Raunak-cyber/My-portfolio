"use client";
import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import gsap from "gsap";
import * as THREE from "three";
import { createCursorGeometry, createShadowTexture } from "@/lib/cursorGeometry";
import { cursorIntent } from "@/lib/cursorIntent";
import { edgeY, live, slope } from "@/lib/journey";
import { useUI } from "@/lib/ui";
import { halfH, halfW } from "./three-math";

const SEAM = /* glsl */ `
  float seam = 1.0 - smoothstep(0.0034, 0.0034 + fwidth(vLocal.z) * 1.5, abs(vLocal.z));
  totalEmissiveRadiance += vec3(0.02, 0.17, 1.0) * seam * 2.4;
`;

function chrome(ghost = false) {
  const m = new THREE.MeshPhysicalMaterial({
    color: "#f4f7fc", metalness: 1, roughness: 0.13, clearcoat: 1, clearcoatRoughness: 0.1,
    envMapIntensity: ghost ? 0.8 : 1.1,
  });
  if (ghost) Object.assign(m, { transparent: true, opacity: 0, depthWrite: true, roughness: 0.3 });
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vLocal;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvLocal = position;");
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vLocal;")
      // darker metal underneath
      .replace("#include <color_fragment>", "#include <color_fragment>\ndiffuseColor.rgb *= mix(vec3(0.2, 0.24, 0.33), vec3(1.0), smoothstep(-0.03, 0.0, vLocal.z));")
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>\n${SEAM}`);
  };
  m.customProgramCacheKey = () => "raunak-chrome";
  return m;
}

const damp = THREE.MathUtils.damp;

export function ChromeCursor({ compact, onReady }: { compact: boolean; onReady: () => void }) {
  const camera = useThree((s) => s.camera);
  const ready = useUI((s) => s.ready);
  const root = useRef<THREE.Group>(null);
  const spin = useRef<THREE.Group>(null);
  const mirror = useRef<THREE.Group>(null);
  const mirrorSpin = useRef<THREE.Group>(null);
  const shadow = useRef<THREE.Mesh>(null);
  const motion = useRef({ enter: 0, mx: 0, my: 0, vx: 0, vy: 0, px: 0, py: 0, row: 0, turn: 0, want: 0, seen: false });
  const pointer = useRef({ x: 0, y: 0 });

  const geometry = useMemo(() => createCursorGeometry(compact ? 96 : 150), [compact]);
  const res = useMemo(() => ({ body: chrome(), ghost: chrome(true), shadow: createShadowTexture() }), []);

  useEffect(() => {
    onReady();
    return () => geometry.dispose();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [geometry]);
  useEffect(() => () => (res.body.dispose(), res.ghost.dispose(), res.shadow.dispose()), [res]);

  useEffect(() => {
    const move = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      pointer.current.x = (e.clientX / innerWidth) * 2 - 1;
      pointer.current.y = 1 - (e.clientY / innerHeight) * 2;
    };
    addEventListener("pointermove", move, { passive: true });
    return () => removeEventListener("pointermove", move);
  }, []);

  // The entrance: in from the left, turning into its viewing position.
  useEffect(() => {
    if (!ready) return;
    const t = gsap.to(motion.current, { enter: 1, duration: 2.4, ease: "expo.out", delay: 0.15 });
    return () => void t.kill();
  }, [ready]);

  useFrame(({ clock, size: view }, delta) => {
    const g = root.current, s = spin.current;
    if (!g || !s) return;
    const dt = Math.min(delta, 0.05), t = clock.elapsedTime, m = motion.current, j = live;
    const aspect = view.width / view.height;
    m.mx = damp(m.mx, pointer.current.x, 3.5, dt);
    m.my = damp(m.my, pointer.current.y, 3.5, dt);

    let x = j.x, y = j.y, rz = j.rz;

    // Expertise: line up with the row that is open.
    if (j.row > 0.001) {
      const row = document.querySelector("[data-active-row] [data-row-title]")?.getBoundingClientRect();
      if (row) {
        const ry = 1 - ((row.top + row.height / 2) / view.height) * 2;
        m.row = m.seen ? damp(m.row, ry, 7, dt) : ry;
        m.seen = true;
        y = THREE.MathUtils.lerp(y, THREE.MathUtils.clamp(m.row, -0.9, 0.9), j.row);
        rz = THREE.MathUtils.lerp(rz, Math.PI / 2 - 0.06, j.row);
      }
    } else m.seen = false;

    // Diagonal: sit exactly on the edge and look along it.
    if (j.edge > 0.001) {
      const k = slope(view.width, view.height);
      const along = Math.atan2(k * view.height, view.width) - Math.PI / 2;
      x = THREE.MathUtils.lerp(x, j.edgeX * 2 - 1, j.edge);
      y = THREE.MathUtils.lerp(y, 1 - edgeY(j.d1, j.edgeX, k, 1) * 2, j.edge);
      rz = THREE.MathUtils.lerp(rz, along, j.edge);
    }

    const out = 1 - m.enter;
    x -= out * 2.1;
    y += out * 0.25;
    const z = j.z - cursorIntent.press * 0.7;
    const viewH = 2 * halfH(j.z);
    let scale = j.size * (compact ? Math.min(viewH, viewH * aspect * 1.1) : viewH);

    // Phones: the final resting place is the gap the layout leaves for it, whatever the screen height.
    if (compact && j.floor > 0.001) {
      const slot = document.querySelector("[data-cursor-slot]")?.getBoundingClientRect();
      if (slot?.height) {
        y = THREE.MathUtils.lerp(y, 1 - ((slot.top + slot.height / 2) / view.height) * 2, j.floor);
        scale = THREE.MathUtils.lerp(scale, Math.min(scale, (slot.height / view.height) * viewH * 1.02), j.floor);
      }
    }

    const X = x * halfW(j.z, aspect), Y = y * halfH(j.z) + Math.sin(t * 1.1) * 0.05 * scale * (1 - j.edge);

    // Inertia: lean into the direction of travel.
    const vx = (X - m.px) / Math.max(dt, 0.001), vy = (Y - m.py) / Math.max(dt, 0.001);
    m.px = X; m.py = Y;
    m.vx = damp(m.vx, THREE.MathUtils.clamp(vx, -14, 14), 6, dt);
    m.vy = damp(m.vy, THREE.MathUtils.clamp(vy, -14, 14), 6, dt);

    // Turn towards a hovered button.
    const el = cursorIntent.pointAt;
    if (el?.isConnected) {
      const r = el.getBoundingClientRect();
      const bx = ((r.left + r.width / 2) / view.width) * 2 - 1, by = 1 - ((r.top + r.height / 2) / view.height) * 2;
      m.want = Math.atan2((by - y) * view.height, (bx - x) * view.width) - Math.PI / 2;
      if (m.want < -Math.PI) m.want += Math.PI * 2;
    }
    m.turn = damp(m.turn, el ? 1 : 0, 5, dt);
    rz = THREE.MathUtils.lerp(rz, m.want, m.turn * 0.92);

    const calm = 1 - j.edge * 0.8, look = calm * (0.22 + j.look * 0.3);
    g.position.set(X, Y, z);
    g.scale.setScalar(scale);
    g.rotation.set(
      j.rx - m.my * look + m.vy * 0.02 + Math.sin(t * 0.8) * 0.04 * calm,
      j.ry * (1 - j.edge) + m.mx * look + m.vx * 0.03 + Math.cos(t * 0.65) * 0.06 * calm - out * 1.2,
      rz - m.vx * 0.012 * calm + out * 1.4,
      "ZXY",
    );
    s.rotation.y = j.roll - out * 5;

    // Soft shadow falling behind it
    if (shadow.current) {
      shadow.current.position.set(X + 0.1 * scale, Y - 0.13 * scale, j.gy < 1 && j.head < 0.5 && j.p > -1 ? 0.12 : z - 0.5 * scale);
      shadow.current.rotation.z = g.rotation.z;
      shadow.current.scale.set(scale * 1.04, scale * 1.04, 1);
      (shadow.current.material as THREE.MeshBasicMaterial).opacity = 0.42 * (1 - j.navy);
    }

    // Reflection on the final floor
    const show = j.floor > 0.01;
    if (mirror.current && mirrorSpin.current) {
      mirror.current.visible = show;
      if (show) {
        const floorY = -0.62 * halfH(0);
        mirror.current.position.set(0, floorY * 2, 0);
        const inner = mirror.current.children[0];
        inner.position.copy(g.position);
        inner.rotation.copy(g.rotation);
        inner.scale.copy(g.scale);
        mirrorSpin.current.rotation.copy(s.rotation);
        res.ghost.opacity = j.floor * 0.2;
      }
    }

    // Camera: quiet drift plus scripted moves
    camera.position.set(j.camX + m.mx * 0.16 * calm, j.camY + m.my * 0.1 * calm, 10 + j.camZ);
    camera.rotation.set(0, 0, j.camRoll);
  });

  return (
    <>
      <group ref={root}>
        <group ref={spin}>
          <mesh geometry={geometry} material={res.body} renderOrder={5} />
        </group>
      </group>
      <group ref={mirror} scale={[1, -1, 1]} visible={false}>
        <group>
          <group ref={mirrorSpin}>
            <mesh geometry={geometry} material={res.ghost} />
          </group>
        </group>
      </group>
      <mesh ref={shadow} renderOrder={4}>
        <planeGeometry args={[2, 2]} />
        <meshBasicMaterial map={res.shadow} color="#040814" transparent opacity={0.4} depthWrite={false} toneMapped={false} />
      </mesh>
    </>
  );
}
