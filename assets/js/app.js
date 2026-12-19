(function () {
  const data = window.SITE_CONTENT;
  if (!data) return;

  const toPersianDigits = (num) =>
    String(num).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[d]);

  const formatPrice = (price) =>
    toPersianDigits(Number(price).toLocaleString("en-US"));

  const icons = {
    flame: "🔥",
    clock: "✨",
    tag: "🏷️",
    bus: "🚌"
  };

  // ۱. هدر و منو
  document.title = `${data.brand.name} | ${data.brand.tagline}`;
  document.getElementById("brand-name").textContent = data.brand.name;
  document.getElementById("brand-tagline").textContent = data.brand.tagline;
  const brandLogo = document.getElementById("brand-logo");
  if (brandLogo && data.brand.logo) brandLogo.src = data.brand.logo;

  const navList = document.getElementById("nav-links");
  navList.innerHTML = data.nav
    .map((item) => `<li><a href="${item.href}">${item.label}</a></li>`)
    .join("");

  const headerCall = document.getElementById("header-cta");
  headerCall.href = `tel:${data.brand.phoneRaw}`;
  headerCall.textContent = `تماس: ${data.brand.phoneDisplay}`;

  const menuBtn = document.getElementById("menu-toggle");
  menuBtn.addEventListener("click", () => {
    navList.classList.toggle("mobile-open");
  });
  navList.addEventListener("click", (e) => {
    if (e.target.tagName === "A") navList.classList.remove("mobile-open");
  });

  // ۲. بخش قهرمان
  document.getElementById("hero-badge").textContent = data.hero.badge;
  document.getElementById("hero-title").textContent = data.hero.title;
  document.getElementById("hero-subtitle").textContent = data.hero.subtitle;
  document.getElementById("hero-primary-cta").textContent = data.hero.primaryCta;
  document.getElementById("hero-secondary-cta").textContent = data.hero.secondaryCta;
  const heroImg = document.getElementById("hero-image");
  heroImg.src = data.hero.image;
  heroImg.alt = data.hero.imageAlt;

  // ۳. نوار اعتماد
  document.getElementById("trust-grid").innerHTML = data.trustHighlights
    .map(
      (item) => `
      <article class="trust-card reveal">
        <div class="trust-icon" aria-hidden="true">${icons[item.icon] || "✦"}</div>
        <h3>${item.title}</h3>
        <p>${item.desc}</p>
      </article>
    `
    )
    .join("");

  // ۴. فیلتر شیت‌ها و کاتالوگ تفکیک‌شده محصولات
  let activeCat = "butter";
  const filterBar = document.getElementById("filter-bar");
  const productsGrid = document.getElementById("products-grid");

  function getCategoryCount(catId) {
    if (catId === "all") return data.products.length;
    if (catId === "bestseller") return data.products.filter((p) => p.bestseller).length;
    return data.products.filter((p) => p.category === catId).length;
  }

  function renderFilters() {
    filterBar.innerHTML = data.categories
      .map(
        (cat) => `
        <button class="filter-btn ${cat.id === activeCat ? "active" : ""}" data-cat="${cat.id}" type="button">
          <span>${cat.label}</span>
          <span class="filter-count">${toPersianDigits(getCategoryCount(cat.id))}</span>
        </button>
      `
      )
      .join("");
  }

  function buildProductCard(p) {
    return `
      <article class="product-card">
        <div class="product-media ${p.image ? "" : "is-placeholder"}" data-zoom-src="${p.image || ""}" data-zoom-title="${p.name}">
          ${
            p.image
              ? `<img src="${p.image}" alt="${p.name}" loading="lazy" onerror="this.parentElement.classList.add('is-placeholder');" />`
              : ""
          }
          <div class="product-placeholder" aria-hidden="true">
            <span class="placeholder-emblem">✦ سوهان انتصاریان ✦</span>
            <div class="placeholder-title">${p.name}</div>
            <div class="placeholder-weight">${p.weight}</div>
            <div class="placeholder-note">تصویر واقعی این محصول به‌زودی اضافه می‌شود</div>
          </div>
          ${
            p.badge
              ? `<span class="product-badge ${p.bestseller ? "bestseller" : ""}">${p.badge}</span>`
              : ""
          }
          <span class="zoom-hint">بزرگ‌نمایی</span>
        </div>
        <div class="product-body">
          <div class="product-cat ${p.category}">${p.categoryLabel}</div>
          <h3 class="product-title">${p.name}</h3>
          <p class="product-desc">${p.desc}</p>
          <div class="product-meta">
            <span class="product-weight">${p.weight}</span>
            <span class="product-price">${formatPrice(p.price)} <small>تومان</small></span>
          </div>
          <button class="btn-order" data-order-id="${p.id}" type="button">
            ثبت سفارش این محصول
          </button>
        </div>
      </article>
    `;
  }

  function buildSheet(sheetKey, title, subtitle, items) {
    return `
      <div class="catalog-sheet sheet-${sheetKey}">
        <div class="sheet-header">
          <div>
            <h3 class="sheet-title">${title}</h3>
            <p class="sheet-subtitle">${subtitle}</p>
          </div>
          <span class="sheet-pill">${toPersianDigits(items.length)} محصول</span>
        </div>
        <div class="sheet-grid">
          ${items.map(buildProductCard).join("")}
        </div>
      </div>
    `;
  }

  function renderProducts() {
    productsGrid.classList.add("sheets-container");

    if (activeCat === "all") {
      const butterItems = data.products.filter((p) => p.category === "butter");
      const nabatiItems = data.products.filter((p) => p.category === "nabati");
      const butterMeta = data.categories.find((c) => c.id === "butter");
      const nabatiMeta = data.categories.find((c) => c.id === "nabati");
      productsGrid.innerHTML =
        buildSheet("butter", butterMeta.label, butterMeta.shortDesc, butterItems) +
        buildSheet("nabati", nabatiMeta.label, nabatiMeta.shortDesc, nabatiItems);
      return;
    }

    const activeMeta = data.categories.find((c) => c.id === activeCat);
    const filtered = data.products.filter((p) => {
      if (activeCat === "bestseller") return p.bestseller;
      return p.category === activeCat;
    });

    productsGrid.innerHTML = buildSheet(
      activeCat,
      activeMeta ? activeMeta.label : "",
      activeMeta ? activeMeta.shortDesc : "",
      filtered
    );
  }

  filterBar.addEventListener("click", (e) => {
    const btn = e.target.closest(".filter-btn");
    if (!btn) return;
    activeCat = btn.dataset.cat;
    renderFilters();
    renderProducts();
  });

  renderFilters();
  renderProducts();

  // بنر پخت سفارشی
  document.getElementById("custom-title").textContent = data.customOrderBanner.title;
  document.getElementById("custom-desc").textContent = data.customOrderBanner.desc;
  const customBtn = document.getElementById("custom-order-btn");
  customBtn.textContent = data.customOrderBanner.buttonText;
  customBtn.addEventListener("click", () => openOrderModal(null));

  // ۵. از دل کارگاه و مراحل پخت
  document.getElementById("process-title").textContent = data.process.title;
  document.getElementById("process-subtitle").textContent = data.process.subtitle;
  const processLayout = document.getElementById("process-layout");
  const processPhotoBox = document.getElementById("process-photo-box");
  const processVideo = document.getElementById("process-video");
  const processVideoSrc = document.getElementById("process-video-src");
  const processImg = document.getElementById("process-image");
  const processCap = document.getElementById("process-photo-cap");
  if (data.process.video && processVideo && processVideoSrc) {
    processVideoSrc.src = data.process.video;
    if (data.process.videoPoster) processVideo.poster = data.process.videoPoster;
    processVideo.load();
    processVideo.style.display = "block";
    processImg.style.display = "none";
    processCap.textContent = data.process.videoCaption || data.process.imageCaption || "";
    processPhotoBox.style.display = "block";
    processLayout.classList.remove("no-photo");
  } else if (data.process.image) {
    if (processVideo) processVideo.style.display = "none";
    processImg.style.display = "block";
    processImg.src = data.process.image;
    processCap.textContent = data.process.imageCaption || "";
    processPhotoBox.style.display = "block";
    processLayout.classList.remove("no-photo");
  } else {
    processPhotoBox.style.display = "none";
    processLayout.classList.add("no-photo");
  }

  document.getElementById("steps-list").innerHTML = data.process.steps
    .map(
      (s) => `
      <div class="step-card reveal">
        <div class="step-num">${s.num}</div>
        <div>
          <h3>${s.title}</h3>
          <p>${s.desc}</p>
        </div>
      </div>
    `
    )
    .join("");

  const workshopGalleryEl = document.getElementById("workshop-gallery");
  if (workshopGalleryEl && Array.isArray(data.process.gallery) && data.process.gallery.length) {
    workshopGalleryEl.innerHTML = data.process.gallery
      .map(
        (g) => `
        <figure class="workshop-gallery-card reveal" data-zoom-src="${g.src}" data-zoom-title="${g.caption}">
          <img src="${g.src}" alt="${g.caption}" loading="lazy" />
          <figcaption class="workshop-gallery-cap">${g.caption}</figcaption>
        </figure>
      `
      )
      .join("");
  }

  // ۶. مواد اولیه
  document.getElementById("ingredients-title").textContent = data.ingredients.title;
  document.getElementById("ingredients-subtitle").textContent = data.ingredients.subtitle;
  document.getElementById("ingredients-grid").innerHTML = data.ingredients.items
    .map(
      (item) => `
      <article class="ingredient-card reveal">
        <h3>${item.title}</h3>
        <p>${item.desc}</p>
      </article>
    `
    )
    .join("");

  // ۷. ارسال به شهرستان
  document.getElementById("shipping-title").textContent = data.shipping.title;
  document.getElementById("shipping-subtitle").textContent = data.shipping.subtitle;
  document.getElementById("shipping-grid").innerHTML = data.shipping.points
    .map(
      (pt) => `
      <article class="shipping-card reveal">
        <h3>${pt.title}</h3>
        <p>${pt.desc}</p>
      </article>
    `
    )
    .join("");

  // ۸. تماس و آدرس (لینک مستقیم ایتا + تلگرام در صورت تنظیم)
  const eitaaUrl = data.brand.eitaaUsername
    ? `https://eitaa.com/${data.brand.eitaaUsername}`
    : "#";

  document.getElementById("contact-address").textContent = data.brand.address;
  document.getElementById("contact-phone").textContent = data.brand.phoneDisplay;
  const eitaaIdEl = document.getElementById("contact-eitaa-id");
  if (eitaaIdEl && data.brand.eitaaUsername) {
    eitaaIdEl.textContent = `@${data.brand.eitaaUsername}`;
  }
  document.getElementById("hours-list").innerHTML = data.brand.hours
    .map((h) => `<li><strong>${h.day}</strong><span>${h.time}</span></li>`)
    .join("");

  const callLink = document.getElementById("contact-call-btn");
  callLink.href = `tel:${data.brand.phoneRaw}`;

  const eitaaLink = document.getElementById("contact-eitaa-btn");
  if (eitaaLink && data.brand.eitaaUsername) {
    eitaaLink.href = eitaaUrl;
  }

  const tgContactBtn = document.getElementById("contact-telegram-btn");
  const tgContactId = document.getElementById("contact-telegram-id");
  if (tgContactBtn && data.brand.telegramUsername) {
    tgContactBtn.href = `https://t.me/${data.brand.telegramUsername}`;
    if (tgContactId) tgContactId.textContent = `@${data.brand.telegramUsername}`;
    tgContactBtn.style.display = "flex";
  }

  const mapLink = document.getElementById("contact-map-btn");
  mapLink.href = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    data.brand.mapSearchQuery
  )}`;

  document.getElementById("footer-note").textContent = data.footerNote;

  // ۹. لایت‌باکس بزرگ‌نمایی عکس (برای محصولات و گالری کارگاه)
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxCap = document.getElementById("lightbox-cap");

  function openLightbox(src, title) {
    lightboxImg.src = src;
    lightboxImg.alt = title || "";
    lightboxCap.textContent = title || "";
    lightbox.classList.add("open");
  }

  productsGrid.addEventListener("click", (e) => {
    const media = e.target.closest(".product-media");
    if (media && !media.classList.contains("is-placeholder") && media.dataset.zoomSrc) {
      openLightbox(media.dataset.zoomSrc, media.dataset.zoomTitle);
      return;
    }

    const orderBtn = e.target.closest(".btn-order");
    if (orderBtn) {
      const product = data.products.find((p) => p.id === orderBtn.dataset.orderId);
      if (product) openOrderModal(product);
    }
  });

  if (workshopGalleryEl) {
    workshopGalleryEl.addEventListener("click", (e) => {
      const card = e.target.closest(".workshop-gallery-card");
      if (card && card.dataset.zoomSrc) {
        openLightbox(card.dataset.zoomSrc, card.dataset.zoomTitle);
      }
    });
  }

  if (processPhotoBox && !data.process.video) {
    processPhotoBox.style.cursor = "pointer";
    processPhotoBox.addEventListener("click", () => {
      if (data.process.image) openLightbox(data.process.image, data.process.imageCaption);
    });
  }

  document.getElementById("lightbox-close").addEventListener("click", () => {
    lightbox.classList.remove("open");
  });
  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) lightbox.classList.remove("open");
  });

  // ۱۰. مودال ثبت سفارش
  const orderModal = document.getElementById("order-modal");
  const orderTitle = document.getElementById("order-modal-title");
  const orderSub = document.getElementById("order-modal-sub");
  const qtyRow = document.getElementById("qty-row");
  const qtyVal = document.getElementById("qty-val");
  const orderTotal = document.getElementById("order-total");
  const orderMsg = document.getElementById("order-msg");
  const copyFeedback = document.getElementById("copy-feedback");
  const modalEitaaBtn = document.getElementById("modal-eitaa-btn");
  const telegramBtn = document.getElementById("modal-telegram-btn");

  if (modalEitaaBtn && data.brand.eitaaUsername) {
    modalEitaaBtn.href = eitaaUrl;
    modalEitaaBtn.textContent = `۲. باز کردن ایتا (@${data.brand.eitaaUsername})`;
  }

  let selectedProduct = null;
  let qty = 1;

  function updateOrderMessage() {
    if (selectedProduct) {
      const total = selectedProduct.price * qty;
      qtyVal.textContent = toPersianDigits(qty);
      orderTotal.textContent = `${formatPrice(total)} تومان`;
      orderMsg.value = `سلام وقت بخیر، از سایت سوهان انتصاریان پیام می‌دهم.\nسفارش من:\n• محصول: ${selectedProduct.name} (${selectedProduct.weight})\n• تعداد: ${toPersianDigits(qty)} عدد\n• مبلغ کل: ${formatPrice(total)} تومان\nشهر مقصد و هماهنگی ارسال با اتوبوس: `;
    } else {
      orderMsg.value = `سلام وقت بخیر، از سایت سوهان انتصاریان پیام می‌دهم.\nدرخواست پخت سفارشی (مثلاً سوهان گزی کره‌ای / لقمه‌ای / نباتی پرپسته) دارم:\n• مدل و وزن موردنظر: \n• شهر مقصد: `;
    }

    if (data.brand.telegramUsername) {
      telegramBtn.style.display = "inline-flex";
      telegramBtn.href = `https://t.me/${data.brand.telegramUsername}?text=${encodeURIComponent(
        orderMsg.value
      )}`;
    } else {
      telegramBtn.style.display = "none";
    }
  }

  function openOrderModal(product) {
    selectedProduct = product;
    qty = 1;
    copyFeedback.textContent = "";

    if (product) {
      orderTitle.textContent = product.name;
      orderSub.textContent = `${product.weight} — قیمت هر عدد: ${formatPrice(product.price)} تومان`;
      qtyRow.style.display = "flex";
    } else {
      orderTitle.textContent = "ثبت پخت سفارشی";
      orderSub.textContent = "مدل دلخواهتان را بنویسید تا در کارگاه برایتان آماده کنیم.";
      qtyRow.style.display = "none";
    }

    updateOrderMessage();
    orderModal.classList.add("open");
  }

  document.getElementById("qty-plus").addEventListener("click", () => {
    qty += 1;
    updateOrderMessage();
  });

  document.getElementById("qty-minus").addEventListener("click", () => {
    if (qty > 1) {
      qty -= 1;
      updateOrderMessage();
    }
  });

  document.getElementById("copy-order-btn").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(orderMsg.value);
    } catch {
      orderMsg.select();
      document.execCommand("copy");
    }
    copyFeedback.textContent = `متن سفارش کپی شد! حالا روی دکمه نارنجی «باز کردن ایتا (@${data.brand.eitaaUsername})» بزنید و متن را پیست کنید.`;
  });

  document.getElementById("modal-call-btn").href = `tel:${data.brand.phoneRaw}`;

  document.getElementById("order-modal-close").addEventListener("click", () => {
    orderModal.classList.remove("open");
  });
  orderModal.addEventListener("click", (e) => {
    if (e.target === orderModal) orderModal.classList.remove("open");
  });

  // انیمیشن نمایش هنگام اسکرول
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));
})();
