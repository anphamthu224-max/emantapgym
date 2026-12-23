/**
 * ============================================================================
 * TOOL QUẢN LÝ CATALOG ORDER ĐỒ TẬP (GOOGLE SHEET + THREADS API CHÍNH CHỦ)
 * ============================================================================
 * Cách hoạt động:
 * 1. Kéo bài đăng mới từ nick Threads của bạn (quyền chỉ đọc threads_basic)
 *    vào tab "MauDoTap" với ô "Duyệt" = TRỐNG (chưa lên web).
 * 2. Tự động sao lưu ảnh sang Cloudinary (miễn phí) để ảnh không bị Meta khóa link.
 * 3. Bạn vào Google Sheet sửa tên, thêm giá tham khảo, chọn danh mục rồi tick ✅ "Duyệt".
 * 4. Website tự động đọc dữ liệu JSON từ hàm doGet() — CHỈ hiển thị dòng đã tick ✅.
 */

const SHEET_PRODUCTS = "MauDoTap";
const SHEET_SETTINGS = "CaiDat";

const PROP_THREADS_TOKEN = "THREADS_ACCESS_TOKEN";
const PROP_FILTER_HASHTAG = "THREADS_FILTER_HASHTAG";
const PROP_SINCE_DATE = "THREADS_SINCE_DATE";
const DEFAULT_SINCE_DATE = "2026-12-13"; // Mặc định chỉ kéo bài từ 13/12/2026 trở đi (giờ VN)
const PINNED_POLICY_PERMALINK_KEY = "DhCCJkNmeod";
const PROP_CLOUDINARY_CLOUD = "CLOUDINARY_CLOUD_NAME";
const PROP_CLOUDINARY_PRESET = "CLOUDINARY_UPLOAD_PRESET";

/**
 * Tự động tạo menu tiếng Việt trên thanh công cụ Google Sheets
 */
function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu("🌸 Quản lý Web Đồ Tập")
    .addItem("1️⃣ Tạo cấu trúc bảng mẫu", "setupSheets")
    .addSeparator()
    .addItem("2️⃣ Kéo bài mới từ Threads (25 bài gần nhất)", "syncThreadsPostsManual")
    .addItem("📥 Kéo bài từ 13/12/2026 đến nay (chạy lần đầu)", "syncAllThreadsHistoryManual")
    .addSeparator()
    .addItem("3️⃣ Nhập Token Threads", "promptThreadsToken")
    .addItem("4️⃣ Đổi ngày bắt đầu kéo bài (mặc định 13/12/2026)", "promptSinceDate")
    .addItem("4️⃣b Cài lọc Hashtag (tuỳ chọn)", "promptFilterHashtag")
    .addItem("5️⃣ Cài Cloudinary lưu ảnh vĩnh viễn", "promptCloudinary")
    .addSeparator()
    .addItem("6️⃣ Bật tự động kéo bài (mỗi 1 tiếng)", "enableHourlySync")
    .addItem("7️⃣ Bật tự động gia hạn Token (30 ngày/lần)", "enableTokenRefreshTrigger")
    .addToUi();
}

/**
 * 1. Tạo sẵn 2 tab "MauDoTap" và "CaiDat" với định dạng pastel + checkbox duyệt bài
 */
function setupSheets() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();

  // --- Tab 1: MauDoTap ---
  let sheet = ss.getSheetByName(SHEET_PRODUCTS);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_PRODUCTS);
  }

  const headers = [
    "Duyệt (✅)",         // A (index 0)
    "Mã mẫu",             // B (index 1)
    "Tên mẫu",            // C (index 2)
    "Danh mục",           // D (index 3)
    "Phân dòng",          // E (index 4) - Tiêu chuẩn / Mã cao cấp
    "Giá tham khảo",      // F (index 5) - vd: 5xx, ~490k, từ 2xx
    "Tình trạng",         // G (index 6)
    "Màu sắc",            // H (index 7)
    "Size",               // I (index 8)
    "Mô tả",              // J (index 9)
    "Link ảnh (mỗi dòng 1 ảnh)", // K (index 10)
    "Link bài Threads",   // L (index 11)
    "Threads Post ID",    // M (index 12) - dùng để tránh kéo trùng bài
    "Ngày đăng",          // N (index 13)
  ];

  sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
  sheet
    .getRange(1, 1, 1, headers.length)
    .setBackground("#F9E1EA")
    .setFontColor("#2F262B")
    .setFontWeight("bold")
    .setVerticalAlignment("middle")
    .setHorizontalAlignment("center");
  sheet.setRowHeight(1, 34);
  sheet.setFrozenRows(1);

  // Định dạng checkbox cho cột A (Duyệt) từ dòng 2 đến 500
  const maxRows = 500;
  sheet.getRange(2, 1, maxRows, 1).insertCheckboxes();

  // Dropdown cho cột D (Danh mục)
  const catRule = SpreadsheetApp.newDataValidation()
    .requireValueInList(
      [
        "Set đồ tập",
        "Áo tập",
        "Quần tập",
        "Giày tập 5 ngón",
        "Collection mới",
      ],
      true
    )
    .setAllowInvalid(true)
    .build();
  sheet.getRange(2, 4, maxRows, 1).setDataValidation(catRule);

  // Dropdown cho cột E (Phân dòng)
  const tierRule = SpreadsheetApp.newDataValidation()
    .requireValueInList(["Tiêu chuẩn", "Mã cao cấp", ""], true)
    .setAllowInvalid(true)
    .build();
  sheet.getRange(2, 5, maxRows, 1).setDataValidation(tierRule);

  // Dropdown cho cột G (Tình trạng)
  const statusRule = SpreadsheetApp.newDataValidation()
    .requireValueInList(["Nhận order", "Có sẵn", "Tạm hết size"], true)
    .setAllowInvalid(true)
    .build();
  sheet.getRange(2, 7, maxRows, 1).setDataValidation(statusRule);

  // Độ rộng cột dễ nhìn
  const widths = [90, 80, 220, 145, 115, 115, 115, 155, 110, 260, 260, 200, 140, 110];
  widths.forEach((w, idx) => sheet.setColumnWidth(idx + 1, w));

  // Thêm 1 dòng ví dụ nếu bảng đang trống
  if (sheet.getLastRow() < 2) {
    sheet.getRange(2, 1, 1, headers.length).setValues([
      [
        true,
        "M01",
        "Set Tập Gân Tăm Hồng Phấn",
        "Set đồ tập",
        "Mã cao cấp",
        "6xx",
        "Nhận order",
        "Hồng phấn · Xanh baby",
        "XS · S · M · L",
        "Chất dệt gân tăm co giãn 4 chiều, cạp cao ôm gọn vòng eo. Giá tham khảo, nhắn shop check giá chuẩn theo tệ nhé!",
        "https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=900&q=80",
        "https://www.threads.com/@bemybabiboo",
        "SAMPLE_001",
        Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "yyyy-MM-dd"),
      ],
    ]);
  }

  // --- Tab 2: CaiDat (tùy chỉnh thông tin shop ngay trên Sheet, khỏi sửa code) ---
  let settingsSheet = ss.getSheetByName(SHEET_SETTINGS);
  if (!settingsSheet) {
    settingsSheet = ss.insertSheet(SHEET_SETTINGS);
    settingsSheet.getRange(1, 1, 1, 3).setValues([["Mã cài đặt", "Giá trị hiển thị", "Ghi chú"]]);
    settingsSheet
      .getRange(1, 1, 1, 3)
      .setBackground("#E6F2FC")
      .setFontColor("#2F262B")
      .setFontWeight("bold");
    settingsSheet.setFrozenRows(1);

    const defaults = [
      ["shopName", "em an tập gym", "Tên shop hiện ở đầu trang"],
      [
        "shopTagline",
        "Nhận order (có cọc) đồ tập gymwear · 7–14 ngày tùy sản phẩm · Luôn công khai giá tham khảo",
        "Dòng giới thiệu ngắn dưới tên shop",
      ],
      ["shopAvatarUrl", "", "Link ảnh avatar shop (để trống sẽ hiện 2 chữ cái đầu EA)"],
      [
        "priceBannerText",
        "Tất cả giá trên web đều là giá tham khảo, có thể thay đổi nhẹ theo tỷ giá tệ & thời điểm order. Shop đi làm văn phòng nên có lúc rep hơi chậm — cậu cứ xem mẫu, lưu mã rồi nhắn 1 tin để shop báo giá chuẩn & tư vấn size nha!",
        "Dòng lưu ý giá tham khảo ở đầu trang",
      ],
      ["threadsUrl", "https://www.threads.com/@bemybabiboo", "Link trang Threads của bạn"],
      ["instagramUrl", "https://www.instagram.com/bemybabiboo/", "Link trang Instagram của bạn"],
      ["facebookUrl", "https://m.me/your_facebook_page", "Link nhắn tin Facebook (khi mở bán)"],
      ["facebookEnabled", "FALSE", "Đổi thành TRUE khi bạn bắt đầu mở kênh Facebook"],
    ];
    settingsSheet.getRange(2, 1, defaults.length, 3).setValues(defaults);
    settingsSheet.setColumnWidth(1, 170);
    settingsSheet.setColumnWidth(2, 420);
    settingsSheet.setColumnWidth(3, 300);
  }

  SpreadsheetApp.getUi().alert(
    "Xong rồi! Đã tạo 2 tab 'MauDoTap' và 'CaiDat'.\n\n" +
      "- Tab 'MauDoTap': Quản lý mẫu & tick ✅ Duyệt để đưa lên web.\n" +
      "- Tab 'CaiDat': Đổi tên shop, link Threads/IG/FB bất cứ lúc nào."
  );
}

/**
 * 2. Cài đặt thông số bí mật (lưu riêng trong Script Properties, không lộ ra Sheet)
 */
function promptThreadsToken() {
  const ui = SpreadsheetApp.getUi();
  const res = ui.prompt(
    "Nhập Threads Access Token",
    "Dán Long-Lived Access Token từ Meta Developer vào đây (chỉ cần quyền threads_basic):",
    ui.ButtonSet.OK_CANCEL
  );
  if (res.getSelectedButton() === ui.Button.OK) {
    const token = res.getResponseText().trim();
    if (token) {
      PropertiesService.getScriptProperties().setProperty(PROP_THREADS_TOKEN, token);
      ui.alert("Đã lưu Token Threads thành công!");
    }
  }
}

function promptSinceDate() {
  const ui = SpreadsheetApp.getUi();
  const current = PropertiesService.getScriptProperties().getProperty(PROP_SINCE_DATE) || DEFAULT_SINCE_DATE;
  const res = ui.prompt(
    "Chọn ngày bắt đầu kéo bài Threads",
    "Nhập ngày theo định dạng YYYY-MM-DD (mặc định: 2026-12-13).\n" +
      "Tool sẽ CHỈ kéo các bài đăng từ ngày này trở về sau.\n\n" +
      "Hiện tại: " + current,
    ui.ButtonSet.OK_CANCEL
  );
  if (res.getSelectedButton() === ui.Button.OK) {
    const val = res.getResponseText().trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(val)) {
      PropertiesService.getScriptProperties().setProperty(PROP_SINCE_DATE, val);
      ui.alert("Đã lưu! Từ giờ tool chỉ kéo bài từ ngày " + val + " trở đi.");
    } else {
      ui.alert("Định dạng ngày chưa đúng (ví dụ hợp lệ: 2026-12-13).");
    }
  }
}

function promptFilterHashtag() {
  const ui = SpreadsheetApp.getUi();
  const current = PropertiesService.getScriptProperties().getProperty(PROP_FILTER_HASHTAG) || "";
  const res = ui.prompt(
    "Lọc theo Hashtag (tuỳ chọn)",
    "Nếu bạn chỉ muốn kéo bài có gắn hashtag (vd: #order hoặc #mau), hãy nhập vào đây.\n" +
      "Để TRỐNG nếu muốn kéo tất cả bài có ảnh vào danh sách chờ duyệt.\n\n" +
      "Hiện tại: " + (current || "(đang kéo tất cả bài có ảnh)"),
    ui.ButtonSet.OK_CANCEL
  );
  if (res.getSelectedButton() === ui.Button.OK) {
    PropertiesService.getScriptProperties().setProperty(
      PROP_FILTER_HASHTAG,
      res.getResponseText().trim().toLowerCase()
    );
    ui.alert("Đã cập nhật bộ lọc hashtag!");
  }
}

function promptCloudinary() {
  const ui = SpreadsheetApp.getUi();
  const props = PropertiesService.getScriptProperties();

  const r1 = ui.prompt(
    "Cài đặt Cloudinary (Bước 1/2)",
    "Nhập Cloud Name (xem ở Dashboard của cloudinary.com, gói miễn phí 25GB):",
    ui.ButtonSet.OK_CANCEL
  );
  if (r1.getSelectedButton() !== ui.Button.OK) return;

  const r2 = ui.prompt(
    "Cài đặt Cloudinary (Bước 2/2)",
    "Nhập Unsigned Upload Preset Name (tạo trong Settings -> Upload -> Upload presets):",
    ui.ButtonSet.OK_CANCEL
  );
  if (r2.getSelectedButton() !== ui.Button.OK) return;

  props.setProperty(PROP_CLOUDINARY_CLOUD, r1.getResponseText().trim());
  props.setProperty(PROP_CLOUDINARY_PRESET, r2.getResponseText().trim());
  ui.alert("Đã lưu cấu hình Cloudinary! Từ giờ ảnh kéo từ Threads sẽ tự động sao lưu vĩnh viễn.");
}

/**
 * 3. Kéo bài mới từ Threads API -> ghi vào Google Sheet ở trạng thái CHỜ DUYỆT (Duyệt = FALSE)
 */
function syncThreadsPostsManual() {
  const result = syncThreadsPosts({ fetchAllPages: false });
  SpreadsheetApp.getUi().alert(
    result.added > 0
      ? `Đã kéo thêm ${result.added} bài mới (từ ${result.sinceDate} trở đi) vào đầu bảng!\nMở tab '${SHEET_PRODUCTS}' chỉnh tên/giá rồi tick ✅ để đưa lên web nhé.`
      : `Chưa có bài mới nào từ ${result.sinceDate} đến nay (hoặc tất cả đã có sẵn trong bảng).`
  );
}

function syncAllThreadsHistoryManual() {
  const result = syncThreadsPosts({ fetchAllPages: true });
  const moreMsg = result.hitTimeLimit
    ? "\n\n(Còn bài chưa tải kịp ảnh do giới hạn thời gian Google — bạn bấm lại nút này 1 lần nữa để kéo nốt phần còn lại, không bị trùng bài đâu nhé!)"
    : "";
  SpreadsheetApp.getUi().alert(
    result.added > 0
      ? `Đã kéo tổng cộng ${result.added} bài đăng từ ngày ${result.sinceDate} đến nay (kèm sao lưu ảnh) vào bảng chờ duyệt!${moreMsg}`
      : `Toàn bộ bài có ảnh từ ngày ${result.sinceDate} đến nay đã có sẵn trong bảng rồi nhé!`
  );
}

function syncThreadsPosts(options) {
  const opts = options || {};
  const fetchAllPages = Boolean(opts.fetchAllPages);
  const startTimeMs = Date.now();
  const MAX_RUN_MS = 4.5 * 60 * 1000; // Dừng an toàn trước mốc 6 phút của Apps Script

  const props = PropertiesService.getScriptProperties();
  const token = props.getProperty(PROP_THREADS_TOKEN);
  const sinceDateStr = (props.getProperty(PROP_SINCE_DATE) || DEFAULT_SINCE_DATE).trim();
  const sinceMs = new Date(sinceDateStr + "T00:00:00+07:00").getTime();

  if (!token) {
    Logger.log("Chưa cài THREADS_ACCESS_TOKEN.");
    return { added: 0, hitTimeLimit: false, sinceDate: sinceDateStr };
  }

  const filterHashtag = (props.getProperty(PROP_FILTER_HASHTAG) || "").trim().toLowerCase();
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(SHEET_PRODUCTS);
  if (!sheet) {
    throw new Error(`Không tìm thấy tab '${SHEET_PRODUCTS}'. Hãy chạy bước 1 trước.`);
  }

  // Đọc danh sách Threads Post ID đã có để không kéo trùng
  const lastRow = sheet.getLastRow();
  const existingIds = new Set();
  let maxCodeNum = 0;

  if (lastRow >= 2) {
    const codeVals = sheet.getRange(2, 2, lastRow - 1, 1).getValues();
    const idVals = sheet.getRange(2, 13, lastRow - 1, 1).getValues();
    codeVals.forEach((r) => {
      const m = String(r[0] || "").match(/^M(\d+)$/i);
      if (m) maxCodeNum = Math.max(maxCodeNum, parseInt(m[1], 10));
    });
    idVals.forEach((r) => {
      const id = String(r[0] || "").trim();
      if (id) existingIds.add(id);
    });
  }

  // Gọi Threads Graph API chính chủ (chỉ đọc), lọc từ ngày sinceDateStr (mặc định 13/12/2026)
  const fields =
    "id,text,media_type,media_url,thumbnail_url,permalink,timestamp,children{id,media_type,media_url,thumbnail_url}";
  const sinceUnix = Math.floor(sinceMs / 1000);
  let nextUrl =
    "https://graph.threads.net/v1.0/me/threads?fields=" +
    encodeURIComponent(fields) +
    "&since=" +
    encodeURIComponent(String(sinceUnix)) +
    "&limit=25&access_token=" +
    encodeURIComponent(token);

  const collectedPosts = [];
  let hitTimeLimit = false;
  let reachedOlderThanSince = false;
  let pageCount = 0;
  const maxPages = fetchAllPages ? 40 : 1;

  while (nextUrl && pageCount < maxPages && !reachedOlderThanSince) {
    if (Date.now() - startTimeMs > MAX_RUN_MS) {
      hitTimeLimit = true;
      break;
    }
    pageCount += 1;

    const response = UrlFetchApp.fetch(nextUrl, { muteHttpExceptions: true });
    const statusCode = response.getResponseCode();
    const body = JSON.parse(response.getContentText() || "{}");

    if (statusCode !== 200 || !Array.isArray(body.data)) {
      throw new Error(
        "Lỗi gọi Threads API (" + statusCode + "): " + JSON.stringify(body.error || body)
      );
    }

    body.data.forEach((post) => {
      const postId = String(post.id || "").trim();
      if (!postId || existingIds.has(postId)) return;

      // Chặn cứng mọi bài đăng trước ngày 13/12/2026 (hoặc ngày sinceDateStr đã cấu hình)
      if (post.timestamp) {
        const postMs = new Date(post.timestamp).getTime();
        if (Number.isFinite(postMs) && postMs < sinceMs) {
          reachedOlderThanSince = true;
          return;
        }
      }

      const permalink = String(post.permalink || "");
      const caption = String(post.text || "").trim();
      // Tự bỏ qua bài ghim lưu ý order (đã đưa riêng lên mục Lưu ý trên web)
      if (
        permalink.includes(PINNED_POLICY_PERMALINK_KEY) ||
        caption.toLowerCase().includes("đọc nhanh giúp tui vài dòng trước khi order")
      ) {
        return;
      }

      if (filterHashtag && !caption.toLowerCase().includes(filterHashtag)) {
        return;
      }

      const rawImages = extractPostImages_(post);
      if (rawImages.length === 0) return;

      existingIds.add(postId);
      collectedPosts.push({ post, caption, rawImages });
    });

    nextUrl =
      fetchAllPages && !reachedOlderThanSince && body.paging && body.paging.next
        ? body.paging.next
        : null;
  }

  // Xử lý từ bài cũ -> mới trong lô kéo về để mã mẫu M01, M02 tăng dần đẹp mắt
  const postsToInsert = [];
  const reversed = collectedPosts.slice().reverse();

  for (let i = 0; i < reversed.length; i += 1) {
    if (Date.now() - startTimeMs > MAX_RUN_MS) {
      hitTimeLimit = true;
      break;
    }
    const { post, caption, rawImages } = reversed[i];
    const postId = String(post.id || "").trim();

    // Sao lưu ảnh sang Cloudinary để không bị Meta làm hết hạn link
    const permanentImages = rawImages.map((url) => backupImageToCloudinary_(url));

    maxCodeNum += 1;
    const code = "M" + String(maxCodeNum).padStart(2, "0");
    const firstLine = caption.split(/\r?\n/)[0].slice(0, 72) || "Mẫu đồ tập mới " + code;
    const lowerCap = caption.toLowerCase();
    const guessedTier = lowerCap.includes("cao cấp") || lowerCap.includes("cao cap")
      ? "Mã cao cấp"
      : lowerCap.includes("trung bình") || lowerCap.includes("tiêu chuẩn")
      ? "Tiêu chuẩn"
      : "";
    const guessedCategory = lowerCap.includes("giày") || lowerCap.includes("5 ngón")
      ? "Giày tập 5 ngón"
      : lowerCap.includes("collection") || lowerCap.includes("noel")
      ? "Collection mới"
      : "Set đồ tập";
    const postDate = post.timestamp
      ? Utilities.formatDate(new Date(post.timestamp), Session.getScriptTimeZone(), "yyyy-MM-dd")
      : Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "yyyy-MM-dd");

    postsToInsert.push([
      false, // A: Duyệt = FALSE (chờ bạn kiểm tra & tick ✅)
      code, // B: Mã mẫu
      firstLine, // C: Tên mẫu gợi ý từ dòng đầu caption
      guessedCategory, // D: Danh mục gợi ý
      guessedTier, // E: Phân dòng (Tiêu chuẩn / Mã cao cấp)
      "", // F: Giá tham khảo (bạn tự điền, vd: 5xx / ~490k)
      "Nhận order", // G: Tình trạng
      "", // H: Màu sắc
      guessedCategory === "Giày tập 5 ngón" ? "36 · 37 · 38 · 39 · 40 · 41" : "XS · S · M · L", // I: Size
      caption, // J: Mô tả gốc từ Threads
      permanentImages.join("\n"), // K: Danh sách link ảnh
      post.permalink || "", // L: Link bài gốc trên Threads
      postId, // M: Threads Post ID
      postDate, // N: Ngày đăng
    ]);
  }

  if (postsToInsert.length > 0) {
    // Chèn lên ngay dưới dòng tiêu đề (dòng 2) để bài mới nhất nằm trên cùng
    sheet.insertRowsAfter(1, postsToInsert.length);
    const orderedNewestFirst = postsToInsert.slice().reverse();
    sheet.getRange(2, 1, orderedNewestFirst.length, 14).setValues(orderedNewestFirst);
    sheet.getRange(2, 1, orderedNewestFirst.length, 1).insertCheckboxes();
  }

  return { added: postsToInsert.length, hitTimeLimit: hitTimeLimit, sinceDate: sinceDateStr };
}

/**
 * Lấy danh sách ảnh từ bài đơn / carousel / video thumbnail
 */
function extractPostImages_(post) {
  const urls = [];
  if (post.media_type === "CAROUSEL_ALBUM" && post.children && Array.isArray(post.children.data)) {
    post.children.data.forEach((child) => {
      if (child.media_type === "IMAGE" && child.media_url) {
        urls.push(child.media_url);
      } else if (child.media_type === "VIDEO" && child.thumbnail_url) {
        urls.push(child.thumbnail_url);
      }
    });
  } else if (post.media_type === "IMAGE" && post.media_url) {
    urls.push(post.media_url);
  } else if (post.media_type === "VIDEO" && post.thumbnail_url) {
    urls.push(post.thumbnail_url);
  }
  return urls;
}

/**
 * Sao lưu ảnh sang Cloudinary gói miễn phí (nếu đã cài đặt).
 * Nếu chưa cài Cloudinary thì trả về URL gốc để bạn vẫn test thử được.
 */
function backupImageToCloudinary_(sourceUrl) {
  const props = PropertiesService.getScriptProperties();
  const cloudName = (props.getProperty(PROP_CLOUDINARY_CLOUD) || "").trim();
  const preset = (props.getProperty(PROP_CLOUDINARY_PRESET) || "").trim();
  if (!cloudName || !preset) {
    return sourceUrl;
  }

  try {
    const endpoint = `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`;
    const res = UrlFetchApp.fetch(endpoint, {
      method: "post",
      payload: {
        file: sourceUrl,
        upload_preset: preset,
        folder: "activewear-catalog",
      },
      muteHttpExceptions: true,
    });
    const json = JSON.parse(res.getContentText() || "{}");
    if (res.getResponseCode() === 200 && json.secure_url) {
      // Tự động tối ưu nhẹ ảnh (f_auto,q_auto,w_1080) để khách mở 4G siêu nhanh
      return json.secure_url.replace("/upload/", "/upload/f_auto,q_auto,w_1080/");
    }
    Logger.log("Cloudinary upload fallback: " + res.getContentText());
  } catch (err) {
    Logger.log("Cloudinary upload error: " + err);
  }
  return sourceUrl;
}

/**
 * 4. Tự động gia hạn Threads Long-Lived Token (hạn 60 ngày -> tự làm mới mỗi 30 ngày)
 */
function refreshThreadsToken() {
  const props = PropertiesService.getScriptProperties();
  const token = props.getProperty(PROP_THREADS_TOKEN);
  if (!token) return;

  const url =
    "https://graph.threads.net/refresh_access_token?grant_type=th_refresh_token&access_token=" +
    encodeURIComponent(token);

  const res = UrlFetchApp.fetch(url, { muteHttpExceptions: true });
  const json = JSON.parse(res.getContentText() || "{}");
  if (res.getResponseCode() === 200 && json.access_token) {
    props.setProperty(PROP_THREADS_TOKEN, json.access_token);
    Logger.log("Đã tự động gia hạn Threads Access Token thành công.");
  } else {
    Logger.log("Không gia hạn được token: " + res.getContentText());
  }
}

/**
 * 5. Bật lịch tự chạy (Triggers)
 */
function enableHourlySync() {
  removeTriggersByHandler_("syncThreadsPosts");
  ScriptApp.newTrigger("syncThreadsPosts").timeBased().everyHours(1).create();
  SpreadsheetApp.getUi().alert("Đã bật tự động kéo bài từ Threads mỗi 1 tiếng!");
}

function enableTokenRefreshTrigger() {
  removeTriggersByHandler_("refreshThreadsToken");
  ScriptApp.newTrigger("refreshThreadsToken").timeBased().everyDays(30).create();
  SpreadsheetApp.getUi().alert("Đã bật tự động gia hạn Token Threads định kỳ mỗi 30 ngày!");
}

function removeTriggersByHandler_(handlerName) {
  ScriptApp.getProjectTriggers().forEach((t) => {
    if (t.getHandlerFunction() === handlerName) {
      ScriptApp.deleteTrigger(t);
    }
  });
}

/**
 * 6. API Web App cho Website đọc dữ liệu (CHỈ xuất các dòng đã tick ✅ Duyệt!)
 */
function doGet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(SHEET_PRODUCTS);

  const items = [];
  if (sheet && sheet.getLastRow() >= 2) {
    const rows = sheet.getRange(2, 1, sheet.getLastRow() - 1, 14).getValues();
    rows.forEach((row) => {
      const approved = row[0] === true || String(row[0]).toLowerCase() === "true";
      if (!approved) return;

      const images = String(row[10] || "")
        .split(/[\r\n,|]+/)
        .map((s) => s.trim())
        .filter(Boolean);

      if (!row[2] && images.length === 0) return;

      items.push({
        code: String(row[1] || "").trim(),
        name: String(row[2] || "").trim(),
        category: String(row[3] || "Set đồ tập").trim(),
        tier: String(row[4] || "").trim(),
        priceText: String(row[5] || "").trim(),
        price: String(row[5] || "").trim(),
        status: String(row[6] || "Nhận order").trim(),
        colors: String(row[7] || "").trim(),
        sizes: String(row[8] || "XS · S · M · L").trim(),
        description: String(row[9] || "").trim(),
        images: images,
        threadsUrl: String(row[11] || "").trim(),
        date: row[13] instanceof Date
          ? Utilities.formatDate(row[13], Session.getScriptTimeZone(), "yyyy-MM-dd")
          : String(row[13] || "").trim(),
      });
    });
  }

  // Đọc thêm tab CaiDat nếu có
  const settings = {};
  const settingsSheet = ss.getSheetByName(SHEET_SETTINGS);
  if (settingsSheet && settingsSheet.getLastRow() >= 2) {
    const sRows = settingsSheet.getRange(2, 1, settingsSheet.getLastRow() - 1, 2).getValues();
    sRows.forEach((r) => {
      const k = String(r[0] || "").trim();
      const v = String(r[1] || "").trim();
      if (k) settings[k] = v;
    });
  }

  return ContentService.createTextOutput(
    JSON.stringify({
      updatedAt: new Date().toISOString(),
      settings: settings,
      items: items,
    })
  ).setMimeType(ContentService.MimeType.JSON);
}
