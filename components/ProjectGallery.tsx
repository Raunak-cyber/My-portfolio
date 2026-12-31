"use client";
import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import { workSrc } from "@/lib/assets";
import { pressCursor } from "@/lib/cursorIntent";
import { live, projectScroll } from "@/lib/journey";
import { projects } from "@/lib/site";
import { openProject, panelRect, scrollToY } from "@/lib/ui";
import { halfH, halfW } from "./three-math";

const vertex = /* glsl */ `
  varying vec2 vUv;
  uniform float uBend;
  void main() {
    vUv = uv;
    vec3 p = position;
    p.z -= uBend * p.x * p.x;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }`;
const fragment = /* glsl */ `
  varying vec2 vUv;
  uniform sampler2D uMap;
  uniform float img, uAspect, uLight, uAlpha, uHover, uLoaded;
  void main() {
    // cover-fit the artwork (16:10, or square on phones) into the panel
    
    vec2 s = uAspect > img ? vec2(1.0, img / uAspect) : vec2(uAspect / img, 1.0);
    vec2 uv = (vUv - 0.5) * s * (1.0 - uHover * 0.035) + 0.5;
    vec3 c = mix(vec3(0.02, 0.03, 0.06), texture2D(uMap, uv).rgb, uLoaded);
    vec2 q = abs(vUv - 0.5) * vec2(uAspect, 1.0) - (vec2(uAspect, 1.0) * 0.5 - 0.018);
    float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - 0.018;
    float a = 1.0 - smoothstep(-fwidth(d), 0.0, d);
    float sheen = smoothstep(0.25, 0.0, abs(vUv.x + vUv.y * 0.6 - 0.35)) * 0.02;
    gl_FragColor = vec4((c + sheen) * uLight, a * uAlpha);
    #include <colorspace_fragment>
  }`;

/** Six panels on a rising ring that turns around the cursor. */
export function ProjectGallery({ compact, onReady }: { compact: boolean; onReady: () => void }) {
  const { camera, gl } = useThree();
  const group = useRef<THREE.Group>(null);
  const meshes = useRef<(THREE.Mesh | null)[]>([]);
  const hover = useRef(-1);

  const materials = useMemo(
    () =>
      projects.map(
        () =>
          new THREE.ShaderMaterial({
            vertexShader: vertex, fragmentShader: fragment, transparent: true,
            uniforms: {
              img: { value: 1.6 }, uMap: { value: null }, uAspect: { value: 1.6 }, uLight: { value: 1 }, uAlpha: { value: 1 },
              uHover: { value: 0 }, uLoaded: { value: 0 }, uBend: { value: 0.02 },
            },
          }),
      ),
    [],
  );

  // First artwork counts towards the loading screen; the rest arrive in order afterwards.
  useEffect(() => {
    let alive = true;
    const loader = new THREE.TextureLoader();
    const width = compact ? "square" : innerWidth * devicePixelRatio > 1700 ? 2000 : 1200;
    (async () => {
      for (let i = 0; i < projects.length && alive; i++) {
        try {
          const tex = await loader.loadAsync(workSrc(projects[i].slug, width));
          if (!alive) return tex.dispose();
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy());
          gl.initTexture(tex);
          materials[i].uniforms.img.value = compact ? 1 : 1.6;
          materials[i].uniforms.uMap.value = tex;
        } catch {
          /* the project text and preview still work without its panel image */
        }
        if (i === 0) onReady();
      }
    })();
    return () => {
      alive = false;
      materials.forEach((m) => (m.uniforms.uMap.value as THREE.Texture | null)?.dispose());
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [compact, gl, materials]);
  useEffect(() => () => materials.forEach((m) => m.dispose()), [materials]);

  useEffect(() => {
    const v = new THREE.Vector3();
    panelRect.get = (i) => {
      const m = meshes.current[i], c = gl.domElement.getBoundingClientRect();
      let l = Infinity, t = Infinity, r = -Infinity, b = -Infinity;
      for (const [x, y] of [[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5]]) {
        v.set(x, y, 0).applyMatrix4(m!.matrixWorld).project(camera);
        const X = c.left + ((v.x + 1) / 2) * c.width, Y = c.top + ((1 - v.y) / 2) * c.height;
        l = Math.min(l, X); r = Math.max(r, X); t = Math.min(t, Y); b = Math.max(b, Y);
      }
      return { left: l, top: t, width: r - l, height: b - t };
    };
    return () => { panelRect.get = null; document.body.style.cursor = ""; };
  }, [camera, gl]);

  useFrame(({ size }, dt) => {
    const g = group.current;
    if (!g) return;
    g.visible = live.p > -2.15 && live.gy < 0.999;
    if (!g.visible) return;
    const aspect = size.width / size.height, H = halfH(0), W = halfW(0, aspect);
    const w = compact ? Math.min(W * 1.76, H * 0.84) : Math.min(W * 0.98, H * 1.95);
    const h = compact ? w : w / 1.6;
    const cx = compact ? 0 : W * 0.4, cy = compact ? H * 0.37 : 0;
    g.position.y = live.gy * H * 2;
    meshes.current.forEach((m, i) => {
      if (!m) return;
      const u = i - live.p, far = Math.abs(u), a = u * (compact ? 0.8 : 0.92), R = w * 1.02;
      m.visible = far < 1.75;
      m.position.set(cx + Math.sin(a) * R, cy - u * h * (compact ? 0.16 : 0.34), (Math.cos(a) - 1) * R * 1.15);
      m.rotation.set(0, a * 0.8, -u * 0.05);
      m.scale.set(w, h, w);
      m.renderOrder = -far;
      const q = materials[i].uniforms;
      q.uAspect.value = w / h;
      q.uLight.value = THREE.MathUtils.lerp(1, 0.2, Math.min(1, far * 0.95));
      q.uAlpha.value = THREE.MathUtils.clamp((1.75 - far) * 2, 0, 1);
      q.uHover.value = THREE.MathUtils.damp(q.uHover.value, hover.current === i ? 1 : 0, 7, dt);
      if (q.uMap.value) q.uLoaded.value = THREE.MathUtils.damp(q.uLoaded.value, 1, 5, dt);
      q.uBend.value = 0.03 + Math.min(far, 1) * 0.12;
    });
  });

  const over = (i: number) => (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    hover.current = i;
    document.body.style.cursor = "pointer";
  };
  const leave = () => { hover.current = -1; document.body.style.cursor = ""; };
  const click = (i: number) => (e: ThreeEvent<MouseEvent>) => {
    // A real control sitting above the panel wins.
    if ((e.nativeEvent.target as Element).closest?.("a,button,dialog,[data-scrollbar]")) return;
    e.stopPropagation();
    if (Math.abs(i - live.p) > 0.5) return scrollToY(projectScroll(i));
    pressCursor();
    openProject(i);
  };

  return (
    <group ref={group} visible={false}>
      {projects.map((p, i) => (
        <mesh
          key={p.slug}
          ref={(m) => { meshes.current[i] = m; }}
          material={materials[i]}
          onPointerOver={over(i)}
          onPointerOut={leave}
          onClick={click(i)}
        >
          <planeGeometry args={[1, 1, 32, 1]} />
        </mesh>
      ))}
    </group>
  );
}
