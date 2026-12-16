"use client";

import { Sparkles } from "lucide-react";
import { GalleryItem } from "@/i18n/translations";
import { useLanguage } from "@/i18n/LanguageContext";

interface GallerySectionProps {
  onSelectLook: (lookTitle: string, serviceHint: string) => void;
}

function EditorialNailPlate({ item }: { item: GalleryItem }) {
  const [c1, c2, c3] = item.palette;

  return (
    <div
      className="relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-xl"
      style={{
        background: `radial-gradient(circle at 25% 20%, ${c1} 0%, ${c2} 62%, ${c3} 140%)`,
      }}
    >
      {/* Subtle light reflection */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-10 -right-10 h-36 w-36 rounded-full bg-white/35 blur-2xl"
      />

      <svg
        viewBox="0 0 240 160"
        className="relative z-10 h-36 w-52 transition-transform duration-500 group-hover:scale-105"
        role="img"
        aria-label={item.title}
      >
        <defs>
          <linearGradient id={`grad-${item.id}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={c1} />
            <stop offset="55%" stopColor={c2} />
            <stop offset="100%" stopColor={c3} />
          </linearGradient>
        </defs>

        {/* Three editorial almond nails */}
        <g transform="translate(36, 26)">
          <rect x="0" y="18" width="42" height="92" rx="21" fill={`url(#grad-${item.id})`} stroke="#FFFFFF" strokeOpacity="0.55" strokeWidth="1.2" />
          <rect x="62" y="4" width="44" height="106" rx="22" fill={`url(#grad-${item.id})`} stroke="#FFFFFF" strokeOpacity="0.65" strokeWidth="1.2" />
          <rect x="126" y="22" width="42" height="88" rx="21" fill={`url(#grad-${item.id})`} stroke="#FFFFFF" strokeOpacity="0.55" strokeWidth="1.2" />

          {/* Motif details */}
          {item.motif === "micro-french" && (
            <>
              <path d="M8 32 Q21 20 34 32" fill="none" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
              <path d="M70 19 Q84 7 98 19" fill="none" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" />
              <path d="M134 36 Q147 24 160 36" fill="none" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
            </>
          )}

          {item.motif === "pearl-glazed" && (
            <>
              <ellipse cx="14" cy="54" rx="4.5" ry="22" fill="#FFFFFF" fillOpacity="0.55" />
              <ellipse cx="77" cy="48" rx="5.5" ry="28" fill="#FFFFFF" fillOpacity="0.62" />
              <ellipse cx="140" cy="56" rx="4.5" ry="20" fill="#FFFFFF" fillOpacity="0.5" />
            </>
          )}

          {item.motif === "cat-eye" && (
            <>
              <ellipse cx="21" cy="64" rx="14" ry="28" fill="#FFF8EE" fillOpacity="0.45" transform="rotate(-18 21 64)" />
              <ellipse cx="84" cy="58" rx="16" ry="34" fill="#FFF8EE" fillOpacity="0.52" transform="rotate(-18 84 58)" />
              <ellipse cx="147" cy="66" rx="14" ry="26" fill="#FFF8EE" fillOpacity="0.42" transform="rotate(-18 147 66)" />
            </>
          )}

          {item.motif === "champagne-ombre" && (
            <>
              <rect x="2" y="68" width="38" height="40" rx="19" fill="#FFFFFF" fillOpacity="0.28" />
              <rect x="64" y="60" width="40" height="48" rx="20" fill="#FFFFFF" fillOpacity="0.32" />
              <rect x="128" y="68" width="38" height="40" rx="19" fill="#FFFFFF" fillOpacity="0.28" />
            </>
          )}

          {item.motif === "rose-marble" && (
            <>
              <path d="M6 86 Q20 62 36 42" fill="none" stroke="#FFFFFF" strokeOpacity="0.65" strokeWidth="1.6" />
              <path d="M68 88 Q85 52 100 32" fill="none" stroke="#C69C6D" strokeOpacity="0.85" strokeWidth="1.4" />
              <path d="M132 84 Q146 66 162 46" fill="none" stroke="#FFFFFF" strokeOpacity="0.65" strokeWidth="1.5" />
            </>
          )}

          {item.motif === "botanical-gold" && (
            <>
              <path d="M21 96 Q24 68 18 46" fill="none" stroke="#B68D58" strokeWidth="1.3" />
              <circle cx="84" cy="48" r="3" fill="#C69C6D" />
              <path d="M76 76 Q84 54 94 36" fill="none" stroke="#B68D58" strokeWidth="1.4" />
              <circle cx="147" cy="60" r="2.5" fill="#C69C6D" />
            </>
          )}
        </g>
      </svg>

      {/* Palette swatches */}
      <div className="absolute right-3 bottom-3 flex items-center gap-1.5 rounded-full bg-cashmere/85 px-2.5 py-1 backdrop-blur-sm">
        {item.palette.map((hex) => (
          <span
            key={hex}
            className="h-2.5 w-2.5 rounded-full border border-espresso/15"
            style={{ backgroundColor: hex }}
          />
        ))}
      </div>
    </div>
  );
}

export function GallerySection({ onSelectLook }: GallerySectionProps) {
  const { t } = useLanguage();

  return (
    <section id="gallery" className="relative py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.24em] text-champagne-deep uppercase">
            {t.gallery.eyebrow}
          </p>
          <div className="mt-3 overflow-hidden pb-1">
            <h2 className="js-reveal-text font-serif text-4xl font-medium tracking-tight text-espresso sm:text-5xl">
              {t.gallery.title}
            </h2>
          </div>
          <p className="mt-4 text-base leading-relaxed text-taupe">{t.gallery.subtitle}</p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {t.gallery.items.map((item, idx) => (
            <article
              key={item.id}
              data-speed={idx % 2 === 0 ? "4" : "8"}
              className="js-reveal-card js-parallax group rounded-2xl border border-hairline/90 bg-cashmere/88 p-4 backdrop-blur-sm transition-all duration-300 hover:border-champagne/75 hover:shadow-lg hover:shadow-espresso/5"
            >
              <EditorialNailPlate item={item} />

              <div className="mt-4 px-1 pb-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold tracking-[0.16em] text-champagne-deep uppercase">
                    {item.styleTag}
                  </span>
                </div>

                <h3 className="mt-1.5 font-serif text-2xl font-medium text-espresso">
                  {item.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-taupe">{item.finish}</p>

                <button
                  type="button"
                  onClick={() => onSelectLook(item.title, item.serviceHint)}
                  className="mt-4 inline-flex items-center gap-2 text-xs font-semibold tracking-[0.14em] text-espresso uppercase transition-colors hover:text-champagne-deep"
                >
                  <Sparkles className="h-3.5 w-3.5 text-champagne-deep" />
                  <span>{t.gallery.bookLook}</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
