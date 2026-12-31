/* Local-only interactions for the WAQT payment-instructions page. */
(() => {
  const paymentRoot = document.getElementById("waqt-payment-page");
  if (!paymentRoot) return;

  const status = document.getElementById("waqt-payment-status");
  const methodButtons = [...paymentRoot.querySelectorAll("[data-waqt-payment-option]")];
  const panels = [...paymentRoot.querySelectorAll("[data-waqt-payment-panel]")];
  const copyLabels = new WeakMap();

  function setStatus(message) {
    if (status) status.textContent = message;
  }

  function persistPaymentChoice(method, paymentStatus) {
    const updates = [];
    if (paymentStatus !== undefined) updates.push(["waqt-demo-payment-status", paymentStatus]);
    updates.push(["waqt-demo-payment-method", method]);

    let previous;
    try {
      previous = updates.map(([key]) => [key, sessionStorage.getItem(key)]);
    } catch {
      return false;
    }

    const attempted = [];
    try {
      for (const [key, value] of updates) {
        attempted.push(key);
        sessionStorage.setItem(key, value);
      }
      return true;
    } catch {
      for (const key of attempted.reverse()) {
        const oldValue = previous.find(([previousKey]) => previousKey === key)?.[1] ?? null;
        try {
          if (oldValue === null) sessionStorage.removeItem(key);
          else sessionStorage.setItem(key, oldValue);
        } catch {}
      }
      return false;
    }
  }

  function togglePaymentPanel(method) {
    const trigger = methodButtons.find(button => button.dataset.waqtPaymentOption === method);
    const target = panels.find(panel => panel.dataset.waqtPaymentPanel === method);
    if (!trigger || !target) return;

    const shouldOpen = trigger.getAttribute("aria-expanded") !== "true";
    methodButtons.forEach(button => button.setAttribute("aria-expanded", "false"));
    panels.forEach(panel => {
      panel.classList.remove("active");
      panel.setAttribute("aria-hidden", "true");
    });

    if (shouldOpen) {
      trigger.setAttribute("aria-expanded", "true");
      target.classList.add("active");
      target.setAttribute("aria-hidden", "false");
      if (method === "cod") {
        setStatus(persistPaymentChoice("COD")
          ? "تم حفظ اختيار الدفع عند الاستلام في جلسة هذا المتصفح للمعاينة المحلية فقط."
          : "تعذر حفظ اختيار الدفع عند الاستلام في جلسة هذا المتصفح؛ لم يتم تأكيد أي طلب.");
      }
    }
  }

  async function copyPaymentValue(value, button) {
    try {
      if (!navigator.clipboard?.writeText) throw new Error("Clipboard API unavailable");
      await navigator.clipboard.writeText(value);
      if (!copyLabels.has(button)) copyLabels.set(button, button.textContent);
      button.textContent = "تم النسخ ✓";
      setStatus("تم نسخ بيانات الدفع إلى الحافظة.");
      window.setTimeout(() => {
        button.textContent = copyLabels.get(button);
      }, 1500);
    } catch {
      setStatus("تعذّر النسخ تلقائيًا. حدّد بيانات الدفع وانسخها يدويًا.");
    }
  }

  methodButtons.forEach(button => {
    button.addEventListener("click", () => togglePaymentPanel(button.dataset.waqtPaymentOption));
  });

  paymentRoot.querySelectorAll("[data-waqt-copy]").forEach(button => {
    button.addEventListener("click", () => copyPaymentValue(button.dataset.waqtCopy, button));
  });

  paymentRoot.querySelectorAll("[data-waqt-online-confirm]").forEach(button => {
    button.addEventListener("click", () => {
      const method = button.dataset.waqtOnlineConfirm;
      if (!persistPaymentChoice(method, "pending-manual-review")) {
        setStatus(`تعذر حفظ اختيار ${method} في جلسة هذا المتصفح؛ لم يتم التحقق من التحويل أو تأكيد الطلب.`);
        return;
      }
      setStatus(`حُفظ اختيار ${method} في جلسة هذا المتصفح فقط. لم يتم التحقق من التحويل أو تأكيد الطلب.`);
    });
  });

  paymentRoot.querySelectorAll("[data-waqt-whatsapp]").forEach(button => {
    button.addEventListener("click", () => {
      const method = button.dataset.waqtWhatsapp;
      const message = [
        "مرحبًا WAQT،",
        "قمت بتحويل قيمة طلبي عبر " + method + ".",
        "أرفق لكم صورة التحويل لإثبات الدفع وتأكيد الطلب.",
        "شكرًا.",
      ].join("\n\n");
      const url = `https://wa.me/201040288372?text=${encodeURIComponent(message)}`;
      window.open(url, "_blank", "noopener,noreferrer");
      setStatus("فُتحت مسودة واتساب. لن تُرسل رسالة أو صورة تلقائيًا.");
    });
  });

  paymentRoot.querySelector("[data-waqt-cod-return]")?.addEventListener("click", event => {
    if (persistPaymentChoice("COD")) return;
    event.preventDefault();
    setStatus("تعذر حفظ اختيار الدفع عند الاستلام؛ لم تتم المتابعة إلى بيانات الطلب.");
  });
})();
