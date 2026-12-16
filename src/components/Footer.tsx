"use client";

import { formatPhoneDisplay, getTelUrl, getZaloUrl, SITE_CONFIG } from "@/config/site";
import { useLanguage } from "@/i18n/LanguageContext";

export function Footer() {
  const { locale, t } = useLanguage();
  const hotlineDisplay = formatPhoneDisplay(SITE_CONFIG.env.hotline);

  return (
    <footer className="relative border-t border-hairline bg-ivory/85 pt-16 pb-32 backdrop-blur-sm sm:pb-14">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="lg:col-span-2">
            <p className="font-serif text-3xl font-semibold tracking-[0.18em] text-espresso">
              {SITE_CONFIG.brandName}
            </p>
            <p className="mt-0.5 text-[11px] font-semibold tracking-[0.28em] text-champagne-deep uppercase">
              {SITE_CONFIG.brandTagline}
            </p>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-taupe">{t.footer.tagline}</p>
          </div>

          {/* Hours & Contact */}
          <div>
            <p className="text-xs font-semibold tracking-[0.2em] text-espresso uppercase">
              {t.footer.hoursTitle}
            </p>
            <p className="mt-3 text-sm text-taupe">{t.footer.hoursEveryday}</p>
            <p className="mt-2 text-sm leading-relaxed text-taupe">
              {SITE_CONFIG.address[locale]}
            </p>

            <p className="mt-5 text-xs font-semibold tracking-[0.2em] text-espresso uppercase">
              {t.footer.contactTitle}
            </p>
            <div className="mt-2 flex flex-col gap-1 text-sm text-taupe">
              <a href={getTelUrl()} className="transition-colors hover:text-espresso">
                Hotline: {hotlineDisplay}
              </a>
              <a
                href={getZaloUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-espresso"
              >
                Zalo Official
              </a>
            </div>
          </div>

          {/* Navigation */}
          <div>
            <p className="text-xs font-semibold tracking-[0.2em] text-espresso uppercase">
              {t.footer.navigationTitle}
            </p>
            <ul className="mt-3 space-y-2.5 text-sm text-taupe">
              <li>
                <a href="#services" className="transition-colors hover:text-espresso">
                  {t.nav.services}
                </a>
              </li>
              <li>
                <a href="#studio" className="transition-colors hover:text-espresso">
                  {t.nav.studio}
                </a>
              </li>
              <li>
                <a href="#ritual" className="transition-colors hover:text-espresso">
                  {t.nav.ritual}
                </a>
              </li>
              <li>
                <a href="#gallery" className="transition-colors hover:text-espresso">
                  {t.nav.gallery}
                </a>
              </li>
              <li>
                <a href="#booking" className="transition-colors hover:text-espresso">
                  {t.nav.booking}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 border-t border-hairline/90 pt-6 text-xs text-taupe">
          <p>{t.footer.copyright}</p>
        </div>
      </div>
    </footer>
  );
}
