"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import {
  AlertCircle,
  Check,
  Clock,
  Loader2,
  MapPin,
  RefreshCw,
  Send,
  Sparkles,
} from "lucide-react";
import { BOOKING_TIME_SLOTS, SITE_CONFIG } from "@/config/site";
import { useLanguage } from "@/i18n/LanguageContext";
import {
  BookingFormValues,
  BookingValidationErrors,
  getPendingBookings,
  getRemainingCooldownSeconds,
  getTodayISO,
  PendingBookingEntry,
  removePendingBooking,
  savePendingBooking,
  startBookingCooldown,
  submitBookingToGAS,
  validateBooking,
} from "@/lib/booking";

interface BookingSectionProps {
  prefillService?: string;
  prefillNotes?: string;
  prefillTick?: number;
}

const INITIAL_VALUES: BookingFormValues = {
  name: "",
  phone: "",
  service: "",
  date: "",
  time: "",
  guests: "1",
  notes: "",
};

export function BookingSection({
  prefillService,
  prefillNotes,
  prefillTick,
}: BookingSectionProps) {
  const { locale, t } = useLanguage();
  const [values, setValues] = useState<BookingFormValues>({
    ...INITIAL_VALUES,
    date: getTodayISO(),
  });
  const [errors, setErrors] = useState<BookingValidationErrors>({});
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [statusMessage, setStatusMessage] = useState<string>("");
  const [usedIframeFallback, setUsedIframeFallback] = useState(false);
  const [pendingList, setPendingList] = useState<PendingBookingEntry[]>([]);
  const [retryingId, setRetryingId] = useState<string | null>(null);
  const [honeypot, setHoneypot] = useState<string>("");
  const [cooldownSec, setCooldownSec] = useState<number>(0);
  const [isSpamError, setIsSpamError] = useState<boolean>(false);

  const formLoadedAtRef = useRef<number>(Date.now());
  const formRef = useRef<HTMLFormElement | null>(null);
  const successRef = useRef<HTMLDivElement | null>(null);
  const submitBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    setPendingList(getPendingBookings());
    setCooldownSec(getRemainingCooldownSeconds());
    formLoadedAtRef.current = Date.now();
  }, []);

  // Countdown timer for 60s anti-spam cooldown on the same browser
  useEffect(() => {
    if (cooldownSec <= 0) return;
    const timer = window.setInterval(() => {
      const remaining = getRemainingCooldownSeconds();
      setCooldownSec(remaining);
      if (remaining <= 0) {
        window.clearInterval(timer);
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldownSec]);

  useEffect(() => {
    if (!prefillTick) return;
    setValues((prev) => {
      // Nếu vừa đặt thành công ở lần trước → reset sạch toàn bộ form, chỉ điền mẫu/dịch vụ mới chọn
      const base =
        status === "success"
          ? { ...INITIAL_VALUES, date: getTodayISO() }
          : prev;
      return {
        ...base,
        service: prefillService || base.service,
        notes: prefillNotes !== undefined ? prefillNotes : base.notes,
      };
    });
    setErrors({});
    setStatus("idle");
    setStatusMessage("");
    setIsSpamError(false);
    setHoneypot("");
    setUsedIframeFallback(false);
    formLoadedAtRef.current = Date.now();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prefillService, prefillNotes, prefillTick]);

  // Animate success state with GSAP timeline (scale + autoAlpha)
  useEffect(() => {
    if (status !== "success" || !successRef.current) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        successRef.current,
        { scale: 0.94, autoAlpha: 0, y: 14 },
        { scale: 1, autoAlpha: 1, y: 0, duration: 0.55, ease: "power3.out" }
      );
      gsap.fromTo(
        ".js-success-badge",
        { scale: 0.5, rotation: -12, autoAlpha: 0 },
        { scale: 1, rotation: 0, autoAlpha: 1, duration: 0.5, delay: 0.12, ease: "back.out(1.7)" }
      );
    }, successRef);

    return () => ctx.revert();
  }, [status]);

  // Micro-interaction: focus underline scaleX 0 -> 1 (power4.out, 0.35s)
  const animateUnderline = (el: HTMLElement, active: boolean) => {
    const line = el.closest(".editorial-field")?.querySelector<HTMLElement>(".editorial-underline");
    if (!line) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      line.style.transform = active ? "scaleX(1)" : "scaleX(0)";
      return;
    }
    gsap.to(line, {
      scaleX: active ? 1 : 0,
      duration: 0.35,
      ease: "power4.out",
      overwrite: true,
    });
  };

  // Micro-interaction: animated inline error shake
  const triggerErrorShake = (fieldNames: string[]) => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || !formRef.current) return;

    fieldNames.forEach((fieldName) => {
      const container = formRef.current?.querySelector<HTMLElement>(
        `[data-field="${fieldName}"]`
      );
      if (!container) return;
      gsap.fromTo(
        container,
        { x: 0 },
        {
          keyframes: [{ x: -6 }, { x: 6 }, { x: -4 }, { x: 4 }, { x: 0 }],
          duration: 0.36,
          ease: "power2.out",
        }
      );
    });
  };

  // Micro-interaction: submit button press feedback (scale 0.96 -> 1)
  const handleButtonPress = (pressed: boolean) => {
    if (!submitBtnRef.current) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;
    gsap.to(submitBtnRef.current, {
      scale: pressed ? 0.96 : 1,
      duration: 0.18,
      ease: "power2.out",
      overwrite: true,
    });
  };

  const handleChange = (
    field: keyof BookingFormValues,
    value: string
  ) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
    if (status === "error") {
      setStatus("idle");
      setStatusMessage("");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const validationErrors = validateBooking(values, t.booking.validation);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      triggerErrorShake(Object.keys(validationErrors));
      const firstErrorField = Object.keys(validationErrors)[0];
      const targetInput = formRef.current?.querySelector<HTMLElement>(
        `[name="${firstErrorField}"]`
      );
      targetInput?.focus();
      return;
    }

    // Kiểm tra cooldown 60s ở trình duyệt trước khi gửi
    const remainingCooldown = getRemainingCooldownSeconds();
    if (remainingCooldown > 0) {
      setCooldownSec(remainingCooldown);
      setStatus("error");
      setIsSpamError(true);
      setStatusMessage(
        t.booking.antiSpam.cooldownActive.replace("{s}", String(remainingCooldown))
      );
      return;
    }

    setStatus("submitting");
    setStatusMessage("");
    setIsSpamError(false);
    setUsedIframeFallback(false);

    const entry: PendingBookingEntry = {
      ...values,
      id: `bk_${Date.now()}`,
      createdAt: new Date().toISOString(),
      locale,
      website: honeypot,
      elapsedMs: Date.now() - formLoadedAtRef.current,
    };

    const result = await submitBookingToGAS(entry);

    if (result.ok) {
      setStatus("success");
      setUsedIframeFallback(result.mode === "iframe");
      removePendingBooking(entry.id);
      setPendingList(getPendingBookings());
      if (result.mode !== "honeypot") {
        startBookingCooldown();
        setCooldownSec(getRemainingCooldownSeconds());
      }
      return;
    }

    // Nếu bị hệ thống chống spam chặn (Time-Trap / Rate Limit / Duplicate): hiển thị thông báo rõ, KHÔNG lưu retry
    if (result.reason === "spam_blocked") {
      setStatus("error");
      setIsSpamError(true);
      setStatusMessage(
        result.code === "TOO_FAST"
          ? t.booking.antiSpam.tooFast
          : result.message || t.booking.antiSpam.tooFast
      );
      return;
    }

    // Lưu vào localStorage nếu lỗi mạng để khách không mất dữ liệu
    if (result.reason === "missing_config") {
      setStatus("error");
      setStatusMessage(t.booking.errorNoConfig);
    } else {
      savePendingBooking(entry);
      setPendingList(getPendingBookings());
      setStatus("error");
      setStatusMessage(t.booking.errorGeneric);
    }
  };

  const handleRetryPending = async (entry: PendingBookingEntry) => {
    setRetryingId(entry.id);
    const result = await submitBookingToGAS(entry);
    setRetryingId(null);

    if (result.ok) {
      removePendingBooking(entry.id);
      setPendingList(getPendingBookings());
      setStatus("success");
      setUsedIframeFallback(result.mode === "iframe");
    } else {
      setStatus("error");
      setStatusMessage(
        result.reason === "missing_config" ? t.booking.errorNoConfig : t.booking.errorGeneric
      );
    }
  };

  const handleDismissPending = (id: string) => {
    removePendingBooking(id);
    setPendingList(getPendingBookings());
  };

  const handleReset = () => {
    setValues({ ...INITIAL_VALUES, date: getTodayISO() });
    setErrors({});
    setStatus("idle");
    setStatusMessage("");
    setIsSpamError(false);
    setHoneypot("");
    setUsedIframeFallback(false);
    formLoadedAtRef.current = Date.now();
  };

  const todayISO = getTodayISO();

  return (
    <section id="booking" className="relative py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Studio Info Column */}
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold tracking-[0.24em] text-champagne-deep uppercase">
              {t.booking.eyebrow}
            </p>
            <div className="mt-3 overflow-hidden pb-1">
              <h2 className="js-reveal-text font-serif text-4xl font-medium tracking-tight text-espresso sm:text-5xl">
                {t.booking.title}
              </h2>
            </div>
            <p className="mt-4 text-base leading-relaxed text-taupe">{t.booking.subtitle}</p>

            {/* Studio details */}
            <div className="mt-8 space-y-4 rounded-2xl border border-hairline/90 bg-cashmere/85 p-6 backdrop-blur-sm">
              <div className="flex items-start gap-3.5">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-champagne-deep" />
                <div>
                  <p className="text-xs font-semibold tracking-[0.14em] text-taupe uppercase">
                    {t.booking.hoursLabel}
                  </p>
                  <p className="mt-1 font-medium text-espresso">
                    {SITE_CONFIG.openingHours.display}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 border-t border-hairline/70 pt-4">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-champagne-deep" />
                <div>
                  <p className="text-xs font-semibold tracking-[0.14em] text-taupe uppercase">
                    {t.booking.addressLabel}
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-espresso">
                    {SITE_CONFIG.address[locale]}
                  </p>
                </div>
              </div>
            </div>

            {/* Promises */}
            <div className="mt-6 rounded-2xl border border-hairline/80 bg-ivory/75 p-6">
              <p className="flex items-center gap-2 text-xs font-semibold tracking-[0.16em] text-espresso uppercase">
                <Sparkles className="h-3.5 w-3.5 text-champagne-deep" />
                {t.booking.promiseTitle}
              </p>
              <ul className="mt-4 space-y-2.5 text-sm text-taupe">
                {t.booking.promises.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-champagne-deep" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Right Interactive Booking Card */}
          <div className="lg:col-span-7">
            <div className="rounded-3xl border border-hairline bg-cashmere/92 p-6 shadow-xl shadow-espresso/5 backdrop-blur-md sm:p-10">
              {/* Offline Retry Banner (localStorage) */}
              {pendingList.length > 0 && status !== "success" && (
                <div
                  role="status"
                  className="mb-6 rounded-2xl border border-champagne/60 bg-ivory p-4"
                >
                  <p className="text-sm font-semibold text-espresso">
                    {t.booking.retryBannerTitle}
                  </p>
                  <p className="mt-1 text-xs text-taupe">{t.booking.retryBannerDesc}</p>
                  <div className="mt-3 space-y-2">
                    {pendingList.map((entry) => (
                      <div
                        key={entry.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-cashmere px-3 py-2 text-xs"
                      >
                        <span className="font-medium text-espresso">
                          {entry.name} · {entry.date} {entry.time}
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={retryingId === entry.id}
                            onClick={() => handleRetryPending(entry)}
                            className="inline-flex items-center gap-1 rounded-full bg-espresso px-3 py-1 font-semibold text-cashmere transition-colors hover:bg-champagne-deep disabled:opacity-60"
                          >
                            <RefreshCw
                              className={`h-3 w-3 ${retryingId === entry.id ? "animate-spin" : ""}`}
                            />
                            {t.booking.retryButton}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDismissPending(entry.id)}
                            className="text-taupe underline-offset-2 hover:underline"
                          >
                            {t.booking.dismissButton}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Success State */}
              {status === "success" ? (
                <div ref={successRef} className="py-10 text-center">
                  <div className="js-success-badge mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-sage/15 text-sage">
                    <Check className="h-8 w-8 stroke-[2.2]" />
                  </div>
                  <h3 className="mt-6 font-serif text-3xl font-medium text-espresso">
                    {t.booking.successTitle}
                  </h3>
                  <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-taupe">
                    {t.booking.successDesc}
                  </p>

                  {usedIframeFallback && (
                    <p className="mt-3 text-xs font-medium text-champagne-deep">
                      {t.booking.iframeNotice}
                    </p>
                  )}

                  <div className="mx-auto mt-6 max-w-sm rounded-2xl border border-hairline bg-ivory/70 p-4 text-left text-xs text-espresso">
                    <p className="font-semibold">{values.name}</p>
                    <p className="mt-1 text-taupe">{values.service}</p>
                    <p className="mt-1 font-medium text-champagne-deep">
                      {values.date} · {values.time} ({values.guests})
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleReset}
                    className="mt-8 inline-flex items-center justify-center rounded-full border border-espresso px-6 py-3 text-xs font-semibold tracking-[0.14em] text-espresso uppercase transition-colors hover:bg-espresso hover:text-cashmere"
                  >
                    {t.booking.successNewBooking}
                  </button>
                </div>
              ) : (
                <form ref={formRef} onSubmit={handleSubmit} noValidate className="space-y-6">
                  {/* Honeypot field: ẩn hoàn toàn với người thật, dùng để bẫy bot tự động */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -left-[9999px] h-0 w-0 overflow-hidden opacity-0"
                  >
                    <label htmlFor="booking-website">Website</label>
                    <input
                      id="booking-website"
                      name="website"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={honeypot}
                      onChange={(e) => setHoneypot(e.target.value)}
                    />
                  </div>

                  {/* Inline Error Banner (never alert()) */}
                  {status === "error" && statusMessage && (
                    <div
                      role="alert"
                      className="flex items-start gap-3 rounded-2xl border border-terracotta/30 bg-terracotta/8 p-4 text-sm text-terracotta"
                    >
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                      <div>
                        <p className="font-semibold">
                          {isSpamError ? t.booking.antiSpam.blockedTitle : t.booking.errorTitle}
                        </p>
                        <p className="mt-0.5 text-xs leading-relaxed">{statusMessage}</p>
                      </div>
                    </div>
                  )}

                  {/* Row 1: Name & Phone */}
                  <div className="grid gap-6 sm:grid-cols-2">
                    <div data-field="name">
                      <div
                        className="editorial-field"
                        data-active={values.name.length > 0 ? "true" : "false"}
                      >
                        <input
                          id="booking-name"
                          name="name"
                          type="text"
                          autoComplete="name"
                          value={values.name}
                          onChange={(e) => handleChange("name", e.target.value)}
                          onFocus={(e) => animateUnderline(e.currentTarget, true)}
                          onBlur={(e) => animateUnderline(e.currentTarget, false)}
                          aria-invalid={Boolean(errors.name)}
                          className="editorial-input"
                        />
                        <label htmlFor="booking-name" className="editorial-label">
                          {t.booking.fields.name}
                        </label>
                        <span className="editorial-underline" aria-hidden="true" />
                      </div>
                      {errors.name && (
                        <p className="mt-1.5 text-xs font-medium text-terracotta">{errors.name}</p>
                      )}
                    </div>

                    <div data-field="phone">
                      <div
                        className="editorial-field"
                        data-active={values.phone.length > 0 ? "true" : "false"}
                      >
                        <input
                          id="booking-phone"
                          name="phone"
                          type="tel"
                          inputMode="tel"
                          autoComplete="tel"
                          value={values.phone}
                          onChange={(e) => handleChange("phone", e.target.value)}
                          onFocus={(e) => animateUnderline(e.currentTarget, true)}
                          onBlur={(e) => animateUnderline(e.currentTarget, false)}
                          aria-invalid={Boolean(errors.phone)}
                          className="editorial-input"
                        />
                        <label htmlFor="booking-phone" className="editorial-label">
                          {t.booking.fields.phone}
                        </label>
                        <span className="editorial-underline" aria-hidden="true" />
                      </div>
                      {errors.phone && (
                        <p className="mt-1.5 text-xs font-medium text-terracotta">{errors.phone}</p>
                      )}
                    </div>
                  </div>

                  {/* Row 2: Service */}
                  <div data-field="service">
                    <div className="editorial-field" data-active="true">
                      <select
                        id="booking-service"
                        name="service"
                        value={values.service}
                        onChange={(e) => handleChange("service", e.target.value)}
                        onFocus={(e) => animateUnderline(e.currentTarget, true)}
                        onBlur={(e) => animateUnderline(e.currentTarget, false)}
                        aria-invalid={Boolean(errors.service)}
                        className="editorial-input cursor-pointer truncate bg-transparent pr-8"
                      >
                        <option value="">{t.booking.fields.servicePlaceholder}</option>
                        {t.services.items.map((svc) => (
                          <option key={svc.id} value={svc.name}>
                            {svc.name} — {svc.price} ({svc.duration})
                          </option>
                        ))}
                      </select>
                      <label htmlFor="booking-service" className="editorial-label">
                        {t.booking.fields.service}
                      </label>
                      <span className="editorial-underline" aria-hidden="true" />
                    </div>
                    {errors.service && (
                      <p className="mt-1.5 text-xs font-medium text-terracotta">{errors.service}</p>
                    )}
                  </div>

                  {/* Row 3: Date & Time (2 spacious columns) */}
                  <div className="grid gap-6 sm:grid-cols-2">
                    <div data-field="date">
                      <div className="editorial-field" data-active="true">
                        <input
                          id="booking-date"
                          name="date"
                          type="date"
                          min={todayISO}
                          value={values.date}
                          onChange={(e) => handleChange("date", e.target.value)}
                          onFocus={(e) => animateUnderline(e.currentTarget, true)}
                          onBlur={(e) => animateUnderline(e.currentTarget, false)}
                          aria-invalid={Boolean(errors.date)}
                          className="editorial-input"
                        />
                        <label htmlFor="booking-date" className="editorial-label">
                          {t.booking.fields.date}
                        </label>
                        <span className="editorial-underline" aria-hidden="true" />
                      </div>
                      {errors.date && (
                        <p className="mt-1.5 text-xs font-medium text-terracotta">{errors.date}</p>
                      )}
                    </div>

                    <div data-field="time">
                      <div className="editorial-field" data-active="true">
                        <select
                          id="booking-time"
                          name="time"
                          value={values.time}
                          onChange={(e) => handleChange("time", e.target.value)}
                          onFocus={(e) => animateUnderline(e.currentTarget, true)}
                          onBlur={(e) => animateUnderline(e.currentTarget, false)}
                          aria-invalid={Boolean(errors.time)}
                          className="editorial-input cursor-pointer truncate bg-transparent pr-8"
                        >
                          <option value="">{t.booking.fields.timePlaceholder}</option>
                          {BOOKING_TIME_SLOTS.map((slot) => (
                            <option key={slot} value={slot}>
                              {slot}
                            </option>
                          ))}
                        </select>
                        <label htmlFor="booking-time" className="editorial-label">
                          {t.booking.fields.time}
                        </label>
                        <span className="editorial-underline" aria-hidden="true" />
                      </div>
                      {errors.time && (
                        <p className="mt-1.5 text-xs font-medium text-terracotta">{errors.time}</p>
                      )}
                    </div>
                  </div>

                  {/* Row 4: Guests (full width so option text never clips) */}
                  <div data-field="guests">
                    <div className="editorial-field" data-active="true">
                      <select
                        id="booking-guests"
                        name="guests"
                        value={values.guests}
                        onChange={(e) => handleChange("guests", e.target.value)}
                        onFocus={(e) => animateUnderline(e.currentTarget, true)}
                        onBlur={(e) => animateUnderline(e.currentTarget, false)}
                        className="editorial-input cursor-pointer truncate bg-transparent pr-8"
                      >
                        {t.booking.guestOptions.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                      <label htmlFor="booking-guests" className="editorial-label">
                        {t.booking.fields.guests}
                      </label>
                      <span className="editorial-underline" aria-hidden="true" />
                    </div>
                  </div>

                  {/* Row 4: Notes */}
                  <div data-field="notes">
                    <div
                      className="editorial-field"
                      data-active={values.notes.length > 0 ? "true" : "false"}
                    >
                      <textarea
                        id="booking-notes"
                        name="notes"
                        rows={3}
                        placeholder=" "
                        value={values.notes}
                        onChange={(e) => handleChange("notes", e.target.value)}
                        onFocus={(e) => animateUnderline(e.currentTarget, true)}
                        onBlur={(e) => animateUnderline(e.currentTarget, false)}
                        className="editorial-input resize-none"
                      />
                      <label htmlFor="booking-notes" className="editorial-label">
                        {t.booking.fields.notes}
                      </label>
                      <span className="editorial-underline" aria-hidden="true" />
                    </div>
                    <p className="mt-1.5 text-[11px] text-taupe">
                      {t.booking.fields.notesPlaceholder}
                    </p>
                  </div>

                  {/* Submit Button (tự khóa khi đang gửi hoặc đang trong 60s cooldown) */}
                  <button
                    ref={submitBtnRef}
                    type="submit"
                    disabled={status === "submitting" || cooldownSec > 0}
                    onPointerDown={() => handleButtonPress(true)}
                    onPointerUp={() => handleButtonPress(false)}
                    onPointerLeave={() => handleButtonPress(false)}
                    className="inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-espresso px-7 py-4 text-xs font-semibold tracking-[0.16em] text-cashmere uppercase shadow-lg shadow-espresso/12 transition-colors hover:bg-champagne-deep disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    {status === "submitting" ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>{t.booking.submitLoading}</span>
                      </>
                    ) : cooldownSec > 0 ? (
                      <>
                        <Clock className="h-4 w-4" />
                        <span>
                          {t.booking.antiSpam.cooldownActive.replace("{s}", String(cooldownSec))}
                        </span>
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4" />
                        <span>{t.booking.submitIdle}</span>
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
