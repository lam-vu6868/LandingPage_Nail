"use client";

import { ArrowDownRight, CalendarCheck, Sparkles } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";
import { useLanguage } from "@/i18n/LanguageContext";

export function HeroSection() {
  const { t } = useLanguage();

  return (
    <section
      id="top"
      className="relative flex min-h-[92vh] items-center pt-24 pb-16 sm:min-h-screen sm:pt-28 sm:pb-20"
    >
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-end gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Editorial Column */}
          <div className="lg:col-span-7">
            <div className="js-hero-fade mb-5 inline-flex items-center gap-2 rounded-full border border-champagne/40 bg-cashmere/80 px-3.5 py-1.5 backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5 text-champagne-deep" />
              <span className="text-[11px] font-semibold tracking-[0.2em] text-taupe uppercase">
                {t.hero.eyebrow}
              </span>
            </div>

            <h1 className="font-serif text-[2.75rem] leading-[1.06] font-medium tracking-[-0.01em] text-espresso sm:text-6xl lg:text-[4.35rem]">
              <span className="block overflow-hidden pb-1">
                <span className="js-hero-line block">{t.hero.headlineLine1}</span>
              </span>
              <span className="block overflow-hidden pb-1">
                <span className="js-hero-line block">{t.hero.headlineLine2}</span>
              </span>
              <span className="block overflow-hidden pb-2">
                <span className="js-hero-line block italic text-champagne-deep">
                  {t.hero.headlineAccent}
                </span>
              </span>
            </h1>

            <p className="js-hero-fade mt-6 max-w-xl text-base leading-relaxed text-taupe sm:text-lg">
              {t.hero.subtitle}
            </p>

            {/* Dual CTA */}
            <div className="js-hero-fade mt-8 flex flex-col gap-3.5 sm:flex-row sm:items-center">
              <a
                href="#booking"
                className="group inline-flex items-center justify-center gap-2.5 rounded-full bg-espresso px-7 py-4 text-xs font-semibold tracking-[0.14em] text-cashmere uppercase shadow-lg shadow-espresso/10 transition-all duration-300 hover:bg-champagne-deep active:scale-[0.97]"
              >
                <CalendarCheck className="h-4 w-4 transition-transform group-hover:scale-110" />
                {t.hero.ctaPrimary}
              </a>

              <a
                href="#services"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-espresso/20 bg-cashmere/75 px-7 py-4 text-xs font-semibold tracking-[0.14em] text-espresso uppercase backdrop-blur-sm transition-all duration-300 hover:border-champagne hover:bg-ivory/90"
              >
                {t.hero.ctaSecondary}
                <ArrowDownRight className="h-4 w-4 text-champagne-deep" />
              </a>
            </div>

            {/* Social Proof Strip */}
            <div className="js-hero-fade mt-12 grid grid-cols-3 gap-4 border-t border-hairline/90 pt-6 sm:max-w-lg sm:gap-6">
              {t.hero.trustItems.map((item) => (
                <div key={item.label}>
                  <p className="font-serif text-2xl font-semibold text-espresso sm:text-3xl">
                    {item.value}
                  </p>
                  <p className="mt-1 text-xs leading-snug text-taupe">{item.label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Right Floating Atelier Card (lets the 3D Pearl/Gold sculpture breathe behind & around it) */}
          <div className="js-hero-fade lg:col-span-5">
            <div className="relative overflow-hidden rounded-3xl border border-hairline/90 bg-cashmere/72 p-6 shadow-xl shadow-espresso/5 backdrop-blur-md sm:p-8">
              <div className="flex items-center justify-between border-b border-hairline/80 pb-4">
                <span className="text-[11px] font-semibold tracking-[0.22em] text-champagne-deep uppercase">
                  {SITE_CONFIG.fullName}
                </span>
                <span className="rounded-full bg-ivory px-3 py-1 text-[11px] font-medium text-espresso">
                  {SITE_CONFIG.openingHours.display}
                </span>
              </div>

              {/* Artistic Macro Nail Silhouette Plate */}
              <div className="my-6 flex items-center justify-center rounded-2xl bg-gradient-to-br from-ivory via-cashmere to-sand/80 p-6">
                <svg
                  viewBox="0 0 260 160"
                  className="h-36 w-full max-w-[260px]"
                  role="img"
                  aria-label="LUMIÈRE Quiet Luxury Nail Silhouette"
                >
                  <defs>
                    <linearGradient id="nailPearl" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#FFFDFB" />
                      <stop offset="48%" stopColor="#F0E1D4" />
                      <stop offset="100%" stopColor="#D7B79E" />
                    </linearGradient>
                    <linearGradient id="nailRose" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#FAF1EC" />
                      <stop offset="55%" stopColor="#E4C1B6" />
                      <stop offset="100%" stopColor="#C9988A" />
                    </linearGradient>
                    <linearGradient id="goldLine" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#DFC097" />
                      <stop offset="50%" stopColor="#C69C6D" />
                      <stop offset="100%" stopColor="#A67C4E" />
                    </linearGradient>
                  </defs>
                  {/* Delicate gold orbit */}
                  <ellipse
                    cx="130"
                    cy="84"
                    rx="108"
                    ry="42"
                    fill="none"
                    stroke="url(#goldLine)"
                    strokeWidth="0.9"
                    strokeOpacity="0.6"
                    transform="rotate(-10 130 84)"
                  />
                  {/* Three sculpted almond nail swatches */}
                  <rect x="64" y="42" width="32" height="78" rx="16" fill="url(#nailRose)" />
                  <path
                    d="M72 58 Q80 50 88 58"
                    fill="none"
                    stroke="#FFFFFF"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeOpacity="0.85"
                  />
                  <rect x="114" y="26" width="34" height="92" rx="17" fill="url(#nailPearl)" />
                  <ellipse cx="126" cy="54" rx="4.5" ry="18" fill="#FFFFFF" fillOpacity="0.48" />
                  <rect x="166" y="46" width="32" height="74" rx="16" fill="url(#nailRose)" fillOpacity="0.88" />
                  <path
                    d="M172 104 Q182 82 192 66"
                    fill="none"
                    stroke="url(#goldLine)"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                  />
                </svg>
              </div>

              <div className="space-y-2">
                <p className="font-serif text-xl font-semibold text-espresso">
                  {t.hero.featuredNoteTitle}
                </p>
                <p className="text-sm leading-relaxed text-taupe">{t.hero.featuredNoteDesc}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Scroll Hint */}
        <div className="js-hero-fade mt-12 hidden items-center gap-3 text-xs tracking-[0.2em] text-taupe uppercase sm:flex">
          <span className="h-px w-10 bg-champagne" />
          <span>{t.hero.scrollHint}</span>
        </div>
      </div>
    </section>
  );
}
