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

  const catalogLabels = {
  "18AZOSm7LxCRY634BgzwFKUnKmpyCgDor=w1200": [
    "mấy hôm lười suy nghĩ mặc gì đi tập/ra ngoài cứ quất nguyên combo jump + á",
    "Jumpsuit dài + áo khoác",
    "jump: 529 / áo khoác: 329\ncả set cùng màu + size: only 779",
    "Set 779K · Jumpsuit 529K · Áo khoác 329K"
  ],
  "1pcSzKASAITJ4mPJZRre_qZ675_P_LeI3=w1200": [
    "ai bảo quần họa tiết khó mặc chứ nhìn con da báo này mê chữ ê kéo dài luôn",
    "Quần tập da báo",
    "269k",
    "269K"
  ],
  "137kEureWB6DX3_SDeJIqwxqYuuGzZ32f=w1200": [
    "xin vía 1000 đơn từ Threads ❤️",
    "Bra tập 39 màu",
    "139k",
    "139K"
  ],
  "15afWUmbrBhNxU9ls3xCfbf01bcpAiU_M=w1200": [
    "vẫn cứ ồn ào con mã này lên vì vừa rẻ vừa chất lượng 🫶",
    "Đồ tập hở lưng ôm dáng",
    "389k",
    "389K"
  ],
  "1f6aIRaS7iXFuYa7PTrnSNIc0OoxF-pxG=w1200": [
    "làm tí da beo da bủng gì ko các tyeu oi",
    "Quần đùi da báo",
    "179k",
    "179K"
  ],
  "10CVQwtivbUoLUjaLe8YM2UtGbTmiplms=w1200": [
    "lên tiếp cho mấy bà mã áo yếm ôm gọn, tôn vai lưng siêu đỉnh đây ạ.",
    "Áo yếm ôm dáng",
    "230k",
    "230K"
  ],
  "18513430972129475_1.jpg": [
    "Set áo yếm 2 lớp + quần nơ",
    "Áo yếm 2 lớp + quần nơ",
    "từ 2xx (x tiểu học)",
    "Quần đùi 269K · Áo 319K · Set đùi 499K · Set lửng 529K · Set loe 599K"
  ],
  "18441725155196845_1.jpg": [
    "Giày Tập 5 Ngón Đế Mỏng Bám Sàn (Squat / RDL)",
    "Giày 5 ngón đế mỏng",
    "5xx",
    "5xxK"
  ],
  "1EX-CjpMmLXhFusK6OJ7nlm2k8LwOxGnB=w1200": [
    "‼️ 540k ‼️",
    "Giày tập 5 ngón",
    "540k",
    "540K"
  ],
  "m01_01.jpg": [
    "Đồ Tập Mã Cao Cấp",
    "Set đồ tập cao cấp",
    "Set 6xx",
    "Set 6xxK"
  ],
  "18046892240656324_1.jpg": [
    "Suit hai dây mới",
    "Jumpsuit hai dây",
    "399k",
    "399K"
  ],
  "17918773479583607_1.jpg": [
    "Set áo trễ vai quần lửng hot",
    "Áo trễ vai + quần lửng",
    "Set 529k (Áo 299k · Quần 309k)",
    "Set 529K · Áo 299K · Quần 309K"
  ],
  "18124666841067548_1.jpg": [
    "Set Noel vibe",
    "Bộ sưu tập Noel",
    "từ 2xx",
    "Từ 2xxK"
  ],
  "18104669387408191_1.jpg": [
    "Quần Tập Ống Loe (Flare)",
    "Quần tập ống loe",
    "279k (mua 2sp giảm 10k/sp)",
    "279K"
  ],
  "18163971352519152_1.jpg": [
    "Set áo ngắn tay + quần đùi",
    "Áo ngắn tay + quần đùi",
    "Set 309k (Áo 199k · Quần 180k)",
    "Set 309K · Áo 199K · Quần 180K"
  ],
  "18037137836855290_1.jpg": [
    "Set áo yếm + quần đùi",
    "Áo yếm + quần đùi",
    "Nhắn check giá",
    "Hỏi giá"
  ],
  "18023109230970766_1.jpg": [
    "Giày Tập 5 Ngón Đi Nhẹ Bám Sàn (Gym / Pilates / Yoga)",
    "Giày 5 ngón tập Pilates",
    "5xx",
    "5xxK"
  ],
  "18137532769786336_1.jpg": [
    "Suit hở lưng (hàng không logo)",
    "Jumpsuit hở lưng không logo",
    "CHỈ 269K",
    "269K"
  ],
  "18069421565548460_1.jpg": [
    "Quần Bo Viền Nâng Mông Dệt Seamless (Đùi & Dài)",
    "Quần seamless bo viền",
    "Đùi 180k · Dài 190k",
    "Đùi 180K · Dài 190K"
  ],
  "18143680219640108_1.jpg": [
    "Suit Tập 2 Phiên Bản (Không Logo / Có Logo)",
    "Jumpsuit có logo / không logo",
    "Không logo 289\nCó logo 389",
    "Không logo 289K · Có logo 389K"
  ],
  "17920758003517978_1.jpg": [
    "Set áo yếm hot hit",
    "Set áo yếm",
    "350k",
    "350K"
  ]
};

  // Keep the source rows untouched. Formatting runs after both cache and Sheet loads.
  function shortName(name, caption, category, offers) {
    const clean = name.replace(/#?\bM\d+\b/gi, "").replace(/\s+/g, " ").trim();
    const s = removeAccents(caption).replace(/[^a-z0-9]+/g, " ").trim();
    const title = removeAccents(clean);
    const generic = !clean || /^(hang moi|mau moi|mau do tap moi|set do tap|do tap|ao tap|quan tap|collection moi)$/.test(title);
    const chatter = /\b(may ba|cac ba|cac bac|cac chi|chi em|ce oi|cac nang|tui|minh|nha|nhe|oi|thui|gom|chot|nhan ord|xin via|len don|hot hit|sieu|cuon|sale|deal|gia|re qua|chi con|nay|day a|ve hang)\b/.test(title);
    if (!generic && !chatter && !/\b(ao|quan|set)\b.*\b(gia|chi|con)\b/.test(title) && clean.length <= 42 && !/[!?…]|\.\.\.|\d{2,}|\dxx|\p{Extended_Pictographic}/iu.test(clean)) return clean;
    const has = re => re.test(s);
    const labels = offers.map(o => o.part);
    const top = has(/\bao yem\b/) ? "Áo yếm" : has(/\bao khoac\b/) ? "Áo khoác" :
      has(/\bbra\b/) ? "Bra tập" : has(/\bcrop ?top\b/) ? "Áo croptop" :
      has(/\bao tre vai\b/) ? "Áo trễ vai" : has(/\bao (hai|2) day\b/) ? "Áo hai dây" :
      has(/\bao (thun|phong)\b/) ? "Áo thun" : has(/\bao (ngan|coc) tay\b/) ? "Áo ngắn tay" :
      has(/\bao dai tay\b/) ? "Áo dài tay" : has(/\bao\b/) || labels.includes("Áo") ? "Áo tập" : "";
    const bottom = has(/\b(quan )?(ong )?loe\b/) ? "Quần ống loe" :
      has(/\b(shorts?|quan dui|biker)\b/) ? "Quần đùi" :
      has(/\bquan lung\b/) ? "Quần lửng" : has(/\bleggings?\b/) ? "Quần legging" :
      has(/\bquan dai\b/) ? "Quần dài" : has(/\bquan\b/) || labels.includes("Quần") ? "Quần tập" : "";
    const detail = has(/\bda (bao|beo)\b/) ? " da báo" : has(/\bho lung\b/) ? " hở lưng" :
      has(/\bseamless\b/) ? " seamless" : has(/\bcap cao\b/) ? " cạp cao" : "";
    if (has(/\bgiay\b/)) return has(/\b(5|nam) ngon\b/) ? "Giày tập 5 ngón" : "Giày tập";
    if (has(/\b(jump ?suit|jump|suit|bodysuit)\b/)) {
      const suit = has(/\bbodysuit\b/) ? "Bodysuit" : "Jumpsuit";
      return suit + (detail || (has(/\b(hai|2) day\b/) ? " hai dây" : "")) + (top === "Áo khoác" ? " + áo khoác" : "");
    }
    if (top && bottom && (has(/\b(set|combo|bo do)\b/) || caption.includes("+") || labels.includes("Set") || labels.includes("Áo") && labels.includes("Quần")))
      return "Set " + top.toLowerCase() + " + " + bottom.toLowerCase();
    if (has(/\b(vay|dam)\b/)) return "Váy tập" + detail;
    if (bottom || top) return (category === "Áo tập" && top ? top : bottom || top) + detail;
    const words = clean.replace(/[^\p{L}\d ]/gu," ").trim().split(/\s+/).slice(0,6).join(" ");
    return (!chatter && !generic && !/\d{2}|\dxx/i.test(words) && words.length > 3 && words.length <= 40 ? words : category || "Đồ tập") + detail;
  }

  function readOffers(text, inPriceCell) {
    const src = removeAccents(text).replace(/https?:\/\/\S+/g, " ");
    const prices = [];
    const money = /(?<![a-z0-9])([1-9]\d{0,2}[., ]\d{3}[., ]000|[1-9]\d{0,2}[., ]000|[1-9]\d{1,3}000|[1-9]\d{0,2}xx|[1-9]\d{1,3})(?:\s*(k|nghin|ngan|canh|vnd|d|₫|🐟))?(?![a-z0-9])/gu;
    for (const m of src.matchAll(money)) {
      const context = src.slice(Math.max(0,m.index-65), m.index);
      const before = context.trimEnd();
      const after = src.slice(m.index + m[0].length).trimStart();
      if (/^(%|kg\b|cm\b|mau\b|ngay\b|don\b|sp\b|cai\b|tuoi\b|gio\b|doi\b|san pham\b)/.test(after) ||
          /\b(giam( them)?|bot|ship|coc|phi|voucher|tiet kiem|gia cu|gia goc|size|mua|sale off|freeship|don tu)\s*[:+-]?$/.test(before) ||
          /\d[.,]$/.test(context) || /^[.,]\d/.test(after)) continue;
      const digits = m[1].replace(/[., ]/g,"");
      const approx = digits.endsWith("xx");
      const vnd = digits.length >= 5 && !approx;
      const n = approx ? Number(digits.replace("xx","00")) : Number(digits)/(vnd ? 1000 : 1);
      if (!n || (m[2] && ["d","₫","vnd"].includes(m[2]) && !vnd)) continue;
      const prefix = before.replace(/set cung mau (?:\+|va) size/, "set").replace(/(?:\s|[:=~·!]|\b(?:chi|tu|gia|con|la|only|co|khoang|tam|voi|nha|thoi)\b)+$/g,"");
      const partMatch = prefix.match(/\b(set(?: (?:dui|lung|loe|dai))?|combo|ca bo|ao khoac|ao yem|ao|bra|quan(?: (?:dui|lung|loe|dai))?|jump(?:suit)?|khong logo|co logo|dui|dai|vay|giay)$/);
      const part = partMatch ? ({set:"Set",combo:"Set","ca bo":"Set","set dui":"Set đùi","set lung":"Set lửng","set loe":"Set loe","set dai":"Set dài","ao khoac":"Áo khoác","ao yem":"Áo yếm",ao:"Áo",bra:"Bra",quan:"Quần","quan dui":"Quần đùi","quan lung":"Quần lửng","quan loe":"Quần loe","quan dai":"Quần dài",jump:"Jumpsuit",jumpsuit:"Jumpsuit","khong logo":"Không logo","co logo":"Có logo",dui:"Đùi",dai:"Dài",vay:"Váy",giay:"Giày"})[partMatch[1]] : "";
      if (!inPriceCell && !part && !approx && !vnd && !m[2] && !/\b(gia|chi|con|only|tu|gia le|gia chi|dong gia)\s*[:~]?$/i.test(before)) continue;
      if (!m[2] && !vnd && !approx && (n >= 1900 || n < 50 && !inPriceCell)) continue;
      const modifier = /\btu\s*[:~]?$/.test(before) ? "từ " : /(~|\btam|\bkhoang)$/.test(before) ? "~" : "";
      const price = (approx ? digits : n) + "K";
      const label = (part ? part + " " : "") + (!part && modifier === "từ " ? "Từ " : modifier) + price;
      if (!prices.some(o => o.part === part && o.price === price)) prices.push({part, price, label, amount:n});
    }
    return prices;
  }

  // Both importers copy the first caption line to C, with different truncation.
  function importedTitle(p) {
    const text = p.description || "";
    if (!p.threadsUrl || !text) return false;
    const first = text.split(/\r?\n/)[0].slice(0,72).trim();
    const line = text.split(/\r?\n/).map(s => s.replace(/^[📍🫶❤️‼️🔥✨🦥]+/u,"").trim())
      .find(s => s.length >= 6) || "";
    return p.name === first || p.name === (line.length > 74 ? line.slice(0,71).trim() + "..." : line);
  }

  function escapeText(value) {
    return String(value).replaceAll("&","&amp;").replaceAll("<","&lt;")
      .replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;");
  }

  function prepareProduct(p) {
    const key = p.images?.[0]?.split("/").pop();
    const entry = Object.hasOwn(catalogLabels, key) ? catalogLabels[key] : null;
    const raw = String(p.priceText ?? p.price ?? "").trim();
    const name = (p.name || "").trim();
    const caption = p.description || "";
    // Never recompute one override just because the other field changed.
    const originalName = entry && name === entry[0];
    const originalPrice = entry && raw === entry[2];
    const generated = !entry && importedTitle(p);
    const inferName = !name || generated;
    p.manualPrice = Boolean(raw && !originalPrice);
    if (originalPrice || p.manualPrice) {
      p.displayPrice = originalPrice ? entry[3] : raw;
      p.offers = readOffers(p.displayPrice, true);
    } else {
      // Only a blank price permits deriving prices from the description.
      const detected = readOffers(caption || name, false);
      const labelled = detected.filter(o => o.part);
      const unique = new Set(labelled.map(o => o.part)).size === labelled.length;
      p.offers = labelled.length && unique ? labelled : detected.length === 1 ? detected : [];
      p.displayPrice = p.offers.map(o => o.label).join(" · ") || "Hỏi giá";
    }
    if (originalName) {
      p.name = entry[1];
      if (!caption) p.description = name;
    } else if (inferName) {
      p.name = shortName(generated ? name : "", caption || name, p.category, readOffers(caption || name, false));
    } else {
      p.name = name;
    }
    p.category = p.category.trim();
    p.tier = (p.tier || "").replace(/^Mã cao cấp$/i, "Cao cấp");
    if (p.name === "Quần đùi da báo") p.category = "Quần tập";
    p.categories = [p.category];
    if (/^Set /i.test(p.name)) p.categories.push("Set đồ tập");
    if (/^(Áo |Bra )/i.test(p.name)) p.categories.push("Áo tập");
    if (/^Quần /i.test(p.name)) p.categories.push("Quần tập");
    if (p.name === "Bra tập 39 màu") p.categories.push("Áo tập");
    if (p.name === "Áo yếm 2 lớp + quần nơ") p.categories.push("Set đồ tập");
    return p;
  }

  function parsePriceNumber(value) {
    const match = String(value || "").match(/\dxx|\d{2,}/i);
    if (!match) return 0;
    const n = Number(match[0].replace(/xx/i,"00"));
    return n < 2000 ? n * 1000 : n;
  }

  function formatPrice(p) { return p.displayPrice || "Hỏi giá"; }
  // Sort only the detail view. Move each label and its conditions with the amount.
  function orderSetLines(text) {
    const parts = text.split(/\r?\n/).flatMap(line => {
      const split = line.split(/\s*(?:[·;|]|[,/](?=\s*\p{L})|\s+[-–]\s+)\s*/u);
      return split.length > 1 && split.every(part => amountOf(part) !== null) ? split : [line];
    });
    function amountOf(line) {
      const normalized = removeAccents(line.trim());
      if (!/^(?:[^a-z0-9]*)(?:(?:gia |le |ca |gia le )?(?:ao|quan|set|combo|bra|jump(?:suit)?|bo|vay|giay|dui|dai|khong logo|co logo)\b|len deal .*?\bset\b)/.test(normalized)) return null;
      const offers = readOffers(line, true);
      return offers.length === 1 ? offers[0].amount : null;
    }
    let sorted = false;
    for (let i=0; i<parts.length;) {
      if (amountOf(parts[i]) === null) { i++; continue; }
      let j=i+1;
      while (j<parts.length && amountOf(parts[j]) !== null) j++;
      if (j-i>1) {
        const group = parts.slice(i,j).sort((a,b)=>amountOf(a)-amountOf(b));
        parts.splice(i,group.length,...group);
        sorted=true;
      }
      i=j;
    }
    return sorted ? parts.join("\n") : text;
  }

  function setDetails(item) {
    const price = formatPrice(item);
    const description = item.description || "";
    const normal = item.manualPrice ? price : price.replaceAll(" · ", "\n");
    if (!item.categories.includes("Set đồ tập") && !item.offers.some(o=>o.part.startsWith("Set"))) {
      return {price:normal,description};
    }
    // Keep free-form prices intact unless the separate items can be identified.
    const grouped = price.match(/^([^()\n]+?\d[kK]?)\s*\(([^()]+)\)$/);
    const expanded = grouped && readOffers(grouped[2],true).length > 0
      ? grouped[1]+"\n"+grouped[2] : normal;
    const reordered = orderSetLines(expanded);
    let detailPrice = reordered === expanded ? normal : reordered;
    if (!item.manualPrice && item.offers.length > 1 && item.offers.every(o=>o.part)) {
      detailPrice = [...item.offers].sort((a,b)=>a.amount-b.amount).map(o=>o.label).join("\n");
    }
    // A rounded legacy set price may have a matching itemized breakdown in the caption.
    const ordered = orderSetLines(description);
    if (!item.manualPrice && /^Set \dxxK$/i.test(price)) {
      const lines = ordered.split("\n").map(l=>l.trim()).filter(Boolean);
      const breakdown = lines.filter(l=>/^(?:áo |quần |cả set |set )[^\d]*\d{3}k$/i.test(l));
      const totals = breakdown.filter(l=>/^(?:cả )?set /i.test(l));
      if (totals.length===1 && breakdown.length>1 && totals[0].match(/\d/)[0]===price.match(/\d/)[0]) {
        detailPrice = breakdown.sort((a,b)=>parsePriceNumber(a)-parsePriceNumber(b))
          .map(l=>l[0].toUpperCase()+l.slice(1,-1)+"K").join("\n");
      }
    }
    return {price:detailPrice,description:ordered};
  }

  function catalogOffers(p) {
    if (!p.manualPrice && /^Set \dxxK$/i.test(p.displayPrice)) {
      const lines = setDetails(p).price.split("\n");
      if (lines.length > 1) {
        return lines.map(label => ({
          label, amount:parsePriceNumber(label)/1000,
          part:/^(?:cả )?set /i.test(label) ? "Set" : "Lẻ"
        }));
      }
    }
    return p.offers;
  }

  function matchingOffers(p) {
    const offers = catalogOffers(p);
    if (!state.band) return offers;
    const [low, high] = state.band.split("-").map(Number);
    return offers.filter(o => o.amount >= low && o.amount < high);
  }

  function cardPrice(p) {
    const offers = p.manualPrice ? p.offers : matchingOffers(p);
    const sets = offers.filter(o => o.part.startsWith("Set"));
    const pieces = offers.filter(o => o.part && !o.part.startsWith("Set"));
    const min = list => Math.min(...list.map(o => o.amount));
    // Only summarize explicit prices. Keep custom terms and estimates intact.
    if (sets.length && pieces.length && sets.length + pieces.length === offers.length &&
        offers.every(o=>!/[x~]/i.test(o.label)) &&
        !(p.manualPrice && /giảm|khi |mua |cọc|ship|ưu đãi|%|đơn |khách |tặng/i.test(p.displayPrice))) {
      return "Lẻ từ " + min(pieces) + "K\nSet " + (sets.length > 1 ? "từ " : "") + min(sets) + "K";
    }
    if (p.manualPrice || !offers.length) return formatPrice(p);
    if (offers.length === 1) return offers[0].label;
    if (sets.length === offers.length) return "Set từ " + min(sets) + "K";
    return offers.map(o => o.label).join("\n");
  }
  function cardPriceHtml(item) {
    const price = escapeText(cardPrice(item));
    return price.replace(/^(Lẻ từ [^\n]+)(?=\nSet )/, '<strong class="retail-price">$1</strong>');
  }

  function sortPrice(p) {
    return Math.min(...matchingOffers(p).map(o => o.amount));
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
      let ok = false;
      try { ok = document.execCommand("copy"); } catch {}
      document.body.removeChild(ta);
      if (!ok) window.prompt("Cậu sao chép tin này rồi gửi shop nhé", text);
      return ok;
    }
  }

  // Render Header & Social Channels
  function applyBranding(settings = {}) {
    const shopName = settings.shopName || CFG.shopName || "Soft Move Studio";
    const shopTagline = (settings.shopTagline || CFG.shopTagline || "").split("·").slice(0,2).join("·").replace(" đồ tập gymwear","");
    const priceBanner = "Giá tham khảo · Thả tim để lưu mẫu yêu thích.";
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
        <span>Lưu ý</span>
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
      if (state.category !== "Tất cả" && !item.categories.includes(state.category)) {
        return false;
      }
      if (state.onlyAvailable && !isAvailableStatus(item.status)) {
        return false;
      }
      if (state.band && !matchingOffers(item).length) return false;
      if (!q) return true;
      const haystack = removeAccents(
        `${item.code} ${item.name} ${item.category} ${item.tier || ""} ${item.colors} ${item.description}`
      );
      return haystack.includes(q);
    });

    if (state.sort !== "newest") {
      list.sort((a,b) => {
        const x = sortPrice(a), y = sortPrice(b);
        if (!isFinite(x) || !isFinite(y)) return x - y;
        return state.sort === "price-asc" ? x - y : y - x;
      });
    }
    return list;
  }

  function renderGrid() {
    const grid = document.getElementById("catalogGrid");
    const countEl = document.getElementById("resultCount");
    const items = getFilteredProducts();

    countEl.textContent = `${items.length}/${state.products.length} mẫu`;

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
        state.band = document.getElementById("priceBand").value = "";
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
        <article class="product-card" data-code="${item.code}" tabindex="0" aria-label="${escapeText(item.name)}">
          <div class="card-media">
            <img src="${thumb}" alt="${escapeText(item.name)}" loading="lazy" />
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
            <h3 class="card-title">${escapeText(item.name)}</h3>
            ${item.colors ? `<div class="card-colors">${item.colors}</div>` : ""}
            <div class="card-price-row">
              <span class="card-price">${cardPriceHtml(item)}</span>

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
      showToast(`Đã bỏ lưu mẫu`);
    } else {
      state.savedCodes.push(code);
      showToast(`Đã lưu mẫu để nhắn hỏi shop`);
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
        <img src="${(item.images && item.images[0]) || ""}" alt="${escapeText(item.name)}" />
        <div class="saved-item-info">
          <div class="saved-item-title">${escapeText(item.name)}</div>
          <div class="saved-item-meta">${escapeText(formatPrice(item))} (tham khảo)</div>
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

  function productText(product, index = 0) {
    const link = product.images?.[index] || product.threadsUrl || "";
    return [product.name, link].filter(Boolean).join("\n");
  }

  function inquiry(product) {
    return "Shop tư vấn giá và size mẫu này giúp em nhé!\n" + productText(product, state.galleryIdx);
  }

  async function copyAllSavedMessage() {
    const items = state.savedCodes
      .map((code) => state.products.find((p) => p.code === code))
      .filter(Boolean);
    if (!items.length) return;
    const lines = items.map((p) => productText(p));
    const msg = `Shop tư vấn giá và size các mẫu này giúp em nhé!\n${lines.join("\n\n")}`;
    if (!(await copyText(msg))) return;
    showToast("Đã copy danh sách mẫu! Giờ cậu chỉ cần Dán vào tin nhắn gửi shop.");
  }

  // Product Detail Modal
  function openProductModal(item, index = 0) {
    state.activeProduct = item;
    state.galleryIdx = index;

    document.getElementById("modalCat").textContent = item.category || "Đồ tập";
    const tierEl = document.getElementById("modalTier");
    if (tierEl) tierEl.textContent = item.tier || "";
    const statusEl = document.getElementById("modalStatus");
    statusEl.textContent = item.status || "Nhận order";
    statusEl.className = `status-pill ${statusClass(item.status)}`;

    document.getElementById("modalTitle").textContent = item.name;
    const details = setDetails(item);
    document.getElementById("modalPrice").textContent = details.price;
    document.getElementById("modalColors").textContent = item.colors || "Nhắn shop xem bảng màu";
    document.getElementById("modalSizes").textContent = item.sizes || "XS · S · M · L";
    document.getElementById("modalDesc").textContent =
      details.description || "Nhắn tin cho shop để được gửi thêm ảnh thật và tư vấn size chuẩn form nhé.";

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

  }

  function closeProductModal() {
    state.activeProduct = null;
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
        const msg = inquiry(item);
        if (!(await copyText(msg))) return;
        showToast(`Đã sao chép tin hỏi mẫu — Dán vào tin nhắn ${ch.label.replace("Nhắn ", "")} gửi shop nhé!`);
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

  // CSV preserves mixed numeric/text cells that the visualization API can return as null.
  function sheetRows(csv) {
    const rows = [];
    let row = [], field = "", quoted = false;
    for (let i = 0; i < csv.length; i++) {
      const c = csv[i];
      if (c === '"') {
        if (quoted && csv[i+1] === '"') { field += '"'; i++; }
        else quoted = !quoted;
      } else if (!quoted && (c === "," || c === "\n" || c === "\r")) {
        row.push({v:field});
        field = "";
        if (c !== ",") {
          if (c === "\r" && csv[i+1] === "\n") i++;
          rows.push({c:row});
          row = [];
        }
      } else field += c;
    }
    if (row.length || field) rows.push({c:[...row,{v:field}]});
    if (quoted || !rows[0] || rows[0].c.length < 11 || !/duyet/.test(removeAccents(rows[0].c[0].v))) {
      throw new Error("Unexpected Sheet headers");
    }
    return rows.slice(1);
  }

  async function fetchFromGoogleSheetDirect(sheetId) {
    const root = "https://docs.google.com/spreadsheets/d/" + encodeURIComponent(sheetId);
    const base = root + "/gviz/tq?tqx=out:json";
    const ts = Date.now();
    async function readTab(tab, gid) {
      if (sheetId === "1O6LhB7IQQ8SQcjK4RM5uZMoD7jrj0DzU0h66fTJFJWs") {
        try {
          const res = await fetch(root + "/export?format=csv&gid=" + gid + "&_t=" + ts, {cache:"no-store"});
          if (res.ok) return sheetRows(await res.text());
        } catch { /* use named tab if CSV export is unavailable */ }
      }
      const res = await fetch(base + "&sheet=" + tab + "&_t=" + ts, {cache:"no-store"});
      if (!res.ok) throw new Error("Sheet HTTP " + res.status);
      return parseGvizJson(await res.text()).table.rows;
    }
    const [pending, approved, setRes] = await Promise.all([
      readTab("MauDoTap",328084498),
      readTab("DaDuyet",2024196107),
      fetch(base + "&sheet=CaiDat&_t=" + ts, {cache:"no-store"}).catch(() => null)
    ]);
    const combinedRows = pending.concat(approved);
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
      const priceRaw = String(gvizCell(row, 5) ?? "").trim();
      items.push({
        code,
        name,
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
      state.products = [];
      onProductsReady();
      return;
    }

    // Try cached data first for instant paint
    try {
      const cached = JSON.parse(localStorage.getItem("emantapgym_catalog_cache_v2") || "null");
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
          name: String(row.name ?? "").trim(),
          category: String(row.category || "Set đồ tập").trim(),
          tier: String(row.tier || "").trim(),
          price: parsePriceNumber(row.price),
          priceText: String(row.priceText ?? row.price ?? "").trim(),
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
      try { localStorage.setItem(
        "emantapgym_catalog_cache_v2",
        JSON.stringify({ items: normalized, settings })
      ); } catch {}
      onProductsReady();
    } catch (err) {
      console.warn("Không tải được dữ liệu từ Google Sheet, dùng dữ liệu mẫu:", err);
      if (!state.products.length) {
        document.getElementById("catalogGrid").textContent = "Chưa tải được mẫu. Cậu tải lại trang nhé.";
        document.getElementById("resultCount").textContent = "";
      }
    }
  }

  function onProductsReady() {
    state.products.forEach(prepareProduct);
    renderCategories();
    renderGrid();
    updateSavedFab();

    // An open detail or saved list may still be showing the cached row.
    if (state.activeProduct) {
      const updated = state.products.find(p => p.code === state.activeProduct.code &&
        p.images?.[0] === state.activeProduct.images?.[0]);
      if (updated) openProductModal(updated, state.galleryIdx);
      else closeProductModal();
    }
    if (document.getElementById("savedDrawer").classList.contains("open")) renderSavedDrawer();

    // Open product directly if URL has #M01 hash
    const hashCode = location.hash.replace(/^#/, "").trim();
    if (hashCode && !state.activeProduct) {
      const match = state.products.find(
        (p) => p.code.toLowerCase() === hashCode.toLowerCase()
      );
      if (match) openProductModal(match);
    }
  }

  // Event Bindings
  function bindEvents() {
    document.getElementById("priceBand").addEventListener("change", e => {
      state.band = e.target.value;
      renderGrid();
    });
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
      if (!(await copyText(inquiry(p)))) return;
      showToast(`Đã sao chép tin hỏi mẫu. Dán vào tin nhắn gửi shop nhé!`);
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
