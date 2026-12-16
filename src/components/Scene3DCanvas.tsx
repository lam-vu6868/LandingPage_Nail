"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";

export interface Scene3DProps {
  scrollProgressRef: React.MutableRefObject<number>;
}

/**
 * TẦNG 1 & TẦNG 2 (BƯỚC 1.6):
 * - Mẫu ①: Scroll-driven 3D scene cố định toàn màn hình (fixed inset-0 z-0 pointer-events-none).
 * - Tách chunk bằng dynamic import('three'), chỉ khởi tạo sau First Paint để không chặn hiển thị ban đầu.
 * - Đồng bộ trong CÙNG 1 GSAP ticker với Lenis (KHÔNG tạo requestAnimationFrame riêng).
 * - DPR <= 2 (desktop) / <= 1.5 (mobile hoặc CPU <= 4 nhân), draw calls ~9 (< 100).
 * - Fallback an toàn khi WebGL lỗi/mất context hoặc bật prefers-reduced-motion.
 */
export default function Scene3DCanvas({ scrollProgressRef }: Scene3DProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [webglVisible, setWebglVisible] = useState(true);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let cancelled = false;
    let cleanupFn: (() => void) | null = null;

    const initScene = async () => {
      try {
        const THREE = await import("three");
        if (cancelled || !canvas) return;

        const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const isMobile = window.innerWidth < 800;
        const lowCore =
          typeof navigator.hardwareConcurrency === "number" &&
          navigator.hardwareConcurrency <= 4;
        const isLite = isMobile || lowCore;

        let renderer: InstanceType<typeof THREE.WebGLRenderer>;
        try {
          renderer = new THREE.WebGLRenderer({
            canvas,
            alpha: true,
            antialias: !isLite,
            powerPreference: isLite ? "low-power" : "high-performance",
            depth: true,
            stencil: false,
          });
        } catch {
          setWebglVisible(false);
          return;
        }

        const maxDpr = isLite ? 1.5 : 2;
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
        renderer.setSize(window.innerWidth, window.innerHeight, false);
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.08;

        const scene = new THREE.Scene();

        const camera = new THREE.PerspectiveCamera(
          38,
          window.innerWidth / window.innerHeight,
          0.1,
          50
        );
        camera.position.set(0, 0.15, isMobile ? 7.2 : 5.8);

        // Ánh sáng ấm theo bảng màu Quiet Luxury Editorial
        const ambientLight = new THREE.AmbientLight(0xfaf7f2, 1.35);
        scene.add(ambientLight);

        const keyLight = new THREE.DirectionalLight(0xfff1dc, 2.1);
        keyLight.position.set(4.5, 5.5, 5);
        scene.add(keyLight);

        const rimLight = new THREE.PointLight(0xd8a48f, 3.2, 18);
        rimLight.position.set(-3.5, -1.5, 3.2);
        scene.add(rimLight);

        const fillLight = new THREE.PointLight(0xe8d5bf, 1.6, 16);
        fillLight.position.set(3.2, -2.5, 2.2);
        scene.add(fillLight);

        // Nhóm điêu khắc trung tâm (Procedural Luxury Sculpture: 0 kB GLB, ~9 draw calls)
        const sculptureGroup = new THREE.Group();
        sculptureGroup.position.set(isMobile ? 0.1 : 1.55, isMobile ? 0.45 : 0.05, 0);
        scene.add(sculptureGroup);

        const segs = isLite ? 28 : 48;

        // 1. Giọt sơn gel ngọc trai (Pearl Gel Droplet)
        const dropletGeo = new THREE.SphereGeometry(0.92, segs, segs);
        dropletGeo.scale(0.88, 1.24, 0.88);
        const dropletMat = new THREE.MeshPhysicalMaterial({
          color: 0xf4ebe1,
          roughness: 0.14,
          metalness: 0.08,
          clearcoat: 1.0,
          clearcoatRoughness: 0.08,
          reflectivity: 0.9,
          transparent: true,
          opacity: 0.94,
        });
        const dropletMesh = new THREE.Mesh(dropletGeo, dropletMat);
        sculptureGroup.add(dropletMesh);

        // 2. Vòng vàng Champagne mảnh (Champagne Gold Halo Ring)
        const ringGeo = new THREE.TorusGeometry(1.48, 0.032, isLite ? 12 : 20, isLite ? 64 : 110);
        const ringMat = new THREE.MeshStandardMaterial({
          color: 0xc69c6d,
          roughness: 0.24,
          metalness: 0.88,
          transparent: true,
          opacity: 0.85,
        });
        const ringMesh = new THREE.Mesh(ringGeo, ringMat);
        ringMesh.rotation.set(Math.PI * 0.36, -Math.PI * 0.14, 0.2);
        sculptureGroup.add(ringMesh);

        // 3. Vòng ngọc trai thứ hai xoay lệch trục
        const ring2Geo = new THREE.TorusGeometry(1.88, 0.016, isLite ? 10 : 16, isLite ? 56 : 96);
        const ring2Mat = new THREE.MeshStandardMaterial({
          color: 0xd9b89c,
          roughness: 0.3,
          metalness: 0.72,
          transparent: true,
          opacity: 0.55,
        });
        const ring2Mesh = new THREE.Mesh(ring2Geo, ring2Mat);
        ring2Mesh.rotation.set(-Math.PI * 0.28, Math.PI * 0.22, -0.35);
        sculptureGroup.add(ring2Mesh);

        // 4. Các viên cầu thủy tinh mờ (Frosted Rose & Cashmere Orbs)
        const orbGeo = new THREE.SphereGeometry(0.28, isLite ? 18 : 28, isLite ? 18 : 28);
        const orbRoseMat = new THREE.MeshPhysicalMaterial({
          color: 0xd8a89a,
          roughness: 0.22,
          metalness: 0.12,
          clearcoat: 0.85,
          transparent: true,
          opacity: 0.82,
        });
        const orb1 = new THREE.Mesh(orbGeo, orbRoseMat);
        orb1.position.set(-1.18, 0.78, 0.45);
        sculptureGroup.add(orb1);

        const orb2 = new THREE.Mesh(orbGeo, dropletMat);
        orb2.scale.setScalar(0.65);
        orb2.position.set(1.15, -0.82, 0.35);
        sculptureGroup.add(orb2);

        const orb3 = new THREE.Mesh(orbGeo, ringMat);
        orb3.scale.setScalar(0.36);
        orb3.position.set(0.76, 1.05, -0.45);
        sculptureGroup.add(orb3);

        // 5. Hạt bụi vàng ánh kim siêu mịn (60 desktop / 20 mobile)
        const particleCount = isLite ? 20 : 60;
        const positions = new Float32Array(particleCount * 3);
        for (let i = 0; i < particleCount; i++) {
          positions[i * 3] = (Math.random() - 0.5) * 8.5;
          positions[i * 3 + 1] = (Math.random() - 0.5) * 6.5;
          positions[i * 3 + 2] = (Math.random() - 0.5) * 3.5;
        }
        const particlesGeo = new THREE.BufferGeometry();
        particlesGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
        const particlesMat = new THREE.PointsMaterial({
          color: 0xc69c6d,
          size: isLite ? 0.045 : 0.035,
          transparent: true,
          opacity: 0.45,
          depthWrite: false,
        });
        const particles = new THREE.Points(particlesGeo, particlesMat);
        scene.add(particles);

        // Con trỏ chuột (chỉ bật trên desktop & khi không bật reducedMotion)
        const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
        const onPointerMove = (e: PointerEvent) => {
          pointer.targetX = (e.clientX / window.innerWidth - 0.5) * 2;
          pointer.targetY = -(e.clientY / window.innerHeight - 0.5) * 2;
        };
        if (!isLite && !reducedMotion) {
          window.addEventListener("pointermove", onPointerMove, { passive: true });
        }

        const onContextLost = (event: Event) => {
          event.preventDefault();
          setWebglVisible(false);
        };
        canvas.addEventListener("webglcontextlost", onContextLost, false);

        const onResize = () => {
          const w = window.innerWidth;
          const h = window.innerHeight;
          const mobileNow = w < 800;
          camera.aspect = w / h;
          camera.position.z = mobileNow ? 7.2 : 5.8;
          camera.updateProjectionMatrix();
          renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobileNow ? 1.5 : 2));
          renderer.setSize(w, h, false);
          if (reducedMotion) {
            renderer.render(scene, camera);
          }
        };
        window.addEventListener("resize", onResize, { passive: true });

        // Nếu prefers-reduced-motion: render đúng 1 frame tĩnh của Hero rồi dừng
        if (reducedMotion) {
          renderer.render(scene, camera);
          cleanupFn = () => {
            window.removeEventListener("resize", onResize);
            canvas.removeEventListener("webglcontextlost", onContextLost);
            dropletGeo.dispose();
            dropletMat.dispose();
            ringGeo.dispose();
            ringMat.dispose();
            ring2Geo.dispose();
            ring2Mat.dispose();
            orbGeo.dispose();
            orbRoseMat.dispose();
            particlesGeo.dispose();
            particlesMat.dispose();
            renderer.dispose();
          };
          return;
        }

        // Render đồng bộ trong CÙNG 1 GSAP ticker với Lenis (0 frame lag)
        const renderTick = (time: number) => {
          if (document.hidden) return;

          const p = Math.min(Math.max(scrollProgressRef.current, 0), 1);
          const mobileNow = window.innerWidth < 800;

          pointer.x += (pointer.targetX - pointer.x) * 0.05;
          pointer.y += (pointer.targetY - pointer.y) * 0.05;

          // 4 chặng chuyển cảnh mượt theo scroll progress (0 → 1)
          const baseX = mobileNow ? 0.08 : 1.55 - Math.sin(p * Math.PI * 1.15) * 2.55;
          const baseY = mobileNow ? 0.35 - p * 0.7 : 0.1 - p * 0.45 + Math.sin(time * 0.7) * 0.08;
          const baseZ = p > 0.78 ? -((p - 0.78) / 0.22) * 1.9 : Math.sin(p * Math.PI) * 0.45;

          sculptureGroup.position.x = baseX + pointer.x * 0.18;
          sculptureGroup.position.y = baseY + pointer.y * 0.12;
          sculptureGroup.position.z = baseZ;

          sculptureGroup.rotation.y = time * 0.18 + p * Math.PI * 1.65 + pointer.x * 0.22;
          sculptureGroup.rotation.x = Math.sin(time * 0.25) * 0.12 + p * 0.55 - pointer.y * 0.14;

          ringMesh.rotation.z = 0.2 + time * 0.14 + p * 1.4;
          ring2Mesh.rotation.x = -Math.PI * 0.28 + time * 0.11 - p * 1.2;

          orb1.position.y = 0.78 + Math.sin(time * 0.9) * 0.12;
          orb2.position.y = -0.82 + Math.cos(time * 0.8) * 0.1;

          rimLight.position.x = -3.5 + p * 6.5;
          rimLight.position.y = -1.5 + Math.sin(p * Math.PI) * 3.0;

          particles.rotation.y = time * 0.03 + p * 0.5;

          // Giảm nhẹ opacity khi vào khu vực Form Đặt Lịch (80%–100%) và dịu hơn trên mobile để chữ sắc nét
          const fadeTail = p > 0.75 ? Math.max(0.24, 1 - ((p - 0.75) / 0.25) * 0.7) : 1;
          dropletMat.opacity = (mobileNow ? 0.26 : 0.9) * fadeTail;
          ringMat.opacity = (mobileNow ? 0.24 : 0.84) * fadeTail;
          ring2Mat.opacity = (mobileNow ? 0.16 : 0.52) * fadeTail;
          orbRoseMat.opacity = (mobileNow ? 0.22 : 0.8) * fadeTail;
          particlesMat.opacity = (mobileNow ? 0.22 : 0.42) * fadeTail;

          renderer.render(scene, camera);
        };

        gsap.ticker.add(renderTick);

        cleanupFn = () => {
          gsap.ticker.remove(renderTick);
          window.removeEventListener("pointermove", onPointerMove);
          window.removeEventListener("resize", onResize);
          canvas.removeEventListener("webglcontextlost", onContextLost);
          dropletGeo.dispose();
          dropletMat.dispose();
          ringGeo.dispose();
          ringMat.dispose();
          ring2Geo.dispose();
          ring2Mat.dispose();
          orbGeo.dispose();
          orbRoseMat.dispose();
          particlesGeo.dispose();
          particlesMat.dispose();
          renderer.dispose();
        };
      } catch {
        setWebglVisible(false);
      }
    };

    // Không chặn First Paint: đợi trình duyệt rảnh sau hydration mới tải & khởi tạo WebGL
    let idleId: number | null = null;
    let timeoutId: ReturnType<typeof setTimeout> | null = null;

    if (typeof window !== "undefined" && typeof window.requestIdleCallback === "function") {
      idleId = window.requestIdleCallback(
        () => {
          void initScene();
        },
        { timeout: 900 }
      );
    } else {
      timeoutId = setTimeout(() => {
        void initScene();
      }, 250);
    }

    return () => {
      cancelled = true;
      if (idleId !== null && typeof window.cancelIdleCallback === "function") {
        window.cancelIdleCallback(idleId);
      }
      if (timeoutId !== null) {
        clearTimeout(timeoutId);
      }
      cleanupFn?.();
    };
  }, [scrollProgressRef]);

  if (!webglVisible) {
    return null;
  }

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full opacity-95 transition-opacity duration-700"
    />
  );
}
