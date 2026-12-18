"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { SITE_CONFIG } from "@/config/site";
import { useLanguage } from "@/i18n/LanguageContext";

const SESSION_KEY = "lumiere_intro_arch_seen_v1";

/**
 * Phương án 3 — Atelier Arch Reveal (Mở khung vòm cửa sổ từ tâm ra toàn màn hình)
 * - Dùng SVG mask + GPU transform scale() chạy mượt 60fps bằng GSAP.
 * - Hé lộ trực tiếp khối 3D & không gian Hero xuyên qua khung vòm trước khi bung toàn màn hình.
 * - Tự bỏ qua khi bật prefers-reduced-motion, chỉ phát 1 lần mỗi phiên (sessionStorage), có nút Skip.
 */
export function IntroArchReveal() {
  const { locale } = useLanguage();
  const [visible, setVisible] = useState(true);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const archGroupRef = useRef<HTMLDivElement | null>(null);
  const titleRef = useRef<HTMLDivElement | null>(null);
  const lineRef = useRef<HTMLDivElement | null>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);

  const finishIntro = () => {
    try {
      window.sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      // Ignore storage errors
    }
    document.body.style.overflow = "";
    setVisible(false);
  };

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let alreadySeen = false;
    try {
      alreadySeen = window.sessionStorage.getItem(SESSION_KEY) === "1";
    } catch {
      alreadySeen = false;
    }

    if (reducedMotion || alreadySeen) {
      setVisible(false);
      return;
    }

    document.body.style.overflow = "hidden";

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: finishIntro,
      });
      tlRef.current = tl;

      // 1. Hiện nhẹ khung vòm & logo thương hiệu (0.0s -> 0.7s)
      tl.fromTo(
        ".js-intro-word",
        { yPercent: 110, autoAlpha: 0 },
        { yPercent: 0, autoAlpha: 1, duration: 0.6, stagger: 0.1, ease: "power3.out" },
        0.08
      )
        .fromTo(
          lineRef.current,
          { scaleX: 0 },
          { scaleX: 1, duration: 0.65, ease: "power2.inOut" },
          0.18
        )
        // 2. Nhấc nhẹ logo tan đi (0.8s -> 1.1s)
        .to(
          titleRef.current,
          { y: -18, autoAlpha: 0, duration: 0.34, ease: "power2.in" },
          0.85
        )
        // 3. Bung khung vòm cửa sổ từ giữa ra toàn màn hình bằng GPU transform scale (0.95s -> 1.95s)
        .to(
          archGroupRef.current,
          {
            scale: 12.5,
            duration: 1.05,
            ease: "expo.inOut",
          },
          0.95
        )
        .to(
          rootRef.current,
          {
            autoAlpha: 0,
            duration: 0.28,
            ease: "power2.out",
          },
          1.72
        );
    }, rootRef);

    return () => {
      tlRef.current?.kill();
      ctx.revert();
      document.body.style.overflow = "";
    };
  }, []);

  if (!visible) return null;

  const handleSkip = () => {
    tlRef.current?.kill();
    finishIntro();
  };

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden"
    >
      {/* Scaling Arch Mask Layer (GPU transform-only) */}
      <div
        ref={archGroupRef}
        className="pointer-events-none absolute inset-0 flex items-center justify-center will-change-transform"
        style={{ transformOrigin: "50% 50%" }}
      >
        <svg
          viewBox="0 0 1000 1000"
          preserveAspectRatio="xMidYMid slice"
          className="h-[120vmax] w-[120vmax] shrink-0"
        >
          <defs>
            <mask id="atelier-arch-cutout">
              {/* Vùng trắng = hiển thị màn nền tối; vùng đen = khoét trong suốt hình vòm */}
              <rect x="0" y="0" width="1000" height="1000" fill="white" />
              <path
                d="M 412 638 L 412 458 A 88 88 0 0 1 588 458 L 588 638 Z"
                fill="black"
              />
            </mask>
          </defs>

          {/* Màn phủ Deep Espresso khoét rỗng khung vòm ở giữa */}
          <rect
            x="0"
            y="0"
            width="1000"
            height="1000"
            fill="#2C221E"
            mask="url(#atelier-arch-cutout)"
          />

          {/* Viền chỉ vàng Champagne Gold mảnh ôm sát khung vòm */}
          <path
            d="M 412 638 L 412 458 A 88 88 0 0 1 588 458 L 588 638 Z"
            fill="none"
            stroke="#C69C6D"
            strokeWidth="1.6"
            strokeOpacity="0.82"
          />

          {/* Viền vòm ngoài mảnh tạo chiều sâu kiến trúc Atelier */}
          <path
            d="M 398 650 L 398 458 A 102 102 0 0 1 602 458 L 602 650 Z"
            fill="none"
            stroke="#C69C6D"
            strokeWidth="0.7"
            strokeOpacity="0.35"
          />
        </svg>
      </div>

      {/* Centered Brand Title & Champagne Progress Hairline */}
      <div
        ref={titleRef}
        className="pointer-events-none relative z-10 flex flex-col items-center text-center"
      >
        <div className="overflow-hidden pb-1">
          <p className="js-intro-word font-serif text-3xl font-medium tracking-[0.26em] text-espresso drop-shadow-[0_2px_12px_rgba(250,247,242,0.9)] sm:text-4xl">
            {SITE_CONFIG.brandName}
          </p>
        </div>

        <div className="overflow-hidden">
          <p className="js-intro-word mt-1 text-[10px] font-semibold tracking-[0.34em] text-champagne-deep uppercase">
            {SITE_CONFIG.brandTagline}
          </p>
        </div>

        <div className="mt-4 h-[1.5px] w-24 overflow-hidden bg-espresso/20">
          <div
            ref={lineRef}
            className="h-full w-full origin-left bg-gradient-to-r from-champagne via-rose-clay to-champagne"
          />
        </div>
      </div>

      {/* Subtle Skip Button */}
      <button
        type="button"
        onClick={handleSkip}
        className="absolute right-5 bottom-5 z-20 rounded-full border border-champagne/40 bg-espresso/70 px-4 py-1.5 text-[11px] font-medium tracking-[0.18em] text-cashmere/85 uppercase backdrop-blur-sm transition-colors hover:border-champagne hover:text-cashmere"
      >
        {locale === "vi" ? "Bỏ qua" : "Skip"}
      </button>
    </div>
  );
}
