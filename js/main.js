/* Shared page renderer and UI behavior. Loaded after catalog.js with defer. */
// ── Page context, product validation, and search ──
const page = document.body.dataset.page || "home";
const slug = document.body.dataset.product || "";
const base = page === "home" ? "" : "../";
const localPage = (f) => (page === "home" ? "pages/" : "") + f + ".html";
const products = window.WAQT?.products || [];
const descriptions = window.WAQT?.descriptions || {};
const productAsset = (p) => base + "assets/products/" + p;
const arPrice = (n) => new Intl.NumberFormat("ar-EG").format(n) + " ج.م.";
const normalizeSearchText = (value) => String(value ?? "")
  .normalize("NFC")
  .toLowerCase()
  .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED]/g, "")
  .replace(/\u0640/g, "")
  // Fold only common spelling variants used in search, without changing display text.
  .replace(/[أإآ]/g, "ا")
  .replace(/ة/g, "ه")
  .replace(/\s+/g, " ")
  .trim();
const isProductImageAsset = value => typeof value === "string"
  && /^[a-z0-9][a-z0-9._-]*\.(?:webp|jpe?g|png)$/i.test(value);
function isRenderableProductCard(product) {
  return Boolean(product && typeof product === "object" && !Array.isArray(product)
    && typeof product.id === "string" && /^[a-z0-9]+(?:-[a-z0-9]+)*$/i.test(product.id)
    && typeof product.name === "string" && product.name.trim()
    && typeof product.price === "number" && Number.isFinite(product.price) && product.price >= 0
    && typeof product.old === "number" && Number.isFinite(product.old) && product.old >= 0
    && isProductImageAsset(product.image));
}
const searchableProducts = [...new Map(products
  .filter(product => product
    && typeof product.id === "string"
    && /^[a-z0-9]+(?:-[a-z0-9]+)*$/i.test(product.id)
    && typeof product.name === "string"
    && product.name.trim()
    && Number.isFinite(Number(product.price))
    && Number(product.price) >= 0
    && typeof product.image === "string"
    && /^[a-z0-9][a-z0-9._-]*\.(?:webp|jpe?g|png)$/i.test(product.image))
  .map(product => [product.id, product]))]
  .map(([id, product]) => ({
    id,
    product,
    // Short queries are restricted to the visible product name to avoid noisy
    // single-letter matches buried in longer descriptions and feature copy.
    name: normalizeSearchText(product.name),
    fields: [product.name, product.desc, ...(Array.isArray(product.features) ? product.features : [])]
      .filter(field => typeof field === "string" && field.trim())
      .map(normalizeSearchText),
  }));
function findProducts(query) {
  const normalizedQuery = normalizeSearchText(query);
  if (!normalizedQuery) return [];
  const isSingleCharacter = Array.from(normalizedQuery).length === 1;
  return searchableProducts
    .filter(entry => isSingleCharacter
      ? entry.name.includes(normalizedQuery)
      : entry.fields.some(field => field.includes(normalizedQuery)))
    .map(entry => entry.product);
}
function productDesktopStickyMarkup(product, slug) {
  return `<div class="product-sticky product-sticky--desktop ${slug}-product-sticky ${slug}-product-sticky--desktop" aria-label="إضافة ${product.name} إلى السلة">
    <div class="product-desktop-sticky-inner">
      <div class="product-desktop-sticky-info">
        <img src="${productAsset(product.image)}" alt="" width="60" height="60" loading="lazy">
        <div><strong>${product.name}</strong><span>${arPrice(product.price)}</span></div>
      </div>
      <button class="btn product-desktop-sticky-add" type="button" data-add="${product.id}" aria-label="أضف ${product.name} إلى السلة">
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><path d="M 11.984375 0.98632812 A 1.0001 1.0001 0 0 0 11 2 L 11 4 L 9 4 A 1.0001 1.0001 0 1 0 9 6 L 11 6 L 11 8 A 1.0001 1.0001 0 1 0 13 8 L 13 6 L 15 6 A 1.0001 1.0001 0 1 0 15 4 L 13 4 L 13 2 A 1.0001 1.0001 0 0 0 11.984375 0.98632812 z M 3.0722656 2.0039062 L 2 2.0136719 A 1.0001 1.0001 0 1 0 2.0175781 4.0136719 L 3.0839844 4.0039062 L 3.0859375 4.0039062 L 6.3476562 11.833984 A 1.0001 1.0001 0 0 0 6.3359375 11.978516 L 5.1816406 13.822266 C 4.3432895 15.161013 5.3626785 17 6.9414062 17 L 18 17 A 1.0001 1.0001 0 1 0 18 15 L 6.9414062 15 C 6.8301342 15 6.8173041 14.978071 6.8769531 14.882812 L 8.0527344 13 L 15.521484 13 C 16.246284 13 16.917475 12.604805 17.269531 11.970703 L 21.382812 4.5664062 A 1.0001 1.0001 0 0 0 20.507812 3.0683594 A 1.0001 1.0001 0 0 0 19.634766 3.5957031 L 15.521484 11 L 8.1660156 11 L 4.9316406 3.2324219 C 4.6203684 2.4861666 3.8821872 1.9999163 3.0742188 2.0039062 L 3.0722656 2.0039062 z M 7 18 A 2 2 0 0 0 5 20 A 2 2 0 0 0 7 22 A 2 2 0 0 0 9 20 A 2 2 0 0 0 7 18 z M 17 18 A 2 2 0 0 0 15 20 A 2 2 0 0 0 17 22 A 2 2 0 0 0 17 18 z"/></svg>
        <span>أضف إلى السلَّة</span>
      </button>
    </div>
  </div>`;
}

function productRatingMarkup() {
  const stars = Array.from(
    { length: 5 },
    () => '<svg viewBox="0 0 20 20" focusable="false"><path d="m10 1.75 2.55 5.17 5.7.83-4.12 4.02.97 5.68L10 14.77l-5.1 2.68.97-5.68L1.75 7.75l5.7-.83L10 1.75Z" /></svg>',
  ).join("");
  return `<p class="rating" aria-label="٠ من ٥ — لا توجد تقييمات"><span class="product-rating-stars" aria-hidden="true">${stars}</span><span>٠/٥ - لا توجد تقييمات</span></p>`;
}
function phoneCountryRecords() {
  const countries = window.WAQT_PHONE_COUNTRIES || [];
  let displayNames;
  try { displayNames = new Intl.DisplayNames(["ar"], { type: "region" }); } catch { displayNames = null; }
  const nameFor = (code) => displayNames?.of(code) || code;
  const favorites = ["EG", "SA", "AE", "KW"];
  const byCode = new Map(countries.map(country => [country.code, country]));
  const rest = countries
    .filter(country => !favorites.includes(country.code))
    .sort((a, b) => nameFor(a.code).localeCompare(nameFor(b.code), "en"));
  return [
    ...favorites.map(code => ({ ...byCode.get(code), name: nameFor(code) })),
    { divider: true },
    { code: "ZZ", name: "دولي", dial: "", flag: "zz" },
    ...rest.map(country => ({ ...country, name: nameFor(country.code) })),
  ];
}
function phoneCountryOptionsMarkup() {
  return phoneCountryRecords().map(country => {
    if (country.divider) return '<option disabled aria-hidden="true">──────────</option>';
    return `<option value="${country.code}" data-dial-code="${country.dial}"${country.code === "EG" ? " selected" : ""}>${escapeHtml(country.name)}</option>`;
  }).join("");
}
function phoneCountryMenuMarkup() {
  return phoneCountryRecords().map(country => {
    if (country.divider) return '<div class="contact-phone-menu-divider" role="separator"></div>';
    const code = country.code;
    const flag = country.flag || code.toLowerCase();
    const dial = country.dial || "";
    return `<button type="button" class="contact-phone-option" role="option" aria-selected="${code === "EG"}" aria-label="${escapeHtml(`${country.name}, ${code}, ${dial || "دولي"}`)}" data-country-code="${code}" data-dial-code="${dial}" data-country-name="${escapeHtml(country.name)}" tabindex="-1"><img class="contact-phone-option-flag" src="${base}assets/flags/${flag}.svg" alt="" width="24" height="16"><span class="contact-phone-option-code">${code}</span><span class="contact-phone-option-name">${escapeHtml(country.name)}</span><span class="contact-phone-option-dial">${dial}</span></button>`;
  }).join("");
}
const escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
const component = (name, values = {}) => Object.entries(values).reduce((html, [key, value]) => html.replaceAll(`__${key}__`, value), window.WAQTIntegrated?.[name] || "");
// ── Shared navigation, account controls, and site chrome ──
const navigationIcons = {
  home: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 28 28" fill="none">
  <path
    clip-rule="evenodd"
    d="M16.3382 1.94393L25.9705 9.82424L26.0201 9.8788C26.1701 10.0437 26.3998 10.3064 26.5943 10.6198C26.7798 10.9189 27 11.3686 27 11.8956V24.9976C27 26.1013 26.1068 27 25 27H18.7601C17.9317 27 17.2601 26.3284 17.2601 25.5V20.7939C17.2601 18.9948 15.8058 17.5405 14.0168 17.5405C12.2279 17.5405 10.7735 18.9948 10.7735 20.7939V25.5C10.7735 26.3284 10.102 27 9.27354 27H3C1.89318 27 1 26.1013 1 24.9976V11.7425C1 11.0901 1.36299 10.564 1.56986 10.3028C1.69049 10.1505 1.80873 10.0264 1.89631 9.94036C1.9407 9.89677 1.97877 9.86147 2.0074 9.83565C2.02175 9.8227 2.03384 9.81204 2.0433 9.80382L2.05551 9.79329L2.06007 9.7894L2.06278 9.7871C2.06278 9.7871 2.06356 9.78646 2.7075 10.5515L2.06356 9.78646L2.07352 9.77807L11.6288 1.94617C12.9452 0.685478 15.0206 0.684487 16.3382 1.94393ZM3.35246 11.3159L3.3468 11.3209C3.33673 11.33 3.31953 11.3459 3.29759 11.3674C3.25251 11.4117 3.19388 11.4736 3.13764 11.5446C3.07966 11.6178 3.038 11.6834 3.01374 11.7344C3.00661 11.7494 3.00238 11.7602 3 11.767V24.9976L3.00006 24.9992L3.0007 25H8.77354V20.7939C8.77354 17.8948 11.1188 15.5405 14.0168 15.5405C16.9149 15.5405 19.2601 17.8948 19.2601 20.7939V25H24.9993L24.9999 24.9992L25 24.9976V11.8956C25 11.8989 25.0008 11.8992 25 11.8956C24.9966 11.8812 24.9788 11.8095 24.8948 11.6742C24.8108 11.5389 24.7005 11.4037 24.588 11.2772L15.004 3.43645L14.9714 3.40439C14.4228 2.86484 13.5451 2.86525 12.997 3.40534L12.9644 3.43744L3.35246 11.3159Z"
    fill="#000000"
    fill-rule="evenodd"
  />
</svg>`,
  shop: `<svg
  width="900px"
  height="900px"
  viewBox="0 0 24 24"
  fill="none"
  xmlns="http://www.w3.org/2000/svg"
>
  <path
    d="M5 12C5 9.19108 5 7.78661 5.67412 6.77772C5.96596 6.34096 6.34096 5.96596 6.77772 5.67412C7.78661 5 9.19108 5 12 5C14.8089 5 16.2134 5 17.2223 5.67412C17.659 5.96596 18.034 6.34096 18.3259 6.77772C19 7.78661 19 9.19108 19 12C19 14.8089 19 16.2134 18.3259 17.2223C18.034 17.659 17.659 18.034 17.2223 18.3259C16.2134 19 14.8089 19 12 19C9.19108 19 7.78661 19 6.77772 18.3259C6.34096 18.034 5.96596 17.659 5.67412 17.2223C5 16.2134 5 14.8089 5 12Z"
    stroke="#000000"
    stroke-width="1.5"
  />
  <path
    d="M12 8.99998V12.0769L14 14"
    stroke="#000000"
    stroke-width="1.5"
    stroke-linecap="round"
    stroke-linejoin="round"
  />
  <path
    d="M16.7777 5.5L16.696 5.13228C16.3623 3.63065 16.1955 2.87983 15.6471 2.43992C15.0987 2 14.3295 2 12.7913 2H11.2086C9.67037 2 8.90124 2 8.35283 2.43992C7.80443 2.87983 7.63758 3.63065 7.30388 5.13228L7.22217 5.5"
    stroke="#000000"
    stroke-width="1.5"
  />
  <path
    d="M16.7777 18.5L16.696 18.8677C16.3623 20.3693 16.1955 21.1202 15.6471 21.5601C15.0987 22 14.3295 22 12.7913 22H11.2086C9.67037 22 8.90124 22 8.35283 21.5601C7.80443 21.1202 7.63758 20.3693 7.30388 18.8677L7.22217 18.5"
    stroke="#000000"
    stroke-width="1.5"
  />
</svg>`,
  "track-order": `<svg
  width="20"
  height="20"
  viewBox="0 0 24 24"
  fill="none"
  xmlns="http://www.w3.org/2000/svg"
>
  <path
    d="M7.5 18C8.32843 18 9 18.6716 9 19.5C9 20.3284 8.32843 21 7.5 21C6.67157 21 6 20.3284 6 19.5C6 18.6716 6.67157 18 7.5 18Z"
    stroke="#000000"
    stroke-width="1.5"
  />
  <path
    d="M16.5 18.0001C17.3284 18.0001 18 18.6716 18 19.5001C18 20.3285 17.3284 21.0001 16.5 21.0001C15.6716 21.0001 15 20.3285 15 19.5001C15 18.6716 15.6716 18.0001 16.5 18.0001Z"
    stroke="#000000"
    stroke-width="1.5"
  />
  <path
    d="M11 10.8L12.1429 12L15 9"
    stroke="#000000"
    stroke-width="1.5"
    stroke-linecap="round"
    stroke-linejoin="round"
  />
  <path
    d="M2 3L2.26121 3.09184C3.5628 3.54945 4.2136 3.77826 4.58584 4.32298C4.95808 4.86771 4.95808 5.59126 4.95808 7.03836V9.76C4.95808 12.7016 5.02132 13.6723 5.88772 14.5862C6.75412 15.5 8.14857 15.5 10.9375 15.5H12M16.2404 15.5C17.8014 15.5 18.5819 15.5 19.1336 15.0504C19.6853 14.6008 19.8429 13.8364 20.158 12.3075L20.6578 9.88275C21.0049 8.14369 21.1784 7.27417 20.7345 6.69708C20.2906 6.12 18.7738 6.12 17.0888 6.12H11.0235M4.95808 6.12H7"
    stroke="#000000"
    stroke-width="1.5"
    stroke-linecap="round"
  />
</svg>`,
  contact: `<svg
  width="19"
  height="19"
  viewBox="0 0 24 24"
  xmlns="http://www.w3.org/2000/svg"
  fill="none"
  transform="rotate(270)"
>
  <path
    d="M3.75,17.41L6.14,19.8A2,2,0,0,0,9,19.8l1.36-1.36a2,2,0,0,0,0-2.83l-.89-.9a16.48,16.48,0,0,1,5.64-5.65l.89.9a2,2,0,0,0,2.83,0l1.34-1.33a2,2,0,0,0,0-2.83L17.78,3.39a1,1,0,0,0-1.26-.13A46,46,0,0,0,3.63,16.15A1,1,0,0,0,3.75,17.41Z"
    fill="none"
    stroke="#000000"
    stroke-linecap="round"
    stroke-linejoin="round"
    stroke-width="1.5"
  />
</svg>`
};

const headerAccountIcons = {
  accountTrigger: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 3C9.80271 3 8 4.80271 8 7C8 9.19729 9.80271 11 12 11C14.1973 11 16 9.19729 16 7C16 4.80271 14.1973 3 12 3ZM12 5C13.1164 5 14 5.88359 14 7C14 8.11641 13.1164 9 12 9C10.8836 9 10 8.11641 10 7C10 5.88359 10.8836 5 12 5ZM12 14C10.255 14 8.18716 14.4098 6.44922 15.0957C5.58025 15.4387 4.7947 15.846 4.16602 16.3691C3.53734 16.8922 3 17.5994 3 18.5V21H21V20V18.5C21 17.5994 20.4627 16.8922 19.834 16.3691C19.2053 15.846 18.4198 15.4387 17.5508 15.0957C15.8128 14.4098 13.745 14 12 14ZM12 16C13.414 16 15.3461 16.374 16.8184 16.9551C17.5545 17.2456 18.177 17.592 18.5547 17.9062C18.9324 18.2205 19 18.4346 19 18.5V19H5V18.5C5 18.4346 5.06759 18.2205 5.44531 17.9062C5.82304 17.592 6.44549 17.2456 7.18164 16.9551C8.65395 16.374 10.586 16 12 16Z" fill="#252A31"></path></svg>`,
  account: `<svg width="18" height="19" viewBox="0 0 18 19" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M8.74729 0C7.65806 2e-07 6.56816 0.41352 5.74143 1.24023C4.08798 2.89368 4.08798 5.59851 5.74143 7.25195C7.3949 8.90536 10.0997 8.90535 11.7531 7.25195C13.3342 5.67083 13.358 3.15146 11.9153 1.48633V1.48438C11.8778 1.39313 11.8227 1.31016 11.7531 1.24023C10.9264 0.413524 9.83652 -3e-07 8.74729 0ZM8.74729 1.49219C9.4495 1.49219 10.1524 1.76065 10.6926 2.30078C11.7728 3.38101 11.7728 5.11118 10.6926 6.19141C9.6123 7.27165 7.88225 7.27164 6.80198 6.19141C5.72175 5.11118 5.72175 3.38101 6.80198 2.30078C7.34211 1.76066 8.04508 1.49219 8.74729 1.49219Z" fill="#667085"/>
    <path fill-rule="evenodd" clip-rule="evenodd" d="M8.74732 10.0039C6.6019 10.0039 4.49212 10.5124 2.85278 11.4668C1.21344 12.4212 -0.00268555 13.9066 -0.00268555 15.7461V16.7461C-0.00268555 17.7039 0.789518 18.4961 1.74731 18.4961H15.7473C16.7051 18.4961 17.4973 17.7039 17.4973 16.7461V15.7461C17.4973 13.9066 16.2812 12.4212 14.6418 11.4668C13.0025 10.5124 10.8927 10.0039 8.74732 10.0039ZM8.74732 11.5039C10.6499 11.5039 12.5393 11.9785 13.8879 12.7637C15.2366 13.5488 15.9973 14.5596 15.9973 15.7461V16.7461C15.9973 16.8923 15.8935 16.9961 15.7473 16.9961H1.74731C1.60111 16.9961 1.49731 16.8923 1.49731 16.7461V15.7461C1.49731 14.5596 2.25803 13.5488 3.60669 12.7637C4.95535 11.9785 6.84474 11.5039 8.74732 11.5039Z" fill="#667085"/>
  </svg>`,
  orders: `<svg width="22" height="20" viewBox="0 0 22 20" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path fill-rule="evenodd" clip-rule="evenodd" d="M7.21012 4.91126e-05C6.77185 0.00264911 6.33266 0.109053 5.93473 0.320362L1.43278 2.72271C0.859903 3.02823 0.50068 3.62818 0.505044 4.27739C0.509474 4.92857 0.875361 5.52457 1.45231 5.82231L13.5129 12.0489C14.3152 12.4626 15.2711 12.4561 16.0675 12.0313L20.5695 9.63091C21.1424 9.32541 21.5016 8.72351 21.4972 8.07427C21.4927 7.42513 21.125 6.82904 20.548 6.5313L8.48747 0.304737C8.08706 0.0981556 7.64839 -0.00255199 7.21012 4.91126e-05ZM7.79801 1.63872L19.8605 7.86333C19.9445 7.90669 19.9966 7.98939 19.9972 8.08403C19.9979 8.17858 19.9479 8.26219 19.8644 8.30669L15.3625 10.709C14.9992 10.9028 14.5662 10.9055 14.2004 10.7168L2.14176 4.48833C2.05775 4.44498 2.00569 4.36218 2.00504 4.26763C2.00441 4.17306 2.05443 4.08946 2.13786 4.04497L6.63786 1.64458C7.00078 1.45186 7.43285 1.45032 7.79801 1.63872Z" fill="#667085"/>
    <path fill-rule="evenodd" clip-rule="evenodd" d="M14.7922 4.9071e-05C14.3539 -0.00255093 13.9152 0.0981581 13.5148 0.304737L1.45231 6.5313C0.875361 6.82904 0.509478 7.42504 0.505044 8.07427C0.500684 8.72348 0.859877 9.32538 1.43278 9.63091L5.93473 12.0313C6.73119 12.4561 7.68703 12.4626 8.48942 12.0489L20.548 5.82231C21.125 5.52457 21.4927 4.92848 21.4972 4.27935V4.2774C21.5016 3.62815 21.1424 3.02821 20.5695 2.72271L16.0675 0.320362C15.6696 0.109055 15.2304 0.00265007 14.7922 4.9071e-05ZM14.2023 1.63872C14.5675 1.45032 14.9995 1.45185 15.3625 1.64458L19.8644 4.04497C19.9479 4.08949 19.9979 4.17309 19.9972 4.26763C19.9966 4.36227 19.9445 4.44497 19.8605 4.48833L7.80192 10.7168C7.43605 10.9055 7.00307 10.9028 6.63981 10.709L2.13786 8.30669C2.05446 8.26221 2.00441 8.17861 2.00504 8.08403C2.00569 7.98947 2.05775 7.90669 2.14176 7.86333L14.2023 1.63872Z" fill="#667085"/>
    <path d="M3.9035 9.3418C3.70459 9.3418 3.51383 9.42081 3.37317 9.56147C3.23252 9.70212 3.1535 9.89288 3.1535 10.0918V14.0312C3.1535 15.0458 3.71507 15.9796 4.61053 16.457L9.7121 19.1816C10.5203 19.6127 11.4918 19.6127 12.3 19.1816H12.302L17.4036 16.457C18.2991 15.9796 18.8586 15.0458 18.8586 14.0312V10.0918C18.8586 9.89288 18.7796 9.70212 18.639 9.56147C18.4983 9.42081 18.3075 9.3418 18.1086 9.3418C17.9097 9.3418 17.719 9.42081 17.5783 9.56147C17.4376 9.70212 17.3586 9.89288 17.3586 10.0918V14.0312C17.3586 14.4947 17.1054 14.9168 16.6965 15.1348L11.595 17.8594C11.227 18.0556 10.7874 18.055 10.4192 17.8594H10.4172L5.31561 15.1348C4.90676 14.9168 4.6535 14.4947 4.6535 14.0312V10.0918C4.6535 9.89288 4.57449 9.70212 4.43383 9.56147C4.29318 9.42081 4.10242 9.3418 3.9035 9.3418Z" fill="#667085"/>
    <path d="M11.0012 9.15625C10.8022 9.15625 10.6115 9.23527 10.4708 9.37592C10.3302 9.51657 10.2512 9.70734 10.2512 9.90625V18.7559C10.2512 18.9548 10.3302 19.1455 10.4708 19.2862C10.6115 19.4268 10.8022 19.5059 11.0012 19.5059C11.2001 19.5059 11.3908 19.4268 11.5315 19.2862C11.6721 19.1455 11.7512 18.9548 11.7512 18.7559V9.90625C11.7512 9.70734 11.6721 9.51657 11.5315 9.37592C11.3908 9.23527 11.2001 9.15625 11.0012 9.15625Z" fill="#667085"/>
  </svg>`,
  reviews: `<svg width="22" height="21" viewBox="0 0 22 21" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path fill-rule="evenodd" clip-rule="evenodd" d="M14.2473 2.75C13.6303 2.75 13.0633 3.10298 12.7903 3.65625L12.345 4.55859C12.3264 4.59615 12.2927 4.62092 12.2512 4.62695L11.2551 4.77148C10.6448 4.86025 10.1333 5.29027 9.94263 5.87695C9.75204 6.46346 9.91136 7.11226 10.3528 7.54297L11.0755 8.24609C11.1054 8.27525 11.1177 8.31608 11.1106 8.35742L10.9407 9.34766C10.8364 9.95564 11.088 10.5749 11.5872 10.9375C12.0863 11.3002 12.7522 11.3474 13.2981 11.0605L14.1888 10.5938C14.226 10.5742 14.2689 10.5743 14.306 10.5938L15.1966 11.0605C15.7425 11.3474 16.4085 11.3002 16.9075 10.9375C17.4067 10.5749 17.6581 9.95554 17.554 9.34766L17.3841 8.35742C17.377 8.31621 17.3894 8.27525 17.4192 8.24609L18.1399 7.54297C18.5815 7.11227 18.7428 6.46353 18.552 5.87695C18.3614 5.29027 17.8498 4.86025 17.2395 4.77148L16.2434 4.62695C16.2018 4.6209 16.1684 4.59648 16.1497 4.55859L15.7043 3.65625C15.4314 3.10281 14.8643 2.75 14.2473 2.75ZM14.2473 4.25C14.2965 4.25 14.337 4.27634 14.3586 4.32031L14.804 5.22266C15.0402 5.70136 15.5 6.03451 16.0286 6.11133L17.0247 6.25586C17.0733 6.26294 17.1091 6.29516 17.1243 6.3418C17.1395 6.38854 17.1283 6.4344 17.093 6.46875L16.3723 7.17188C15.9905 7.54424 15.816 8.0838 15.9055 8.60938L16.0754 9.60156C16.0837 9.65008 16.0662 9.69585 16.0266 9.72461C15.9848 9.75352 15.9374 9.75733 15.8937 9.73441L15.0031 9.26566C14.5306 9.01734 13.9639 9.01744 13.4914 9.26566L12.6008 9.73441C12.5572 9.75733 12.5077 9.7535 12.468 9.72461C12.4284 9.69585 12.4108 9.64998 12.4191 9.60156L12.5891 8.60938C12.6792 8.08332 12.5046 7.5447 12.1223 7.17188L11.4016 6.46875C11.3664 6.43442 11.3551 6.38861 11.3704 6.3418C11.3855 6.29516 11.4213 6.26294 11.47 6.25586L12.4661 6.11133C12.9946 6.0345 13.4544 5.7017 13.6907 5.22266L14.136 4.32031C14.1578 4.27616 14.1981 4.25 14.2473 4.25Z" fill="#667085"/>
    <path fill-rule="evenodd" clip-rule="evenodd" d="M10.2473 0C8.18513 0 6.49731 1.68782 6.49731 3.75V10.75C6.49731 12.8122 8.18515 14.5 10.2473 14.5H14.8489L16.9583 16.2188C17.331 16.5222 17.8501 16.5835 18.2844 16.377C18.7179 16.1703 18.9973 15.7303 18.9973 15.25V14.3477C20.6908 13.9878 21.9973 12.5465 21.9973 10.75V3.75C21.9973 1.68783 20.3095 0 18.2473 0H10.2473ZM10.2473 1.5H18.2473C19.4989 1.5 20.4973 2.49847 20.4973 3.75V10.75C20.4973 12.0016 19.4989 13 18.2473 13C18.0484 13 17.8577 13.079 17.717 13.2197C17.5764 13.3603 17.4973 13.5511 17.4973 13.75V14.7227L15.5891 13.168C15.455 13.059 15.2873 12.9996 15.1145 13H10.2473C8.99578 13 7.99731 12.0016 7.99731 10.75V3.75C7.99731 2.49848 8.9958 1.5 10.2473 1.5Z" fill="#667085"/>
    <path d="M4.24731 7C2.18515 7 0.497314 8.68778 0.497314 10.75V14.75C0.497314 16.5465 1.80385 17.9878 3.49731 18.3477V19.25C3.49731 19.7302 3.77671 20.1703 4.21021 20.377C4.64451 20.5835 5.16367 20.5221 5.53638 20.2188L7.64771 18.5H10.2473C12.3095 18.5 13.9973 16.8122 13.9973 14.75V13.75C13.9973 13.5511 13.9183 13.3603 13.7776 13.2197C13.637 13.079 13.4462 13 13.2473 13C13.0484 13 12.8576 13.079 12.717 13.2197C12.5763 13.3603 12.4973 13.5511 12.4973 13.75V14.75C12.4973 16.0016 11.4989 17 10.2473 17H7.38013C7.2073 16.9996 7.03964 17.059 6.90552 17.168L4.99731 18.7227V17.75C4.99729 17.5511 4.91827 17.3603 4.77762 17.2197C4.63697 17.079 4.44622 17 4.24731 17C2.99578 17 1.99731 16.0016 1.99731 14.75V10.75C1.99731 9.49842 2.99578 8.5 4.24731 8.5H7.24731C7.44623 8.5 7.63699 8.42098 7.77764 8.28033C7.9183 8.13968 7.99731 7.94891 7.99731 7.75C7.99731 7.55109 7.9183 7.36032 7.77764 7.21967C7.63699 7.07902 7.44623 7 7.24731 7H4.24731Z" fill="#667085"/>
  </svg>`,
  addresses: `<svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M9.75251 3.63086C9.43127 3.63092 9.1105 3.7514 8.86969 3.99219C8.38738 4.4747 8.3874 5.27725 8.86969 5.75977C9.35222 6.24224 10.1548 6.24246 10.6373 5.75977C10.9743 5.42279 10.9898 4.95671 10.856 4.52539C10.857 4.32657 10.779 4.13549 10.6392 3.99414L10.6372 3.99219L10.6352 3.99024C10.4907 3.84634 10.2911 3.83103 10.106 3.77344H10.104C9.98127 3.73542 9.88036 3.63084 9.75251 3.63086Z" fill="#667085"/>
    <path d="M9.7525 0C7.30219 -1e-07 4.71363 1.88722 4.69782 4.97266C4.69585 4.9746 4.6939 4.97655 4.69196 4.97852V5C4.6939 5.00196 4.69585 5.00392 4.69782 5.00586C4.70624 6.38841 5.31797 7.69976 6.38141 8.58594L7.79352 9.76367C8.2497 10.1445 8.59175 10.6455 8.77985 11.209L9.04157 11.9922C9.09164 12.1411 9.1872 12.2705 9.31475 12.3622C9.44231 12.4538 9.59542 12.5031 9.7525 12.5031C9.90958 12.5031 10.0627 12.4538 10.1903 12.3622C10.3178 12.2705 10.4134 12.1411 10.4634 11.9922L10.7252 11.2109V11.2089C10.9133 10.6447 11.2549 10.1447 11.7115 9.76363L13.1255 8.58589C14.1823 7.70423 14.7909 6.40084 14.8052 5.02534C14.8087 5.01694 14.8119 5.00848 14.815 4.99995C14.815 4.99564 14.8131 4.99254 14.813 4.98823C14.813 4.98483 14.815 4.98186 14.815 4.97846C14.8136 4.87391 14.7903 4.7708 14.7466 4.67578C14.5566 1.7829 12.1155 0 9.7525 0ZM9.7525 1.5C11.4585 1.5 13.3059 2.72071 13.313 4.98828C13.31 5.93393 12.8913 6.8273 12.1646 7.43359L10.7505 8.61328C10.2884 8.99901 10.0356 9.55039 9.7525 10.0762C9.46951 9.55041 9.21695 8.99738 8.75446 8.61133L7.34039 7.43359C6.61303 6.82747 6.19691 5.93438 6.19391 4.98828C6.20018 2.72194 8.04634 1.5 9.7525 1.5Z" fill="#667085"/>
    <path d="M3.75054 9.00391C2.44404 9.00391 1.30957 9.93336 1.05328 11.2148L0.0532786 16.2168C-0.284845 17.9033 1.03044 19.5078 2.75054 19.5078H16.7544C18.4745 19.5078 19.7898 17.9033 19.4517 16.2168L18.4517 11.2148C18.1954 9.9334 17.061 9.00391 15.7545 9.00391C15.5555 9.00391 15.3648 9.08292 15.2241 9.22358C15.0835 9.36423 15.0045 9.55499 15.0045 9.75391C15.0045 9.95282 15.0835 10.1436 15.2241 10.2842C15.3648 10.4249 15.5555 10.5039 15.7545 10.5039C16.3547 10.5039 16.8631 10.9204 16.981 11.5098L17.981 16.5117C18.1391 17.3002 17.5594 18.0078 16.7544 18.0078H2.75054C1.94559 18.0078 1.36591 17.3002 1.52398 16.5117L2.52398 11.5098C2.64185 10.9204 3.15025 10.5039 3.75054 10.5039C3.94946 10.5039 4.14022 10.4249 4.28087 10.2842C4.42153 10.1436 4.50054 9.95282 4.50054 9.75391C4.50054 9.55499 4.42153 9.36423 4.28087 9.22358C4.14022 9.08292 3.94946 9.00391 3.75054 9.00391Z" fill="#667085"/>
  </svg>`,
  logout: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M3 10.0002H13.4167" stroke="#667085" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M7.16602 6.66679V5.27831C7.166 4.46357 7.75502 3.76823 8.55868 3.63429L15.2253 2.52318C15.7086 2.44263 16.2028 2.5788 16.5767 2.89548C16.9505 3.21215 17.166 3.67727 17.166 4.16719V15.833C17.166 16.3229 16.9505 16.7881 16.5766 17.1047C16.2028 17.4214 15.7086 17.5576 15.2253 17.477L8.55868 16.3659C7.75504 16.232 7.16602 15.5367 7.16602 14.7219V13.3335" stroke="#667085" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M10.916 7.5L13.416 10L10.916 12.5" stroke="#667085" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`,
  accountLogout: `<svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <g filter="url(#account-logout-shadow)">
      <rect x="2" y="1" width="36" height="36" rx="18" fill="white"/>
      <rect x="2.5" y="1.5" width="35" height="35" rx="17.5" stroke="#D0D5DD"/>
      <path d="M12.5 18.9997H22.9167" stroke="#475467" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M16.6665 15.6663V14.2778C16.6665 13.4631 17.2555 12.7677 18.0592 12.6338L24.7258 11.5227C25.2091 11.4421 25.7033 11.5783 26.0771 11.895C26.451 12.2117 26.6665 12.6768 26.6665 13.1667V24.8325C26.6665 25.3225 26.4509 25.7876 26.0771 26.1042C25.7033 26.4209 25.2091 26.5571 24.7258 26.4765L18.0592 25.3654C17.2555 25.2315 16.6665 24.5362 16.6665 23.7214V22.333" stroke="#475467" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M20.4165 16.5L22.9165 19L20.4165 21.5" stroke="#475467" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    </g>
    <defs>
      <filter id="account-logout-shadow" x="0" y="0" width="40" height="40" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
        <feFlood flood-opacity="0" result="BackgroundImageFix"/>
        <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha"/>
        <feOffset dy="1"/>
        <feGaussianBlur stdDeviation="1"/>
        <feColorMatrix type="matrix" values="0 0 0 0 0.0627451 0 0 0 0 0.0941176 0 0 0 0 0.156863 0 0 0 0.05 0"/>
        <feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow"/>
        <feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow" result="shape"/>
      </filter>
    </defs>
  </svg>`,
  cart: `<svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path fill-rule="evenodd" clip-rule="evenodd" d="M6.1737 11.8713L4.89453 5.83301H15.4162C15.9587 5.83301 16.3562 6.34217 16.2245 6.86884L15.1012 11.3622C14.9304 12.0447 14.3504 12.5463 13.6504 12.6163L7.97036 13.1847C7.1237 13.2688 6.34953 12.703 6.1737 11.8713Z" stroke="#667085" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M4.89533 5.83301L4.35366 3.33301H2.91699" stroke="#667085" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M14.2578 16.056C14.0894 16.056 13.9528 16.1927 13.9544 16.361C13.9544 16.5293 14.0911 16.666 14.2594 16.666C14.4278 16.666 14.5644 16.5293 14.5644 16.361C14.5636 16.1927 14.4269 16.056 14.2578 16.056" stroke="#667085" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M7.24746 16.0556C7.07912 16.0556 6.94246 16.1923 6.94412 16.3606C6.94246 16.5298 7.07996 16.6664 7.24829 16.6664C7.41662 16.6664 7.55329 16.5298 7.55329 16.3614C7.55329 16.1923 7.41662 16.0556 7.24746 16.0556" stroke="#667085" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`
};

function getLocalHeaderAccount() {
  try {
    const account = JSON.parse(sessionStorage.getItem("waqt-demo-account") || "null");
    return account && typeof account === "object" ? account : null;
  } catch {
    return null;
  }
}

function renderAccountMenu() {
  const account = getLocalHeaderAccount();
  return `
    <nav class="account-menu-links" aria-label="روابط الحساب">
      <a href="${localPage("account")}">${headerAccountIcons.account}<span>حسابي</span></a>
      <a href="${localPage("orders")}">${headerAccountIcons.orders}<span>طلباتي</span></a>
      <a href="${localPage("reviews")}">${headerAccountIcons.reviews}<span>تقييماتي</span></a>
      <a href="${localPage("addresses")}">${headerAccountIcons.addresses}<span>عناويني</span></a>
    </nav>
    ${account
      ? `<button class="account-menu-logout" type="button" data-header-logout>${headerAccountIcons.logout}<span>تسجيل الخروج</span></button>`
      : `<div class="account-menu-guest"><a href="${localPage("login")}">تسجيل الدخول</a><a href="${localPage("register")}">إنشاء حساب تجريبي</a></div>`}
  `;
}

const headerSocialIcons = {
  instagram: `<svg aria-hidden="true" fill="none" height="20" viewbox="0 0 20 20" width="20" xmlns="http://www.w3.org/2000/svg"><path d="M10.0199 1.25H9.98007C5.15859 1.25 1.25 5.15859 1.25 9.98007V10.0199C1.25 14.8414 5.15859 18.75 9.98007 18.75H10.0199C14.8414 18.75 18.75 14.8414 18.75 10.0199V9.98007C18.75 5.15859 14.8414 1.25 10.0199 1.25Z" fill="#1D2939"></path><path d="M12.7071 4.81055H7.29211C5.79612 4.81055 4.5791 6.02757 4.5791 7.52356V12.4775C4.5791 13.9735 5.79612 15.1905 7.29211 15.1905H12.7071C14.2031 15.1905 15.4201 13.9735 15.4201 12.4775V7.52356C15.4201 6.02757 14.2031 4.81055 12.7071 4.81055ZM5.53617 7.52356C5.53617 6.55546 6.32401 5.76761 7.29211 5.76761H12.7071C13.6752 5.76761 14.463 6.55546 14.463 7.52356V12.4775C14.463 13.4456 13.6752 14.2334 12.7071 14.2334H7.29211C6.32401 14.2334 5.53617 13.4456 5.53617 12.4775V7.52356Z" fill="white"></path><path d="M9.99915 12.5237C11.3903 12.5237 12.5227 11.3919 12.5227 10.0001C12.5227 8.60836 11.3909 7.47656 9.99915 7.47656C8.60739 7.47656 7.47559 8.60836 7.47559 10.0001C7.47559 11.3919 8.60739 12.5237 9.99915 12.5237ZM9.99915 8.43424C10.863 8.43424 11.5656 9.13686 11.5656 10.0007C11.5656 10.8646 10.863 11.5672 9.99915 11.5672C9.13528 11.5672 8.43265 10.8646 8.43265 10.0007C8.43265 9.13686 9.13528 8.43424 9.99915 8.43424Z" fill="white"></path><path d="M12.7569 7.8843C13.1314 7.8843 13.4366 7.57958 13.4366 7.20435C13.4366 6.82913 13.132 6.52441 12.7569 6.52441C12.3818 6.52441 12.0771 6.82913 12.0771 7.20435C12.0771 7.57958 12.3818 7.8843 12.7569 7.8843Z" fill="white"></path></svg>`,
  whatsapp: `<svg aria-hidden="true" fill="none" height="20" viewbox="0 0 20 20" width="20" xmlns="http://www.w3.org/2000/svg"><path d="M10.0199 1.25H9.98007C5.15859 1.25 1.25 5.15859 1.25 9.98007V10.0199C1.25 14.8414 5.15859 18.75 9.98007 18.75H10.0199C14.8414 18.75 18.75 14.8414 18.75 10.0199V9.98007C18.75 5.15859 14.8414 1.25 10.0199 1.25Z" fill="#1D2939"></path><path d="M11.705 12.5597C9.46535 12.5597 7.64319 10.7369 7.64258 8.49719C7.64319 7.92945 8.10548 7.46777 8.67199 7.46777C8.73024 7.46777 8.78786 7.47268 8.84304 7.48249C8.96444 7.50272 9.07971 7.5438 9.18578 7.60572C9.20111 7.61492 9.21153 7.62964 9.21398 7.6468L9.45064 9.1385C9.4537 9.15567 9.44819 9.17345 9.43654 9.18632C9.30595 9.33102 9.13918 9.43524 8.95341 9.48736L8.8639 9.5125L8.89761 9.59894C9.20294 10.3764 9.82464 10.9974 10.6027 11.304L10.6891 11.3383L10.7143 11.2488C10.7664 11.0631 10.8706 10.8963 11.0153 10.7657C11.0257 10.7559 11.0398 10.751 11.0539 10.751C11.057 10.751 11.0601 10.751 11.0637 10.7516L12.5554 10.9883C12.5732 10.9913 12.5879 11.0011 12.5971 11.0165C12.6584 11.1225 12.6995 11.2384 12.7204 11.3598C12.7302 11.4138 12.7345 11.4708 12.7345 11.5302C12.7345 12.0974 12.2728 12.559 11.705 12.5597Z" fill="white"></path><path d="M15.6769 9.50868C15.5561 8.14389 14.9308 6.87782 13.9161 5.94405C12.8953 5.00477 11.5709 4.4873 10.1859 4.4873C7.14611 4.4873 4.67283 6.96059 4.67283 10.0004C4.67283 11.0206 4.95424 12.0145 5.48704 12.8802L4.29883 15.5104L8.10318 15.1051C8.76472 15.3761 9.46489 15.5135 10.1853 15.5135C10.3747 15.5135 10.5691 15.5037 10.7641 15.4834C10.9357 15.465 11.1093 15.4381 11.2797 15.4037C13.8253 14.8893 15.6837 12.63 15.6984 10.0298V10.0004C15.6984 9.83485 15.691 9.66931 15.6763 9.50929L15.6769 9.50868ZM8.24971 13.9507L6.14491 14.1751L6.77335 12.7827L6.64766 12.6141C6.63846 12.6018 6.62926 12.5896 6.61884 12.5755C6.07317 11.8219 5.78501 10.9317 5.78501 10.001C5.78501 7.57431 7.75922 5.6001 10.1859 5.6001C12.4593 5.6001 14.3863 7.37383 14.5721 9.63804C14.5819 9.75944 14.5874 9.88145 14.5874 10.0016C14.5874 10.036 14.5868 10.0697 14.5862 10.1058C14.5396 12.1359 13.1215 13.8599 11.1375 14.2989C10.986 14.3326 10.8309 14.3584 10.6764 14.3749C10.5158 14.3933 10.3508 14.4025 10.1871 14.4025C9.60407 14.4025 9.03756 14.2897 8.50231 14.0665C8.44284 14.0426 8.38459 14.0169 8.33003 13.9905L8.25033 13.9519L8.24971 13.9507Z" fill="white"></path></svg>`,
  facebook: `<svg aria-hidden="true" fill="none" height="20" viewbox="0 0 20 20" width="20" xmlns="http://www.w3.org/2000/svg"><path d="M18.7488 10.0003C18.7488 14.4196 15.473 18.0731 11.2176 18.666C10.8197 18.7212 10.4126 18.75 9.99939 18.75C9.5224 18.75 9.054 18.712 8.59787 18.6384C4.43193 17.9677 1.25 14.3552 1.25 10.0003C1.25 5.16777 5.16764 1.25 10 1.25C14.8324 1.25 18.75 5.16777 18.75 10.0003H18.7488Z" fill="#1D2939"></path><path d="M11.2182 8.27604V10.1822H13.5761L13.2027 12.7499H11.2182V18.6658C10.8203 18.721 10.4132 18.7498 9.99997 18.7498C9.52299 18.7498 9.05459 18.7118 8.59845 18.6382V12.7499H6.42383V10.1822H8.59845V7.84993C8.59845 6.40299 9.77129 5.22949 11.2188 5.22949V5.23072C11.2231 5.23072 11.2268 5.22949 11.2311 5.22949H13.5767V7.45018H12.044C11.5885 7.45018 11.2188 7.81989 11.2188 8.27543L11.2182 8.27604Z" fill="white"></path></svg>`,
  tiktok: `<svg aria-hidden="true" fill="none" height="20" viewbox="0 0 20 20" width="20" xmlns="http://www.w3.org/2000/svg"><path d="M10.0199 1.25H9.98007C5.15859 1.25 1.25 5.15859 1.25 9.98007V10.0199C1.25 14.8414 5.15859 18.75 9.98007 18.75H10.0199C14.8414 18.75 18.75 14.8414 18.75 10.0199V9.98007C18.75 5.15859 14.8414 1.25 10.0199 1.25Z" fill="#1D2939"></path><path d="M14.2306 7.581V9.23333C13.9418 9.20513 13.5666 9.13953 13.1515 8.98748C12.6095 8.78883 12.2061 8.51722 11.9419 8.30692V11.6465L11.9351 11.6361C11.9394 11.7023 11.9419 11.7698 11.9419 11.8378C11.9419 13.4963 10.5924 14.8464 8.93334 14.8464C7.27426 14.8464 5.9248 13.4963 5.9248 11.8378C5.9248 10.1794 7.27426 8.82868 8.93334 8.82868C9.09581 8.82868 9.25522 8.84156 9.41095 8.86669V10.4951C9.26135 10.4418 9.10071 10.413 8.93334 10.413C8.14794 10.413 7.50847 11.0518 7.50847 11.8378C7.50847 12.6238 8.14794 13.2627 8.93334 13.2627C9.71873 13.2627 10.3582 12.6232 10.3582 11.8378C10.3582 11.8084 10.3576 11.779 10.3558 11.7495V5.25977H12.0069C12.013 5.39955 12.0185 5.54057 12.0246 5.68036C12.0357 5.95565 12.1338 6.2199 12.3048 6.43632C12.5053 6.69076 12.8014 6.98628 13.2171 7.22233C13.6065 7.44244 13.9719 7.53747 14.2306 7.58223V7.581Z" fill="white"></path></svg>`,
};
const headerSocialItems = [
  ["Instagram", "https://www.instagram.com/waqt.2u", headerSocialIcons.instagram],
  ["WhatsApp", "https://wa.me/201040288372", headerSocialIcons.whatsapp],
  ["Facebook", "https://www.facebook.com/waqt.2u", headerSocialIcons.facebook],
  ["TikTok", "https://www.tiktok.com/@waqt.2u", headerSocialIcons.tiktok],
];
const renderNavigationLink = ([name, url, key], active = false) =>
  `<a class="${active ? "active" : ""}" ${active ? 'aria-current="page"' : ""} href="${url}"><span class="nav-link-inner"><span class="nav-link-icon" aria-hidden="true">${navigationIcons[key]}</span><span>${name}</span></span></a>`;
const renderHeaderSocial = () => headerSocialItems.map(([name, url, icon]) =>
  `<a href="${url}" target="_blank" rel="noopener noreferrer" aria-label="${name}">${icon}</a>`
).join("");

const navItems = [
  ["الرئيسية", base + "index.html", "home"],
  ["الساعات", localPage("shop"), "shop"],
  ["تابع طلبك", localPage("track-order"), "track-order"],
  ["اتصل بنا", localPage("contact"), "contact"],
];
function header() {
  const localAccount = getLocalHeaderAccount();
  document.getElementById("site-header").innerHTML = `
    <a class="skip-link" href="#app">تخطَّ إلى المحتوى</a>
    <header class="site-header">
      <div class="header-main">
        <a class="logo-wrap" href="${base}index.html" aria-label="WAQT — الصفحة الرئيسية">
          <img class="logo" src="${base}assets/branding/waqt-logo-original.webp" alt="WAQT" width="60" height="60">
        </a>
        <form class="header-search-form" id="header-search-form" role="search">
          <label class="visually-hidden" for="header-search-input">ما الذي تبحث عنه؟</label>
          <button type="submit" aria-label="بحث"><img src="${base}assets/icons/search.svg" alt=""></button>
          <input id="header-search-input" type="search" placeholder="ما الذي تبحث عنه؟" autocomplete="off" aria-controls="header-search-results" aria-expanded="false">
          <div data-test="search-results-list" class="search-results-list" id="header-search-results" role="listbox" aria-label="نتائج البحث" aria-live="polite" hidden></div>
        </form>
        <div class="header-actions">
          <div class="header-account" id="header-account">
            <button class="header-account-toggle" id="account-toggle" type="button" aria-label="حسابي" aria-controls="account-menu" aria-expanded="false">
              <span class="header-account-icon" aria-hidden="true">${headerAccountIcons.accountTrigger}</span>
              <span class="header-account-label">حسابي</span>
              <svg class="header-account-chevron" aria-hidden="true" width="16" height="16" fill="none" viewBox="0 0 16 16"><path fill="#5F738C" fill-rule="evenodd" d="M12.293 5.293c.39-.39 1.024-.39 1.414 0 .39.39.39 1.024 0 1.414l-5 5c-.39.39-1.024.39-1.414 0l-5-5c-.39-.39-.39-1.024 0-1.414.39-.39 1.024-.39 1.414 0L8 9.586l4.293-4.293z" clip-rule="evenodd"></path></svg>
            </button>
            <div class="header-account-menu" id="account-menu" hidden>${renderAccountMenu()}</div>
          </div>
          <button class="cart-summary" id="cart-toggle" type="button" aria-label="سلة التسوق" aria-controls="cart-overlay">
            <span class="cart-summary-total" id="cart-header-total">٠ ج.م.</span>
            <span class="cart-count" id="cart-count">0</span>
            <span class="cart-summary-icon" aria-hidden="true">${headerAccountIcons.cart}</span>
          </button>
          <button class="icon-btn search-mobile-toggle" id="search-toggle" type="button" aria-label="فتح البحث" aria-controls="search-pop" aria-expanded="false"><img src="${base}assets/icons/search.svg" alt=""></button>
          <button class="icon-btn menu-toggle" id="menu-toggle" type="button" aria-label="فتح القائمة" aria-controls="mobile-drawer" aria-expanded="false"><svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M4 6H20M4 12H20M4 18H20" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button>
        </div>
      </div>
      <div class="header-sub">
        <nav class="main-nav" aria-label="القائمة الرئيسية">${navItems.map(item => renderNavigationLink(item, page === item[2])).join("")}</nav>
        <div class="header-social" aria-label="حسابات WAQT على التواصل الاجتماعي">${renderHeaderSocial()}</div>
      </div>
      <div class="search-pop" id="search-pop" hidden>
        <form class="header-search-form search-pop-form" id="mobile-search-form" role="search">
          <label class="visually-hidden" for="search-input">ابحث عن منتج</label>
          <button type="submit" aria-label="بحث"><img src="${base}assets/icons/search.svg" alt=""></button>
          <input id="search-input" type="search" placeholder="ما الذي تبحث عنه؟" autocomplete="off" aria-controls="search-results" aria-expanded="false">
          <div data-test="search-results-list" class="search-results-list" id="search-results" role="listbox" aria-label="نتائج البحث" aria-live="polite" hidden></div>
        </form>
      </div>
      <div class="mobile-drawer-backdrop" id="mobile-drawer-backdrop" hidden></div>
      <aside class="mobile-drawer" id="mobile-drawer" role="dialog" aria-modal="true" aria-label="قائمة الموقع" hidden>
        <div class="mobile-drawer-head">
          <a href="${base}index.html" class="mobile-drawer-brand"><img src="${base}assets/branding/waqt-logo-original.webp" alt="WAQT" width="42" height="42"><span>WAQT</span></a>
          <button class="mobile-drawer-close" id="mobile-drawer-close" type="button" aria-label="إغلاق القائمة"><svg aria-hidden="true" width="20" height="20" viewBox="0 0 18 18"><path fill="currentColor" d="M1.99.99c-.407 0-.773.247-.926.624-.153.377-.063.81.229 1.093L7.586 9l-6.293 6.293c-.261.25-.367.623-.275.974.091.35.365.624.715.715.35.092.723-.014.974-.275L9 10.414l6.293 6.293c.25.261.623.367.974.275.35-.091.624-.365.715-.715.092-.35-.014-.723-.275-.974L10.414 9l6.293-6.293c.296-.287.385-.727.224-1.107-.16-.38-.538-.622-.95-.61-.26.008-.507.117-.688.303L9 7.586 2.707 1.293C2.519 1.099 2.26.99 1.99.99z"></path></svg></button>
        </div>
        <div class="mobile-drawer-tabs" role="tablist" aria-label="أقسام القائمة">
          <button class="mobile-drawer-tab is-active" id="drawer-shop-tab" type="button" role="tab" aria-selected="true" aria-controls="drawer-shop-panel" tabindex="0">المتجر</button>
          <button class="mobile-drawer-tab" id="drawer-account-tab" type="button" role="tab" aria-selected="false" aria-controls="drawer-account-panel" tabindex="-1">حسابي</button>
        </div>
        <section class="mobile-drawer-panel" id="drawer-shop-panel" role="tabpanel" aria-labelledby="drawer-shop-tab">
          <nav class="mobile-drawer-nav" aria-label="روابط المتجر">${navItems.map(item => renderNavigationLink(item, page === item[2])).join("")}</nav>
          <div class="mobile-drawer-social"><div class="header-social">${renderHeaderSocial()}</div></div>
        </section>
        <section class="mobile-drawer-panel" id="drawer-account-panel" role="tabpanel" aria-labelledby="drawer-account-tab" hidden>
          <div class="mobile-drawer-account" aria-label="روابط الحساب">
            <a href="${localPage("account")}">${headerAccountIcons.account}<span>حسابي</span></a>
            <a href="${localPage("orders")}">${headerAccountIcons.orders}<span>طلباتي</span></a>
            <a href="${localPage("reviews")}">${headerAccountIcons.reviews}<span>تقييماتي</span></a>
            <a href="${localPage("addresses")}">${headerAccountIcons.addresses}<span>عناويني</span></a>
            <button type="button" data-cart-open>${headerAccountIcons.cart}<span>سلة التسوق</span></button>
            ${localAccount ? `<button type="button" data-header-logout>${headerAccountIcons.logout}<span>تسجيل الخروج</span></button>` : `<a href="${localPage("login")}">تسجيل الدخول</a>`}
          </div>
          <a class="mobile-drawer-policies" href="${localPage("policies")}">السياسات والشروط</a>
        </section>
      </aside>
    </header>`;
}
const localPaymentMarks = {
  visa: `<img src="${base}assets/payment-icons/visa.svg" alt="Visa">`,
  mastercard: `<img src="${base}assets/payment-icons/mastercard.svg" alt="Master Card">`,
  paypal: `<img src="${base}assets/payment-icons/paypal.svg" alt="Paypal">`,
};
function footer() {
  document.getElementById("site-footer").innerHTML = `
    <footer class="site-footer waqt-footer">
      <div class="waqt-footer-utilities">
        <p class="waqt-footer-links">
          <span class="waqt-footer-bullet" aria-hidden="true">•</span>
          <a href="${localPage("about")}">من نحن</a>
          <span class="waqt-footer-bullet" aria-hidden="true">•</span>
          <a href="${localPage("policies")}">السياسات و الشروط</a>
        </p>
        <div class="waqt-payment-methods" dir="ltr" aria-label="طرق الدفع المعروضة">
          ${localPaymentMarks.visa}${localPaymentMarks.mastercard}${localPaymentMarks.paypal}
        </div>
        <div class="waqt-footer-copyright" dir="ltr">
          <a href="${base}index.html">© 2026 WAQT | جميع الحقوق محفوظة.</a>
        </div>
      </div>
    </footer>
    <nav class="mobile-tabbar" aria-label="تنقل سريع">
      <a href="${base}index.html" ${page==="home"?'aria-current="page"':""}>
        <svg aria-hidden="true" width="22" height="19" viewBox="0 0 22 19" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M11 0.0996094L0 10H3V19H10V13H12V19H19V10H22L11 0.0996094ZM11 2.79102L17 8.19141V9V17H14V11H8V17H5V8.19141L11 2.79102Z" fill="#252a31"></path></svg>
        <small>الرئيسية</small>
      </a>
      <a href="${localPage("shop")}" ${page==="shop"?'aria-current="page"':""}>
        <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24"><g fill="none" fill-rule="evenodd"><rect width="24" height="24" fill="#FFF"></rect><path fill="#111111" fill-rule="nonzero" d="M4,3 L4,7.0292969 L2,13.037109 L2,15 L3,15 L3,21 L13,21 L13,15 L19,15 L19,21 L21,21 L21,15 L22,15 L22,13.037109 L20,7.0292969 L20,3 L4,3 Z M6,5 L18,5 L18,7 L6,7 L6,5 Z M5.4511719,9 L18.548828,9 L19.880859,13 L13,13 L4.1210938,13 L5.4511719,9 Z M5,15 L11,15 L11,19 L5,19 L5,15 Z"></path></g></svg>
        <small>الساعات</small>
      </a>
      <button type="button" data-cart-open aria-label="فتح سلة التسوق">
        <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24"><defs><filter id="uyr5fgkvtgjk" width="101.4%" height="116.4%" x="-.7%" y="-8.2%" filterUnits="objectBoundingBox"><feMorphology in="SourceAlpha" radius="2" result="shadowSpreadOuter1"></feMorphology><feOffset dy="2" in="shadowSpreadOuter1" result="shadowOffsetOuter1"></feOffset><feGaussianBlur in="shadowOffsetOuter1" result="shadowBlurOuter1" stdDeviation="2"></feGaussianBlur><feColorMatrix in="shadowBlurOuter1" result="shadowMatrixOuter1" values="0 0 0 0 0.101960784 0 0 0 0 0.101960784 0 0 0 0 0.101960784 0 0 0 0.1 0"></feColorMatrix><feMerge><feMergeNode in="shadowMatrixOuter1"></feMergeNode><feMergeNode in="SourceGraphic"></feMergeNode></feMerge></filter></defs><g fill="none" fill-rule="evenodd"><g fill="#252a31" filter="url('#uyr5fgkvtgjk')" transform="translate(-1245 -23)"><g><path d="M2 2v2h2.1l3.3 7.9-1.2 1.9c-.4.6-.4 1.4-.1 2.1.3.7 1 1.1 1.8 1.1H20v-2H7.9v-.1L9.053 13H16.5c.7 0 1.4-.4 1.8-1l3.6-6.5c.2-.3.2-.7 0-1-.2-.3-.5-.5-.9-.5H6.232L5.4 2H2zm5.064 4h12.237L16.5 11H9.143L7.064 6zM8 18c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm10 0c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z" transform="translate(1245 23)"></path></g></g></g></svg>
        <small>السلة</small>
      </button>
      <a href="${localPage("account")}" ${page==="account"?'aria-current="page"':""}>
        <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 3C9.80271 3 8 4.80271 8 7C8 9.19729 9.80271 11 12 11C14.1973 11 16 9.19729 16 7C16 4.80271 14.1973 3 12 3ZM12 5C13.1164 5 14 5.88359 14 7C14 8.11641 13.1164 9 12 9C10.8836 9 10 8.11641 10 7C10 5.88359 10.8836 5 12 5ZM12 14C10.255 14 8.18716 14.4098 6.44922 15.0957C5.58025 15.4387 4.7947 15.846 4.16602 16.3691C3.53734 16.8922 3 17.5994 3 18.5V21H21V20V18.5C21 17.5994 20.4627 16.8922 19.834 16.3691C19.2053 15.846 18.4198 15.4387 17.5508 15.0957C15.8128 14.4098 13.745 14 12 14ZM12 16C13.414 16 15.3461 16.374 16.8184 16.9551C17.5545 17.2456 18.177 17.592 18.5547 17.9062C18.9324 18.2205 19 18.4346 19 18.5V19H5V18.5C5 18.4346 5.06759 18.2205 5.44531 17.9062C5.82304 17.592 6.44549 17.2456 7.18164 16.9551C8.65395 16.374 10.586 16 12 16Z" fill="#252A31"></path></svg>
        <small>حسابي</small>
      </a>
      <button type="button" data-mobile-menu aria-label="فتح القائمة" aria-controls="mobile-drawer" aria-expanded="false">
        <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="#252a31"><path d="M 3 5 A 1.0001 1.0001 0 1 0 3 7 L 21 7 A 1.0001 1.0001 0 1 0 21 5 L 3 5 z M 3 11 A 1.0001 1.0001 0 1 0 3 13 L 21 13 A 1.0001 1.0001 0 1 0 21 11 L 3 11 z M 3 17 A 1.0001 1.0001 0 1 0 3 19 L 21 19 A 1.0001 1.0001 0 1 0 21 17 L 3 17 z" fill="#252a31"></path></svg>
        <small>القائمة</small>
      </button>
    </nav>`;
}
// ── Shared product-card markup ──
const crumbs = (text) =>
  `<div class="breadcrumb"><a href="${base}index.html">الرئيسية</a> &nbsp; / &nbsp; ${text}</div>`;
function card(p, { homeCarousel = false } = {}) {
  if (!isRenderableProductCard(p)) return "";
  const href = localPage("product-" + p.id);
  const secondaryImage = p.gallery?.[1] || p.image;
  const imageMarkup = `<img src="${productAsset(p.image)}" alt="ساعة ${p.name}" loading="lazy" decoding="async"><img class="product-image-alt${homeCarousel ? " home-product-image-alt" : ""}" src="${productAsset(secondaryImage)}" alt="" loading="lazy" decoding="async">`;
  const reviewMarkup = `<p class="rating product-card-rating" aria-label="صفر من خمسة، لا توجد تقييمات"><span class="product-rating-stars" aria-hidden="true">★★★★★</span><span class="product-rating-average" dir="ltr">٠/٥</span><span class="product-rating-count">لا توجد تقييمات</span></p>`;
  const cartIcon = `<svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"><path d="M6.17 11.87 4.9 5.83h10.52c.54 0 .94.51.8 1.04l-1.12 4.49a1.8 1.8 0 0 1-1.65 1.26l-5.68.57a1.8 1.8 0 0 1-1.6-1.32ZM4.9 5.83l-.54-2.5H2.92M14.26 16.06a.3.3 0 1 0 0 .6.3.3 0 0 0 0-.6ZM7.25 16.06a.3.3 0 1 0 0 .6.3.3 0 0 0 0-.6Z"></path></svg>`;
  return `<article class="product-card${homeCarousel ? " home-product-card" : ""}" data-id="${p.id}" data-price="${p.price}">
    <a class="product-image${homeCarousel ? " home-product-image" : ""}" href="${href}" aria-label="تفاصيل ساعة ${p.name}">${imageMarkup}<span class="sale-badge">خصم</span></a>
    <div class="product-meta"><h2 class="product-card-heading"><a class="product-title" href="${href}" dir="ltr">${p.name}</a></h2>${reviewMarkup}<div class="price-row"><span class="old-price">${arPrice(p.old)}</span><span class="price">${arPrice(p.price)}</span></div></div>
    <div class="quick-add"><button type="button" class="buy-card" data-buy="${p.id}">اشتري الآن</button><button type="button" class="cart-card-icon" data-add="${p.id}" aria-label="أضف ${p.name} إلى السلة">${cartIcon}</button></div>
  </article>`;
}
function productGrid(items = products) {
  const validItems = Array.isArray(items) ? items.filter(isRenderableProductCard) : [];
  return `<div class="product-grid">${validItems.map(card).join("")}</div>`;
}
// ── Home route and product carousel ──
function homeProducts() {
  const slides = products.filter(isRenderableProductCard).map((product, index) => `
    <div class="home-products-slide" data-slide-index="${index}">${card(product, { homeCarousel: true })}</div>
  `).join("");
  return `<section class="home-products section" aria-labelledby="featured-title">
    <div class="section-head">
      <div>
        <span class="eyebrow">WAQT | First Edition</span>
        <h2 id="featured-title">المنتجات</h2>
        <p>مجموعة الساعات المختارة</p>
      </div>
      <a class="text-link" href="${localPage("shop")}">جميع الساعات <span aria-hidden="true">←</span></a>
    </div>
    <div class="home-products-carousel">
      <div class="home-products-track" id="home-products-track" role="region" aria-label="منتجات وَقـت" tabindex="0">${slides}</div>
      <div class="home-products-pagination" role="group" aria-label="صفحات المنتجات"></div>
    </div>
  </section>`;
}
function home() {
  return `
    <section class="home-watch-hero" aria-label="مرحبًا بك في وَقـت | WAQT">
      <div class="home-watch-copy">
        <span class="eyebrow">WAQT · وَقـت</span>
        <h1 id="home-intro-title">مرحبًا بك في وَقـت | WAQT</h1>
        <p>الوقت جزء من أسلوبك، والتفاصيل تصنع الفرق.</p>
        <p>اكتشف مجموعتنا المختارة من الساعات، حيث تلتقي البساطة بالأناقة، لتجد الساعة التي تعبّر عنك.</p>
      </div>
      ${window.WAQTWatchMarkup || '<section class="waqt-3d-watch-section" aria-label="ساعة WAQT"><div class="watch-fallback" role="img" aria-label="ساعة WAQT">WAQT</div></section>'}
    </section>
    ${homeProducts()}
    ${component("homeBanner", {SHOP: localPage("shop")})}
    ${component("features")}`;
}
function initHomeProductsCarousel() {
  const section = document.querySelector(".home-products");
  const track = section?.querySelector(".home-products-track");
  const pagination = section?.querySelector(".home-products-pagination");
  if (!track || !pagination || track.dataset.homeProductsCarouselReady === "true") return;

  const slides = [...track.querySelectorAll(".home-products-slide")];
  if (!slides.length) return;
  track.dataset.homeProductsCarouselReady = "true";

  let framePending = false;

  // Derive real pages from the laid-out slides. Grouping uses measured slide size,
  // gap, and the track's inner viewport—not scrollWidth divided by viewport size.
  const measurePages = () => {
    const trackStyle = window.getComputedStyle(track);
    const gap = Number.parseFloat(trackStyle.columnGap || trackStyle.gap) || 0;
    const paddingInline = (Number.parseFloat(trackStyle.paddingLeft) || 0)
      + (Number.parseFloat(trackStyle.paddingRight) || 0);
    const viewportWidth = Math.max(0, track.clientWidth - paddingInline);
    const slideWidth = slides[0].getBoundingClientRect().width;
    const fits = Math.max(1, Math.floor((viewportWidth + gap + 0.5) / (slideWidth + gap)));
    const hasOverflow = track.scrollWidth > track.clientWidth + 1;
    const visibleSlides = hasOverflow ? Math.min(slides.length, fits) : slides.length;
    const lastStart = Math.max(0, slides.length - visibleSlides);
    const starts = [];

    if (hasOverflow) {
      for (let index = 0; index <= lastStart; index += visibleSlides) {
        starts.push(index);
      }
      if (starts[starts.length - 1] !== lastStart) starts.push(lastStart);
    } else {
      starts.push(0);
    }

    return { starts, visibleSlides, hasOverflow };
  };

  const getActivePage = (model) => {
    if (model.starts.length < 2) return 0;

    // In this RTL track, the first DOM slide is at inline-start (right). Compare
    // its measured displacement with each page anchor; this avoids RTL scrollLeft
    // sign differences and avoids assuming that pages are equal-width fractions.
    const trackRect = track.getBoundingClientRect();
    const style = window.getComputedStyle(track);
    const inlineStart = trackRect.right
      - (Number.parseFloat(style.borderRightWidth) || 0)
      - (Number.parseFloat(style.paddingRight) || 0);
    const firstRight = slides[0].getBoundingClientRect().right;
    const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
    const currentOffset = Math.max(0, Math.min(maxScroll, firstRight - inlineStart));

    let nearestPage = 0;
    let nearestDistance = Infinity;
    model.starts.forEach((slideIndex, pageIndex) => {
      // A final slide can be too close to the track's end to align at inline-start.
      // Clamp its theoretical anchor to the real scroll range so the last page is
      // still reachable and is recognized correctly at maximum scroll.
      const rawAnchor = firstRight - slides[slideIndex].getBoundingClientRect().right;
      const anchorOffset = Math.max(0, Math.min(maxScroll, rawAnchor));
      const distance = Math.abs(currentOffset - anchorOffset);
      if (distance < nearestDistance) {
        nearestPage = pageIndex;
        nearestDistance = distance;
      }
    });
    return nearestPage;
  };

  const renderPagination = (model, activePage) => {
    const pageCount = model.starts.length;
    if (pageCount < 2) {
      pagination.hidden = true;
      pagination.replaceChildren();
      return;
    }
    pagination.hidden = false;

    if (pagination.children.length !== pageCount) {
      const fragment = document.createDocumentFragment();
      model.starts.forEach((_, pageIndex) => {
        const dot = document.createElement("button");
        dot.type = "button";
        dot.className = "home-products-dot";
        dot.dataset.homeProductPage = String(pageIndex);
        fragment.append(dot);
      });
      pagination.replaceChildren(fragment);
    }

    [...pagination.children].forEach((dot, pageIndex) => {
      const active = pageIndex === activePage;
      dot.hidden = false;
      dot.classList.toggle("is-active", active);
      dot.setAttribute("aria-label", `الصفحة ${pageIndex + 1} من ${pageCount} للمنتجات`);
      if (active) dot.setAttribute("aria-current", "true");
      else dot.removeAttribute("aria-current");
    });
  };

  const syncActive = () => {
    framePending = false;
    const model = measurePages();
    renderPagination(model, getActivePage(model));
  };

  const scheduleSync = () => {
    if (framePending) return;
    framePending = true;
    window.requestAnimationFrame(syncActive);
  };

  const showPage = (requestedPage) => {
    const model = measurePages();
    const pageIndex = Math.max(0, Math.min(model.starts.length - 1, requestedPage));
    const target = slides[model.starts[pageIndex]];
    if (!target) return;

    target.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      block: "nearest",
      inline: "start",
    });
    // Scroll events remain the single source of truth for active state, including
    // the intermediate positions of smooth scrolling and rapid successive clicks.
    scheduleSync();
  };

  track.addEventListener("scroll", scheduleSync, { passive: true });
  track.addEventListener("scrollend", scheduleSync, { passive: true });
  track.addEventListener("keydown", (event) => {
    const model = measurePages();
    if (model.starts.length < 2) return;
    const activePage = getActivePage(model);
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      showPage(activePage + 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      showPage(activePage - 1);
    }
  });
  pagination.addEventListener("click", (event) => {
    const dot = event.target.closest("[data-home-product-page]");
    if (!dot || !pagination.contains(dot) || dot.hidden) return;
    showPage(Number.parseInt(dot.dataset.homeProductPage, 10) || 0);
  });
  window.addEventListener("resize", scheduleSync, { passive: true });

  if ("ResizeObserver" in window) {
    const resizeObserver = new window.ResizeObserver(scheduleSync);
    resizeObserver.observe(track);
    slides.forEach(slide => resizeObserver.observe(slide));
  }
  scheduleSync();
}

// ── Shop and search route rendering ──
function shop() {
  const searchMode = page === "search";
  const collectionMode = document.body.dataset.collection === "first-edition";
  const query = new URLSearchParams(location.search).get("search") || "";
  const normalizedQuery = normalizeSearchText(query);
  const safeQuery = escapeHtml(query);
  const validProducts = products.filter(isRenderableProductCard);
  const initialProducts = searchMode && normalizedQuery
    ? findProducts(query).filter(isRenderableProductCard)
    : collectionMode
      ? [...validProducts]
      : [...validProducts].sort((a, b) => a.price - b.price);
  const productCount = new Intl.NumberFormat("ar-EG").format(initialProducts.length);
  const filterPanel = searchMode
    ? `
      <div class="filter-scrim" id="filter-scrim" hidden></div>
      <aside class="filter-panel" id="filter-panel" role="dialog" aria-labelledby="filter-title" tabindex="-1" hidden>
        <div class="filter-head">
          <strong id="filter-title">تصفية</strong>
          <button id="filter-close" type="button" aria-label="إغلاق التصفية"><svg aria-hidden="true" width="12" height="12" viewBox="0 0 18 18"><path fill="currentColor" d="M1.99.99c-.407 0-.773.247-.926.624-.153.377-.063.81.229 1.093L7.586 9l-6.293 6.293c-.261.25-.367.623-.275.974.091.35.365.624.715.715.35.092.723-.014.974-.275L9 10.414l6.293 6.293c.25.261.623.367.974.275.35-.091.624-.365.715-.715.092-.35-.014-.723-.275-.974L10.414 9l6.293-6.293c.296-.287.385-.727.224-1.107-.16-.38-.538-.622-.95-.61-.26.008-.507.117-.688.303L9 7.586 2.707 1.293C2.519 1.099 2.26.99 1.99.99z"></path></svg></button>
        </div>
        <button class="filter-accordion" type="button" aria-expanded="false" data-accordion="group">
          مجموعات المنتج <span>＋</span>
        </button>
        <div class="filter-choices" id="filter-groups" hidden>
          <label><input type="checkbox" value="all" checked> WAQT | First Edition</label>
        </div>
        <button class="filter-accordion" type="button" aria-expanded="false" data-accordion="price">
          السعر <span>＋</span>
        </button>
        <div class="filter-choices price-fields" id="filter-price" hidden>
          <label>الحد الأدنى (ج.م.)<input id="min-price" type="number" min="0" inputmode="numeric"></label>
          <label>حد أقصى (ج.م.)<input id="max-price" type="number" min="0" inputmode="numeric"></label>
        </div>
        <div class="filter-summary">
          <div class="filter-summary-title">
            <strong>المنتجات</strong>
            <span id="product-count" aria-live="polite">${productCount} منتجات</span>
          </div>
          <div class="filter-actions">
            <button id="filter-apply" class="btn" type="button">تم</button>
            <button id="filter-reset" type="button" disabled>مسح</button>
          </div>
        </div>
      </aside>`
    : `
      <div class="filter-scrim" id="filter-scrim" hidden></div>
      <aside class="filter-panel" id="filter-panel" role="dialog" aria-labelledby="filter-title" tabindex="-1" hidden>
        <div class="filter-head">
          <strong id="filter-title">تصفية</strong>
          <button id="filter-close" type="button" aria-label="إغلاق التصفية"><svg aria-hidden="true" width="12" height="12" viewBox="0 0 18 18"><path fill="currentColor" d="M1.99.99c-.407 0-.773.247-.926.624-.153.377-.063.81.229 1.093L7.586 9l-6.293 6.293c-.261.25-.367.623-.275.974.091.35.365.624.715.715.35.092.723-.014.974-.275L9 10.414l6.293 6.293c.25.261.623.367.974.275.35-.091.624-.365.715-.715.092-.35-.014-.723-.275-.974L10.414 9l6.293-6.293c.296-.287.385-.727.224-1.107-.16-.38-.538-.622-.95-.61-.26.008-.507.117-.688.303L9 7.586 2.707 1.293C2.519 1.099 2.26.99 1.99.99z"></path></svg></button>
        </div>
        <button class="filter-accordion" type="button" aria-expanded="false" data-accordion="group">
          مجموعات المنتج <span>＋</span>
        </button>
        <div class="filter-choices" id="filter-groups" hidden>
          <label><input type="checkbox" value="all" checked> ${collectionMode ? "WAQT | First Edition" : "كل الساعات"}</label>
        </div>
        <button class="filter-accordion" type="button" aria-expanded="false" data-accordion="price">
          السعر <span>＋</span>
        </button>
        <div class="filter-choices price-fields" id="filter-price" hidden>
          <label>الحد الأدنى (ج.م.)<input id="min-price" type="number" min="0" inputmode="numeric"></label>
          <label>حد أقصى (ج.م.)<input id="max-price" type="number" min="0" inputmode="numeric"></label>
        </div>
        <div class="filter-actions">
          <button id="filter-apply" class="btn" type="button">تم</button>
          <button id="filter-reset" type="button">مسح</button>
        </div>
      </aside>`;
  const productResults = initialProducts.length
    ? productGrid(initialProducts)
    : '<p class="search-empty">لا توجد نتائج مطابقة.</p>';

  if (searchMode) {
    return `
      <h1 class="waqt-search-title-band">نتائج البحث</h1>
      <div class="waqt-search-content">
        ${query ? `<p class="waqt-search-query">نتائج البحث عن: ${safeQuery}</p>` : ""}
        <div class="shop-tools waqt-search-tools">
          <div class="tool-group">
            <button class="filter-button" id="filter-toggle" type="button" aria-controls="filter-panel" aria-expanded="false">☷ تصفية</button>
          </div>
          <div class="tool-group">
            <label class="visually-hidden" for="sort">الترتيب حسب</label>
            <select id="sort" class="select" aria-label="الترتيب حسب">
              <option value="featured">الترتيب حسب</option>
              <option value="low">السعر: من الأقل إلى الأعلى</option>
              <option value="high">السعر: من الأعلى إلى الأقل</option>
            </select>
          </div>
        </div>
        ${filterPanel}
        <div id="shop-grid" aria-live="polite">${productResults}</div>
      </div>`;
  }

  if (collectionMode) {
    return `
      <div class="first-edition-heading">
        <h1>WAQT | First Edition</h1>
      </div>
      <div class="first-edition-content">
        <section class="shop-catalog" aria-labelledby="shop-title">
          <div class="shop-catalog-head">
            <div class="shop-catalog-title">
              <h2 id="shop-title">المنتجات</h2>
              <p id="product-count" aria-live="polite">${productCount} منتجات</p>
            </div>
            <div class="shop-catalog-controls">
              <button class="filter-button" id="filter-toggle" type="button" aria-controls="filter-panel" aria-expanded="false">تصفية</button>
              <label class="shop-sort-label" for="sort">
                الترتيب حسب
                <select id="sort" class="select">
                  <option value="collection">ترتيب حسب</option>
                  <option value="featured">الأكثر صلة</option>
                  <option value="low">السعر: الأقل أولًا</option>
                  <option value="high">السعر: الأعلى أولًا</option>
                  <option value="name">الاسم</option>
                </select>
              </label>
            </div>
          </div>
          ${filterPanel}
          <div id="shop-grid" class="shop-catalog-grid" aria-live="polite">${productResults}</div>
        </section>
      </div>`;
  }

  return `
    <section class="shop-catalog" aria-labelledby="shop-title">
      <div class="shop-catalog-head">
        <div class="shop-catalog-title">
          <h1 id="shop-title">المنتجات</h1>
          <p id="product-count" aria-live="polite">${productCount} منتجات</p>
        </div>
        <div class="shop-catalog-controls">
          <button class="filter-button" id="filter-toggle" type="button" aria-controls="filter-panel" aria-expanded="false">تصفية</button>
          <label class="shop-sort-label" for="sort">
            الترتيب حسب
            <select id="sort" class="select">
              <option value="featured">ترتيب حسب</option>
              <option value="low">السعر: الأقل أولًا</option>
              <option value="high">السعر: الأعلى أولًا</option>
              <option value="name">الاسم</option>
            </select>
          </label>
        </div>
      </div>
      ${filterPanel}
      <div id="shop-grid" class="shop-catalog-grid" aria-live="polite">${productResults}</div>
    </section>`;
}
// ── Checkout storage, draft, and shipping support ──
const CHECKOUT_SHIPPING_RATES = [
  { id: "dakahlia", name: "الدقهلية", coverage: "الدقهلية بالكامل", price: 60, matches: ["الدقهلية", "dakahlia"] },
  { id: "delta", name: "الدلتا", coverage: "دمياط، كفر الشيخ، الشرقية، الغربية، المنوفية", price: 50, matches: ["دمياط", "damietta", "كفر الشيخ", "kafr el sheikh", "الشرقية", "sharqia", "الغربية", "gharbiya", "المنوفية", "menoufia"] },
  { id: "greater-cairo", name: "القاهرة الكبرى", coverage: "القاهرة، الجيزة، القليوبية", price: 50, matches: ["القاهرة", "cairo", "الجيزة", "giza", "القليوبية", "qalyubia"] },
  { id: "alexandria-beheira", name: "الإسكندرية والبحيرة", coverage: "الإسكندرية، البحيرة", price: 50, matches: ["الإسكندرية", "alexandria", "البحيرة", "beheira"] },
  { id: "canal-cities", name: "مدن القناة", coverage: "الإسماعيلية، بورسعيد، السويس", price: 60, matches: ["الإسماعيلية", "ismailia", "بورسعيد", "port said", "السويس", "suez"] },
  { id: "upper-egypt", name: "صعيد مصر", coverage: "الفيوم، بني سويف، المنيا، أسيوط", price: 80, matches: ["الفيوم", "faiyum", "fayoum", "بني سويف", "beni suef", "المنيا", "minya", "أسيوط", "assiut"] },
  { id: "far-upper-egypt", name: "أقصى صعيد مصر", coverage: "سوهاج، قنا، الأقصر، أسوان", price: 95, matches: ["سوهاج", "sohag", "قنا", "qena", "الأقصر", "luxor", "أسوان", "aswan"] },
  { id: "remote-areas", name: "المناطق النائية", coverage: "مطروح، البحر الأحمر، شمال سيناء، جنوب سيناء، الوادي الجديد والمناطق النائية", price: 100, matches: ["مطروح", "matrouh", "البحر الأحمر", "red sea", "شمال سيناء", "north sinai", "جنوب سيناء", "south sinai", "الوادي الجديد", "new valley"] },
];
function normalizeShippingLocation(value) {
  return String(value || "")
    .toLocaleLowerCase("ar")
    .replace(/[\u064B-\u065F\u0670]/g, "")
    .replace(/[أإآ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/[.,،؛:()\-_/]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}
const CHECKOUT_DRAFT_KEY = "waqt-checkout-draft";
function readCheckoutDraftState() {
  let raw;
  try {
    raw = localStorage.getItem(CHECKOUT_DRAFT_KEY);
  } catch {
    // Keep storage access failure distinct from a genuinely absent draft for writers.
    return { ok: false, value: {} };
  }

  try {
    const value = JSON.parse(raw || "null");
    return {
      ok: true,
      value: value && typeof value === "object" && !Array.isArray(value) ? value : {},
    };
  } catch {
    // Preserve the established safe fallback for malformed stored JSON.
    return { ok: true, value: {} };
  }
}
function readCheckoutDraft() {
  return readCheckoutDraftState().value;
}
function saveCheckoutDraft(patch = {}) {
  try {
    const readState = readCheckoutDraftState();
    if (!readState.ok) return null;
    const previous = readState.value;
    const next = { ...previous, ...patch, updatedAt: Date.now() };
    const mutatingFields = ["address", "addressId", "method", "regionId", "paymentMethod", "items", "couponCode", "sellerNotes"];
    if (previous.completed && patch.completed !== true && mutatingFields.some(field => Object.prototype.hasOwnProperty.call(patch, field))) {
      try { localStorage.setItem("waqt-last-completed-order", JSON.stringify(previous)); } catch {}
      next.completed = false;
      next.completedAt = "";
      if (!patch.stage) next.stage = Object.prototype.hasOwnProperty.call(patch, "paymentMethod") ? "payment" : "delivery";
    }
    localStorage.setItem(CHECKOUT_DRAFT_KEY, JSON.stringify(next));
    const legacyValues = {
      addressId: "waqt-checkout-selected-address",
      method: "waqt-checkout-method",
      regionId: "waqt-delivery-region",
      paymentMethod: "waqt-delivery-payment",
      sellerNotes: "waqt-checkout-notes",
    };
    for (const [field, key] of Object.entries(legacyValues)) {
      if (Object.prototype.hasOwnProperty.call(patch, field)) {
        try { sessionStorage.setItem(key, String(patch[field] ?? "")); } catch {}
      }
    }
    return next;
  } catch { return null; }
}
function checkoutDraftValue(field, legacyKey, fallback = "") {
  const draft = readCheckoutDraft();
  if (Object.prototype.hasOwnProperty.call(draft, field)) return draft[field] ?? fallback;
  try { return sessionStorage.getItem(legacyKey) || fallback; } catch { return fallback; }
}
function getCheckoutAddressList() {
  try {
    const account = JSON.parse(sessionStorage.getItem("waqt-demo-account") || "null");
    if (account?.email) {
      const owned = getDemoAddresses(account.email);
      if (owned.length) return owned;
    }
  } catch {}
  try {
    const local = JSON.parse(localStorage.getItem("waqt-checkout-addresses") || "null");
    if (Array.isArray(local) && local.length) return local;
  } catch {}
  try {
    const session = JSON.parse(sessionStorage.getItem("waqt-checkout-addresses") || "[]");
    if (Array.isArray(session) && session.length) return session;
  } catch {}
  const draftAddress = readCheckoutDraft().address;
  return draftAddress && typeof draftAddress === "object" ? [draftAddress] : [];
}
function getCheckoutShippingAddress() {
  const addresses = getCheckoutAddressList();
  const selectedId = checkoutDraftValue("addressId", "waqt-checkout-selected-address");
  const draftAddress = readCheckoutDraft().address;
  return addresses.find(address => String(address.id) === String(selectedId))
    || addresses.find(address => address.isDefault)
    || addresses[0]
    || (draftAddress && typeof draftAddress === "object" ? draftAddress : null);
}
function getCheckoutShippingQuote(subtotal, hasItems = true) {
  const method = checkoutDraftValue("method", "waqt-checkout-method", "delivery");
  const address = getCheckoutShippingAddress();
  if (!hasItems) return { status: "empty", method, address, region: null, fee: null, total: null };
  if (method === "pickup") return { status: "pickup", method, address, region: null, fee: 0, total: subtotal };
  if (method !== "delivery") return { status: "method-required", method, address, region: null, fee: null, total: null };
  if (!address) return { status: "address-required", method, address: null, region: null, fee: null, total: null };
  const savedRegionId = checkoutDraftValue("regionId", "waqt-delivery-region");
  const location = normalizeShippingLocation(`${address.governorate || ""} ${address.city || ""}`);
  const matchedRegion = CHECKOUT_SHIPPING_RATES.find(rate => rate.matches.some(match => location.includes(normalizeShippingLocation(match)))) || null;
  const selectedRegion = CHECKOUT_SHIPPING_RATES.find(rate => rate.id === savedRegionId) || null;
  // Keep an explicit customer selection authoritative; address matching is only the initial fallback.
  // Address changes clear regionId in the checkout address handlers, so stale selections are discarded.
  const region = selectedRegion || matchedRegion;
  if (!region) return { status: "region-required", method, address, region: null, fee: null, total: null };
  return { status: "priced", method, address, region, fee: region.price, total: subtotal + region.price };
}
function checkoutShippingLabel(quote, formatter = arPrice) {
  if (quote.fee !== null) return formatter(quote.fee);
  return ({ empty: "—", pickup: formatter(0), "address-required": "أضف عنوانًا", "region-required": "اختر المنطقة", "method-required": "اختر طريقة الاستلام" })[quote.status] || "—";
}
window.WAQT.shipping = { rates: CHECKOUT_SHIPPING_RATES, getAddress: getCheckoutShippingAddress, getQuote: getCheckoutShippingQuote, getLabel: checkoutShippingLabel };
window.WAQT.checkout = { draftKey: CHECKOUT_DRAFT_KEY, getDraft: readCheckoutDraft, saveDraft: saveCheckoutDraft };
function refreshCheckoutShippingSummary() {
  const cart = getCart().map(item => ({ ...item, product: products.find(product => product.id === item.id) })).filter(item => item.product);
  const subtotal = cart.reduce((sum, item) => sum + item.qty * item.product.price, 0);
  const quote = getCheckoutShippingQuote(subtotal, cart.length > 0);
  const shipping = document.getElementById("checkout-shipping");
  const total = document.getElementById("checkout-grand-total");
  const disclaimer = document.getElementById("checkout-shipping-disclaimer");
  const itemsNode = document.querySelector(".checkout-summary-items");
  const continueButton = document.getElementById("checkout-continue");
  if (shipping) shipping.textContent = checkoutShippingLabel(quote);
  if (total) total.textContent = quote.total === null ? "—" : arPrice(quote.total);
  if (disclaimer) disclaimer.textContent = quote.status === "priced" ? "تم احتساب رسوم الشحن في الإجمالي." : quote.status === "pickup" ? "رسوم الشحن عند الاستلام من المتجر: ٠ ج.م." : "سيتم تحديث الإجمالي بعد تحديد العنوان ومنطقة الشحن.";
  if (itemsNode) itemsNode.innerHTML = cart.length
    ? cart.map(item => `<li class="checkout-summary-item"><img src="${productAsset(item.product.image)}" alt="${escapeHtml(item.product.name)}"><span><strong>${escapeHtml(item.product.name)}</strong><small>الكمية: ${new Intl.NumberFormat("ar-EG").format(item.qty)}</small></span><bdi>${arPrice(item.qty * item.product.price)}</bdi></li>`).join("")
    : `<li class="checkout-summary-empty">سلتك فارغة. <a href="${localPage("shop")}">تصفح المنتجات</a></li>`;
  if (continueButton) continueButton.disabled = !cart.length;
}

// ── Cart, account, address, and checkout route templates ──
function cartPage() {
  return `<section class="cart-page" aria-labelledby="cart-page-title">
    <div class="cart-page-heading"><h1 id="cart-page-title">سلّة التسوق</h1></div>
    <div id="cart-page-items" aria-live="polite"></div>
    <aside class="cart-totals-card" aria-labelledby="cart-summary-title">
      <div class="cart-summary-heading">
        <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24"><defs><filter id="cart-summary-icon-shadow" width="101.4%" height="116.4%" x="-.7%" y="-8.2%" filterUnits="objectBoundingBox"><feMorphology in="SourceAlpha" radius="2" result="shadowSpreadOuter1"></feMorphology><feOffset dy="2" in="shadowSpreadOuter1" result="shadowOffsetOuter1"></feOffset><feGaussianBlur in="shadowOffsetOuter1" result="shadowBlurOuter1" stdDeviation="2"></feGaussianBlur><feColorMatrix in="shadowBlurOuter1" result="shadowMatrixOuter1" values="0 0 0 0 0.101960784 0 0 0 0 0.101960784 0 0 0 0 0.101960784 0 0 0 0.1 0"></feColorMatrix><feMerge><feMergeNode in="shadowMatrixOuter1"></feMergeNode><feMergeNode in="SourceGraphic"></feMergeNode></feMerge></filter></defs><g fill="none" fill-rule="evenodd"><g fill="#252a31" filter="url('#cart-summary-icon-shadow')"><path d="M2 2v2h2.1l3.3 7.9-1.2 1.9c-.4.6-.4 1.4-.1 2.1.3.7 1 1.1 1.8 1.1H20v-2H7.9v-.1L9.053 13H16.5c.7 0 1.4-.4 1.8-1l3.6-6.5c.2-.3.2-.7 0-1-.2-.3-.5-.5-.9-.5H6.232L5.4 2H2zm5.064 4h12.237L16.5 11H9.143L7.064 6zM8 18c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm10 0c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z"></path></g></g></svg>
        <h2 id="cart-summary-title">إجمالي عناصر سلّة التسوّق</h2>
      </div>
      <form class="cart-coupon-form" id="cart-coupon-form">
        <label class="visually-hidden" for="coupon">كوبون الخصم</label>
        <input id="coupon" name="coupon" type="text" placeholder="ادخل كوبون الخصم" autocomplete="off">
        <button id="coupon-apply" type="submit" disabled>تفعيل</button>
      </form>
      <p id="coupon-note" class="cart-coupon-note" aria-live="polite">لا يمكن التحقق من كوبونات الخصم في هذه النسخة المحلية.</p>
      <div class="cart-summary-lines">
        <div class="cart-summary-row"><span>مجموع جزئي</span><strong id="cart-subtotal">—</strong></div>
        <div class="cart-summary-row"><span>الشحن</span><strong id="cart-shipping">—</strong></div>
        <div class="cart-summary-row cart-summary-grand-total"><span>المجموع</span><strong id="cart-grand-total">—</strong></div>
      </div>
      <a class="btn cart-checkout-link" href="checkout.html">الدفع <svg aria-hidden="true" width="14" height="14" viewBox="0 0 16 16"><g fill="none" fill-rule="evenodd" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"><path d="M0 7L14 7M7 0L14 7 7 14" transform="translate(1 1)"></path></g></svg></a>
      <a class="cart-continue-link" href="shop.html">تابع التسوق</a>
      <p class="cart-local-note">واجهة محلية تجريبية؛ لا يتم إرسال الطلب أو تحصيل مبلغ.</p>
    </aside>
  </section>`;
}
function loginPage() { return `${crumbs("تسجيل الدخول")}<section class="local-demo-card"><span class="eyebrow">نسخة محلية تجريبية</span><h1 class="page-heading">تسجيل الدخول لحسابك</h1><p>الأصل يعرض بوابة دخول بالبريد الإلكتروني. هذه محاكاة محلية فقط: لا يوجد تحقق من الحساب أو إرسال رمز.</p><form id="demo-login-form"><label class="field">البريد الإلكتروني<input name="email" type="email" required autocomplete="email" placeholder="name@example.com"></label><button class="btn" type="submit">متابعة تجريبية</button></form><p id="login-note" class="local-note" aria-live="polite">لن تُرسل بيانات هذا النموذج إلى خادم.</p><div class="account-links"><a class="text-link" href="${localPage("register")}">إنشاء حساب تجريبي</a><a class="text-link" href="${localPage("account")}">حسابي التجريبي</a></div></section>`; }
function registerPage() { return `${crumbs("إنشاء حساب") }<section class="local-demo-card"><span class="demo-badge">محاكاة محلية — لا يتم إنشاء حساب WAQT حقيقي</span><h1 class="page-heading">إنشاء حساب تجريبي</h1><p>أنشئ ملفًا تجريبيًا داخل جلسة هذا المتصفح لاختبار واجهة الحساب. لا نخزن كلمة المرور ولا نرسل البيانات.</p><form id="demo-register-form" class="form-grid"><label class="field full">الاسم الكامل<input name="name" required autocomplete="name" minlength="2"></label><label class="field full">البريد الإلكتروني<input name="email" type="email" required autocomplete="email"></label><label class="field">كلمة مرور للتجربة<input name="password" type="password" required minlength="8" autocomplete="new-password"><small class="form-hint">8 أحرف على الأقل. تستخدم للتحقق داخل النموذج فقط ولا تحفظ.</small></label><label class="field">تأكيد كلمة المرور<input name="confirmPassword" type="password" required minlength="8" autocomplete="new-password"></label><p id="register-status" class="account-status field full" aria-live="polite"></p><button class="btn field full" type="submit">إنشاء ملف تجريبي</button></form><a class="text-link" href="${localPage("login")}">لديك حساب؟ متابعة إلى واجهة الدخول</a></section>`; }
function accountPage() {
  let account = null;
  try {
    account = JSON.parse(sessionStorage.getItem("waqt-demo-account") || "null");
  } catch {}

  const hasLocalAccount = Boolean(account && typeof account === "object");
  const name = escapeHtml(account?.name || "غير مضاف");
  const email = escapeHtml(account?.email || "");
  const phone = escapeHtml(account?.phone || "غير مضاف في الملف التجريبي");
  const sidebarName = hasLocalAccount ? name : "حسابي";
  const sidebarEmail = hasLocalAccount ? email : "سجّل الدخول لإدارة بياناتك";
  const loginLinks = hasLocalAccount
    ? ""
    : `<div class="account-guest-actions">
        <a class="btn" href="${localPage("login")}">تسجيل الدخول التجريبي</a>
        <a class="btn btn-outline" href="${localPage("register")}">إنشاء ملف تجريبي</a>
      </div>`;

  return `
    <section class="account-page" aria-labelledby="account-page-title">
      <div class="account-shell">
        <aside class="account-sidebar" aria-label="قائمة الحساب">
          <div class="account-sidebar-profile">
            <div class="account-sidebar-identity">
              <strong>${sidebarName}</strong>
              <span dir="ltr">${sidebarEmail}</span>
            </div>
            ${hasLocalAccount
              ? `<button class="account-logout-button" id="demo-logout" type="button" aria-label="تسجيل الخروج" title="تسجيل الخروج">${headerAccountIcons.accountLogout}</button>`
              : ""}
          </div>
          <nav class="account-navigation" aria-label="أقسام الحساب">
            <a class="account-navigation-link is-active" href="${localPage("account")}" aria-current="page">${headerAccountIcons.account}<span>حسابي</span></a>
            <a class="account-navigation-link" href="${localPage("orders")}">${headerAccountIcons.orders}<span>طلباتي</span></a>
            <a class="account-navigation-link" href="${localPage("reviews")}">${headerAccountIcons.reviews}<span>تقييماتي</span></a>
            <a class="account-navigation-link" href="${localPage("addresses")}">${headerAccountIcons.addresses}<span>عناويني</span></a>
          </nav>
          <p class="account-sidebar-note">بيانات هذه الواجهة تجريبية ومحفوظة محليًا فقط.</p>
        </aside>

        <div class="account-main-column">
          <h1 class="account-page-title" id="account-page-title">حسابي</h1>
          <section class="account-details-card" aria-labelledby="account-page-title">
            <dl class="account-details-list">
              <div class="account-detail-row">
                <dt>الاسم</dt>
                <dd><span>${hasLocalAccount ? name : "—"}</span><button class="account-edit-button" id="account-edit-profile" type="button" data-account-edit="name" aria-label="تعديل الاسم والبريد الإلكتروني ورقم الهاتف" aria-controls="account-profile-form" aria-expanded="false" ${hasLocalAccount ? "" : "disabled"}>
                  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M11.4001 18.1612L18.796 10.7653C17.7894 10.3464 16.5972 9.6582 15.4697 8.53068C14.342 7.40298 13.6537 6.21058 13.2348 5.2039L5.83882 12.5999C5.26166 13.1771 4.97307 13.4657 4.7249 13.7838C4.43213 14.1592 4.18114 14.5653 3.97634 14.995C3.80273 15.3593 3.67368 15.7465 3.41556 16.5208L2.05445 20.6042C1.92743 20.9852 2.0266 21.4053 2.31063 21.6894C2.59466 21.9734 3.01478 22.0726 3.39584 21.9456L7.47918 20.5844C8.25351 20.3263 8.6407 20.1973 9.00498 20.0237C9.43469 19.8189 9.84082 19.5679 10.2162 19.2751C10.5343 19.0269 10.823 18.7383 11.4001 18.1612Z" fill="currentColor"/><path d="M20.8482 8.71306C22.3839 7.17735 22.3839 4.68748 20.8482 3.15178C19.3125 1.61607 16.8226 1.61607 15.2869 3.15178L14.3999 4.03882C14.4121 4.0755 14.4246 4.11268 14.4377 4.15035C14.7628 5.0875 15.3763 6.31601 16.5303 7.47002C17.6843 8.62403 18.9128 9.23749 19.85 9.56262C19.8875 9.57563 19.9245 9.58817 19.961 9.60026L20.8482 8.71306Z" fill="currentColor"/></svg>
                </button></dd>
              </div>
              <div class="account-detail-row">
                <dt>البريد الإلكتروني</dt>
                <dd><bdi dir="ltr">${hasLocalAccount ? email : "سجّل الدخول لعرض البريد الإلكتروني"}</bdi></dd>
              </div>
              <div class="account-detail-row">
                <dt>رقم الهاتف</dt>
                <dd><bdi dir="ltr">${hasLocalAccount ? phone : "غير متوفر"}</bdi></dd>
              </div>
            </dl>
            <form class="account-profile-form" id="account-profile-form" hidden>
              <label for="account-name-input">الاسم الكامل</label>
              <input id="account-name-input" name="name" type="text" value="${hasLocalAccount ? name : ""}" autocomplete="name" minlength="2" required>
              <label for="account-email-input">البريد الإلكتروني</label>
              <input id="account-email-input" name="email" type="email" value="${hasLocalAccount ? email : ""}" autocomplete="email" required>
              <label for="account-phone-input">رقم الهاتف</label>
              <input id="account-phone-input" name="phone" type="tel" value="${hasLocalAccount ? escapeHtml(account?.phone || "") : ""}" autocomplete="tel" inputmode="tel" dir="ltr">
              <div class="account-profile-form-controls">
                <button class="btn" type="submit">حفظ التغييرات</button>
                <button class="btn btn-outline" id="account-profile-cancel" type="button">إلغاء</button>
              </div>
              <p class="account-inline-note" id="account-profile-status" role="status" aria-live="polite">تُحفظ التعديلات في الملف التجريبي داخل جلسة هذا المتصفح فقط.</p>
            </form>
          </section>
          <div class="account-delete-area">
            <button class="account-delete-button" id="account-delete-open" data-test="button-delete-account" type="button" ${hasLocalAccount ? "" : "disabled"}><span class="account-delete-button-content">حذف الحساب</span></button>
            <p class="account-local-note">لا يتصل هذا الإجراء بخادم WAQT؛ يمكنه حذف الملف التجريبي المحلي فقط.</p>
          </div>
          <div class="account-delete-confirmation" id="account-delete-confirmation" role="group" aria-labelledby="account-delete-title" aria-describedby="account-delete-description" hidden>
            <h2 id="account-delete-title">حذف الملف التجريبي؟</h2>
            <p id="account-delete-description">سيؤدي التأكيد إلى إزالة بيانات هذا الملف من جلسة المتصفح الحالية فقط.</p>
            <div class="account-delete-actions">
              <button class="account-delete-button" id="account-delete-confirm" type="button">تأكيد الحذف</button>
              <button class="btn btn-outline" id="account-delete-cancel" type="button">إلغاء</button>
            </div>
          </div>
          ${loginLinks}
        </div>
      </div>
    </section>`;
}
function ordersPage() {
  let account = null;
  try {
    account = JSON.parse(sessionStorage.getItem("waqt-demo-account") || "null");
  } catch {}

  const hasLocalAccount = Boolean(account && typeof account === "object");
  const sidebarName = escapeHtml(account?.name || "حسابي");
  const sidebarEmail = escapeHtml(account?.email || "سجّل الدخول لإدارة بياناتك");
  const loginLinks = hasLocalAccount
    ? ""
    : `<div class="account-guest-actions">
        <a class="btn" href="${localPage("login")}">تسجيل الدخول التجريبي</a>
        <a class="btn btn-outline" href="${localPage("register")}">إنشاء ملف تجريبي</a>
      </div>`;

  return `
    <section class="orders-page" aria-labelledby="orders-page-title">
      <div class="account-shell">
        <aside class="account-sidebar" aria-label="قائمة الحساب">
          <div class="account-sidebar-profile">
            <div class="account-sidebar-identity">
              <strong>${sidebarName}</strong>
              <span dir="ltr">${sidebarEmail}</span>
            </div>
            ${hasLocalAccount
              ? `<button class="account-logout-button" id="demo-logout" type="button" aria-label="تسجيل الخروج" title="تسجيل الخروج">${headerAccountIcons.accountLogout}</button>`
              : ""}
          </div>
          <nav class="account-navigation" aria-label="أقسام الحساب">
            <a class="account-navigation-link" href="${localPage("account")}">
              ${headerAccountIcons.account}<span>حسابي</span>
            </a>
            <a class="account-navigation-link is-active" href="${localPage("orders")}" aria-current="page">
              ${headerAccountIcons.orders}<span>طلباتي</span>
            </a>
            <a class="account-navigation-link" href="${localPage("reviews")}">
              ${headerAccountIcons.reviews}<span>تقييماتي</span>
            </a>
            <a class="account-navigation-link" href="${localPage("addresses")}">
              ${headerAccountIcons.addresses}<span>عناويني</span>
            </a>
          </nav>
          <p class="account-sidebar-note">الطلبات غير متصلة بحساب WAQT في هذه النسخة المحلية.</p>
        </aside>

        <div class="account-main-column">
          <section class="orders-content" aria-labelledby="orders-page-title">
            <h1 id="orders-page-title">طلباتي</h1>
            <div class="orders-table-wrap">
              <div class="orders-table" role="table" aria-label="قائمة الطلبات">
                <div class="orders-table-header" role="row">
                  <div class="orders-table-heading" role="columnheader">الطلب</div>
                  <div class="orders-table-heading" role="columnheader">التاريخ</div>
                  <div class="orders-table-heading" role="columnheader">الدفع</div>
                  <div class="orders-table-heading" role="columnheader">حالة الطلب</div>
                  <div class="orders-table-heading" role="columnheader">الشحن</div>
                  <div class="orders-table-heading" role="columnheader">المجموع</div>
                </div>
                <div class="orders-empty-state" role="row">
                  <div role="cell" aria-colspan="6">
                    <p role="status">لا توجد طلبات محفوظة في النسخة التجريبية المحلية. لا يتصل هذا الموقع بسجل طلبات WAQT.</p>
                  </div>
                </div>
              </div>
            </div>
            ${loginLinks}
          </section>
        </div>
      </div>
    </section>`;
}

function reviewsPage() {
  let account = null;
  try {
    account = JSON.parse(sessionStorage.getItem("waqt-demo-account") || "null");
  } catch {}

  const hasLocalAccount = Boolean(account && typeof account === "object");
  const sidebarName = escapeHtml(account?.name || "حسابي");
  const sidebarEmail = escapeHtml(account?.email || "سجّل الدخول لإدارة بياناتك");
  const loginLinks = hasLocalAccount
    ? ""
    : `<div class="account-guest-actions">
        <a class="btn" href="${localPage("login")}">تسجيل الدخول التجريبي</a>
        <a class="btn btn-outline" href="${localPage("register")}">إنشاء ملف تجريبي</a>
      </div>`;

  return `
    <section class="reviews-page" aria-labelledby="reviews-page-title">
      <div class="account-shell">
        <aside class="account-sidebar" aria-label="قائمة الحساب">
          <div class="account-sidebar-profile">
            <div class="account-sidebar-identity">
              <strong>${sidebarName}</strong>
              <span dir="ltr">${sidebarEmail}</span>
            </div>
            ${hasLocalAccount
              ? `<button class="account-logout-button" id="demo-logout" type="button" aria-label="تسجيل الخروج" title="تسجيل الخروج">${headerAccountIcons.accountLogout}</button>`
              : ""}
          </div>
          <nav class="account-navigation" aria-label="أقسام الحساب">
            <a class="account-navigation-link" href="${localPage("account")}">
              ${headerAccountIcons.account}<span>حسابي</span>
            </a>
            <a class="account-navigation-link" href="${localPage("orders")}">
              ${headerAccountIcons.orders}<span>طلباتي</span>
            </a>
            <a class="account-navigation-link is-active" href="${localPage("reviews")}" aria-current="page">
              ${headerAccountIcons.reviews}<span>تقييماتي</span>
            </a>
            <a class="account-navigation-link" href="${localPage("addresses")}">
              ${headerAccountIcons.addresses}<span>عناويني</span>
            </a>
          </nav>
        </aside>

        <div class="account-main-column">
          <section class="reviews-content" aria-labelledby="reviews-page-title">
            <h1 id="reviews-page-title">تقييماتي وآرائي</h1>
            <div class="reviews-empty-card">
              <div class="reviews-empty-icon" aria-hidden="true">
                <svg viewBox="0 0 66 66" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M39.8682 17.655H49.4175C49.8468 17.655 50.2719 17.7396 50.6686 17.9039C51.0652 18.0682 51.4256 18.309 51.7291 18.6125C52.0327 18.9161 52.2735 19.2765 52.4378 19.6731C52.602 20.0697 52.6866 20.4948 52.6866 20.9241V54.6563C52.6866 55.0856 52.602 55.5107 52.4378 55.9073C52.2735 56.3039 52.0327 56.6643 51.7291 56.9679C51.4256 57.2714 51.0652 57.5122 50.6686 57.6765C50.2719 57.8408 49.8468 57.9253 49.4175 57.9253H39.8682V17.7066V17.655Z" fill="#75869B"></path>
                  <path d="M39.8682 53.9447V57.8944H49.4175C50.2792 57.8944 51.1061 57.5543 51.7182 56.9479C52.3304 56.3415 52.6784 55.5179 52.6866 54.6563V38.476C52.6877 37.273 52.338 36.0958 51.6805 35.0885C51.023 34.0811 50.0861 33.2873 48.9844 32.8041L42.0854 29.7722L39.8682 53.9447Z" fill="#5F738C"></path>
                  <path d="M16.5825 17.655H42.0854V56.0485C42.0854 56.2926 42.0369 56.5344 41.9429 56.7597C41.8488 56.985 41.711 57.1894 41.5374 57.3611C41.3638 57.5328 41.1579 57.6683 40.9315 57.7599C40.7052 57.8514 40.4629 57.8971 40.2188 57.8944H16.5825C15.7209 57.8944 14.894 57.5543 14.2818 56.9479C13.6696 56.3415 13.3216 55.5179 13.3135 54.6563V20.9138C13.3162 20.0486 13.6618 19.2197 14.2746 18.6089C14.8874 17.998 15.7173 17.655 16.5825 17.655Z" fill="#DFE8F4"></path>
                  <path d="M42.0753 29.7722L35.1865 22.8732L31.9381 29.401L23.6675 30.2879L42.0753 48.706V29.7722Z" fill="#CCD8E5"></path>
                  <path d="M26.6788 31.3809C24.78 31.0922 23.0499 30.1258 21.8082 28.6605C20.5666 27.1951 19.8973 25.3299 19.9241 23.4094V23.2031C19.9241 22.8667 20.0578 22.5441 20.2956 22.3062C20.5335 22.0683 20.8561 21.9347 21.1926 21.9347C21.529 21.9347 21.8516 22.0683 22.0895 22.3062C22.3274 22.5441 22.461 22.8667 22.461 23.2031V23.4403C22.4403 24.7673 22.9095 26.0554 23.779 27.0581C24.6485 28.0608 25.8572 28.7077 27.1738 28.875C27.8972 28.9482 28.628 28.8696 29.3194 28.6444C30.0108 28.4192 30.6476 28.0522 31.1891 27.567C31.7306 27.0818 32.165 26.4889 32.4644 25.8263C32.7639 25.1637 32.9218 24.4459 32.9282 23.7188V23.2031C32.9282 22.8667 33.0618 22.5441 33.2997 22.3062C33.5376 22.0683 33.8602 21.9347 34.1966 21.9347C34.534 21.9347 34.8577 22.068 35.0972 22.3056C35.3367 22.5432 35.4726 22.8658 35.4754 23.2031V23.7188C35.4672 24.8217 35.2247 25.9103 34.7641 26.9124C34.3035 27.9146 33.6352 28.8075 32.8035 29.5319C31.9719 30.2563 30.9958 30.7958 29.9399 31.1146C28.884 31.4333 27.7724 31.5241 26.6788 31.3809Z" fill="white"></path>
                  <path d="M34.3303 8.10559C36.3909 8.11103 38.3655 8.932 39.8225 10.389C41.2795 11.8461 42.1005 13.8207 42.1059 15.8812V17.6343H39.5588V15.8812C39.4989 14.5334 38.9214 13.2606 37.9464 12.328C36.9715 11.3954 35.6743 10.8748 34.3252 10.8748C32.976 10.8748 31.6788 11.3954 30.7039 12.328C29.729 13.2606 29.1514 14.5334 29.0916 15.8812V17.6343H26.5547V15.8812C26.5574 13.8198 27.3775 11.8437 28.8351 10.386C30.2928 8.92841 32.2689 8.10832 34.3303 8.10559Z" fill="#75869B"></path>
                  <path d="M29.0916 16.2113H26.5547V17.6344H29.0916V16.2113Z" fill="#5F738C"></path>
                  <path d="M42.0955 16.2113H39.5586V17.6344H42.0955V16.2113Z" fill="#5F738C"></path>
                  <path d="M28.1534 38.7131L27.7202 39.1462L27.2768 38.7131C26.956 38.3919 26.575 38.1371 26.1556 37.9633C25.7362 37.7895 25.2867 37.7 24.8327 37.7C24.3788 37.7 23.9292 37.7895 23.5099 37.9633C23.0905 38.1371 22.7095 38.3919 22.3887 38.7131C22.0678 39.033 21.8133 39.4132 21.6396 39.8317C21.4659 40.2502 21.3765 40.6989 21.3765 41.152C21.3765 41.6051 21.4659 42.0538 21.6396 42.4723C21.8133 42.8908 22.0678 43.2709 22.3887 43.5909L22.8321 44.0343L27.2768 48.4687C27.3336 48.5276 27.4016 48.5745 27.4769 48.6066C27.5522 48.6386 27.6332 48.6551 27.7151 48.6551C27.7969 48.6551 27.8779 48.6386 27.9532 48.6066C28.0285 48.5745 28.0966 48.5276 28.1534 48.4687L32.598 44.024L33.0415 43.5806C33.3623 43.2606 33.6169 42.8805 33.7906 42.462C33.9643 42.0435 34.0537 41.5948 34.0537 41.1417C34.0537 40.6885 33.9643 40.2399 33.7906 39.8214C33.6169 39.4029 33.3623 39.0227 33.0415 38.7028C32.72 38.3823 32.3384 38.1283 31.9187 37.9553C31.499 37.7824 31.0492 37.6939 30.5953 37.6948C30.1413 37.6958 29.692 37.7862 29.273 37.9609C28.854 38.1356 28.4735 38.3912 28.1534 38.7131Z" fill="#75869B"></path>
                </svg>
              </div>
              <div class="reviews-empty-copy">
                <h2>لم تضف أي تقييم حتى الآن!</h2>
                <p>يمكنك تقييم المنتجات التي اشتريتها من صفحة الطلبات!</p>
              </div>
              <a class="btn reviews-orders-link" href="${localPage("orders")}">إلى طلباتي</a>
            </div>
            ${loginLinks}
          </section>
        </div>
      </div>
    </section>`;
}

function saveDemoAccountSession(account, email) {
  let previousEmail;
  try {
    previousEmail = sessionStorage.getItem("waqt-demo-email");
  } catch {
    return false;
  }

  try {
    // Write the redundant email key first so the account key remains the final sign-in indicator.
    sessionStorage.setItem("waqt-demo-email", email);
    sessionStorage.setItem("waqt-demo-account", JSON.stringify(account));
    return true;
  } catch {
    try {
      if (previousEmail === null) sessionStorage.removeItem("waqt-demo-email");
      else sessionStorage.setItem("waqt-demo-email", previousEmail);
    } catch {}
    return false;
  }
}

function getDemoAddresses(email) {
  try {
    const allAddresses = JSON.parse(sessionStorage.getItem("waqt-demo-addresses") || "[]");
    if (!Array.isArray(allAddresses)) return [];
    const owner = String(email || "").trim().toLowerCase();
    return allAddresses.filter((address) => String(address.ownerEmail || "").toLowerCase() === owner);
  } catch {
    return [];
  }
}

function saveDemoAddresses(email, addresses) {
  let allAddresses;
  try {
    const raw = sessionStorage.getItem("waqt-demo-addresses");
    allAddresses = raw === null ? [] : JSON.parse(raw);
  } catch {
    return false;
  }
  if (!Array.isArray(allAddresses) || !Array.isArray(addresses)) return false;

  try {
    const owner = String(email || "").trim().toLowerCase();
    const otherAccounts = allAddresses.filter((address) => String(address.ownerEmail || "").toLowerCase() !== owner);
    sessionStorage.setItem("waqt-demo-addresses", JSON.stringify([
      ...otherAccounts,
      ...addresses.map((address) => ({ ...address, ownerEmail: owner })),
    ]));
    return true;
  } catch {
    return false;
  }
}

function addressesPage() {
  let account = null;
  try {
    account = JSON.parse(sessionStorage.getItem("waqt-demo-account") || "null");
  } catch {}

  const hasLocalAccount = Boolean(account && typeof account === "object");
  const name = escapeHtml(account?.name || "حسابي");
  const email = escapeHtml(account?.email || "");
  const addresses = hasLocalAccount ? getDemoAddresses(account.email) : [];
  const accountLinks = hasLocalAccount
    ? ""
    : `<div class="account-guest-actions">
        <a class="btn" href="${localPage("login")}">تسجيل الدخول التجريبي</a>
        <a class="btn btn-outline" href="${localPage("register")}">إنشاء ملف تجريبي</a>
      </div>`;
  const addressCards = addresses.map((address) => {
    const id = escapeHtml(address.id);
    const addressName = escapeHtml(address.name);
    const location = [address.country, address.governorate, address.city, address.district, address.details]
      .map((part) => String(part || "").trim())
      .filter(Boolean)
      .map(escapeHtml)
      .join("، ");
    const phone = escapeHtml(address.phone);
    return `<article class="address-card" data-address-card="${id}">
      <div class="address-card-heading">
        <div class="address-card-identity">
          <h2>${addressName}</h2>
          ${address.isDefault ? `<span class="address-default-badge">العنوان الافتراضي</span>` : ""}
        </div>
        <div class="address-card-actions">
          <button class="address-icon-button" type="button" data-address-delete="${id}" aria-label="حذف عنوان ${addressName}">
            <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 5.3h10l-.8 10.4a2 2 0 0 1-2 1.8H7.8a2 2 0 0 1-2-1.8L5 5.3ZM3.3 5.3h13.4M7 5.3V3.4c0-.5.4-.9.9-.9h4.2c.5 0 .9.4.9.9v1.9M8.3 8.5v5.7M11.7 8.5v5.7"></path></svg>
          </button>
          <button class="address-edit-button" type="button" data-address-edit="${id}">تعديل</button>
        </div>
      </div>
      <p class="address-location" dir="rtl">${location}</p>
      <p class="address-phone" dir="ltr">${phone}</p>
    </article>`;
  }).join("");

  return `
    <section class="account-page addresses-page" aria-labelledby="addresses-page-title">
      <div class="account-shell">
        <aside class="account-sidebar" aria-label="قائمة الحساب">
          <div class="account-sidebar-profile">
            <div class="account-sidebar-identity">
              <strong>${name}</strong>
              <span dir="ltr">${hasLocalAccount ? email : "سجّل الدخول لإدارة بياناتك"}</span>
            </div>
            ${hasLocalAccount
              ? `<button class="account-logout-button" id="demo-logout" type="button" aria-label="تسجيل الخروج" title="تسجيل الخروج">${headerAccountIcons.accountLogout}</button>`
              : ""}
          </div>
          <nav class="account-navigation" aria-label="أقسام الحساب">
            <a class="account-navigation-link" href="${localPage("account")}">${headerAccountIcons.account}<span>حسابي</span></a>
            <a class="account-navigation-link" href="${localPage("orders")}">${headerAccountIcons.orders}<span>طلباتي</span></a>
            <a class="account-navigation-link" href="${localPage("reviews")}">${headerAccountIcons.reviews}<span>تقييماتي</span></a>
            <a class="account-navigation-link is-active" href="${localPage("addresses")}" aria-current="page">${headerAccountIcons.addresses}<span>عناويني</span></a>
          </nav>
          <p class="account-sidebar-note">العناوين في هذه النسخة التجريبية تحفظ في جلسة المتصفح فقط.</p>
        </aside>

        <div class="account-main-column">
          <section class="account-details-card addresses-content" aria-labelledby="addresses-page-title">
            <div class="addresses-title-row">
              <h1 id="addresses-page-title">عناويني</h1>
              <button class="btn addresses-add-button" id="address-add" type="button" ${hasLocalAccount ? "" : "disabled"}>
                <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M10 3v14M3 10h14"></path></svg>
                إضافة عنوان جديد
              </button>
            </div>
            ${hasLocalAccount
              ? `<div class="addresses-list" id="addresses-list">${addressCards || `<div class="addresses-empty-state"><strong>لا توجد عناوين محفوظة</strong><p>أضف عنوانًا إلى الملف التجريبي لحفظه في جلسة هذا المتصفح.</p></div>`}</div>`
              : `<div class="addresses-empty-state"><strong>سجّل الدخول لعرض عناوينك</strong><p>هذه النسخة لا تتصل بحسابات WAQT الحقيقية.</p></div>`}
            <form class="address-form" id="address-form" data-address-id="" hidden>
              <div class="address-form-heading">
                <h2 id="address-form-title">إضافة عنوان جديد</h2>
                <p>احفظ بيانات العنوان في جلسة الملف التجريبي الحالية فقط.</p>
              </div>
              <div class="address-form-grid">
                <label class="address-field">الاسم الكامل<input name="name" type="text" autocomplete="name" required></label>
                <label class="address-field">رقم الهاتف<input name="phone" type="tel" inputmode="tel" autocomplete="tel" dir="ltr" required></label>
                <label class="address-field">الدولة<input name="country" type="text" autocomplete="country-name" required></label>
                <label class="address-field">المحافظة<input name="governorate" type="text" autocomplete="address-level1" required></label>
                <label class="address-field">المدينة / المركز<input name="city" type="text" autocomplete="address-level2" required></label>
                <label class="address-field">المنطقة / القرية<input name="district" type="text" autocomplete="address-level3"></label>
                <label class="address-field address-field-wide">العنوان بالتفصيل<input name="details" type="text" autocomplete="street-address" required></label>
              </div>
              <label class="address-default-option"><input name="isDefault" type="checkbox"> اجعل هذا العنوان افتراضيًا</label>
              <div class="address-form-actions">
                <button class="btn" type="submit">حفظ العنوان</button>
                <button class="btn btn-outline" id="address-cancel" type="button">إلغاء</button>
              </div>
            </form>
            <div class="address-delete-confirmation" id="address-delete-confirmation" role="group" aria-labelledby="address-delete-title" aria-describedby="address-delete-description" hidden>
              <h2 id="address-delete-title">حذف العنوان؟</h2>
              <p id="address-delete-description">سيتم حذف هذا العنوان من الملف التجريبي الحالي فقط.</p>
              <div class="address-delete-actions">
                <button class="address-delete-button" id="address-delete-confirm" type="button">حذف العنوان</button>
                <button class="btn btn-outline" id="address-delete-cancel" type="button">إلغاء</button>
              </div>
            </div>
            ${accountLinks}
            <p class="addresses-local-note">العناوين لا تُرسل إلى خادم أو إلى متجر WAQT في هذه النسخة المحلية.</p>
          </section>
        </div>
      </div>
    </section>`;
}
function checkoutPage() {
  const cart = getCart().map(item => ({ ...item, product: products.find(product => product.id === item.id) })).filter(item => item.product);
  const subtotal = cart.reduce((sum, item) => sum + item.qty * item.product.price, 0);
  const shippingQuote = getCheckoutShippingQuote(subtotal, cart.length > 0);
  let checkoutAccount = null;
  try { checkoutAccount = JSON.parse(sessionStorage.getItem("waqt-demo-account") || "null"); } catch {}
  const checkoutDraft = readCheckoutDraft();
  const addresses = getCheckoutAddressList();
  if (!addresses.length && checkoutDraft.address && typeof checkoutDraft.address === "object") addresses.push(checkoutDraft.address);
  const selectedId = checkoutDraftValue("addressId", "waqt-checkout-selected-address") || addresses.find(address => address.isDefault)?.id || addresses[0]?.id || "";
  const checkoutMethod = checkoutDraftValue("method", "waqt-checkout-method", "delivery");
  const sellerNotes = String(checkoutDraftValue("sellerNotes", "waqt-checkout-notes", ""));
  const couponCode = String(checkoutDraft.couponCode || "");
  const addressMarkup = addresses.length ? `<div class="checkout-address-list" role="radiogroup" aria-label="العناوين المحفوظة">${addresses.map(address => {
    const id = escapeHtml(address.id), name = escapeHtml(address.name), phone = escapeHtml(address.phone);
    const location = escapeHtml([address.country,address.governorate,address.city,address.district,address.details].filter(Boolean).join("، "));
    return `<article class="checkout-address-card ${id === escapeHtml(selectedId) ? "is-selected" : ""}" data-checkout-address-card="${id}"><label class="checkout-address-choice"><input type="radio" name="checkout-address" value="${id}" ${id === escapeHtml(selectedId) ? "checked" : ""}><span><strong>${name}</strong><span>${location}</span><bdi dir="ltr">${phone}</bdi></span></label><div class="checkout-address-actions"><button type="button" data-checkout-edit="${id}">تعديل</button><button type="button" data-checkout-delete="${id}" aria-label="حذف عنوان ${name}">حذف</button></div></article>`;
  }).join("")}</div>` : `<p class="checkout-address-empty">لا توجد عناوين محفوظة بعد. أضف عنوانًا للمتابعة.</p>`;
  const cartMarkup = cart.length ? cart.map(item => `<li class="checkout-summary-item"><img src="${productAsset(item.product.image)}" alt="${escapeHtml(item.product.name)}"><span><strong>${escapeHtml(item.product.name)}</strong><small>الكمية: ${new Intl.NumberFormat("ar-EG").format(item.qty)}</small></span><bdi>${arPrice(item.qty * item.product.price)}</bdi></li>`).join("") : `<li class="checkout-summary-empty">سلتك فارغة. <a href="${localPage("shop")}">تصفح المنتجات</a></li>`;
  return `<section class="checkout-details" aria-labelledby="checkout-title">
    <header class="checkout-heading"><div><span class="checkout-eyebrow">WAQT · وَقـت</span><h1 id="checkout-title">بيانات الطلب</h1></div><a class="checkout-back-link" href="${localPage("cart")}">ارجع إلى السلّة</a></header>
    <p class="checkout-local-notice">معاينة محلية فقط — لن يتم إرسال بيانات أو إنشاء طلب أو تحصيل مبلغ.</p>
    <div class="checkout-layout"><aside class="checkout-summary" aria-labelledby="checkout-summary-title"><h2 id="checkout-summary-title">ملخص الطلب</h2><ul class="checkout-summary-items">${cartMarkup}</ul><form class="checkout-coupon-form" id="checkout-coupon-form"><label for="checkout-coupon">كوبون الخصم</label><div><input id="checkout-coupon" name="coupon" type="text" placeholder="ادخل كوبون الخصم" autocomplete="off" value="${escapeHtml(couponCode)}"><button type="submit">تفعيل</button></div><p id="checkout-coupon-note" role="status" aria-live="polite">إدخال الكوبون للمعاينة فقط؛ لا يمكن التحقق منه محليًا.</p></form><div class="checkout-summary-line"><span>مجموع المنتجات</span><strong>${arPrice(subtotal)}</strong></div><div class="checkout-summary-line"><span>الشحن</span><strong id="checkout-shipping">${checkoutShippingLabel(shippingQuote)}</strong></div><div class="checkout-summary-line checkout-grand-total"><span>الإجمالي</span><strong id="checkout-grand-total">${shippingQuote.total === null ? "—" : arPrice(shippingQuote.total)}</strong></div><p class="checkout-summary-disclaimer" id="checkout-shipping-disclaimer">${shippingQuote.status === "priced" ? "تم احتساب رسوم الشحن في الإجمالي." : shippingQuote.status === "pickup" ? "رسوم الشحن عند الاستلام من المتجر: ٠ ج.م." : "سيتم تحديث الإجمالي بعد تحديد العنوان ومنطقة الشحن."}</p></aside><div class="checkout-main-column">
      <section class="checkout-section" aria-labelledby="checkout-address-title"><div class="checkout-section-heading"><div><span class="checkout-step-number">١</span><h2 id="checkout-address-title">عنوان التوصيل</h2></div><button class="checkout-add-address" id="checkout-add-address" type="button">＋ إضافة عنوان جديد</button></div>${addressMarkup}
        <form class="checkout-address-form" id="checkout-address-form" hidden><h3 id="checkout-address-form-title">إضافة عنوان</h3><div class="checkout-fields"><label class="checkout-field">الاسم الكامل<input name="name" autocomplete="name" required></label><label class="checkout-field">رقم الهاتف<input name="phone" type="tel" autocomplete="tel" required></label><label class="checkout-field">الدولة<input name="country" autocomplete="country-name" required></label><label class="checkout-field">المحافظة<input name="governorate" autocomplete="address-level1" required></label><label class="checkout-field">المدينة<input name="city" autocomplete="address-level2" required></label><label class="checkout-field">المنطقة<input name="district" autocomplete="address-level3"></label><label class="checkout-field checkout-field-wide">العنوان بالتفصيل<input name="details" autocomplete="street-address" required></label><label class="checkout-default-check"><input name="isDefault" type="checkbox"> تعيين كعنوان افتراضي</label></div><div class="checkout-form-actions"><button class="checkout-primary-button" type="submit">حفظ العنوان محليًا</button><button class="checkout-cancel-button" id="checkout-cancel-address" type="button">إلغاء</button></div></form>
      </section>
      <section class="checkout-section" aria-labelledby="checkout-method-title"><div class="checkout-section-heading"><div><span class="checkout-step-number">٢</span><h2 id="checkout-method-title">طريقة الاستلام</h2></div></div><div class="checkout-method-options" role="radiogroup" aria-label="اختيار طريقة الاستلام"><button type="button" role="radio" class="checkout-method-option ${checkoutMethod === "delivery" ? "is-selected" : ""}" data-checkout-method="delivery" aria-checked="${checkoutMethod === "delivery"}" tabindex="${checkoutMethod === "delivery" ? "0" : "-1"}"><span class="checkout-method-radio" aria-hidden="true"></span><span class="checkout-method-label">التوصيل</span></button><button type="button" role="radio" class="checkout-method-option ${checkoutMethod === "pickup" ? "is-selected" : ""}" data-checkout-method="pickup" aria-checked="${checkoutMethod === "pickup"}" tabindex="${checkoutMethod === "pickup" ? "0" : "-1"}"><span class="checkout-method-radio" aria-hidden="true"></span><span class="checkout-method-label">استلام من المتجر</span></button></div><p class="checkout-method-note" id="checkout-method-note" aria-live="polite">${checkoutMethod === "pickup" ? "تم اختيار الاستلام من المتجر للمعاينة؛ تفاصيل موقع الاستلام غير متاحة في النسخة المحلية." : "سيُستخدم العنوان المحدد للتوصيل."}</p></section>
      <section class="checkout-section checkout-notes-section"><label for="checkout-seller-notes">ملاحظات للبائع</label><textarea id="checkout-seller-notes" name="notes" placeholder="أدخل ملاحظاتك" rows="4">${escapeHtml(sellerNotes)}</textarea></section>
      <div class="checkout-continue-wrap"><button class="checkout-primary-button checkout-continue-button" id="checkout-continue" type="button" ${cart.length ? "" : "disabled"}>المتابعة إلى التوصيل <span aria-hidden="true">←</span></button><p id="checkout-status" class="checkout-status" role="status" aria-live="polite">${cart.length ? "أكمل بياناتك ثم تابع إلى خطوة التوصيل." : "المتابعة معطّلة حتى إضافة منتجات للسلة."}</p></div>
    </div></div>
  </section>`;
}


// ── Product-detail route templates ──
function productPage(p) {
  return `${crumbs(`<a href="${localPage("shop")}">المتجر</a> / ${p.name}`)}
    <section class="product-detail" aria-labelledby="product-title">
      <div class="gallery" aria-label="صور المنتج"><div class="thumbs" role="group" aria-label="اختر صورة">
        ${p.gallery.map((im, i) => `<button type="button" class="thumb ${!i ? "active" : ""}" data-image="${im}" aria-label="عرض صورة ${i + 1}" aria-pressed="${!i}"><img src="${productAsset(im)}" alt="" loading="lazy"></button>`).join("")}
      </div><div class="main-photo"><img id="main-product-image" src="${productAsset(p.gallery[0])}" alt="${p.name}" fetchpriority="high"></div></div>
      <div class="product-info"><span class="eyebrow">WAQT · مجموعة الساعات</span><h1 id="product-title" dir="ltr">${p.name}</h1><p class="rating" aria-label="لا توجد تقييمات منشورة">☆☆☆☆☆ &nbsp; ٠/٥ — لا توجد تقييمات</p>
        <div class="price-row"><span class="price">${arPrice(p.price)}</span><span class="old-price">${arPrice(p.old)}</span><span class="sale-badge sale-badge-inline">خصم</span></div>
        <p>${descriptions[p.id]}</p><div class="qty" aria-label="الكمية"><button type="button" data-qty="minus" aria-label="تقليل الكمية">−</button><span id="quantity" aria-live="polite">1</span><button type="button" data-qty="plus" aria-label="زيادة الكمية">+</button></div>
        <div class="buy-row"><button type="button" class="btn" data-add="${p.id}">أضف إلى السلة</button><button type="button" class="btn btn-outline" data-buy="${p.id}">أضف للسلة للمتابعة</button></div>
        <div class="product-description"><h2>وصف المنتج</h2><p>${p.desc}</p><strong>المميزات</strong><ul class="features">${p.features.map((f) => `<li>${f}</li>`).join("")}</ul><p>الأسعار بالجنيه المصري. قد تختلف درجات الألوان قليلًا حسب إعدادات الشاشة.</p></div>
      </div>
    </section>
    <section class="reviews" aria-labelledby="reviews-title"><h2 id="reviews-title">آراء العملاء</h2><div class="review-box"><strong>لا توجد تقييمات بعد</strong><p>إدارة التقييمات غير متصلة بخدمة خلفية في هذه النسخة المستقلة.</p></div></section>
    <section class="section"><div class="section-head"><h2>منتجات مشابهة</h2><a class="text-link" href="${localPage("shop")}">شاهد جميع المنتجات <span aria-hidden="true">←</span></a></div>${productGrid(products.filter((x) => x.id !== p.id).slice(0, 4))}</section>`;
}
function apRoyalProductPage(product) {
  const relatedProducts = ["rolex", "hublot", "casio", "ap-arabic"]
    .map((id) => products.find((item) => item.id === id))
    .filter(Boolean);
  const features = [
    "تصميم أنيق.",
    "ظهر شفاف.",
    "هيكل وسوار باللون الفضي.",
    "مينا متوفرة باللون الأسود أو الفضي.",
    "مؤشرات واضحة بتفاصيل فضية.",
    "قفل Double Lock علشان راحتك.",
    "مناسبة للإطلالات اليومية والكاجوال الأنيق.",
  ];

  return `
    ${crumbs(`<a href="${localPage("shop")}">متجر</a>`)}
    <section class="product-detail ap-royal-product-detail" aria-labelledby="product-title">
      <div class="gallery ap-royal-gallery" aria-label="صور المنتج">
        <button
          class="main-photo ap-royal-main-photo"
          type="button"
          data-product-image-zoom
          aria-label="مرر أو انقر للتكبير"
          aria-pressed="false"
        >
          <img
            id="main-product-image"
            src="${productAsset(product.gallery[0])}"
            alt="ساعة ${product.name}"
            fetchpriority="high"
          >
          <span class="ap-royal-zoom-hint" aria-hidden="true">مرر أو انقر للتكبير</span>
        </button>
        <div class="thumbs" role="group" aria-label="اختر صورة المنتج">
          ${product.gallery
            .map(
              (image, index) => `
                <button
                  class="thumb ${index === 0 ? "active" : ""}"
                  type="button"
                  data-image="${image}"
                  aria-label="عرض صورة ${index + 1}"
                  aria-pressed="${index === 0}"
                >
                  <img src="${productAsset(image)}" alt="" loading="lazy">
                </button>
              `,
            )
            .join("")}
        </div>
      </div>

      <div class="product-info ap-royal-product-info">
        <span class="sale-badge sale-badge-inline">خصم</span>
        <h1 id="product-title" dir="ltr">${product.name}</h1>
        ${productRatingMarkup()}
        <div class="price-row ap-royal-price-row">
          <span class="old-price">${arPrice(product.old)}</span>
          <span class="price">${arPrice(product.price)}</span>
        </div>

        <div class="qty ap-royal-quantity" aria-label="الكمية">
          <button type="button" data-qty="minus" aria-label="تقليل الكمية">−</button>
          <input
            id="quantity"
            type="number"
            min="1"
            step="1"
            value="1"
            inputmode="numeric"
            aria-label="الكمية المطلوبة"
          >
          <button type="button" data-qty="plus" aria-label="زيادة الكمية">+</button>
        </div>

        <div class="buy-row ap-royal-buy-row">
          <button class="btn" type="button" data-add="${product.id}">أضف إلى السلَّة</button>
          <button class="btn btn-outline" type="button" data-buy="${product.id}">اشتري الآن</button>
        </div>
      </div>
    </section>

    <section class="ap-royal-description" id="description" aria-labelledby="ap-royal-description-title">
      <div class="ap-royal-description-tab">
        <h2 id="ap-royal-description-title">وصف المنتج</h2>
      </div>
      <div class="ap-royal-description-content">
        <div class="ap-royal-description-copy">
          <h3>${product.name}</h3>
          <p>تصميم جريء يجمع بين الأناقة والطابع العصري.</p>
          <p>تتميز الساعة بهيكل فضي بتفاصيل هندسية واضحة، وسوار معدني متناسق، ومينا بنقشة مربعات تضيف عمقًا وتميزًا للتصميم.</p>
          <p>المميزات:</p>
          <ul class="features">
            ${features.map((feature) => `<li>${feature}</li>`).join("")}
          </ul>
        </div>
      </div>
    </section>

    <section class="ap-royal-reviews" aria-labelledby="ap-royal-reviews-title">
      <div class="ap-royal-section-heading">
        <h2 id="ap-royal-reviews-title">تقييماتي وآرائي</h2>
      </div>
      <div class="ap-royal-review-layout">
        <article class="ap-royal-review-card" aria-label="ملخص التقييمات">
          <h3>التقييم الإجمالي</h3>
          <div class="ap-royal-review-summary">
            <strong>٠</strong>
            <div>
              <span class="ap-royal-review-stars" aria-hidden="true">☆☆☆☆☆</span>
              <p>لا توجد تقييمات</p>
            </div>
          </div>
          <div class="ap-royal-rating-breakdown" aria-label="توزيع التقييمات">
            ${["٥", "٤", "٣", "٢", "١"]
              .map(
                (rating) => `
                  <div class="ap-royal-rating-row">
                    <span>${rating}</span>
                    <span class="ap-royal-rating-stars" aria-hidden="true">★★★★★</span>
                    <span class="ap-royal-rating-track" aria-hidden="true"><span></span></span>
                    <span>٠</span>
                  </div>
                `,
              )
              .join("")}
          </div>
          <hr>
          <div class="ap-royal-review-help">
            <h3>كيف أرى هذا المنتج؟</h3>
            <p>إذا قمت مؤخرًا بعملية شراء من متجري، يمكنك تقييم طلبياتك الأخيرة</p>
          </div>
        </article>
        <p class="ap-royal-no-reviews">لا توجد لك تقييمات بعد!</p>
      </div>
    </section>

    <section class="section ap-royal-related" aria-labelledby="ap-royal-related-title">
      <div class="section-head">
        <h2 id="ap-royal-related-title">منتجات مشابهة</h2>
        <a class="text-link" href="${localPage("shop")}">شاهد جميع المنتجات <span aria-hidden="true">←</span></a>
      </div>
      ${productGrid(relatedProducts)}
    </section>

    ${productDesktopStickyMarkup(product, "ap-royal")}
    <div class="ap-royal-product-sticky ap-royal-product-sticky--mobile" aria-label="شراء ${product.name}">
      <div class="ap-royal-mobile-sticky-info">
        <strong>${product.name}</strong>
        <span>${arPrice(product.price)}</span>
      </div>
      <div class="ap-royal-mobile-sticky-actions">
        <button class="btn btn-outline" type="button" data-add="${product.id}">أضف</button>
        <button class="btn" type="button" data-buy="${product.id}">اشتري الآن</button>
      </div>
    </div>
  `;
}

function carbonProductPage(product) {
  const relatedProducts = ["rolex", "ap-royal", "hublot", "casio"]
    .map((id) => products.find((item) => item.id === id))
    .filter(Boolean);
  const features = [
    "تصميم أسود بالكامل.",
    "مينا بأرقام عربية.",
    "سوار معدني متناسق مع الهيكل.",
    "تصميم عصري بطابع Minimalist.",
    "مناسبة للاستخدام اليومي والإطلالات الكاجوال.",
  ];

  return `
    ${crumbs(`<a href="${localPage("shop")}">متجر</a>`)}
    <section class="product-detail carbon-product-detail" aria-labelledby="product-title">
      <div class="gallery carbon-gallery" aria-label="صور المنتج">
        <button
          class="main-photo carbon-main-photo"
          type="button"
          data-product-image-zoom
          aria-label="مرر أو انقر للتكبير"
          aria-pressed="false"
        >
          <img
            id="main-product-image"
            src="${productAsset(product.gallery[0])}"
            alt="ساعة ${product.name}"
            fetchpriority="high"
          >
          <span class="carbon-zoom-hint" aria-hidden="true">مرر أو انقر للتكبير</span>
        </button>
        <div class="thumbs" role="group" aria-label="اختر صورة المنتج">
          ${product.gallery
            .map(
              (image, index) => `
                <button
                  class="thumb ${index === 0 ? "active" : ""}"
                  type="button"
                  data-image="${image}"
                  aria-label="عرض صورة ${index + 1}"
                  aria-pressed="${index === 0}"
                >
                  <img src="${productAsset(image)}" alt="" loading="lazy">
                </button>
              `,
            )
            .join("")}
        </div>
      </div>

      <div class="product-info carbon-product-info">
        <span class="sale-badge sale-badge-inline">خصم</span>
        <h1 id="product-title" dir="ltr">${product.name}</h1>
        ${productRatingMarkup()}
        <div class="price-row carbon-price-row">
          <span class="old-price">${arPrice(product.old)}</span>
          <span class="price">${arPrice(product.price)}</span>
        </div>

        <div class="qty carbon-quantity" aria-label="الكمية">
          <button type="button" data-qty="minus" aria-label="تقليل الكمية">−</button>
          <input
            id="quantity"
            type="number"
            min="1"
            step="1"
            value="1"
            inputmode="numeric"
            aria-label="الكمية المطلوبة"
          >
          <button type="button" data-qty="plus" aria-label="زيادة الكمية">+</button>
        </div>

        <div class="buy-row carbon-buy-row">
          <button class="btn" type="button" data-add="${product.id}">أضف إلى السلَّة</button>
          <button class="btn btn-outline" type="button" data-buy="${product.id}">اشتري الآن</button>
        </div>
      </div>
    </section>

    <section class="carbon-description" id="description" aria-labelledby="carbon-description-title">
      <div class="carbon-description-tab">
        <h2 id="carbon-description-title">وصف المنتج</h2>
      </div>
      <div class="carbon-description-content">
        <div class="carbon-description-copy">
          <h3>${product.name}</h3>
          <p>الأناقة في التفاصيل، والتميز في البساطة.</p>
          <p>ساعة بتصميم أسود بالكامل، تجمع بين الهيكل الهندسي المميز والمينا الداكنة ذات الأرقام العربية، لتقدم إطلالة عصرية تناسب محبي التصميمات المختلفة.</p>
          <p>المميزات:</p>
          <ul class="features">
            ${features.map((feature) => `<li>${feature}</li>`).join("")}
          </ul>
        </div>
      </div>
    </section>

    <section class="carbon-reviews" aria-labelledby="carbon-reviews-title">
      <div class="carbon-section-heading">
        <h2 id="carbon-reviews-title">تقييماتي وآرائي</h2>
      </div>
      <div class="carbon-review-layout">
        <article class="carbon-review-card" aria-label="ملخص التقييمات">
          <h3>التقييم الإجمالي</h3>
          <div class="carbon-review-summary">
            <strong>٠</strong>
            <div>
              <span class="carbon-review-stars" aria-hidden="true">☆☆☆☆☆</span>
              <p>لا توجد تقييمات</p>
            </div>
          </div>
          <div class="carbon-rating-breakdown" aria-label="توزيع التقييمات">
            ${["٥", "٤", "٣", "٢", "١"]
              .map(
                (rating) => `
                  <div class="carbon-rating-row">
                    <span>${rating}</span>
                    <span class="carbon-rating-stars" aria-hidden="true">★★★★★</span>
                    <span class="carbon-rating-track" aria-hidden="true"><span></span></span>
                    <span>٠</span>
                  </div>
                `,
              )
              .join("")}
          </div>
          <hr>
          <div class="carbon-review-help">
            <h3>كيف أرى هذا المنتج؟</h3>
            <p>إذا قمت مؤخرًا بعملية شراء من متجري، يمكنك تقييم طلبياتك الأخيرة</p>
          </div>
        </article>
        <p class="carbon-no-reviews">لا توجد لك تقييمات بعد!</p>
      </div>
    </section>

    <section class="section carbon-related" aria-labelledby="carbon-related-title">
      <div class="section-head">
        <h2 id="carbon-related-title">منتجات مشابهة</h2>
        <a class="text-link" href="${localPage("shop")}">شاهد جميع المنتجات <span aria-hidden="true">←</span></a>
      </div>
      ${productGrid(relatedProducts)}
    </section>

    ${productDesktopStickyMarkup(product, "carbon")}

    <div class="carbon-product-sticky carbon-product-sticky--mobile" aria-label="شراء ${product.name}">
      <div class="carbon-mobile-sticky-info">
        <strong>${product.name}</strong>
        <span>${arPrice(product.price)}</span>
      </div>
      <div class="carbon-mobile-sticky-actions">
        <button class="btn btn-outline" type="button" data-add="${product.id}">أضف</button>
        <button class="btn" type="button" data-buy="${product.id}">اشتري الآن</button>
      </div>
    </div>
  `;
}


function casioProductPage(product) {
  const relatedProducts = ["rolex", "ap-royal", "hublot", "ap-arabic"]
    .map((id) => products.find((item) => item.id === id))
    .filter(Boolean);
  const features = [
    "تصميم كلاسيكي بحواف دائرية.",
    "سوار معدني.",
    "متوفرة بمينا سوداء أو فضية.",
    "مؤشرات واضحة بتصميم بسيط.",
    "مناسبة للإطلالات اليومية والكاجوال الأنيق.",
  ];

  return `
    ${crumbs(`<a href="${localPage("shop")}">متجر</a>`)}
    <section class="product-detail casio-product-detail" aria-labelledby="product-title">
      <div class="gallery casio-gallery" aria-label="صور المنتج">
        <button
          class="main-photo casio-main-photo"
          type="button"
          data-product-image-zoom
          aria-label="مرر أو انقر للتكبير"
          aria-pressed="false"
        >
          <img
            id="main-product-image"
            src="${productAsset(product.gallery[0])}"
            alt="ساعة ${product.name}"
            fetchpriority="high"
          >
          <span class="casio-zoom-hint" aria-hidden="true">مرر أو انقر للتكبير</span>
        </button>
        <div class="thumbs" role="group" aria-label="اختر صورة المنتج">
          ${product.gallery
            .map(
              (image, index) => `
                <button
                  class="thumb ${index === 0 ? "active" : ""}"
                  type="button"
                  data-image="${image}"
                  aria-label="عرض صورة ${index + 1}"
                  aria-pressed="${index === 0}"
                >
                  <img src="${productAsset(image)}" alt="" loading="lazy">
                </button>
              `,
            )
            .join("")}
        </div>
      </div>

      <div class="product-info casio-product-info">
        <span class="sale-badge sale-badge-inline">خصم</span>
        <h1 id="product-title" dir="ltr">${product.name}</h1>
        ${productRatingMarkup()}
        <div class="price-row casio-price-row">
          <span class="old-price">${arPrice(product.old)}</span>
          <span class="price">${arPrice(product.price)}</span>
        </div>

        <div class="qty casio-quantity" aria-label="الكمية">
          <button type="button" data-qty="minus" aria-label="تقليل الكمية">−</button>
          <input
            id="quantity"
            type="number"
            min="1"
            step="1"
            value="1"
            inputmode="numeric"
            aria-label="الكمية المطلوبة"
          >
          <button type="button" data-qty="plus" aria-label="زيادة الكمية">+</button>
        </div>

        <div class="buy-row casio-buy-row">
          <button class="btn" type="button" data-add="${product.id}">أضف إلى السلَّة</button>
          <button class="btn btn-outline" type="button" data-buy="${product.id}">اشتري الآن</button>
        </div>
      </div>
    </section>

    <section class="casio-description" id="description" aria-labelledby="casio-description-title">
      <div class="casio-description-tab">
        <h2 id="casio-description-title">وصف المنتج</h2>
      </div>
      <div class="casio-description-content">
        <div class="casio-description-copy">
          <h3>${product.name}</h3>
          <p>أناقة بسيطة تناسب كل يوم.</p>
          <p>ساعة بتصميم كلاسيكي يجمع بين الهيكل ذي الحواف الدائرية والسوار المعدني الأنيق، مع مينا واضحة بتفاصيل متناسقة تمنح الساعة مظهرًا عصريًا وسهل التنسيق.</p>
          <p>المميزات:</p>
          <ul class="features">
            ${features.map((feature) => `<li>${feature}</li>`).join("")}
          </ul>
        </div>
      </div>
    </section>

    <section class="casio-reviews" aria-labelledby="casio-reviews-title">
      <div class="casio-section-heading">
        <h2 id="casio-reviews-title">تقييماتي وآرائي</h2>
      </div>
      <div class="casio-review-layout">
        <article class="casio-review-card" aria-label="ملخص التقييمات">
          <h3>التقييم الإجمالي</h3>
          <div class="casio-review-summary">
            <strong>٠</strong>
            <div>
              <span class="casio-review-stars" aria-hidden="true">☆☆☆☆☆</span>
              <p>لا توجد تقييمات</p>
            </div>
          </div>
          <div class="casio-rating-breakdown" aria-label="توزيع التقييمات">
            ${["٥", "٤", "٣", "٢", "١"]
              .map(
                (rating) => `
                  <div class="casio-rating-row">
                    <span>${rating}</span>
                    <span class="casio-rating-stars" aria-hidden="true">★★★★★</span>
                    <span class="casio-rating-track" aria-hidden="true"><span></span></span>
                    <span>٠</span>
                  </div>
                `,
              )
              .join("")}
          </div>
          <hr>
          <div class="casio-review-help">
            <h3>كيف أرى هذا المنتج؟</h3>
            <p>إذا قمت مؤخرًا بعملية شراء من متجري، يمكنك تقييم طلبياتك الأخيرة</p>
          </div>
        </article>
        <p class="casio-no-reviews">لا توجد لك تقييمات بعد!</p>
      </div>
    </section>

    <section class="section casio-related" aria-labelledby="casio-related-title">
      <div class="section-head">
        <h2 id="casio-related-title">منتجات مشابهة</h2>
        <a class="text-link" href="${localPage("shop")}">شاهد جميع المنتجات <span aria-hidden="true">←</span></a>
      </div>
      ${productGrid(relatedProducts)}
    </section>

    ${productDesktopStickyMarkup(product, "casio")}

    <div class="casio-product-sticky casio-product-sticky--mobile" aria-label="شراء ${product.name}">
      <div class="casio-mobile-sticky-info">
        <strong>${product.name}</strong>
        <span>${arPrice(product.price)}</span>
      </div>
      <div class="casio-mobile-sticky-actions">
        <button class="btn btn-outline" type="button" data-add="${product.id}">أضف</button>
        <button class="btn" type="button" data-buy="${product.id}">اشتري الآن</button>
      </div>
    </div>
  `;
}



function rolexProductPage(product) {
  const relatedProducts = ["ap-royal", "hublot", "casio", "ap-arabic"]
    .map((id) => products.find((item) => item.id === id))
    .filter(Boolean);
  const designDetails = [
    ["لون الهيكل والسوار:", "فضي."],
    ["لون المينا:", "أسود - أبيض."],
    ["تصميم السوار:", "معدني."],
    ["تصميم المينا:", "مؤشرات ساعات واضحة بتفاصيل فضية."],
    ["الأسلوب:", "كلاسيكي وعصري."],
  ];

  return `
    ${crumbs(`<a href="${localPage("shop")}">متجر</a>`)}
    <section class="product-detail rolex-product-detail" aria-labelledby="product-title">
      <div class="gallery rolex-gallery" aria-label="صور المنتج">
        <button
          class="main-photo rolex-main-photo"
          type="button"
          data-product-image-zoom
          aria-label="مرر أو انقر للتكبير"
          aria-pressed="false"
        >
          <img
            id="main-product-image"
            src="${productAsset(product.gallery[0])}"
            alt="ساعة ${product.name}"
            fetchpriority="high"
          >
          <span class="rolex-zoom-hint" aria-hidden="true">مرر أو انقر للتكبير</span>
        </button>
        <div class="thumbs" role="group" aria-label="اختر صورة المنتج">
          ${product.gallery
            .map(
              (image, index) => `
                <button
                  class="thumb ${index === 0 ? "active" : ""}"
                  type="button"
                  data-image="${image}"
                  aria-label="عرض صورة ${index + 1}"
                  aria-pressed="${index === 0}"
                >
                  <img src="${productAsset(image)}" alt="" loading="lazy">
                </button>
              `,
            )
            .join("")}
        </div>
      </div>

      <div class="product-info rolex-product-info">
        <span class="sale-badge sale-badge-inline">خصم</span>
        <h1 id="product-title" dir="ltr">${product.name}</h1>
        ${productRatingMarkup()}
        <div class="price-row rolex-price-row">
          <span class="old-price">${arPrice(product.old)}</span>
          <span class="price">${arPrice(product.price)}</span>
        </div>

        <div class="qty rolex-quantity" aria-label="الكمية">
          <button type="button" data-qty="minus" aria-label="تقليل الكمية">−</button>
          <input
            id="quantity"
            type="number"
            min="1"
            step="1"
            value="1"
            inputmode="numeric"
            aria-label="الكمية المطلوبة"
          >
          <button type="button" data-qty="plus" aria-label="زيادة الكمية">+</button>
        </div>

        <div class="buy-row rolex-buy-row">
          <button class="btn" type="button" data-add="${product.id}">أضف إلى السلَّة</button>
          <button class="btn btn-outline" type="button" data-buy="${product.id}">اشتري الآن</button>
        </div>
      </div>
    </section>

    <section class="rolex-description" id="description" aria-labelledby="rolex-description-title">
      <div class="rolex-description-tab">
        <h2 id="rolex-description-title">وصف المنتج</h2>
      </div>
      <div class="rolex-description-content">
        <div class="rolex-description-copy">
          <h3>${product.name}</h3>
          <p>ساعة بتصميم كلاسيكي أنيق يجمع بين التفاصيل البسيطة والمظهر العصري، لتكون اختيارًا مناسبًا للإطلالات اليومية والمناسبات المختلفة.</p>
          <p>تفاصيل التصميم:</p>
          <ul class="features">
            ${designDetails.map(([label, value]) => `<li><strong>${label}</strong> ${value}</li>`).join("")}
          </ul>
          <p>قطعة مناسبة للرجل الذي يفضل الأناقة الهادئة والتصميم الذي يسهل تنسيقه مع مختلف الإطلالات.</p>
        </div>
      </div>
    </section>

    <section class="rolex-reviews" aria-labelledby="rolex-reviews-title">
      <div class="rolex-section-heading">
        <h2 id="rolex-reviews-title">تقييماتي وآرائي</h2>
      </div>
      <div class="rolex-review-layout">
        <article class="rolex-review-card" aria-label="ملخص التقييمات">
          <h3>التقييم الإجمالي</h3>
          <div class="rolex-review-summary">
            <strong>٠</strong>
            <div>
              <span class="rolex-review-stars" aria-hidden="true">☆☆☆☆☆</span>
              <p>لا توجد تقييمات</p>
            </div>
          </div>
          <div class="rolex-rating-breakdown" aria-label="توزيع التقييمات">
            ${["٥", "٤", "٣", "٢", "١"]
              .map(
                (rating) => `
                  <div class="rolex-rating-row">
                    <span>${rating}</span>
                    <span class="rolex-rating-stars" aria-hidden="true">★★★★★</span>
                    <span class="rolex-rating-track" aria-hidden="true"><span></span></span>
                    <span>٠</span>
                  </div>
                `,
              )
              .join("")}
          </div>
          <hr>
          <div class="rolex-review-help">
            <h3>كيف أرى هذا المنتج؟</h3>
            <p>إذا قمت مؤخرًا بعملية شراء من متجري، يمكنك تقييم طلبياتك الأخيرة</p>
          </div>
        </article>
        <p class="rolex-no-reviews">لا توجد لك تقييمات بعد!</p>
      </div>
    </section>

    <section class="section rolex-related" aria-labelledby="rolex-related-title">
      <div class="section-head">
        <h2 id="rolex-related-title">منتجات مشابهة</h2>
        <a class="text-link" href="${localPage("shop")}">شاهد جميع المنتجات <span aria-hidden="true">←</span></a>
      </div>
      ${productGrid(relatedProducts)}
    </section>

    ${productDesktopStickyMarkup(product, "rolex")}

    <div class="rolex-product-sticky rolex-product-sticky--mobile" aria-label="شراء ${product.name}">
      <div class="rolex-mobile-sticky-info">
        <strong>${product.name}</strong>
        <span>${arPrice(product.price)}</span>
      </div>
      <div class="rolex-mobile-sticky-actions">
        <button class="btn btn-outline" type="button" data-add="${product.id}">أضف</button>
        <button class="btn" type="button" data-buy="${product.id}">اشتري الآن</button>
      </div>
    </div>
  `;
}


function hublotProductPage(product) {
  const relatedProducts = ["rolex", "ap-royal", "casio", "ap-arabic"]
    .map((id) => products.find((item) => item.id === id))
    .filter(Boolean);
  const features = [
    "تصميم رياضي عصري.",
    "سوار معدني.",
    "مينا متعددة التفاصيل.",
    "متوفرة بألوان مختلفة حسب التوفر.",
    "مناسبة لمحبي الساعات ذات التصميم الملفت.",
  ];

  return `
    ${crumbs(`<a href="${localPage("shop")}">متجر</a>`)}
    <section class="product-detail hublot-product-detail" aria-labelledby="product-title">
      <div class="gallery hublot-gallery" aria-label="صور المنتج">
        <button
          class="main-photo hublot-main-photo"
          type="button"
          data-product-image-zoom
          aria-label="مرر أو انقر للتكبير"
          aria-pressed="false"
        >
          <img
            id="main-product-image"
            src="${productAsset(product.gallery[0])}"
            alt="ساعة ${product.name}"
            fetchpriority="high"
          >
          <span class="hublot-zoom-hint" aria-hidden="true">مرر أو انقر للتكبير</span>
        </button>
        <div class="thumbs" role="group" aria-label="اختر صورة المنتج">
          ${product.gallery
            .map(
              (image, index) => `
                <button
                  class="thumb ${index === 0 ? "active" : ""}"
                  type="button"
                  data-image="${image}"
                  aria-label="عرض صورة ${index + 1}"
                  aria-pressed="${index === 0}"
                >
                  <img src="${productAsset(image)}" alt="" loading="lazy">
                </button>
              `,
            )
            .join("")}
        </div>
      </div>

      <div class="product-info hublot-product-info">
        <span class="sale-badge sale-badge-inline">خصم</span>
        <h1 id="product-title" dir="ltr">${product.name}</h1>
        ${productRatingMarkup()}
        <div class="price-row hublot-price-row">
          <span class="old-price">${arPrice(product.old)}</span>
          <span class="price">${arPrice(product.price)}</span>
        </div>

        <div class="qty hublot-quantity" aria-label="الكمية">
          <button type="button" data-qty="minus" aria-label="تقليل الكمية">−</button>
          <input
            id="quantity"
            type="number"
            min="1"
            step="1"
            value="1"
            inputmode="numeric"
            aria-label="الكمية المطلوبة"
          >
          <button type="button" data-qty="plus" aria-label="زيادة الكمية">+</button>
        </div>

        <div class="buy-row hublot-buy-row">
          <button class="btn" type="button" data-add="${product.id}">أضف إلى السلَّة</button>
          <button class="btn btn-outline" type="button" data-buy="${product.id}">اشتري الآن</button>
        </div>
      </div>
    </section>

    <section class="hublot-description" id="description" aria-labelledby="hublot-description-title">
      <div class="hublot-description-tab">
        <h2 id="hublot-description-title">وصف المنتج</h2>
      </div>
      <div class="hublot-description-content">
        <div class="hublot-description-copy">
          <h3>${product.name}</h3>
          <p>تصميم رياضي يجمع بين الحضور القوي والتفاصيل العصرية.</p>
          <p>تتميز الساعة بهيكل دائري بتفاصيل هندسية، وسوار معدني متناسق، ومينا غنية بالتفاصيل تمنحها مظهرًا مميزًا يناسب الإطلالات اليومية والكاجوال الأنيق.</p>
          <p>المميزات:</p>
          <ul class="features">
            ${features.map((feature) => `<li>${feature}</li>`).join("")}
          </ul>
        </div>
      </div>
    </section>

    <section class="hublot-reviews" aria-labelledby="hublot-reviews-title">
      <div class="hublot-section-heading">
        <h2 id="hublot-reviews-title">تقييماتي وآرائي</h2>
      </div>
      <div class="hublot-review-layout">
        <article class="hublot-review-card" aria-label="ملخص التقييمات">
          <h3>التقييم الإجمالي</h3>
          <div class="hublot-review-summary">
            <strong>٠</strong>
            <div>
              <span class="hublot-review-stars" aria-hidden="true">☆☆☆☆☆</span>
              <p>لا توجد تقييمات</p>
            </div>
          </div>
          <div class="hublot-rating-breakdown" aria-label="توزيع التقييمات">
            ${["٥", "٤", "٣", "٢", "١"]
              .map(
                (rating) => `
                  <div class="hublot-rating-row">
                    <span>${rating}</span>
                    <span class="hublot-rating-stars" aria-hidden="true">★★★★★</span>
                    <span class="hublot-rating-track" aria-hidden="true"><span></span></span>
                    <span>٠</span>
                  </div>
                `,
              )
              .join("")}
          </div>
          <hr>
          <div class="hublot-review-help">
            <h3>كيف أرى هذا المنتج؟</h3>
            <p>إذا قمت مؤخرًا بعملية شراء من متجري، يمكنك تقييم طلبياتك الأخيرة</p>
          </div>
        </article>
        <p class="hublot-no-reviews">لا توجد لك تقييمات بعد!</p>
      </div>
    </section>

    <section class="section hublot-related" aria-labelledby="hublot-related-title">
      <div class="section-head">
        <h2 id="hublot-related-title">منتجات مشابهة</h2>
        <a class="text-link" href="${localPage("shop")}">شاهد جميع المنتجات <span aria-hidden="true">←</span></a>
      </div>
      ${productGrid(relatedProducts)}
    </section>

    ${productDesktopStickyMarkup(product, "hublot")}

    <div class="hublot-product-sticky hublot-product-sticky--mobile" aria-label="شراء ${product.name}">
      <div class="hublot-mobile-sticky-info">
        <strong>${product.name}</strong>
        <span>${arPrice(product.price)}</span>
      </div>
      <div class="hublot-mobile-sticky-actions">
        <button class="btn btn-outline" type="button" data-add="${product.id}">أضف</button>
        <button class="btn" type="button" data-buy="${product.id}">اشتري الآن</button>
      </div>
    </div>
  `;
}

function apArabicProductPage(product) {
  const relatedProducts = ["rolex", "ap-royal", "hublot", "casio"]
    .map((id) => products.find((item) => item.id === id))
    .filter(Boolean);
  const features = [
    "تصميم ثماني الأضلاع.",
    "سوار معدني.",
    "مينا بأرقام عربية.",
    "متوفرة بمينا سوداء أو فضية.",
    "تصميم مناسب للإطلالات اليومية والكاجوال الأنيق.",
  ];

  return `
    ${crumbs(`<a href="${localPage("shop")}">متجر</a>`)}
    <section class="product-detail ap-arabic-product-detail" aria-labelledby="product-title">
      <div class="gallery ap-arabic-gallery" aria-label="صور المنتج">
        <button
          class="main-photo ap-arabic-main-photo"
          type="button"
          data-product-image-zoom
          aria-label="مرر أو انقر للتكبير"
          aria-pressed="false"
        >
          <img
            id="main-product-image"
            src="${productAsset(product.gallery[0])}"
            alt="ساعة ${product.name}"
            fetchpriority="high"
          >
          <span class="ap-arabic-zoom-hint" aria-hidden="true">مرر أو انقر للتكبير</span>
        </button>
        <div class="thumbs" role="group" aria-label="اختر صورة المنتج">
          ${product.gallery
            .map(
              (image, index) => `
                <button
                  class="thumb ${index === 0 ? "active" : ""}"
                  type="button"
                  data-image="${image}"
                  aria-label="عرض صورة ${index + 1}"
                  aria-pressed="${index === 0}"
                >
                  <img src="${productAsset(image)}" alt="" loading="lazy">
                </button>
              `,
            )
            .join("")}
        </div>
      </div>

      <div class="product-info ap-arabic-product-info">
        <span class="sale-badge sale-badge-inline">خصم</span>
        <h1 id="product-title" dir="ltr">${product.name}</h1>
        ${productRatingMarkup()}
        <div class="price-row ap-arabic-price-row">
          <span class="old-price">${arPrice(product.old)}</span>
          <span class="price">${arPrice(product.price)}</span>
        </div>

        <div class="qty ap-arabic-quantity" aria-label="الكمية">
          <button type="button" data-qty="minus" aria-label="تقليل الكمية">−</button>
          <input
            id="quantity"
            type="number"
            min="1"
            step="1"
            value="1"
            inputmode="numeric"
            aria-label="الكمية المطلوبة"
          >
          <button type="button" data-qty="plus" aria-label="زيادة الكمية">+</button>
        </div>

        <div class="buy-row ap-arabic-buy-row">
          <button class="btn" type="button" data-add="${product.id}">أضف إلى السلَّة</button>
          <button class="btn btn-outline" type="button" data-buy="${product.id}">اشتري الآن</button>
        </div>
      </div>
    </section>

    <section class="ap-arabic-description" id="description" aria-labelledby="ap-arabic-description-title">
      <div class="ap-arabic-description-tab">
        <h2 id="ap-arabic-description-title">وصف المنتج</h2>
      </div>
      <div class="ap-arabic-description-content">
        <div class="ap-arabic-description-copy">
          <h3>${product.name}</h3>
          <p>تصميم مختلف، وأناقة تلفت الانتباه.</p>
          <p>ساعة بتصميم هندسي ثماني الأضلاع وسوار معدني متناسق، تجمع بين التفاصيل العصرية والمظهر الكلاسيكي المميز.</p>
          <p>تتميز بمينا ذات أرقام عربية واضحة، لتمنح الساعة شخصية مختلفة وإطلالة مناسبة لمحبي التصميمات غير التقليدية.</p>
          <p>المميزات:</p>
          <ul class="features">
            ${features.map((feature) => `<li>${feature}</li>`).join("")}
          </ul>
        </div>
      </div>
    </section>

    <section class="ap-arabic-reviews" aria-labelledby="ap-arabic-reviews-title">
      <div class="ap-arabic-section-heading">
        <h2 id="ap-arabic-reviews-title">تقييماتي وآرائي</h2>
      </div>
      <div class="ap-arabic-review-layout">
        <article class="ap-arabic-review-card" aria-label="ملخص التقييمات">
          <h3>التقييم الإجمالي</h3>
          <div class="ap-arabic-review-summary">
            <strong>٠</strong>
            <div>
              <span class="ap-arabic-review-stars" aria-hidden="true">☆☆☆☆☆</span>
              <p>لا توجد تقييمات</p>
            </div>
          </div>
          <div class="ap-arabic-rating-breakdown" aria-label="توزيع التقييمات">
            ${["٥", "٤", "٣", "٢", "١"]
              .map(
                (rating) => `
                  <div class="ap-arabic-rating-row">
                    <span>${rating}</span>
                    <span class="ap-arabic-rating-stars" aria-hidden="true">★★★★★</span>
                    <span class="ap-arabic-rating-track" aria-hidden="true"><span></span></span>
                    <span>٠</span>
                  </div>
                `,
              )
              .join("")}
          </div>
          <hr>
          <div class="ap-arabic-review-help">
            <h3>كيف أرى هذا المنتج؟</h3>
            <p>إذا قمت مؤخرًا بعملية شراء من متجري، يمكنك تقييم طلبياتك الأخيرة</p>
          </div>
        </article>
        <p class="ap-arabic-no-reviews">لا توجد لك تقييمات بعد!</p>
      </div>
    </section>

    <section class="section ap-arabic-related" aria-labelledby="ap-arabic-related-title">
      <div class="section-head">
        <h2 id="ap-arabic-related-title">منتجات مشابهة</h2>
        <a class="text-link" href="${localPage("shop")}">شاهد جميع المنتجات <span aria-hidden="true">←</span></a>
      </div>
      ${productGrid(relatedProducts)}
    </section>

    ${productDesktopStickyMarkup(product, "ap-arabic")}
    <div class="ap-arabic-product-sticky ap-arabic-product-sticky--mobile" aria-label="شراء ${product.name}">
      <div class="ap-arabic-mobile-sticky-info">
        <strong>${product.name}</strong>
        <span>${arPrice(product.price)}</span>
      </div>
      <div class="ap-arabic-mobile-sticky-actions">
        <button class="btn btn-outline" type="button" data-add="${product.id}">أضف</button>
        <button class="btn" type="button" data-buy="${product.id}">اشتري الآن</button>
      </div>
    </div>
  `;
}

// ── Informational route templates ──
function about() {
  return `${crumbs("من نحن")}<article class="content-card about-card"><span class="eyebrow">WAQT · وَقـت</span><h1 class="page-heading">عن وَقـت</h1><p>في WAQT، نؤمن أن الساعة ليست مجرد وسيلة لمعرفة الوقت، بل جزء من أسلوبك وحضورك.</p><p>نختار ساعات بتصميمات أنيقة وراقية، ونقدمها لك بتجربة بسيطة وواضحة، مع اهتمام بالتفاصيل التي تجعل كل ساعة تبدو كما تستحق.</p><p>هدفنا أن نوفر لك ساعات ذات مظهر مميز وسعر مناسب، بدون تعقيد أو مبالغة.</p><p><strong>WAQT — وقتك، أسلوبك.</strong></p>${component("aboutButton", {SHOP: localPage("shop")})}</article>`;
}
function contact() {
  return `
    <section class="contact-page" aria-labelledby="contact-page-title">
      <div class="contact-title-bar">
        <h1 id="contact-page-title">تواصل معنا</h1>
      </div>
      <div class="contact-content">
        <div class="contact-layout">
          <form id="contact-form" class="contact-form" novalidate>
            <p class="contact-page-intro">
              يمكنك إرسال أسئلتك واستفساراتك عن طريق ملء النموذج التالي، وسنعاود الاتصال بك في أقرب وقت ممكن.
            </p>
            <label class="contact-field" for="name">
              <span>الاسم</span>
              <input id="name" name="name" type="text" placeholder="أدخل الاسم" autocomplete="name" required>
            </label>
            <label class="contact-field" for="email">
              <span>البريد الإلكتروني</span>
              <input id="email" name="email" type="email" placeholder="أدخل البريد الإلكتروني" autocomplete="email" required>
            </label>
            <label class="contact-field" for="phone">
              <span>رقم الهاتف</span>
              <span class="contact-phone-entry">
                <span class="contact-phone-country">
                  <button type="button" class="contact-phone-country-toggle" id="phone-country-toggle" aria-label="مصر +20" aria-haspopup="listbox" aria-expanded="false" aria-controls="phone-country-menu">
                    <img class="contact-phone-country-flag" id="phone-country-flag" src="${base}assets/flags/eg.svg" alt="" width="24" height="16">
                    <span class="contact-phone-country-arrow" aria-hidden="true"></span>
                  </button>
                  <div class="contact-phone-menu" id="phone-country-menu" role="listbox" aria-label="اختر الدولة" hidden>${phoneCountryMenuMarkup()}</div>
                  <select id="phone-country" class="contact-phone-native-select" name="phoneCountry" aria-hidden="true" tabindex="-1">
                    ${phoneCountryOptionsMarkup()}
                  </select>
                </span>
                <input id="phone" name="phone" type="tel" placeholder="أدخل رقم الهاتف" value="+20" data-dial-code="+20" autocomplete="tel" inputmode="tel" dir="ltr" pattern="\\+?\\d[\\d\\s()-]{7,}" required>
              </span>
            </label>
            <label class="contact-field" for="subject-title">
              <span>الموضوع</span>
              <input id="subject-title" name="subjectTitle" type="text" placeholder="أدخل رسالتك أو طلبك" required>
            </label>
            <label class="contact-field" for="subject-body">
              <span>نص الرسالة</span>
              <textarea id="subject-body" name="subjectBody" placeholder="اكتب لنا رسالتك..." required></textarea>
            </label>
            <div class="contact-submit-wrap">
              <button class="btn contact-submit" type="submit">إرسال</button>
              <small>سيُفتح تطبيق البريد الإلكتروني لديك لإرسال الرسالة. لا يتم إرسال البيانات إلى خادم من هذه النسخة المحلية.</small>
            </div>
          </form>
          <aside class="contact-aside" aria-label="معلومات التواصل">
            <div class="contact-email-row">
              <span class="contact-email-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"></rect><path d="m4 7 8 6 8-6"></path></svg>
              </span>
              <div>
                <p>البريد الإلكتروني</p>
                <a class="contact-email-link" href="mailto:waqt2u@gmail.com">waqt2u@gmail.com</a>
              </div>
            </div>
            <hr>
            <div class="contact-social-block">
              <h2>تابعنا أو راسلنا عبر</h2>
              <div class="social-links" aria-label="حسابات WAQT على التواصل الاجتماعي">
                <a href="https://www.instagram.com/waqt.2u" target="_blank" rel="noopener noreferrer" aria-label="Instagram"><svg aria-hidden="true" fill="none" height="20" viewbox="0 0 20 20" width="20" xmlns="http://www.w3.org/2000/svg"><path d="M10.0199 1.25H9.98007C5.15859 1.25 1.25 5.15859 1.25 9.98007V10.0199C1.25 14.8414 5.15859 18.75 9.98007 18.75H10.0199C14.8414 18.75 18.75 14.8414 18.75 10.0199V9.98007C18.75 5.15859 14.8414 1.25 10.0199 1.25Z" fill="#1D2939"></path><path d="M12.7071 4.81055H7.29211C5.79612 4.81055 4.5791 6.02757 4.5791 7.52356V12.4775C4.5791 13.9735 5.79612 15.1905 7.29211 15.1905H12.7071C14.2031 15.1905 15.4201 13.9735 15.4201 12.4775V7.52356C15.4201 6.02757 14.2031 4.81055 12.7071 4.81055ZM5.53617 7.52356C5.53617 6.55546 6.32401 5.76761 7.29211 5.76761H12.7071C13.6752 5.76761 14.463 6.55546 14.463 7.52356V12.4775C14.463 13.4456 13.6752 14.2334 12.7071 14.2334H7.29211C6.32401 14.2334 5.53617 13.4456 5.53617 12.4775V7.52356Z" fill="white"></path><path d="M9.99915 12.5237C11.3903 12.5237 12.5227 11.3919 12.5227 10.0001C12.5227 8.60836 11.3909 7.47656 9.99915 7.47656C8.60739 7.47656 7.47559 8.60836 7.47559 10.0001C7.47559 11.3919 8.60739 12.5237 9.99915 12.5237ZM9.99915 8.43424C10.863 8.43424 11.5656 9.13686 11.5656 10.0007C11.5656 10.8646 10.863 11.5672 9.99915 11.5672C9.13528 11.5672 8.43265 10.8646 8.43265 10.0007C8.43265 9.13686 9.13528 8.43424 9.99915 8.43424Z" fill="white"></path><path d="M12.7569 7.8843C13.1314 7.8843 13.4366 7.57958 13.4366 7.20435C13.4366 6.82913 13.132 6.52441 12.7569 6.52441C12.3818 6.52441 12.0771 6.82913 12.0771 7.20435C12.0771 7.57958 12.3818 7.8843 12.7569 7.8843Z" fill="white"></path></svg></a>
                <a href="https://wa.me/201040288372" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp"><svg aria-hidden="true" fill="none" height="20" viewbox="0 0 20 20" width="20" xmlns="http://www.w3.org/2000/svg"><path d="M10.0199 1.25H9.98007C5.15859 1.25 1.25 5.15859 1.25 9.98007V10.0199C1.25 14.8414 5.15859 18.75 9.98007 18.75H10.0199C14.8414 18.75 18.75 14.8414 18.75 10.0199V9.98007C18.75 5.15859 14.8414 1.25 10.0199 1.25Z" fill="#1D2939"></path><path d="M11.705 12.5597C9.46535 12.5597 7.64319 10.7369 7.64258 8.49719C7.64319 7.92945 8.10548 7.46777 8.67199 7.46777C8.73024 7.46777 8.78786 7.47268 8.84304 7.48249C8.96444 7.50272 9.07971 7.5438 9.18578 7.60572C9.20111 7.61492 9.21153 7.62964 9.21398 7.6468L9.45064 9.1385C9.4537 9.15567 9.44819 9.17345 9.43654 9.18632C9.30595 9.33102 9.13918 9.43524 8.95341 9.48736L8.8639 9.5125L8.89761 9.59894C9.20294 10.3764 9.82464 10.9974 10.6027 11.304L10.6891 11.3383L10.7143 11.2488C10.7664 11.0631 10.8706 10.8963 11.0153 10.7657C11.0257 10.7559 11.0398 10.751 11.0539 10.751C11.057 10.751 11.0601 10.751 11.0637 10.7516L12.5554 10.9883C12.5732 10.9913 12.5879 11.0011 12.5971 11.0165C12.6584 11.1225 12.6995 11.2384 12.7204 11.3598C12.7302 11.4138 12.7345 11.4708 12.7345 11.5302C12.7345 12.0974 12.2728 12.559 11.705 12.5597Z" fill="white"></path><path d="M15.6769 9.50868C15.5561 8.14389 14.9308 6.87782 13.9161 5.94405C12.8953 5.00477 11.5709 4.4873 10.1859 4.4873C7.14611 4.4873 4.67283 6.96059 4.67283 10.0004C4.67283 11.0206 4.95424 12.0145 5.48704 12.8802L4.29883 15.5104L8.10318 15.1051C8.76472 15.3761 9.46489 15.5135 10.1853 15.5135C10.3747 15.5135 10.5691 15.5037 10.7641 15.4834C10.9357 15.465 11.1093 15.4381 11.2797 15.4037C13.8253 14.8893 15.6837 12.63 15.6984 10.0298V10.0004C15.6984 9.83485 15.691 9.66931 15.6763 9.50929L15.6769 9.50868ZM8.24971 13.9507L6.14491 14.1751L6.77335 12.7827L6.64766 12.6141C6.63846 12.6018 6.62926 12.5896 6.61884 12.5755C6.07317 11.8219 5.78501 10.9317 5.78501 10.001C5.78501 7.57431 7.75922 5.6001 10.1859 5.6001C12.4593 5.6001 14.3863 7.37383 14.5721 9.63804C14.5819 9.75944 14.5874 9.88145 14.5874 10.0016C14.5874 10.036 14.5868 10.0697 14.5862 10.1058C14.5396 12.1359 13.1215 13.8599 11.1375 14.2989C10.986 14.3326 10.8309 14.3584 10.6764 14.3749C10.5158 14.3933 10.3508 14.4025 10.1871 14.4025C9.60407 14.4025 9.03756 14.2897 8.50231 14.0665C8.44284 14.0426 8.38459 14.0169 8.33003 13.9905L8.25033 13.9519L8.24971 13.9507Z" fill="white"></path></svg></a>
                <a href="https://www.facebook.com/waqt.2u" target="_blank" rel="noopener noreferrer" aria-label="Facebook"><svg aria-hidden="true" fill="none" height="20" viewbox="0 0 20 20" width="20" xmlns="http://www.w3.org/2000/svg"><path d="M18.7488 10.0003C18.7488 14.4196 15.473 18.0731 11.2176 18.666C10.8197 18.7212 10.4126 18.75 9.99939 18.75C9.5224 18.75 9.054 18.712 8.59787 18.6384C4.43193 17.9677 1.25 14.3552 1.25 10.0003C1.25 5.16777 5.16764 1.25 10 1.25C14.8324 1.25 18.75 5.16777 18.75 10.0003H18.7488Z" fill="#1D2939"></path><path d="M11.2182 8.27604V10.1822H13.5761L13.2027 12.7499H11.2182V18.6658C10.8203 18.721 10.4132 18.7498 9.99997 18.7498C9.52299 18.7498 9.05459 18.7118 8.59845 18.6382V12.7499H6.42383V10.1822H8.59845V7.84993C8.59845 6.40299 9.77129 5.22949 11.2188 5.22949V5.23072C11.2231 5.23072 11.2268 5.22949 11.2311 5.22949H13.5767V7.45018H12.044C11.5885 7.45018 11.2188 7.81989 11.2188 8.27543L11.2182 8.27604Z" fill="white"></path></svg></a>
                <a href="https://www.tiktok.com/@waqt.2u" target="_blank" rel="noopener noreferrer" aria-label="TikTok"><svg aria-hidden="true" fill="none" height="20" viewbox="0 0 20 20" width="20" xmlns="http://www.w3.org/2000/svg"><path d="M10.0199 1.25H9.98007C5.15859 1.25 1.25 5.15859 1.25 9.98007V10.0199C1.25 14.8414 5.15859 18.75 9.98007 18.75H10.0199C14.8414 18.75 18.75 14.8414 18.75 10.0199V9.98007C18.75 5.15859 14.8414 1.25 10.0199 1.25Z" fill="#1D2939"></path><path d="M14.2306 7.581V9.23333C13.9418 9.20513 13.5666 9.13953 13.1515 8.98748C12.6095 8.78883 12.2061 8.51722 11.9419 8.30692V11.6465L11.9351 11.6361C11.9394 11.7023 11.9419 11.7698 11.9419 11.8378C11.9419 13.4963 10.5924 14.8464 8.93334 14.8464C7.27426 14.8464 5.9248 13.4963 5.9248 11.8378C5.9248 10.1794 7.27426 8.82868 8.93334 8.82868C9.09581 8.82868 9.25522 8.84156 9.41095 8.86669V10.4951C9.26135 10.4418 9.10071 10.413 8.93334 10.413C8.14794 10.413 7.50847 11.0518 7.50847 11.8378C7.50847 12.6238 8.14794 13.2627 8.93334 13.2627C9.71873 13.2627 10.3582 12.6232 10.3582 11.8378C10.3582 11.8084 10.3576 11.779 10.3558 11.7495V5.25977H12.0069C12.013 5.39955 12.0185 5.54057 12.0246 5.68036C12.0357 5.95565 12.1338 6.2199 12.3048 6.43632C12.5053 6.69076 12.8014 6.98628 13.2171 7.22233C13.6065 7.44244 13.9719 7.53747 14.2306 7.58223V7.581Z" fill="white"></path></svg></a>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>`;
}
function policies() {
  return `<h1 class="waqt-policy-page-title">السياسات والشروط</h1><p class="waqt-policy-page-intro">كل ما تحتاج معرفته عن الخصوصية، الطلبات، الشحن، والاستبدال والاسترجاع عند التسوق من WAQT.</p>${component("policies", {
    PRIVACY: localPage("privacy"),
    TERMS: localPage("terms"),
    RETURNS: localPage("returns"),
    SHIPPING: localPage("shipping"),
    CONTACT: localPage("contact"),
  })}`;
}
function trackingPage() {
  return `<div id="waqt-maintenance" dir="rtl">${component("maintenance")}</div>`;
}
function errorPage() { return component("error500"); }
function paymentDemo() { return component("paymentOptions"); }
function initOpeningCounter(root) {
  const section = root?.querySelector?.("#waqt-watch-day");
  if (!section) return;
  // Source campaign date is 10 Oct 2026; show the post-opening state after that date.
  const target = new Date(2026, 9, 10, 0, 0, 0, 0),
    now = new Date();
  const before = now < target;
  const countdown = section.querySelector("#waqt-countdown-state"),
    opening = section.querySelector("#waqt-opening-state"),
    after = section.querySelector("#waqt-after-state");

  if (!before) {
    countdown.hidden = true;
    opening.hidden = true;
    after.hidden = false;
    return;
  }

  countdown.hidden = false;
  opening.hidden = true;
  after.hidden = true;

  const update = () => {
    const ms = Math.max(0, target - Date.now());
    const parts = {
      days: Math.floor(ms / 86400000),
      hours: Math.floor(ms % 86400000 / 3600000),
      minutes: Math.floor(ms % 3600000 / 60000)
    };
    for (const [id, value] of Object.entries(parts)) {
      const el = section.querySelector(`#waqt-${id}`);
      if (el) el.textContent = String(value).padStart(2, "0");
    }
  };

  update();
  window.setInterval(update, 60000);
}
// ── Route dispatch and page rendering ──
function render() {
  const app = document.getElementById("app");
  if (!app || !products.length) return;
  if (page === "home") {
    document.body.classList.add("home-page");
    app.classList.remove("container");
    app.innerHTML = home();
    window.initWAQTWatch?.(app);
    initOpeningCounter(app);
  } else if (page === "shop" || page === "search") app.innerHTML = shop();
  else if (page === "cart") app.innerHTML = cartPage();
  else if (page === "login") app.innerHTML = loginPage();
  else if (page === "register") app.innerHTML = registerPage();
  else if (page === "account") app.innerHTML = accountPage();
  else if (page === "reviews") app.innerHTML = reviewsPage();
  else if (page === "addresses") app.innerHTML = addressesPage();
  else if (page === "orders") app.innerHTML = ordersPage();
  else if (page === "checkout") app.innerHTML = checkoutPage();
  else if (page === "track-order") app.innerHTML = trackingPage();
  else if (page === "error-500") app.innerHTML = errorPage();
  else if (page === "product") {
    let p = products.find((x) => x.id === slug);
    app.innerHTML = p
      ? p.id === "ap-royal"
        ? apRoyalProductPage(p)
        : p.id === "ap-arabic"
          ? apArabicProductPage(p)
          : p.id === "carbon"
            ? carbonProductPage(p)
            : p.id === "casio"
              ? casioProductPage(p)
              : p.id === "hublot"
                ? hublotProductPage(p)
                : p.id === "rolex"
                  ? rolexProductPage(p)
                  : productPage(p)
      : "<h1>المنتج غير متاح</h1>";
  } else if (page === "about") app.innerHTML = about();
  else if (page === "contact") app.innerHTML = contact();
  else if (page === "policies") app.innerHTML = policies();
}
// ── Cart validation, persistence, and drawer UI ──
function toast(text) {
  let t = document.getElementById("toast");
  t.textContent = text;
  t.classList.add("show");
  clearTimeout(window.toastTimer);
  window.toastTimer = setTimeout(() => t.classList.remove("show"), 2500);
}
function isValidCartEntry(item) {
  return Boolean(item && typeof item === "object" && !Array.isArray(item)
    && typeof item.id === "string" && products.some(product => product.id === item.id)
    && typeof item.qty === "number" && Number.isFinite(item.qty)
    && Number.isInteger(item.qty) && item.qty > 0);
}
function validCartEntries(value) {
  return Array.isArray(value) ? value.filter(isValidCartEntry) : [];
}
function getCart() {
  try {
    const value = JSON.parse(localStorage.getItem("waqt-cart") || "[]");
    return validCartEntries(value);
  } catch {
    return [];
  }
}
// Checkout stage scripts use the same validated reader instead of parsing storage independently.
window.WAQT.readCart = getCart;
function saveCart(c) {
  if (!Array.isArray(c)) {
    toast("تعذر حفظ السلة: بياناتها غير صالحة.");
    updateCart();
    return false;
  }
  const nextCart = validCartEntries(c);
  const serializedCart = JSON.stringify(nextCart);
  let previousCartRaw;
  let previousDraftRaw;
  let checkoutDraft;
  try {
    // Capture exact prior bytes so rollback preserves the old records, including valid extra fields.
    previousCartRaw = localStorage.getItem("waqt-cart");
    previousDraftRaw = localStorage.getItem(CHECKOUT_DRAFT_KEY);
    const parsedDraft = JSON.parse(previousDraftRaw || "null");
    checkoutDraft = parsedDraft && typeof parsedDraft === "object" && !Array.isArray(parsedDraft) ? parsedDraft : {};
  } catch {
    toast("تعذر قراءة بيانات السلة أو الطلب؛ لم يتم حفظ التغيير.");
    updateCart();
    return false;
  }

  try {
    localStorage.setItem("waqt-cart", serializedCart);
  } catch {
    // Web Storage writes are single-key operations, but verify before assuming a throwing write changed nothing.
    let actualCartRaw;
    let readable = false;
    try { actualCartRaw = localStorage.getItem("waqt-cart"); readable = true; } catch {}
    if (!readable || actualCartRaw !== previousCartRaw) {
      try {
        if (previousCartRaw === null) localStorage.removeItem("waqt-cart");
        else localStorage.setItem("waqt-cart", previousCartRaw);
      } catch {}
    }
    let verifiedCartRaw;
    let verificationReadable = false;
    try { verifiedCartRaw = localStorage.getItem("waqt-cart"); verificationReadable = true; } catch {}
    const cartRestored = verificationReadable && verifiedCartRaw === previousCartRaw;
    updateCart();
    const cartState = !verificationReadable ? "تعذر قراءة حالتها المحفوظة"
      : cartRestored ? "تمت استعادة النسخة السابقة"
        : verifiedCartRaw === serializedCart ? "بقيت النسخة الجديدة محفوظة"
          : "القيمة المحفوظة تختلف عن النسخة السابقة والجديدة";
    toast(cartRestored
      ? "تعذر حفظ السلة في هذا المتصفح؛ لم يُطبّق التغيير."
      : `تعذر حفظ السلة؛ ${cartState}. راجع السلة قبل المتابعة.`);
    return false;
  }

  if (checkoutDraft.started) {
    const draftItems = nextCart.map(item => ({ id: item.id, qty: item.qty }));
    let synchronized = false;
    try {
      const savedDraft = saveCheckoutDraft({ items: draftItems });
      if (savedDraft) {
        const persistedDraft = JSON.parse(localStorage.getItem(CHECKOUT_DRAFT_KEY) || "null");
        synchronized = Boolean(persistedDraft && typeof persistedDraft === "object"
          && !Array.isArray(persistedDraft) && persistedDraft.started
          && JSON.stringify(persistedDraft.items) === JSON.stringify(draftItems));
      }
    } catch {
      synchronized = false;
    }

    if (!synchronized) {
      // A failing draft helper must not destroy the only captured copy of its prior record.
      let draftBeforeCompensation;
      let draftReadableBeforeCompensation = false;
      try {
        draftBeforeCompensation = localStorage.getItem(CHECKOUT_DRAFT_KEY);
        draftReadableBeforeCompensation = true;
      } catch {}
      if (!draftReadableBeforeCompensation || draftBeforeCompensation !== previousDraftRaw) {
        try {
          if (previousDraftRaw === null) localStorage.removeItem(CHECKOUT_DRAFT_KEY);
          else localStorage.setItem(CHECKOUT_DRAFT_KEY, previousDraftRaw);
        } catch {}
      }
      try {
        if (previousCartRaw === null) localStorage.removeItem("waqt-cart");
        else localStorage.setItem("waqt-cart", previousCartRaw);
      } catch {}

      let actualCartRaw;
      let actualDraftRaw;
      let cartStateReadable = false;
      let draftStateReadable = false;
      try { actualCartRaw = localStorage.getItem("waqt-cart"); cartStateReadable = true; } catch {}
      try { actualDraftRaw = localStorage.getItem(CHECKOUT_DRAFT_KEY); draftStateReadable = true; } catch {}
      // Treat the compensation as complete only when both exact previous records are observed.
      const cartRestored = cartStateReadable && actualCartRaw === previousCartRaw;
      const draftRestored = draftStateReadable && actualDraftRaw === previousDraftRaw;
      updateCart();
      if (cartRestored && draftRestored) {
        toast("تعذر حفظ مزامنة بيانات الطلب؛ تمت استعادة السلة السابقة ولم يُطبّق التغيير.");
      } else {
        const cartState = !cartStateReadable ? "حالة السلة غير قابلة للقراءة"
          : cartRestored ? "السلة السابقة محفوظة"
            : actualCartRaw === serializedCart ? "السلة الجديدة محفوظة"
              : "قيمة السلة مختلفة عن الحالة السابقة والجديدة";
        const draftState = !draftStateReadable ? "حالة بيانات الطلب غير قابلة للقراءة"
          : draftRestored ? "بيانات الطلب السابقة محفوظة"
            : "تعذر استعادة بيانات الطلب السابقة";
        toast(`تعذر إكمال حفظ السلة والطلب (${cartState}؛ ${draftState}). راجع السلة والطلب قبل المتابعة.`);
      }
      return false;
    }
  }

  updateCart();
  window.dispatchEvent(new CustomEvent("waqt:cart-updated"));
  return true;
}
function selectedProductQuantity() {
  const quantity = document.getElementById("quantity");
  const value = quantity?.matches("input") ? quantity.value : quantity?.textContent;
  return Math.max(1, Number.parseInt(value, 10) || 1);
}
function add(id, q = 1) {
  if (!products.some(product => product.id === id)
    || typeof q !== "number" || !Number.isFinite(q) || !Number.isInteger(q) || q <= 0) {
    toast("تعذر إضافة المنتج: بيانات المنتج أو الكمية غير صالحة.");
    return false;
  }
  let c = getCart(),
    item = c.find((x) => x.id === id);
  if (item) item.qty += q;
  else c.push({ id, qty: q });
  if (!isValidCartEntry(c.find(x => x.id === id))) {
    toast("تعذر إضافة المنتج: الكمية الناتجة غير صالحة.");
    return false;
  }
  if (!saveCart(c)) return false;
  toast("تمت إضافة المنتج إلى السلة");
  return true;
}
function prepareCartDrawer() {
  const drawer = document.querySelector(".cart-drawer");
  if (!drawer || drawer.dataset.referenceReady === "true") return;
  drawer.dataset.referenceReady = "true";

  const title = drawer.querySelector(".drawer-head h2");
  if (title) title.innerHTML = `${headerAccountIcons.cart}<span>السلَّة</span>`;
  const items = drawer.querySelector("#cart-items");
  if (items) items.dataset.test = "cart-items-list";
  const close = drawer.querySelector(".drawer-close");
  if (close) {
    close.type = "button";
    close.dataset.test = "button-close-cart";
    close.innerHTML = `<svg aria-hidden="true" width="12" height="12" viewBox="0 0 18 18"><path fill="currentColor" d="M1.99.99c-.407 0-.773.247-.926.624-.153.377-.063.81.229 1.093L7.586 9l-6.293 6.293c-.261.25-.367.623-.275.974.091.35.365.624.715.715.35.092.723-.014.974-.275L9 10.414l6.293 6.293c.25.261.623.367.974.275.35-.091.624-.365.715-.715.092-.35-.014-.723-.275-.974L10.414 9l6.293-6.293c.296-.287.385-.727.224-1.107-.16-.38-.538-.622-.95-.61-.26.008-.507.117-.688.303L9 7.586 2.707 1.293C2.519 1.099 2.26.99 1.99.99z"/></svg>`;
  }

  const total = drawer.querySelector(".cart-total");
  const checkout = drawer.querySelector("#checkout-btn");
  const note = drawer.querySelector(":scope > p");
  const footer = document.createElement("div");
  footer.className = "cart-drawer-footer";
  if (total) footer.append(total);
  if (checkout) {
    checkout.type = "button";
    checkout.dataset.test = "button-checkout";
    checkout.textContent = "الدفع";
    footer.append(checkout);
  }
  const viewCart = drawer.querySelector(":scope > a.btn[href], :scope > .cart-drawer-footer > .cart-view-button") || document.createElement("a");
  viewCart.className = "btn btn-outline cart-view-button";
  viewCart.dataset.test = "button-view-cart";
  viewCart.href = localPage("cart");
  viewCart.textContent = "عرض محتويات السلة";
  footer.append(viewCart);
  if (note) {
    note.className = "cart-drawer-note";
    note.removeAttribute("style");
    footer.append(note);
  }
  drawer.append(footer);
}
function updateCart() {
  let c = getCart(),
    count = c.reduce((a, x) => a + x.qty, 0);
  document.querySelectorAll("#cart-count").forEach((x) => (x.textContent = count));
  const cartButton = document.getElementById("cart-toggle");
  const cartTotalValue=c.reduce((n,x)=>n+(products.find(p=>p.id===x.id)?.price||0)*x.qty,0);
  const headerTotal=document.getElementById("cart-header-total");if(headerTotal)headerTotal.textContent=arPrice(cartTotalValue);
  if (cartButton) cartButton.setAttribute("aria-label", `سلة التسوق، ${new Intl.NumberFormat("ar-EG").format(count)} منتجات، الإجمالي ${arPrice(cartTotalValue)}`);
  const pageList = document.getElementById("cart-page-items");
  if (pageList) {
    const valid = c.map((item) => ({...item, product: products.find((product) => product.id === item.id)})).filter((item) => item.product);
    const subtotal = valid.reduce((total, item) => total + item.qty * item.product.price, 0);
    pageList.innerHTML = valid.length ? `<div class="cart-products-list">${valid.map((item) => {
      const id = escapeHtml(item.id), name = escapeHtml(item.product.name), href = `product-${item.product.id}.html`;
      return `<article class="cart-product-row" data-cart-row="${id}">
        <div class="cart-product-row-main">
          <div class="cart-product-details">
            <a class="cart-product-image" data-test="item-image" href="${href}" aria-label="عرض ${name}"><img src="${productAsset(item.product.image)}" alt="${name}" loading="lazy"></a>
            <div class="cart-product-description"><a class="cart-product-name" href="${href}" title="${name}"><h3>${name}</h3></a></div>
          </div>
          <span class="cart-product-price" data-test="text-price">${arPrice(item.product.price)}</span>
        </div>
        <div class="cart-product-row-footer">
          <div class="cart-product-subtotal"><h4>مجموع جزئي</h4><strong data-test="text-price">${arPrice(item.qty * item.product.price)}</strong></div>
          <div class="cart-product-actions">
            <div class="cart-quantity-control" role="group" aria-label="كمية ${name}">
              <button type="button" data-test="button-decrease-quantity" data-cart-qty="minus" data-id="${id}" aria-label="تقليل كمية ${name}" ${item.qty <= 1 ? "disabled" : ""}><svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" fill="none"><path d="M4.16699 10H15.8337" stroke="#667085" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
              <input class="cart-item-quantity-input" type="number" min="1" value="${item.qty}" data-cart-quantity data-id="${id}" aria-label="كمية ${name}">
              <button type="button" data-test="button-increase-quantity" data-cart-qty="plus" data-id="${id}" aria-label="زيادة كمية ${name}"><svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" fill="none"><path d="M10.0003 4.16602V15.8327M4.16699 9.99935H15.8337" stroke="#667085" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
            </div>
            <button class="cart-remove-button" type="button" data-test="button-remove-item" data-remove="${id}" aria-label="إزالة ${name} من السلة"><svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" fill="none"><path fill-rule="evenodd" clip-rule="evenodd" d="M12.9524 17.5031H7.0476C6.06744 17.5031 5.25253 16.7485 5.17735 15.7712L4.37268 5.31055H15.6274L14.8227 15.7712C14.7475 16.7485 13.9326 17.5031 12.9524 17.5031V17.5031Z" stroke="#475467" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M16.6695 5.3104H3.33057" stroke="#475467" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path fill-rule="evenodd" clip-rule="evenodd" d="M7.6553 2.49707H12.3448C12.8627 2.49707 13.2826 2.91698 13.2826 3.43496V5.31074H6.71741V3.43496C6.71741 2.91698 7.13732 2.49707 7.6553 2.49707Z" stroke="#475467" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M11.6413 9.0625V13.752" stroke="#475467" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M8.35873 9.0625V13.752" stroke="#475467" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
          </div>
        </div>
      </article>`;
    }).join("")}</div>` : `<div class="cart-empty-state"><p>سلتك فارغة</p><a href="shop.html" class="btn">تابع التسوق</a></div>`;
    const shippingQuote = getCheckoutShippingQuote(subtotal, valid.length > 0);
    document.getElementById("cart-subtotal").textContent = arPrice(subtotal);
    document.getElementById("cart-shipping").textContent = checkoutShippingLabel(shippingQuote);
    document.getElementById("cart-grand-total").textContent = shippingQuote.total === null ? "—" : arPrice(shippingQuote.total);
  }
  refreshCheckoutShippingSummary();
  let list = document.getElementById("cart-items");
  if (!list) return;
  if (!c.length) {
    list.innerHTML =
      '<div class="empty-cart">سلتك فارغة<br><span style="font-size:13px">اكتشف ساعات WAQT</span></div>';
    const drawerTotal = document.getElementById("cart-total");
    if (drawerTotal) drawerTotal.textContent = "٠ ج.م.";
    return;
  }
  let total = 0;
  list.innerHTML = c
    .map((x) => {
      let p = products.find((i) => i.id === x.id);
      if (!p) return "";
      total += p.price * x.qty;
      const id = escapeHtml(p.id);
      const name = escapeHtml(p.name);
      const href = localPage(`product-${p.id}`);
      return `<article class="cart-item" data-cart-item="${id}">
        <a class="cart-item-image" data-test="item-image" href="${href}" aria-label="عرض ${name}"><img src="${productAsset(p.image)}" alt="${name}" loading="lazy"></a>
        <div class="cart-item-body">
          <a class="cart-item-title" href="${href}">${name}</a>
          <span class="cart-item-price">${arPrice(p.price)}</span>
          <div class="cart-item-controls">
            <div class="cart-item-quantity" role="group" aria-label="كمية ${name}">
              <button type="button" data-test="button-decrease-quantity" data-cart-qty="minus" data-id="${id}" aria-label="تقليل كمية ${name}" ${x.qty <= 1 ? "disabled" : ""}><svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" fill="none"><path d="M4.16699 10H15.8337" stroke="#667085" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
              <input class="cart-item-quantity-input" type="number" min="1" value="${x.qty}" data-cart-quantity data-id="${id}" aria-label="كمية ${name}">
              <button type="button" data-test="button-increase-quantity" data-cart-qty="plus" data-id="${id}" aria-label="زيادة كمية ${name}"><svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" fill="none"><path d="M10.0003 4.16602V15.8327M4.16699 9.99935H15.8337" stroke="#667085" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
            </div>
            <button class="cart-item-remove" type="button" data-test="button-remove-item" data-remove="${id}" aria-label="إزالة ${name} من السلة"><svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" fill="none"><path fill-rule="evenodd" clip-rule="evenodd" d="M12.9524 17.5031H7.0476C6.06744 17.5031 5.25253 16.7485 5.17735 15.7712L4.37268 5.31055H15.6274L14.8227 15.7712C14.7475 16.7485 13.9326 17.5031 12.9524 17.5031V17.5031Z" stroke="#475467" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M16.6695 5.3104H3.33057" stroke="#475467" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path fill-rule="evenodd" clip-rule="evenodd" d="M7.6553 2.49707H12.3448C12.8627 2.49707 13.2826 2.91698 13.2826 3.43496V5.31074H6.71741V3.43496C6.71741 2.91698 7.13732 2.49707 7.6553 2.49707Z" stroke="#475467" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M11.6413 9.0625V13.752" stroke="#475467" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M8.35873 9.0625V13.752" stroke="#475467" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
          </div>
        </div>
      </article>`;
    })
    .join("");
  const drawerTotal = document.getElementById("cart-total");
  if (drawerTotal) drawerTotal.textContent = arPrice(total);
}
let lastCartTrigger = null;
function openCart(trigger = document.getElementById("cart-toggle")) {
  const overlay = document.getElementById("cart-overlay");
  lastCartTrigger = trigger;
  overlay.inert = false;
  overlay.classList.add("open");
  overlay.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  updateCart();
  window.setTimeout(() => document.getElementById("close-cart")?.focus(), 30);
}
function closeCart() {
  const overlay = document.getElementById("cart-overlay");
  overlay.classList.remove("open");
  overlay.setAttribute("aria-hidden", "true");
  overlay.inert = true;
  document.body.style.overflow = "";
  lastCartTrigger?.focus?.();
}
// ── UI bindings and interaction handlers ──
function bind() {
  prepareCartDrawer();
  const accountControl = document.getElementById("header-account");
  const accountToggle = document.getElementById("account-toggle");
  const accountMenu = document.getElementById("account-menu");
  const mobileDrawer = document.getElementById("mobile-drawer");
  const drawerBackdrop = document.getElementById("mobile-drawer-backdrop");
  const menuToggle = document.getElementById("menu-toggle");
  const drawerClose = document.getElementById("mobile-drawer-close");
  const drawerTabs = [...document.querySelectorAll(".mobile-drawer-tab[role='tab']")];
  let drawerReturnTarget = menuToggle;
  let drawerCloseTimer = 0;

  const setAccountMenuOpen = (open) => {
    if (!accountMenu || !accountToggle) return;
    accountMenu.hidden = !open;
    accountToggle.setAttribute("aria-expanded", String(open));
  };
  const closeMobileDrawer = (restoreFocus = true) => {
    if (!mobileDrawer || mobileDrawer.hidden) return;
    mobileDrawer.classList.remove("is-open");
    drawerBackdrop?.classList.remove("is-visible");
    menuToggle?.setAttribute("aria-expanded", "false");
    menuToggle?.setAttribute("aria-label", "فتح القائمة");
    document.querySelectorAll("[data-mobile-menu]").forEach(button => button.setAttribute("aria-expanded", "false"));
    document.body.style.overflow = "";
    if (drawerCloseTimer) window.clearTimeout(drawerCloseTimer);
    drawerCloseTimer = window.setTimeout(() => {
      if (!mobileDrawer.classList.contains("is-open")) {
        mobileDrawer.hidden = true;
        if (drawerBackdrop) drawerBackdrop.hidden = true;
      }
    }, 300);
    if (restoreFocus) drawerReturnTarget?.focus();
  };
  const openMobileDrawer = (trigger = menuToggle) => {
    if (!mobileDrawer || !drawerBackdrop) return;
    if (document.getElementById("cart-overlay")?.classList.contains("open")) closeCart();
    setAccountMenuOpen(false);
    const searchPanel = document.getElementById("search-pop");
    if (searchPanel && !searchPanel.hidden) {
      searchPanel.hidden = true;
      searchPanel.classList.remove("open");
      document.getElementById("search-toggle")?.setAttribute("aria-expanded", "false");
    }
    drawerReturnTarget = trigger || menuToggle;
    if (drawerCloseTimer) window.clearTimeout(drawerCloseTimer);
    mobileDrawer.classList.remove("is-open");
    drawerBackdrop.classList.remove("is-visible");
    mobileDrawer.hidden = false;
    drawerBackdrop.hidden = false;
    window.requestAnimationFrame(() => {
      if (!mobileDrawer.hidden) mobileDrawer.classList.add("is-open");
      if (!drawerBackdrop.hidden) drawerBackdrop.classList.add("is-visible");
    });
    menuToggle?.setAttribute("aria-expanded", "true");
    menuToggle?.setAttribute("aria-label", "إغلاق القائمة");
    document.querySelectorAll("[data-mobile-menu]").forEach(button => button.setAttribute("aria-expanded", "true"));
    document.body.style.overflow = "hidden";
    window.setTimeout(() => drawerClose?.focus(), 30);
  };
  const toggleMobileDrawer = (trigger = menuToggle) => {
    if (mobileDrawer?.classList.contains("is-open")) closeMobileDrawer();
    else openMobileDrawer(trigger);
  };

  accountToggle?.addEventListener("click", () => {
    const opening = accountMenu?.hidden;
    closeMobileDrawer(false);
    const searchPanel = document.getElementById("search-pop");
    if (searchPanel && !searchPanel.hidden) {
      searchPanel.hidden = true;
      searchPanel.classList.remove("open");
      document.getElementById("search-toggle")?.setAttribute("aria-expanded", "false");
    }
    setAccountMenuOpen(Boolean(opening));
  });
  const activateDrawerTab = (tab) => {
    const panelId = tab?.getAttribute("aria-controls");
    if (!panelId) return;
    drawerTabs.forEach(item => {
      const active = item === tab;
      item.classList.toggle("is-active", active);
      item.setAttribute("aria-selected", String(active));
      item.tabIndex = active ? 0 : -1;
      const panel = document.getElementById(item.getAttribute("aria-controls"));
      if (panel) panel.hidden = !active;
    });
  };
  drawerTabs.forEach((tab, index) => {
    tab.addEventListener("click", () => activateDrawerTab(tab));
    tab.addEventListener("keydown", event => {
      if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
      event.preventDefault();
      const nextIndex = event.key === "Home" ? 0 : event.key === "End" ? drawerTabs.length - 1 : (index + (event.key === "ArrowLeft" ? 1 : -1) + drawerTabs.length) % drawerTabs.length;
      drawerTabs[nextIndex]?.focus();
      activateDrawerTab(drawerTabs[nextIndex]);
    });
  });
  menuToggle?.addEventListener("click", event => toggleMobileDrawer(event.currentTarget));
  drawerClose?.addEventListener("click", () => closeMobileDrawer());
  drawerBackdrop?.addEventListener("click", () => closeMobileDrawer());
  document.querySelectorAll("[data-cart-open]").forEach(button => button.addEventListener("click", event => {
    setAccountMenuOpen(false);
    closeMobileDrawer(false);
    const returnTarget = mobileDrawer?.contains(event.currentTarget) ? menuToggle : event.currentTarget;
    openCart(returnTarget);
  }));
  document.querySelectorAll("[data-mobile-menu]").forEach(button => button.addEventListener("click", event => toggleMobileDrawer(event.currentTarget)));
  document.querySelectorAll("[data-header-logout]").forEach(button => button.addEventListener("click", () => {
    try {
      sessionStorage.removeItem("waqt-demo-account");
      sessionStorage.removeItem("waqt-demo-email");
    } catch {}
    location.href = localPage("login");
  }));
  document.addEventListener("click", event => {
    if (accountMenu && !accountMenu.hidden && !accountControl?.contains(event.target)) setAccountMenuOpen(false);
    if (mobileDrawer && !mobileDrawer.hidden && !mobileDrawer.contains(event.target) && !menuToggle?.contains(event.target) && !event.target.closest("[data-mobile-menu]") && !drawerBackdrop?.contains(event.target)) closeMobileDrawer(false);
  });
  document.addEventListener("change", event => {
    const input = event.target.closest("[data-cart-quantity]");
    if (!input) return;
    const cart = getCart();
    const item = cart.find(entry => entry.id === input.dataset.id);
    if (!item) return;
    item.qty = Math.max(1, Number.parseInt(input.value, 10) || 1);
    if (!saveCart(cart)) return;
  });
  const cartOverlay = document.getElementById("cart-overlay");
  if (cartOverlay) cartOverlay.inert = true;
  document.getElementById("cart-toggle")?.addEventListener("click", (event) => {
    setAccountMenuOpen(false);
    closeMobileDrawer(false);
    openCart(event.currentTarget);
  });
  document.getElementById("close-cart")?.addEventListener("click", closeCart);
  document.getElementById("cart-overlay")?.addEventListener("click", (e) => {
    if (e.target.id === "cart-overlay") closeCart();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      const activeFilterPanel = document.getElementById("filter-panel");
      if (activeFilterPanel && !activeFilterPanel.hidden) {
        e.preventDefault();
        setFilterOpen(false);
        return;
      }
      if (accountMenu && !accountMenu.hidden) {
        setAccountMenuOpen(false);
        accountToggle?.focus();
      }
      if (mobileDrawer && !mobileDrawer.hidden) closeMobileDrawer();
      const search = document.getElementById("search-pop");
      if (search && !search.hidden) {
        search.hidden = true;
        search.classList.remove("open");
        document.getElementById("search-toggle")?.setAttribute("aria-expanded", "false");
        document.getElementById("search-toggle")?.focus();
      }
      if (document.getElementById("cart-overlay")?.classList.contains("open")) closeCart();
    }
    const activeFilterPanel = document.getElementById("filter-panel");
    if (e.key === "Tab" && activeFilterPanel && !activeFilterPanel.hidden) {
      const filterControls = getFilterFocusableElements(activeFilterPanel);
      if (!filterControls.length) {
        e.preventDefault();
        activeFilterPanel.focus();
        return;
      }
      const first = filterControls[0];
      const last = filterControls[filterControls.length - 1];
      if (!activeFilterPanel.contains(document.activeElement)) {
        e.preventDefault();
        (e.shiftKey ? last : first).focus();
      } else if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
      return;
    }
    if (e.key === "Tab" && mobileDrawer && !mobileDrawer.hidden) {
      const drawerControls = [...mobileDrawer.querySelectorAll("button:not(:disabled), a[href]")].filter(el => el.offsetParent !== null);
      if (drawerControls.length) {
        const first = drawerControls[0], last = drawerControls[drawerControls.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    }
    if (e.key === "Tab" && document.getElementById("cart-overlay")?.classList.contains("open")) {
      const controls = [...document.querySelectorAll("#cart-overlay button:not(:disabled), #cart-overlay a[href]")].filter((el) => el.offsetParent !== null);
      if (!controls.length) return;
      const first = controls[0], last = controls[controls.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  document
    .getElementById("checkout-btn")
    ?.addEventListener("click", () => { location.href = localPage("checkout"); });
  document.getElementById("search-toggle")?.addEventListener("click", () => {
    const panel = document.getElementById("search-pop");
    const trigger = document.getElementById("search-toggle");
    const opening = panel.hidden;
    if (opening) {
      setAccountMenuOpen(false);
      closeMobileDrawer(false);
    }
    panel.hidden = !opening;
    panel.classList.toggle("open", opening);
    trigger.setAttribute("aria-expanded", String(opening));
    if (opening) document.getElementById("search-input").focus();
  });
  const renderSearchResults = (input) => {
    if (!input) return;
    const results = document.getElementById(input.getAttribute("aria-controls"));
    if (!results) return;
    const query = input.value.trim();
    const found = findProducts(query);
    if (!query) {
      results.replaceChildren();
      results.hidden = true;
      input.setAttribute("aria-expanded", "false");
      return;
    }
    results.innerHTML = found.length
      ? found.map(product => {
          const name = escapeHtml(product.name);
          const href = escapeHtml(localPage("product-" + product.id));
          const image = escapeHtml(productAsset(product.image));
          const price = escapeHtml(arPrice(Number(product.price)));
          return `<a href="${href}" style="width: 100%; cursor: pointer;" class="search-result-link" role="option">
            <div data-test="search-result-item" class="search-result-item">
              <div data-test="item-image" class="search-result-image">
                <img src="${image}" alt="${name}" loading="lazy">
              </div>
              <div class="search-result-details">
                <h4>${name}</h4>
                <span data-test="text-price">${price}</span>
              </div>
            </div>
          </a>`;
        }).join("")
      : '<div class="search-results-empty" role="status">لا توجد نتائج مطابقة.</div>';
    results.hidden = false;
    input.setAttribute("aria-expanded", "true");
  };
  const handleSearchInput = (event) => renderSearchResults(event.currentTarget || event.target);
  const handleSearchKeydown = (event) => {
    const input = event.currentTarget;
    const results = document.getElementById(input.getAttribute("aria-controls"));
    if (!results || results.hidden) return;
    if (event.key === "Escape") {
      results.hidden = true;
      input.setAttribute("aria-expanded", "false");
    } else if (event.key === "ArrowDown") {
      const firstResult = results.querySelector("[role=option]");
      if (firstResult) {
        event.preventDefault();
        firstResult.focus();
      }
    }
  };
  const searchInputs = [
    document.getElementById("search-input"),
    document.getElementById("header-search-input"),
  ].filter(Boolean);
  searchInputs.forEach(input => {
    input.addEventListener("input", handleSearchInput);
    input.addEventListener("focus", () => renderSearchResults(input));
    input.addEventListener("keydown", handleSearchKeydown);
  });
  document.addEventListener("click", event => {
    document.querySelectorAll(".search-results-list:not([hidden])").forEach(results => {
      const form = results.closest("form");
      if (form && !form.contains(event.target)) {
        results.hidden = true;
        form.querySelector("input[type=search]")?.setAttribute("aria-expanded", "false");
      }
    });
  });
  const goSearch = (input) => { if(input?.value.trim()) location.href=localPage("search")+"?search="+encodeURIComponent(input.value.trim()); };
  document.getElementById("header-search-form")?.addEventListener("submit",e=>{e.preventDefault();goSearch(document.getElementById("header-search-input"));});
  document.getElementById("mobile-search-form")?.addEventListener("submit",e=>{e.preventDefault();goSearch(document.getElementById("search-input"));});
  document.getElementById("search-input")?.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();goSearch(e.target);}});
  const quantityInput = document.getElementById("quantity");
  if (quantityInput?.matches("input")) {
    quantityInput.addEventListener("change", () => {
      quantityInput.value = String(
        Math.max(1, Number.parseInt(quantityInput.value, 10) || 1),
      );
    });
  }
  document.addEventListener("click", (e) => {
    let b = e.target.closest("[data-add]");
    if (b) {
      const quantity =
        page === "product" && ["ap-royal", "carbon", "casio", "hublot", "rolex", "ap-arabic"].includes(slug)
          ? b.dataset.add === slug
            ? selectedProductQuantity()
            : 1
          : page === "product"
            ? selectedProductQuantity()
            : 1;
      if (add(b.dataset.add, quantity) && page === "product") openCart(b);
    }
    let remove = e.target.closest("[data-remove]");
    if (remove && !saveCart(getCart().filter((x) => x.id !== remove.dataset.remove))) return;
    let qty = e.target.closest("[data-qty]");
    if (qty) {
      const quantity = document.getElementById("quantity");
      const current = quantity?.matches("input")
        ? Number.parseInt(quantity.value, 10)
        : Number.parseInt(quantity?.textContent, 10);
      const next =
        qty.dataset.qty === "plus"
          ? (current || 1) + 1
          : Math.max(1, (current || 1) - 1);
      if (quantity?.matches("input")) quantity.value = String(next);
      else if (quantity) quantity.textContent = String(next);
    }
    let buy = e.target.closest("[data-buy]");
    if (buy) {
      const isCurrentProductBuy = page === "product" && buy.dataset.buy === slug;
      const quantity = isCurrentProductBuy ? selectedProductQuantity() : 1;
      if (!add(buy.dataset.buy, quantity)) return;
      if (
        page === "product" &&
        ((slug === "ap-arabic" && isCurrentProductBuy) ||
          slug === "ap-royal" ||
          (["carbon", "casio", "hublot", "rolex"].includes(slug) && isCurrentProductBuy))
      ) {
        location.href = localPage("checkout");
      } else {
        openCart(buy);
      }
    }
    let cartQty = e.target.closest("[data-cart-qty]");
    if (cartQty) { let c=getCart(),it=c.find(x=>x.id===cartQty.dataset.id); if(it){it.qty=cartQty.dataset.cartQty==="plus"?it.qty+1:Math.max(1,it.qty-1);if(!saveCart(c))return;} }
    let thumb = e.target.closest("[data-image]");
    if (thumb) {
      document.querySelectorAll(".thumb").forEach((x) => {
        x.classList.remove("active");
        x.setAttribute?.("aria-pressed", "false");
      });
      thumb.classList.add("active");
      thumb.setAttribute?.("aria-pressed", "true");
      document.getElementById("main-product-image").src = productAsset(thumb.dataset.image);
      const zoomControl = document.querySelector("[data-product-image-zoom]");
      zoomControl?.classList.remove("is-zoomed");
      zoomControl?.setAttribute("aria-pressed", "false");
      zoomControl?.setAttribute("aria-label", "مرر أو انقر للتكبير");
    }
  });
  if (page === "product" && ["ap-arabic", "ap-royal", "carbon", "casio", "hublot", "rolex"].includes(slug)) {
    const zoomControl = document.querySelector("[data-product-image-zoom]");
    const zoomImage = document.getElementById("main-product-image");
    zoomControl?.addEventListener("pointermove", (event) => {
      const bounds = zoomControl.getBoundingClientRect();
      const x = ((event.clientX - bounds.left) / bounds.width) * 100;
      const y = ((event.clientY - bounds.top) / bounds.height) * 100;
      if (zoomImage) zoomImage.style.transformOrigin = `${x}% ${y}%`;
    });
    zoomControl?.addEventListener("click", () => {
      const zoomed = zoomControl.classList.toggle("is-zoomed");
      zoomControl.setAttribute("aria-pressed", String(zoomed));
      zoomControl.setAttribute(
        "aria-label",
        zoomed ? "إلغاء تكبير صورة المنتج" : "مرر أو انقر للتكبير",
      );
    });
  }
  if (page === "product" && ["ap-royal", "carbon", "casio", "hublot", "rolex", "ap-arabic"].includes(slug)) {
    const stickyBar = document.querySelector(`.${slug}-product-sticky--desktop`);
    const productInfo = document.querySelector(`.${slug}-product-info`);
    if (stickyBar && productInfo && "IntersectionObserver" in window) {
      const stickyObserver = new IntersectionObserver(([entry]) => {
        stickyBar.classList.toggle("is-visible", !entry.isIntersecting);
      });
      stickyObserver.observe(productInfo);
    }
  }
  const filterPanel = document.getElementById("filter-panel");
  const filterScrim = document.getElementById("filter-scrim");
  let filterTrigger = null;
  let filterBackgroundInertStates = new Map();
  let filterBodyWasLocked = false;
  const setFilterBackgroundInert = (shouldInert) => {
    if (!filterPanel) return;
    if (shouldInert) {
      const protectedElements = new Set([filterPanel, filterScrim]);
      let current = filterPanel;
      while (current && current !== document.body) {
        const parent = current.parentElement;
        if (!parent) break;
        for (const sibling of parent.children) {
          if (sibling === current || protectedElements.has(sibling)) continue;
          if (!filterBackgroundInertStates.has(sibling)) {
            filterBackgroundInertStates.set(sibling, sibling.hasAttribute("inert"));
          }
          sibling.inert = true;
        }
        current = parent;
      }
      return;
    }
    for (const [element, wasInert] of filterBackgroundInertStates) {
      element.toggleAttribute("inert", wasInert);
    }
    filterBackgroundInertStates.clear();
  };
  const isFilterFocusTargetAvailable = (target) => Boolean(
    target?.isConnected &&
    !target.disabled &&
    !target.closest('[hidden], [inert], [aria-hidden="true"]') &&
    target.getClientRects().length > 0
  );
  const getFilterFocusableElements = (panel) => [...panel.querySelectorAll(
    'a[href], area[href], input:not([type="hidden"]), select, textarea, button, iframe, object, embed, [contenteditable="true"], [tabindex]'
  )].filter((element) =>
    !element.disabled &&
    element.tabIndex >= 0 &&
    isFilterFocusTargetAvailable(element) &&
    getComputedStyle(element).visibility !== "hidden"
  );
  const setFilterOpen = (open, openingTrigger = null) => {
    if (!filterPanel) return;
    const isOpen = !filterPanel.hidden;
    if (open === isOpen) return;
    if (open) {
      filterTrigger = openingTrigger?.isConnected
        ? openingTrigger
        : document.getElementById("filter-toggle");
      filterBodyWasLocked = document.body.classList.contains("filter-open");
      filterPanel.hidden = false;
      filterPanel.classList.add("open");
      filterPanel.setAttribute("aria-modal", "true");
      filterScrim?.removeAttribute("hidden");
      filterTrigger?.setAttribute("aria-expanded", "true");
      document.body.classList.add("filter-open");
      setFilterBackgroundInert(true);
      const initialFocus = document.getElementById("filter-close");
      if (isFilterFocusTargetAvailable(initialFocus)) {
        initialFocus.focus({ preventScroll: true });
      } else {
        filterPanel.focus({ preventScroll: true });
      }
      return;
    }
    filterPanel.hidden = true;
    filterPanel.classList.remove("open");
    filterPanel.removeAttribute("aria-modal");
    filterScrim?.setAttribute("hidden", "");
    const currentTrigger = filterTrigger?.isConnected
      ? filterTrigger
      : document.getElementById("filter-toggle");
    currentTrigger?.setAttribute("aria-expanded", "false");
    setFilterBackgroundInert(false);
    document.body.classList.toggle("filter-open", filterBodyWasLocked);
    const returnTarget = isFilterFocusTargetAvailable(filterTrigger)
      ? filterTrigger
      : document.getElementById("filter-toggle");
    if (isFilterFocusTargetAvailable(returnTarget)) {
      returnTarget.focus({ preventScroll: true });
    } else {
      const fallback = document.getElementById("app");
      if (fallback) {
        const previousTabindex = fallback.getAttribute("tabindex");
        fallback.setAttribute("tabindex", "-1");
        fallback.focus({ preventScroll: true });
        if (previousTabindex === null) fallback.removeAttribute("tabindex");
        else fallback.setAttribute("tabindex", previousTabindex);
      }
    }
    filterTrigger = null;
  };
  document.addEventListener("focusin", (event) => {
    if (!filterPanel || filterPanel.hidden || filterPanel.contains(event.target)) return;
    const focusable = getFilterFocusableElements(filterPanel);
    (focusable[0] || filterPanel).focus({ preventScroll: true });
  });
  document.getElementById("filter-toggle")?.addEventListener("click", (event) =>
    setFilterOpen(true, event.currentTarget),
  );
  document.getElementById("filter-close")?.addEventListener("click", () => setFilterOpen(false));
  filterScrim?.addEventListener("click", () => setFilterOpen(false));
  document.querySelectorAll("[data-accordion]").forEach(btn=>btn.addEventListener("click",()=>{const target=document.getElementById(btn.dataset.accordion==="group"?"filter-groups":"filter-price");const opening=target.hidden;target.hidden=!opening;btn.setAttribute("aria-expanded",String(opening));btn.querySelector("span").textContent=opening?"－":"＋";}));
  const updateSearchFilterResetState = () => {
    if (page !== "search") return;
    const resetButton = document.getElementById("filter-reset");
    if (!resetButton) return;

    const hasPrice = Boolean(
      document.getElementById("min-price")?.value ||
      document.getElementById("max-price")?.value,
    );
    const collection = document.querySelector("#filter-groups input");
    resetButton.disabled = !hasPrice && collection?.checked !== false;
  };
  const applyFilters = () => {
    const min = Number(document.getElementById("min-price")?.value || 0);
    const max = Number(document.getElementById("max-price")?.value || 100000);
    const q = new URLSearchParams(location.search).get("search") || "";
    const isSearchRoute = page === "search";
    const normalizedQuery = normalizeSearchText(q);
    const searchRouteResults = isSearchRoute && normalizedQuery ? findProducts(q) : null;
    const filterCandidates = searchRouteResults ?? products;
    const inCollection = document.querySelector("#filter-groups input")?.checked !== false;
    let set = filterCandidates.filter((product) =>
      inCollection &&
      product.price >= min &&
      product.price <= max &&
      (isSearchRoute || !q ||
        product.name.toLocaleLowerCase("en").includes(q.toLocaleLowerCase("en")) ||
        product.desc.toLocaleLowerCase("ar").includes(q.toLocaleLowerCase("ar"))),
    );
    const sort = document.getElementById("sort")?.value;
    if (sort === "low" || sort === "featured") set.sort((a, b) => a.price - b.price);
    if (sort === "high") set.sort((a, b) => b.price - a.price);
    if (sort === "name") set.sort((a, b) => a.name.localeCompare(b.name));

    const grid = document.getElementById("shop-grid");
    if (grid) {
      grid.innerHTML = set.length
        ? productGrid(set)
        : '<p class="search-empty">لا توجد ساعات تطابق خيارات التصفية.</p>';
    }
    const count = document.getElementById("product-count");
    if (count) count.textContent = `${new Intl.NumberFormat("ar-EG").format(set.length)} منتجات`;
    updateSearchFilterResetState();
  };
  document.getElementById("sort")?.addEventListener("change", applyFilters);
  ["min-price", "max-price"].forEach((id) =>
    document.getElementById(id)?.addEventListener("input", applyFilters),
  );
  document.querySelector("#filter-groups input")?.addEventListener("change", updateSearchFilterResetState);
  document.getElementById("filter-apply")?.addEventListener("click", () => {
    if (page === "shop" || page === "search") applyFilters();
    setFilterOpen(false);
  });
  document.getElementById("filter-reset")?.addEventListener("click", () => {
    document.getElementById("min-price").value = "";
    document.getElementById("max-price").value = "";
    const collection = document.querySelector("#filter-groups input");
    if (collection) collection.checked = true;
    applyFilters();
  });
  const searchForm=document.querySelector("#search-pop form");
  const couponInput = document.getElementById("coupon");
  const couponButton = document.getElementById("coupon-apply");
  couponInput?.addEventListener("input", () => { if (couponButton) couponButton.disabled = !couponInput.value.trim(); });
  document.getElementById("cart-coupon-form")?.addEventListener("submit", (event) => {
    event.preventDefault();
    const note = document.getElementById("coupon-note");
    if (note) note.textContent = "لا يمكن التحقق من القسائم في هذه النسخة المحلية؛ لم يُطبق خصم.";
  });
  document.getElementById("demo-login-form")?.addEventListener("submit", event => {
    event.preventDefault();
    if (!event.currentTarget.reportValidity()) return;
    const email = String(new FormData(event.currentTarget).get("email") || "").trim();
    if (!email) return;

    let storedAccount;
    try {
      storedAccount = sessionStorage.getItem("waqt-demo-account");
    } catch {
      const status = document.getElementById("login-note");
      if (status) status.textContent = "تعذر الوصول إلى جلسة هذا المتصفح؛ لم يتم تسجيل الدخول التجريبي.";
      return;
    }
    let previous = {};
    try { previous = JSON.parse(storedAccount || "{}") || {}; } catch {}

    if (!saveDemoAccountSession({ name: previous.name || email.split("@")[0], email }, email)) {
      const status = document.getElementById("login-note");
      if (status) status.textContent = "تعذر حفظ جلسة هذا المتصفح؛ لم يتم تسجيل الدخول التجريبي.";
      return;
    }
    location.href = localPage("account");
  });
  document.getElementById("demo-register-form")?.addEventListener("submit", event => {
    event.preventDefault();
    if (!event.currentTarget.reportValidity()) return;
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name") || "").trim();
    const email = String(form.get("email") || "").trim();
    const password = String(form.get("password") || "");
    const confirm = String(form.get("confirmPassword") || "");
    const status = document.getElementById("register-status");
    if (password !== confirm) {
      if (status) status.textContent = "كلمتا المرور غير متطابقتين. لم يتم إنشاء الملف التجريبي.";
      return;
    }
    if (!saveDemoAccountSession({ name, email }, email)) {
      if (status) status.textContent = "تعذر حفظ الملف التجريبي في جلسة هذا المتصفح؛ لم يتم تسجيل الدخول.";
      return;
    }
    location.href = localPage("account");
  });
  document.getElementById("demo-logout")?.addEventListener("click", () => {
    sessionStorage.removeItem("waqt-demo-account");
    sessionStorage.removeItem("waqt-demo-email");
    location.href = localPage("login");
  });

  const profileForm = document.getElementById("account-profile-form");
  const profileEditButtons = [...document.querySelectorAll("[data-account-edit]")];
  const profileStatus = document.getElementById("account-profile-status");
  let profileReturnFocus = null;
  const closeProfileForm = (focusButton = null) => {
    if (!profileForm) return;
    profileForm.hidden = true;
    profileEditButtons.forEach(button => button.setAttribute("aria-expanded", "false"));
    focusButton?.focus();
  };
  profileEditButtons.forEach(button => button.addEventListener("click", () => {
    if (!profileForm) return;
    profileReturnFocus = button;
    profileForm.hidden = false;
    profileEditButtons.forEach(item => item.setAttribute("aria-expanded", "true"));
    profileForm.elements.namedItem(button.dataset.accountEdit)?.focus();
  }));
  profileForm?.addEventListener("submit", event => {
    event.preventDefault();
    if (!profileForm.reportValidity()) return;

    let account = null;
    try { account = JSON.parse(sessionStorage.getItem("waqt-demo-account") || "null"); } catch {}
    if (!account || typeof account !== "object") {
      if (profileStatus) profileStatus.textContent = "لم يُعثر على ملف تجريبي في هذه الجلسة.";
      return;
    }

    const data = new FormData(profileForm);
    const name = String(data.get("name") || "").trim();
    const email = String(data.get("email") || "").trim();
    const phone = String(data.get("phone") || "").trim();
    if (name.length < 2) {
      if (profileStatus) profileStatus.textContent = "أدخل اسمًا مكوّنًا من حرفين على الأقل.";
      profileForm.elements.namedItem("name")?.focus();
      return;
    }
    const oldOwner = String(account.email || "").trim().toLowerCase();
    const newOwner = email.toLowerCase();
    try {
      if (oldOwner && newOwner && oldOwner !== newOwner) {
        const storedAddresses = sessionStorage.getItem("waqt-demo-addresses");
        if (storedAddresses) {
          const addresses = JSON.parse(storedAddresses);
          if (Array.isArray(addresses)) {
            sessionStorage.setItem("waqt-demo-addresses", JSON.stringify(addresses.map(address =>
              address && typeof address === "object" && String(address.ownerEmail || "").trim().toLowerCase() === oldOwner
                ? { ...address, ownerEmail: newOwner }
                : address
            )));
          }
        }
      }
      account.name = name;
      account.email = email;
      account.phone = phone;
      sessionStorage.setItem("waqt-demo-account", JSON.stringify(account));
      sessionStorage.setItem("waqt-demo-email", email);
      window.location.reload();
    } catch {
      if (profileStatus) profileStatus.textContent = "تعذر حفظ التغييرات في جلسة هذا المتصفح؛ لم يكتمل التحديث.";
    }
  });
  document.getElementById("account-profile-cancel")?.addEventListener("click", () => {
    closeProfileForm(profileReturnFocus);
  });
  const deleteConfirmation = document.getElementById("account-delete-confirmation");
  const deleteOpenButton = document.getElementById("account-delete-open");
  deleteOpenButton?.addEventListener("click", () => {
    if (!deleteConfirmation) return;
    deleteConfirmation.hidden = false;
    document.getElementById("account-delete-confirm")?.focus();
  });
  document.getElementById("account-delete-cancel")?.addEventListener("click", () => {
    if (!deleteConfirmation) return;
    deleteConfirmation.hidden = true;
    deleteOpenButton?.focus();
  });
  document.getElementById("account-delete-confirm")?.addEventListener("click", () => {
    sessionStorage.removeItem("waqt-demo-account");
    sessionStorage.removeItem("waqt-demo-email");
    window.location.reload();
  });
  const addressApp = document.getElementById("app");
  let addressReturnFocus = null;
  const renderAddressPage = () => {
    if (addressApp) addressApp.innerHTML = addressesPage();
  };
  const closeAddressForm = () => {
    const form = document.getElementById("address-form");
    if (!form) return;
    form.hidden = true;
    addressReturnFocus?.focus();
  };

  addressApp?.addEventListener("click", (event) => {
    const addressForm = document.getElementById("address-form");
    const addressDeleteConfirmation = document.getElementById("address-delete-confirmation");
    const addButton = event.target.closest("#address-add");
    const editButton = event.target.closest("[data-address-edit]");
    const deleteButton = event.target.closest("[data-address-delete]");
    if (addButton && addressForm) {
      let account;
      try { account = JSON.parse(sessionStorage.getItem("waqt-demo-account") || "{}"); } catch {
        toast("تعذر الوصول إلى جلسة هذا المتصفح؛ لم يتم فتح نموذج العنوان.");
        return;
      }
      if (!account?.email) return;
      addressReturnFocus = addButton;
      addressForm.reset();
      addressForm.dataset.addressId = "";
      addressForm.hidden = false;
      document.getElementById("address-form-title").textContent = "إضافة عنوان جديد";
      const defaultCheckbox = addressForm.elements.namedItem("isDefault");
      defaultCheckbox.checked = getDemoAddresses(account.email).length === 0;
      addressForm.elements.namedItem("name").focus();
      return;
    }
    if (editButton && addressForm) {
      let account;
      try { account = JSON.parse(sessionStorage.getItem("waqt-demo-account") || "{}"); } catch {
        toast("تعذر الوصول إلى جلسة هذا المتصفح؛ لم يتم فتح العنوان.");
        return;
      }
      if (!account?.email) return;
      const current = getDemoAddresses(account.email).find((item) => item.id === editButton.dataset.addressEdit);
      if (!current) return;
      addressReturnFocus = editButton;
      addressForm.dataset.addressId = current.id;
      addressForm.elements.namedItem("name").value = current.name || "";
      addressForm.elements.namedItem("phone").value = current.phone || "";
      addressForm.elements.namedItem("country").value = current.country || "";
      addressForm.elements.namedItem("governorate").value = current.governorate || "";
      addressForm.elements.namedItem("city").value = current.city || "";
      addressForm.elements.namedItem("district").value = current.district || "";
      addressForm.elements.namedItem("details").value = current.details || "";
      addressForm.elements.namedItem("isDefault").checked = Boolean(current.isDefault);
      document.getElementById("address-form-title").textContent = "تعديل العنوان";
      addressForm.hidden = false;
      addressForm.elements.namedItem("name").focus();
      return;
    }
    if (deleteButton && addressDeleteConfirmation) {
      addressReturnFocus = deleteButton;
      addressDeleteConfirmation.dataset.addressId = deleteButton.dataset.addressDelete;
      addressDeleteConfirmation.hidden = false;
      document.getElementById("address-delete-confirm")?.focus();
      return;
    }
    if (event.target.closest("#address-cancel")) closeAddressForm();
    if (event.target.closest("#address-delete-cancel") && addressDeleteConfirmation) {
      addressDeleteConfirmation.hidden = true;
      addressReturnFocus?.focus();
    }
    if (event.target.closest("#address-delete-confirm") && addressDeleteConfirmation) {
      let account;
      try { account = JSON.parse(sessionStorage.getItem("waqt-demo-account") || "{}"); } catch {
        toast("تعذر الوصول إلى جلسة هذا المتصفح؛ لم يتم حذف العنوان.");
        return;
      }
      if (!account?.email) return;
      const remaining = getDemoAddresses(account.email).filter((item) => item.id !== addressDeleteConfirmation.dataset.addressId);
      if (remaining.length && !remaining.some((item) => item.isDefault)) remaining[0].isDefault = true;
      if (!saveDemoAddresses(account.email, remaining)) {
        toast("تعذر حفظ التغييرات في جلسة هذا المتصفح؛ لم يتم حذف العنوان.");
        return;
      }
      renderAddressPage();
      document.getElementById("address-add")?.focus();
    }
  });

  addressApp?.addEventListener("submit", (event) => {
    const form = event.target.closest("#address-form");
    if (!form) return;
    event.preventDefault();
    if (!form.reportValidity()) return;
    let account;
    try {
      const storedAccount = sessionStorage.getItem("waqt-demo-account");
      if (!storedAccount) {
        renderAddressPage();
        return;
      }
      account = JSON.parse(storedAccount);
    } catch {
      toast("تعذر الوصول إلى جلسة هذا المتصفح؛ لم يتم حفظ العنوان.");
      return;
    }
    if (!account?.email) {
      renderAddressPage();
      return;
    }
    const current = getDemoAddresses(account.email);
    const data = new FormData(form);
    const editingId = form.dataset.addressId;
    const isDefault = data.get("isDefault") === "on" || current.length === 0;
    const next = current.map((item) => ({
      ...item,
      isDefault: isDefault ? false : Boolean(item.isDefault),
    }));
    const address = {
      id: editingId || `${Date.now()}`,
      name: String(data.get("name") || "").trim(),
      phone: String(data.get("phone") || "").trim(),
      country: String(data.get("country") || "").trim(),
      governorate: String(data.get("governorate") || "").trim(),
      city: String(data.get("city") || "").trim(),
      district: String(data.get("district") || "").trim(),
      details: String(data.get("details") || "").trim(),
      isDefault,
    };
    const index = next.findIndex((item) => item.id === editingId);
    if (index >= 0) next[index] = address;
    else next.push(address);
    if (!next.some((item) => item.isDefault)) next[0].isDefault = true;

    if (!saveDemoAddresses(account.email, next)) {
      toast("تعذر حفظ العنوان في جلسة هذا المتصفح؛ لم يتم حفظ التغييرات.");
      return;
    }
    renderAddressPage();
    document.getElementById("address-add")?.focus();
  });

  let checkoutEditingId = "";
  const readCheckoutAddresses = () => getCheckoutAddressList();
  const saveCheckoutAddresses = value => {
    try {
      const account = JSON.parse(sessionStorage.getItem("waqt-demo-account") || "null");
      if (account?.email) {
        if (!saveDemoAddresses(account.email, value)) {
          const status = document.getElementById("checkout-status");
          if (status) status.textContent = "تعذر حفظ العنوان محليًا في هذا المتصفح.";
          return false;
        }
      } else {
        localStorage.setItem("waqt-checkout-addresses", JSON.stringify(value));
        try { sessionStorage.setItem("waqt-checkout-addresses", JSON.stringify(value)); } catch {}
      }
      return true;
    } catch {
      const status = document.getElementById("checkout-status");
      if (status) status.textContent = "تعذر حفظ العنوان محليًا في هذا المتصفح.";
      return false;
    }
  };
  function bindCheckoutInteractions() {
    const form = document.getElementById("checkout-address-form");
    const closeForm = () => { if (!form) return; form.hidden = true; form.reset(); checkoutEditingId = ""; document.getElementById("checkout-address-form-title").textContent = "إضافة عنوان"; };
    document.getElementById("checkout-add-address")?.addEventListener("click", () => { if (!form) return; closeForm(); form.hidden = false; document.getElementById("checkout-address-form-title").textContent = "إضافة عنوان"; form.querySelector("input[name=name]")?.focus(); });
    document.getElementById("checkout-cancel-address")?.addEventListener("click", closeForm);
    form?.addEventListener("submit", event => {
      event.preventDefault(); if (!form.reportValidity()) return;
      const formData = new FormData(form), addresses = readCheckoutAddresses();
      const address = { id: checkoutEditingId || `checkout-${Date.now()}`, name: String(formData.get("name") || "").trim(), phone: String(formData.get("phone") || "").trim(), country: String(formData.get("country") || "").trim(), governorate: String(formData.get("governorate") || "").trim(), city: String(formData.get("city") || "").trim(), district: String(formData.get("district") || "").trim(), details: String(formData.get("details") || "").trim(), isDefault: formData.has("isDefault") };
      const index = addresses.findIndex(item => item.id === checkoutEditingId);
      if (address.isDefault) addresses.forEach(item => item.isDefault = false);
      if (index >= 0) addresses[index] = address; else addresses.push(address);
      if (!addresses.some(item => item.isDefault)) addresses[0].isDefault = true;
      if (!saveCheckoutAddresses(addresses)) return;
      if (!saveCheckoutDraft({ addressId: address.id, address, regionId: "" })) {
        const status = document.getElementById("checkout-status");
        if (status) status.textContent = "تعذر حفظ بيانات الطلب محليًا.";
        return;
      }
      app.innerHTML = checkoutPage();
      const status = document.getElementById("checkout-status");
      if (status) status.textContent = "حُفظ العنوان محليًا.";
      bindCheckoutInteractions();
    });
    document.querySelectorAll("[data-checkout-edit]").forEach(button => button.addEventListener("click", () => {
      const address = readCheckoutAddresses().find(item => item.id === button.dataset.checkoutEdit); if (!address || !form) return;
      form.hidden = false; checkoutEditingId = address.id; form.dataset.editingId = address.id; document.getElementById("checkout-address-form-title").textContent = "تعديل العنوان";
      for (const key of ["name","phone","country","governorate","city","district","details"]) form.elements[key].value = address[key] || "";
      form.elements.isDefault.checked = Boolean(address.isDefault); form.querySelector("input[name=name]")?.focus();
    }));
    document.querySelectorAll("[data-checkout-delete]").forEach(button => button.addEventListener("click", () => {
      const currentAddresses = readCheckoutAddresses();
      const addresses = currentAddresses.filter(item => item.id !== button.dataset.checkoutDelete);
      if (!saveCheckoutAddresses(addresses)) return;
      const draft = readCheckoutDraft();
      if (String(draft.addressId || checkoutDraftValue("addressId", "waqt-checkout-selected-address")) === button.dataset.checkoutDelete) {
        if (!saveCheckoutDraft({ addressId: "", address: null, regionId: "" })) {
          const addressesRestored = saveCheckoutAddresses(currentAddresses);
          const status = document.getElementById("checkout-status");
          if (status) status.textContent = addressesRestored
            ? "تعذر تحديث بيانات الطلب محليًا؛ لم يتم حذف العنوان."
            : "تعذر تحديث بيانات الطلب واستعادة قائمة العناوين؛ أعد تحميل الصفحة قبل المتابعة.";
          return;
        }
        try { sessionStorage.removeItem("waqt-checkout-selected-address"); sessionStorage.removeItem("waqt-delivery-region"); } catch {}
      }
      app.innerHTML = checkoutPage(); bindCheckoutInteractions();
    }));
    document.querySelectorAll("input[name=checkout-address]").forEach(radio => radio.addEventListener("change", () => {
      const address = readCheckoutAddresses().find(item => String(item.id) === String(radio.value));
      saveCheckoutDraft({ addressId: radio.value, address: address || null, regionId: "" });
      document.querySelectorAll("[data-checkout-address-card]").forEach(card => card.classList.toggle("is-selected", card.dataset.checkoutAddressCard === radio.value));
      refreshCheckoutShippingSummary();
    }));
    document.querySelectorAll("[data-checkout-method]").forEach(button => {
      button.addEventListener("click", () => {
        const isPickup = button.dataset.checkoutMethod === "pickup";
        document.querySelectorAll("[data-checkout-method]").forEach(option => {
          const selected = option === button;
          option.classList.toggle("is-selected", selected);
          option.setAttribute("aria-checked", String(selected));
          option.tabIndex = selected ? 0 : -1;
        });
        saveCheckoutDraft({ method: isPickup ? "pickup" : "delivery" });
        document.getElementById("checkout-method-note").textContent = isPickup ? "تم اختيار الاستلام من المتجر للمعاينة؛ تفاصيل موقع الاستلام غير متاحة في النسخة المحلية." : "سيُستخدم العنوان المحدد للتوصيل.";
        refreshCheckoutShippingSummary();
      });
      button.addEventListener("keydown", event => {
        if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) return;
        event.preventDefault();
        const options = [...document.querySelectorAll("[data-checkout-method]")];
        const currentIndex = options.indexOf(button);
        const step = event.key === "ArrowLeft" || event.key === "ArrowDown" ? 1 : -1;
        const next = options[(currentIndex + step + options.length) % options.length];
        next?.click();
        next?.focus();
      });
    });
    document.getElementById("checkout-seller-notes")?.addEventListener("input", event => {
      saveCheckoutDraft({ sellerNotes: event.currentTarget.value });
    });
    document.getElementById("checkout-coupon")?.addEventListener("input", event => {
      saveCheckoutDraft({ couponCode: event.currentTarget.value });
    });
    document.getElementById("checkout-coupon-form")?.addEventListener("submit", event => { event.preventDefault(); const value = document.getElementById("checkout-coupon").value.trim(); document.getElementById("checkout-coupon-note").textContent = value ? "تعذّر التحقق من الكوبون في هذه النسخة المحلية؛ لم يُطبّق خصم." : "أدخل كوبون الخصم أولًا."; });
    document.getElementById("checkout-continue")?.addEventListener("click", () => {
      const status = document.getElementById("checkout-status");
      const cart = getCart().filter(item => products.some(product => product.id === item.id) && Number(item.qty) > 0);
      const method = document.querySelector("[data-checkout-method].is-selected")?.dataset.checkoutMethod;
      const addressId = document.querySelector("input[name=checkout-address]:checked")?.value || checkoutDraftValue("addressId", "waqt-checkout-selected-address");
      const address = readCheckoutAddresses().find(item => String(item.id) === String(addressId)) || (readCheckoutDraft().address || null);
      if (!cart.length) { status.textContent = "أضف منتجات إلى السلة قبل المتابعة."; return; }
      if (!["delivery", "pickup"].includes(method)) { status.textContent = "اختر طريقة الاستلام قبل المتابعة."; return; }
      if (method === "delivery" && !address) { status.textContent = "أضف عنوانًا أو اختر عنوانًا محفوظًا قبل المتابعة."; document.getElementById("checkout-add-address")?.focus(); return; }
      if (method === "delivery" && ["name", "phone", "country", "governorate", "city", "details"].some(key => !String(address?.[key] || "").trim())) {
        status.textContent = "أكمل بيانات الاسم والهاتف والعنوان قبل متابعة التوصيل.";
        document.querySelector("[data-checkout-edit]")?.focus();
        return;
      }
      const account = (() => { try { return JSON.parse(sessionStorage.getItem("waqt-demo-account") || "null"); } catch { return null; } })();
      const draft = saveCheckoutDraft({
        started: true,
        stage: "delivery",
        method,
        addressId: address?.id || "",
        address,
        customer: { name: address?.name || account?.name || "", email: account?.email || "", phone: address?.phone || account?.phone || "" },
        items: cart.map(item => ({ id: item.id, qty: Math.max(1, Number(item.qty) || 1) })),
        sellerNotes: document.getElementById("checkout-seller-notes")?.value || "",
        couponCode: document.getElementById("checkout-coupon")?.value || "",
        regionId: checkoutDraftValue("regionId", "waqt-delivery-region"),
        paymentMethod: checkoutDraftValue("paymentMethod", "waqt-delivery-payment"),
      });
      if (!draft) { status.textContent = "تعذر حفظ بيانات الطلب محليًا؛ لم يتم الانتقال."; return; }
      window.location.href = localPage("checkout-delivery");
    });
  }
  bindCheckoutInteractions();
  if (page === "checkout") {
    window.addEventListener("waqt:cart-updated", refreshCheckoutShippingSummary);
    window.addEventListener("pageshow", refreshCheckoutShippingSummary);
  }
  document.querySelectorAll("[data-payment-demo]").forEach(button => {
    button.addEventListener("click", () => {
      const key = button.dataset.paymentDemo;
      const panel = document.querySelector(`[data-payment-panel="${key}"]`);
      const opening = button.getAttribute("aria-expanded") !== "true";
      document.querySelectorAll("[data-payment-demo]").forEach(other => other.setAttribute("aria-expanded", "false"));
      document.querySelectorAll("[data-payment-panel]").forEach(other => {
        other.hidden = true;
      });
      button.setAttribute("aria-expanded", String(opening));
      if (panel) panel.hidden = !opening;
      const status = document.getElementById("waqt-payment-status");
      if (status) {
        status.textContent = opening
          ? "اختيار تجريبي فقط — لم يتم الدفع أو إنشاء طلب."
          : "لم يتم اختيار أي وسيلة. كل الخيارات في هذه الصفحة تجريبية.";
      }
    });
  });

  const trackerLauncher = document.getElementById("show-tracking-demo");
  const trackerDemo = document.getElementById("waqt-tracker-demo");
  trackerLauncher?.addEventListener("click", () => {
    if (!trackerDemo) return;
    trackerDemo.hidden = false;
    trackerLauncher.setAttribute("aria-expanded", "true");
    trackerDemo.scrollIntoView({ behavior: "smooth", block: "start" });
    if (!trackerDemo.querySelector(".tracker-demo-controls")) {
      const controls = document.createElement("div");
      controls.className = "tracker-demo-controls";
      controls.innerHTML = '<p class="tracker-demo-disclaimer" role="status">بيانات وهمية للعرض فقط؛ لا يوجد طلب فعلي أو موقع مندوب مباشر.</p><button type="button" data-stage="0" aria-pressed="true">قيد التجهيز</button><button type="button" data-stage="1" aria-pressed="false">خرج للتوصيل</button><button type="button" data-stage="2" aria-pressed="false">تم التسليم (تجريبي)</button><button type="button" class="tracker-demo-close" aria-label="إغلاق المعاينة"><svg aria-hidden="true" width="16" height="16" viewBox="0 0 18 18"><path fill="currentColor" d="M1.99.99c-.407 0-.773.247-.926.624-.153.377-.063.81.229 1.093L7.586 9l-6.293 6.293c-.261.25-.367.623-.275.974.091.35.365.624.715.715.35.092.723-.014.974-.275L9 10.414l6.293 6.293c.25.261.623.367.974.275.35-.091.624-.365.715-.715.092-.35-.014-.723-.275-.974L10.414 9l6.293-6.293c.296-.287.385-.727.224-1.107-.16-.38-.538-.622-.95-.61-.26.008-.507.117-.688.303L9 7.586 2.707 1.293C2.519 1.099 2.26.99 1.99.99z"></path></svg></button>';
      const tracker = trackerDemo.querySelector("#tracker");
      tracker?.prepend(controls);
      const stages = [
        { title: "قيد التجهيز", desc: "هذا تحديث توضيحي فقط؛ لا يوجد طلب مرتبط." },
        { title: "خرج للتوصيل", desc: "موقع المندوب والوقت المتوقع غير متصلين بخدمة حقيقية." },
        { title: "تم التسليم (تجريبي)", desc: "حالة محاكاة فقط؛ لا تعني تسليم طلب حقيقي." }
      ];
      controls.addEventListener("click", event => {
        const target = event.target.closest("button");
        if (!target) return;
        if (target.classList.contains("tracker-demo-close")) {
          trackerDemo.hidden = true;
          trackerLauncher.setAttribute("aria-expanded", "false");
          trackerLauncher.focus();
          return;
        }
        if (target.dataset.stage === undefined) return;
        const index = Number(target.dataset.stage);
        controls.querySelectorAll("[data-stage]").forEach(stageButton => {
          stageButton.setAttribute("aria-pressed", String(stageButton === target));
        });
        const title = trackerDemo.querySelector("#status-title");
        const desc = trackerDemo.querySelector("#status-description");
        const num = trackerDemo.querySelector("#progress-number");
        if (title) title.textContent = stages[index].title;
        if (desc) desc.textContent = stages[index].desc;
        if (num) num.textContent = `${index + 1} / 3`;
      });
    }
  });
  document.getElementById("waqt-refresh-page")?.addEventListener("click", () => window.location.reload());
  document.getElementById("waqt-500-retry")?.addEventListener("click",()=>location.reload());
  const contactForm = document.getElementById("contact-form");
  const phoneCountry = document.getElementById("phone-country");
  const phoneInput = document.getElementById("phone");
  const phoneCountryFlag = document.getElementById("phone-country-flag");
  const phoneCountryToggle = document.getElementById("phone-country-toggle");
  const phoneCountryMenu = document.getElementById("phone-country-menu");
  const phoneCountryOptions = Array.from(phoneCountryMenu?.querySelectorAll("[role=option]") || []);
  const syncPhoneCountryControl = () => {
    if (!phoneCountry) return;
    const selected = phoneCountry.selectedOptions[0];
    const code = phoneCountry.value;
    const dial = selected?.dataset.dialCode || "";
    const name = selected?.textContent.trim() || code;
    if (phoneCountryFlag) phoneCountryFlag.src = `${base}assets/flags/${code === "ZZ" ? "zz" : code.toLowerCase()}.svg`;
    phoneCountryToggle?.setAttribute("aria-label", `${name} ${dial}`.trim());
    phoneCountryOptions.forEach(option => option.setAttribute("aria-selected", String(option.dataset.countryCode === code)));
  };
  const setPhoneCountryMenuOpen = (open, focusSelected = false) => {
    if (!phoneCountryMenu || !phoneCountryToggle) return;
    phoneCountryToggle.setAttribute("aria-expanded", String(open));
    phoneCountryMenu.hidden = !open;
    if (open) {
      const anchor = phoneCountryToggle.getBoundingClientRect();
      const safeBottom = window.matchMedia("(max-width: 600px)").matches ? 88 : 12;
      const availableBelow = window.innerHeight - anchor.bottom - safeBottom;
      const availableAbove = anchor.top - 12;
      const maxHeight = Number.parseFloat(getComputedStyle(phoneCountryMenu).maxHeight) || 330;
      const requiredHeight = Math.min(phoneCountryMenu.scrollHeight, maxHeight);
      phoneCountryMenu.dataset.placement = availableBelow < requiredHeight && availableAbove > availableBelow ? "above" : "below";
    }
    if (open && focusSelected) (phoneCountryOptions.find(option => option.dataset.countryCode === phoneCountry?.value) || phoneCountryOptions[0])?.focus();
  };
  phoneCountryToggle?.addEventListener("click", () => setPhoneCountryMenuOpen(phoneCountryMenu?.hidden, phoneCountryMenu?.hidden));
  phoneCountryToggle?.addEventListener("keydown", event => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      setPhoneCountryMenuOpen(true, true);
    }
  });
  phoneCountryMenu?.addEventListener("click", event => {
    const option = event.target.closest("[role=option]");
    if (!option) return;
    phoneCountry.value = option.dataset.countryCode;
    phoneCountry.dispatchEvent(new Event("change", { bubbles: true }));
    setPhoneCountryMenuOpen(false);
    phoneCountryToggle?.focus();
  });
  phoneCountryMenu?.addEventListener("keydown", event => {
    const currentIndex = phoneCountryOptions.indexOf(event.target.closest("[role=option]"));
    let nextIndex = currentIndex;
    if (event.key === "ArrowDown") nextIndex = Math.min(phoneCountryOptions.length - 1, currentIndex + 1);
    else if (event.key === "ArrowUp") nextIndex = Math.max(0, currentIndex - 1);
    else if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = phoneCountryOptions.length - 1;
    else if (event.key === "Escape") {
      event.preventDefault();
      setPhoneCountryMenuOpen(false);
      phoneCountryToggle?.focus();
      return;
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      event.target.closest("[role=option]")?.click();
      return;
    } else return;
    event.preventDefault();
    phoneCountryOptions[nextIndex]?.focus();
  });
  document.addEventListener("click", event => {
    if (!event.target.closest(".contact-phone-country")) setPhoneCountryMenuOpen(false);
  });
  phoneCountry?.addEventListener("change", () => {
    syncPhoneCountryControl();
    if (!phoneInput) return;
    const previousPrefix = phoneInput.dataset.dialCode || "";
    const nextPrefix = phoneCountry.selectedOptions[0]?.dataset.dialCode || "";
    const currentValue = phoneInput.value.trim();
    const localNumber = previousPrefix && currentValue.startsWith(previousPrefix)
      ? currentValue.slice(previousPrefix.length).trim()
      : currentValue;
    phoneInput.dataset.dialCode = nextPrefix;
    phoneInput.value = [nextPrefix, localNumber].filter(Boolean).join(" ");
  });
  syncPhoneCountryControl();
  contactForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!contactForm.reportValidity()) return;
    const data = new FormData(contactForm);
    const countryLabel = phoneCountry?.selectedOptions[0]?.textContent.trim() || "";
    const subject = encodeURIComponent(`${data.get("subjectTitle")} — استفسار من ${data.get("name")}`);
    const body = encodeURIComponent([
      `الاسم: ${data.get("name")}`,
      `البريد الإلكتروني: ${data.get("email")}`,
      `الدولة: ${countryLabel}`,
      `الهاتف: ${data.get("phone")}`,
      `الموضوع: ${data.get("subjectTitle")}`,
      `نص الرسالة: ${data.get("subjectBody")}`,
    ].join("\n"));
    window.location.href = `mailto:waqt2u@gmail.com?subject=${subject}&body=${body}`;
  });
}
header();
footer();
render();
bind();
initHomeProductsCarousel();
updateCart();

// Small public loader: the component runtime and its CSS are both fetched only on explicit mount.
(() => {
  let runtimePromise = null;
  const pending = new WeakMap();
  const instanceStates = new WeakMap();

  function loadRuntime() {
    if (window.WAQTWatchRequestRuntime) return Promise.resolve(window.WAQTWatchRequestRuntime);
    if (runtimePromise) return runtimePromise;
    runtimePromise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = new URL(`${base}js/watch-request.js`, document.baseURI).href;
      script.async = true;
      script.addEventListener("load", () => {
        if (window.WAQTWatchRequestRuntime) resolve(window.WAQTWatchRequestRuntime);
        else {
          script.remove();
          runtimePromise = null;
          reject(new Error("تعذر تهيئة نموذج طلب الساعة."));
        }
      }, { once: true });
      script.addEventListener("error", () => {
        script.remove();
        runtimePromise = null;
        reject(new Error("تعذر تحميل وظائف نموذج طلب الساعة."));
      }, { once: true });
      document.head.append(script);
    });
    return runtimePromise;
  }

  async function mount(container) {
    if (!container || typeof container.append !== "function") throw new TypeError("Pass a DOM container to mount().");
    const existing = pending.get(container);
    if (existing) return existing.promise;
    const state = { container, canceled: false, instance: null, promise: null };
    pending.set(container, state);
    state.promise = loadRuntime().then(runtime => {
      if (state.canceled) return null;
      return runtime.mount(container).then(instance => {
        if (!instance || state.canceled) {
          if (instance) runtime.unmount(instance);
          return null;
        }
        state.instance = instance;
        instanceStates.set(instance, state);
        return instance;
      });
    }).catch(error => {
      if (pending.get(container) === state) pending.delete(container);
      throw error;
    });
    return state.promise;
  }

  function unmount(target) {
    const state = target?.container ? instanceStates.get(target) : pending.get(target);
    if (!state) return window.WAQTWatchRequestRuntime?.unmount(target) ?? false;
    if (state.canceled) return false;
    state.canceled = true;
    const result = window.WAQTWatchRequestRuntime?.unmount(state.instance || state.container) ?? true;
    if (state.instance) instanceStates.delete(state.instance);
    if (pending.get(state.container) === state) pending.delete(state.container);
    return result;
  }

  window.WAQTWatchRequest = Object.freeze({ mount, unmount });
})();

// Load the reference-matched global floating controls once on every page.
(() => {
  const script = document.createElement("script");
  script.src = `${base}js/floating-widgets.js`;
  script.defer = true;
  script.addEventListener("load", () => {
    // Keep the open chat panel clear of the Instagram tap target on very narrow phones.
    const collisionGuard = document.createElement("style");
    collisionGuard.id = "waqt-widget-collision-guard";
    collisionGuard.textContent = "@media (max-width: 384px) { #waqt-chat-box { width: calc(100vw - 88px) !important; max-width: calc(100vw - 88px) !important; } }";
    document.head.appendChild(collisionGuard);
  }, { once: true });
  document.head.appendChild(script);
})();
