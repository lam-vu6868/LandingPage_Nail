"use client";

import { useState } from "react";
import { Clock, ArrowUpRight } from "lucide-react";
import { ServiceCategoryKey } from "@/i18n/translations";
import { useLanguage } from "@/i18n/LanguageContext";

interface ServicesPricingSectionProps {
  onSelectService: (serviceName: string) => void;
}

const CATEGORY_ORDER: ServiceCategoryKey[] = [
  "care_gel",
  "extension",
  "art_nailbox",
  "spa_combo",
];

export function ServicesPricingSection({ onSelectService }: ServicesPricingSectionProps) {
  const { t } = useLanguage();
  const [activeCategory, setActiveCategory] = useState<ServiceCategoryKey | "all">("all");

  const filteredItems =
    activeCategory === "all"
      ? t.services.items
      : t.services.items.filter((item) => item.category === activeCategory);

  return (
    <section id="services" className="relative py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.24em] text-champagne-deep uppercase">
            {t.services.eyebrow}
          </p>
          <div className="mt-3 overflow-hidden pb-1">
            <h2 className="js-reveal-text font-serif text-4xl font-medium tracking-tight text-espresso sm:text-5xl">
              {t.services.title}
            </h2>
          </div>
          <p className="mt-4 text-base leading-relaxed text-taupe">{t.services.subtitle}</p>
        </div>

        {/* Filter Tabs */}
        <div
          role="tablist"
          aria-label={t.services.eyebrow}
          className="mt-10 flex flex-wrap gap-2.5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeCategory === "all"}
            onClick={() => setActiveCategory("all")}
            className={`rounded-full px-5 py-2.5 text-xs font-semibold tracking-[0.12em] uppercase transition-all ${
              activeCategory === "all"
                ? "bg-espresso text-cashmere shadow-sm"
                : "border border-hairline bg-cashmere/80 text-taupe hover:border-champagne hover:text-espresso"
            }`}
          >
            {t.services.eyebrow.includes("MENU") ? "All" : "Tất cả"}
          </button>

          {CATEGORY_ORDER.map((catKey) => (
            <button
              key={catKey}
              type="button"
              role="tab"
              aria-selected={activeCategory === catKey}
              onClick={() => setActiveCategory(catKey)}
              className={`rounded-full px-5 py-2.5 text-xs font-semibold tracking-[0.12em] uppercase transition-all ${
                activeCategory === catKey
                  ? "bg-espresso text-cashmere shadow-sm"
                  : "border border-hairline bg-cashmere/80 text-taupe hover:border-champagne hover:text-espresso"
              }`}
            >
              {t.services.categories[catKey]}
            </button>
          ))}
        </div>

        {/* Service Cards Grid */}
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredItems.map((item) => (
            <article
              key={item.id}
              className="js-reveal-card group flex flex-col justify-between rounded-2xl border border-hairline/90 bg-cashmere/85 p-6 backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:border-champagne/70 hover:shadow-lg hover:shadow-espresso/5"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <span className="text-[11px] font-semibold tracking-[0.16em] text-champagne-deep uppercase">
                    {t.services.categories[item.category]}
                  </span>
                  {item.badge && (
                    <span className="rounded-full bg-rose-clay/15 px-2.5 py-0.5 text-[11px] font-semibold text-espresso">
                      {item.badge}
                    </span>
                  )}
                </div>

                <h3 className="mt-3 font-serif text-2xl leading-snug font-medium text-espresso">
                  {item.name}
                </h3>

                <p className="mt-2.5 text-sm leading-relaxed text-taupe">{item.description}</p>
              </div>

              <div className="mt-6 border-t border-hairline/80 pt-4">
                <div className="flex items-baseline justify-between">
                  <span className="font-serif text-2xl font-semibold text-espresso">
                    {item.price}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-taupe">
                    <Clock className="h-3.5 w-3.5 text-champagne-deep" />
                    {item.duration}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectService(item.name)}
                  className="mt-4 inline-flex w-full items-center justify-between rounded-full border border-hairline bg-ivory/70 px-4 py-2.5 text-xs font-semibold tracking-[0.12em] text-espresso uppercase transition-all group-hover:border-espresso group-hover:bg-espresso group-hover:text-cashmere"
                >
                  <span>{t.services.bookThis}</span>
                  <ArrowUpRight className="h-4 w-4" />
                </button>
              </div>
            </article>
          ))}
        </div>

        <p className="mt-6 text-xs text-taupe">{t.services.priceNote}</p>
      </div>
    </section>
  );
}
