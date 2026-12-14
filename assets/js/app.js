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

  // ۵. مراحل پخت
  document.getElementById("process-title").textContent = data.process.title;
  document.getElementById("process-subtitle").textContent = data.process.subtitle;
  const processLayout = document.getElementById("process-layout");
  const processPhotoBox = document.getElementById("process-photo-box");
  const processImg = document.getElementById("process-image");
  const processCap = document.getElementById("process-photo-cap");
  if (data.process.image) {
    processImg.src = data.process.image;
    processCap.textContent = data.process.imageCaption || "";
    processImg.onload = () => {
      processPhotoBox.style.display = "block";
      processLayout.classList.remove("no-photo");
    };
    processImg.onerror = () => {
      processPhotoBox.style.display = "none";
      processLayout.classList.add("no-photo");
    };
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

  // ۸. تماس و آدرس
  document.getElementById("contact-address").textContent = data.brand.address;
  document.getElementById("contact-phone").textContent = data.brand.phoneDisplay;
  document.getElementById("hours-list").innerHTML = data.brand.hours
    .map((h) => `<li><strong>${h.day}</strong><span>${h.time}</span></li>`)
    .join("");

  const callLink = document.getElementById("contact-call-btn");
  callLink.href = `tel:${data.brand.phoneRaw}`;

  const eitaaBtn = document.getElementById("contact-eitaa-btn");
  eitaaBtn.addEventListener("click", () => {
    navigator.clipboard?.writeText(data.brand.phoneRaw);
    alert(
      `شماره ایتای «سوهان انتصاریان» (${data.brand.phoneDisplay}) کپی شد.\nکافی است این شماره را در پیام‌رسان ایتا جستجو کنید و پیام سفارش خود را بفرستید.`
    );
  });

  const mapLink = document.getElementById("contact-map-btn");
  mapLink.href = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    data.brand.mapSearchQuery
  )}`;

  document.getElementById("footer-note").textContent = data.footerNote;

  // ۹. لایت‌باکس بزرگ‌نمایی عکس
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxCap = document.getElementById("lightbox-cap");

  productsGrid.addEventListener("click", (e) => {
    const media = e.target.closest(".product-media");
    if (media && !media.classList.contains("is-placeholder") && media.dataset.zoomSrc) {
      lightboxImg.src = media.dataset.zoomSrc;
      lightboxImg.alt = media.dataset.zoomTitle;
      lightboxCap.textContent = media.dataset.zoomTitle;
      lightbox.classList.add("open");
      return;
    }

    const orderBtn = e.target.closest(".btn-order");
    if (orderBtn) {
      const product = data.products.find((p) => p.id === orderBtn.dataset.orderId);
      if (product) openOrderModal(product);
    }
  });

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
  const telegramBtn = document.getElementById("modal-telegram-btn");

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
      copyFeedback.textContent = `متن سفارش کپی شد! حالا کافی است در ایتا به شماره ${data.brand.phoneDisplay} بفرستید.`;
    } catch {
      orderMsg.select();
      document.execCommand("copy");
      copyFeedback.textContent = `متن سفارش کپی شد! در ایتا به شماره ${data.brand.phoneDisplay} بفرستید.`;
    }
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
