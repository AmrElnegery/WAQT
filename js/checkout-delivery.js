/* Local behavior for the WAQT delivery checkout stage. */
(() => {
  const root = document.getElementById("waqt-checkout-delivery");
  if (!root) return;

  const products = window.WAQT?.products || [];

  const shipping = window.WAQT?.shipping;
  if (!shipping) return;
  const regions = shipping.rates;
  const checkout = window.WAQT?.checkout;
  if (!checkout) return;

  function readJson(storageName, key, fallback) {
    try {
      const storage = window[storageName];
      const value = JSON.parse(storage.getItem(key) || "null");
      return value ?? fallback;
    } catch {
      return fallback;
    }
  }

  function readCart() {
    const cart = window.WAQT?.readCart?.();
    if (!Array.isArray(cart)) return [];
    return cart.map(item => ({
      ...item,
      quantity: item.qty,
      product: products.find(product => product.id === item.id),
    })).filter(item => item.product);
  }

  let cart = readCart();
  let subtotal = cart.reduce((sum, item) => sum + item.quantity * item.product.price, 0);
  let shippingQuote = shipping.getQuote(subtotal, cart.length > 0);
  let address = shippingQuote.address;
  let fulfillment = shippingQuote.method;
  let selectedRegion = shippingQuote.region;
  const draft = checkout.getDraft();
  const couponCode = String(draft.couponCode || "");
  const account = readJson("sessionStorage", "waqt-demo-account", null);
  const email = escapeHtml(account?.email || draft.customer?.email || "");
  const incompleteDeliveryAddress = fulfillment === "delivery" && (!address || ["name", "phone", "country", "governorate", "city", "details"].some(key => !String(address?.[key] || "").trim()));
  if (!draft.started || !cart.length || incompleteDeliveryAddress) {
    window.location.replace("checkout.html");
    return;
  }

  const addressMarkup = address
    ? `<div class="waqt-delivery-destination"><div class="waqt-delivery-destination-copy"><strong>${escapeHtml(address.name || "")}</strong>${email ? `<span>${email}</span>` : ""}<span>${escapeHtml([address.country, address.governorate, address.city, address.district, address.details].filter(Boolean).join("، "))}</span><bdi dir="ltr">${escapeHtml(address.phone || "")}</bdi></div><a class="waqt-delivery-back-step" href="checkout.html">الرجوع إلى البيانات</a></div>`
    : `<p class="waqt-delivery-empty-address">لم يُحدَّد عنوان محلي لهذه الخطوة. ارجع إلى بيانات الطلب لإضافة عنوان أو اختياره.</p>`;

  const regionMarkup = regions.map(region => `
    <label class="waqt-delivery-region-option ${selectedRegion?.id === region.id ? "is-selected" : ""}">
      <input type="radio" name="waqt-delivery-region" value="${region.id}" ${selectedRegion?.id === region.id ? "checked" : ""}>
      <span class="waqt-delivery-region-name"><strong>${region.name}</strong><small>${region.coverage}</small></span>
      <span class="waqt-delivery-region-price">${arPrice(region.price)}</span>
    </label>`).join("");

  const itemMarkup = () => cart.length
    ? cart.map(item => `
      <li class="waqt-delivery-order-item">
        <img src="../assets/products/${encodeURIComponent(item.product.image)}" alt="${escapeHtml(item.product.name)}" loading="lazy">
        <span class="waqt-delivery-order-product"><strong>${escapeHtml(item.product.name)}</strong><small>الكمية: ${new Intl.NumberFormat("ar-EG").format(item.quantity)}</small></span>
        <bdi>${arPrice(item.quantity * item.product.price)}</bdi>
      </li>`).join("")
    : `<li class="waqt-delivery-empty-cart">سلتك فارغة. <a href="cart.html">ارجع إلى السلّة</a></li>`;

  const couponForm = (id, variant) => `
    <form class="waqt-delivery-coupon" data-waqt-coupon-form>
      <label for="${id}">كوبون الخصم</label>
      <div class="waqt-delivery-coupon-row">
        <input id="${id}" name="coupon" type="text" placeholder="ادخل كوبون الخصم" autocomplete="off" value="${escapeHtml(couponCode)}">
        <button type="submit" ${couponCode.trim() ? "" : "disabled"}>تفعيل</button>
      </div>
      <p class="waqt-delivery-coupon-note" role="status" aria-live="polite" data-waqt-coupon-note="${variant}">لا يمكن التحقق من الكوبونات في هذه النسخة المحلية.</p>
    </form>`;

  root.innerHTML = `
    <header class="waqt-delivery-heading">
      <h1>التسليم</h1>
      <a class="waqt-delivery-back-cart" href="checkout.html">الرجوع إلى البيانات</a>
    </header>
    <p class="waqt-delivery-local-notice">معاينة محلية فقط — لا يتم إرسال بيانات أو إنشاء طلب أو بدء عملية دفع.</p>
    <div class="waqt-delivery-layout">
      <aside class="waqt-delivery-summary" aria-labelledby="waqt-delivery-summary-title">
        <h2 id="waqt-delivery-summary-title">ملخص الطلب</h2>
        <ul class="waqt-delivery-order-items">${itemMarkup()}</ul>
        ${couponForm("waqt-delivery-coupon-desktop-input", "desktop")}
        <div class="waqt-delivery-total-row"><span>مجموع جزئي</span><strong id="waqt-delivery-subtotal">${arPrice(subtotal)}</strong></div>
        <div class="waqt-delivery-total-row"><span>الشحن</span><strong id="waqt-delivery-shipping-total">${shipping.getLabel(shippingQuote, arPrice)}</strong></div>
        <div class="waqt-delivery-total-row waqt-delivery-grand-total"><span>المجموع</span><strong id="waqt-delivery-grand-total">${shippingQuote.total === null ? "—" : arPrice(shippingQuote.total)}</strong></div>
      </aside>
      <div class="waqt-delivery-coupon-mobile">${couponForm("waqt-delivery-coupon-mobile-input", "mobile")}</div>
      <div class="waqt-delivery-main">
        <section class="waqt-delivery-panel" aria-labelledby="waqt-delivery-destination-title">
          <div class="waqt-delivery-panel-heading"><h2 id="waqt-delivery-destination-title">شحن إلى</h2></div>
          ${addressMarkup}
        </section>
        <section class="waqt-delivery-panel" aria-labelledby="waqt-delivery-shipping-title">
          <div class="waqt-delivery-panel-heading"><h2 id="waqt-delivery-shipping-title">الشحن</h2></div>
          ${fulfillment === "pickup"
            ? `<p class="waqt-delivery-empty-address">تم اختيار الاستلام من المتجر. رسوم الشحن ٠ ج.م.</p>`
            : `<fieldset class="waqt-delivery-regions"><legend>اختيار منطقة الشحن</legend>${regionMarkup}</fieldset>`}
          <p class="waqt-delivery-region-status" id="waqt-delivery-region-status" role="status" aria-live="polite">${fulfillment === "pickup" ? "" : selectedRegion ? `منطقة الشحن الحالية: ${selectedRegion.name}.` : "اختر منطقة الشحن."}</p>
        </section>
        <div class="waqt-delivery-pay-wrap">
          <button class="waqt-delivery-pay-button" id="waqt-delivery-pay" type="button" ${cart.length ? "" : "disabled"}>متابعة إلى الدفع <span aria-hidden="true">←</span></button>
          <p class="waqt-delivery-pay-status" id="waqt-delivery-pay-status" role="status" aria-live="polite">لن يتم بدء عملية دفع فعلية.</p>
        </div>
      </div>
    </div>`;

  function refreshOrderSummary() {
    cart = readCart();
    subtotal = cart.reduce((sum, item) => sum + item.quantity * item.product.price, 0);
    shippingQuote = shipping.getQuote(subtotal, cart.length > 0);
    address = shippingQuote.address;
    fulfillment = shippingQuote.method;
    selectedRegion = shippingQuote.region;
    const subtotalNode = document.getElementById("waqt-delivery-subtotal");
    const shippingTotal = document.getElementById("waqt-delivery-shipping-total");
    const grandTotal = document.getElementById("waqt-delivery-grand-total");
    const itemsNode = document.querySelector(".waqt-delivery-order-items");
    const payButton = document.getElementById("waqt-delivery-pay");
    if (subtotalNode) subtotalNode.textContent = arPrice(subtotal);
    if (shippingTotal) shippingTotal.textContent = shipping.getLabel(shippingQuote, arPrice);
    if (grandTotal) grandTotal.textContent = shippingQuote.total === null ? "—" : arPrice(shippingQuote.total);
    if (itemsNode) itemsNode.innerHTML = itemMarkup();
    if (payButton) payButton.disabled = !cart.length;
    return shippingQuote;
  }

  function syncRegionSelection() {
    const region = fulfillment === "delivery" ? selectedRegion : null;
    document.querySelectorAll(".waqt-delivery-region-option").forEach(option => {
      const radio = option.querySelector('input[name="waqt-delivery-region"]');
      const isSelected = radio?.value === region?.id;
      option.classList.toggle("is-selected", isSelected);
      if (radio) radio.checked = isSelected;
    });
    const status = document.getElementById("waqt-delivery-region-status");
    if (status) status.textContent = fulfillment !== "delivery"
      ? ""
      : region ? `منطقة الشحن الحالية: ${region.name}.` : "اختر منطقة الشحن.";
  }

  document.querySelectorAll('input[name="waqt-delivery-region"]').forEach(input => {
    input.addEventListener("change", () => {
      const region = regions.find(item => item.id === input.value);
      if (!region) return;
      const savedDraft = checkout.saveDraft({ regionId: region.id, stage: "delivery" });
      if (!savedDraft) return;
      refreshOrderSummary();
      syncRegionSelection();
    });
  });

  document.querySelectorAll("[data-waqt-coupon-form]").forEach(form => {
    const input = form.querySelector('input[name="coupon"]');
    const button = form.querySelector('button[type="submit"]');
    input?.addEventListener("input", () => {
      const code = input.value;
      checkout.saveDraft({ couponCode: code });
      document.querySelectorAll('[data-waqt-coupon-form] input[name="coupon"]').forEach(other => { if (other !== input) other.value = code; });
      document.querySelectorAll('[data-waqt-coupon-form] button[type="submit"]').forEach(other => { other.disabled = !code.trim(); });
    });
    form.addEventListener("submit", event => {
      event.preventDefault();
      const note = form.querySelector("[data-waqt-coupon-note]");
      if (note) note.textContent = input?.value.trim()
        ? "تعذّر التحقق من الكوبون محليًا؛ لم يُطبّق خصم."
        : "أدخل كوبون الخصم أولًا.";
    });
  });

  document.getElementById("waqt-delivery-pay")?.addEventListener("click", () => {
    const status = document.getElementById("waqt-delivery-pay-status");
    const quote = refreshOrderSummary();
    if (!cart.length) {
      status.textContent = "أضف منتجات إلى السلّة قبل المتابعة.";
      return;
    }
    if (fulfillment === "delivery" && !address) {
      status.textContent = "ارجع إلى بيانات الطلب وأضف عنوانًا أو اختر عنوانًا محفوظًا.";
      return;
    }
    if (fulfillment === "delivery" && !quote.region) {
      status.textContent = "اختر منطقة الشحن المطابقة لعنوانك قبل المتابعة.";
      return;
    }
    const saved = checkout.saveDraft({
      started: true,
      stage: "payment",
      method: fulfillment,
      address,
      regionId: quote.region?.id || "",
      items: cart.map(item => ({ id: item.product.id, qty: item.quantity })),
      subtotal,
      shippingRegion: quote.region ? { id: quote.region.id, name: quote.region.name, price: quote.region.price } : null,
      shippingFee: quote.fee,
      total: quote.total,
    });
    if (!saved) {
      status.textContent = "تعذر حفظ تفاصيل الطلب محليًا؛ لم يتم الانتقال.";
      return;
    }
    window.location.href = "checkout-payment.html";
  });
  window.addEventListener("waqt:cart-updated", refreshOrderSummary);
  window.addEventListener("pageshow", () => {
    refreshOrderSummary();
    syncRegionSelection();
  });
})();
