"use client";

import { useEffect, useRef, useState } from "react";
import type * as THREE from "three";

export type NailShapeId = "almond" | "coffin" | "square" | "stiletto" | "short_round";
export type NailFinishId = "glossy_gel" | "syrup_jelly" | "glazed_pearl" | "velvet_cat_eye";
export type StudioLightId = "daylight" | "studio" | "evening";
export type CameraPresetId = "front" | "side" | "closeup" | "top";

export interface NailStudio3DProps {
  nailColor: string;
  nailShape: NailShapeId;
  nailFinish: NailFinishId;
  skinTone: string;
  lightingMode: StudioLightId;
  cameraPreset: CameraPresetId;
  cameraPresetTick: number;
  zoomLevel: number; // -1 to +1
  showFrenchTip: boolean;
}

const CAMERA_PRESETS: Record<
  CameraPresetId,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  front: { pos: [0.1, 0.35, 4.35], target: [0, 0.25, 0] },
  side: { pos: [3.2, 0.75, 2.55], target: [0, 0.3, 0] },
  closeup: { pos: [0.05, 0.95, 2.35], target: [0, 0.85, 0.08] },
  top: { pos: [0.0, 3.2, 2.15], target: [0, 0.35, 0] },
};

const FINGER_BONE_PAIRS = [
  { distal: "thumb-phalanx-distal", tip: "thumb-tip", widthScale: 1.06, lengthScale: 0.92, lift: 0.0076 },
  { distal: "index-finger-phalanx-distal", tip: "index-finger-tip", widthScale: 0.96, lengthScale: 1.0, lift: 0.0069 },
  { distal: "middle-finger-phalanx-distal", tip: "middle-finger-tip", widthScale: 1.0, lengthScale: 1.04, lift: 0.0072 },
  { distal: "ring-finger-phalanx-distal", tip: "ring-finger-tip", widthScale: 0.93, lengthScale: 0.99, lift: 0.0068 },
  { distal: "pinky-finger-phalanx-distal", tip: "pinky-finger-tip", widthScale: 0.78, lengthScale: 0.86, lift: 0.0068 },
] as const;

/**
 * Tạo texture vân da siêu mịn (micro skin-pore bump map) để da bàn tay 3D có độ thật tự nhiên.
 */
function createSkinMicroBumpTexture(THREEModule: typeof THREE): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#808080";
    ctx.fillRect(0, 0, size, size);
    const img = ctx.getImageData(0, 0, size, size);
    for (let i = 0; i < img.data.length; i += 4) {
      const n = 122 + Math.floor(Math.random() * 14);
      img.data[i] = n;
      img.data[i + 1] = n;
      img.data[i + 2] = n;
      img.data[i + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }
  const tex = new THREEModule.CanvasTexture(canvas);
  tex.wrapS = THREEModule.RepeatWrapping;
  tex.wrapT = THREEModule.RepeatWrapping;
  tex.repeat.set(6, 6);
  return tex;
}

/**
 * Tạo hình học bản móng cong theo giải phẫu thật (C-curve ngang + apex dọc)
 * kích thước chuẩn theo mét thực tế (~10mm ngang × ~15–20mm dài) để khớp trực tiếp với hand.glb.
 */
function createAnatomicalNailGeometry(
  THREEModule: typeof THREE,
  shape: NailShapeId
): THREE.BufferGeometry {
  const s = new THREEModule.Shape();
  // Đơn vị mét thật của WebXR hand.glb (rộng ~0.0095m = 9.5mm)
  const w = 0.0052; // half-width

  if (shape === "almond") {
    s.moveTo(-w, 0.0);
    s.quadraticCurveTo(-w * 1.04, 0.007, -w * 0.82, 0.014);
    s.quadraticCurveTo(-w * 0.45, 0.021, 0.0, 0.0235);
    s.quadraticCurveTo(w * 0.45, 0.021, w * 0.82, 0.014);
    s.quadraticCurveTo(w * 1.04, 0.007, w, 0.0);
    s.quadraticCurveTo(0.0, -0.0028, -w, 0.0);
  } else if (shape === "coffin") {
    s.moveTo(-w, 0.0);
    s.lineTo(-w * 0.96, 0.011);
    s.lineTo(-w * 0.52, 0.0235);
    s.lineTo(w * 0.52, 0.0235);
    s.lineTo(w * 0.96, 0.011);
    s.lineTo(w, 0.0);
    s.quadraticCurveTo(0.0, -0.0028, -w, 0.0);
  } else if (shape === "square") {
    s.moveTo(-w * 1.02, 0.0);
    s.lineTo(-w * 1.02, 0.0185);
    s.quadraticCurveTo(-w * 1.02, 0.0205, -w * 0.72, 0.0205);
    s.lineTo(w * 0.72, 0.0205);
    s.quadraticCurveTo(w * 1.02, 0.0205, w * 1.02, 0.0185);
    s.lineTo(w * 1.02, 0.0);
    s.quadraticCurveTo(0.0, -0.0028, -w * 1.02, 0.0);
  } else if (shape === "stiletto") {
    s.moveTo(-w, 0.0);
    s.quadraticCurveTo(-w * 0.98, 0.0085, -w * 0.65, 0.017);
    s.quadraticCurveTo(-w * 0.28, 0.024, 0.0, 0.027);
    s.quadraticCurveTo(w * 0.28, 0.024, w * 0.65, 0.017);
    s.quadraticCurveTo(w * 0.98, 0.0085, w, 0.0);
    s.quadraticCurveTo(0.0, -0.0028, -w, 0.0);
  } else {
    // short_round
    s.moveTo(-w, 0.0);
    s.lineTo(-w, 0.0105);
    s.quadraticCurveTo(-w * 0.92, 0.0158, 0.0, 0.0165);
    s.quadraticCurveTo(w * 0.92, 0.0158, w, 0.0105);
    s.lineTo(w, 0.0);
    s.quadraticCurveTo(0.0, -0.0024, -w, 0.0);
  }

  const geo = new THREEModule.ExtrudeGeometry(s, {
    depth: 0.0009,
    bevelEnabled: true,
    bevelThickness: 0.00045,
    bevelSize: 0.0004,
    bevelSegments: 4,
    curveSegments: 22,
  });

  // Cong C-curve ôm sát thân ngón tay + độ vồng apex mềm mại
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const normX = x / w;
    const cCurve = -normX * normX * 0.0021;
    const apex = Math.sin(Math.min(Math.max(y / 0.022, 0), 1) * Math.PI) * 0.00095;
    pos.setZ(i, z + cCurve + apex);
  }
  geo.computeVertexNormals();
  return geo;
}

function createFrenchTipGeometry(
  THREEModule: typeof THREE,
  shape: NailShapeId
): THREE.BufferGeometry {
  const geo = createAnatomicalNailGeometry(THREEModule, shape);
  const pos = geo.attributes.position;
  let maxY = 0;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    if (y > maxY) maxY = y;
  }
  const threshold = maxY * 0.74;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    if (y < threshold) pos.setY(i, threshold);
    pos.setZ(i, pos.getZ(i) + 0.00025);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * BƯỚC 1.7 (Nâng cấp) — 3D/4D Interactive Nail Studio dùng model bàn tay giải phẫu thật (/models/hand.glb)
 * - Load /models/hand.glb qua GLTFLoader + DRACOLoader.
 * - Tự động nhận diện mesh có tên "Nail" (nếu bạn thay bằng file Blender tách sẵn móng),
 *   HOẶC tự động gắn 5 bản móng cong giải phẫu chính xác lên 5 khớp đầu ngón tay của hand.glb.
 * - Da tay thật với Subsurface Scattering (SSS) + micro skin-pore bumpMap + RoomEnvironment PMREM.
 */
export default function NailStudio3DCanvas({
  nailColor,
  nailShape,
  nailFinish,
  skinTone,
  lightingMode,
  cameraPreset,
  cameraPresetTick,
  zoomLevel,
  showFrenchTip,
}: NailStudio3DProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [inView, setInView] = useState(false);
  const [loadingModel, setLoadingModel] = useState(true);
  const [webglError, setWebglError] = useState(false);

  const apiRef = useRef<{
    THREE: typeof THREE;
    nailMat: THREE.MeshPhysicalMaterial;
    tipMat: THREE.MeshPhysicalMaterial;
    skinMat: THREE.MeshPhysicalMaterial;
    attachedNailMeshes: THREE.Mesh[];
    attachedTipMeshes: THREE.Mesh[];
    nativeNailMeshes: THREE.Mesh[];
    lights: {
      ambient: THREE.AmbientLight;
      key: THREE.DirectionalLight;
      rim: THREE.PointLight;
      sparkle: THREE.PointLight;
    };
    camera: THREE.PerspectiveCamera;
    targetCamPos: THREE.Vector3;
    targetLookAt: THREE.Vector3;
    isAnimatingCam: boolean;
  } | null>(null);

  const isVisibleRef = useRef(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        isVisibleRef.current = entry.isIntersecting;
        if (entry.isIntersecting) setInView(true);
      },
      { rootMargin: "350px 0px" }
    );

    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!inView || !canvasRef.current || !containerRef.current) return;

    let cancelled = false;
    let rafId = 0;
    let cleanup: (() => void) | null = null;

    const boot = async () => {
      try {
        const [THREEModule, orbitMod, envMod, gltfMod, dracoMod] = await Promise.all([
          import("three"),
          import("three/examples/jsm/controls/OrbitControls.js"),
          import("three/examples/jsm/environments/RoomEnvironment.js"),
          import("three/examples/jsm/loaders/GLTFLoader.js"),
          import("three/examples/jsm/loaders/DRACOLoader.js"),
        ]);

        if (cancelled || !canvasRef.current || !containerRef.current) return;

        const canvas = canvasRef.current;
        const container = containerRef.current;
        const { OrbitControls } = orbitMod;
        const { RoomEnvironment } = envMod;
        const { GLTFLoader } = gltfMod;
        const { DRACOLoader } = dracoMod;

        const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const isMobile = window.innerWidth < 800;

        let renderer: THREE.WebGLRenderer;
        try {
          renderer = new THREEModule.WebGLRenderer({
            canvas,
            alpha: true,
            antialias: true,
            powerPreference: isMobile ? "low-power" : "high-performance",
          });
        } catch {
          setWebglError(true);
          return;
        }

        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
        renderer.setSize(container.clientWidth, container.clientHeight, false);
        renderer.toneMapping = THREEModule.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.06;
        renderer.outputColorSpace = THREEModule.SRGBColorSpace;

        const scene = new THREEModule.Scene();
        const pmremGenerator = new THREEModule.PMREMGenerator(renderer);
        const envRT = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
        scene.environment = envRT.texture;

        const camera = new THREEModule.PerspectiveCamera(
          34,
          container.clientWidth / Math.max(container.clientHeight, 1),
          0.05,
          50
        );
        camera.position.set(...CAMERA_PRESETS.front.pos);

        const controls = new OrbitControls(camera, renderer.domElement);
        controls.target.set(...CAMERA_PRESETS.front.target);
        controls.enableDamping = true;
        controls.dampingFactor = 0.07;
        controls.enablePan = false;
        controls.enableZoom = false; // Không cướp cuộn trang của Lenis
        controls.minPolarAngle = Math.PI * 0.14;
        controls.maxPolarAngle = Math.PI * 0.84;
        controls.update();

        // Studio Lights
        const ambient = new THREEModule.AmbientLight(0xfaf5ef, 0.85);
        scene.add(ambient);

        const key = new THREEModule.DirectionalLight(0xfff6ea, 1.9);
        key.position.set(3.2, 5.0, 4.5);
        scene.add(key);

        const rim = new THREEModule.PointLight(0xd9a896, 2.2, 16);
        rim.position.set(-3.0, 2.0, -2.2);
        scene.add(rim);

        const sparkle = new THREEModule.PointLight(0xffe8c8, 2.0, 12);
        sparkle.position.set(1.6, 2.4, 3.0);
        scene.add(sparkle);

        // Realistic Skin Material with Subsurface Scattering approximation + micro-pore bumpMap
        const skinBump = createSkinMicroBumpTexture(THREEModule);
        const skinMat = new THREEModule.MeshPhysicalMaterial({
          color: new THREEModule.Color(skinTone),
          roughness: 0.54,
          metalness: 0.0,
          sheen: 0.42,
          sheenRoughness: 0.65,
          sheenColor: new THREEModule.Color(0xffe3d3),
          transmission: 0.05,
          thickness: 0.65,
          ior: 1.38,
          clearcoat: 0.05,
          clearcoatRoughness: 0.45,
          bumpMap: skinBump,
          bumpScale: 0.0018,
          opacity: 1,
        });

        const nailMat = new THREEModule.MeshPhysicalMaterial({
          color: new THREEModule.Color(nailColor),
          roughness: 0.07,
          metalness: 0.05,
          clearcoat: 1.0,
          clearcoatRoughness: 0.035,
          reflectivity: 0.96,
          envMapIntensity: 1.4,
          opacity: 1,
        });

        const tipMat = new THREEModule.MeshPhysicalMaterial({
          color: new THREEModule.Color("#FFFDF9"),
          roughness: 0.07,
          metalness: 0.04,
          clearcoat: 1.0,
          clearcoatRoughness: 0.04,
          opacity: 1,
        });

        const rootPivot = new THREEModule.Group();
        scene.add(rootPivot);

        const attachedNailMeshes: THREE.Mesh[] = [];
        const attachedTipMeshes: THREE.Mesh[] = [];
        const nativeNailMeshes: THREE.Mesh[] = [];

        // Load real anatomical 3D hand GLB
        const loader = new GLTFLoader();
        const dracoLoader = new DRACOLoader();
        dracoLoader.setDecoderPath("https://www.gstatic.com/draco/versioned/decoders/1.5.7/");
        loader.setDRACOLoader(dracoLoader);

        const gltf = await loader.loadAsync("/models/hand.glb");
        if (cancelled) {
          dracoLoader.dispose();
          return;
        }

        const handModel = gltf.scene;
        handModel.updateMatrixWorld(true);

        // Assign materials: separated Nail meshes (if custom Blender GLB) vs Hand Skin mesh
        handModel.traverse((obj) => {
          const mesh = obj as THREE.Mesh;
          if (!mesh.isMesh) return;
          const lowerName = (mesh.name || "").toLowerCase();
          if (lowerName.includes("nail")) {
            mesh.material = nailMat;
            nativeNailMeshes.push(mesh);
          } else {
            mesh.material = skinMat;
          }
        });

        // If the GLB doesn't have pre-separated Nail meshes, attach anatomical curved nails to the exact fingertip bones!
        if (nativeNailMeshes.length === 0) {
          const wristObj = handModel.getObjectByName("wrist");
          const indexMcp = handModel.getObjectByName("index-finger-metacarpal");
          const pinkyMcp = handModel.getObjectByName("pinky-finger-metacarpal");

          // Compute exact dorsal (back-of-hand) normal in model space
          const dorsalDir = new THREEModule.Vector3(1, 0, 0);
          if (wristObj && indexMcp && pinkyMcp) {
            const pW = new THREEModule.Vector3();
            const pI = new THREEModule.Vector3();
            const pP = new THREEModule.Vector3();
            wristObj.getWorldPosition(pW);
            indexMcp.getWorldPosition(pI);
            pinkyMcp.getWorldPosition(pP);
            const v1 = pI.clone().sub(pW);
            const v2 = pP.clone().sub(pW);
            dorsalDir.crossVectors(v2, v1).normalize();
            // Ensure dorsalDir points toward +X (back of WebXR right hand)
            if (dorsalDir.x < 0) dorsalDir.negate();
          }

          const nailGeo = createAnatomicalNailGeometry(THREEModule, nailShape);
          const tipGeo = createFrenchTipGeometry(THREEModule, nailShape);

          FINGER_BONE_PAIRS.forEach((pair) => {
            const distalObj = handModel.getObjectByName(pair.distal);
            const tipObj = handModel.getObjectByName(pair.tip);
            if (!distalObj || !tipObj) return;

            const pDistal = new THREEModule.Vector3();
            const pTip = new THREEModule.Vector3();
            distalObj.getWorldPosition(pDistal);
            tipObj.getWorldPosition(pTip);

            // Finger growth axis (+Y of nail geometry)
            const yAxis = pTip.clone().sub(pDistal).normalize();
            // Dorsal outward normal (+Z of nail geometry), orthogonalized to finger axis
            let zAxis = dorsalDir.clone();
            if (pair.distal.startsWith("thumb")) {
              // Thumb is rotated naturally outward
              zAxis = new THREEModule.Vector3(0.62, 0.2, -0.76).normalize();
            } else if (pair.distal.startsWith("pinky")) {
              // Slight outward roll on pinky so cuticle sits completely clear of skin mesh
              zAxis = dorsalDir.clone().add(new THREEModule.Vector3(0.18, 0, 0.22)).normalize();
            }
            const xAxis = new THREEModule.Vector3().crossVectors(yAxis, zAxis).normalize();
            zAxis.crossVectors(xAxis, yAxis).normalize();

            const basis = new THREEModule.Matrix4().makeBasis(xAxis, yAxis, zAxis);
            const nailSeatPos = pDistal
              .clone()
              .lerp(pTip, 0.18)
              .addScaledVector(zAxis, pair.lift);

            const nailMesh = new THREEModule.Mesh(nailGeo, nailMat);
            nailMesh.position.copy(nailSeatPos);
            nailMesh.quaternion.setFromRotationMatrix(basis);
            nailMesh.scale.set(pair.widthScale, pair.lengthScale, 1);
            handModel.add(nailMesh);
            attachedNailMeshes.push(nailMesh);

            const tipMesh = new THREEModule.Mesh(tipGeo, tipMat);
            tipMesh.position.copy(nailSeatPos);
            tipMesh.quaternion.copy(nailMesh.quaternion);
            tipMesh.scale.copy(nailMesh.scale);
            tipMesh.visible = showFrenchTip;
            handModel.add(tipMesh);
            attachedTipMeshes.push(tipMesh);
          });
        }

        // Orient & normalize the real hand gracefully: fingers pointing UP, dorsal (nails) facing camera!
        const wrapper = new THREEModule.Group();
        wrapper.add(handModel);

        // WebXR right.glb has fingers along -Y and back-of-hand along +X -> rotate so fingers point +Y and dorsal nails face +Z (camera)
        wrapper.rotation.set(-0.14, Math.PI * 0.48, Math.PI + 0.06);
        wrapper.updateMatrixWorld(true);

        const box = new THREEModule.Box3().setFromObject(wrapper);
        const size = new THREEModule.Vector3();
        const center = new THREEModule.Vector3();
        box.getSize(size);
        box.getCenter(center);

        const maxDim = Math.max(size.x, size.y, size.z) || 1;
        const normScale = 2.65 / maxDim;
        wrapper.scale.setScalar(normScale);
        wrapper.position.set(
          -center.x * normScale,
          -center.y * normScale + 0.15,
          -center.z * normScale
        );

        rootPivot.add(wrapper);
        setLoadingModel(false);

        const targetCamPos = new THREEModule.Vector3(...CAMERA_PRESETS.front.pos);
        const targetLookAt = new THREEModule.Vector3(...CAMERA_PRESETS.front.target);

        apiRef.current = {
          THREE: THREEModule,
          nailMat,
          tipMat,
          skinMat,
          attachedNailMeshes,
          attachedTipMeshes,
          nativeNailMeshes,
          lights: { ambient, key, rim, sparkle },
          camera,
          targetCamPos,
          targetLookAt,
          isAnimatingCam: false,
        };

        const onControlStart = () => {
          if (apiRef.current) apiRef.current.isAnimatingCam = false;
        };
        controls.addEventListener("start", onControlStart);

        const onContextLost = (e: Event) => {
          e.preventDefault();
          setWebglError(true);
        };
        canvas.addEventListener("webglcontextlost", onContextLost, false);

        const onResize = () => {
          if (!containerRef.current) return;
          const w = containerRef.current.clientWidth;
          const h = Math.max(containerRef.current.clientHeight, 1);
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, w < 800 ? 1.5 : 2));
          renderer.setSize(w, h, false);
        };
        window.addEventListener("resize", onResize, { passive: true });

        const clock = new THREEModule.Clock();
        const animate = () => {
          rafId = requestAnimationFrame(animate);
          if (document.hidden || !isVisibleRef.current) return;

          const t = clock.getElapsedTime();

          // 4D subtle living poise + moving cat-eye light reflection
          if (!reducedMotion) {
            rootPivot.rotation.y = Math.sin(t * 0.45) * 0.08;
            rootPivot.position.y = Math.sin(t * 0.8) * 0.03;
            sparkle.position.x = Math.cos(t * 0.9) * 2.4;
            sparkle.position.y = 2.0 + Math.sin(t * 0.7) * 0.65;
          }

          if (apiRef.current?.isAnimatingCam) {
            camera.position.lerp(apiRef.current.targetCamPos, 0.09);
            controls.target.lerp(apiRef.current.targetLookAt, 0.09);
            if (
              camera.position.distanceTo(apiRef.current.targetCamPos) < 0.02 &&
              controls.target.distanceTo(apiRef.current.targetLookAt) < 0.02
            ) {
              apiRef.current.isAnimatingCam = false;
            }
          }

          controls.update();
          renderer.render(scene, camera);
        };

        animate();

        cleanup = () => {
          cancelAnimationFrame(rafId);
          controls.removeEventListener("start", onControlStart);
          controls.dispose();
          window.removeEventListener("resize", onResize);
          canvas.removeEventListener("webglcontextlost", onContextLost);
          dracoLoader.dispose();
          skinBump.dispose();
          skinMat.dispose();
          nailMat.dispose();
          tipMat.dispose();
          attachedNailMeshes[0]?.geometry.dispose();
          attachedTipMeshes[0]?.geometry.dispose();
          envRT.dispose();
          pmremGenerator.dispose();
          renderer.dispose();
          apiRef.current = null;
        };
      } catch {
        setLoadingModel(false);
        setWebglError(true);
      }
    };

    void boot();

    return () => {
      cancelled = true;
      cleanup?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView]);

  // Live update: Skin Tone
  useEffect(() => {
    const api = apiRef.current;
    if (!api) return;
    api.skinMat.color.set(skinTone);
  }, [skinTone]);

  // Live update: Nail Color & PBR Finish
  useEffect(() => {
    const api = apiRef.current;
    if (!api) return;

    const m = api.nailMat;
    m.color.set(nailColor);

    if (nailFinish === "glossy_gel") {
      m.roughness = 0.06;
      m.metalness = 0.05;
      m.clearcoat = 1.0;
      m.clearcoatRoughness = 0.035;
      m.transmission = 0;
      m.thickness = 0;
      m.iridescence = 0;
      m.sheen = 0;
      m.opacity = 1;
    } else if (nailFinish === "syrup_jelly") {
      m.roughness = 0.08;
      m.metalness = 0.0;
      m.clearcoat = 1.0;
      m.clearcoatRoughness = 0.04;
      m.transmission = 0.42;
      m.thickness = 0.35;
      m.ior = 1.46;
      m.iridescence = 0.14;
      m.sheen = 0;
      m.opacity = 1;
    } else if (nailFinish === "glazed_pearl") {
      m.roughness = 0.1;
      m.metalness = 0.24;
      m.clearcoat = 1.0;
      m.clearcoatRoughness = 0.04;
      m.transmission = 0;
      m.thickness = 0;
      m.iridescence = 1.0;
      m.iridescenceIOR = 1.38;
      m.iridescenceThicknessRange = [180, 480];
      m.sheen = 0.4;
      m.sheenColor.set("#FFF5EE");
      m.opacity = 1;
    } else {
      // velvet_cat_eye
      m.roughness = 0.15;
      m.metalness = 0.8;
      m.clearcoat = 1.0;
      m.clearcoatRoughness = 0.05;
      m.transmission = 0;
      m.thickness = 0;
      m.iridescence = 0.45;
      m.iridescenceIOR = 1.5;
      m.sheen = 1.0;
      m.sheenRoughness = 0.22;
      m.sheenColor.set("#F5DFC2");
      m.opacity = 1;
    }

    m.needsUpdate = true;
  }, [nailColor, nailFinish]);

  // Live update: Swappable Nail Shape & French Tip
  useEffect(() => {
    const api = apiRef.current;
    if (!api || api.attachedNailMeshes.length === 0) return;

    const oldNailGeo = api.attachedNailMeshes[0]?.geometry;
    const oldTipGeo = api.attachedTipMeshes[0]?.geometry;

    const nextNailGeo = createAnatomicalNailGeometry(api.THREE, nailShape);
    const nextTipGeo = createFrenchTipGeometry(api.THREE, nailShape);

    api.attachedNailMeshes.forEach((mesh) => {
      mesh.geometry = nextNailGeo;
    });
    api.attachedTipMeshes.forEach((mesh) => {
      mesh.geometry = nextTipGeo;
      mesh.visible = showFrenchTip;
    });

    oldNailGeo?.dispose();
    oldTipGeo?.dispose();
  }, [nailShape, showFrenchTip]);

  // Live update: 4D Lighting Mood
  useEffect(() => {
    const api = apiRef.current;
    if (!api) return;

    const { ambient, key, rim, sparkle } = api.lights;
    if (lightingMode === "daylight") {
      ambient.color.set("#FFFFFF");
      ambient.intensity = 1.15;
      key.color.set("#FFFDF7");
      key.intensity = 2.05;
      rim.color.set("#E9D7C7");
      rim.intensity = 1.4;
      sparkle.intensity = 1.2;
    } else if (lightingMode === "studio") {
      ambient.color.set("#FAF5EF");
      ambient.intensity = 0.88;
      key.color.set("#FFF6EA");
      key.intensity = 1.9;
      rim.color.set("#D9A896");
      rim.intensity = 2.3;
      sparkle.intensity = 2.0;
    } else {
      ambient.color.set("#4A3B36");
      ambient.intensity = 0.72;
      key.color.set("#FFD6A5");
      key.intensity = 2.4;
      rim.color.set("#E08D79");
      rim.intensity = 3.2;
      sparkle.color.set("#FFE4B5");
      sparkle.intensity = 3.4;
    }
  }, [lightingMode]);

  // Live update: Camera Preset & Zoom Buttons
  useEffect(() => {
    const api = apiRef.current;
    if (!api) return;

    const preset = CAMERA_PRESETS[cameraPreset];
    const target = new api.THREE.Vector3(...preset.target);
    const basePos = new api.THREE.Vector3(...preset.pos);
    const dir = basePos.clone().sub(target);
    const zoomFactor = 1 - zoomLevel * 0.25;
    dir.multiplyScalar(zoomFactor);

    api.targetLookAt.copy(target);
    api.targetCamPos.copy(target).add(dir);
    api.isAnimatingCam = true;
  }, [cameraPreset, cameraPresetTick, zoomLevel]);

  return (
    <div
      ref={containerRef}
      className={`relative h-[380px] w-full overflow-hidden rounded-3xl border border-hairline/90 transition-colors duration-500 sm:h-[480px] ${
        lightingMode === "evening"
          ? "bg-gradient-to-b from-[#231B18] via-[#2F2420] to-[#1A1412]"
          : lightingMode === "daylight"
          ? "bg-gradient-to-b from-[#FFFDFB] via-[#FAF6F0] to-[#EFE7DC]"
          : "bg-gradient-to-b from-[#F7F1E8] via-[#EFE6DA] to-[#E5D7C6]"
      }`}
    >
      {webglError ? (
        <div className="flex h-full items-center justify-center p-8 text-center text-sm text-taupe">
          WebGL 3D tạm thời không khả dụng trên thiết bị này. Bạn vẫn có thể chọn màu & dáng móng bên cạnh để gửi cho thợ.
        </div>
      ) : (
        <>
          <canvas
            ref={canvasRef}
            aria-label="3D Anatomical Hand Nail Studio Preview"
            className="h-full w-full cursor-grab active:cursor-grabbing"
          />
          {loadingModel && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-ivory/40 backdrop-blur-[2px]">
              <span className="rounded-full border border-hairline bg-cashmere/90 px-4 py-1.5 text-[11px] font-semibold tracking-[0.16em] text-espresso uppercase">
                Loading 3D Hand Model…
              </span>
            </div>
          )}
        </>
      )}
    </div>
  );
}
