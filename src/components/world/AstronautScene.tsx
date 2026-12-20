"use client";

import React, { Component, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, useGLTF, useTexture } from "@react-three/drei";
import * as THREE from "three";
import { clone as cloneSkinned } from "three/examples/jsm/utils/SkeletonUtils.js";

interface AstronautSceneProps {
  progressRef: React.MutableRefObject<number>;
  holdingRef: React.MutableRefObject<boolean>;
  dragThrustRef: React.MutableRefObject<{ x: number; y: number }>;
  inView: boolean;
  onReady: () => void;
}

class SceneErrorBoundary extends Component<
  { label: string; fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { label: string; fallback: React.ReactNode; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error(`[AstronautScene:${this.props.label}] render error:`, error, info.componentStack);
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

/* -------------------------------------------------------------------------- */
/*  Shared Photographic Monochrome Cutout Shader (matRef-driven uniforms!)    */
/* -------------------------------------------------------------------------- */

const CUTOUT_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const CUTOUT_FRAG = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uTime;
  uniform float uProgress;
  uniform float uOpacity;
  uniform vec2 uPointer;
  varying vec2 vUv;

  void main() {
    vec4 tex = texture2D(uMap, vUv);
    if (tex.a < 0.05) discard;

    vec2 px = vec2(0.0042, 0.0032);
    float aL = texture2D(uMap, vUv + vec2(-px.x, 0.0)).a;
    float aR = texture2D(uMap, vUv + vec2( px.x, 0.0)).a;
    float aU = texture2D(uMap, vUv + vec2(0.0,  px.y)).a;
    float aD = texture2D(uMap, vUv + vec2(0.0, -px.y)).a;
    float edge = clamp(1.0 - (aL + aR + aU + aD) * 0.25, 0.0, 1.0);

    float sweepPos = fract(uTime * 0.18 + uProgress * 2.4);
    float sweep = smoothstep(0.16, 0.0, abs(vUv.y - sweepPos)) * 0.12;

    vec3 silver = vec3(0.91, 0.925, 0.96);
    float sideBias = smoothstep(0.18, 0.85, abs(vUv.x - 0.5 + uPointer.x * 0.12));
    vec3 col = tex.rgb + silver * (edge * (0.42 + sideBias * 0.3)) + vec3(0.96, 0.97, 1.0) * sweep * tex.a;

    float alpha = smoothstep(0.08, 0.45, tex.a) * uOpacity;
    gl_FragColor = vec4(col, alpha);
  }
`;

/* -------------------------------------------------------------------------- */
/*  Act I: Photorealistic 3D Textured NASA Earth (Muted Film Realism)         */
/* -------------------------------------------------------------------------- */

function TexturedNASAEarth({
  progressRef,
  clockRef,
  isMobile,
}: {
  progressRef: React.MutableRefObject<number>;
  clockRef: React.MutableRefObject<number>;
  isMobile: boolean;
}) {
  const [dayMap, cloudsMap, specMap] = useTexture([
    "/textures/earth-day.jpg?v=3",
    "/textures/earth-clouds.png?v=3",
    "/textures/earth-specular.jpg?v=3",
  ]);
  const groupRef = useRef<THREE.Group>(null);
  const surfaceRef = useRef<THREE.Mesh>(null);
  const cloudsRef = useRef<THREE.Mesh>(null);

  useEffect(() => {
    if (dayMap) {
      dayMap.colorSpace = THREE.SRGBColorSpace;
      dayMap.anisotropy = isMobile ? 1 : 4;
    }
    if (cloudsMap) {
      cloudsMap.colorSpace = THREE.SRGBColorSpace;
    }
  }, [dayMap, cloudsMap, isMobile]);

  useFrame(() => {
    const p = progressRef.current;
    const t = clockRef.current;
    if (!groupRef.current) return;

    // Visible from Orbital Insertion (26%) through Early Orbit (56%)
    groupRef.current.visible = p > 0.24 && p < 0.62;
    if (!groupRef.current.visible) return;

    const riseT = THREE.MathUtils.clamp((p - 0.26) / 0.18, 0, 1);
    const ease = riseT * riseT * (3 - 2 * riseT);
    // Rises prominently into the lower half, curves & recedes below as rocket hits Kármán Line
    groupRef.current.position.y = THREE.MathUtils.lerp(-10.4, -14.8, ease);
    groupRef.current.position.z = THREE.MathUtils.lerp(-6.5, -18.0, ease);
    groupRef.current.scale.setScalar(THREE.MathUtils.lerp(1.05, 0.72, ease));

    // Oriented so India / South Asia sits cleanly along sunlit-to-twilight horizon
    if (surfaceRef.current) {
      surfaceRef.current.rotation.y = 2.85 + t * 0.018 + p * 0.3;
    }
    if (cloudsRef.current) {
      cloudsRef.current.rotation.y = 2.9 + t * 0.028 + p * 0.35;
    }
  });

  return (
    <group ref={groupRef} position={[0, -10.4, -6.5]} visible={false}>
      <mesh ref={surfaceRef}>
        <sphereGeometry args={[7.8, 72, 72]} />
        <meshPhongMaterial
          map={dayMap}
          specularMap={specMap}
          specular={new THREE.Color("#5a6475")}
          shininess={14}
          color={new THREE.Color("#9aa3b2")}
        />
      </mesh>
      {/* Independent swirling cloud shell */}
      <mesh ref={cloudsRef} scale={1.012}>
        <sphereGeometry args={[7.8, 64, 64]} />
        <meshStandardMaterial
          map={cloudsMap}
          transparent
          opacity={0.78}
          depthWrite={false}
          roughness={0.95}
          color="#e8ecf5"
        />
      </mesh>
      {/* Thin cool silver-ice Fresnel atmospheric limb halo */}
      <mesh scale={1.032}>
        <sphereGeometry args={[7.8, 48, 48]} />
        <meshBasicMaterial
          color="#dfe6f2"
          transparent
          opacity={0.18}
          side={THREE.BackSide}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/*  Prologue & Act I: Launchpad Bay, Retracting Gantries & 3-Stage Rocket     */
/* -------------------------------------------------------------------------- */

function LaunchpadStructure({
  progressRef,
  clockRef,
}: {
  progressRef: React.MutableRefObject<number>;
  clockRef: React.MutableRefObject<number>;
}) {
  const { size: viewportSize } = useThree();
  const groupRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const smokeRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const isMobile = viewportSize.width < 640;
  const isSplit = viewportSize.width >= 640 && viewportSize.width < 1024;
  const padOffsetX = isMobile ? 0.0 : isSplit ? 0.96 : 1.05;
  const padBaseY = isMobile ? -0.02 : isSplit ? -0.14 : 0.0;
  const towerH = isMobile ? 2.45 : isSplit ? 2.95 : 3.6;
  const towerY = -1.8 + towerH / 2;

  // Soft Gaussian radial smoke texture so launch clouds billow organically (no hard overlapping circles)
  const smokeTex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext("2d");
    if (ctx) {
      const grad = ctx.createRadialGradient(64, 64, 6, 64, 64, 62);
      grad.addColorStop(0, "rgba(248,244,234,0.92)");
      grad.addColorStop(0.4, "rgba(222,226,236,0.52)");
      grad.addColorStop(0.75, "rgba(195,202,216,0.16)");
      grad.addColorStop(1, "rgba(195,202,216,0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 128, 128);
    }
    const tx = new THREE.CanvasTexture(c);
    tx.needsUpdate = true;
    return tx;
  }, []);

  useEffect(() => () => smokeTex.dispose(), [smokeTex]);

  const puffs = useMemo(
    () =>
      Array.from({ length: 24 }, (_, i) => ({
        x: ((i % 8) - 3.5) * 0.65,
        y: (Math.floor(i / 8) - 0.5) * 0.25,
        dir: i % 2 === 0 ? 1 : -1,
        speed: 0.4 + (i % 5) * 0.14,
        scale: 0.42 + (i % 4) * 0.18,
      })),
    []
  );

  useFrame(() => {
    const p = progressRef.current;
    const t = clockRef.current;
    if (!groupRef.current) return;
    groupRef.current.visible = p < 0.34;
    if (!groupRef.current.visible) return;

    // Launchpad drops away as rocket climbs (17% -> 33%), keeping billowing clouds framed clearly through 22%
    const dropT = THREE.MathUtils.clamp((p - 0.17) / 0.16, 0, 1);
    groupRef.current.position.y = padBaseY - THREE.MathUtils.lerp(0, 5.2, dropT * dropT);

    // Gantry umbilical arms retract right before ignition (12% -> 18%)
    const armT = THREE.MathUtils.clamp((p - 0.12) / 0.06, 0, 1);
    if (leftArmRef.current) leftArmRef.current.rotation.z = armT * 0.95;
    if (rightArmRef.current) rightArmRef.current.rotation.z = -armT * 0.95;

    // Cryogenic vent vapor (0-14%) -> billowing launch smoke column (14-31%)
    if (smokeRef.current) {
      const smokeBurst = THREE.MathUtils.clamp((p - 0.13) / 0.08, 0, 1);
      puffs.forEach((pf, idx) => {
        const spread = 0.85 + smokeBurst * 1.95;
        const drift = Math.sin(t * pf.speed + idx) * 0.22;
        const rise = (idx % 3 === 0 ? 1.35 : 0.72) * smokeBurst;
        dummy.position.set(
          padOffsetX + pf.x * spread * 0.82 + pf.dir * smokeBurst * 0.55 + drift,
          -1.68 + pf.y * 1.3 + rise,
          -0.18 + Math.cos(idx) * 0.15
        );
        dummy.scale.setScalar(pf.scale * (0.95 + smokeBurst * 2.1));
        dummy.updateMatrix();
        smokeRef.current!.setMatrixAt(idx, dummy.matrix);
      });
      smokeRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group ref={groupRef}>
      {/* Concrete Flame Trench Platform */}
      <mesh position={[padOffsetX, -2.02, -0.35]}>
        <boxGeometry args={[9.5, 0.34, 2.2]} />
        <meshStandardMaterial color="#12141a" roughness={0.9} metalness={0.18} />
      </mesh>
      <mesh position={[padOffsetX, -1.82, -0.25]}>
        <boxGeometry args={[2.2, 0.08, 1.4]} />
        <meshStandardMaterial color="#1e212a" roughness={0.7} metalness={0.45} />
      </mesh>

      {/* Left Steel Gantry Tower + Retracting Umbilical Arm */}
      <group position={[padOffsetX - (isMobile ? 0.85 : 1.18), towerY, -0.3]}>
        <mesh>
          <boxGeometry args={[0.14, towerH, 0.14]} />
          <meshStandardMaterial color="#232732" roughness={0.55} metalness={0.7} />
        </mesh>
        <mesh position={[0, towerH / 2 + 0.08, 0]}>
          <sphereGeometry args={[0.045, 10, 10]} />
          <meshBasicMaterial color="#ff5a36" />
        </mesh>
        <group ref={leftArmRef} position={[0, towerH * 0.18, 0]}>
          <mesh position={[isMobile ? 0.3 : 0.42, 0, 0]}>
            <boxGeometry args={[isMobile ? 0.6 : 0.84, 0.07, 0.07]} />
            <meshStandardMaterial color="#3c4252" roughness={0.45} metalness={0.75} />
          </mesh>
        </group>
      </group>

      {/* Right Steel Gantry Tower + Retracting Umbilical Arm */}
      <group position={[padOffsetX + (isMobile ? 0.85 : 1.18), towerY, -0.3]}>
        <mesh>
          <boxGeometry args={[0.14, towerH, 0.14]} />
          <meshStandardMaterial color="#232732" roughness={0.55} metalness={0.7} />
        </mesh>
        <mesh position={[0, towerH / 2 + 0.08, 0]}>
          <sphereGeometry args={[0.045, 10, 10]} />
          <meshBasicMaterial color="#ffd580" />
        </mesh>
        <group ref={rightArmRef} position={[0, towerH * 0.12, 0]}>
          <mesh position={[isMobile ? -0.3 : -0.42, 0, 0]}>
            <boxGeometry args={[isMobile ? 0.6 : 0.84, 0.07, 0.07]} />
            <meshStandardMaterial color="#3c4252" roughness={0.45} metalness={0.75} />
          </mesh>
        </group>
      </group>

      {/* Soft Gaussian Launchpad Vapor & Smoke Clouds */}
      <instancedMesh ref={smokeRef} args={[undefined, undefined, 24]} renderOrder={1}>
        <planeGeometry args={[2.2, 1.85]} />
        <meshBasicMaterial
          map={smokeTex}
          transparent
          opacity={0.76}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </instancedMesh>
    </group>
  );
}

const PLUME_VERT = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vViewDir;
  void main() {
    vUv = uv;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vNormalView = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const PLUME_FRAG = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vViewDir;
  uniform float uIntensity;
  void main() {
    // vUv.y = 1.0 at nozzle apex, 0.0 at open trailing end
    float axial = pow(clamp(vUv.y, 0.0, 1.0), 2.15);
    float edgeSoft = pow(abs(dot(normalize(vNormalView), normalize(vViewDir))), 1.35);
    // Smoothly kill tail alpha right before the open rim so zero flat disc ever shows
    float tipFade = smoothstep(0.0, 0.28, vUv.y);
    float alpha = axial * edgeSoft * tipFade * 0.92 * uIntensity;
    vec3 core = vec3(1.0, 0.96, 0.88);
    vec3 outer = vec3(0.86, 0.9, 0.98);
    vec3 col = mix(outer, core, smoothstep(0.18, 0.92, vUv.y));
    gl_FragColor = vec4(col * alpha, alpha);
  }
`;

const ROCKET_PLUME_FRAG = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vViewDir;
  uniform float uIntensity;
  void main() {
    // Inverted cone (rotation X = PI): wide open base sits at nozzle top (vUv.y = 0.0), apex tapers to tail tip (vUv.y = 1.0)
    float dist = 1.0 - clamp(vUv.y, 0.0, 1.0);
    float axial = pow(dist, 1.85);
    float topFeather = smoothstep(0.0, 0.22, 1.0 - dist);
    float edgeSoft = pow(abs(dot(normalize(vNormalView), normalize(vViewDir))), 1.75);
    float alpha = axial * topFeather * edgeSoft * uIntensity;
    vec3 whiteCore = vec3(1.0, 0.98, 0.92);
    vec3 warmGold = vec3(1.0, 0.78, 0.44);
    vec3 col = mix(warmGold, whiteCore, smoothstep(0.35, 0.95, dist));
    gl_FragColor = vec4(col * alpha, clamp(alpha, 0.0, 1.0));
  }
`;

function AssemblingRocket({
  progressRef,
  clockRef,
  isMobile,
}: {
  progressRef: React.MutableRefObject<number>;
  clockRef: React.MutableRefObject<number>;
  isMobile: boolean;
}) {
  const [s1, s2, s3] = useTexture([
    "/assets/rocket-stage-1.png?v=3",
    "/assets/rocket-stage-2.png?v=3",
    "/assets/rocket-stage-3.png?v=3",
  ]);
  const { pointer, size: viewportSize } = useThree();
  const groupRef = useRef<THREE.Group>(null);
  const stage2Ref = useRef<THREE.Mesh>(null);
  const stage3Ref = useRef<THREE.Mesh>(null);
  const mat1 = useRef<THREE.ShaderMaterial>(null);
  const mat2 = useRef<THREE.ShaderMaterial>(null);
  const mat3 = useRef<THREE.ShaderMaterial>(null);
  const plumeRef = useRef<THREE.Group>(null);
  const sparkRef = useRef<THREE.Mesh>(null);

  const rocketPlumeMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: PLUME_VERT,
        fragmentShader: ROCKET_PLUME_FRAG,
        uniforms: { uIntensity: { value: 1.45 } },
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    []
  );
  const rocketCoreMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: PLUME_VERT,
        fragmentShader: ROCKET_PLUME_FRAG,
        uniforms: { uIntensity: { value: 2.1 } },
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    []
  );
  useEffect(() => () => {
    rocketPlumeMat.dispose();
    rocketCoreMat.dispose();
  }, [rocketPlumeMat, rocketCoreMat]);

  useEffect(() => {
    [s1, s2, s3].forEach((tx) => {
      if (!tx) return;
      tx.colorSpace = THREE.SRGBColorSpace;
      tx.anisotropy = isMobile ? 1 : 4;
    });
  }, [s1, s2, s3, isMobile]);

  const u1 = useMemo(() => ({ uMap: { value: s1 }, uTime: { value: 0 }, uProgress: { value: 0 }, uOpacity: { value: 1 }, uPointer: { value: new THREE.Vector2() } }), [s1]);
  const u2 = useMemo(() => ({ uMap: { value: s2 }, uTime: { value: 0 }, uProgress: { value: 0 }, uOpacity: { value: 1 }, uPointer: { value: new THREE.Vector2() } }), [s2]);
  const u3 = useMemo(() => ({ uMap: { value: s3 }, uTime: { value: 0 }, uProgress: { value: 0 }, uOpacity: { value: 1 }, uPointer: { value: new THREE.Vector2() } }), [s3]);

  useFrame((_, rawDelta) => {
    const dt = Math.min(0.05, rawDelta);
    const p = progressRef.current;
    const t = clockRef.current;

    // Fade rocket cleanly before Act I.5 Space Shuttle charge begins (31% -> 35.5%)
    const fadeOut = 1 - THREE.MathUtils.clamp((p - 0.31) / 0.045, 0, 1);

    [mat1, mat2, mat3].forEach((m) => {
      if (!m.current?.uniforms) return;
      const u = m.current.uniforms;
      if (u.uTime) u.uTime.value = t;
      if (u.uProgress) u.uProgress.value = p;
      if (u.uOpacity) u.uOpacity.value = fadeOut;
      if (u.uPointer) (u.uPointer.value as THREE.Vector2).set(pointer.x, pointer.y);
    });

    if (!groupRef.current) return;
    groupRef.current.visible = p < 0.36;

    const isMobile = viewportSize.width < 640;
    const isSplit = viewportSize.width >= 640 && viewportSize.width < 1024;
    const lock2 = THREE.MathUtils.clamp((p - 0.015) / 0.055, 0, 1);
    const lock3 = THREE.MathUtils.clamp((p - 0.065) / 0.055, 0, 1);
    const gap2 = isMobile ? 0.14 : isSplit ? 0.2 : 0.24;
    const gap3 = isMobile ? 0.28 : isSplit ? 0.4 : 0.48;
    if (stage2Ref.current) {
      stage2Ref.current.position.y = (1 - lock2 * lock2 * (3 - 2 * lock2)) * gap2;
    }
    if (stage3Ref.current) {
      stage3Ref.current.position.y = (1 - lock3 * lock3 * (3 - 2 * lock3)) * gap3;
    }

    // Welding flash spark ring right at seam lock moments (~0.07 & ~0.12)
    if (sparkRef.current) {
      const f1 = Math.max(0, 1 - Math.abs(p - 0.07) * 45);
      const f2 = Math.max(0, 1 - Math.abs(p - 0.12) * 45);
      const flash = Math.max(f1, f2);
      sparkRef.current.visible = flash > 0.05;
      sparkRef.current.position.y = f1 >= f2 ? 0.12 : 0.6;
      (sparkRef.current.material as THREE.MeshBasicMaterial).opacity = flash * 0.9;
    }

    // Act I: Ignition (14%) -> Liftoff & pitch into orbital trajectory (14% -> 42%)
    const launchT = THREE.MathUtils.clamp((p - 0.14) / 0.28, 0, 1);
    const ease = launchT * launchT;
    const shake = launchT > 0.02 && launchT < 0.72 ? Math.sin(t * 50) * 0.012 : 0;

    const baseRocketX = isMobile ? 0.0 : isSplit ? 0.96 : 1.05;
    const baseRocketY = isMobile ? -0.94 : isSplit ? -0.82 : -0.48;
    groupRef.current.position.y = THREE.MathUtils.lerp(baseRocketY, 4.9, ease) + shake;
    groupRef.current.position.x = THREE.MathUtils.lerp(
      groupRef.current.position.x,
      baseRocketX + pointer.x * 0.08 + shake * 0.6,
      dt * 4
    );
    groupRef.current.rotation.z = THREE.MathUtils.lerp(
      groupRef.current.rotation.z,
      -launchT * 0.16 - pointer.x * 0.025,
      dt * 3
    );

    // Thruster plume (13.5% -> 35.5%), anchored flush to nozzle exit plane at all scale values
    const thrust = THREE.MathUtils.clamp((p - 0.135) / 0.05, 0, 1) * fadeOut;
    if (plumeRef.current) {
      plumeRef.current.visible = thrust > 0.02;
      const flicker = 0.92 + 0.16 * Math.sin(t * 54);
      plumeRef.current.scale.set(0.92 + thrust * 0.32, (0.45 + thrust * 1.45) * flicker, 1);
    }
  });

  const isNarrowPhone = viewportSize.width < 640;
  const isNarrow = viewportSize.width < 1024;
  const height = isNarrowPhone ? 1.92 : isNarrow ? 2.48 : 2.95;
  const width = height * 0.75;
  // Pixel-exact nozzle exit fraction measured from rocket-stage-1.png (botFrac = 0.941)
  const nozzleY = (0.5 - 0.941) * height + 0.04;
  const baseInitX = isNarrowPhone ? 0.0 : isNarrow ? 0.96 : 1.05;
  const baseInitY = isNarrowPhone ? -0.94 : isNarrow ? -0.82 : -0.48;

  return (
    <group ref={groupRef} position={[baseInitX, baseInitY, 0.2]}>
      <mesh renderOrder={2}>
        <planeGeometry args={[width, height]} />
        <shaderMaterial ref={mat1} vertexShader={CUTOUT_VERT} fragmentShader={CUTOUT_FRAG} uniforms={u1} transparent depthTest depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
      <mesh ref={stage2Ref} renderOrder={2}>
        <planeGeometry args={[width, height]} />
        <shaderMaterial ref={mat2} vertexShader={CUTOUT_VERT} fragmentShader={CUTOUT_FRAG} uniforms={u2} transparent depthTest depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
      <mesh ref={stage3Ref} renderOrder={2}>
        <planeGeometry args={[width, height]} />
        <shaderMaterial ref={mat3} vertexShader={CUTOUT_VERT} fragmentShader={CUTOUT_FRAG} uniforms={u3} transparent depthTest depthWrite={false} side={THREE.DoubleSide} />
      </mesh>

      {/* Crisp seam-lock welding spark flash */}
      <mesh ref={sparkRef} position={[0, 0.12, 0.05]} visible={false}>
        <planeGeometry args={[1.25, 0.07]} />
        <meshBasicMaterial color="#FFF4E0" transparent opacity={0} blending={THREE.AdditiveBlending} depthWrite={false} />
      </mesh>

      {/* Soft volumetric warm-gold & white-hot thruster plume anchored flush to nozzle bells */}
      <group ref={plumeRef} position={[0, nozzleY, -0.04]} visible={false}>
        <mesh position={[0, 0, 0.02]} renderOrder={1}>
          <sphereGeometry args={[0.14, 14, 14]} />
          <meshBasicMaterial
            color="#FFF4E0"
            transparent
            opacity={0.48}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
        <mesh position={[0, -0.95, 0]} rotation={[Math.PI, 0, 0]} material={rocketPlumeMat} renderOrder={1}>
          <coneGeometry args={[0.3, 1.9, 24, 1, true]} />
        </mesh>
        <mesh position={[0, -0.58, 0.01]} rotation={[Math.PI, 0, 0]} material={rocketCoreMat} renderOrder={1}>
          <coneGeometry args={[0.16, 1.16, 18, 1, true]} />
        </mesh>
      </group>
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/*  Act II: Planets, Moving Satellites & Omni-Directional Astronaut           */
/* -------------------------------------------------------------------------- */

function SpacePlanets({
  progressRef,
  clockRef,
}: {
  progressRef: React.MutableRefObject<number>;
  clockRef: React.MutableRefObject<number>;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const ringedRef = useRef<THREE.Group>(null);
  const moonRef = useRef<THREE.Mesh>(null);

  useFrame(() => {
    const p = progressRef.current;
    const t = clockRef.current;
    if (!groupRef.current) return;
    groupRef.current.visible = p > 0.36 && p < 0.96;
    if (ringedRef.current) ringedRef.current.rotation.y = t * 0.05;
    if (moonRef.current) moonRef.current.rotation.y = -t * 0.035;
  });

  return (
    <group ref={groupRef} visible={false}>
      <group ref={ringedRef} position={[-5.2, 2.0, -14.0]} rotation={[0.38, 0.2, -0.26]}>
        <mesh>
          <sphereGeometry args={[1.6, 48, 48]} />
          <meshStandardMaterial color="#181a20" roughness={0.62} metalness={0.28} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[2.05, 2.8, 72]} />
          <meshStandardMaterial color="#d9dde8" roughness={0.4} metalness={0.5} transparent opacity={0.38} side={THREE.DoubleSide} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[2.9, 3.08, 72]} />
          <meshBasicMaterial color="#FFFFFF" transparent opacity={0.22} side={THREE.DoubleSide} />
        </mesh>
      </group>
      <mesh ref={moonRef} position={[5.6, -1.7, -11.4]}>
        <sphereGeometry args={[1.22, 40, 40]} />
        <meshStandardMaterial color="#424652" roughness={0.9} metalness={0.08} />
      </mesh>
    </group>
  );
}

const SATELLITES = [
  { rx: 5.2, ry: 2.1, zBase: -8.2, speed: 0.24, phase: 0.4, tilt: 0.3, scale: 0.52 },
  { rx: 4.6, ry: 1.8, zBase: -13.2, speed: -0.19, phase: 2.2, tilt: -0.24, scale: 0.46 },
  { rx: 3.8, ry: 1.6, zBase: -6.2, speed: 0.28, phase: 4.1, tilt: 0.18, scale: 0.34 },
];

function OrbitalSatellites({
  progressRef,
  clockRef,
}: {
  progressRef: React.MutableRefObject<number>;
  clockRef: React.MutableRefObject<number>;
}) {
  const refs = useRef<Array<THREE.Group | null>>([]);
  const beaconRefs = useRef<Array<THREE.Mesh | null>>([]);

  useFrame(() => {
    const p = progressRef.current;
    const t = clockRef.current;
    const visible = p > 0.38 && p < 0.94;
    SATELLITES.forEach((sat, idx) => {
      const grp = refs.current[idx];
      if (!grp) return;
      grp.visible = visible;
      if (!visible) return;
      const angle = t * sat.speed + sat.phase;
      grp.position.set(
        Math.cos(angle) * sat.rx,
        Math.sin(angle) * sat.ry,
        sat.zBase + Math.sin(angle * 0.7) * 1.4
      );
      grp.rotation.set(0.2 + Math.sin(angle) * 0.15, -angle * 0.6, sat.tilt);
      const beacon = beaconRefs.current[idx];
      if (beacon) {
        (beacon.material as THREE.MeshBasicMaterial).opacity =
          0.25 + 0.75 * (Math.sin(t * 4.5 + idx * 1.9) * 0.5 + 0.5);
      }
    });
  });

  return (
    <group>
      {SATELLITES.map((sat, idx) => (
        <group key={idx} ref={(el) => { refs.current[idx] = el; }} scale={sat.scale} visible={false}>
          <mesh>
            <boxGeometry args={[0.46, 0.42, 0.58]} />
            <meshStandardMaterial color="#c9ceda" roughness={0.28} metalness={0.85} />
          </mesh>
          <mesh position={[0, 0.34, 0.08]} rotation={[0.5, 0, 0]}>
            <cylinderGeometry args={[0.24, 0.04, 0.14, 20]} />
            <meshStandardMaterial color="#e8ecf5" roughness={0.35} metalness={0.65} />
          </mesh>
          <mesh position={[-1.02, 0, 0]}>
            <boxGeometry args={[1.38, 0.46, 0.03]} />
            <meshStandardMaterial color="#191d26" roughness={0.22} metalness={0.9} />
          </mesh>
          <mesh position={[1.02, 0, 0]}>
            <boxGeometry args={[1.38, 0.46, 0.03]} />
            <meshStandardMaterial color="#191d26" roughness={0.22} metalness={0.9} />
          </mesh>
          <mesh ref={(el) => { beaconRefs.current[idx] = el; }} position={[0, 0.42, 0.12]}>
            <sphereGeometry args={[0.045, 10, 10]} />
            <meshBasicMaterial color={idx % 2 === 0 ? "#FFFFFF" : "#FFF4E0"} transparent opacity={0.9} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

const SHUTTLE_URL = "/models/space-shuttle/scene.glb?v=2";
// Deferred inside Rig after initial mount/idle so the shuttle GLB never blocks Rocket, Earth, or Astronaut paint.

function SpaceShuttleFlyby({
  progressRef,
  clockRef,
  holdingRef,
}: {
  progressRef: React.MutableRefObject<number>;
  clockRef: React.MutableRefObject<number>;
  holdingRef: React.MutableRefObject<boolean>;
}) {
  const { scene } = useGLTF(SHUTTLE_URL);
  const { gl, scene: threeScene, camera, pointer, size: viewportSize } = useThree();
  const groupRef = useRef<THREE.Group>(null);
  const plumeGroupRef = useRef<THREE.Group>(null);
  const plumeRefs = useRef<(THREE.Mesh | null)[]>([]);
  const vaporRef = useRef<THREE.InstancedMesh>(null);
  const flybyTRef = useRef(0);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const { cleanedScene, normScale } = useMemo(() => {
    // Must use SkeletonUtils.clone — all 87 orbiter meshes are SkinnedMeshes bound to skeleton bones!
    const clone = cloneSkinned(scene);
    clone.traverse((obj) => {
      const name = (obj.name || "").toLowerCase();
      // Hide duplicate mirrored root, game collision boxes, wheels, landing gear struts, dangling open gear doors, interior seats & siren dummies
      if (
        name === "sshuttle.001" ||
        /\.col$|^wheel|^wheelmesh|^gear_f|^gear_rl|^gear_rm|^gear_door|^siren|^dashglow|^interiorlight|^steeringwheel|^seat_/.test(name)
      ) {
        obj.visible = false;
      }
      if (obj instanceof THREE.Mesh) {
        obj.castShadow = false;
        obj.receiveShadow = false;
        obj.frustumCulled = false;
      }
    });

    // Bulletproof Box3 auto-center & auto-normalize using only visible meshes (~6.2 world units hero length)
    clone.updateMatrixWorld(true);
    const box = new THREE.Box3();
    clone.traverse((obj) => {
      if (!(obj instanceof THREE.Mesh)) return;
      let cur: THREE.Object3D | null = obj;
      while (cur) {
        if (!cur.visible) return;
        cur = cur.parent;
      }
      box.expandByObject(obj);
    });
    if (box.isEmpty()) {
      box.setFromObject(clone);
    }
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const maxDim = Math.max(size.x, size.y, size.z) || 34;
    const scale = 6.2 / maxDim;
    clone.position.set(-center.x, -center.y, -center.z);
    clone.updateMatrixWorld(true);

    // Freeze static skeleton bone updates once (scene.glb has 0 animations & 87 SkinnedMeshes)
    // so mobile CPUs never recompute 87 bone matrices every frame.
    const frozenSkeletons = new Set<THREE.Skeleton>();
    clone.traverse((obj) => {
      if (obj instanceof THREE.SkinnedMesh && obj.skeleton && !frozenSkeletons.has(obj.skeleton)) {
        frozenSkeletons.add(obj.skeleton);
        obj.skeleton.update();
        obj.skeleton.bones.forEach((b) => {
          b.matrixAutoUpdate = false;
        });
        obj.skeleton.update = () => {};
      }
      if (obj instanceof THREE.Bone) {
        obj.matrixAutoUpdate = false;
      }
    });

    return { cleanedScene: clone, normScale: scale };
  }, [scene]);

  // Pre-warm shuttle shaders once after idle clone so first flyby frame doesn't stall
  useEffect(() => {
    try {
      gl.compile(threeScene, camera);
    } catch {
      // Ignore compile hint errors on limited GPUs
    }
  }, [gl, threeScene, camera, cleanedScene]);

  // Exact SSME nozzle cluster positions (normalized 6.2-unit space, facing +Z aft)
  const ssmeNozzles = useMemo(
    () =>
      [
        [0.0, -0.18, 2.74],
        [-0.26, -0.58, 2.74],
        [0.26, -0.58, 2.74],
      ] as const,
    []
  );

  const plumeMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: PLUME_VERT,
        fragmentShader: PLUME_FRAG,
        uniforms: { uIntensity: { value: 1.0 } },
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    []
  );

  useEffect(() => () => plumeMat.dispose(), [plumeMat]);

  const vaporSpecs = useMemo(
    () =>
      Array.from({ length: 24 }, (_, i) => ({
        side: i % 2 === 0 ? -1 : 1,
        offset: (i * 0.13) % 1,
        scale: 0.014 + (i % 4) * 0.005,
      })),
    []
  );

  useFrame((_, rawDelta) => {
    const dt = Math.min(0.05, rawDelta);
    const p = progressRef.current;
    const clock = clockRef.current;

    if (!groupRef.current) return;
    // Active strictly around Act I.5 window (34% -> 58%) for zero GPU cost elsewhere
    const active = p >= 0.34 && p <= 0.58;
    groupRef.current.visible = active;
    if (!active) {
      flybyTRef.current = p < 0.34 ? 0 : 1;
      return;
    }

    const rawT = THREE.MathUtils.clamp((p - 0.35) / 0.21, 0, 1);
    const timeMult = holdingRef.current ? 0.15 : 1;
    // Smooth flyby progress (respects Hold-to-Slow-Time 0.15x; settles quickly on jump-scrolls)
    const jumpGap = Math.abs(rawT - flybyTRef.current);
    const followRate = holdingRef.current ? 1.8 : jumpGap > 0.2 ? 14 : 8.5;
    flybyTRef.current = THREE.MathUtils.lerp(
      flybyTRef.current,
      rawT,
      Math.min(1, dt * followRate * timeMult + (jumpGap > 0.2 && !holdingRef.current ? 0.4 : 0))
    );
    const t = flybyTRef.current;

    const camZ =
      p < 0.42
        ? THREE.MathUtils.lerp(5.2, 4.1, p / 0.42)
        : THREE.MathUtils.lerp(4.1, -16.0, (p - 0.42) / 0.58);
    const camY = pointer.y * 0.22 + Math.sin(clock * 0.42) * 0.05;

    const isMobile = viewportSize.width < 640;
    const mobileScale = isMobile ? 0.68 : 1.0;
    const mobileZPull = isMobile ? -2.4 : 0;

    // YXZ order lets yaw (y) apply in world space before local pitch (x) and wing roll (z)
    groupRef.current.rotation.order = "YXZ";

    let x = 0;
    let y = 0;
    let z = 0;
    let rotX = 0;
    let rotY = 0;
    let rotZ = 0;
    let scaleMult = 1;
    let showPlumes = false;

    if (t < 0.4) {
      // Phase A1: Front-view incoming charge — tiny in deep space -> gleaming full-screen wingspan
      const u = t / 0.4;
      const dist = 38 * Math.pow(4.5 / 38, u);
      x = Math.sin(u * Math.PI) * -0.08 + pointer.x * 0.14;
      y = camY + THREE.MathUtils.lerp(-0.15, 0.35, u * u) + pointer.y * 0.1;
      z = camZ - dist + mobileZPull * 0.4;
      rotY = Math.PI + Math.sin(u * Math.PI) * 0.04;
      rotX = THREE.MathUtils.lerp(-0.08, 0.08, u);
      rotZ = THREE.MathUtils.lerp(0.08, -0.05, u);
      scaleMult = THREE.MathUtils.lerp(0.75, 1.0, u);
      showPlumes = false;
    } else if (t < 0.56) {
      // Phase A2: Roaring directly over the user's head (nose clears top edge, thermal belly fills screen)
      const u = (t - 0.4) / 0.16;
      const ease = u * u * (3 - 2 * u);
      x = THREE.MathUtils.lerp(0.0, -0.18, ease) + pointer.x * 0.18;
      y = camY + THREE.MathUtils.lerp(0.35, 2.55, Math.pow(u, 0.78)) + pointer.y * 0.1;
      z = camZ + THREE.MathUtils.lerp(-4.5, 6.5, u);
      rotY = Math.PI - ease * 0.04;
      rotX = THREE.MathUtils.lerp(0.08, 0.24, ease);
      rotZ = THREE.MathUtils.lerp(-0.05, 0.06, ease);
      scaleMult = 1.0;
      showPlumes = false;
    } else if (t < 0.59) {
      // Brief off-screen turnaround behind the camera lens before banked departure
      x = -0.95;
      y = camY + 2.15;
      z = camZ + 5.2;
      rotY = -0.22;
      rotX = 0.06;
      rotZ = -0.18;
      scaleMult = 1.0;
      showPlumes = true;
    } else {
      // Phase B: Seamless banked departure down -Z revealing 3 glowing SSMEs, tail fin & upper hull
      const u = (t - 0.59) / 0.41;
      showPlumes = true;
      if (u < 0.65) {
        const u1 = u / 0.65;
        const ease = u1 * u1 * (3 - 2 * u1);
        x = THREE.MathUtils.lerp(-0.95, 0.85, ease) + pointer.x * 0.24;
        y = camY + THREE.MathUtils.lerp(2.15, 0.35, ease) + pointer.y * 0.14 + Math.sin(clock * 0.85) * 0.04;
        z = camZ + THREE.MathUtils.lerp(5.0, -10.5, Math.pow(u1, 0.72)) + mobileZPull;
        rotY = THREE.MathUtils.lerp(-0.22, -0.42, ease);
        // Positive roll tilts sunlit white upper fuselage & tail fin toward center camera
        rotZ = THREE.MathUtils.lerp(-0.18, 0.5, ease);
        rotX = THREE.MathUtils.lerp(0.06, -0.22, ease);
      } else {
        const u2 = (u - 0.65) / 0.35;
        const surge = u2 * u2 * u2;
        x = THREE.MathUtils.lerp(0.85, 2.65, surge) + pointer.x * 0.24;
        y = camY + THREE.MathUtils.lerp(0.35, 1.25, surge) + pointer.y * 0.14;
        z = camZ + THREE.MathUtils.lerp(-10.5, -30.0, surge) + mobileZPull;
        rotY = THREE.MathUtils.lerp(-0.42, -0.25, u2);
        rotZ = THREE.MathUtils.lerp(0.5, 0.24, u2);
        rotX = THREE.MathUtils.lerp(-0.22, -0.06, u2);
      }
    }

    groupRef.current.position.set(x, y, z);
    groupRef.current.rotation.set(rotX, rotY, rotZ);
    groupRef.current.scale.setScalar(scaleMult * mobileScale);

    if (plumeGroupRef.current) {
      plumeGroupRef.current.visible = showPlumes;
    }
    if (vaporRef.current) {
      vaporRef.current.visible = showPlumes;
    }

    if (showPlumes) {
      const surgeBoost = t > 0.84 ? 1 + ((t - 0.84) / 0.16) * 0.95 : 1;
      const flicker = 0.9 + Math.sin(clock * 26) * 0.08 + Math.cos(clock * 17) * 0.04;
      plumeRefs.current.forEach((mesh, idx) => {
        if (!mesh) return;
        const lenScale = surgeBoost * flicker * (idx === 0 ? 1.05 : 1.0);
        mesh.scale.set(0.92 + flicker * 0.12, lenScale, 0.92 + flicker * 0.12);
        mesh.position.z = 0.775 * lenScale;
      });
      if (plumeMat.uniforms.uIntensity) {
        plumeMat.uniforms.uIntensity.value = 1.15 + surgeBoost * 0.55 * flicker;
      }

      if (vaporRef.current) {
        vaporSpecs.forEach((v, idx) => {
          const cycle = (v.offset + clock * 1.85) % 1;
          const fade = 1 - cycle * 0.85;
          dummy.position.set(v.side * 1.95, -0.92, 2.0 + cycle * 6.8);
          dummy.scale.set(v.scale * fade, v.scale * fade, (0.28 + cycle * 0.42) * fade);
          dummy.updateMatrix();
          vaporRef.current!.setMatrixAt(idx, dummy.matrix);
        });
        vaporRef.current.instanceMatrix.needsUpdate = true;
      }
    }
  });

  return (
    <group ref={groupRef} position={[0, -0.15, -34]} visible={false}>
      <group scale={normScale}>
        <primitive object={cleanedScene} />
      </group>

      {/* 3 Soft Volumetric Warm-White Main Engine (SSME) Plume Cones (Phase B only — never peek from front!) */}
      <group ref={plumeGroupRef} visible={false}>
        {ssmeNozzles.map(([nx, ny, nz], idx) => (
          <group key={idx} position={[nx, ny, nz]}>
            <mesh frustumCulled={false}>
              <sphereGeometry args={[0.105, 12, 12]} />
              <meshBasicMaterial
                color="#FFF4E0"
                transparent
                opacity={0.9}
                blending={THREE.AdditiveBlending}
                depthWrite={false}
              />
            </mesh>
            <mesh
              ref={(el) => {
                plumeRefs.current[idx] = el;
              }}
              position={[0, 0, 0.775]}
              rotation={[-Math.PI / 2, 0, 0]}
              material={plumeMat}
              frustumCulled={false}
            >
              <coneGeometry args={[0.24, 1.55, 20, 1, true]} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Wingtip RCS / cosmic wake streaks trailing straight back past the lens */}
      <instancedMesh ref={vaporRef} args={[undefined, undefined, 24]} frustumCulled={false}>
        <sphereGeometry args={[1, 8, 8]} />
        <meshBasicMaterial
          color="#E8ECF5"
          transparent
          opacity={0.14}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </instancedMesh>
    </group>
  );
}

function HeroAstronaut({
  progressRef,
  clockRef,
  dragThrustRef,
  isMobile,
}: {
  progressRef: React.MutableRefObject<number>;
  clockRef: React.MutableRefObject<number>;
  dragThrustRef: React.MutableRefObject<{ x: number; y: number }>;
  isMobile: boolean;
}) {
  const texture = useTexture("/assets/astronaut-cutout.png?v=3");
  const { pointer } = useThree();
  const groupRef = useRef<THREE.Group>(null);
  const matRef = useRef<THREE.ShaderMaterial>(null);
  const velRef = useRef({ x: 0, y: 0 });
  const offsetRef = useRef({ x: 0, y: 0 });

  const uniforms = useMemo(
    () => ({
      uMap: { value: texture },
      uTime: { value: 0 },
      uProgress: { value: 0 },
      uOpacity: { value: 1 },
      uPointer: { value: new THREE.Vector2(0, 0) },
    }),
    [texture]
  );

  useEffect(() => {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = isMobile ? 1 : 4;
    texture.needsUpdate = true;
  }, [texture, isMobile]);

  useFrame((_, rawDelta) => {
    const dt = Math.min(0.05, rawDelta);
    const p = progressRef.current;
    const t = clockRef.current;
    const fadeIn = THREE.MathUtils.clamp((p - 0.568) / 0.085, 0, 1);

    if (matRef.current?.uniforms) {
      const u = matRef.current.uniforms;
      if (u.uOpacity) u.uOpacity.value = fadeIn;
      if (u.uTime) u.uTime.value = t;
      if (u.uProgress) u.uProgress.value = p;
      if (u.uPointer) (u.uPointer.value as THREE.Vector2).set(pointer.x, pointer.y);
    }

    if (!groupRef.current) return;
    groupRef.current.visible = p > 0.565;
    if (!groupRef.current.visible) return;

    velRef.current.x = THREE.MathUtils.lerp(velRef.current.x, pointer.x * 0.95 + dragThrustRef.current.x * 1.4, dt * 2.2);
    velRef.current.y = THREE.MathUtils.lerp(velRef.current.y, pointer.y * 0.65 + dragThrustRef.current.y * 1.2, dt * 2.2);
    dragThrustRef.current.x *= Math.pow(0.2, dt);
    dragThrustRef.current.y *= Math.pow(0.2, dt);

    offsetRef.current.x = THREE.MathUtils.clamp(THREE.MathUtils.lerp(offsetRef.current.x, velRef.current.x, dt * 2.8), -1.6, 1.6);
    offsetRef.current.y = THREE.MathUtils.clamp(THREE.MathUtils.lerp(offsetRef.current.y, velRef.current.y, dt * 2.8), -1.0, 1.0);

    const camZ =
      p < 0.42
        ? THREE.MathUtils.lerp(5.2, 4.1, p / 0.42)
        : THREE.MathUtils.lerp(4.1, -16.0, (p - 0.42) / 0.58);
    const orbitZ = camZ - 4.35;
    const shatterPush = p > 0.84 ? (p - 0.84) * 14 : 0;

    groupRef.current.position.x = THREE.MathUtils.lerp(groupRef.current.position.x, Math.sin(t * 0.55) * 0.72 + offsetRef.current.x, dt * 3);
    groupRef.current.position.y = THREE.MathUtils.lerp(groupRef.current.position.y, Math.sin(t * 0.84) * 0.36 + offsetRef.current.y, dt * 3);
    groupRef.current.position.z = THREE.MathUtils.lerp(groupRef.current.position.z, orbitZ + shatterPush, dt * 6);
    groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, pointer.x * 0.25 + Math.sin(t * 0.45) * 0.14, dt * 3);
    groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, -pointer.y * 0.15 + Math.cos(t * 0.38) * 0.08, dt * 3);
    groupRef.current.rotation.z = THREE.MathUtils.lerp(groupRef.current.rotation.z, Math.sin(t * 0.34) * 0.12 - offsetRef.current.x * 0.09, dt * 3);
  });

  const height = 3.2;
  const width = height * 0.75;

  return (
    <group ref={groupRef} position={[0, 0, -4.35]}>
      <mesh renderOrder={3}>
        <planeGeometry args={[width, height]} />
        <shaderMaterial ref={matRef} vertexShader={CUTOUT_VERT} fragmentShader={CUTOUT_FRAG} uniforms={uniforms} transparent depthTest depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

function Starfield({
  clockRef,
  isMobile,
}: {
  clockRef: React.MutableRefObject<number>;
  isMobile: boolean;
}) {
  const dustRef = useRef<THREE.Points>(null);
  const starCount = isMobile ? 420 : 900;
  const dustCount = isMobile ? 80 : 200;
  const stars = useMemo(() => {
    const arr = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const r = 9 + ((i * 73) % 100) * 0.28;
      const theta = ((i * 137.5) % 360) * (Math.PI / 180);
      arr[i * 3] = Math.cos(theta) * r;
      arr[i * 3 + 1] = Math.sin(theta) * r;
      arr[i * 3 + 2] = -((i * 19) % 100) * 0.42 + 8;
    }
    return arr;
  }, [starCount]);
  const dust = useMemo(() => {
    const arr = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      arr[i * 3] = Math.sin(i * 19.3) * 7;
      arr[i * 3 + 1] = Math.cos(i * 13.7) * 4;
      arr[i * 3 + 2] = -((i * 23) % 100) * 0.24 + 3;
    }
    return arr;
  }, [dustCount]);

  useFrame(() => {
    if (dustRef.current) dustRef.current.rotation.z = clockRef.current * 0.015;
  });

  return (
    <>
      <points renderOrder={0}>
        <bufferGeometry><bufferAttribute attach="attributes-position" args={[stars, 3]} /></bufferGeometry>
        <pointsMaterial color="#E8ECF5" size={0.07} sizeAttenuation transparent opacity={0.82} />
      </points>
      <points ref={dustRef} renderOrder={4}>
        <bufferGeometry><bufferAttribute attach="attributes-position" args={[dust, 3]} /></bufferGeometry>
        <pointsMaterial color="#FFFFFF" size={0.032} sizeAttenuation transparent opacity={0.4} />
      </points>
    </>
  );
}

const SHARD_COUNT = 54;

function GlassShatterPlane({ progressRef }: { progressRef: React.MutableRefObject<number> }) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const shards = useMemo(
    () =>
      Array.from({ length: SHARD_COUNT }, (_, i) => {
        const col = i % 9;
        const row = Math.floor(i / 9);
        const bx = (col - 4) * 0.65;
        const by = (row - 2.5) * 0.65;
        return {
          bx,
          by,
          dirX: bx * 1.45 + Math.sin(i * 12.7) * 0.8,
          dirY: by * 1.45 + Math.cos(i * 8.3) * 0.8,
          speedZ: 4.2 + (i % 7) * 1.1,
          rotSpeed: 1.6 + (i % 5) * 0.7,
          scale: 0.22 + (i % 4) * 0.08,
        };
      }),
    []
  );

  useFrame(() => {
    const shatterT = THREE.MathUtils.clamp((progressRef.current - 0.86) / 0.14, 0, 1);
    if (!meshRef.current) return;
    meshRef.current.visible = shatterT > 0.01;
    if (!meshRef.current.visible) return;
    const ease = shatterT * shatterT * (3 - 2 * shatterT);
    shards.forEach((s, i) => {
      dummy.position.set(s.bx + s.dirX * ease * 1.9, s.by + s.dirY * ease * 1.7, -19.2 + s.speedZ * ease * 2.1);
      dummy.rotation.set(ease * s.rotSpeed * 2.2, ease * s.rotSpeed * 1.7, ease * s.rotSpeed);
      dummy.scale.setScalar(s.scale * (1 + ease * 0.3));
      dummy.updateMatrix();
      meshRef.current!.setMatrixAt(i, dummy.matrix);
    });
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, SHARD_COUNT]} renderOrder={5}>
      <tetrahedronGeometry args={[1, 0]} />
      <meshPhysicalMaterial color="#F0F1FA" roughness={0.08} metalness={0.65} clearcoat={1} transparent opacity={0.86} />
    </instancedMesh>
  );
}

function Rig({
  progressRef,
  holdingRef,
  dragThrustRef,
  isMobile,
}: {
  progressRef: React.MutableRefObject<number>;
  holdingRef: React.MutableRefObject<boolean>;
  dragThrustRef: React.MutableRefObject<{ x: number; y: number }>;
  isMobile: boolean;
}) {
  const { camera, pointer, scene } = useThree();
  const clockRef = useRef(0);
  const timeScale = useRef(1);
  const [loadShuttle, setLoadShuttle] = useState(false);
  const shuttleQueuedRef = useRef(false);
  const bgColor = useMemo(() => new THREE.Color("#141311"), []);
  const twilightCol = useMemo(() => new THREE.Color("#151412"), []);
  const voidCol = useMemo(() => new THREE.Color("#0A0A0B"), []);
  const alabasterCol = useMemo(() => new THREE.Color("#F2F1EC"), []);

  // Defer shuttle GLB fetch until browser is idle after initial mount (preloader/Rocket paint first)
  useEffect(() => {
    const trigger = () => {
      if (shuttleQueuedRef.current) return;
      shuttleQueuedRef.current = true;
      setLoadShuttle(true);
    };
    const w = window as unknown as {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (typeof w.requestIdleCallback === "function") {
      const id = w.requestIdleCallback(trigger, { timeout: 2200 });
      return () => w.cancelIdleCallback?.(id);
    }
    const timer = window.setTimeout(trigger, 1400);
    return () => window.clearTimeout(timer);
  }, []);

  useFrame((_, rawDelta) => {
    const dt = Math.min(0.05, rawDelta);
    timeScale.current = THREE.MathUtils.lerp(timeScale.current, holdingRef.current ? 0.15 : 1, dt * 6);
    clockRef.current += dt * timeScale.current;
    const p = progressRef.current;

    // Also start fetching immediately if the visitor scrolls early before idle fires
    if (!shuttleQueuedRef.current && p > 0.12) {
      shuttleQueuedRef.current = true;
      setLoadShuttle(true);
    }

    const camZ =
      p < 0.42
        ? THREE.MathUtils.lerp(5.2, 4.1, p / 0.42)
        : THREE.MathUtils.lerp(4.1, -16.0, (p - 0.42) / 0.58);

    // Dynamic IMAX flyby camera response strictly during overhead pass (t: 0.34 -> 0.55)
    const flybyT = THREE.MathUtils.clamp((p - 0.35) / 0.21, 0, 1);
    const inOverhead = p > 0.35 && p < 0.56 && flybyT > 0.32 && flybyT < 0.58;
    const overheadU = inOverhead ? THREE.MathUtils.clamp((flybyT - 0.34) / 0.21, 0, 1) : 0;
    const overheadBell = inOverhead ? Math.sin(overheadU * Math.PI) : 0;
    const lookUpBell = overheadBell;
    const rumbleEnvelope =
      flybyT > 0.4 && flybyT < 0.54
        ? Math.sin(((flybyT - 0.4) / 0.14) * Math.PI)
        : 0;
    const rumbleX = Math.sin(clockRef.current * 47) * 0.036 * rumbleEnvelope;
    const rumbleY = Math.cos(clockRef.current * 53) * 0.032 * rumbleEnvelope;

    camera.position.x = THREE.MathUtils.lerp(camera.position.x, pointer.x * 0.35, dt * 3.5) + rumbleX;
    camera.position.y =
      THREE.MathUtils.lerp(
        camera.position.y,
        pointer.y * 0.22 + Math.sin(clockRef.current * 0.42) * 0.05,
        dt * 3.5
      ) + rumbleY;
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, camZ, dt * 5.2);

    if (camera instanceof THREE.PerspectiveCamera) {
      const baseFov = holdingRef.current ? 55 : 46;
      const targetFov = Math.min(66, baseFov + overheadBell * 13);
      if (Math.abs(camera.fov - targetFov) > 0.05) {
        camera.fov = THREE.MathUtils.lerp(camera.fov, targetFov, dt * 5.8);
        camera.updateProjectionMatrix();
      }
    }

    if (p < 0.28) {
      bgColor.copy(twilightCol).lerp(voidCol, THREE.MathUtils.clamp((p - 0.14) / 0.14, 0, 1));
    } else if (p < 0.89) {
      bgColor.copy(voidCol);
    } else {
      bgColor.copy(voidCol).lerp(alabasterCol, THREE.MathUtils.clamp((p - 0.89) / 0.11, 0, 1));
    }
    scene.background = bgColor;
    // +0.20 rad upward tilt as shuttle surges over the top edge, smoothly returning to baseline
    const lookY = (p < 0.28 ? -0.1 : 0) + Math.tan(lookUpBell * 0.2) * 7;
    camera.lookAt(0, lookY, camZ - 7);
  });

  return (
    <>
      <ambientLight intensity={0.44} />
      <directionalLight position={[5, 7, 8]} intensity={2.6} color="#FFFFFF" />
      {/* Front-upper studio key light so incoming nose, cockpit windshield & leading edges gleam */}
      <directionalLight position={[2, 4, 10]} intensity={2.2} color="#FFFFFF" />
      <directionalLight position={[-6, -3, 4]} intensity={1.1} color="#E8ECF5" />
      {/* Cool-silver upward bounce light so dark thermal belly tiles read crisply overhead */}
      <directionalLight position={[0, -7, 4]} intensity={1.45} color="#DCE2EE" />
      <pointLight position={[-5, 2, -6]} intensity={20} color="#E8ECF5" distance={26} />
      <pointLight position={[4, -2, -12]} intensity={16} color="#FFFFFF" distance={24} />

      <Environment resolution={isMobile ? 32 : 64} frames={1}>
        <Lightformer intensity={2.2} position={[0, 8, 2]} scale={[14, 6, 1]} color="#FFFFFF" />
        <Lightformer intensity={1.4} position={[-8, 2, 0]} scale={[8, 4, 1]} color="#E8ECF5" />
        <Lightformer intensity={1.65} position={[0, -7, 1]} scale={[14, 10, 1]} color="#C8D0E0" />
        <Lightformer intensity={0.8} position={[8, -4, -4]} scale={[10, 4, 1]} color="#8E93A2" />
      </Environment>

      <Starfield clockRef={clockRef} isMobile={isMobile} />
      <LaunchpadStructure progressRef={progressRef} clockRef={clockRef} />
      <SpacePlanets progressRef={progressRef} clockRef={clockRef} />
      <OrbitalSatellites progressRef={progressRef} clockRef={clockRef} />
      <GlassShatterPlane progressRef={progressRef} />

      <SceneErrorBoundary label="Earth" fallback={null}>
        <Suspense fallback={null}>
          <TexturedNASAEarth progressRef={progressRef} clockRef={clockRef} isMobile={isMobile} />
        </Suspense>
      </SceneErrorBoundary>

      <SceneErrorBoundary label="Rocket" fallback={null}>
        <Suspense fallback={null}>
          <AssemblingRocket progressRef={progressRef} clockRef={clockRef} isMobile={isMobile} />
        </Suspense>
      </SceneErrorBoundary>

      <SceneErrorBoundary label="Shuttle" fallback={null}>
        <Suspense fallback={null}>
          {loadShuttle && (
            <SpaceShuttleFlyby
              progressRef={progressRef}
              clockRef={clockRef}
              holdingRef={holdingRef}
            />
          )}
        </Suspense>
      </SceneErrorBoundary>

      <SceneErrorBoundary label="Astronaut" fallback={null}>
        <Suspense fallback={null}>
          <HeroAstronaut
            progressRef={progressRef}
            clockRef={clockRef}
            dragThrustRef={dragThrustRef}
            isMobile={isMobile}
          />
        </Suspense>
      </SceneErrorBoundary>
    </>
  );
}

export default function AstronautScene({
  progressRef,
  holdingRef,
  dragThrustRef,
  inView,
  onReady,
}: AstronautSceneProps) {
  const [isMobile] = useState(() => {
    if (typeof window === "undefined") return false;
    return (
      window.matchMedia("(pointer: coarse)").matches ||
      window.innerWidth < 768
    );
  });

  useEffect(() => {
    onReady();
  }, [onReady]);

  return (
    <Canvas
      frameloop={inView ? "always" : "never"}
      dpr={isMobile ? [1, 1.25] : [1, 1.75]}
      camera={{ position: [0, 0, 5.2], fov: 46, near: 0.1, far: 140 }}
      resize={{ scroll: false, debounce: { scroll: 50, resize: 140 } }}
      gl={{
        antialias: !isMobile,
        powerPreference: "high-performance",
        alpha: false,
        stencil: false,
      }}
      onCreated={({ gl }) => {
        gl.setClearColor("#151412", 1);
      }}
    >
      <Rig
        progressRef={progressRef}
        holdingRef={holdingRef}
        dragThrustRef={dragThrustRef}
        isMobile={isMobile}
      />
    </Canvas>
  );
}
