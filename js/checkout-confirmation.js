/* Renders the saved local checkout snapshot; no payment or order API is called. */
(() => {
  const root = document.getElementById("waqt-checkout-confirmation");
  if (!root) return;

  const products = window.WAQT?.products || [];
  const checkout = window.WAQT?.checkout;
  if (!checkout) return;
  const asNumber = value => Number.isFinite(Number(value)) ? Number(value) : null;
  const paymentLabels = {
    wallet: "محفظة الهاتف",
    card: "بطاقة الدفع",
    cod: "الدفع عند الاستلام - COD",
  };
  const deliveryLabels = { delivery: "توصيل إلى العنوان", pickup: "الاستلام من المتجر" };
  const draft = checkout.getDraft();

  function showUnavailable() {
    root.setAttribute("aria-busy", "false");
    root.innerHTML = `
      <div class="waqt-confirmation-unavailable" role="status">
        <span class="waqt-confirmation-eyebrow">WAQT · وَقـت</span>
        <h1>لا يوجد ملخص مكتمل</h1>
        <p>لم يُعثر على ملخص طلب مكتمل محفوظ في هذا المتصفح. لم يتم إرسال طلب أو تنفيذ أي دفعة.</p>
        <a class="waqt-confirmation-button" href="checkout.html">العودة إلى بيانات الطلب</a>
      </div>`;
  }

  if (!draft?.completed || draft.stage !== "complete") {
    showUnavailable();
    return;
  }

  const customer = draft.customer && typeof draft.customer === "object" ? draft.customer : {};
  const address = draft.address && typeof draft.address === "object" ? draft.address : null;
  const account = (() => {
    try { return JSON.parse(sessionStorage.getItem("waqt-demo-account") || "null"); }
    catch { return null; }
  })();
  const items = Array.isArray(draft.items) ? draft.items : [];
  const renderedItems = items.map(item => {
    const product = products.find(candidate => candidate.id === item.id);
    const quantity = Math.max(1, Number(item.qty) || 1);
    const unitPrice = asNumber(item.unitPrice) ?? asNumber(product?.price) ?? 0;
    const name = item.name || product?.name || `منتج (${item.id || "غير معروف"})`;
    const image = product?.image || "";
    return `
      <li class="waqt-confirmation-item">
        <span class="waqt-confirmation-item-media">
          ${image ? `<img src="../assets/products/${encodeURIComponent(image)}" alt="" loading="lazy">` : `<span class="waqt-confirmation-item-placeholder" aria-hidden="true">⌚</span>`}
          <span class="waqt-confirmation-item-quantity">${new Intl.NumberFormat("ar-EG").format(quantity)}</span>
        </span>
        <span class="waqt-confirmation-item-copy"><strong>${escapeHtml(name)}</strong><small>الكمية: ${new Intl.NumberFormat("ar-EG").format(quantity)}</small></span>
        <bdi>${arPrice(unitPrice * quantity)}</bdi>
      </li>`;
  }).join("");

  const paymentMethod = String(draft.paymentMethod || "");
  const paymentLabel = paymentLabels[paymentMethod] || "طريقة غير محددة";
  const paymentStatus = paymentMethod === "cod"
    ? "اخترت الدفع عند الاستلام. لم تُحصّل أي أموال، وهذا الملخص محلي فقط ولم يُرسل إلى المتجر كطلب فعلي."
    : paymentMethod === "wallet"
      ? "الدفع غير متحقق. لم يبدأ تحويل من هذه المعاينة ولم تُسجّل عملية دفع ناجحة. يمكنك فتح تعليمات الدفع المحلية، ثم التواصل مع المتجر للتحقق يدويًا."
      : paymentMethod === "card"
        ? "لم يتم إدخال بيانات بطاقة أو تنفيذ دفع؛ لا توجد بوابة بطاقة متصلة بهذه المعاينة. الملخص محفوظ محليًا فقط."
        : "لم يتم تحديد أو التحقق من وسيلة دفع. لم يُرسل طلب فعلي.";
  const nextAction = paymentMethod === "wallet"
    ? `<a class="waqt-confirmation-button" href="waqt-payment.html">عرض تعليمات الدفع المحلية</a>`
    : `<a class="waqt-confirmation-button" href="contact.html">تواصل مع WAQT لإتمام الطلب</a>`;

  const subtotal = asNumber(draft.subtotal);
  const shippingFee = asNumber(draft.shippingFee);
  const total = asNumber(draft.total);
  const couponCode = String(draft.couponCode || "").trim();
  const region = draft.shippingRegion && typeof draft.shippingRegion === "object"
    ? draft.shippingRegion
    : (window.WAQT?.shipping?.rates || []).find(item => item.id === draft.regionId) || null;
  const addressLine = address
    ? [address.country, address.governorate, address.city, address.district, address.details].filter(Boolean).join("، ")
    : "لا يلزم عنوان للاستلام من المتجر.";
  const customerName = address?.name || customer.name || account?.name || "—";
  const customerPhone = address?.phone || customer.phone || account?.phone || "";
  const customerEmail = customer.email || account?.email || "";
  const contactValue = customerEmail || customerName;
  const completedDate = (() => {
    const date = new Date(draft.completedAt);
    return Number.isNaN(date.getTime()) ? "غير متاح" : new Intl.DateTimeFormat("ar-EG", { dateStyle: "medium", timeStyle: "short" }).format(date);
  })();
  const totalLabel = total === null ? "غير متاح" : arPrice(total);
  const fallbackSubtotal = subtotal ?? items.reduce((sum, item) => {
    const product = products.find(candidate => candidate.id === item.id);
    const unitPrice = asNumber(item.unitPrice) ?? asNumber(product?.price) ?? 0;
    return sum + unitPrice * Math.max(1, Number(item.qty) || 1);
  }, 0);
  const editIcon = `<svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16"><path fill="currentColor" d="M12.634 0c-.21 0-.42.08-.58.24l-1.398 1.4 3.278 3.278 1.4-1.4c.32-.32.32-.839 0-1.158L13.214.24c-.16-.16-.37-.24-.58-.24zM9.426 2.869L0 12.295v3.279h3.279l9.426-9.426-3.279-3.28z"></path></svg>`;

  root.innerHTML = `
    <header class="waqt-confirmation-heading">
      <span class="waqt-confirmation-eyebrow">WAQT · وَقـت</span>
      <h1>ملخص طلبك محفوظ محليًا</h1>
      <p>تم حفظ تفاصيل هذه المعاينة على هذا الجهاز فقط. لم يُرسل طلب إلى المتجر ولم يتم تأكيد أي دفعة.</p>
    </header>

    <div class="waqt-confirmation-layout">
      <div class="waqt-confirmation-main">
        <section class="waqt-confirmation-status" aria-labelledby="waqt-confirmation-status-title">
          <span class="waqt-confirmation-status-mark" aria-hidden="true">i</span>
          <div>
            <h2 id="waqt-confirmation-status-title">حالة الدفع والطلب</h2>
            <p>${escapeHtml(paymentStatus)}</p>
          </div>
        </section>

        <section class="waqt-confirmation-panel waqt-confirmation-contact" aria-label="بيانات التواصل والتسليم">
          <div class="waqt-confirmation-info-row">
            <div class="waqt-confirmation-info-copy">
              <h2>تواصل</h2>
              <p${customerEmail ? ` dir="ltr"` : ""}>${escapeHtml(contactValue)}</p>
              ${customerName && customerName !== contactValue ? `<small>${escapeHtml(customerName)}</small>` : ""}
            </div>
            <a class="waqt-confirmation-edit" href="checkout.html" aria-label="تعديل بيانات التواصل">${editIcon}</a>
          </div>
          <div class="waqt-confirmation-info-row">
            <div class="waqt-confirmation-info-copy">
              <h2>شحن إلى</h2>
              <p>${escapeHtml(addressLine)}</p>
              ${customerPhone ? `<bdi dir="ltr">${escapeHtml(customerPhone)}</bdi>` : ""}
            </div>
            <a class="waqt-confirmation-edit" href="checkout.html" aria-label="تعديل عنوان التسليم">${editIcon}</a>
          </div>
          <div class="waqt-confirmation-info-row">
            <div class="waqt-confirmation-info-copy">
              <h2>طريقة الاستلام</h2>
              <p>${escapeHtml(deliveryLabels[draft.method] || "غير محددة")}</p>
            </div>
          </div>
          <div class="waqt-confirmation-info-row">
            <div class="waqt-confirmation-info-copy">
              <h2>معدّل الشحن</h2>
              <p>${escapeHtml(region?.name || (draft.method === "pickup" ? "الاستلام من المتجر" : "منطقة غير محددة"))} — ${shippingFee === null ? "غير متاح" : arPrice(shippingFee)}</p>
            </div>
            <a class="waqt-confirmation-edit" href="checkout-delivery.html" aria-label="تعديل منطقة الشحن">${editIcon}</a>
          </div>
          <div class="waqt-confirmation-info-row">
            <div class="waqt-confirmation-info-copy">
              <h2>طريقة الدفع المختارة</h2>
              <p>${escapeHtml(paymentLabel)}</p>
            </div>
          </div>
          ${draft.sellerNotes ? `<div class="waqt-confirmation-info-row"><div class="waqt-confirmation-info-copy"><h2>ملاحظات للبائع</h2><p>${escapeHtml(draft.sellerNotes)}</p></div></div>` : ""}
        </section>

        <section class="waqt-confirmation-payment-panel" aria-labelledby="waqt-confirmation-payment-title">
          <h2 id="waqt-confirmation-payment-title">تفاصيل الدفع</h2>
          <div class="waqt-confirmation-payment-note" dir="rtl">
            <p class="waqt-confirmation-payment-choice"><strong>💳 تفضّل الدفع أونلاين عبر <img class="waqt-confirmation-vodafone-logo" src="../assets/payment-icons/vodafone-cash.png" alt="Vodafone Cash"> Vodafone Cash أو <img class="waqt-confirmation-instapay-logo" src="../assets/payment-icons/instapay.png" alt="InstaPay"> InstaPay؟</strong></p>
            <a href="waqt-payment.html">اضغط هنا لاختيار طريقة الدفع المناسبة لك</a>
            <p class="waqt-confirmation-payment-or"><strong>أو</strong></p>
            <p class="waqt-confirmation-payment-choice"><strong>📦 تفضّل الدفع عند الاستلام؟</strong><br>اختيارك هنا محفوظ محليًا فقط؛ تواصل مع المتجر لإتمام الطلب الفعلي.</p>
            <span class="waqt-confirmation-payment-arrow" aria-hidden="true">↓</span>
          </div>
          <p class="waqt-confirmation-payment-status" role="status" aria-live="polite">${escapeHtml(paymentStatus)}</p>
          ${nextAction}
          <a class="waqt-confirmation-back-shipping" href="checkout-delivery.html"><span aria-hidden="true">←</span> العودة إلى الشحن</a>
        </section>
      </div>

      <aside class="waqt-confirmation-summary" aria-label="ملخص الطلب">
        <div class="waqt-confirmation-summary-heading">
          <h2>ملخص الطلب</h2>
          <span>${new Intl.NumberFormat("ar-EG").format(items.length)} منتج</span>
        </div>
        <ul class="waqt-confirmation-items">${renderedItems || `<li class="waqt-confirmation-empty">لا توجد تفاصيل منتجات محفوظة في الملخص.</li>`}</ul>
        <dl class="waqt-confirmation-totals">
          <div><dt>مجموع المنتجات</dt><dd>${arPrice(fallbackSubtotal)}</dd></div>
          <div><dt>الكوبون</dt><dd>${couponCode ? `${escapeHtml(couponCode)} — غير متحقق، لم يُطبّق خصم` : "لا يوجد"}</dd></div>
          <div><dt>الخصم</dt><dd>${arPrice(0)}</dd></div>
          <div><dt>الشحن</dt><dd>${shippingFee === null ? "غير متاح" : arPrice(shippingFee)}</dd></div>
          <div class="waqt-confirmation-grand-total"><dt>المجموع</dt><dd>${totalLabel}</dd></div>
        </dl>
        <div class="waqt-confirmation-local-reference">
          <span class="waqt-confirmation-summary-label">مرجع المعاينة المحلية</span>
          <strong class="waqt-confirmation-reference" dir="ltr">${escapeHtml(draft.orderReference || "غير متاح")}</strong>
          <p>هذا المرجع محلي وليس رقم طلب لدى المتجر.</p>
          <div class="waqt-confirmation-summary-line"><span>تاريخ الحفظ</span><strong>${escapeHtml(completedDate)}</strong></div>
          <div class="waqt-confirmation-summary-line"><span>الإجمالي المحفوظ</span><strong>${totalLabel}</strong></div>
        </div>
        <a class="waqt-confirmation-secondary-button" href="shop.html">متابعة التسوق</a>
      </aside>
    </div>
    <p class="waqt-confirmation-footnote">تظل تفاصيل الملخص محفوظة في تخزين المتصفح المحلي لهذا الجهاز. لا تغلق هذه الصفحة باعتبار ذلك إثبات دفع أو قبول طلب.</p>`;
  root.setAttribute("aria-busy", "false");
})();
