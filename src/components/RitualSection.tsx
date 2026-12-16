"use client";

import { useLanguage } from "@/i18n/LanguageContext";

/**
 * Pattern 4 (BƯỚC 1.5): Pinned section trên desktop (>= 800px) dài 1.6× viewport height.
 * Trên mobile (< 800px), tự động hiển thị dạng danh sách dọc mượt mà, không pin.
 */
export function RitualSection() {
  const { t } = useLanguage();

  return (
    <section
      id="ritual"
      className="js-ritual-pin relative border-y border-hairline/80 bg-ivory/65 py-20 backdrop-blur-sm sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
          {/* Left Intro Column */}
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold tracking-[0.24em] text-champagne-deep uppercase">
              {t.ritual.eyebrow}
            </p>
            <div className="mt-3 overflow-hidden pb-1">
              <h2 className="js-reveal-text font-serif text-4xl leading-tight font-medium text-espresso sm:text-5xl">
                {t.ritual.title}
              </h2>
            </div>
            <p className="mt-4 text-base leading-relaxed text-taupe">{t.ritual.subtitle}</p>

            {/* Step Indicator Dots (desktop progress feedback) */}
            <div className="mt-8 hidden items-center gap-3 lg:flex" aria-hidden="true">
              {t.ritual.steps.map((step, idx) => (
                <div
                  key={step.number}
                  data-active={idx === 0 ? "true" : "false"}
                  className="js-ritual-dot flex items-center gap-2 rounded-full border border-hairline bg-cashmere/80 px-3.5 py-1.5 text-xs font-semibold text-taupe transition-all data-[active=true]:border-champagne data-[active=true]:bg-espresso data-[active=true]:text-cashmere"
                >
                  <span>{step.number}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right Steps Column */}
          <div className="space-y-5 lg:col-span-7">
            {t.ritual.steps.map((step) => (
              <div
                key={step.number}
                className="js-ritual-panel rounded-2xl border border-hairline bg-cashmere/90 p-6 shadow-sm sm:p-7"
              >
                <div className="flex items-center gap-3">
                  <span className="font-serif text-3xl font-semibold text-champagne-deep">
                    {step.number}
                  </span>
                  <span className="h-px w-8 bg-hairline" />
                  <span className="text-xs font-semibold tracking-[0.18em] text-taupe uppercase">
                    {step.subtitle}
                  </span>
                </div>

                <h3 className="mt-3 font-serif text-2xl font-medium text-espresso sm:text-[1.75rem]">
                  {step.title}
                </h3>

                <p className="mt-2.5 text-sm leading-relaxed text-taupe sm:text-base">
                  {step.description}
                </p>

                <p className="mt-4 border-t border-hairline/70 pt-3.5 text-xs font-medium text-champagne-deep">
                  {step.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
