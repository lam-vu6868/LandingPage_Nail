/**
 * LUMIÈRE Nail Atelier — Google Apps Script Web App (Serverless Booking Backend)
 * Copy toàn bộ file này dán vào Google Apps Script (script.google.com).
 *
 * Cách cấu hình:
 * - Cách 1 (Nhanh): Điền trực tiếp 4 hằng số bên dưới.
 * - Cách 2 (Khuyên dùng - Bảo mật hơn): Điền trong Project Settings -> Script Properties
 *   với các key: TELEGRAM_TOKEN, TELEGRAM_CHAT_ID, SHEET_ID, SECRET_KEY.
 */

const TELEGRAM_TOKEN = "9268476359:AAEFFSHjiARvMmKdidjtHjOfjfKoFA1zlOU";
const TELEGRAM_CHAT_ID = "-5138175140";
const SHEET_ID = "1XFWug6J-n3N6rPMJL9Bqct6pabyRarU4twO5yrNC20o";
const SECRET_KEY = "lumiere-nail-2026";

const SHEET_NAME = "Bookings";
const ALLOWED_ORIGIN = "*"; // Có thể đổi thành domain Vercel của bạn, vd: 'https://your-nail-site.vercel.app'

// Cấu hình chống spam phía server (miễn phí 100% qua CacheService)
const MIN_FORM_FILL_MS = 2500;       // Chặn bot gửi trong < 2.5 giây
const PHONE_RATE_LIMIT_SEC = 300;    // 1 SĐT chỉ đặt tối đa 1 lịch / 5 phút
const GLOBAL_BURST_WINDOW_SEC = 600; // Cửa sổ chống dội bom: 10 phút
const GLOBAL_BURST_MAX = 15;         // Tối đa 15 lịch / 10 phút toàn tiệm

/**
 * Đọc cấu hình ưu tiên Script Properties, nếu chưa đặt thì lấy từ hằng số đầu file.
 */
function getConfig_() {
  const props = PropertiesService.getScriptProperties();
  return {
    telegramToken: (
      props.getProperty("TELEGRAM_TOKEN") ||
      TELEGRAM_TOKEN ||
      ""
    ).trim(),
    telegramChatId: (
      props.getProperty("TELEGRAM_CHAT_ID") ||
      TELEGRAM_CHAT_ID ||
      ""
    ).trim(),
    sheetId: (props.getProperty("SHEET_ID") || SHEET_ID || "").trim(),
    secretKey: (props.getProperty("SECRET_KEY") || SECRET_KEY || "").trim(),
  };
}

/**
 * Tạo response JSON có kèm CORS headers (Mục 5).
 * Lưu ý: Google Apps Script TextOutput không có setHeader() chính thức trên mọi runtime,
 * nên ta bọc an toàn để không gây lỗi runtime đồng thời hỗ trợ môi trường hỗ trợ header.
 */
function createCorsResponse_(payload) {
  const output = ContentService.createTextOutput(
    JSON.stringify(payload),
  ).setMimeType(ContentService.MimeType.JSON);

  if (typeof output.setHeader === "function") {
    output.setHeader("Access-Control-Allow-Origin", ALLOWED_ORIGIN);
    output.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
    output.setHeader("Access-Control-Allow-Headers", "Content-Type");
  }

  return output;
}

/**
 * Xử lý preflight CORS OPTIONS request.
 */
function doOptions(e) {
  return createCorsResponse_({ ok: true, method: "OPTIONS" });
}

/**
 * Kiểm tra nhanh Web App đang hoạt động khi mở URL bằng trình duyệt.
 */
function doGet(e) {
  return createCorsResponse_({
    ok: true,
    service: "LUMIÈRE Nail Atelier Booking Web App",
    timestamp: new Date().toISOString(),
  });
}

/**
 * Nhận dữ liệu đặt lịch từ Landing Page:
 * 1. Hỗ trợ cả fetch JSON (e.postData.contents) lẫn hidden iframe form (e.parameter).
 * 2. Kiểm tra SECRET_KEY chống spam.
 * 3. Ghi dòng mới vào Google Sheet (appendRow).
 * 4. Gửi thông báo Telegram tới chủ tiệm.
 */
function doPost(e) {
  try {
    const config = getConfig_();
    const data = parseRequestData_(e);

    // 1. Bảo mật: kiểm tra secret key (Mục 6)
    if (config.secretKey) {
      const incomingSecret = (
        data.secret ||
        (e && e.parameter && e.parameter.secret) ||
        ""
      ).trim();
      if (incomingSecret !== config.secretKey) {
        return createCorsResponse_({
          ok: false,
          code: "UNAUTHORIZED",
          error: "Unauthorized: invalid secret key",
        });
      }
    }

    // 1.5. Chống spam Lớp 1 — Honeypot (bẫy bot vô hình): có chữ là bỏ qua âm thầm
    const honeypot = sanitize_(data.website);
    if (honeypot) {
      return createCorsResponse_({ ok: true, ignored: true });
    }

    // 1.6. Chống spam Lớp 2 — Time-Trap: chặn tool gửi quá nhanh (< 2.5 giây)
    const elapsedMs = Number(data.elapsedMs);
    if (!isNaN(elapsedMs) && elapsedMs > 0 && elapsedMs < MIN_FORM_FILL_MS) {
      return createCorsResponse_({
        ok: false,
        code: "TOO_FAST",
        error: "Thao tác quá nhanh. Vui lòng kiểm tra lại thông tin và thử lại sau vài giây.",
      });
    }

    // 2. Validate trường bắt buộc
    const name = sanitize_(data.name);
    const phone = sanitize_(data.phone).replace(/\D/g, "");
    const service = sanitize_(data.service);
    const date = sanitize_(data.date);
    const time = sanitize_(data.time);
    const guests = sanitize_(data.guests || "1");
    const notes = sanitize_(data.notes || "");
    const locale = sanitize_(data.locale || "vi");

    if (!name || !phone || !service || !date || !time) {
      return createCorsResponse_({
        ok: false,
        code: "MISSING_FIELDS",
        error: "Missing required booking fields",
      });
    }

    // 2.5. Chống spam Lớp 3 — Rate Limit theo SĐT + Chống dội bom toàn tiệm (CacheService)
    const cache = CacheService.getScriptCache();
    const phoneCacheKey = "rl_phone_" + phone;
    if (cache.get(phoneCacheKey)) {
      return createCorsResponse_({
        ok: false,
        code: "RATE_LIMIT_PHONE",
        error:
          "Số điện thoại này vừa đặt lịch trong 5 phút gần đây. Vui lòng chờ 5 phút hoặc nhắn Zalo để điều chỉnh.",
      });
    }

    const burstKey = "rl_global_burst";
    const burstCount = Number(cache.get(burstKey) || "0");
    if (burstCount >= GLOBAL_BURST_MAX) {
      return createCorsResponse_({
        ok: false,
        code: "RATE_LIMIT_GLOBAL",
        error:
          "Hệ thống đang nhận quá nhiều yêu cầu cùng lúc. Vui lòng thử lại sau ít phút hoặc gọi Hotline.",
      });
    }

    // 3. Mở Google Sheet & Chống đặt trùng khung giờ (cùng SĐT + Ngày + Giờ)
    const sheet = getOrCreateBookingsSheet_(config.sheetId);
    if (isDuplicateBooking_(sheet, phone, date, time)) {
      return createCorsResponse_({
        ok: false,
        code: "DUPLICATE_BOOKING",
        error:
          "Số điện thoại này đã có lịch hẹn vào đúng khung giờ này rồi. Vui lòng chọn giờ khác hoặc nhắn Zalo để đổi lịch.",
      });
    }

    const nowFormatted = Utilities.formatDate(
      new Date(),
      Session.getScriptTimeZone() || "Asia/Ho_Chi_Minh",
      "yyyy-MM-dd HH:mm:ss",
    );

    sheet.appendRow([
      "'" + nowFormatted,
      name,
      "'" + phone, // Giữ số 0 ở đầu SĐT Việt Nam
      service,
      "'" + date, // Giữ nguyên định dạng yyyy-MM-dd & căn trái thẳng cột
      "'" + time, // Giữ nguyên định dạng HH:mm & căn trái thẳng cột
      guests,
      notes,
      locale,
      "Mới đặt",
    ]);

    // Ghi nhận cache chống spam sau khi lưu thành công
    cache.put(phoneCacheKey, "1", PHONE_RATE_LIMIT_SEC);
    cache.put(burstKey, String(burstCount + 1), GLOBAL_BURST_WINDOW_SEC);

    // 4. Gửi thông báo Telegram
    const telegramResult = sendTelegramNotification_(config, {
      createdAt: nowFormatted,
      name: name,
      phone: phone,
      service: service,
      date: date,
      time: time,
      guests: guests,
      notes: notes,
    });

    return createCorsResponse_({
      ok: true,
      telegramSent: telegramResult.ok,
      timestamp: nowFormatted,
    });
  } catch (err) {
    return createCorsResponse_({
      ok: false,
      error: err && err.message ? err.message : String(err),
    });
  }
}

/**
 * Chạy 1 lần đầu tiên trong Apps Script Editor để tạo Sheet "Bookings" & dòng tiêu đề chuẩn.
 */
function setup() {
  const config = getConfig_();
  const sheet = getOrCreateBookingsSheet_(config.sheetId);
  Logger.log(
    "Setup thành công! Sheet sẵn sàng tại: " + sheet.getParent().getUrl(),
  );
}

/**
 * Chạy thử trong Apps Script Editor để kiểm tra kết nối Telegram Bot.
 */
function testTelegram() {
  const config = getConfig_();
  if (!config.telegramToken || !config.telegramChatId) {
    throw new Error(
      "Vui lòng điền TELEGRAM_TOKEN và TELEGRAM_CHAT_ID trước khi chạy testTelegram().",
    );
  }

  const res = sendTelegramNotification_(config, {
    createdAt: Utilities.formatDate(
      new Date(),
      "Asia/Ho_Chi_Minh",
      "yyyy-MM-dd HH:mm:ss",
    ),
    name: "Khách Test (LUMIÈRE)",
    phone: "0901234567",
    service: "Sơn Gel Trơn / Sơn Thạch Hàn Quốc",
    date: Utilities.formatDate(new Date(), "Asia/Ho_Chi_Minh", "yyyy-MM-dd"),
    time: "14:30",
    guests: "2",
    notes: "Tin nhắn kiểm tra kết nối Telegram từ Apps Script.",
  });

  Logger.log("Kết quả testTelegram: " + JSON.stringify(res));
}

// ==========================================
// INTERNAL HELPERS
// ==========================================

function parseRequestData_(e) {
  if (!e) return {};

  if (e.postData && e.postData.contents) {
    const raw = e.postData.contents.trim();
    if (raw.charAt(0) === "{") {
      try {
        return JSON.parse(raw);
      } catch (err) {
        // Fallback sang e.parameter nếu không phải JSON hợp lệ
      }
    }
  }

  return e.parameter || {};
}

function sanitize_(val) {
  return String(val === undefined || val === null ? "" : val).trim();
}

/**
 * Kiểm tra trùng lịch trong 100 dòng gần nhất (cùng SĐT + Ngày hẹn + Giờ hẹn).
 */
function isDuplicateBooking_(sheet, phone, date, time) {
  const lastRow = sheet.getLastRow();
  if (lastRow <= 1) return false;

  const startRow = Math.max(2, lastRow - 99);
  const numRows = lastRow - startRow + 1;
  // Cột C (3) = SĐT, E (5) = Ngày hẹn, F (6) = Giờ hẹn
  const values = sheet.getRange(startRow, 3, numRows, 4).getDisplayValues();
  const cleanPhone = String(phone).replace(/\D/g, "");

  for (let i = 0; i < values.length; i++) {
    const rowPhone = String(values[i][0] || "").replace(/\D/g, "");
    const rowDate = String(values[i][2] || "").trim();
    const rowTime = String(values[i][3] || "").trim();
    if (rowPhone === cleanPhone && rowDate === date && rowTime === time) {
      return true;
    }
  }
  return false;
}

function getOrCreateBookingsSheet_(sheetId) {
  const ss = sheetId
    ? SpreadsheetApp.openById(sheetId)
    : SpreadsheetApp.getActiveSpreadsheet();

  if (!ss) {
    throw new Error(
      "Không tìm thấy Google Sheet. Hãy điền SHEET_ID hoặc mở Apps Script từ trong Google Sheet.",
    );
  }

  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
  }

  if (sheet.getLastRow() === 0) {
    const headers = [
      "Thời gian gửi",
      "Họ tên",
      "Số điện thoại",
      "Dịch vụ",
      "Ngày hẹn",
      "Giờ hẹn",
      "Số khách",
      "Ghi chú",
      "Ngôn ngữ",
      "Trạng thái",
    ];
    sheet.appendRow(headers);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight("bold");
    sheet.setFrozenRows(1);
  }

  return sheet;
}

function escapeHtml_(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function sendTelegramNotification_(config, booking) {
  if (!config.telegramToken || !config.telegramChatId) {
    return { ok: false, reason: "Missing TELEGRAM_TOKEN or TELEGRAM_CHAT_ID" };
  }

  const text = [
    "✨ <b>LỊCH HẸN MỚI — LUMIÈRE NAIL ATELIER</b>",
    "────────────────────",
    "👤 <b>Khách hàng:</b> " + escapeHtml_(booking.name),
    "📞 <b>SĐT:</b> <code>" + escapeHtml_(booking.phone) + "</code>",
    "💅 <b>Dịch vụ:</b> " + escapeHtml_(booking.service),
    "📅 <b>Ngày hẹn:</b> " + escapeHtml_(booking.date),
    "⏰ <b>Giờ hẹn:</b> " + escapeHtml_(booking.time),
    "👥 <b>Số khách:</b> " + escapeHtml_(booking.guests),
    booking.notes ? "📝 <b>Ghi chú:</b> " + escapeHtml_(booking.notes) : "",
    "────────────────────",
    "🕒 <i>Gửi lúc: " + escapeHtml_(booking.createdAt) + "</i>",
  ]
    .filter(Boolean)
    .join("\n");

  const url =
    "https://api.telegram.org/bot" + config.telegramToken + "/sendMessage";
  const response = UrlFetchApp.fetch(url, {
    method: "post",
    contentType: "application/json",
    payload: JSON.stringify({
      chat_id: config.telegramChatId,
      text: text,
      parse_mode: "HTML",
      disable_web_page_preview: true,
    }),
    muteHttpExceptions: true,
  });

  const code = response.getResponseCode();
  return {
    ok: code >= 200 && code < 300,
    status: code,
    body: response.getContentText(),
  };
}
