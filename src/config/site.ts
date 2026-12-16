export const SITE_CONFIG = {
  brandName: "LUMIÈRE",
  brandTagline: "Nail Atelier",
  fullName: "LUMIÈRE Nail Atelier",
  openingHours: {
    open: "09:00",
    close: "21:00",
    lastBooking: "20:30",
    display: "09:00 – 21:00",
  },
  address: {
    vi: "128 Nguyễn Huệ, Phường Bến Nghé, Quận 1, TP. Hồ Chí Minh",
    en: "128 Nguyen Hue, Ben Nghe Ward, District 1, Ho Chi Minh City",
  },
  instagram: "https://instagram.com",
  facebook: "https://facebook.com",
  tiktok: "https://tiktok.com",
  // Đọc từ biến môi trường (.env.local) — tuyệt đối không hardcode secret/URL
  env: {
    gasUrl: process.env.NEXT_PUBLIC_GAS_URL?.trim() ?? "",
    gasSecret: process.env.NEXT_PUBLIC_GAS_SECRET?.trim() ?? "",
    zaloPhone: process.env.NEXT_PUBLIC_ZALO_PHONE?.trim() ?? "",
    hotline: process.env.NEXT_PUBLIC_HOTLINE?.trim() ?? "",
  },
} as const;

export function getZaloUrl(): string {
  const cleaned = SITE_CONFIG.env.zaloPhone.replace(/\D/g, "");
  return cleaned ? `https://zalo.me/${cleaned}` : "https://zalo.me/";
}

export function getTelUrl(): string {
  const cleaned = SITE_CONFIG.env.hotline.replace(/[^\d+]/g, "");
  return cleaned ? `tel:${cleaned}` : "tel:";
}

export function formatPhoneDisplay(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.length === 10) {
    return `${digits.slice(0, 4)} ${digits.slice(4, 7)} ${digits.slice(7)}`;
  }
  return phone || "0900 000 000";
}

export const BOOKING_TIME_SLOTS: string[] = [
  "09:00",
  "09:30",
  "10:00",
  "10:30",
  "11:00",
  "11:30",
  "12:00",
  "12:30",
  "13:00",
  "13:30",
  "14:00",
  "14:30",
  "15:00",
  "15:30",
  "16:00",
  "16:30",
  "17:00",
  "17:30",
  "18:00",
  "18:30",
  "19:00",
  "19:30",
  "20:00",
  "20:30",
];
