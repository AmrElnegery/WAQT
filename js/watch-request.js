/* On-demand Watch Request runtime; loaded only after explicit mount() is requested. */
(() => {
  const stylesheetId = "waqt-watch-request-styles";
  const stylesheetHref = new URL("../css/watch-request.css", document.currentScript.src).href;
  let stylesheetPromise = null;
  let nextInstance = 0;
  const instances = new WeakMap();
  // Attributes whose values are space-separated ID references; kept in one place so the
  // selector and the rewrite loop below can never drift apart.
  const idReferenceAttributes = ["for", "aria-labelledby", "aria-describedby", "aria-controls", "aria-owns"];
  const idReferenceSelector = idReferenceAttributes.map(attribute => `[${attribute}]`).join(", ");

  function loadStylesheet() {
    if (stylesheetPromise) return stylesheetPromise;
    let link = document.getElementById(stylesheetId);
    if (link?.dataset.loaded === "true") {
      stylesheetPromise = Promise.resolve(link);
      return stylesheetPromise;
    }
    stylesheetPromise = new Promise((resolve, reject) => {
      const created = !link;
      if (!link) {
        link = document.createElement("link");
        link.id = stylesheetId;
        link.rel = "stylesheet";
        link.href = stylesheetHref;
        link.dataset.waqtWatchRequestStyles = "";
      }
      const onLoad = () => {
        link.dataset.loaded = "true";
        resolve(link);
      };
      const onError = () => {
        link.removeEventListener("load", onLoad);
        link.removeEventListener("error", onError);
        link.remove();
        stylesheetPromise = null;
        reject(new Error("تعذر تحميل تنسيقات نموذج طلب الساعة؛ لم يتم عرض النموذج."));
      };
      link.addEventListener("load", onLoad, { once: true });
      link.addEventListener("error", onError, { once: true });
      if (created) document.head.append(link);
    });
    return stylesheetPromise;
  }

  function buildComponent() {
    const markup = window.WAQTIntegrated?.watchRequest;
    if (typeof markup !== "string" || !markup.trim()) throw new Error("Watch Request template is unavailable.");
    const template = document.createElement("template");
    template.innerHTML = markup;
    const root = template.content.firstElementChild;
    if (!root) throw new Error("Watch Request template did not contain a root element.");

    const token = `wr-${++nextInstance}`;
    root.dataset.waqtWatchRequest = "";
    // Instance-scoped IDs keep labels and ARIA references correct across multiple mounts.
    const idMap = new Map();
    root.querySelectorAll("[id]").forEach(element => {
      const oldId = element.id;
      const newId = `${oldId}-${token}`;
      idMap.set(oldId, newId);
      element.dataset.waqtWatchId = oldId;
      element.id = newId;
    });
    root.querySelectorAll(idReferenceSelector).forEach(element => {
      for (const attribute of idReferenceAttributes) {
        const value = element.getAttribute(attribute);
        if (!value) continue;
        element.setAttribute(attribute, value.split(/\s+/).map(id => idMap.get(id) || id).join(" "));
      }
    });
    return root;
  }

  function bindComponent(instance) {
    const { root, listeners } = instance;
    const get = id => root.querySelector(`[data-waqt-watch-id="${id}"]`);
    const form = get("waqt-watch-form");
    const input = get("waqt-watch-image");
    const drop = get("waqt-drop-zone");
    const preview = get("waqt-image-preview");
    const image = get("waqt-preview-img");
    const status = get("waqt-form-status");
    const fileName = get("waqt-file-name"), fileSize = get("waqt-file-size");
    let previewUrl = "";

    const listen = (node, event, handler) => {
      if (!node) return;
      node.addEventListener(event, handler);
      listeners.push(() => node.removeEventListener(event, handler));
    };
    const showStatus = (message, kind = "info", link) => {
      if (!status) return;
      status.replaceChildren(document.createTextNode(message));
      status.dataset.state = kind;
      status.classList.add("visible");
      if (link) status.append(document.createElement("br"), link);
    };
    const clearImage = () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      previewUrl = "";
      if (input) input.value = "";
      if (image) image.removeAttribute("src");
      preview?.classList.remove("visible");
      if (fileName) fileName.textContent = "";
      if (fileSize) fileSize.textContent = "";
    };
    const useImage = file => {
      if (!file) return;
      const allowed = ["image/jpeg", "image/png", "image/webp", "image/gif"];
      if (!allowed.includes(file.type) || file.size > 8 * 1024 * 1024) {
        clearImage();
        showStatus("اختر صورة JPG أو PNG أو WEBP أو GIF لا تتجاوز 8 ميجابايت.", "error");
        return;
      }
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      previewUrl = URL.createObjectURL(file);
      if (image) image.src = previewUrl;
      preview?.classList.add("visible");
      if (fileName) fileName.textContent = file.name;
      if (fileSize) fileSize.textContent = `${(file.size / 1024 / 1024).toFixed(2)} MB`;
      showStatus("معاينة محلية فقط؛ لم يتم رفع الصورة.", "info");
    };

    listen(input, "change", () => useImage(input.files?.[0]));
    listen(get("waqt-remove-image"), "click", () => {
      clearImage();
      showStatus("تمت إزالة الصورة من المعاينة المحلية.", "info");
    });
    listen(drop, "keydown", event => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        input?.click();
      }
    });
    listen(drop, "dragover", event => {
      event.preventDefault();
      drop.classList.add("dragging");
    });
    listen(drop, "dragleave", () => drop.classList.remove("dragging"));
    listen(drop, "drop", event => {
      event.preventDefault();
      drop.classList.remove("dragging");
      const file = event.dataTransfer?.files?.[0];
      if (file) {
        try {
          const transfer = new DataTransfer();
          transfer.items.add(file);
          input.files = transfer.files;
        } catch { /* Preview and validation still work where DataTransfer assignment is restricted. */ }
        useImage(file);
      }
    });
    listen(form, "submit", event => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const data = new FormData(form);
      const body = [
        `الاسم: ${data.get("name")}`,
        `الهاتف: ${data.get("phone")}`,
        `الميزانية: ${data.get("budget") || "غير محددة"}`,
        `النوع: ${data.get("watchType") || "غير محدد"}`,
        `التفاصيل: ${data.get("notes") || "—"}`,
        `الصورة: ${input?.files?.[0]?.name || "لم ترفق"}`,
      ].join("\n");
      const link = document.createElement("a");
      link.href = `mailto:waqt2u@gmail.com?subject=${encodeURIComponent("استفسار عن ساعة")}&body=${encodeURIComponent(body)}`;
      link.textContent = "فتح مسودة بريد (اختياري)";
      link.className = "text-link";
      showStatus("تم تجهيز معاينة محلية فقط. لم يُرسل أي طلب أو صورة إلى خادم؛ يمكنك اختيار فتح مسودة بريد وإرفاق الصورة يدويًا.", "success", link);
    });

    instance.cleanup = () => {
      listeners.splice(0).forEach(remove => remove());
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      previewUrl = "";
    };
  }

  async function mount(container) {
    if (!container || typeof container.append !== "function") throw new TypeError("Pass a DOM container to mount().");
    const existing = instances.get(container);
    if (existing) return existing.promise;

    const instance = { container, root: null, listeners: [], cleanup: null, canceled: false, promise: null };
    instances.set(container, instance);
    instance.promise = (async () => {
      try {
        await loadStylesheet();
        if (instance.canceled) return null;
        const root = buildComponent();
        instance.root = root;
        container.append(root);
        bindComponent(instance);
        return instance;
      } catch (error) {
        instance.cleanup?.();
        instance.root?.remove();
        if (instances.get(container) === instance) instances.delete(container);
        throw error;
      }
    })();
    return instance.promise;
  }

  function unmount(target) {
    const instance = target?.container ? target : instances.get(target);
    if (!instance || instance.canceled) return false;
    instance.canceled = true;
    instance.cleanup?.();
    instance.root?.remove();
    if (instances.get(instance.container) === instance) instances.delete(instance.container);
    return true;
  }

  window.WAQTWatchRequestRuntime = Object.freeze({ mount, unmount });
})();
