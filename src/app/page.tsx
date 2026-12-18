"use client";

import { useState } from "react";
import { SmoothScrollAndMotion, smoothScrollTo } from "@/components/SmoothScrollAndMotion";
import { IntroArchReveal } from "@/components/IntroArchReveal";
import { Navbar } from "@/components/Navbar";
import { HeroSection } from "@/components/HeroSection";
import { ServicesPricingSection } from "@/components/ServicesPricingSection";
import { NailStudioSection } from "@/components/NailStudioSection";
import { RitualSection } from "@/components/RitualSection";
import { GallerySection } from "@/components/GallerySection";
import { BookingSection } from "@/components/BookingSection";
import { Footer } from "@/components/Footer";
import { FloatingContactButtons } from "@/components/FloatingContactButtons";

export default function HomePage() {
  const [prefill, setPrefill] = useState<{
    service?: string;
    notes?: string;
    tick: number;
  }>({ tick: 0 });

  const scrollToBooking = () => {
    smoothScrollTo("#booking", -76);
  };

  const handleSelectService = (serviceName: string) => {
    setPrefill((prev) => ({
      service: serviceName,
      notes: undefined,
      tick: prev.tick + 1,
    }));
    scrollToBooking();
  };

  const handleSelectLook = (lookTitle: string, serviceHint: string) => {
    setPrefill((prev) => ({
      service: serviceHint,
      notes: `Mẫu tham khảo: ${lookTitle}`,
      tick: prev.tick + 1,
    }));
    scrollToBooking();
  };

  const handleBookCustomDesign = (summaryNote: string, serviceHint: string) => {
    setPrefill((prev) => ({
      service: serviceHint,
      notes: summaryNote,
      tick: prev.tick + 1,
    }));
    scrollToBooking();
  };

  return (
    <div className="relative min-h-screen">
      {/* Intro: Atelier Arch Window Reveal (chỉ phát 1 lần mỗi phiên, tắt khi reduced-motion) */}
      <IntroArchReveal />

      {/* Layer 0: Persistent 3D WebGL Canvas + Cashmere fallback backdrop + Lenis/GSAP engine */}
      <SmoothScrollAndMotion />

      {/* Layer 10: HTML Overlay (scroll container) */}
      <div className="relative z-10">
        <Navbar />
        <main>
          <HeroSection />
          <ServicesPricingSection onSelectService={handleSelectService} />
          <NailStudioSection onBookCustomDesign={handleBookCustomDesign} />
          <RitualSection />
          <GallerySection onSelectLook={handleSelectLook} />
          <BookingSection
            prefillService={prefill.service}
            prefillNotes={prefill.notes}
            prefillTick={prefill.tick}
          />
        </main>
        <Footer />
      </div>

      {/* Floating Zalo + Hotline */}
      <FloatingContactButtons />
    </div>
  );
}
