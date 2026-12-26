const PAGE_SIZE = 24;

const state = {
  data: null,
  occasion: null,
  occFilter: {
    city: "toutes",
    category: "toutes",
    condition: "tous",
    hideSold: false,
    sort: "recent",
    query: "",
  },
  occFormOpen: false,
  query: "",
  category: "tous",
  brand: "toutes",
  vehicle: "tous",
  niche: "tous",
  sort: "catalogue",
  page: 1,
  gridCols: (() => {
    try {
      return Number(localStorage.getItem("sps_cols")) === 4 ? 4 : 3;
    } catch {
      return 3;
    }
  })(),
  filtersOpen: false,
  listTitle: "Tous les produits",
  listIntro: "Filtrez par catégorie, marque, véhicule ou recherche.",
  selectMode: false,
  photoMode: false,
  selected: new Set(),
  visibleIds: [],
  pageIds: [],
};

const app = document.getElementById("app");
const searchInput = document.getElementById("search");
const vehicleSelect = document.getElementById("vehicle-select");
const catnav = document.getElementById("catnav");
const lightbox = document.getElementById("lightbox");
const lightboxImg = document.getElementById("lightbox-img");
const lightboxCounter = document.getElementById("lightbox-counter");
const lightboxPrev = document.getElementById("lightbox-prev");
const lightboxNext = document.getElementById("lightbox-next");
const selectToggle = document.getElementById("select-toggle");
const photoToggle = document.getElementById("photo-toggle");
const IS_LOCAL_EDITOR =
  location.hostname === "127.0.0.1" || location.hostname === "localhost";
if (!IS_LOCAL_EDITOR) {
  document.documentElement.classList.add("is-public-site");
}
const selectBar = document.getElementById("select-bar");
const photoBar = document.getElementById("photo-bar");

const ICONS = {
  check: `<svg class="icon-check" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>`,
  chevron: `<svg class="icon-chevron" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>`,
  zoom: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/><path d="M11 8v6"/><path d="M8 11h6"/></svg>`,
  caliper: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>`,
  shield: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10"/><path d="m9 12 2 2 4-4"/></svg>`,
  layers: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 2 9 5-9 5-9-5 9-5z"/><path d="m3 12 9 5 9-5"/><path d="m3 17 9 5 9-5"/></svg>`,
  palette: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="13.5" cy="6.5" r="1"/><circle cx="17.5" cy="10.5" r="1"/><circle cx="8.5" cy="7.5" r="1"/><circle cx="6.5" cy="12.5" r="1"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.9 0 1.6-.7 1.6-1.6 0-.4-.2-.8-.4-1.1-.3-.3-.4-.7-.4-1.1 0-.9.7-1.6 1.6-1.6H16c3.3 0 6-2.7 6-6 0-4.9-4.5-8.6-10-8.6Z"/></svg>`,
  arrowRight: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg>`,
  grid3: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true"><rect x="3" y="3" width="5" height="7" rx="1"/><rect x="9.5" y="3" width="5" height="7" rx="1"/><rect x="16" y="3" width="5" height="7" rx="1"/><rect x="3" y="13" width="5" height="8" rx="1"/><rect x="9.5" y="13" width="5" height="8" rx="1"/><rect x="16" y="13" width="5" height="8" rx="1"/></svg>`,
  grid4: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true"><rect x="2.5" y="3" width="3.8" height="7" rx="0.8"/><rect x="7.8" y="3" width="3.8" height="7" rx="0.8"/><rect x="13" y="3" width="3.8" height="7" rx="0.8"/><rect x="18.2" y="3" width="3.3" height="7" rx="0.8"/><rect x="2.5" y="13" width="3.8" height="8" rx="0.8"/><rect x="7.8" y="13" width="3.8" height="8" rx="0.8"/><rect x="13" y="13" width="3.8" height="8" rx="0.8"/><rect x="18.2" y="13" width="3.3" height="8" rx="0.8"/></svg>`,
};

const BRAND_LOGOS = {
  AKcnd: { src: "img/brands/akcnd.png", width: 240, height: 73, alt: "AKcnd" },
  Bazooka: { src: "img/brands/bazooka.png", width: 186, height: 160, alt: "Bazooka (BZUK)" },
  BiBoshi: { src: "img/brands/biboshi.png", width: 420, height: 118, alt: "BiBoshi" },
  BRR: { src: "img/brands/brr.png", width: 405, height: 160, alt: "BRR" },
  VDV: { src: "img/brands/vdv.png", width: 245, height: 92, alt: "VDV" },
  VESR: { src: "img/brands/vesr.png", width: 172, height: 59, alt: "VESR" },
  RZMA: { src: "img/brands/rzma.png", width: 420, height: 138, alt: "RZMA" },
  SMRT: { src: "img/brands/smrt.png", width: 420, height: 72, alt: "SMRT Race" },
  MINGZHE: { src: "img/brands/mingzhe.png", width: 145, height: 93, alt: "MINGZHE" },
  STJIAYE: { src: "img/brands/stjiaye.png", width: 227, height: 64, alt: "FJN · STJIAYE" },
};

function brandLogoHtml(brandId, cls = "") {
  const logo = BRAND_LOGOS[brandId];
  if (!logo) return "";
  return `<img class="brand-logo ${cls}" src="${logo.src}" alt="${escapeHtml(logo.alt)}" width="${logo.width}" height="${logo.height}" loading="lazy" decoding="async" />`;
}

const lightboxState = {
  items: [],
  index: 0,
  closeTimer: null,
};

function categoryName(id) {
  return state.data.categories.find((c) => c.id === id)?.name || id;
}

function productBySlug(slug) {
  return state.data.products.find((p) => p.slug === slug || p.id === slug);
}

const CLIENT_GROUPS = [
  {
    id: "mbk-booster-avant-2004",
    name: "MBK Booster / BW’s (avant 2004)",
    ids: ["mbk-booster-avant-2004"],
  },
  {
    id: "mbk-booster-apres-2004",
    name: "MBK Booster / BW’s (après 2004)",
    ids: ["mbk-booster-apres-2004"],
  },
  {
    id: "yamaha-aerox-50",
    name: "Yamaha Aerox / MBK Nitro",
    ids: ["yamaha-aerox-50", "mbk-nitro"],
  },
  {
    id: "yamaha-jog-rr",
    name: "Yamaha Jog R / RR · MBK Mach G",
    ids: ["yamaha-jog-r", "yamaha-jog-rr", "mbk-mach-g-air", "mbk-mach-g-eau"],
  },
  {
    id: "mbk-stunt-yamaha-slider",
    name: "MBK Stunt / Yamaha Slider",
    ids: ["mbk-stunt-yamaha-slider"],
  },
];

const PRODUCT_SCOOTER_GROUPS = [
  {
    id: "yamaha-aerox-50",
    name: "Yamaha Aerox / MBK Nitro",
    ids: ["yamaha-aerox-50", "mbk-nitro"],
    repId: "yamaha-aerox-50",
  },
  {
    id: "yamaha-jog-rr",
    name: "Yamaha Jog R / RR · MBK Mach G",
    ids: ["yamaha-jog-r", "yamaha-jog-rr", "mbk-mach-g-air", "mbk-mach-g-eau"],
    repId: "yamaha-jog-rr",
  },
  {
    id: "mbk-booster-apres-2004",
    name: "MBK Booster / BW’s",
    ids: ["mbk-booster-avant-2004", "mbk-booster-apres-2004"],
    partialNames: {
      "mbk-booster-avant-2004": "MBK Booster / BW’s (avant 2004)",
      "mbk-booster-apres-2004": "MBK Booster / BW’s (après 2004)",
    },
  },
  {
    id: "mbk-stunt-yamaha-slider",
    name: "MBK Stunt / Yamaha Slider",
    ids: ["mbk-stunt-yamaha-slider"],
    repId: "mbk-stunt-yamaha-slider",
  },
];

function vehicleById(id) {
  return (state.data.vehicles || []).find((v) => v.id === id);
}

function clientGroupFor(id) {
  return CLIENT_GROUPS.find((g) => g.id === id || g.ids.includes(id)) || null;
}

function clientVehicles() {
  return CLIENT_GROUPS.map((group) => {
    const base = vehicleById(group.id);
    if (!base) return null;
    return { ...base, id: group.id, name: group.name, ids: group.ids };
  }).filter(Boolean);
}

function vehicleMatchIds(id) {
  const group = clientGroupFor(id);
  return group ? group.ids : [id];
}

function vehicleNames(product) {
  return (product.vehicles || [])
    .filter((id) => id !== "universel")
    .map((id) => vehicleById(id)?.name)
    .filter(Boolean);
}

function matches(product) {
  const q = state.query.trim().toLowerCase();
  const catOk = state.category === "tous" || product.category === state.category;
  const brandOk = state.brand === "toutes" || product.brand === state.brand;
  const wantedVehicles = state.vehicle === "tous" ? null : vehicleMatchIds(state.vehicle);
  const vehicleOk = !wantedVehicles || wantedVehicles.some((vid) => (product.vehicles || []).includes(vid));
  const nicheOk = state.niche === "tous" || (product.niche?.status || "hors") === state.niche;
  if (!catOk || !brandOk || !vehicleOk || !nicheOk) return false;
  if (!q) return true;
  const hay = [
    product.name,
    product.model,
    product.brand,
    product.tagline,
    product.description,
    categoryName(product.category),
    ...(product.colors || []),
    ...(product.fitment || []),
    ...vehicleNames(product),
    ...Object.values(product.specs || {}),
    ...Object.values(product.compat || {}).flatMap((item) => [item.label, item.note]),
    ...(product.fitmentTable || []).flatMap((row) => [row.brand, row.models, row.years, row.mount]),
  ]
    .join(" ")
    .toLowerCase();
  return hay.includes(q);
}

function priceValue(product) {
  if (typeof product.price?.retailEur === "number" && Number.isFinite(product.price.retailEur)) {
    return product.price.retailEur;
  }
  const headline = (product.price?.headline || "").replace(/[\s\u00a0\u202f]/g, "");
  const match = headline.replace(",", ".").match(/(\d+(?:\.\d+)?)/);
  return match ? Number(match[1]) : Number.POSITIVE_INFINITY;
}

function sortedProducts(products) {
  const list = products.slice();
  if (state.sort === "nom") {
    list.sort((a, b) => a.name.localeCompare(b.name, "fr"));
  } else if (state.sort === "marque") {
    list.sort((a, b) => a.brand.localeCompare(b.brand, "fr") || a.name.localeCompare(b.name, "fr"));
  } else if (state.sort === "prix-asc") {
    list.sort((a, b) => priceValue(a) - priceValue(b) || a.name.localeCompare(b.name, "fr"));
  } else if (state.sort === "prix-desc") {
    list.sort((a, b) => {
      const av = priceValue(a);
      const bv = priceValue(b);
      const aMissing = !Number.isFinite(av);
      const bMissing = !Number.isFinite(bv);
      if (aMissing && bMissing) return a.name.localeCompare(b.name, "fr");
      if (aMissing) return 1;
      if (bMissing) return -1;
      return bv - av || a.name.localeCompare(b.name, "fr");
    });
  }
  return list;
}

function paged(products) {
  const total = products.length;
  state.page = 1;
  return { items: products, total, pages: 1 };
}

function galleryImages(product) {
  return product.images || [];
}

function descriptionImages(product) {
  return Array.isArray(product.descriptionImages) ? product.descriptionImages : product.images || [];
}

function photoHtml(product, className = "") {
  const img = galleryImages(product)[0];
  if (!img) {
    return `<div class="placeholder">Photo non fournie<br>dans le catalogue source</div>`;
  }
  return `<img class="${className}" src="${img.src}" alt="${escapeHtml(product.name)}" width="${img.width}" height="${img.height}" loading="lazy" decoding="async" />`;
}

function photoTools(product, index, list = "gallery") {
  if (!state.photoMode) return "";
  const images = list === "description" ? descriptionImages(product) : galleryImages(product);
  const img = images[index];
  if (!img) return "";
  const last = images.length - 1;
  const zone = list === "description" ? "description" : "galerie";
  return `<div class="photo-tools" data-product-id="${escapeHtml(product.id)}" data-src="${escapeHtml(img.src)}" data-photo-list="${list}">
    <span class="photo-order">${zone} ${index + 1} / ${images.length}</span>
    <button type="button" data-photo-action="left" ${index === 0 ? "disabled" : ""} aria-label="Placer cette photo avant">Avant</button>
    <button type="button" data-photo-action="right" ${index === last ? "disabled" : ""} aria-label="Placer cette photo après">Après</button>
    <button type="button" class="danger" data-photo-action="delete" aria-label="Supprimer cette photo">Supprimer</button>
  </div>`;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function nativeSize(img) {
  return {
    width: img.naturalWidth || Number(img.getAttribute("width")) || 0,
    height: img.naturalHeight || Number(img.getAttribute("height")) || 0,
  };
}

function stackWidth(images, containerWidth) {
  let minW = Infinity;
  for (const img of images) {
    const width = nativeSize(img).width;
    if (width) minW = Math.min(minW, width);
  }
  if (!Number.isFinite(minW) || minW <= 0) return Math.max(1, Math.floor(containerWidth || 1));
  return Math.max(1, Math.floor(Math.min(containerWidth || minW, minW)));
}

function fitPhotoStack(stack) {
  if (!stack) return;
  const list = stack.querySelector(".photo-stack-list");
  const images = [...stack.querySelectorAll("img")];
  if (!list || !images.length) return;
  const apply = () => {
    const width = stackWidth(images, list.clientWidth || stack.clientWidth);
    stack.style.setProperty("--stack-w", `${width}px`);
    images.forEach((img) => {
      const size = nativeSize(img);
      if (!size.width || !size.height) return;
      const scale = Math.min(1, width / size.width);
      img.style.width = `${Math.round(size.width * scale)}px`;
      img.style.height = `${Math.round(size.height * scale)}px`;
      img.style.maxWidth = "none";
      img.style.maxHeight = "none";
      img.style.objectFit = "contain";
      img.style.objectPosition = "center";
    });
  };
  apply();
  images.forEach((img) => {
    img.addEventListener("load", apply);
  });
  if (!stack.dataset.fitBound) {
    stack.dataset.fitBound = "1";
    window.addEventListener("resize", apply);
  }
}

function preventUpscale(img) {
  if (!img) return;
  const apply = () => {
    if (!img.naturalWidth) return;
    img.style.maxWidth = `min(100%, ${img.naturalWidth}px)`;
    img.style.maxHeight = `min(100%, ${img.naturalHeight}px)`;
  };
  if (img.complete) apply();
  else img.addEventListener("load", apply, { once: true });
}

function fitmentTableHtml(rows) {
  if (!rows?.length) return "";
  return `
    <div class="fitment-wrap">
      <table class="fitment-table">
        <thead>
          <tr><th>Marque</th><th>Modèles</th><th>Années</th><th>Montage</th></tr>
        </thead>
        <tbody>
          ${rows
            .map(
              (row) =>
                `<tr><td>${escapeHtml(row.brand)}</td><td>${escapeHtml(row.models)}</td><td>${escapeHtml(row.years)}</td><td>${escapeHtml(row.mount)}</td></tr>`
            )
            .join("")}
        </tbody>
      </table>
    </div>
  `;
}

function nicheStatus(product) {
  return product.niche?.status || "hors";
}

function nicheShort(status) {
  if (status === "retenue") return "Cotes proches";
  if (status === "fournisseur") return "À demander";
  return "Hors cotes";
}

function setVisible(products, pageItems) {
  state.visibleIds = products.map((product) => product.id);
  state.pageIds = (pageItems || products).map((product) => product.id);
}

function recountNiches() {
  const counts = { retenue: 0, fournisseur: 0, hors: 0 };
  state.data.products.forEach((product) => {
    const status = product.niche?.status || "hors";
    counts[status] = (counts[status] || 0) + 1;
  });
  state.data.nicheCounts = counts;
}

function selectedCountLabel() {
  const n = state.selected.size;
  return `${n} produit${n !== 1 ? "s" : ""} sélectionné${n !== 1 ? "s" : ""}`;
}

function syncSelectBar() {
  document.body.classList.toggle("select-mode", state.selectMode);
  document.body.classList.toggle("photo-mode", state.photoMode);
  if (selectToggle) {
    selectToggle.classList.toggle("active", state.selectMode);
    selectToggle.setAttribute("aria-pressed", String(state.selectMode));
    selectToggle.textContent = state.selectMode ? "Quitter sélection" : "Sélection";
  }
  if (photoToggle) {
    photoToggle.classList.toggle("active", state.photoMode);
    photoToggle.setAttribute("aria-pressed", String(state.photoMode));
    photoToggle.textContent = state.photoMode ? "Quitter photos" : "Photos";
  }
  if (photoBar) photoBar.hidden = !state.photoMode;
  if (!selectBar) return;
  selectBar.hidden = !state.selectMode;
  const count = selectBar.querySelector("[data-selected-count]");
  const del = selectBar.querySelector("[data-delete-selected]");
  if (count) count.textContent = selectedCountLabel();
  if (del) del.disabled = state.selected.size === 0;
}

function markSelectedCards() {
  app.querySelectorAll("[data-product-id]").forEach((cardEl) => {
    const on = state.selected.has(cardEl.dataset.productId);
    cardEl.classList.toggle("selected", on);
    const box = cardEl.querySelector("[data-select]");
    if (box) box.checked = on;
  });
  syncSelectBar();
}

function toggleSelect(id, on) {
  if (on) state.selected.add(id);
  else state.selected.delete(id);
  markSelectedCards();
}

async function deleteProducts(ids) {
  const unique = [...new Set(ids.filter(Boolean))];
  if (!unique.length) return false;
  const label = unique.length === 1 ? "ce produit" : `ces ${unique.length} produits`;
  if (!window.confirm(`Supprimer ${label} du catalogue ?`)) return false;
  let payload = {};
  try {
    const res = await fetch("/api/catalog/delete", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids: unique }),
    });
    payload = await res.json().catch(() => ({}));
    if (!res.ok || !payload.ok) {
      window.alert(payload.error || "La suppression n’a pas pu être enregistrée. Relancez le catalogue avec serve.py.");
      return false;
    }
  } catch {
    window.alert("La suppression n’a pas pu être enregistrée. Relancez le catalogue avec serve.py.");
    return false;
  }
  const removed = new Set(payload.removed || unique);
  state.data.products = state.data.products.filter((product) => !removed.has(product.id));
  removed.forEach((id) => state.selected.delete(id));
  recountNiches();
  return true;
}

async function deleteSelected() {
  const ok = await deleteProducts([...state.selected]);
  if (ok) route();
}

async function editProductImage(productId, src, action, list = "gallery") {
  const product = state.data.products.find((item) => item.id === productId);
  if (!product) return false;
  const zone = list === "description" ? "la description" : "la galerie du haut";
  if (action === "delete" && !window.confirm(`Supprimer cette photo de ${zone} ?`)) return false;
  let payload = {};
  try {
    const res = await fetch("/api/catalog/images", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: productId, src, action, list }),
    });
    payload = await res.json().catch(() => ({}));
    if (!res.ok || !payload.ok) {
      window.alert(payload.error || "La photo n’a pas pu être enregistrée. Relancez le catalogue avec serve.py.");
      return false;
    }
  } catch {
    window.alert("La photo n’a pas pu être enregistrée. Relancez le catalogue avec serve.py.");
    return false;
  }
  product.images = payload.images || [];
  product.descriptionImages = payload.descriptionImages || [];
  const y = window.scrollY;
  route();
  window.scrollTo(0, y);
  return true;
}

function card(product) {
  const status = nicheStatus(product);
  const onRequest = !Number.isFinite(priceValue(product));
  const selected = state.selected.has(product.id);
  const imgs = galleryImages(product);
  const refCode = product.model || product.id;
  const compatNote =
    state.vehicle !== "tous" && product.compat?.[state.vehicle]
      ? `<p class="vehicle-line">${escapeHtml(product.compat[state.vehicle].label)}</p>`
      : "";
  const details = `
        <div class="card-meta-row">
          <span class="card-brand-ref"><strong translate="no">${escapeHtml(product.brand)}</strong><span>${escapeHtml(refCode)}</span></span>
          <span class="card-status ${escapeHtml(status)}"><i aria-hidden="true"></i>${escapeHtml(nicheShort(status))}</span>
        </div>
        <h3>${escapeHtml(product.name)}</h3>
        ${compatNote}
        <div class="card-foot">
          <span class="price-line${onRequest ? " on-request" : ""}">${escapeHtml(product.price.headline)}</span>
          ${imgs.length > 1 ? `<span class="card-photos-count">${imgs.length} photos</span>` : ""}
        </div>`;
  const zoomBtn =
    !state.selectMode && imgs.length
      ? `<button type="button" class="card-zoom-btn" data-quick-zoom="${escapeHtml(product.id)}" aria-label="Agrandir la photo de ${escapeHtml(product.name)}" title="Voir en grand">${ICONS.zoom}</button>`
      : "";
  const body = `
      <div class="photo-frame">
        ${photoHtml(product)}
        ${zoomBtn}
      </div>
      <div class="product-body">${details}
      </div>`;
  if (state.selectMode) {
    return `
    <label class="product-card selectable${selected ? " selected" : ""}" data-product-id="${escapeHtml(product.id)}">
      <input class="select-box" type="checkbox" data-select="${escapeHtml(product.id)}" ${selected ? "checked" : ""} aria-label="Sélectionner ${escapeHtml(product.name)}" />
      ${body}
    </label>
  `;
  }
  if (state.photoMode) {
    return `
    <article class="product-card" data-product-id="${escapeHtml(product.id)}">
      <a class="card-link" href="#/produit/${product.slug}">
        <div class="photo-frame">
          ${photoHtml(product)}
        </div>
      </a>
      ${photoTools(product, 0, "gallery")}
      <a class="card-link product-body" href="#/produit/${product.slug}">${details}
      </a>
    </article>
  `;
  }
  return `
    <article class="product-card" data-product-id="${escapeHtml(product.id)}">
      <a class="card-link" href="#/produit/${product.slug}">
        <div class="photo-frame">
          ${photoHtml(product)}
        </div>
        <div class="product-body">${details}</div>
      </a>
      ${zoomBtn}
    </article>
  `;
}

function crumb(parts) {
  return `<nav class="crumb" aria-label="Fil d’Ariane">${parts
    .map((part, i) => {
      const last = i === parts.length - 1;
      const item = part.href && !last ? `<a href="${part.href}">${escapeHtml(part.label)}</a>` : `<span>${escapeHtml(part.label)}</span>`;
      return i ? `<span aria-hidden="true">›</span>${item}` : item;
    })
    .join("")}</nav>`;
}

function pagerHtml(total) {
  return `<div class="pager"><span>${total} produit${total !== 1 ? "s" : ""}</span></div>`;
}

function listFooterHtml(total) {
  if (!total) return "";
  return `<div class="toolbar list-footer">
    <span class="list-footer-count">${total} produit${total !== 1 ? "s" : ""} affiché${total !== 1 ? "s" : ""}</span>
    ${total > 12 ? `<button type="button" class="back-to-top" data-scroll-top>Haut de page ↑</button>` : ""}
  </div>`;
}

function sortHtml() {
  const options = [
    ["catalogue", "Ordre catalogue"],
    ["nom", "Nom A à Z"],
    ["marque", "Marque"],
    ["prix-asc", "Prix croissant"],
    ["prix-desc", "Prix décroissant"],
  ];
  return `<div class="sorts"><span>Trier par :</span>${options
    .map(([id, label]) => `<button type="button" data-sort="${id}" class="${state.sort === id ? "active" : ""}">${label}</button>`)
    .join("")}</div>`;
}

function densityToggleHtml() {
  return `<div class="density-toggle" role="group" aria-label="Taille de la grille">
    <button type="button" data-cols="3" class="${state.gridCols === 3 ? "active" : ""}" aria-pressed="${state.gridCols === 3}" title="Grandes photos (3 colonnes)">${ICONS.grid3}<span>Grand</span></button>
    <button type="button" data-cols="4" class="${state.gridCols === 4 ? "active" : ""}" aria-pressed="${state.gridCols === 4}" title="Grille compacte (4 colonnes)">${ICONS.grid4}<span>Compact</span></button>
  </div>`;
}

function filterRibbonHtml() {
  const hasFilters =
    state.brand !== "toutes" ||
    state.vehicle !== "tous" ||
    state.niche !== "tous" ||
    state.query.trim().length > 0;
  const sortOptions = [
    ["catalogue", "Ordre catalogue"],
    ["prix-asc", "Prix croissant"],
    ["prix-desc", "Prix décroissant"],
    ["nom", "Nom A à Z"],
    ["marque", "Marque"],
  ];
  const nicheOptions = [
    ["tous", "Tous"],
    ["retenue", "Cotes proches"],
    ["fournisseur", "À demander"],
    ["hors", "Hors cotes"],
  ];
  return `
    <div class="filter-ribbon" role="region" aria-label="Filtres et tri du catalogue">
      <div class="ribbon-group">
        <label class="ribbon-field">
          <span class="sr-only">Filtrer par marque</span>
          <select class="ribbon-select" data-filter-brand aria-label="Filtrer par marque">
            <option value="toutes"${state.brand === "toutes" ? " selected" : ""}>Toutes marques</option>
            ${state.data.brands
              .map((b) => `<option value="${escapeHtml(b.id)}"${state.brand === b.id ? " selected" : ""}>${escapeHtml(b.name)}</option>`)
              .join("")}
          </select>
        </label>
        <label class="ribbon-field">
          <span class="sr-only">Filtrer par scooter</span>
          <select class="ribbon-select" data-filter-vehicle aria-label="Filtrer par scooter">
            <option value="tous"${state.vehicle === "tous" ? " selected" : ""}>Tous les scooters</option>
            ${clientVehicles()
              .map((v) => `<option value="${escapeHtml(v.id)}"${state.vehicle === v.id ? " selected" : ""}>${escapeHtml(v.name)}</option>`)
              .join("")}
          </select>
        </label>
        <div class="ribbon-pills" role="group" aria-label="Tri par cotes">
          ${nicheOptions
            .map(([id, label]) => `<button type="button" class="ribbon-pill${state.niche === id ? " active" : ""}" data-niche="${id}">${label}</button>`)
            .join("")}
        </div>
        ${hasFilters ? `<button type="button" class="ribbon-reset" data-reset-filters>Réinitialiser</button>` : ""}
      </div>
      <div class="ribbon-right">
        <label class="ribbon-field">
          <span class="sr-only">Trier les produits</span>
          <select class="ribbon-select" data-filter-sort aria-label="Trier les produits">
            ${sortOptions
              .map(([id, label]) => `<option value="${id}"${state.sort === id ? " selected" : ""}>${label}</option>`)
              .join("")}
          </select>
        </label>
        ${densityToggleHtml()}
      </div>
    </div>
  `;
}

function listingHtml(products) {
  const { items, total } = paged(products);
  setVisible(products, items);
  return `
    ${filterRibbonHtml()}
    ${
      items.length
        ? `<div class="product-grid${state.gridCols === 4 ? " cols-4" : ""}">${items.map(card).join("")}</div>`
        : `<div class="empty">Aucun produit ne correspond à ces critères.</div>`
    }
    ${listFooterHtml(total)}
  `;
}

function bindListing(rerender) {
  app.querySelector("[data-filter-brand]")?.addEventListener("change", (e) => {
    state.brand = e.target.value;
    state.page = 1;
    rerender();
  });
  app.querySelector("[data-filter-vehicle]")?.addEventListener("change", (e) => {
    state.vehicle = e.target.value;
    state.page = 1;
    syncChrome();
    rerender();
  });
  app.querySelector("[data-filter-sort]")?.addEventListener("change", (e) => {
    state.sort = e.target.value;
    state.page = 1;
    rerender();
  });
  app.querySelectorAll("[data-niche]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.niche = btn.dataset.niche;
      state.page = 1;
      rerender();
    });
  });
  app.querySelectorAll("[data-sort]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.sort = btn.dataset.sort;
      state.page = 1;
      rerender();
    });
  });
  app.querySelector("[data-reset-filters]")?.addEventListener("click", () => {
    state.brand = "toutes";
    state.vehicle = "tous";
    state.niche = "tous";
    state.query = "";
    searchInput.value = "";
    syncChrome();
    rerender();
  });
  app.querySelectorAll("[data-cols]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const cols = Number(btn.dataset.cols) === 4 ? 4 : 3;
      state.gridCols = cols;
      try {
        localStorage.setItem("sps_cols", String(cols));
      } catch {}
      rerender();
    });
  });
  app.querySelectorAll("[data-scroll-top]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
    });
  });
  app.querySelectorAll(".photo-frame img, .vehicle-photo img").forEach(preventUpscale);
  markSelectedCards();
}

const NAV_GROUPS = [
  {
    id: "partie-cycle",
    label: "Partie cycle",
    catIds: ["amortisseurs-avant", "amortisseurs-arriere", "jantes", "tes-colonnes"],
  },
  {
    id: "freinage",
    label: "Freinage",
    catIds: ["etriers", "maitres-cylindres", "durites", "disques"],
  },
];

let navDropdownListenersBound = false;

function closeNavDropdowns() {
  catnav.querySelectorAll(".nav-dropdown.open").forEach((el) => {
    el.classList.remove("open");
    el.querySelector(".nav-trigger")?.setAttribute("aria-expanded", "false");
  });
}

function bindNavDropdownEvents() {
  if (navDropdownListenersBound) return;
  navDropdownListenersBound = true;
  catnav.addEventListener("click", (e) => {
    const trigger = e.target.closest(".nav-trigger");
    if (trigger) {
      e.preventDefault();
      const dd = trigger.closest(".nav-dropdown");
      const willOpen = !dd.classList.contains("open");
      closeNavDropdowns();
      if (willOpen) {
        dd.classList.add("open");
        trigger.setAttribute("aria-expanded", "true");
      }
      return;
    }
    if (e.target.closest(".nav-menu a")) {
      closeNavDropdowns();
    }
  });
  document.addEventListener("click", (e) => {
    if (!e.target.closest(".nav-dropdown")) closeNavDropdowns();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeNavDropdowns();
  });
}

function fillChrome() {
  vehicleSelect.innerHTML =
    `<option value="tous">Tous les scooters</option>` +
    clientVehicles()
      .map((v) => `<option value="${escapeHtml(v.id)}">${escapeHtml(v.name)}</option>`)
      .join("");

  const catById = new Map(state.data.categories.map((c) => [c.id, c]));
  const counts = {};
  state.data.products.forEach((p) => {
    counts[p.category] = (counts[p.category] || 0) + 1;
  });

  const chevron = `<svg class="nav-chevron" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>`;

  const renderGroup = (group) => {
    const items = group.catIds
      .map((id) => catById.get(id))
      .filter(Boolean)
      .map((c) => {
        const n = counts[c.id] || 0;
        const thumb = categoryThumb(c.id);
        const sub = CATEGORY_COPY[c.id] || c.blurb || "";
        return `
          <a href="#/categorie/${escapeHtml(c.id)}" class="nav-sublink" data-nav="categorie" data-id="${escapeHtml(c.id)}" data-group="${escapeHtml(group.id)}">
            <span class="nav-subthumb">${thumb ? `<img src="${escapeHtml(thumb.src)}" alt="" loading="lazy" decoding="async" />` : ""}</span>
            <span class="nav-subtext">
              <strong>${escapeHtml(c.name)}</strong>
              <small>${escapeHtml(sub)}</small>
            </span>
            <span class="nav-subcount">${n}</span>
          </a>`;
      })
      .join("");
    return `
      <div class="nav-dropdown" data-group="${escapeHtml(group.id)}">
        <button type="button" class="nav-trigger" aria-haspopup="true" aria-expanded="false" data-nav-group="${escapeHtml(group.id)}">
          <span>${escapeHtml(group.label)}</span>${chevron}
        </button>
        <div class="nav-menu" role="menu" aria-label="${escapeHtml(group.label)}">
          ${items}
        </div>
      </div>`;
  };

  const occAvail = (state.occasion?.items || []).filter((i) => i.status !== "vendu").length;
  catnav.innerHTML = [
    `<a href="#/produits" data-nav="produits">Tout le catalogue</a>`,
    ...NAV_GROUPS.map(renderGroup),
    `<a href="#/vehicules" data-nav="vehicules">Nos scooters</a>`,
    `<a href="#/occasion-guyane" data-nav="occasion" class="nav-occasion">Occasion Guyane 973${occAvail ? ` <em>${occAvail}</em>` : ""}</a>`,
    `<a href="#/tri/retenue" data-nav="tri" data-admin-only>Tri interne</a>`,
  ].join("");

  bindNavDropdownEvents();
}

function syncChrome() {
  const activeGroup = state.vehicle === "tous" ? null : clientGroupFor(state.vehicle);
  vehicleSelect.value = activeGroup ? activeGroup.id : state.vehicle;
  const hash = location.hash.replace(/^#/, "") || "/";
  const parts = hash.split("/").filter(Boolean);
  closeNavDropdowns();
  catnav.querySelectorAll("a, .nav-trigger").forEach((el) => el.classList.remove("active"));
  if (!parts.length) return;
  if (parts[0] === "produits") catnav.querySelector('[data-nav="produits"]')?.classList.add("active");
  if (parts[0] === "categorie" && parts[1]) {
    const sub = catnav.querySelector(`[data-nav="categorie"][data-id="${parts[1]}"]`);
    if (sub) {
      sub.classList.add("active");
      const grp = sub.dataset.group;
      if (grp) catnav.querySelector(`.nav-trigger[data-nav-group="${grp}"]`)?.classList.add("active");
    }
  }
  if (parts[0] === "vehicules" || parts[0] === "vehicule") catnav.querySelector('[data-nav="vehicules"]')?.classList.add("active");
  if (parts[0] === "occasion-guyane") catnav.querySelector('[data-nav="occasion"]')?.classList.add("active");
  if (parts[0] === "tri") catnav.querySelector('[data-nav="tri"]')?.classList.add("active");
}

const HOME_BANNERS = [
  {
    id: "freinage",
    short: "Freinage",
    href: "#/categorie/etriers",
    src: "img/banners/freinage.jpg",
    width: 1493,
    height: 640,
    alt: "Freinage scooters 50 : maîtres-cylindres, étriers CNC RZMA, durites avia et disques de frein",
  },
  {
    id: "partie-cycle",
    short: "Partie cycle",
    href: "#/categorie/amortisseurs-avant",
    src: "img/banners/partie-cycle.jpg",
    width: 1493,
    height: 640,
    alt: "Partie cycle scooters 50 : fourches inversées, amortisseurs BRR, tés CNC et jantes forgées",
  },
];

let homeCarouselCleanup = null;

function cleanupHomeCarousel() {
  if (homeCarouselCleanup) {
    homeCarouselCleanup();
    homeCarouselCleanup = null;
  }
}

function initHomeCarousel() {
  cleanupHomeCarousel();
  const root = document.getElementById("hero-carousel");
  if (!root) return;
  const track = root.querySelector(".carousel-track");
  const dots = [...root.querySelectorAll("[data-slide]")];
  const prevBtn = root.querySelector("[data-carousel-prev]");
  const nextBtn = root.querySelector("[data-carousel-next]");
  const count = HOME_BANNERS.length;
  if (!track || count < 2) return;

  const INTERVAL = 5500;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let index = 0;
  let timer = null;
  let paused = false;
  let touchStartX = null;

  const restartProgress = () => {
    dots.forEach((dot, i) => {
      const bar = dot.querySelector(".carousel-dot-fill");
      if (!bar) return;
      bar.style.animation = "none";
      void bar.offsetWidth;
      if (i === index && !reducedMotion && !paused) {
        bar.style.animation = `carousel-progress ${INTERVAL}ms linear forwards`;
      } else if (i === index) {
        bar.style.transform = "scaleX(1)";
      } else {
        bar.style.transform = "scaleX(0)";
      }
    });
  };

  const go = (nextIndex) => {
    index = ((nextIndex % count) + count) % count;
    track.style.transform = `translate3d(-${index * 100}%, 0, 0)`;
    dots.forEach((dot, i) => {
      const active = i === index;
      dot.classList.toggle("active", active);
      dot.setAttribute("aria-selected", active ? "true" : "false");
    });
    restartProgress();
  };

  const stop = () => {
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
  };

  const start = () => {
    stop();
    if (reducedMotion || paused || document.hidden) return;
    timer = setInterval(() => go(index + 1), INTERVAL);
    restartProgress();
  };

  const onEnter = () => {
    paused = true;
    root.classList.add("is-paused");
    stop();
  };
  const onLeave = () => {
    paused = false;
    root.classList.remove("is-paused");
    start();
  };
  const onVis = () => {
    if (document.hidden) stop();
    else start();
  };
  const onPrev = () => {
    go(index - 1);
    start();
  };
  const onNext = () => {
    go(index + 1);
    start();
  };
  const onTouchStart = (e) => {
    touchStartX = e.changedTouches[0]?.clientX ?? null;
  };
  const onTouchEnd = (e) => {
    if (touchStartX === null) return;
    const dx = (e.changedTouches[0]?.clientX ?? touchStartX) - touchStartX;
    touchStartX = null;
    if (Math.abs(dx) > 40) {
      go(dx < 0 ? index + 1 : index - 1);
      start();
    }
  };

  prevBtn?.addEventListener("click", onPrev);
  nextBtn?.addEventListener("click", onNext);
  dots.forEach((dot) => {
    dot.addEventListener("click", () => {
      go(Number(dot.dataset.slide));
      start();
    });
  });
  root.addEventListener("mouseenter", onEnter);
  root.addEventListener("mouseleave", onLeave);
  root.addEventListener("focusin", onEnter);
  root.addEventListener("focusout", onLeave);
  root.addEventListener("touchstart", onTouchStart, { passive: true });
  root.addEventListener("touchend", onTouchEnd, { passive: true });
  document.addEventListener("visibilitychange", onVis);

  go(0);
  start();

  homeCarouselCleanup = () => {
    stop();
    document.removeEventListener("visibilitychange", onVis);
  };
}

const CATEGORY_COPY = {
  "amortisseurs-avant": "Fourches inversées & hydrauliques CNC",
  "amortisseurs-arriere": "Amortisseurs gaz, azote & réglables",
  etriers: "Étriers radiaux CNC 40, 84 & 100 mm",
  "maitres-cylindres": "Pompes radiales & axiales réglables",
  durites: "Durites aviation tressées",
  jantes: "Jantes forgées CNC 10, 12 & 14 pouces",
  "tes-colonnes": "Tés de fourche & colonnes CNC",
  disques: "Disques flottants & ventilés",
};

function categoryThumb(categoryId) {
  const prod = state.data.products.find((p) => p.category === categoryId && galleryImages(p).length);
  return prod ? galleryImages(prod)[0] : null;
}

function renderHome() {
  const { data } = state;
  const counts = Object.fromEntries(data.categories.map((c) => [c.id, 0]));
  data.products.forEach((p) => {
    counts[p.category] = (counts[p.category] || 0) + 1;
  });
  const scooters = clientVehicles();
  document.title = "SavagePartsShop — Pièces châssis & freinage 50cc";
  app.innerHTML = `
    <h1 class="sr-only">SavagePartsShop — Pièces châssis, suspensions et freinage pour scooters 50cc</h1>
    <section class="hero-carousel" id="hero-carousel" role="region" aria-roledescription="carousel" aria-label="Sélections phares SavagePartsShop">
      <div class="carousel-viewport">
        <div class="carousel-track">
          ${HOME_BANNERS.map(
            (b, i) => `
            <a class="carousel-slide" href="${b.href}" aria-label="${escapeHtml(b.alt)}">
              <img
                src="${b.src}"
                alt="${escapeHtml(b.alt)}"
                width="${b.width}"
                height="${b.height}"
                decoding="async"
                ${i === 0 ? 'fetchpriority="high"' : 'loading="eager"'}
              />
            </a>`
          ).join("")}
        </div>
      </div>
      <button type="button" class="carousel-nav prev" data-carousel-prev aria-label="Bannière précédente">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>
      </button>
      <button type="button" class="carousel-nav next" data-carousel-next aria-label="Bannière suivante">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>
      </button>
      <div class="carousel-dots" role="tablist" aria-label="Choisir une bannière">
        ${HOME_BANNERS.map(
          (b, i) => `
          <button type="button" class="carousel-dot${i === 0 ? " active" : ""}" role="tab" aria-selected="${i === 0 ? "true" : "false"}" data-slide="${i}">
            <span>${escapeHtml(b.short)}</span>
            <i class="carousel-dot-track" aria-hidden="true"><b class="carousel-dot-fill"></b></i>
          </button>`
        ).join("")}
      </div>
    </section>

    <section class="trust-strip" aria-label="Engagements atelier">
      <div class="trust-item">${ICONS.shield}<div><strong>Cotes contrôlées</strong><span>Diamètres, entraxes et axes vérifiés</span></div></div>
      <div class="trust-item">${ICONS.layers}<div><strong>Usinage CNC 7075 / 6061</strong><span>Fourches inversées, étriers et jantes</span></div></div>
      <div class="trust-item">${ICONS.caliper}<div><strong>5 plateformes 50cc</strong><span>Aerox, Nitro, Booster, Jog, Stunt</span></div></div>
      <div class="trust-item">${ICONS.palette}<div><strong>Anodisation sur mesure</strong><span>Coloris catalogue ou à la paire</span></div></div>
    </section>

    <div class="section-title">
      <h2>Choisir votre scooter</h2>
      <a href="#/vehicules">Voir tous les modèles ${ICONS.arrowRight}</a>
    </div>
    <div class="vehicle-grid">
      ${scooters.map((v) => vehicleCard(v)).join("")}
    </div>

    <div class="section-title">
      <h2>Rayons &amp; familles de pièces</h2>
      <a href="#/produits">Tout le catalogue (${data.products.length}) ${ICONS.arrowRight}</a>
    </div>
    <div class="cat-grid">
      ${data.categories
        .map((c) => {
          const n = counts[c.id] || 0;
          const thumb = categoryThumb(c.id);
          const subtitle = CATEGORY_COPY[c.id] || c.blurb;
          return `
        <a class="cat-card" href="#/categorie/${c.id}">
          <div class="cat-thumb">
            ${thumb ? `<img src="${thumb.src}" alt="${escapeHtml(c.name)}" loading="lazy" decoding="async" />` : ""}
          </div>
          <div class="cat-info">
            <h3>${escapeHtml(c.name)}</h3>
            <p>${escapeHtml(subtitle)}</p>
            <span class="count">${n} référence${n > 1 ? "s" : ""}</span>
          </div>
        </a>`;
        })
        .join("")}
    </div>

    <div class="section-title">
      <h2>Sélection du catalogue</h2>
      <a href="#/produits">Voir les ${data.products.length} références</a>
    </div>
    <div class="product-grid">
      ${data.products.slice(0, 9).map(card).join("")}
    </div>

    ${renderOccasionHomeSection()}

    <div class="section-title">
      <h2>Nos marques</h2>
      <p>10 marques spécialisées freinage, suspensions et jantes</p>
    </div>
    <div class="brand-grid">
      ${data.brands
        .map((b) => {
          const n = data.products.filter((p) => p.brand === b.id).length;
          if (!n) return "";
          const logo = brandLogoHtml(b.id);
          return `
            <a class="brand-card" href="#/marque/${encodeURIComponent(b.id)}" aria-label="${escapeHtml(b.name)} — ${n} produits">
              <div class="brand-stage">${logo || `<span class="brand-fallback" translate="no">${escapeHtml(b.name)}</span>`}</div>
              <div class="brand-card-body">
                <h3 translate="no">${escapeHtml(b.name)}</h3>
                <p>${escapeHtml(b.blurb)}</p>
                <span class="count">${n} produit${n !== 1 ? "s" : ""}</span>
              </div>
            </a>`;
        })
        .join("")}
    </div>

    <section class="tri-strip" aria-label="Tri atelier par cotes">
      <a class="tri-pill retenue" href="#/tri/retenue">
        <strong>Cotes proches</strong>
        <span>${data.nicheCounts?.retenue || 0} pièces</span>
      </a>
      <a class="tri-pill fournisseur" href="#/tri/fournisseur">
        <strong>À demander au fournisseur</strong>
        <span>${data.nicheCounts?.fournisseur || 0} pièces</span>
      </a>
      <a class="tri-pill hors" href="#/tri/hors">
        <strong>Hors de nos scooters</strong>
        <span>${data.nicheCounts?.hors || 0} pièces</span>
      </a>
    </section>
  `;
  setVisible(data.products.slice(0, 9));
  app.querySelectorAll(".photo-frame img, .vehicle-photo img").forEach(preventUpscale);
  markSelectedCards();
  initHomeCarousel();
}

function renderList(title, intro) {
  state.listTitle = title;
  state.listIntro = intro;
  const products = sortedProducts(state.data.products.filter(matches));
  document.title = `${title} · SavagePartsShop`;
  const crumbs = [{ href: "#/", label: "Accueil" }];
  if (state.category !== "tous" && title !== categoryName(state.category)) {
    crumbs.push({ href: `#/categorie/${state.category}`, label: categoryName(state.category) });
  } else if (state.brand !== "toutes" && title !== state.brand) {
    crumbs.push({ href: `#/marque/${encodeURIComponent(state.brand)}`, label: state.brand });
  }
  crumbs.push({ label: title });
  const activeBrandLogo = state.brand !== "toutes" ? brandLogoHtml(state.brand, "brand-logo-head") : "";
  app.innerHTML = `
    ${crumb(crumbs)}
    <div class="list-head">
      <div class="list-head-main">
        ${activeBrandLogo ? `<div class="brand-head-plate">${activeBrandLogo}</div>` : ""}
        <div>
          <h1>${escapeHtml(title)}</h1>
          <p>${escapeHtml(intro)}</p>
        </div>
      </div>
      <p class="count">${products.length} produit${products.length !== 1 ? "s" : ""}</p>
    </div>
    ${listingHtml(products)}
  `;
  bindListing(() => renderList(state.listTitle, state.listIntro));
}

function compatIntro(id) {
  if (id === "ebike-non-identifie") {
    return "Le modèle n’est pas lisible sur les photos. Aucune compatibilité n’est affichée.";
  }
  if ((state.data.vehicles || []).some((v) => v.id === id && v.audience === "client")) {
    return "Les pièces ci-dessous sont des candidats d’après les cotes publiées. Chaque montage reste à mesurer sur le scooter, puis à confirmer avec le fournisseur.";
  }
  return "";
}

function vehicleGroups(vehicleId, products) {
  const order = [
    ["candidat", "Candidats par cote"],
    ["proche", "Longueur proche, à contrôler"],
    ["adaptation", "Adaptation avec un té"],
    ["garder", "Étriers 84 mm conservés"],
    ["mesurer", "À mesurer avant commande"],
  ];
  const grouped = order
    .map(([status, title]) => {
      const items = products.filter((p) => p.compat?.[vehicleId]?.status === status);
      if (!items.length) return "";
      return `<div class="section-title"><h2>${title}</h2><p>${items.length} pièce${items.length > 1 ? "s" : ""}</p></div><div class="product-grid">${items.map(card).join("")}</div>`;
    })
    .join("");
  const rest = products.filter((p) => !p.compat?.[vehicleId]);
  const restHtml = rest.length
    ? `<div class="section-title"><h2>Pièces nommées pour ce véhicule</h2><p>${rest.length}</p></div><div class="product-grid">${rest.map(card).join("")}</div>`
    : "";
  return grouped + restHtml || `<div class="product-grid">${products.map(card).join("")}</div>`;
}

function vehicleCount(id) {
  const ids = vehicleMatchIds(id);
  return state.data.products.filter((p) => ids.some((vid) => (p.vehicles || []).includes(vid))).length;
}

function vehiclePhoto(vehicle) {
  if (!vehicle.image) {
    return `<div class="placeholder">${escapeHtml(vehicle.photoNote || "Photo du véhicule non disponible")}</div>`;
  }
  return `<img src="${vehicle.image.src}?v=57" alt="${escapeHtml(vehicle.name)}" width="${vehicle.image.width}" height="${vehicle.image.height}" loading="lazy" decoding="async" />`;
}

function creditHtml(vehicle) {
  const credit = vehicle.credit;
  if (!credit) return "";
  if (credit.kind === "illustration") {
    return `<p class="credit">${escapeHtml(credit.label)}</p>`;
  }
  const license = credit.licenseUrl
    ? `<a href="${escapeHtml(credit.licenseUrl)}" target="_blank" rel="noopener">${escapeHtml(credit.license)}</a>`
    : escapeHtml(credit.license);
  return `<p class="credit">Photo : ${escapeHtml(credit.author)} · ${license} · <a href="${escapeHtml(credit.page)}" target="_blank" rel="noopener">Wikimedia Commons</a></p>`;
}

function vehicleCard(vehicle) {
  const n = vehicleCount(vehicle.id);
  return `
    <article class="vehicle-card">
      <a href="#/vehicule/${vehicle.id}">
        <div class="vehicle-photo">${vehiclePhoto(vehicle)}</div>
        <div class="vehicle-body">
          <h3>${escapeHtml(vehicle.name)}</h3>
          <div class="vehicle-foot">
            <span class="count">${n} pièce${n > 1 ? "s" : ""}</span>
            <span class="vehicle-arrow" aria-hidden="true">→</span>
          </div>
        </div>
      </a>
    </article>`;
}

function renderTri(bucket) {
  const titles = {
    retenue: ["Cotes proches", "Une longueur ou un diamètre publié peut passer sur au moins un de nos scooters. Ce n’est pas un montage confirmé."],
    fournisseur: ["À demander au fournisseur", "La cote est proche, incomplète, ou demande un té ou une patte. Le détail se demande avant toute mise en vente."],
    hors: ["Hors de nos scooters", "Les cotes publiées ne rejoignent pas les Jog, Mach G, Aerox, Nitro, Booster, Stunt et Slider."],
  };
  const chosen = titles[bucket] ? bucket : "retenue";
  state.niche = chosen;
  const products = sortedProducts(state.data.products.filter((p) => (p.niche?.status || "hors") === chosen && matches(p)));
  const { items, total, pages } = paged(products);
  setVisible(products, items);
  document.title = `${titles[chosen][0]} · SavagePartsShop`;
  app.innerHTML = `
    ${crumb([
      { href: "#/", label: "Accueil" },
      { href: "#/tri", label: "Tri fournisseur" },
      { label: titles[chosen][0] },
    ])}
    <div class="list-head">
      <div>
        <h1>${titles[chosen][0]}</h1>
        <p>${titles[chosen][1]}</p>
      </div>
      <p class="count">${total} pièce${total > 1 ? "s" : ""}</p>
    </div>
    <div class="chip-row">
      <a class="chip ${chosen === "retenue" ? "active" : ""}" href="#/tri/retenue">Cotes proches</a>
      <a class="chip ${chosen === "fournisseur" ? "active" : ""}" href="#/tri/fournisseur">À demander</a>
      <a class="chip ${chosen === "hors" ? "active" : ""}" href="#/tri/hors">Hors cotes</a>
    </div>
    <div class="toolbar">
      <div class="toolbar-left">${sortHtml()}</div>
      <div class="toolbar-right">${densityToggleHtml()}</div>
    </div>
    ${items.length ? `<div class="product-grid${state.gridCols === 4 ? " cols-4" : ""}">${items.map(card).join("")}</div>` : `<div class="empty">Aucune pièce dans ce tri.</div>`}
    ${listFooterHtml(total)}
  `;
  bindListing(() => renderTri(chosen));
}

function renderVehicles() {
  document.title = "Nos scooters · SavagePartsShop";
  app.innerHTML = `
    ${crumb([{ href: "#/", label: "Accueil" }, { label: "Nos scooters" }])}
    <div class="list-head">
      <div>
        <h1>Par véhicule</h1>
        <p>${escapeHtml(state.data.vehicleNotice || "")}</p>
      </div>
    </div>
    <div class="vehicle-grid">
      ${clientVehicles().map((v) => vehicleCard(v)).join("")}
    </div>
  `;
  app.querySelectorAll(".vehicle-photo img").forEach(preventUpscale);
}

function renderVehicle(id) {
  const rawVehicle = vehicleById(id);
  if (!rawVehicle) {
    app.innerHTML = `<div class="empty">Véhicule introuvable. <a href="#/vehicules">Retour aux véhicules</a></div>`;
    return;
  }
  const group = clientGroupFor(rawVehicle.id);
  const vehicle = group ? { ...rawVehicle, id: group.id, name: group.name } : rawVehicle;
  state.vehicle = vehicle.id;
  const products = sortedProducts(state.data.products.filter(matches));
  setVisible(products);
  document.title = `${vehicle.name} · SavagePartsShop`;
  app.innerHTML = `
    ${crumb([
      { href: "#/", label: "Accueil" },
      { href: "#/vehicules", label: "Nos scooters" },
      { label: vehicle.name },
    ])}
    <section class="vehicle-hero">
      <div class="vehicle-photo large">${vehiclePhoto(vehicle)}</div>
      <div>
        <p class="muted">${escapeHtml(vehicle.brand || "Montage général")}</p>
        <h1>${escapeHtml(vehicle.name)}</h1>
        <p>${escapeHtml(vehicle.blurb)}</p>
        ${
          vehicle.specs
            ? `<h2>Cotes de tri</h2><div class="specs">${Object.entries(vehicle.specs)
                .map(([k, v]) => `<div class="spec"><span>${escapeHtml(k)}</span><strong>${escapeHtml(v)}</strong></div>`)
                .join("")}</div>`
            : ""
        }
        ${
          vehicle.fitmentTable?.length
            ? `<h2>Modèles à fixation axiale 40 mm</h2>${fitmentTableHtml(vehicle.fitmentTable)}`
            : ""
        }
        ${vehicle.photoNote ? `<p class="note">${escapeHtml(vehicle.photoNote)}</p>` : ""}
        ${creditHtml(vehicle)}
        <p class="count">${products.length} pièce${products.length > 1 ? "s" : ""} associée${products.length > 1 ? "s" : ""}</p>
      </div>
    </section>
    ${vehicle.blurb && vehicle.id !== "universel" ? `<p class="note">${escapeHtml(compatIntro(vehicle.id))}</p>` : ""}
    <div class="chip-row" id="cat-filters">
      <button class="chip ${state.category === "tous" ? "active" : ""}" data-cat="tous">Toutes catégories</button>
      ${state.data.categories
        .map((c) => `<button class="chip ${state.category === c.id ? "active" : ""}" data-cat="${c.id}">${escapeHtml(c.name)}</button>`)
        .join("")}
    </div>
    <div class="toolbar">
      <div class="toolbar-left">${sortHtml()}</div>
      <div class="toolbar-right"><span class="count">${products.length} pièce${products.length > 1 ? "s" : ""}</span></div>
    </div>
    ${
      products.length
        ? vehicleGroups(vehicle.id, products)
        : `<div class="empty">${vehicle.id === "ebike-non-identifie" ? "Aucune pièce n’est associée : le modèle n’est pas identifié." : "Aucune pièce de cette catégorie pour ce véhicule."}</div>`
    }
  `;
  app.querySelectorAll("[data-cat]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.category = btn.dataset.cat;
      renderVehicle(id);
    });
  });
  app.querySelectorAll("[data-sort]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.sort = btn.dataset.sort;
      renderVehicle(id);
    });
  });
  app.querySelectorAll(".photo-frame img, .vehicle-photo img").forEach(preventUpscale);
  markSelectedCards();
  const hero = app.querySelector(".vehicle-photo.large img");
  if (hero) {
    hero.addEventListener("click", () => openLightbox(hero.src, vehicle.name));
  }
}

function priceBlock(price) {
  const isRetail = price.status === "retail" && typeof price.retailEur === "number";
  return `
    <div class="price-box">
      <div class="price-box-head">
        <strong>${escapeHtml(price.headline)}</strong>
        ${isRetail ? `<span class="price-ttc-badge">TTC</span>` : ""}
      </div>
      <p class="note">${escapeHtml(price.note)}</p>
    </div>
  `;
}

function relatedProducts(product) {
  return state.data.products
    .filter((p) => p.slug !== product.slug && p.category === product.category)
    .slice(0, 4);
}

function clampSizesFromText(text) {
  return [...new Set([...String(text || "").matchAll(/\b(2[6-9]|3[0-9]|4[0-6])\b/g)].map((match) => Number(match[1])))];
}

function forkClampSizes(product) {
  if (product.category !== "amortisseurs-avant") return [];
  return clampSizesFromText([product.specs?.["Diamètre"], product.specs?.["Diamètres"], product.name].filter(Boolean).join(" "));
}

function teClampSizes(product) {
  if (product.category !== "tes-colonnes" || product.id === "jiaye-roulements-direction") return [];
  const specs = product.specs || {};
  return clampSizesFromText(
    [
      product.name,
      product.model,
      specs.Serrage,
      specs["Serrage titre"],
      specs["Options commande"],
      ...Object.keys(specs),
    ]
      .filter(Boolean)
      .join(" ")
  );
}

function matchingTes(product) {
  const sizes = forkClampSizes(product);
  if (!sizes.length) return [];
  return state.data.products.filter((item) => teClampSizes(item).some((size) => sizes.includes(size)));
}

function matchingForks(product) {
  const sizes = teClampSizes(product);
  if (!sizes.length) return [];
  return state.data.products.filter((item) => forkClampSizes(item).some((size) => sizes.includes(size)));
}

function formatSizes(sizes) {
  return sizes.map((size) => `${size} mm`).join(" / ");
}

function parseFixation(text) {
  const holes = new Set();
  const cotes = new Set();
  const source = String(text || "");
  for (const match of source.matchAll(/(\d)\s*ou\s*(\d)\s*trous/gi)) {
    holes.add(Number(match[1]));
    holes.add(Number(match[2]));
  }
  for (const match of source.matchAll(/(?<!\d)(\d)\s*trous(?:\s*,?\s*(?:cote\s*)?)?(\d+[.,]\d+)?/gi)) {
    holes.add(Number(match[1]));
    if (match[2]) cotes.add(match[2].replace(",", "."));
  }
  for (const match of source.matchAll(/cote\s*(\d+[.,]\d+)/gi)) {
    cotes.add(match[1].replace(",", "."));
  }
  return { holes: [...holes], cotes: [...cotes] };
}

function discFixation(product) {
  if (product.category !== "disques") return null;
  const specs = product.specs || {};
  const holes = [];
  const trous = Number(String(specs.Trous || "").replace(/\D/g, ""));
  if (trous) holes.push(trous);
  const cotes = [];
  for (const [key, value] of Object.entries(specs)) {
    const fromKey = key.match(/cote\s*(\d+[.,]\d+)/i);
    if (fromKey) cotes.push(fromKey[1].replace(",", "."));
    const fromValue = String(value).match(/cote\s*(\d+[.,]\d+)/i);
    if (fromValue) cotes.push(fromValue[1].replace(",", "."));
  }
  return { published: holes.length > 0, holes, cotes: [...new Set(cotes)] };
}

function janteFixation(product) {
  if (product.category !== "jantes") return null;
  const specs = product.specs || {};
  const text = [specs["Fixation disque"], specs["Fixation photo"], specs["Entraxe photo"]].filter(Boolean).join(" ; ");
  if (!text) return { published: false, holes: [], cotes: [] };
  return { published: true, ...parseFixation(text) };
}

function fixationsOverlap(left, right) {
  if (!left?.published || !right?.published) return false;
  if (!left.holes.some((hole) => right.holes.includes(hole))) return false;
  if (left.cotes.length && right.cotes.length && !left.cotes.some((cote) => right.cotes.includes(cote))) return false;
  return true;
}

function formatFixation(fix) {
  if (!fix?.published) return "";
  const holes = fix.holes.length === 1 ? `${fix.holes[0]} trous` : `${fix.holes.join(" ou ")} trous`;
  const cotes = fix.cotes.length ? `, cote ${fix.cotes.join(" / ")}` : "";
  return `${holes}${cotes}`;
}

function matchingJantes(product) {
  const disc = discFixation(product);
  if (!disc?.published) return [];
  return state.data.products.filter((item) => fixationsOverlap(disc, janteFixation(item)));
}

function matchingDisques(product) {
  const jante = janteFixation(product);
  if (!jante?.published) return [];
  return state.data.products.filter((item) => fixationsOverlap(jante, discFixation(item)));
}

function catalogHoses() {
  return state.data.products.filter((item) => item.category === "durites");
}

function catalogMasters() {
  return state.data.products.filter((item) => item.category === "maitres-cylindres");
}

function needsHose(product) {
  return product.category === "etriers" || product.category === "maitres-cylindres";
}

function matchLineHtml(label, products) {
  if (!products.length) return "";
  return `<p class="match-line"><strong>${escapeHtml(label)}</strong> ${products
    .map((item) => `<a href="#/produit/${item.slug}">${escapeHtml(item.name)}</a>`)
    .join(" · ")}</p>`;
}

function matchSectionHtml(title, note, products) {
  return `
    <section class="below match-block">
      <h2>${escapeHtml(title)}</h2>
      <p class="note">${note}</p>
      ${products.length ? `<div class="product-grid">${products.map(card).join("")}</div>` : ""}
    </section>
  `;
}

function companionLinesHtml(product) {
  const tes = matchingTes(product);
  const forks = matchingForks(product);
  const disques = matchingDisques(product);
  const jantes = matchingJantes(product);
  const hoses = needsHose(product) ? catalogHoses() : [];
  const masters = product.category === "durites" ? catalogMasters() : [];
  return [
    matchLineHtml("Té proposé :", tes),
    matchLineHtml("Fourches proposées :", forks),
    matchLineHtml("Disque proposé :", disques),
    matchLineHtml("Jantes proposées :", jantes),
    matchLineHtml("Durite proposée :", hoses),
    matchLineHtml("Maîtres-cylindres proposés :", masters),
  ].join("");
}

function companionMatchHtml(product) {
  const sections = [];
  const forkSizes = forkClampSizes(product);
  if (forkSizes.length) {
    const tes = matchingTes(product);
    const shared = [...new Set(tes.flatMap((item) => teClampSizes(item).filter((size) => forkSizes.includes(size))))];
    sections.push(
      matchSectionHtml(
        "Té de fourche à prévoir",
        `Cette fourche est en ${escapeHtml(formatSizes(forkSizes))}. ${
          tes.length
            ? `Le té proposé serre ${escapeHtml(formatSizes(shared))}.`
            : "Aucun té à ce diamètre n’est dans le catalogue."
        }`,
        tes
      )
    );
  }
  const teSizes = teClampSizes(product);
  if (teSizes.length) {
    const forks = matchingForks(product);
    sections.push(
      matchSectionHtml(
        "Fourches au diamètre de ce té",
        `Ce té serre ${escapeHtml(formatSizes(teSizes))}. ${
          forks.length
            ? `${forks.length} fourche${forks.length > 1 ? "s" : ""} du catalogue ${forks.length > 1 ? "sont" : "est"} à ce diamètre.`
            : "Aucune fourche à ce diamètre n’est dans le catalogue."
        }`,
        forks
      )
    );
  }
  const jante = janteFixation(product);
  if (jante?.published) {
    const disques = matchingDisques(product);
    const shared = disques[0] ? discFixation(disques[0]) : null;
    const coteNote =
      disques.length && jante.cotes.length && shared?.cotes.length
        ? `Le disque proposé a ${escapeHtml(formatFixation(shared))}.`
        : disques.length
          ? `Le disque proposé a ${escapeHtml(formatFixation(shared))}. La cote de fixation reste à contrôler.`
          : "Aucun disque à cette fixation n’est dans le catalogue.";
    sections.push(
      matchSectionHtml("Disque à prévoir", `Cette jante publie une fixation ${escapeHtml(formatFixation(jante))}. ${coteNote}`, disques)
    );
  }
  const disc = discFixation(product);
  if (disc?.published) {
    const jantes = matchingJantes(product);
    sections.push(
      matchSectionHtml(
        "Jantes à la fixation de ce disque",
        `Ce disque a ${escapeHtml(formatFixation(disc))}. ${
          jantes.length
            ? `${jantes.length} jante${jantes.length > 1 ? "s" : ""} du catalogue ${jantes.length > 1 ? "publient" : "publie"} cette fixation.`
            : "Aucune jante à cette fixation n’est dans le catalogue."
        }`,
        jantes
      )
    );
  }
  if (needsHose(product)) {
    const hoses = catalogHoses();
    const intro =
      product.category === "etriers"
        ? "Cet étrier se raccorde à une durite."
        : "Ce maître-cylindre se raccorde à une durite.";
    sections.push(
      matchSectionHtml(
        "Durite à prévoir",
        `${intro} ${
          hoses.length
            ? "La durite proposée est celle du catalogue. Longueur et filetage à contrôler."
            : "Aucune durite n’est dans le catalogue."
        }`,
        hoses
      )
    );
  }
  if (product.category === "durites") {
    const masters = catalogMasters();
    sections.push(
      matchSectionHtml(
        "Maîtres-cylindres à associer",
        `Cette durite alimente le freinage. ${
          masters.length
            ? `${masters.length} maître${masters.length > 1 ? "s" : ""}-cylindre${masters.length > 1 ? "s" : ""} du catalogue ${masters.length > 1 ? "sont" : "est"} à raccorder. Filetage à contrôler.`
            : "Aucun maître-cylindre n’est dans le catalogue."
        }`,
        masters
      )
    );
  }
  return sections.join("");
}

const COLOR_TOKENS = [
  ["noir", "#1b1e23"],
  ["black", "#1b1e23"],
  ["argent", "#c7cdd4"],
  ["silvery", "#c7cdd4"],
  ["gris", "#8a929c"],
  ["titane", "#6f7782"],
  ["or", "#d49a2a"],
  ["gold", "#d49a2a"],
  ["bronze", "#8c6239"],
  ["violet", "#7c3aed"],
  ["rouge", "#c62828"],
  ["red", "#c62828"],
  ["bleu", "#1e62b5"],
  ["vert", "#2e7d32"],
  ["jaune", "#eab308"],
  ["orange", "#e67e22"],
  ["rose", "#d85a9a"],
  ["blanc", "#f5f6f8"],
];

function colorSwatchStyle(label) {
  const lower = String(label || "").toLowerCase();
  const hits = [];
  for (const [token, hex] of COLOR_TOKENS) {
    const re = new RegExp(`(^|[^a-zà-ÿ])${token}([^a-zà-ÿ]|$)`, "i");
    if (re.test(lower) && !hits.includes(hex)) hits.push(hex);
    if (hits.length === 2) break;
  }
  if (hits.length === 2) {
    return `background:linear-gradient(135deg, ${hits[0]} 50%, ${hits[1]} 50%)`;
  }
  if (hits.length === 1) {
    return `background:${hits[0]}`;
  }
  return "background:linear-gradient(135deg,#c98d2b,#6f7782)";
}

function compactTileLabels(labels) {
  if (labels.length <= 1) return labels[0] || "";
  const firstComma = labels[0].indexOf(",");
  if (firstComma > 0) {
    const prefix = labels[0].slice(0, firstComma + 1);
    if (labels.every((l) => l.startsWith(prefix))) {
      const rest = labels.map((l) => l.slice(prefix.length).trim()).filter(Boolean);
      const longest = rest.reduce((a, b) => (b.length > a.length ? b : a), rest[0] || "");
      return `${prefix} ${longest}`;
    }
  }
  return labels.join(" · ");
}

function productCompatEntries(product) {
  const compat = product.compat || {};
  const vehicles = new Set(product.vehicles || []);
  const tiles = [];
  const rawNotes = [];
  const handled = new Set();

  for (const group of PRODUCT_SCOOTER_GROUPS) {
    group.ids.forEach((id) => handled.add(id));
    const present = group.ids.filter((id) => vehicles.has(id) || compat[id]);
    if (!present.length) continue;

    let name = group.name;
    let hrefId = group.id;
    if (group.partialNames && present.length === 1) {
      name = group.partialNames[present[0]] || group.name;
      hrefId = present[0];
    }
    const base = vehicleById(hrefId) || vehicleById(present[0]);
    const labels = [...new Set(present.map((id) => compat[id]?.label).filter(Boolean))];
    const shortLabel = compactTileLabels(labels);

    tiles.push({
      href: `#/vehicule/${hrefId}`,
      name,
      image: base?.image || null,
      label: shortLabel,
    });

    if (group.repId) {
      const rep = compat[group.repId] || compat[present[0]];
      if (rep?.note) {
        const cleanedNote = rep.note.replace(/^(Aerox 50|Nitro|Jog RR|Jog R|Mach G[^:]*|Stunt \/ Slider)\s*:\s*/i, "");
        rawNotes.push({ family: name, label: rep.label || "", note: cleanedNote });
      }
    } else {
      const entries = present
        .map((id) => ({
          id,
          family: group.partialNames?.[id] || vehicleById(id)?.name || id,
          label: compat[id]?.label || "",
          note: (compat[id]?.note || "").replace(/^Booster \/ BW’s[^:]*:\s*/i, ""),
        }))
        .filter((e) => e.note);
      if (entries.length === 2 && entries[0].label === entries[1].label && entries[0].note === entries[1].note) {
        rawNotes.push({ family: name, label: entries[0].label, note: entries[0].note });
      } else {
        entries.forEach((e) => rawNotes.push({ family: e.family, label: e.label, note: e.note }));
      }
    }
  }

  const mergedNotes = [];
  for (const item of rawNotes) {
    const key = `${item.label}||${item.note}`;
    const existing = mergedNotes.find((m) => m.key === key);
    if (existing) {
      existing.families.push(item.family);
    } else {
      mergedNotes.push({ key, families: [item.family], label: item.label, note: item.note });
    }
  }

  const others = (product.vehicles || [])
    .filter((id) => !handled.has(id) && id !== "universel")
    .map((id) => {
      const v = vehicleById(id);
      if (!v) return null;
      return { href: `#/vehicule/${v.id}`, name: v.name };
    })
    .filter(Boolean);

  return { tiles, mergedNotes, others };
}

function renderBelowHtml(product) {
  const { tiles, mergedNotes, others } = productCompatEntries(product);
  const allTileLabels = [...new Set(tiles.map((t) => t.label).filter(Boolean))];
  const sharedLabel = tiles.length > 0 && allTileLabels.length === 1 ? allTileLabels[0] : "";

  const techParts = [];
  if (mergedNotes.length) {
    techParts.push(
      `<ul class="tech-list">${mergedNotes
        .map((row) => {
          const scope =
            tiles.length > 1 && row.families.length === tiles.length
              ? "Tous les scooters listés"
              : row.families.join(" · ");
          const head = row.label ? `${scope} — ${row.label}` : scope;
          return `<li><strong>${escapeHtml(head)}</strong><span>${escapeHtml(row.note)}</span></li>`;
        })
        .join("")}</ul>`
    );
  }
  if (product.fitment?.length) {
    techParts.push(
      `<div class="tech-sub"><h3>Notes constructeur</h3><ul class="tech-list compact">${product.fitment
        .map((f) => `<li>${escapeHtml(f)}</li>`)
        .join("")}</ul></div>`
    );
  }
  if (product.fitmentTable?.length) {
    techParts.push(
      `<div class="tech-sub"><h3>Motos à fixation axiale 40 mm</h3>${fitmentTableHtml(product.fitmentTable)}<p class="note">Les années marquées d’un astérisque sont reprises telles quelles. Le montage se confirme selon l’année et le simple ou double disque.</p></div>`
    );
  }
  if (product.vehicleNote) {
    techParts.push(`<p class="note">${escapeHtml(product.vehicleNote)}</p>`);
  }

  const hasScooters = tiles.length > 0 || others.length > 0;
  return `
    <section class="below">
      <div class="below-grid ${hasScooters ? "" : "single"}">
        <div class="below-col">
          <h2>Points clés</h2>
          <ul class="feature-list">${product.features.map((f) => `<li>${ICONS.check}<span>${escapeHtml(f)}</span></li>`).join("")}</ul>
          ${
            product.colors?.length
              ? `<div class="colors-block">
                  <h3>Coloris disponibles</h3>
                  <div class="color-pills">${product.colors
                    .map(
                      (c) =>
                        `<span class="color-pill"><i class="color-dot" style="${colorSwatchStyle(c)}"></i>${escapeHtml(c)}</span>`
                    )
                    .join("")}</div>
                </div>`
              : ""
          }
          ${state.data.customColor ? `<p class="subtle-note">${escapeHtml(state.data.customColor)}</p>` : ""}
        </div>
        ${
          hasScooters
            ? `<div class="below-col">
                <div class="compat-head">
                  <h2>Scooters compatibles</h2>
                  ${sharedLabel ? `<span class="compat-pill">${escapeHtml(sharedLabel)}</span>` : ""}
                </div>
                ${
                  tiles.length
                    ? `<div class="scooter-grid">${tiles
                        .map(
                          (t) => `<a class="scooter-tile" href="${t.href}">
                            ${
                              t.image
                                ? `<img src="${t.image.src}?v=53" alt="" width="${t.image.width}" height="${t.image.height}" />`
                                : `<span class="mini-ph">50cc</span>`
                            }
                            <div class="scooter-tile-body">
                              <strong>${escapeHtml(t.name)}</strong>
                              ${!sharedLabel && t.label ? `<span>${escapeHtml(t.label)}</span>` : ""}
                            </div>
                          </a>`
                        )
                        .join("")}</div>`
                    : ""
                }
                ${
                  others.length
                    ? `<div class="other-vehicles">
                        <span class="other-label">Autres modèles :</span>
                        ${others
                          .map((o) => `<a class="other-chip" href="${o.href}">${escapeHtml(o.name)}</a>`)
                          .join("")}
                      </div>`
                    : ""
                }
                ${
                  techParts.length
                    ? `<details class="tech-details">
                        <summary><span>Détails techniques et cotes de montage</span>${ICONS.chevron}</summary>
                        <div class="tech-body">${techParts.join("")}</div>
                      </details>`
                    : ""
                }
              </div>`
            : techParts.length
              ? `<div class="below-col">
                  <details class="tech-details" open>
                    <summary><span>Détails techniques et montage</span>${ICONS.chevron}</summary>
                    <div class="tech-body">${techParts.join("")}</div>
                  </details>
                </div>`
              : ""
        }
      </div>
    </section>
  `;
}

function renderProduct(slug) {
  const product = productBySlug(slug);
  if (!product) {
    app.innerHTML = `<div class="empty">Produit introuvable. <a href="#/produits">Retour au catalogue</a></div>`;
    return;
  }
  const images = galleryImages(product);
  const stackImages = descriptionImages(product);
  const related = relatedProducts(product);
  document.title = `${product.name} · SavagePartsShop`;
  app.innerHTML = `
    ${crumb([
      { href: "#/", label: "Accueil" },
      { href: `#/categorie/${product.category}`, label: categoryName(product.category) },
      { label: product.name },
    ])}
    <article class="detail">
      <div class="gallery">
        <p class="photo-zone-label">Galerie du haut</p>
        <div class="stage" id="stage">
          ${
            images[0]
              ? `<img id="main-photo" src="${images[0].src}" alt="${escapeHtml(product.name)}" width="${images[0].width}" height="${images[0].height}" fetchpriority="high" />`
              : `<div class="placeholder">Photo non fournie dans le catalogue source</div>`
          }
          ${
            images.length
              ? `<span class="stage-meta" aria-hidden="true">
                  ${images.length > 1 ? `<span class="stage-count" id="stage-count">1 / ${images.length}</span>` : ""}
                  <span class="stage-zoom">${ICONS.zoom}</span>
                </span>`
              : ""
          }
          ${photoTools(product, 0, "gallery")}
        </div>
        ${
          images.length > 1
            ? `<div class="thumbs" role="list" aria-label="Miniatures du produit">${images
                .map(
                  (img, i) =>
                    `<div class="thumb-item" role="listitem">
                      <button type="button" class="${i === 0 ? "active" : ""}" data-index="${i}" aria-label="Afficher la photo ${i + 1} sur ${images.length}" aria-current="${i === 0 ? "true" : "false"}">
                        <img src="${img.src}" alt="" width="${img.width}" height="${img.height}" loading="lazy" decoding="async" />
                      </button>
                      ${photoTools(product, i, "gallery")}
                    </div>`
                )
                .join("")}</div>`
            : ""
        }
        ${product.imageNote ? `<p class="note">${escapeHtml(product.imageNote)}</p>` : ""}
      </div>
      <div class="panel">
        <div class="brand-line">
          <a class="brand-pill-link" href="#/marque/${encodeURIComponent(product.brand)}" aria-label="Voir tous les produits ${escapeHtml(product.brand)}">
            ${brandLogoHtml(product.brand, "brand-logo-pill") || `<span translate="no">${escapeHtml(product.brand)}</span>`}
          </a>
          <span class="ref" translate="no">Réf. ${escapeHtml(product.model || product.id)}</span>
        </div>
        <h1>${escapeHtml(product.name)}</h1>
        <div class="meta">
          <span class="badge">${escapeHtml(categoryName(product.category))}</span>
          <span class="badge alt ${nicheStatus(product)}">${escapeHtml(nicheShort(nicheStatus(product)))}</span>
        </div>
        <p class="panel-desc">${escapeHtml(product.description)}</p>
        ${priceBlock(product.price)}
        ${companionLinesHtml(product)}
        ${product.niche ? `<p class="panel-status">${escapeHtml(product.niche.label)}</p>` : ""}
        ${
          Object.keys(product.specs || {}).length
            ? `<h2>Caractéristiques</h2><div class="specs">${Object.entries(product.specs)
                .map(([k, v]) => `<div class="spec"><span>${escapeHtml(k)}</span><strong>${escapeHtml(v)}</strong></div>`)
                .join("")}</div>`
            : ""
        }
        <div class="panel-admin">
          <button type="button" class="delete-one" data-delete-one="${escapeHtml(product.id)}">Supprimer cette fiche</button>
        </div>
      </div>
    </article>
    ${renderBelowHtml(product)}
    ${
      stackImages.length
        ? `<section class="photo-stack" aria-label="Photos de la description">
            <h2>Photos</h2>
            <p class="photo-zone-label">Photos de la description</p>
            <div class="photo-stack-list">
              ${stackImages
                .map(
                  (img, i) =>
                    `<div class="photo-stack-slot"><img src="${img.src}" alt="${escapeHtml(product.name)} — description ${i + 1}" width="${img.width}" height="${img.height}" loading="${i < 2 ? "eager" : "lazy"}" decoding="async" />${photoTools(product, i, "description")}</div>`
                )
                .join("")}
            </div>
          </section>`
        : ""
    }
    ${companionMatchHtml(product)}
    ${
      related.length
        ? `<div class="section-title"><h2>Dans la même famille</h2><a href="#/categorie/${product.category}">Voir la catégorie</a></div>
           <div class="product-grid">${related.map(card).join("")}</div>`
        : ""
    }
  `;

  const main = document.getElementById("main-photo");
  const stageCount = document.getElementById("stage-count");
  let activeIndex = 0;
  let swapTimer = null;
  preventUpscale(main);
  const stage = document.getElementById("stage");
  const galleryItems = images.map((img, i) => ({
    src: img.src,
    alt: `${product.name} — photo ${i + 1}`,
  }));
  const stackItems = stackImages.map((img, i) => ({
    src: img.src,
    alt: `${product.name} — description ${i + 1}`,
  }));
  if (main) {
    stage.addEventListener("click", (e) => {
      if (e.target.closest(".photo-tools")) return;
      openLightbox(galleryItems, activeIndex);
    });
  }
  app.querySelectorAll(".scooter-tile img, .photo-frame img").forEach(preventUpscale);
  fitPhotoStack(app.querySelector(".photo-stack"));
  app.querySelectorAll(".photo-stack-slot").forEach((slot, idx) => {
    slot.addEventListener("click", (e) => {
      if (e.target.closest(".photo-tools")) return;
      if (stackItems.length) openLightbox(stackItems, idx);
    });
  });
  markSelectedCards();
  app.querySelectorAll(".thumbs button").forEach((btn) => {
    btn.addEventListener("click", () => {
      const index = Number(btn.dataset.index);
      if (index === activeIndex || !images[index]) return;
      activeIndex = index;
      const img = images[index];
      clearTimeout(swapTimer);
      main.classList.add("is-swapping");
      swapTimer = setTimeout(() => {
        main.src = img.src;
        main.width = img.width;
        main.height = img.height;
        main.style.maxWidth = "";
        main.style.maxHeight = "";
        preventUpscale(main);
        requestAnimationFrame(() => main.classList.remove("is-swapping"));
      }, 75);
      if (stageCount) stageCount.textContent = `${index + 1} / ${images.length}`;
      app.querySelectorAll(".thumbs button").forEach((b) => {
        const isCurrent = b === btn;
        b.classList.toggle("active", isCurrent);
        b.setAttribute("aria-current", String(isCurrent));
      });
      const tools = stage.querySelector(".photo-tools");
      if (tools) tools.outerHTML = photoTools(product, index, "gallery");
    });
  });
}

function renderLightboxItem() {
  const item = lightboxState.items[lightboxState.index];
  if (!item) return;
  lightboxImg.src = item.src;
  lightboxImg.alt = item.alt || "";
  const total = lightboxState.items.length;
  if (lightboxCounter) {
    lightboxCounter.textContent = total > 1 ? `${lightboxState.index + 1} / ${total}` : "";
  }
  if (lightboxPrev) lightboxPrev.hidden = total <= 1;
  if (lightboxNext) lightboxNext.hidden = total <= 1;
  const apply = () => {
    if (lightboxImg.naturalWidth) {
      lightboxImg.style.maxWidth = `min(92vw, ${lightboxImg.naturalWidth}px)`;
      lightboxImg.style.maxHeight = `min(84vh, ${lightboxImg.naturalHeight}px)`;
    }
  };
  if (lightboxImg.complete) apply();
  else lightboxImg.addEventListener("load", apply, { once: true });
}

function stepLightbox(delta) {
  const total = lightboxState.items.length;
  if (total <= 1) return;
  lightboxState.index = (lightboxState.index + delta + total) % total;
  renderLightboxItem();
}

function openLightbox(srcOrItems, altOrIndex) {
  clearTimeout(lightboxState.closeTimer);
  if (Array.isArray(srcOrItems)) {
    lightboxState.items = srcOrItems;
    lightboxState.index = Math.max(0, Math.min(Number(altOrIndex) || 0, srcOrItems.length - 1));
  } else {
    lightboxState.items = [{ src: srcOrItems, alt: altOrIndex || "" }];
    lightboxState.index = 0;
  }
  renderLightboxItem();
  lightbox.hidden = false;
  requestAnimationFrame(() => lightbox.classList.add("is-open"));
}

function closeLightbox() {
  if (lightbox.hidden) return;
  lightbox.classList.remove("is-open");
  clearTimeout(lightboxState.closeTimer);
  lightboxState.closeTimer = setTimeout(() => {
    lightbox.hidden = true;
    lightboxImg.removeAttribute("src");
  }, 160);
}

function formatEur(amount) {
  if (typeof amount !== "number" || !Number.isFinite(amount)) return "Sur devis";
  return `${Math.round(amount).toLocaleString("fr-FR")}\u202f€`;
}

function occStatusInfo(status) {
  if (status === "reserve") return { label: "Réservé", cls: "is-reserved" };
  if (status === "vendu") return { label: "Vendu", cls: "is-sold" };
  return { label: "Disponible 973", cls: "is-available" };
}

function occCategoryName(catId) {
  const found = (state.occasion?.categories || []).find((c) => c.id === catId);
  return found ? found.name : catId;
}

function occDateFr(iso) {
  if (!iso) return "";
  const m = String(iso).match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return iso;
  return `${m[3]}/${m[2]}/${m[1]}`;
}

function occPinIcon() {
  return `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-6-5.3-6-11a6 6 0 1 1 12 0c0 5.7-6 11-6 11z"/><circle cx="12" cy="10" r="2.2"/></svg>`;
}

function occasionCard(item) {
  const st = occStatusInfo(item.status);
  const imgs = item.images || [];
  const mainImg = imgs[0];
  return `
    <article class="occ-card${item.status === "vendu" ? " is-sold-card" : ""}" data-occ-id="${escapeHtml(item.id)}">
      <a class="occ-card-media" href="#/occasion-guyane/${encodeURIComponent(item.slug)}">
        ${
          mainImg
            ? `<img src="${escapeHtml(mainImg.src)}" alt="${escapeHtml(mainImg.alt || item.title)}" loading="lazy" decoding="async" />`
            : `<div class="occ-no-photo">Photo à venir</div>`
        }
        <span class="occ-status-pill ${st.cls}"><i aria-hidden="true"></i>${escapeHtml(st.label)}</span>
        <span class="occ-cond-pill">${escapeHtml(item.condition || "Occasion")}</span>
      </a>
      <div class="occ-card-body">
        <div class="occ-card-top">
          <span class="occ-city">${occPinIcon()} ${escapeHtml(item.city)} · 973</span>
          <span class="occ-cat-tag">${escapeHtml(occCategoryName(item.category))}</span>
        </div>
        <h3><a href="#/occasion-guyane/${encodeURIComponent(item.slug)}">${escapeHtml(item.title)}</a></h3>
        <p class="occ-scooter">${escapeHtml(item.scooter)}</p>
        <div class="occ-card-foot">
          <strong class="occ-price">${escapeHtml(formatEur(item.priceEur))}</strong>
          <span class="occ-usage">${escapeHtml(item.usage || occDateFr(item.postedAt))}</span>
        </div>
      </div>
    </article>
  `;
}

function renderOccasionHomeSection() {
  const items = state.occasion?.items || [];
  const available = items.filter((i) => i.status !== "vendu");
  const featured = (available.length ? available : items).slice(0, 3);
  return `
    <section class="occ-home-band" aria-label="Occasion Guyane française 973">
      <div class="occ-home-head">
        <div>
          <span class="occ-eyebrow">GUYANE FRANÇAISE · 973 · STOCK SUR PLACE</span>
          <h2>Occasion Guyane — pièces déjà sur le territoire</h2>
          <p>Pièces 50cc d’occasion contrôlées et disponibles immédiatement en Guyane : zéro attente de livraison, zéro octroi de mer, remise en main propre sur Saint-Laurent, Kourou, Matoury et Cayenne.</p>
        </div>
        <a class="occ-home-cta" href="#/occasion-guyane">
          Voir l’espace Occasion 973 (${available.length}) ${ICONS.arrowRight}
        </a>
      </div>
      <div class="occ-home-grid">
        ${featured.map(occasionCard).join("")}
      </div>
    </section>
  `;
}

function filteredOccasionItems() {
  const f = state.occFilter;
  const items = (state.occasion?.items || []).slice();
  const q = f.query.trim().toLowerCase();
  const filtered = items.filter((item) => {
    if (f.hideSold && item.status === "vendu") return false;
    if (f.city !== "toutes" && item.city !== f.city) return false;
    if (f.category !== "toutes" && item.category !== f.category) return false;
    if (f.condition !== "tous" && item.condition !== f.condition) return false;
    if (q) {
      const hay = [item.title, item.scooter, item.city, item.description, item.condition, occCategoryName(item.category)]
        .join(" ")
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  if (f.sort === "prix-asc") {
    filtered.sort((a, b) => (a.priceEur || 0) - (b.priceEur || 0));
  } else if (f.sort === "prix-desc") {
    filtered.sort((a, b) => (b.priceEur || 0) - (a.priceEur || 0));
  } else {
    filtered.sort((a, b) => String(b.postedAt || "").localeCompare(String(a.postedAt || "")));
  }
  return filtered;
}

function renderOccasionGuyane() {
  const occ = state.occasion || { cities: [], categories: [], items: [] };
  const f = state.occFilter;
  const allItems = occ.items || [];
  const availCount = allItems.filter((i) => i.status !== "vendu").length;
  const list = filteredOccasionItems();
  const cities = [...new Set([...(occ.cities || []), ...allItems.map((i) => i.city).filter(Boolean)])];
  const conditions = ["Comme neuf", "Très bon état", "Bon état", "À réviser"];

  document.title = "Occasion Guyane française (973) — SavagePartsShop";
  app.innerHTML = `
    <nav class="crumbs" aria-label="Fil d’Ariane">
      <a href="#/">Accueil</a><span>/</span><strong>Occasion Guyane française (973)</strong>
    </nav>

    <section class="occ-hero">
      <div class="occ-hero-main">
        <span class="occ-eyebrow">GUYANE FRANÇAISE · 973 · STOCK LOCAL</span>
        <h1>Pièces d’occasion en Guyane</h1>
        <p>${escapeHtml(occ.subtitle || "Pièces 50cc contrôlées et disponibles sur place en Guyane : remise en main propre, zéro douane, zéro attente.")}</p>
        <div class="occ-hero-points">
          <span><strong>${availCount}</strong> pièce${availCount > 1 ? "s" : ""} dispo en 973</span>
          <span>Remise main propre : SLM · Kourou · Cayenne · Matoury</span>
          <span>Zéro frais d’octroi de mer</span>
          <span>Contrôle atelier &amp; défauts annoncés</span>
        </div>
      </div>
      <div class="occ-hero-actions">
        <button type="button" class="occ-admin-btn" id="occ-toggle-form" data-admin-only>
          ${state.occFormOpen ? "Fermer le formulaire" : "+ Publier une pièce 973"}
        </button>
        <a class="occ-secondary-btn" href="#/produits">Voir le catalogue neuf (${state.data.products.length})</a>
      </div>
    </section>

    ${
      state.occFormOpen && IS_LOCAL_EDITOR
        ? `
      <section class="occ-admin-panel" data-admin-only>
        <h2>Publier une pièce d’occasion en Guyane (973)</h2>
        <form id="occ-add-form" class="occ-form">
          <label>
            <span>Titre de la pièce *</span>
            <input name="title" type="text" required placeholder="Ex. Fourche inversée Aerox / Nitro 33 mm" />
          </label>
          <label>
            <span>Prix (€) *</span>
            <input name="priceEur" type="number" min="1" step="1" required placeholder="Ex. 120" />
          </label>
          <label>
            <span>Ville en Guyane (973)</span>
            <select name="city">
              ${cities.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join("")}
            </select>
          </label>
          <label>
            <span>Catégorie</span>
            <select name="category">
              ${(occ.categories || []).map((c) => `<option value="${escapeHtml(c.id)}">${escapeHtml(c.name)}</option>`).join("")}
            </select>
          </label>
          <label>
            <span>État</span>
            <select name="condition">
              ${conditions.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join("")}
            </select>
          </label>
          <label>
            <span>Scooter compatible</span>
            <input name="scooter" type="text" placeholder="Ex. Yamaha Aerox / MBK Nitro" value="Yamaha Aerox / MBK Nitro" />
          </label>
          <label>
            <span>Kilométrage / usage</span>
            <input name="usage" type="text" placeholder="Ex. ~300 km · démonté propre" />
          </label>
          <label>
            <span>Photos de la pièce (jusqu’à 8)</span>
            <input name="photos" id="occ-photos-input" type="file" accept="image/png,image/jpeg,image/webp" multiple />
          </label>
          <label class="occ-form-wide">
            <span>Description</span>
            <textarea name="description" rows="3" placeholder="État général, raison de la vente, lieu de remise en main propre…"></textarea>
          </label>
          <label class="occ-form-wide">
            <span>Défauts ou marques éventuelles (transparence acheteur)</span>
            <input name="defects" type="text" placeholder="Ex. Légères micro-rayures de montage, ou Aucun défaut constaté." />
          </label>
          <label class="occ-form-wide">
            <span>Points contrôlés (un par ligne)</span>
            <textarea name="checks" rows="2" placeholder="Filetages propres&#10;Aucune fuite ni voile"></textarea>
          </label>
          <div class="occ-form-actions occ-form-wide">
            <button type="submit" class="occ-submit-btn">Enregistrer &amp; publier l’annonce</button>
            <span class="occ-form-msg" id="occ-form-msg" aria-live="polite"></span>
          </div>
        </form>
      </section>
    `
        : ""
    }

    <section class="occ-toolbar" aria-label="Filtrer les pièces d’occasion en Guyane">
      <div class="occ-filter-row">
        <input type="search" id="occ-search" placeholder="Chercher une pièce, un scooter, une ville…" value="${escapeHtml(f.query)}" />
        <select id="occ-city" aria-label="Ville en Guyane">
          <option value="toutes">Toutes les villes (973)</option>
          ${cities.map((c) => `<option value="${escapeHtml(c)}"${f.city === c ? " selected" : ""}>${escapeHtml(c)}</option>`).join("")}
        </select>
        <select id="occ-cat" aria-label="Catégorie">
          <option value="toutes">Toutes catégories</option>
          ${(occ.categories || []).map((c) => `<option value="${escapeHtml(c.id)}"${f.category === c.id ? " selected" : ""}>${escapeHtml(c.name)}</option>`).join("")}
        </select>
        <select id="occ-cond" aria-label="État">
          <option value="tous">Tous états</option>
          ${conditions.map((c) => `<option value="${escapeHtml(c)}"${f.condition === c ? " selected" : ""}>${escapeHtml(c)}</option>`).join("")}
        </select>
        <select id="occ-sort" aria-label="Trier par">
          <option value="recent"${f.sort === "recent" ? " selected" : ""}>Plus récentes</option>
          <option value="prix-asc"${f.sort === "prix-asc" ? " selected" : ""}>Prix croissant</option>
          <option value="prix-desc"${f.sort === "prix-desc" ? " selected" : ""}>Prix décroissant</option>
        </select>
      </div>
      <div class="occ-filter-meta">
        <span><strong>${list.length}</strong> annonce${list.length > 1 ? "s" : ""} affichée${list.length > 1 ? "s" : ""}</span>
        <label class="occ-check-inline">
          <input type="checkbox" id="occ-hide-sold"${f.hideSold ? " checked" : ""} />
          <span>Masquer les pièces vendues</span>
        </label>
        ${
          f.city !== "toutes" || f.category !== "toutes" || f.condition !== "tous" || f.query
            ? `<button type="button" class="occ-reset-btn" id="occ-reset">Réinitialiser</button>`
            : ""
        }
      </div>
    </section>

    ${
      list.length
        ? `<div class="occ-grid">${list.map(occasionCard).join("")}</div>`
        : `<div class="empty"><h3>Aucune pièce d’occasion ne correspond à ce filtre</h3><p>Essayez d’élargir la ville ou la catégorie, ou consultez le catalogue de pièces neuves.</p></div>`
    }

    <section class="occ-sell-banner">
      <div>
        <span class="occ-eyebrow">DÉPÔT-VENTE &amp; RACHAT 973</span>
        <h2>Vous avez une pièce 50cc à vendre en Guyane ?</h2>
        <p>Fourche, amortisseur, étrier CNC, jante ou pièce moteur propre sur Aerox, Nitro, Booster, Stunt, Jog ou F12 : proposez vos photos et cotes pour mise en ligne dans l’espace Occasion Guyane.</p>
      </div>
      <div class="occ-sell-steps">
        <div><strong>1. Contrôle</strong><span>Photos nettes + état réel + ville 973</span></div>
        <div><strong>2. Mise en ligne</strong><span>Visible immédiatement par les pilotes 973</span></div>
        <div><strong>3. Remise locale</strong><span>Échange en main propre sans frais d’import</span></div>
      </div>
    </section>
  `;

  app.querySelector("#occ-toggle-form")?.addEventListener("click", () => {
    state.occFormOpen = !state.occFormOpen;
    renderOccasionGuyane();
  });
  app.querySelector("#occ-search")?.addEventListener("input", (e) => {
    state.occFilter.query = e.target.value;
    renderOccasionGuyane();
    const el = app.querySelector("#occ-search");
    if (el) {
      el.focus();
      el.setSelectionRange(el.value.length, el.value.length);
    }
  });
  app.querySelector("#occ-city")?.addEventListener("change", (e) => {
    state.occFilter.city = e.target.value;
    renderOccasionGuyane();
  });
  app.querySelector("#occ-cat")?.addEventListener("change", (e) => {
    state.occFilter.category = e.target.value;
    renderOccasionGuyane();
  });
  app.querySelector("#occ-cond")?.addEventListener("change", (e) => {
    state.occFilter.condition = e.target.value;
    renderOccasionGuyane();
  });
  app.querySelector("#occ-sort")?.addEventListener("change", (e) => {
    state.occFilter.sort = e.target.value;
    renderOccasionGuyane();
  });
  app.querySelector("#occ-hide-sold")?.addEventListener("change", (e) => {
    state.occFilter.hideSold = e.target.checked;
    renderOccasionGuyane();
  });
  app.querySelector("#occ-reset")?.addEventListener("click", () => {
    state.occFilter = { city: "toutes", category: "toutes", condition: "tous", hideSold: false, sort: "recent", query: "" };
    renderOccasionGuyane();
  });

  const addForm = app.querySelector("#occ-add-form");
  if (addForm) {
    addForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const msg = app.querySelector("#occ-form-msg");
      const fd = new FormData(addForm);
      const files = Array.from(app.querySelector("#occ-photos-input")?.files || []).slice(0, 8);
      if (msg) msg.textContent = "Enregistrement en cours…";
      try {
        const uploads = await Promise.all(
          files.map(
            (file) =>
              new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onload = () => resolve({ name: file.name, dataUrl: reader.result });
                reader.onerror = reject;
                reader.readAsDataURL(file);
              })
          )
        );
        const body = {
          title: fd.get("title"),
          priceEur: Number(fd.get("priceEur")),
          city: fd.get("city"),
          category: fd.get("category"),
          condition: fd.get("condition"),
          scooter: fd.get("scooter"),
          usage: fd.get("usage"),
          description: fd.get("description"),
          defects: fd.get("defects"),
          checks: fd.get("checks"),
          uploads,
        };
        const resp = await fetch("/api/occasion/add", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
        const res = await resp.json();
        if (!resp.ok || !res.ok) throw new Error(res.error || "Erreur d’enregistrement");
        state.occasion = res.data;
        state.occFormOpen = false;
        fillChrome();
        syncChrome();
        renderOccasionGuyane();
      } catch (err) {
        if (msg) msg.textContent = err.message || "Impossible d’enregistrer (vérifiez serve.py en local).";
      }
    });
  }
}

function renderOccasionDetail(slug) {
  const decoded = decodeURIComponent(slug);
  const item = (state.occasion?.items || []).find((i) => i.slug === decoded || i.id === decoded);
  if (!item) {
    app.innerHTML = `<div class="empty"><h3>Annonce introuvable</h3><p><a href="#/occasion-guyane">Retour à l’espace Occasion Guyane (973)</a></p></div>`;
    return;
  }
  const st = occStatusInfo(item.status);
  const imgs = item.images || [];
  const others = (state.occasion?.items || []).filter((i) => i.id !== item.id && i.status !== "vendu").slice(0, 3);
  document.title = `${item.title} — Occasion Guyane 973 · SavagePartsShop`;

  app.innerHTML = `
    <nav class="crumbs" aria-label="Fil d’Ariane">
      <a href="#/">Accueil</a><span>/</span>
      <a href="#/occasion-guyane">Occasion Guyane (973)</a><span>/</span>
      <strong>${escapeHtml(item.title)}</strong>
    </nav>

    <div class="product-top occ-detail-top">
      <div class="gallery">
        <div class="stage">
          ${
            imgs.length
              ? `<img id="occ-stage-img" src="${escapeHtml(imgs[0].src)}" alt="${escapeHtml(imgs[0].alt || item.title)}" />`
              : `<div class="occ-no-photo large">Aucune photo pour cette annonce</div>`
          }
        </div>
        ${
          imgs.length > 1
            ? `<div class="thumbs">${imgs
                .map(
                  (im, i) => `
              <button type="button" class="thumb${i === 0 ? " active" : ""}" data-occ-thumb="${i}">
                <img src="${escapeHtml(im.src)}" alt="${escapeHtml(im.alt || item.title)}" loading="lazy" />
              </button>`
                )
                .join("")}</div>`
            : ""
        }
      </div>

      <div class="summary-panel">
        <div class="occ-detail-badges">
          <span class="occ-status-pill ${st.cls}"><i aria-hidden="true"></i>${escapeHtml(st.label)}</span>
          <span class="occ-cond-pill">${escapeHtml(item.condition)}</span>
          <span class="occ-city-pill">${occPinIcon()} ${escapeHtml(item.city)} · Guyane 973</span>
        </div>

        <h1>${escapeHtml(item.title)}</h1>
        <p class="tagline">${escapeHtml(item.scooter)}${item.usage ? ` · ${escapeHtml(item.usage)}` : ""}</p>

        <div class="price-box">
          <div class="price-box-head">
            <strong>${escapeHtml(formatEur(item.priceEur))}</strong>
            <span class="price-ttc-badge">OCCASION 973</span>
          </div>
          <p class="note">Pièce déjà sur place à <strong>${escapeHtml(item.city)}</strong> (Guyane française). Remise en main propre possible sans frais d’import ni attente douane.</p>
        </div>

        <div class="occ-detail-box">
          <h2>Contrôle &amp; transparence</h2>
          <ul class="occ-check-list">
            ${(item.checks || []).map((c) => `<li>${escapeHtml(c)}</li>`).join("")}
          </ul>
          <p class="occ-defects"><strong>Remarques / défauts :</strong> ${escapeHtml(item.defects || "Aucun défaut constaté.")}</p>
        </div>

        <div class="occ-detail-box">
          <h2>Description</h2>
          <p>${escapeHtml(item.description)}</p>
        </div>

        ${
          (item.specs || []).length
            ? `
          <div class="occ-detail-box">
            <h2>Détails</h2>
            <dl class="occ-spec-dl">
              ${item.specs.map((s) => `<div><dt>${escapeHtml(s.label)}</dt><dd>${escapeHtml(s.value)}</dd></div>`).join("")}
              ${item.postedAt ? `<div><dt>Mise en ligne</dt><dd>${escapeHtml(occDateFr(item.postedAt))}</dd></div>` : ""}
            </dl>
          </div>`
            : ""
        }

        <div class="occ-admin-controls" data-admin-only>
          <span class="occ-admin-label">Gestion locale de l’annonce :</span>
          <div class="occ-admin-row">
            <button type="button" class="occ-st-btn${item.status === "disponible" ? " active" : ""}" data-occ-set-status="disponible">Disponible</button>
            <button type="button" class="occ-st-btn${item.status === "reserve" ? " active" : ""}" data-occ-set-status="reserve">Réservé</button>
            <button type="button" class="occ-st-btn${item.status === "vendu" ? " active" : ""}" data-occ-set-status="vendu">Vendu</button>
            <button type="button" class="delete-one" data-occ-delete="${escapeHtml(item.id)}">Supprimer l’annonce</button>
          </div>
        </div>
      </div>
    </div>

    ${
      others.length
        ? `
      <div class="section-title">
        <h2>Autres pièces d’occasion en Guyane</h2>
        <a href="#/occasion-guyane">Tout voir ${ICONS.arrowRight}</a>
      </div>
      <div class="occ-home-grid">
        ${others.map(occasionCard).join("")}
      </div>`
        : ""
    }
  `;

  const stageImg = app.querySelector("#occ-stage-img");
  let activeIdx = 0;
  if (stageImg && imgs.length) {
    stageImg.addEventListener("click", () => openLightboxGallery(imgs, activeIdx));
  }
  app.querySelectorAll("[data-occ-thumb]").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeIdx = Number(btn.dataset.occThumb);
      if (stageImg && imgs[activeIdx]) {
        stageImg.src = imgs[activeIdx].src;
        stageImg.alt = imgs[activeIdx].alt || item.title;
      }
      app.querySelectorAll("[data-occ-thumb]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
    });
  });

  app.querySelectorAll("[data-occ-set-status]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const nextStatus = btn.dataset.occSetStatus;
      const resp = await fetch("/api/occasion/status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: item.id, status: nextStatus }),
      });
      const res = await resp.json();
      if (resp.ok && res.ok) {
        state.occasion = res.data;
        fillChrome();
        syncChrome();
        renderOccasionDetail(item.slug);
      }
    });
  });

  app.querySelector("[data-occ-delete]")?.addEventListener("click", async () => {
    if (!window.confirm(`Supprimer l’annonce « ${item.title} » ?`)) return;
    const resp = await fetch("/api/occasion/delete", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: item.id }),
    });
    const res = await resp.json();
    if (resp.ok && res.ok) {
      state.occasion = res.data;
      fillChrome();
      location.hash = "#/occasion-guyane";
    }
  });
}

function resetListState() {
  state.category = "tous";
  state.brand = "toutes";
  state.vehicle = "tous";
  state.niche = "tous";
  state.page = 1;
}

function route() {
  cleanupHomeCarousel();
  const hash = location.hash.replace(/^#/, "") || "/";
  const parts = hash.split("/").filter(Boolean);
  window.scrollTo(0, 0);
  if (!parts.length) {
    resetListState();
    renderHome();
    syncChrome();
    return;
  }
  if (parts[0] === "produits") {
    resetListState();
    renderList("Tous les produits", "Filtrez par catégorie, marque, véhicule ou recherche.");
    syncChrome();
    return;
  }
  if (parts[0] === "tri") {
    state.category = "tous";
    state.brand = "toutes";
    state.vehicle = "tous";
    state.page = 1;
    renderTri(parts[1] || "retenue");
    syncChrome();
    return;
  }
  if (parts[0] === "vehicules") {
    resetListState();
    renderVehicles();
    syncChrome();
    return;
  }
  if (parts[0] === "vehicule" && parts[1]) {
    state.category = "tous";
    state.brand = "toutes";
    state.niche = "tous";
    renderVehicle(parts[1]);
    syncChrome();
    return;
  }
  if (parts[0] === "categorie" && parts[1]) {
    state.category = parts[1];
    state.brand = "toutes";
    state.vehicle = "tous";
    state.niche = "tous";
    state.page = 1;
    const cat = state.data.categories.find((c) => c.id === parts[1]);
    renderList(cat?.name || "Catégorie", cat?.blurb || "");
    syncChrome();
    return;
  }
  if (parts[0] === "marque" && parts[1]) {
    state.brand = decodeURIComponent(parts[1]);
    state.category = "tous";
    state.vehicle = "tous";
    state.niche = "tous";
    state.page = 1;
    const brand = state.data.brands.find((b) => b.id === state.brand);
    renderList(brand?.name || state.brand, brand?.blurb || "");
    syncChrome();
    return;
  }
  if (parts[0] === "occasion-guyane") {
    if (parts[1]) {
      renderOccasionDetail(parts[1]);
    } else {
      renderOccasionGuyane();
    }
    syncChrome();
    return;
  }
  if (parts[0] === "produit" && parts[1]) {
    renderProduct(parts[1]);
    syncChrome();
    return;
  }
  renderHome();
  syncChrome();
}

async function boot() {
  const [res, occRes] = await Promise.all([
    fetch("data/products.json?v=66"),
    fetch("data/occasion_guyane.json?v=66").catch(() => null),
  ]);
  state.data = await res.json();
  if (occRes && occRes.ok) {
    state.occasion = await occRes.json();
  } else {
    state.occasion = { region: "Guyane française", department: "973", cities: [], categories: [], items: [] };
  }
  fillChrome();
  selectToggle?.addEventListener("click", () => {
    state.selectMode = !state.selectMode;
    if (state.selectMode) state.photoMode = false;
    if (!state.selectMode) state.selected.clear();
    syncSelectBar();
    route();
  });
  photoToggle?.addEventListener("click", () => {
    state.photoMode = !state.photoMode;
    if (state.photoMode) {
      state.selectMode = false;
      state.selected.clear();
    }
    syncSelectBar();
    route();
  });
  selectBar?.addEventListener("click", async (e) => {
    const btn = e.target.closest("button");
    if (!btn) return;
    if (btn.hasAttribute("data-select-page")) {
      state.pageIds.forEach((id) => state.selected.add(id));
      markSelectedCards();
      return;
    }
    if (btn.hasAttribute("data-select-visible")) {
      state.visibleIds.forEach((id) => state.selected.add(id));
      markSelectedCards();
      return;
    }
    if (btn.hasAttribute("data-clear-selection")) {
      state.selected.clear();
      markSelectedCards();
      return;
    }
    if (btn.hasAttribute("data-delete-selected")) {
      await deleteSelected();
    }
  });
  app.addEventListener("change", (e) => {
    const box = e.target.closest("[data-select]");
    if (!box) return;
    toggleSelect(box.dataset.select, box.checked);
  });
  app.addEventListener("click", async (e) => {
    const zoomBtn = e.target.closest("[data-quick-zoom]");
    if (zoomBtn) {
      e.preventDefault();
      e.stopPropagation();
      const prod = productBySlug(zoomBtn.dataset.quickZoom);
      if (prod) {
        const imgs = galleryImages(prod).map((im) => ({ src: im.src, alt: prod.name }));
        if (imgs.length) openLightbox(imgs, 0);
      }
      return;
    }
    const photoBtn = e.target.closest("[data-photo-action]");
    if (photoBtn) {
      e.preventDefault();
      e.stopPropagation();
      const tools = photoBtn.closest(".photo-tools");
      if (!tools || photoBtn.disabled) return;
      await editProductImage(tools.dataset.productId, tools.dataset.src, photoBtn.dataset.photoAction, tools.dataset.photoList || "gallery");
      return;
    }
    const one = e.target.closest("[data-delete-one]");
    if (!one) return;
    const ok = await deleteProducts([one.dataset.deleteOne]);
    if (ok) location.hash = "#/produits";
  });
  searchInput.addEventListener("input", () => {
    state.query = searchInput.value;
    if (!location.hash.includes("/produit/")) {
      if (!location.hash || location.hash === "#/" || location.hash === "#") location.hash = "#/produits";
      else route();
    } else if (state.query.trim()) {
      location.hash = "#/produits";
    }
  });
  document.getElementById("search-form").addEventListener("submit", (e) => {
    e.preventDefault();
    state.query = searchInput.value;
    location.hash = "#/produits";
    route();
  });
  vehicleSelect.addEventListener("change", () => {
    const id = vehicleSelect.value;
    if (id === "tous") {
      state.vehicle = "tous";
      location.hash = "#/produits";
      return;
    }
    location.hash = `#/vehicule/${id}`;
  });
  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox || e.target.closest(".lightbox-close")) closeLightbox();
  });
  lightboxPrev?.addEventListener("click", () => stepLightbox(-1));
  lightboxNext?.addEventListener("click", () => stepLightbox(1));
  document.addEventListener("keydown", (e) => {
    if (lightbox.hidden) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") stepLightbox(-1);
    if (e.key === "ArrowRight") stepLightbox(1);
  });
  window.addEventListener("hashchange", route);
  route();
}

boot();
