/* Local rendering and completion for the final WAQT checkout step. */
(() => {
  const root = document.getElementById("waqt-checkout-card-payment");
  if (!root) return;

  const products = window.WAQT?.products || [];
  const shipping = window.WAQT?.shipping;
  const checkout = window.WAQT?.checkout;
  if (!shipping || !checkout) return;
  const paymentOptions = [
    ["wallet", "محفظة الهاتف"],
    ["card", "بطاقة الدفع"],
    ["cod", "الدفع عند الاستلام - COD"],
  ];

  function readStoredJson(storageName, key, fallback) {
    try {
      const storage = window[storageName];
      const value = JSON.parse(storage.getItem(key) || "null");
      return value ?? fallback;
    } catch { return fallback; }
  }
  function readCart() {
    const stored = window.WAQT?.readCart?.();
    if (!Array.isArray(stored)) return [];
    return stored.map(item => ({
      quantity: item.qty,
      product: products.find(product => product.id === item.id),
    })).filter(item => item.product);
  }

  let draft = checkout.getDraft();
  let cart = readCart();
  let subtotal = cart.reduce((sum, item) => sum + item.quantity * item.product.price, 0);
  let quote = shipping.getQuote(subtotal, cart.length > 0);
  if (draft.completed && draft.stage === "complete") {
    window.location.replace("checkout-confirmation.html");
    return;
  }
  if (!draft.started || !cart.length) {
    window.location.replace("checkout.html");
    return;
  }
  if (draft.stage !== "payment") {
    window.location.replace("checkout-delivery.html");
    return;
  }
  if (quote.method === "delivery" && (!quote.address || ["name", "phone", "country", "governorate", "city", "details"].some(key => !String(quote.address?.[key] || "").trim()))) {
    window.location.replace("checkout.html");
    return;
  }
  if (quote.method === "delivery" && !quote.region) {
    window.location.replace("checkout-delivery.html");
    return;
  }

  const account = readStoredJson("sessionStorage", "waqt-demo-account", null);
  const customer = draft.customer || {};
  const contactEmail = escapeHtml(account?.email || customer.email || "");
  let storedPayment = "";
  try { storedPayment = sessionStorage.getItem("waqt-delivery-payment") || ""; } catch {}
  let selectedPayment = draft.paymentMethod || storedPayment;
  const couponCode = String(draft.couponCode || "");
  const address = quote.address || draft.address || null;
  const addressMarkup = address
    ? `<p>${escapeHtml(address.name || customer.name || "")}</p><p>${escapeHtml([address.country, address.governorate, address.city, address.district, address.details].filter(Boolean).join("، "))}</p><bdi dir="ltr">${escapeHtml(address.phone || customer.phone || "")}</bdi>`
    : `<p class="waqt-card-empty-data">لا يلزم عنوان توصيل للاستلام من المتجر.</p>`;

  const paymentMarkup = () => paymentOptions.map(([id, label]) => `
    <label class="waqt-card-method-option ${selectedPayment === id ? "is-selected" : ""}">
      <input type="radio" name="waqt-checkout-payment" value="${id}" ${selectedPayment === id ? "checked" : ""} ${draft.completed ? "disabled" : ""}>
      <span>${label}</span>
    </label>`).join("");
  const summaryItemsMarkup = () => cart.length
    ? cart.map(item => `
      <li class="waqt-card-summary-item">
        <img src="../assets/products/${encodeURIComponent(item.product.image)}" alt="${escapeHtml(item.product.name)}" loading="lazy">
        <span class="waqt-card-summary-product"><strong>${escapeHtml(item.product.name)}</strong><small>الكمية: ${new Intl.NumberFormat("ar-EG").format(item.quantity)}</small></span>
        <bdi>${arPrice(item.quantity * item.product.price)}</bdi>
      </li>`).join("")
    : `<li class="waqt-card-summary-empty">السلة فارغة. <a href="cart.html">ارجع إلى السلّة</a></li>`;
  const summaryMarkup = () => `
    <ul class="waqt-card-summary-items">${summaryItemsMarkup()}</ul>
    <div class="waqt-card-summary-row"><span>مجموع جزئي</span><strong data-order-subtotal>${arPrice(subtotal)}</strong></div>
    <div class="waqt-card-summary-row"><span>الكوبون</span><strong data-order-coupon>${couponCode ? `${escapeHtml(couponCode)} — لم يُتحقق` : "لا يوجد"}</strong></div>
    <div class="waqt-card-summary-row"><span>الخصم</span><strong>${arPrice(0)}</strong></div>
    <div class="waqt-card-summary-row"><span>الشحن</span><strong data-order-shipping>${shipping.getLabel(quote, arPrice)}</strong></div>
    <div class="waqt-card-summary-row waqt-card-summary-total"><span>المجموع</span><strong data-order-total>${quote.total === null ? "—" : arPrice(quote.total)}</strong></div>`;

  root.innerHTML = `
    <div class="waqt-card-topbar">
      <a class="waqt-card-back-cart" href="checkout-delivery.html"><span aria-hidden="true">←</span> العودة إلى التوصيل</a>
    </div>
    <h1 class="waqt-card-page-title">الدفع</h1>
    <p class="waqt-card-local-notice">معاينة محلية — لا يتم إدخال بيانات بطاقة أو إرسال معلومات دفع أو إنشاء طلب فعلي.</p>
    <section class="waqt-card-mobile-summary" aria-label="ملخص الطلب على الهاتف">
      <button class="waqt-card-mobile-summary-toggle" id="waqt-card-summary-toggle" type="button" aria-expanded="true" aria-controls="waqt-card-mobile-summary-content">
        <span>ملخص الطلب</span><strong data-order-total>${quote.total === null ? "—" : arPrice(quote.total)}</strong><span aria-hidden="true">⌄</span>
      </button>
      <div class="waqt-card-mobile-summary-content" id="waqt-card-mobile-summary-content">${summaryMarkup()}</div>
    </section>
    <div class="waqt-card-layout">
      <div class="waqt-card-main">
        <section class="waqt-card-info-panel" aria-label="بيانات التواصل والتسليم">
          <div class="waqt-card-contact-grid">
            <div class="waqt-card-contact-item"><h2>تواصل</h2>${contactEmail ? `<p>${contactEmail}</p>` : `<p class="waqt-card-empty-data">${escapeHtml(customer.name || "بيانات العميل محفوظة محليًا")}</p>`}</div>
            <div class="waqt-card-contact-item"><h2>شحن إلى</h2>${addressMarkup}</div>
            <div class="waqt-card-contact-item"><h2>معدّل الشحن</h2><p>${shipping.getLabel(quote, arPrice)}</p></div>
          </div>
        </section>
        <section class="waqt-card-payment-panel" aria-labelledby="waqt-card-payment-title">
          <h2 id="waqt-card-payment-title">اختيار طريقة الدفع</h2>
          <fieldset class="waqt-card-method-options" aria-describedby="waqt-card-payment-status"><legend class="visually-hidden">طريقة الدفع</legend>${paymentMarkup()}</fieldset>
          <p class="waqt-card-payment-placeholder" id="waqt-card-payment-status" role="status" aria-live="polite">${selectedPayment ? "تم حفظ اختيار الدفع محليًا فقط؛ لا تتم معالجة أي دفعة." : "اختر طريقة الدفع للمتابعة."}</p>
        </section>
        <button class="waqt-card-complete-button" id="waqt-card-complete" type="button" ${cart.length ? "" : "disabled"}>الدفع الآن</button>
        <p class="waqt-card-complete-status" id="waqt-card-complete-status" role="status" aria-live="polite">سيُحفظ ملخص محلي فقط؛ لن يبدأ أو يُتحقق أي دفع ولن يُرسل طلب فعلي.</p>
        <a class="waqt-card-back-shipping" href="checkout-delivery.html"><span aria-hidden="true">←</span> العودة إلى التوصيل</a>
      </div>
      <aside class="waqt-card-desktop-summary" aria-labelledby="waqt-card-summary-title">
        <div class="waqt-card-summary-heading"><h2 id="waqt-card-summary-title">ملخص الطلب</h2></div>
        ${summaryMarkup()}
      </aside>
    </div>`;

  document.querySelectorAll('input[name="waqt-checkout-payment"]').forEach(input => {
    input.addEventListener("change", () => {
      selectedPayment = input.value;
      const savedDraft = checkout.saveDraft({ paymentMethod: selectedPayment, stage: "payment" });
      let savedInSession = false;
      try {
        sessionStorage.setItem("waqt-delivery-payment", selectedPayment);
        savedInSession = true;
      } catch {}
      if (savedDraft) draft = savedDraft;
      document.querySelectorAll(".waqt-card-method-option").forEach(option => option.classList.toggle("is-selected", option.querySelector("input") === input));
      const status = document.getElementById("waqt-card-payment-status");
      if (status) status.textContent = savedDraft || savedInSession
        ? "تم حفظ اختيار الدفع محليًا فقط؛ لا تتم معالجة أي دفعة."
        : "تعذر حفظ اختيار الدفع محليًا؛ لم يتم حفظ التغيير.";
    });
  });

  const summaryToggle = document.getElementById("waqt-card-summary-toggle");
  const summaryContent = document.getElementById("waqt-card-mobile-summary-content");
  summaryToggle?.addEventListener("click", () => {
    const opening = summaryToggle.getAttribute("aria-expanded") !== "true";
    summaryToggle.setAttribute("aria-expanded", String(opening));
    if (summaryContent) summaryContent.hidden = !opening;
  });

  function refreshOrderSummary() {
    cart = readCart();
    subtotal = cart.reduce((sum, item) => sum + item.quantity * item.product.price, 0);
    quote = shipping.getQuote(subtotal, cart.length > 0);
    document.querySelectorAll(".waqt-card-summary-items").forEach(list => { list.innerHTML = summaryItemsMarkup(); });
    document.querySelectorAll("[data-order-subtotal]").forEach(node => { node.textContent = arPrice(subtotal); });
    document.querySelectorAll("[data-order-shipping]").forEach(node => { node.textContent = shipping.getLabel(quote, arPrice); });
    document.querySelectorAll("[data-order-total]").forEach(node => { node.textContent = quote.total === null ? "—" : arPrice(quote.total); });
    const button = document.getElementById("waqt-card-complete");
    if (button && !draft.completed) button.disabled = !cart.length;
  }
  window.addEventListener("waqt:cart-updated", refreshOrderSummary);
  window.addEventListener("pageshow", refreshOrderSummary);

  let isSubmitting = false;
  document.getElementById("waqt-card-complete")?.addEventListener("click", () => {
    const status = document.getElementById("waqt-card-complete-status");
    const button = document.getElementById("waqt-card-complete");
    if (isSubmitting) return;
    const latestDraft = checkout.getDraft();
    if (latestDraft.completed && latestDraft.stage === "complete") {
      draft = latestDraft;
      window.location.replace("checkout-confirmation.html");
      return;
    }
    isSubmitting = true;
    if (button) button.disabled = true;
    refreshOrderSummary();
    if (!cart.length) {
      if (status) status.textContent = "أضف منتجات إلى السلّة قبل المتابعة.";
      isSubmitting = false;
      if (button) button.disabled = false;
      return;
    }
    if (quote.method === "delivery" && !quote.address) {
      if (status) status.textContent = "أكمل عنوان التوصيل أولًا.";
      isSubmitting = false;
      window.location.href = "checkout.html";
      return;
    }
    if (quote.method === "delivery" && !quote.region) {
      if (status) status.textContent = "اختر منطقة الشحن قبل المتابعة.";
      isSubmitting = false;
      window.location.href = "checkout-delivery.html";
      return;
    }
    if (!selectedPayment) {
      if (status) status.textContent = "اختر طريقة الدفع قبل المتابعة.";
      isSubmitting = false;
      if (button) button.disabled = false;
      return;
    }
    const completedAt = new Date().toISOString();
    const previewReference = `LOCAL-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
    const orderItems = cart.map(item => ({
      id: item.product.id,
      qty: item.quantity,
      name: item.product.name,
      unitPrice: item.product.price,
      image: item.product.image,
    }));
    const completedDraft = checkout.saveDraft({
      started: true,
      stage: "complete",
      completed: true,
      completedAt,
      orderReference: previewReference,
      address: quote.address || null,
      method: quote.method,
      paymentMethod: selectedPayment,
      regionId: quote.region?.id || "",
      shippingRegion: quote.region ? { id: quote.region.id, name: quote.region.name, price: quote.region.price } : null,
      items: orderItems,
      subtotal,
      shippingFee: quote.fee,
      total: quote.total,
      couponCode: draft.couponCode || "",
      sellerNotes: draft.sellerNotes || "",
      customer: draft.customer || {},
    });
    if (!completedDraft) {
      if (status) status.textContent = "تعذر حفظ ملخص الطلب محليًا؛ لم يتم الانتقال أو إرسال أي طلب.";
      isSubmitting = false;
      if (button) button.disabled = false;
      return;
    }
    draft = completedDraft;
    window.location.assign("checkout-confirmation.html");
  });
})();
