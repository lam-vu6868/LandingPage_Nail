"use client";

import { useState } from "react";
import { Menu, X } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";
import { useLanguage } from "@/i18n/LanguageContext";

export function Navbar() {
  const { locale, toggleLocale, t } = useLanguage();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { href: "#services", label: t.nav.services },
    { href: "#studio", label: t.nav.studio },
    { href: "#ritual", label: t.nav.ritual },
    { href: "#gallery", label: t.nav.gallery },
    { href: "#booking", label: t.nav.booking },
  ];

  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-hairline/70 bg-cashmere/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:h-20 sm:px-6 lg:px-8">
        {/* Brand */}
        <a
          href="#top"
          className="group flex flex-col leading-none focus-visible:rounded-sm"
          aria-label={SITE_CONFIG.fullName}
        >
          <span className="font-serif text-2xl font-semibold tracking-[0.18em] text-espresso sm:text-[1.65rem]">
            {SITE_CONFIG.brandName}
          </span>
          <span className="mt-0.5 text-[10px] font-medium tracking-[0.28em] text-champagne-deep uppercase">
            {SITE_CONFIG.brandTagline}
          </span>
        </a>

        {/* Desktop Nav */}
        <nav aria-label="Primary" className="hidden items-center gap-8 md:flex">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-medium tracking-wide text-taupe transition-colors hover:text-espresso"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Actions: Language Switcher + CTA */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={toggleLocale}
            aria-label={locale === "vi" ? "Switch to English" : "Chuyển sang Tiếng Việt"}
            className="inline-flex h-9 items-center gap-1 rounded-full border border-hairline bg-cashmere/90 px-3 text-xs font-semibold tracking-wider text-espresso transition-colors hover:border-champagne hover:text-champagne-deep"
          >
            <span className={locale === "vi" ? "text-champagne-deep" : "text-taupe/70"}>VI</span>
            <span className="text-hairline">/</span>
            <span className={locale === "en" ? "text-champagne-deep" : "text-taupe/70"}>EN</span>
          </button>

          <a
            href="#booking"
            className="hidden items-center justify-center rounded-full bg-espresso px-5 py-2.5 text-xs font-semibold tracking-[0.12em] text-cashmere uppercase transition-all hover:bg-champagne-deep active:scale-[0.97] sm:inline-flex"
          >
            {t.nav.bookNow}
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? t.nav.closeMenu : t.nav.openMenu}
            aria-expanded={mobileOpen}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-hairline bg-cashmere text-espresso md:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-hairline bg-cashmere/95 px-4 pb-6 pt-4 backdrop-blur-lg md:hidden">
          <nav className="flex flex-col gap-3">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2.5 text-base font-medium text-espresso transition-colors hover:bg-ivory"
              >
                {link.label}
              </a>
            ))}
            <a
              href="#booking"
              onClick={() => setMobileOpen(false)}
              className="mt-2 inline-flex items-center justify-center rounded-full bg-espresso px-5 py-3 text-xs font-semibold tracking-[0.14em] text-cashmere uppercase"
            >
              {t.nav.bookNow}
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
