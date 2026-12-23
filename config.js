/**
 * CẤU HÌNH SHOP — em an tập gym (@bemybabiboo)
 * Sau khi cài Google Sheet + Apps Script, chỉ cần dán link Web App vào SHEET_API_URL bên dưới.
 */
window.SHOP_CONFIG = {
  // 1. ID của bảng Google Sheet quản lý mẫu (web tự đọc trực tiếp từ Sheet này!)
  GOOGLE_SHEET_ID: "1O6LhB7IQQ8SQcjK4RM5uZMoD7jrj0DzU0h66fTJFJWs",

  // (Tuỳ chọn) Nếu về sau bạn triển khai Apps Script Web App thì dán link vào đây
  SHEET_API_URL: "",

  // 2. Thông tin hiển thị đầu trang (nếu tab "CaiDat" trong Google Sheet có dữ liệu, web tự lấy từ Sheet)
  shopName: "em an tập gym",
  shopHandle: "@bemybabiboo",
  shopLocation: "Hà Nội",
  shopTagline:
    "Nhận order (có cọc) đồ tập gymwear · 7–14 ngày tùy sản phẩm · Luôn công khai giá tham khảo",
  shopAvatarText: "EA",
  shopAvatarUrl: "",

  // 3. Ghi chú giá tham khảo (hiện ở banner đầu trang & trong từng sản phẩm)
  priceBannerText:
    "Tất cả giá trên web đều là giá tham khảo, có thể thay đổi nhẹ theo tỷ giá tệ & thời điểm order. Shop đi làm văn phòng nên có lúc rep hơi chậm — cậu cứ xem mẫu, lưu mã rồi nhắn 1 tin để shop báo giá chuẩn & tư vấn size nha!",
  priceDetailNote:
    "Giá tham khảo (có thể thay đổi theo tỷ giá tệ & thời điểm order). Nhắn shop báo giá lẻ từng món hoặc cả set.",

  // 4. Kênh chốt đơn của shop
  channels: {
    threads: {
      enabled: true,
      label: "Nhắn Threads",
      handle: "@bemybabiboo",
      url: "https://www.threads.com/@bemybabiboo",
    },
    instagram: {
      enabled: true,
      label: "Nhắn Instagram",
      handle: "@bemybabiboo",
      url: "https://www.instagram.com/bemybabiboo/",
    },
    facebook: {
      // Khi nào mở bán trên Facebook, đổi enabled thành true (hoặc bật ngay trong tab CaiDat của Google Sheet)
      enabled: false,
      showComingSoon: true,
      label: "Facebook",
      handle: "Facebook Page",
      url: "https://m.me/your_facebook_page",
    },
  },

  // 5. Danh mục khớp thực tế sản phẩm của shop
  categories: [
    "Tất cả",
    "Set đồ tập",
    "Áo tập",
    "Quần tập",
    "Giày tập 5 ngón",
    "Collection mới",
  ],

  // 6. Thời gian order dự kiến
  orderLeadTime: "Order có cọc · Về sau 7–14 ngày tùy sản phẩm · 📍 Hà Nội",
};
