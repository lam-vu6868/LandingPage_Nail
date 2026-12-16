"use client";

import { useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

const Scene3DCanvas = dynamic(() => import("./Scene3DCanvas"), {
  ssr: false,
});

gsap.registerPlugin(ScrollTrigger);

let activeLenis: Lenis | null = null;

/**
 * Cuộn mượt tới section bất kỳ thông qua chính instance Lenis (không bị xung đột rAF).
 * Tự fallback về scrollIntoView khi bật prefers-reduced-motion.
 */
export function smoothScrollTo(selector: string, offset = -76) {
  const el = document.querySelector<HTMLElement>(selector);
  if (!el) return;

  if (activeLenis) {
    activeLenis.scrollTo(el, { offset, duration: 1.1 });
  } else {
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

export function SmoothScrollAndMotion() {
  const scrollProgressRef = useRef<number>(0);

  useEffect(() => {
    ScrollTrigger.config({
      ignoreMobileResize: true,
      limitCallbacks: true,
    });

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // 1. Lenis v1+ (package `lenis`, autoRaf: false, syncTouch: true, respectReducedMotion: true)
    let lenis: Lenis | null = null;
    let tickerCallback: ((time: number) => void) | null = null;

    if (!prefersReducedMotion) {
      lenis = new Lenis({
        autoRaf: false,
        lerp: 0.1,
        smoothWheel: true,
        syncTouch: true,
        anchors: { offset: -76 },
        respectReducedMotion: true,
      });
      activeLenis = lenis;

      lenis.on("scroll", ScrollTrigger.update);

      tickerCallback = (time: number) => {
        lenis?.raf(time * 1000);
      };
      gsap.ticker.add(tickerCallback);
      gsap.ticker.lagSmoothing(0);
    }

    // 2. Khởi tạo toàn bộ animation GSAP sau khi font tải xong (document.fonts.ready)
    let mm: gsap.MatchMedia | null = null;
    let isDisposed = false;

    const setupAnimations = () => {
      if (isDisposed) return;

      mm = gsap.matchMedia();

      mm.add(
        {
          isDesktop: "(min-width: 800px)",
          isMobile: "(max-width: 799px)",
          reduceMotion: "(prefers-reduced-motion: reduce)",
        },
        (context) => {
          const { isDesktop, reduceMotion } = context.conditions as {
            isDesktop: boolean;
            isMobile: boolean;
            reduceMotion: boolean;
          };

          // Theo dõi tổng tiến độ cuộn (0 → 1) cho Scene 3D đọc trong cùng GSAP ticker
          ScrollTrigger.create({
            trigger: document.documentElement,
            start: "top top",
            end: "bottom bottom",
            scrub: true,
            onUpdate: (self) => {
              scrollProgressRef.current = self.progress;
            },
          });

          // Pattern 1: Hero Entrance (mask reveal + autoAlpha chống FOUC)
          const heroLines = gsap.utils.toArray<HTMLElement>(".js-hero-line");
          const heroFadeItems = gsap.utils.toArray<HTMLElement>(".js-hero-fade");

          if (reduceMotion) {
            gsap.set([...heroLines, ...heroFadeItems], { autoAlpha: 1, yPercent: 0, y: 0 });
          } else {
            const heroTl = gsap.timeline({ defaults: { ease: "power3.out" } });
            if (heroLines.length > 0) {
              heroTl.fromTo(
                heroLines,
                { yPercent: 110, autoAlpha: 0 },
                { yPercent: 0, autoAlpha: 1, duration: 0.95, stagger: 0.12 }
              );
            }
            if (heroFadeItems.length > 0) {
              heroTl.fromTo(
                heroFadeItems,
                { y: 24, autoAlpha: 0 },
                { y: 0, autoAlpha: 1, duration: 0.75, stagger: 0.1 },
                "-=0.45"
              );
            }
          }

          // Pattern 2: Scroll-triggered Reveals (tiêu đề & thẻ nội dung)
          const revealTexts = gsap.utils.toArray<HTMLElement>(".js-reveal-text");
          revealTexts.forEach((el) => {
            if (reduceMotion) {
              gsap.set(el, { autoAlpha: 1, yPercent: 0 });
              return;
            }
            gsap.fromTo(
              el,
              { yPercent: 105, autoAlpha: 0 },
              {
                yPercent: 0,
                autoAlpha: 1,
                duration: 0.85,
                ease: "power3.out",
                scrollTrigger: {
                  trigger: el.parentElement || el,
                  start: "top 86%",
                  once: true,
                },
              }
            );
          });

          const revealCards = gsap.utils.toArray<HTMLElement>(".js-reveal-card");
          revealCards.forEach((card, index) => {
            if (reduceMotion) {
              gsap.set(card, { autoAlpha: 1, y: 0 });
              return;
            }
            gsap.fromTo(
              card,
              { y: 28, autoAlpha: 0 },
              {
                y: 0,
                autoAlpha: 1,
                duration: 0.7,
                delay: (index % 3) * 0.07,
                ease: "power2.out",
                scrollTrigger: {
                  trigger: card,
                  start: "top 88%",
                  once: true,
                },
              }
            );
          });

          // Pattern 3: Parallax Depth (CHỈ animate transform trên desktop, tắt trên mobile/reduced-motion)
          if (isDesktop && !reduceMotion) {
            const parallaxItems = gsap.utils.toArray<HTMLElement>(".js-parallax");
            parallaxItems.forEach((el) => {
              const speed = Number(el.dataset.speed ?? "8");
              gsap.fromTo(
                el,
                { yPercent: -speed },
                {
                  yPercent: speed,
                  ease: "none",
                  scrollTrigger: {
                    trigger: el,
                    start: "top bottom",
                    end: "bottom top",
                    scrub: true,
                  },
                }
              );
            });
          }

          // Pattern 4: Pinned Section ("The Ritual") — giới hạn 1.6× viewport height trên desktop
          // Lưu ý từ Context7 ScrollTrigger pin docs: KHÔNG animate trực tiếp phần tử bị pin, chỉ animate phần tử con.
          const ritualWrapper = document.querySelector<HTMLElement>(".js-ritual-pin");
          const ritualPanels = gsap.utils.toArray<HTMLElement>(".js-ritual-panel");
          const ritualDots = gsap.utils.toArray<HTMLElement>(".js-ritual-dot");

          if (ritualWrapper && ritualPanels.length > 0 && isDesktop && !reduceMotion) {
            gsap.set(ritualPanels, { autoAlpha: 0.28, y: 18, scale: 0.98 });
            gsap.set(ritualPanels[0], { autoAlpha: 1, y: 0, scale: 1 });

            const pinTl = gsap.timeline({
              scrollTrigger: {
                trigger: ritualWrapper,
                start: "top top",
                end: "+=160%",
                pin: true,
                scrub: 0.6,
                anticipatePin: 1,
                onUpdate: (self) => {
                  const activeIndex = Math.min(
                    ritualPanels.length - 1,
                    Math.floor(self.progress * ritualPanels.length)
                  );
                  ritualDots.forEach((dot, idx) => {
                    dot.dataset.active = idx === activeIndex ? "true" : "false";
                  });
                },
              },
            });

            ritualPanels.forEach((panel, idx) => {
              if (idx === 0) return;
              const prev = ritualPanels[idx - 1];
              pinTl
                .to(prev, { autoAlpha: 0.32, y: -12, scale: 0.98, duration: 0.5 }, idx - 0.5)
                .to(panel, { autoAlpha: 1, y: 0, scale: 1, duration: 0.5 }, idx - 0.5);
            });
          }
        }
      );

      ScrollTrigger.refresh();
    };

    if (typeof document !== "undefined" && document.fonts?.ready) {
      document.fonts.ready.then(setupAnimations);
    } else {
      setupAnimations();
    }

    return () => {
      isDisposed = true;
      mm?.revert();
      if (tickerCallback) {
        gsap.ticker.remove(tickerCallback);
      }
      if (activeLenis === lenis) {
        activeLenis = null;
      }
      lenis?.destroy();
    };
  }, []);

  return (
    <>
      {/* Nền fallback cashmere/champagne luôn có sẵn trước First Paint */}
      <div
        aria-hidden="true"
        className="editorial-backdrop paper-grain pointer-events-none fixed inset-0 z-0"
      />
      <Scene3DCanvas scrollProgressRef={scrollProgressRef} />
    </>
  );
}
