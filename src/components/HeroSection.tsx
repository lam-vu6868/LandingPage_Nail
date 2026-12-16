"use client";

import { ArrowDownRight, CalendarCheck, Sparkles } from "lucide-react";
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

          {/* Right side intentionally left open so the persistent 3D Pearl/Gold sculpture breathes unobstructed */}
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
