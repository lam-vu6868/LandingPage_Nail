import { BOOKING_TIME_SLOTS, SITE_CONFIG } from "@/config/site";
import { TranslationSchema } from "@/i18n/translations";

export interface BookingFormValues {
  name: string;
  phone: string;
  service: string;
  date: string;
  time: string;
  guests: string;
  notes: string;
}

export interface PendingBookingEntry extends BookingFormValues {
  id: string;
  createdAt: string;
  locale: "vi" | "en";
  website?: string; // Honeypot field
  elapsedMs?: number; // Time-trap duration
}

export type BookingValidationErrors = Partial<Record<keyof BookingFormValues, string>>;

const PENDING_QUEUE_KEY = "lumiere_pending_bookings_v1";
const COOLDOWN_UNTIL_KEY = "lumiere_booking_cooldown_until_v1";
export const BOOKING_COOLDOWN_SECONDS = 60;
export const MIN_FORM_FILL_MS = 2500;

export function getRemainingCooldownSeconds(): number {
  try {
    const raw = window.localStorage.getItem(COOLDOWN_UNTIL_KEY);
    if (!raw) return 0;
    const until = Number(raw);
    if (Number.isNaN(until)) return 0;
    const diff = Math.ceil((until - Date.now()) / 1000);
    return diff > 0 ? diff : 0;
  } catch {
    return 0;
  }
}

export function startBookingCooldown(): void {
  try {
    const until = Date.now() + BOOKING_COOLDOWN_SECONDS * 1000;
    window.localStorage.setItem(COOLDOWN_UNTIL_KEY, String(until));
  } catch {
    // Ignore storage errors
  }
}

// Validate SĐT Việt Nam 10 số: 03x, 05x, 07x, 08x, 09x
const VN_PHONE_REGEX = /^(03|05|07|08|09)\d{8}$/;

export function getTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function normalizePhone(raw: string): string {
  return raw.replace(/[\s.\-()]/g, "");
}

export function validateBooking(
  values: BookingFormValues,
  messages: TranslationSchema["booking"]["validation"]
): BookingValidationErrors {
  const errors: BookingValidationErrors = {};

  if (!values.name.trim() || values.name.trim().length < 2) {
    errors.name = messages.nameRequired;
  }

  const normalizedPhone = normalizePhone(values.phone);
  if (!VN_PHONE_REGEX.test(normalizedPhone)) {
    errors.phone = messages.phoneInvalid;
  }

  if (!values.service.trim()) {
    errors.service = messages.serviceRequired;
  }

  const today = getTodayISO();
  if (!values.date || values.date < today) {
    errors.date = messages.dateInvalid;
  }

  if (!values.time || !BOOKING_TIME_SLOTS.includes(values.time)) {
    errors.time = messages.timeInvalid;
  }

  return errors;
}

export function savePendingBooking(entry: PendingBookingEntry): void {
  try {
    const existing = getPendingBookings();
    const deduped = [entry, ...existing.filter((item) => item.id !== entry.id)].slice(0, 5);
    window.localStorage.setItem(PENDING_QUEUE_KEY, JSON.stringify(deduped));
  } catch {
    // Ignore storage quota errors
  }
}

export function getPendingBookings(): PendingBookingEntry[] {
  try {
    const raw = window.localStorage.getItem(PENDING_QUEUE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function removePendingBooking(id: string): void {
  try {
    const next = getPendingBookings().filter((item) => item.id !== id);
    window.localStorage.setItem(PENDING_QUEUE_KEY, JSON.stringify(next));
  } catch {
    // Ignore
  }
}

export interface SubmitBookingResult {
  ok: boolean;
  mode: "fetch" | "iframe" | "error" | "honeypot";
  reason?: "missing_config" | "network" | "server" | "spam_blocked";
  code?: string;
  message?: string;
}

/**
 * Dự phòng CORS theo mục 5: submit form qua iframe ẩn nếu trình duyệt chặn CORS từ GAS.
 */
function submitViaHiddenIframe(gasUrl: string, payload: Record<string, string>): Promise<boolean> {
  return new Promise((resolve) => {
    try {
      const iframeName = `gas_booking_frame_${Date.now()}`;
      const iframe = document.createElement("iframe");
      iframe.name = iframeName;
      iframe.style.display = "none";
      iframe.setAttribute("aria-hidden", "true");

      const form = document.createElement("form");
      form.method = "POST";
      form.action = gasUrl;
      form.target = iframeName;
      form.style.display = "none";

      Object.entries(payload).forEach(([key, value]) => {
        const input = document.createElement("input");
        input.type = "hidden";
        input.name = key;
        input.value = value;
        form.appendChild(input);
      });

      let settled = false;
      const cleanup = (success: boolean) => {
        if (settled) return;
        settled = true;
        window.clearTimeout(timer);
        setTimeout(() => {
          iframe.remove();
          form.remove();
        }, 400);
        resolve(success);
      };

      iframe.onload = () => cleanup(true);
      iframe.onerror = () => cleanup(false);

      const timer = window.setTimeout(() => cleanup(true), 4500);

      document.body.appendChild(iframe);
      document.body.appendChild(form);
      form.submit();
    } catch {
      resolve(false);
    }
  });
}

/**
 * Luồng gửi dữ liệu chuẩn:
 * 1. Ưu tiên POST bằng fetch tới GAS Web App URL (kèm secret key).
 * 2. Nếu fetch bị lỗi CORS (TypeError trên trình duyệt khi đang online), tự động chuyển sang iframe ẩn dự phòng.
 * 3. Nếu mất mạng hoàn toàn hoặc GAS lỗi, trả về ok: false để caller lưu localStorage retry.
 */
export async function submitBookingToGAS(entry: PendingBookingEntry): Promise<SubmitBookingResult> {
  const { gasUrl, gasSecret } = SITE_CONFIG.env;

  if (!gasUrl) {
    return {
      ok: false,
      mode: "error",
      reason: "missing_config",
    };
  }

  if (typeof navigator !== "undefined" && !navigator.onLine) {
    return {
      ok: false,
      mode: "error",
      reason: "network",
    };
  }

  // Lớp 1 (Client-side Honeypot): nếu ô ẩn bị bot điền, giả vờ thành công & không gửi request
  if (entry.website && entry.website.trim().length > 0) {
    return { ok: true, mode: "honeypot" };
  }

  // Lớp 2 (Client-side Time-Trap): chặn script tự động gửi quá nhanh (< 2.5 giây)
  if (typeof entry.elapsedMs === "number" && entry.elapsedMs < MIN_FORM_FILL_MS) {
    return {
      ok: false,
      mode: "error",
      reason: "spam_blocked",
      code: "TOO_FAST",
    };
  }

  const payload = {
    secret: gasSecret,
    name: entry.name.trim(),
    phone: normalizePhone(entry.phone),
    service: entry.service.trim(),
    date: entry.date,
    time: entry.time,
    guests: entry.guests || "1",
    notes: entry.notes.trim(),
    locale: entry.locale,
    submittedAt: entry.createdAt,
    website: entry.website ?? "",
    elapsedMs: String(entry.elapsedMs ?? MIN_FORM_FILL_MS),
  };

  try {
    const response = await fetch(gasUrl, {
      method: "POST",
      mode: "cors",
      headers: {
        "Content-Type": "text/plain;charset=utf-8",
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      return {
        ok: false,
        mode: "error",
        reason: "server",
        message: `HTTP ${response.status}`,
      };
    }

    const text = await response.text();
    try {
      const json = JSON.parse(text) as { ok?: boolean; code?: string; error?: string };
      if (json.ok === false) {
        const isSpamBlock =
          json.code === "RATE_LIMIT_PHONE" ||
          json.code === "RATE_LIMIT_GLOBAL" ||
          json.code === "DUPLICATE_BOOKING" ||
          json.code === "TOO_FAST";
        return {
          ok: false,
          mode: "error",
          reason: isSpamBlock ? "spam_blocked" : "server",
          code: json.code,
          message: json.error || "GAS returned ok=false",
        };
      }
    } catch {
      // Một số redirect GAS trả về text/html khi đã ghi xong — coi như thành công nếu status 2xx
    }

    return { ok: true, mode: "fetch" };
  } catch {
    // Khi đang online nhưng fetch vướng CORS redirect của Google Apps Script → dùng iframe ẩn dự phòng
    if (typeof navigator !== "undefined" && navigator.onLine) {
      const iframeOk = await submitViaHiddenIframe(gasUrl, payload);
      if (iframeOk) {
        return { ok: true, mode: "iframe" };
      }
    }

    return {
      ok: false,
      mode: "error",
      reason: "network",
    };
  }
}
