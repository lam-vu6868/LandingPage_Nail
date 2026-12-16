"use client";

import { Phone } from "lucide-react";
import { getTelUrl, getZaloUrl } from "@/config/site";
import { useLanguage } from "@/i18n/LanguageContext";

/**
 * BƯỚC 5: Nút Zalo floating (https://zalo.me/<SỐ_ZALO>) + nút gọi điện (tel:)
 * đặt ở góc phải dưới, gọn đẹp trên cả desktop & mobile.
 */
export function FloatingContactButtons() {
  const { t } = useLanguage();
  const zaloUrl = getZaloUrl();
  const telUrl = getTelUrl();

  return (
    <div
      aria-label="Quick contact"
      className="fixed right-3.5 bottom-4 z-50 flex flex-col items-end gap-2.5 sm:right-6 sm:bottom-6"
    >
      {/* Call Hotline button (compact circular on mobile, full pill on desktop) */}
      <a
        href={telUrl}
        aria-label={t.floating.callLabel}
        title={t.floating.callLabel}
        className="group flex h-11 w-11 items-center justify-center gap-2 rounded-full border border-hairline bg-cashmere/95 text-espresso shadow-lg shadow-espresso/12 backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:border-champagne hover:bg-espresso hover:text-cashmere sm:h-12 sm:w-auto sm:px-4"
      >
        <Phone className="h-4 w-4 text-champagne-deep transition-colors group-hover:text-cashmere" />
        <span className="hidden text-xs font-semibold tracking-wider uppercase sm:inline">
          {t.floating.callLabel}
        </span>
      </a>

      {/* Zalo Click-to-Chat button (compact circular on mobile, full pill on desktop) */}
      <a
        href={zaloUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={t.floating.zaloLabel}
        title={t.floating.zaloLabel}
        className="group flex h-11 w-11 items-center justify-center gap-2 rounded-full bg-[#0068FF] text-white shadow-lg shadow-[#0068FF]/25 transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#0055D4] sm:h-12 sm:w-auto sm:px-4"
      >
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-[10px] font-extrabold tracking-tight text-[#0068FF]">
          Zalo
        </span>
        <span className="hidden text-xs font-semibold tracking-wider uppercase sm:inline">
          {t.floating.zaloLabel}
        </span>
      </a>
    </div>
  );
}
