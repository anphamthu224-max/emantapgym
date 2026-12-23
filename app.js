(() => {
  "use strict";

  const CFG = window.SHOP_CONFIG || {};

  // Dữ liệu mẫu hiển thị sẵn khi chưa gắn link Google Sheet (tuyệt đối không nhắc tên hãng)
  const DEMO_PRODUCTS = [
    {
      code: "M01",
      name: "Set Tập Gân Tăm Hồng Phấn (Bra + Legging)",
      category: "Set đồ tập",
      tier: "Mã cao cấp",
      price: 620000,
      priceText: "6xx",
      status: "Nhận order",
      colors: "Hồng phấn · Kem sữa · Xanh baby",
      sizes: "XS · S · M · L",
      description:
        "Chất dệt gân tăm co giãn 4 chiều ôm gọn vòng eo, tôn dáng rất xinh. Có nhận order lẻ áo hoặc quần — nhắn shop báo giá chi tiết từng món nha.",
      images: ["./assets/m01-blush-set.jpg"],
      threadsUrl: "https://www.threads.com/@bemybabiboo",
      date: "2026-12-22",
    },
    {
      code: "M02",
      name: "Set Cổ Yếm & Quần Short Xanh Baby Blue",
      category: "Set đồ tập",
      tier: "Tiêu chuẩn",
      price: 520000,
      priceText: "5xx",
      status: "Nhận order",
      colors: "Xanh baby · Hồng pastel · Đen",
      sizes: "XS · S · M · L",
      description:
        "Áo cổ yếm tôn vai gầy, sẵn mút ngực tháo rời tiện lợi. Quần short cạp cao nâng form, vải mịn mát thấm hút mồ hôi tốt.",
      images: ["./assets/m02-baby-blue-shorts.jpg"],
      threadsUrl: "https://www.threads.com/@bemybabiboo",
      date: "2026-12-21",
    },
    {
      code: "M03",
      name: "Áo Khoác Zip Kem Sữa & Quần Loe Xanh Pastel",
      category: "Collection mới",
      tier: "Mã cao cấp",
      price: 650000,
      priceText: "6xx",
      status: "Nhận order",
      colors: "Kem sữa · Xanh pastel · Hồng nhạt",
      sizes: "S · M · L",
      description:
        "Áo khoác kéo khóa ôm chiết eo nhẹ, tay áo xỏ ngón. Nhận order lẻ áo khoác hoặc nguyên set kèm quần tập ống loe hack chân dài.",
      images: ["./assets/m03-cream-jacket-flare.jpg"],
      threadsUrl: "https://www.threads.com/@bemybabiboo",
      date: "2026-12-20",
    },
    {
      code: "M04",
      name: "Áo Tay Dài Hở Lưng & Quần Short Hồng Đất",
      category: "Áo tập",
      tier: "Tiêu chuẩn",
      price: 290000,
      priceText: "từ 2xx",
      status: "Nhận order",
      colors: "Hồng đất · Trắng kem · Xám nhạt",
      sizes: "XS · S · M · L",
      description:
        "Form áo crop tay dài khoét lưng sâu siêu nữ tính cho buổi tập pilates/gym. Có thể đặt lẻ áo hoặc mix cùng quần short đồng màu.",
      images: ["./assets/m04-dusty-rose-openback.jpg"],
      threadsUrl: "https://www.threads.com/@bemybabiboo",
      date: "2026-12-19",
    },
    {
      code: "M05",
      name: "Legging Ôm Form & Bra Cổ Tròn Xanh Periwinkle",
      category: "Quần tập",
      tier: "Mã cao cấp",
      price: 590000,
      priceText: "5xx",
      status: "Nhận order",
      colors: "Xanh periwinkle · Hồng phấn · Nâu cacao",
      sizes: "XS · S · M · L · XL",
      description:
        "Legging không đường may trước mặc gọn đẹp, nâng mông tự nhiên. Chất dày dặn co giãn tốt, màu pastel sáng da cực kỳ.",
      images: ["./assets/m05-periwinkle-set.jpg"],
      threadsUrl: "https://www.threads.com/@bemybabiboo",
      date: "2026-12-18",
    },
    {
      code: "M06",
      name: "Romper Tập Liền Thân Vàng Bơ Pastel",
      category: "Collection mới",
      tier: "Tiêu chuẩn",
      price: 450000,
      priceText: "4xx",
      status: "Tạm hết size",
      colors: "Vàng bơ · Hồng sữa · Xanh baby",
      sizes: "XS · S · M",
      description:
        "Bộ liền thân 1 mảnh tiện gọn không lo xô lệch khi tập. Nhắn shop canh restock đợt tiếp theo nhé.",
      images: ["./assets/m06-butter-romper.jpg"],
      threadsUrl: "https://www.threads.com/@bemybabiboo",
      date: "2026-12-17",
    },
  ];

  const state = {
    products: [],
    category: "Tất cả",
    search: "",
    sort: "newest",
    onlyAvailable: false,
    savedCodes: loadSavedCodes(),
    activeProduct: null,
    galleryIdx: 0,
  };

  // Helpers
  function removeAccents(str) {
    return String(str || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d")
      .replace(/Đ/g, "D")
      .toLowerCase();
  }

  function formatPrice(item) {
    if (item.priceText) return item.priceText;
    const num = Number(item.price);
    if (!Number.isFinite(num) || num <= 0) return "Nhắn check giá";
    if (num >= 1000) {
      return `~${Math.round(num / 1000)}k`;
    }
    return `~${num}k`;
  }

  function parsePriceNumber(val) {
    if (typeof val === "number") return val;
    const raw = String(val || "").toLowerCase();
    const xxMatch = raw.match(/(\d)\s*xx/);
    if (xxMatch) return Number(xxMatch[1]) * 100000;
    const cleaned = raw.replace(/[^\d]/g, "");
    const n = Number(cleaned);
    if (!Number.isFinite(n) || n === 0) return 0;
    return n < 2000 ? n * 1000 : n;
  }

  function isAvailableStatus(status) {
    const s = removeAccents(status);
    return !s.includes("het") && !s.includes("ngung") && !s.includes("tam an");
  }

  function statusClass(status) {
    const s = removeAccents(status);
    if (s.includes("het") || s.includes("ngung")) return "status-pill--paused";
    if (s.includes("san")) return "status-pill--ready";
    return "status-pill--order";
  }

  function loadSavedCodes() {
    try {
      const raw = localStorage.getItem("softmove_saved_codes");
      const arr = JSON.parse(raw || "[]");
      return Array.isArray(arr) ? arr : [];
    } catch {
      return [];
    }
  }

  function persistSavedCodes() {
    try {
      localStorage.setItem("softmove_saved_codes", JSON.stringify(state.savedCodes));
    } catch {
      // Ignore storage quota errors
    }
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById("toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(ta);
      return ok;
    }
  }

  // Render Header & Social Channels
  function applyBranding(settings = {}) {
    const shopName = settings.shopName || CFG.shopName || "Soft Move Studio";
    const shopTagline = settings.shopTagline || CFG.shopTagline || "";
    const priceBanner = settings.priceBannerText || CFG.priceBannerText || "";
    const avatarUrl = settings.shopAvatarUrl || CFG.shopAvatarUrl || "";

    document.title = `${shopName} — Catalog Order Đồ Tập`;
    document.getElementById("brandTitle").textContent = shopName;
    document.getElementById("brandTagline").textContent = shopTagline;
    if (priceBanner) {
      document.getElementById("priceBannerText").textContent = priceBanner;
    }
    if (CFG.priceDetailNote) {
      document.getElementById("modalPriceNote").textContent = CFG.priceDetailNote;
    }
    if (CFG.orderLeadTime) {
      document.querySelector("#modalLeadtime span").textContent = CFG.orderLeadTime;
    }

    const avatarEl = document.getElementById("brandAvatar");
    if (avatarUrl) {
      avatarEl.innerHTML = `<img src="${avatarUrl}" alt="${shopName}" />`;
    } else {
      avatarEl.textContent = CFG.shopAvatarText || shopName.slice(0, 2).toUpperCase();
    }

    renderHeaderSocials(settings);
  }

  function getActiveChannels(settings = {}) {
    const ch = CFG.channels || {};
    const list = [];
    const threadsUrl = settings.threadsUrl || ch.threads?.url;
    const igUrl = settings.instagramUrl || ch.instagram?.url;
    const fbUrl = settings.facebookUrl || ch.facebook?.url;
    const fbEnabled =
      settings.facebookEnabled !== undefined
        ? String(settings.facebookEnabled).toLowerCase() === "true"
        : Boolean(ch.facebook?.enabled);

    if (ch.threads?.enabled !== false && threadsUrl) {
      list.push({
        key: "threads",
        label: ch.threads?.label || "Threads",
        url: threadsUrl,
        btnClass: "social-btn--threads",
        modalBtnClass: "btn-primary",
      });
    }
    if (ch.instagram?.enabled !== false && igUrl) {
      list.push({
        key: "instagram",
        label: ch.instagram?.label || "Instagram",
        url: igUrl,
        btnClass: "social-btn--ig",
        modalBtnClass: "btn-sky",
      });
    }
    if (fbEnabled && fbUrl) {
      list.push({
        key: "facebook",
        label: ch.facebook?.label || "Facebook",
        url: fbUrl,
        btnClass: "social-btn--fb",
        modalBtnClass: "btn-ghost",
      });
    }
    return { list, showFbSoon: !fbEnabled && Boolean(ch.facebook?.showComingSoon) };
  }

  function channelIconSvg(key) {
    if (key === "threads") {
      return `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12a7 7 0 1 0-3.2 5.9"></path><path d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z"></path><path d="M15 9v3.5a2.5 2.5 0 0 0 5 0V12"></path></svg>`;
    }
    if (key === "instagram") {
      return `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg>`;
    }
    return `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path></svg>`;
  }

  function renderHeaderSocials(settings = {}) {
    const bar = document.getElementById("socialBar");
    const { list, showFbSoon } = getActiveChannels(settings);
    const items = list.map(
      (c) => `
      <a class="social-btn ${c.btnClass}" href="${c.url}" target="_blank" rel="noopener noreferrer">
        ${channelIconSvg(c.key)}
        <span>${c.label}</span>
      </a>`
    );

    if (showFbSoon) {
      items.push(`
      <span class="social-btn social-btn--fb social-btn--soon" title="Kênh Facebook sắp ra mắt">
        ${channelIconSvg("facebook")}
        <span>Facebook</span>
        <span class="soon-tag">Sắp mở</span>
      </span>`);
    }

    items.push(`
      <button type="button" class="social-btn" id="openPolicyBtn">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
          <polyline points="14 2 14 8 20 8"></polyline>
          <line x1="16" y1="13" x2="8" y2="13"></line>
          <line x1="16" y1="17" x2="8" y2="17"></line>
        </svg>
        <span>Lưu ý Order &amp; Bảo quản</span>
      </button>`);

    bar.innerHTML = items.join("");
    const policyBtn = document.getElementById("openPolicyBtn");
    if (policyBtn) {
      policyBtn.addEventListener("click", () => {
        const pm = document.getElementById("policyModal");
        if (pm) {
          pm.classList.add("open");
          document.body.style.overflow = "hidden";
        }
      });
    }
  }

  // Categories
  function renderCategories() {
    const strip = document.getElementById("categoryStrip");
    const catsFromData = Array.from(
      new Set(state.products.map((p) => p.category).filter(Boolean))
    );
    const baseCats = Array.isArray(CFG.categories) && CFG.categories.length
      ? CFG.categories
      : ["Tất cả", ...catsFromData];

    // Add any extra categories coming from Google Sheet automatically
    const finalCats = [...baseCats];
    catsFromData.forEach((c) => {
      if (!finalCats.includes(c)) finalCats.push(c);
    });

    strip.innerHTML = finalCats
      .map(
        (cat) => `
      <button
        type="button"
        role="tab"
        aria-selected="${state.category === cat}"
        class="cat-chip ${state.category === cat ? "active" : ""}"
        data-cat="${cat}"
      >${cat}</button>`
      )
      .join("");

    strip.querySelectorAll(".cat-chip").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.category = btn.dataset.cat;
        renderCategories();
        renderGrid();
      });
    });
  }

  // Filter & Sort
  function getFilteredProducts() {
    const q = removeAccents(state.search.trim());
    let list = state.products.filter((item) => {
      if (state.category !== "Tất cả" && item.category !== state.category) {
        return false;
      }
      if (state.onlyAvailable && !isAvailableStatus(item.status)) {
        return false;
      }
      if (!q) return true;
      const haystack = removeAccents(
        `${item.code} ${item.name} ${item.category} ${item.tier || ""} ${item.colors} ${item.description}`
      );
      return haystack.includes(q);
    });

    if (state.sort === "price-asc") {
      list = [...list].sort(
        (a, b) => parsePriceNumber(a.price) - parsePriceNumber(b.price)
      );
    } else if (state.sort === "price-desc") {
      list = [...list].sort(
        (a, b) => parsePriceNumber(b.price) - parsePriceNumber(a.price)
      );
    }
    return list;
  }

  function renderGrid() {
    const grid = document.getElementById("catalogGrid");
    const countEl = document.getElementById("resultCount");
    const items = getFilteredProducts();

    countEl.textContent = `Hiển thị ${items.length} / ${state.products.length} mẫu`;

    if (!items.length) {
      grid.innerHTML = `
        <div class="empty-state">
          <strong>Không tìm thấy mẫu phù hợp</strong>
          <p>Cậu thử đổi từ khóa hoặc chọn lại danh mục "Tất cả" nhé.</p>
          <button type="button" class="btn-reset" id="resetFilterBtn">Xem tất cả mẫu</button>
        </div>
      `;
      document.getElementById("resetFilterBtn").addEventListener("click", () => {
        state.category = "Tất cả";
        state.search = "";
        state.onlyAvailable = false;
        document.getElementById("searchInput").value = "";
        document.getElementById("searchClearBtn").classList.remove("visible");
        document.getElementById("onlyAvailableToggle").checked = false;
        renderCategories();
        renderGrid();
      });
      return;
    }

    grid.innerHTML = items
      .map((item) => {
        const saved = state.savedCodes.includes(item.code);
        const imgs = Array.isArray(item.images) && item.images.length ? item.images : [];
        const thumb = imgs[0] || "";
        return `
        <article class="product-card" data-code="${item.code}" tabindex="0" aria-label="${item.name}">
          <div class="card-media">
            <img src="${thumb}" alt="${item.name}" loading="lazy" />
            <span class="card-code">#${item.code}</span>
            <button
              type="button"
              class="card-save-btn ${saved ? "saved" : ""}"
              data-save="${item.code}"
              aria-label="${saved ? "Bỏ lưu mẫu" : "Lưu mẫu yêu thích"}"
              title="${saved ? "Bỏ lưu" : "Lưu mẫu để hỏi shop"}"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="${saved ? "currentColor" : "none"}" stroke="currentColor" stroke-width="2">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
              </svg>
            </button>
            <div class="card-bottom-badges">
              <span class="status-pill ${statusClass(item.status)}">${item.status || "Nhận order"}</span>
              ${imgs.length > 1 ? `<span class="photo-count">1/${imgs.length} ảnh</span>` : ""}
            </div>
          </div>
          <div class="card-body">
            <div class="card-meta-row">
              <span class="card-cat">${item.category || "Đồ tập"}</span>
              ${item.tier ? `<span class="card-tier">${item.tier}</span>` : ""}
            </div>
            <h3 class="card-title">${item.name}</h3>
            ${item.colors ? `<div class="card-colors">${item.colors}</div>` : ""}
            <div class="card-price-row">
              <span class="card-price">${formatPrice(item)}</span>
              <span class="card-price-ref">tham khảo</span>
            </div>
          </div>
        </article>`;
      })
      .join("");

    grid.querySelectorAll(".product-card").forEach((card) => {
      card.addEventListener("click", (e) => {
        const saveBtn = e.target.closest("[data-save]");
        if (saveBtn) {
          e.stopPropagation();
          toggleSave(saveBtn.dataset.save);
          return;
        }
        const prod = state.products.find((p) => p.code === card.dataset.code);
        if (prod) openProductModal(prod);
      });
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          const prod = state.products.find((p) => p.code === card.dataset.code);
          if (prod) openProductModal(prod);
        }
      });
    });
  }

  // Save / Wishlist
  function toggleSave(code) {
    const idx = state.savedCodes.indexOf(code);
    if (idx >= 0) {
      state.savedCodes.splice(idx, 1);
      showToast(`Đã bỏ lưu mẫu #${code}`);
    } else {
      state.savedCodes.push(code);
      showToast(`Đã lưu mẫu #${code} để nhắn hỏi shop`);
    }
    persistSavedCodes();
    updateSavedFab();
    renderGrid();
    if (document.getElementById("savedDrawer").classList.contains("open")) {
      renderSavedDrawer();
    }
  }

  function updateSavedFab() {
    const valid = state.savedCodes.filter((c) =>
      state.products.some((p) => p.code === c)
    );
    const fab = document.getElementById("savedFab");
    document.getElementById("savedCount").textContent = valid.length;
    fab.classList.toggle("hidden", valid.length === 0);
  }

  function renderSavedDrawer() {
    const listEl = document.getElementById("savedList");
    const items = state.savedCodes
      .map((code) => state.products.find((p) => p.code === code))
      .filter(Boolean);

    if (!items.length) {
      listEl.innerHTML = `<p style="text-align:center;color:var(--ink-muted);margin:20px 0;">Chưa có mẫu nào được lưu.</p>`;
      return;
    }

    listEl.innerHTML = items
      .map(
        (item) => `
      <div class="saved-item">
        <img src="${(item.images && item.images[0]) || ""}" alt="${item.name}" />
        <div class="saved-item-info">
          <div class="saved-item-title">#${item.code} · ${item.name}</div>
          <div class="saved-item-meta">${formatPrice(item)} (tham khảo)</div>
        </div>
        <button type="button" class="saved-remove" data-remove="${item.code}" aria-label="Xóa khỏi danh sách">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
      </div>`
      )
      .join("");

    listEl.querySelectorAll("[data-remove]").forEach((btn) => {
      btn.addEventListener("click", () => toggleSave(btn.dataset.remove));
    });

    const { list } = getActiveChannels();
    const channelRow = document.getElementById("savedChannelBtns");
    channelRow.innerHTML = list
      .slice(0, 2)
      .map(
        (c) => `
      <button type="button" class="${c.key === "threads" ? "btn-ghost" : "btn-sky"}" data-saved-ch="${c.key}">
        ${channelIconSvg(c.key)}
        <span>Mở ${c.label.replace("Nhắn ", "")}</span>
      </button>`
      )
      .join("");

    channelRow.querySelectorAll("[data-saved-ch]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const ch = list.find((x) => x.key === btn.dataset.savedCh);
        await copyAllSavedMessage();
        if (ch?.url) window.open(ch.url, "_blank", "noopener,noreferrer");
      });
    });
  }

  async function copyAllSavedMessage() {
    const items = state.savedCodes
      .map((code) => state.products.find((p) => p.code === code))
      .filter(Boolean);
    if (!items.length) return;
    const lines = items.map((p) => `- #${p.code}: ${p.name} (${formatPrice(p)})`);
    const msg = `Chào shop, mình muốn hỏi giá chuẩn & tư vấn size mấy mẫu đồ tập này ạ:\n${lines.join("\n")}`;
    await copyText(msg);
    showToast("Đã copy danh sách mẫu! Giờ cậu chỉ cần Dán vào tin nhắn gửi shop.");
  }

  // Product Detail Modal
  function openProductModal(item) {
    state.activeProduct = item;
    state.galleryIdx = 0;

    document.getElementById("modalCode").textContent = `#${item.code}`;
    document.getElementById("modalCat").textContent = item.category || "Đồ tập";
    const tierEl = document.getElementById("modalTier");
    if (tierEl) tierEl.textContent = item.tier || "";
    const statusEl = document.getElementById("modalStatus");
    statusEl.textContent = item.status || "Nhận order";
    statusEl.className = `status-pill ${statusClass(item.status)}`;

    document.getElementById("modalTitle").textContent = item.name;
    document.getElementById("modalPrice").textContent = formatPrice(item);
    document.getElementById("modalColors").textContent = item.colors || "Nhắn shop xem bảng màu";
    document.getElementById("modalSizes").textContent = item.sizes || "XS · S · M · L";
    document.getElementById("modalDesc").textContent =
      item.description || "Nhắn tin cho shop để được gửi thêm ảnh thật và tư vấn size chuẩn form nhé.";

    const originLink = document.getElementById("modalThreadsOrigin");
    if (item.threadsUrl) {
      originLink.href = item.threadsUrl;
      originLink.style.display = "inline-flex";
    } else {
      originLink.style.display = "none";
    }

    renderModalGallery();
    renderModalChannels(item);

    document.getElementById("productModal").classList.add("open");
    document.body.style.overflow = "hidden";
    history.replaceState(null, "", `#${item.code}`);
  }

  function closeProductModal() {
    document.getElementById("productModal").classList.remove("open");
    document.body.style.overflow = "";
    if (location.hash) {
      history.replaceState(null, "", location.pathname + location.search);
    }
  }

  function renderModalGallery() {
    const item = state.activeProduct;
    if (!item) return;
    const imgs = Array.isArray(item.images) && item.images.length ? item.images : [""];
    const idx = Math.max(0, Math.min(state.galleryIdx, imgs.length - 1));
    state.galleryIdx = idx;

    const mainImg = document.getElementById("modalMainImg");
    mainImg.src = imgs[idx];
    mainImg.alt = `${item.name} - ảnh ${idx + 1}`;

    const showNav = imgs.length > 1;
    document.getElementById("galleryPrev").style.display = showNav ? "flex" : "none";
    document.getElementById("galleryNext").style.display = showNav ? "flex" : "none";

    const dotsEl = document.getElementById("galleryDots");
    dotsEl.style.display = showNav ? "flex" : "none";
    dotsEl.innerHTML = imgs
      .map(
        (_, i) =>
          `<button type="button" class="gallery-dot ${i === idx ? "active" : ""}" data-dot="${i}" aria-label="Xem ảnh ${i + 1}"></button>`
      )
      .join("");
    dotsEl.querySelectorAll(".gallery-dot").forEach((d) => {
      d.addEventListener("click", () => {
        state.galleryIdx = Number(d.dataset.dot);
        renderModalGallery();
      });
    });
  }

  function renderModalChannels(item) {
    const container = document.getElementById("modalChannelBtns");
    const { list } = getActiveChannels();
    container.style.gridTemplateColumns =
      list.length === 1 ? "1fr" : `repeat(${Math.min(list.length, 2)}, minmax(0, 1fr))`;

    container.innerHTML = list
      .map(
        (c) => `
      <button type="button" class="${c.modalBtnClass}" data-order-ch="${c.key}">
        ${channelIconSvg(c.key)}
        <span>${c.label}</span>
      </button>`
      )
      .join("");

    container.querySelectorAll("[data-order-ch]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const ch = list.find((x) => x.key === btn.dataset.orderCh);
        const msg = `Chào shop, mình muốn hỏi giá chuẩn & size mẫu #${item.code} (${item.name}) ạ!`;
        await copyText(msg);
        showToast(`Đã copy mã #${item.code} — Dán vào tin nhắn ${ch.label.replace("Nhắn ", "")} gửi shop nhé!`);
        setTimeout(() => {
          window.open(ch.url, "_blank", "noopener,noreferrer");
        }, 350);
      });
    });
  }

  function normalizeImageUrl(url) {
    const raw = String(url || "").trim();
    if (!raw) return "";
    // Hỗ trợ dán trực tiếp link chia sẻ ảnh từ Google Drive -> tự đổi thành link ảnh hiển thị nhanh
    const m1 = raw.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);
    if (m1) return `https://lh3.googleusercontent.com/d/${m1[1]}=w1200`;
    const m2 = raw.match(/drive\.google\.com\/open\?id=([a-zA-Z0-9_-]+)/);
    if (m2) return `https://lh3.googleusercontent.com/d/${m2[1]}=w1200`;
    const m3 = raw.match(/drive\.google\.com\/uc\?.*id=([a-zA-Z0-9_-]+)/);
    if (m3) return `https://lh3.googleusercontent.com/d/${m3[1]}=w1200`;
    return raw;
  }

  function isApprovedCell(val) {
    if (val === true || val === 1) return true;
    const s = removeAccents(String(val || "").trim());
    return s === "true" || s === "x" || s === "duyet" || s === "co" || s === "ok" || s === "1" || s === "yes";
  }

  function parseGvizJson(text) {
    const start = text.indexOf("{");
    const end = text.lastIndexOf("}");
    if (start === -1 || end === -1) throw new Error("Invalid gviz response");
    return JSON.parse(text.slice(start, end + 1));
  }

  function gvizCell(row, idx) {
    const cell = row && row.c && row.c[idx];
    if (!cell || cell.v === null || cell.v === undefined) return "";
    if (typeof cell.v === "boolean") return cell.v;
    return cell.f !== undefined && typeof cell.v === "string" && cell.v.startsWith("Date(")
      ? cell.f
      : cell.v;
  }

  async function fetchFromGoogleSheetDirect(sheetId) {
    const base = `https://docs.google.com/spreadsheets/d/${encodeURIComponent(sheetId)}/gviz/tq?tqx=out:json`;
    const ts = Date.now();
    const [prodRes, approvedRes, setRes] = await Promise.all([
      fetch(`${base}&sheet=MauDoTap&_t=${ts}`, { cache: "no-store" }),
      fetch(`${base}&sheet=DaDuyet&_t=${ts}`, { cache: "no-store" }).catch(() => null),
      fetch(`${base}&sheet=CaiDat&_t=${ts}`, { cache: "no-store" }).catch(() => null),
    ]);
    if (!prodRes.ok) throw new Error(`Sheet HTTP ${prodRes.status}`);

    const combinedRows = [];
    const prodJson = parseGvizJson(await prodRes.text());
    combinedRows.push(...((prodJson.table && prodJson.table.rows) || []));

    if (approvedRes && approvedRes.ok) {
      try {
        const appJson = parseGvizJson(await approvedRes.text());
        combinedRows.push(...((appJson.table && appJson.table.rows) || []));
      } catch {
        // DaDuyet tab may not exist yet
      }
    }

    const items = [];
    const seenCodes = new Set();
    combinedRows.forEach((row, idx) => {
      const approved = isApprovedCell(gvizCell(row, 0));
      if (!approved) return;

      const code = String(gvizCell(row, 1) || `M${String(idx + 1).padStart(2, "0")}`).trim();
      if (seenCodes.has(code)) return;

      const name = String(gvizCell(row, 2) || "").trim();
      const rawImgs = String(gvizCell(row, 10) || "")
        .split(/[\r\n,|]+/)
        .map(normalizeImageUrl)
        .filter(Boolean);
      if (!name && !rawImgs.length) return;

      seenCodes.add(code);
      const priceRaw = String(gvizCell(row, 5) || "").trim();
      items.push({
        code,
        name: name || "Mẫu đồ tập mới",
        category: String(gvizCell(row, 3) || "Set đồ tập").trim(),
        tier: String(gvizCell(row, 4) || "").trim(),
        price: parsePriceNumber(priceRaw),
        priceText: priceRaw,
        status: String(gvizCell(row, 6) || "Nhận order").trim(),
        colors: String(gvizCell(row, 7) || "").trim(),
        sizes: String(gvizCell(row, 8) || "XS · S · M · L").trim(),
        description: String(gvizCell(row, 9) || "").trim(),
        images: rawImgs,
        threadsUrl: String(gvizCell(row, 11) || "").trim(),
        date: String(gvizCell(row, 13) || "").trim(),
      });
    });

    const settings = {};
    if (setRes && setRes.ok) {
      try {
        const setJson = parseGvizJson(await setRes.text());
        ((setJson.table && setJson.table.rows) || []).forEach((r) => {
          const k = String(gvizCell(r, 0) || "").trim();
          const v = String(gvizCell(r, 1) || "").trim();
          if (k) settings[k] = v;
        });
      } catch {
        // ignore optional settings tab parse error
      }
    }
    return { items, settings };
  }

  // Fetch data from Google Sheet (Apps Script Web App OR direct public Google Sheet)
  async function loadProducts() {
    const apiUrl = (CFG.SHEET_API_URL || "").trim();
    const sheetId = (CFG.GOOGLE_SHEET_ID || "").trim();

    if (!apiUrl && !sheetId) {
      state.products = DEMO_PRODUCTS;
      onProductsReady();
      return;
    }

    // Try cached data first for instant paint
    try {
      const cached = JSON.parse(localStorage.getItem("emantapgym_catalog_cache") || "null");
      if (cached && Array.isArray(cached.items) && cached.items.length) {
        state.products = cached.items;
        if (cached.settings) applyBranding(cached.settings);
        onProductsReady();
      }
    } catch {
      // ignore
    }

    try {
      let normalized = [];
      let settings = null;

      if (apiUrl) {
        const res = await fetch(apiUrl, { cache: "no-store" });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        const rawItems = Array.isArray(data) ? data : data.items || [];
        normalized = rawItems.map((row, idx) => ({
          code: String(row.code || `M${String(idx + 1).padStart(2, "0")}`).trim(),
          name: String(row.name || "Mẫu đồ tập mới").trim(),
          category: String(row.category || "Set đồ tập").trim(),
          tier: String(row.tier || "").trim(),
          price: parsePriceNumber(row.price),
          priceText: String(row.priceText || row.price || "").trim(),
          status: String(row.status || "Nhận order").trim(),
          colors: String(row.colors || "").trim(),
          sizes: String(row.sizes || "XS · S · M · L").trim(),
          description: String(row.description || "").trim(),
          images: (Array.isArray(row.images)
            ? row.images
            : String(row.images || "").split(/[\n,|]+/)
          )
            .map(normalizeImageUrl)
            .filter(Boolean),
          threadsUrl: String(row.threadsUrl || "").trim(),
          date: String(row.date || "").trim(),
        }));
        settings = data.settings || null;
      } else {
        const direct = await fetchFromGoogleSheetDirect(sheetId);
        normalized = direct.items;
        settings = direct.settings;
      }

      state.products = normalized;
      if (settings && Object.keys(settings).length) applyBranding(settings);
      localStorage.setItem(
        "emantapgym_catalog_cache",
        JSON.stringify({ items: normalized, settings })
      );
      onProductsReady();
    } catch (err) {
      console.warn("Không tải được dữ liệu từ Google Sheet, dùng dữ liệu mẫu:", err);
      if (!state.products.length) {
        state.products = DEMO_PRODUCTS;
        onProductsReady();
      }
    }
  }

  function onProductsReady() {
    renderCategories();
    renderGrid();
    updateSavedFab();

    // Open product directly if URL has #M01 hash
    const hashCode = location.hash.replace(/^#/, "").trim();
    if (hashCode) {
      const match = state.products.find(
        (p) => p.code.toLowerCase() === hashCode.toLowerCase()
      );
      if (match) openProductModal(match);
    }
  }

  // Event Bindings
  function bindEvents() {
    const searchInput = document.getElementById("searchInput");
    const clearBtn = document.getElementById("searchClearBtn");
    searchInput.addEventListener("input", () => {
      state.search = searchInput.value;
      clearBtn.classList.toggle("visible", state.search.length > 0);
      renderGrid();
    });
    clearBtn.addEventListener("click", () => {
      searchInput.value = "";
      state.search = "";
      clearBtn.classList.remove("visible");
      searchInput.focus();
      renderGrid();
    });

    document.getElementById("sortSelect").addEventListener("change", (e) => {
      state.sort = e.target.value;
      renderGrid();
    });

    document.getElementById("onlyAvailableToggle").addEventListener("change", (e) => {
      state.onlyAvailable = e.target.checked;
      renderGrid();
    });

    // Modal controls
    const modal = document.getElementById("productModal");
    document.getElementById("modalCloseBtn").addEventListener("click", closeProductModal);
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeProductModal();
    });

    document.getElementById("galleryPrev").addEventListener("click", () => {
      if (!state.activeProduct) return;
      const len = state.activeProduct.images.length || 1;
      state.galleryIdx = (state.galleryIdx - 1 + len) % len;
      renderModalGallery();
    });
    document.getElementById("galleryNext").addEventListener("click", () => {
      if (!state.activeProduct) return;
      const len = state.activeProduct.images.length || 1;
      state.galleryIdx = (state.galleryIdx + 1) % len;
      renderModalGallery();
    });

    document.getElementById("modalCopyBtn").addEventListener("click", async () => {
      if (!state.activeProduct) return;
      const p = state.activeProduct;
      await copyText(`#${p.code} - ${p.name} (${formatPrice(p)} tham khảo)`);
      showToast(`Đã copy mã #${p.code} để gửi shop!`);
    });

    // Saved Drawer controls
    const drawer = document.getElementById("savedDrawer");
    document.getElementById("savedFab").addEventListener("click", () => {
      renderSavedDrawer();
      drawer.classList.add("open");
      document.body.style.overflow = "hidden";
    });
    const closeDrawer = () => {
      drawer.classList.remove("open");
      document.body.style.overflow = "";
    };
    document.getElementById("savedCloseBtn").addEventListener("click", closeDrawer);
    drawer.addEventListener("click", (e) => {
      if (e.target === drawer) closeDrawer();
    });
    document
      .getElementById("copyAllSavedBtn")
      .addEventListener("click", copyAllSavedMessage);

    // Order Policy Modal controls
    const policyModal = document.getElementById("policyModal");
    const closePolicy = () => {
      if (!policyModal) return;
      policyModal.classList.remove("open");
      document.body.style.overflow = "";
    };
    if (policyModal) {
      document.getElementById("policyCloseBtn")?.addEventListener("click", closePolicy);
      document.getElementById("policyOkBtn")?.addEventListener("click", closePolicy);
      policyModal.addEventListener("click", (e) => {
        if (e.target === policyModal) closePolicy();
      });
    }

    // Keyboard shortcuts
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        if (modal.classList.contains("open")) closeProductModal();
        if (drawer.classList.contains("open")) closeDrawer();
        if (policyModal?.classList.contains("open")) closePolicy();
      }
      if (modal.classList.contains("open")) {
        if (e.key === "ArrowLeft") document.getElementById("galleryPrev").click();
        if (e.key === "ArrowRight") document.getElementById("galleryNext").click();
      }
    });
  }

  applyBranding();
  bindEvents();
  loadProducts();
})();
