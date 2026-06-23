const API = "/api/admin/data";
let token = sessionStorage.getItem("adminToken") || "";
let data = { locations: [], tripTips: [], config: {} };

const loginView = document.getElementById("login-view");
const appView = document.getElementById("app-view");
const statusEl = document.getElementById("admin-status");

function authHeaders() {
  return { Authorization: "Bearer " + token, "Content-Type": "application/json" };
}

async function api(method, body) {
  const res = await fetch(API, {
    method,
    headers: authHeaders(),
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error || "Chyba API");
  return json;
}

function showStatus(msg, isError = false) {
  statusEl.textContent = msg;
  statusEl.classList.toggle("is-error", isError);
}

function esc(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;");
}

async function loadData() {
  data = await (await fetch(API)).json();
  renderAll();
}

function renderAll() {
  renderLocations();
  renderTips();
  renderConfig();
}

function field(label, id, value, type = "text") {
  return `<label>${label}<input data-field="${id}" type="${type}" value="${esc(value)}"></label>`;
}

function regionSelect(value) {
  return `<label>Región<select data-field="region">
    <option value="okres" ${value === "okres" ? "selected" : ""}>okres (obce)</option>
    <option value="okolie" ${value === "okolie" ? "selected" : ""}>okolie (mestá)</option>
  </select></label>`;
}

function bindItemFields(root, collection) {
  root.querySelectorAll(".admin-item").forEach((item) => {
    item.querySelectorAll("[data-field]").forEach((input) => {
      input.oninput = () => {
        const row = collection[item.dataset.index];
        const key = input.dataset.field;
        if (key === "distanceKm" || key === "durationMin") row[key] = Number(input.value) || 0;
        else row[key] = input.value;
      };
    });
  });
}

function renderLocations() {
  const root = document.getElementById("locations-list");
  const count = document.getElementById("locations-count");
  if (count) count.textContent = `${data.locations.length} lokalít`;

  root.innerHTML = data.locations
    .map(
      (loc, i) => `<article class="admin-item" data-index="${i}">
        ${field("Názov", "name", loc.name)}
        ${field("Slug (URL)", "slug", loc.slug)}
        ${field("Okres", "district", loc.district)}
        ${regionSelect(loc.region)}
        ${field("Vzdialenosť (km)", "distanceKm", loc.distanceKm, "number")}
        ${field("Čas jazdy (min)", "durationMin", loc.durationMin, "number")}
        <p class="muted admin-hint">Stránky: /taxi-zilina-do-${esc(loc.slug)}/ a /taxi-${esc(loc.slug)}-zilina/</p>
        <button type="button" class="btn btn-secondary" data-remove="${i}">Odstrániť</button>
      </article>`
    )
    .join("");

  root.querySelectorAll("[data-remove]").forEach((btn) => {
    btn.onclick = () => {
      data.locations.splice(Number(btn.dataset.remove), 1);
      renderLocations();
    };
  });
  bindItemFields(root, data.locations);
}

function renderTips() {
  const root = document.getElementById("tips-list");
  root.innerHTML = data.tripTips
    .map(
      (tip, i) => `<article class="admin-item" data-index="${i}">
        ${field("Titulok", "title", tip.title)}
        ${field("Slug", "slug", tip.slug)}
        ${field("Lokalita (slug)", "locationSlug", tip.locationSlug)}
        ${field("Trvanie", "duration", tip.duration)}
        ${field("Sezóna", "season", tip.season)}
        <label>Popis<textarea data-field="summary">${esc(tip.summary || "")}</textarea></label>
        <label>Highlights (1 riadok = 1 bod)<textarea data-field="highlights">${(tip.highlights || []).join("\n")}</textarea></label>
        <label>Taxi tip<textarea data-field="taxiNote">${esc(tip.taxiNote || "")}</textarea></label>
        <button type="button" class="btn btn-secondary" data-remove="${i}">Odstrániť</button>
      </article>`
    )
    .join("");

  root.querySelectorAll("[data-remove]").forEach((btn) => {
    btn.onclick = () => {
      data.tripTips.splice(Number(btn.dataset.remove), 1);
      renderTips();
    };
  });

  root.querySelectorAll(".admin-item").forEach((item) => {
    item.querySelectorAll("[data-field]").forEach((input) => {
      input.oninput = () => {
        const tip = data.tripTips[item.dataset.index];
        const key = input.dataset.field;
        if (key === "highlights") tip.highlights = input.value.split("\n").map((s) => s.trim()).filter(Boolean);
        else tip[key] = input.value;
      };
    });
  });
}

function renderConfig() {
  const c = data.config;
  document.getElementById("config-form").innerHTML = [
    field("Názov webu", "siteName", c.siteName),
    field("Web URL", "siteUrl", c.siteUrl),
    field("Telefón", "phoneDisplay", c.phoneDisplay),
    field("E-mail", "email", c.email),
    field("Ulica", "street", c.address?.street),
    field("Mesto", "city", c.address?.city),
    field("PSČ", "postalCode", c.address?.postalCode),
    field("IČO", "ico", c.business?.ico),
    field("Google Maps URL", "googleMapsUrl", c.googleMapsUrl),
    field("Facebook URL", "facebook", (c.sameAs || [])[0] || ""),
  ].join("");
}

document.getElementById("login-btn").onclick = async () => {
  token = document.getElementById("admin-password").value;
  try {
    await api("PUT", { type: "ping" });
    sessionStorage.setItem("adminToken", token);
    loginView.hidden = true;
    appView.hidden = false;
    await loadData();
  } catch {
    const err = document.getElementById("login-error");
    err.hidden = false;
    err.textContent = "Nesprávne heslo alebo API nie je dostupné.";
  }
};

document.getElementById("logout-btn").onclick = () => {
  sessionStorage.removeItem("adminToken");
  location.reload();
};

document.querySelectorAll(".admin-tab").forEach((tab) => {
  tab.onclick = () => {
    document.querySelectorAll(".admin-tab").forEach((t) => t.classList.remove("is-active"));
    tab.classList.add("is-active");
    ["locations", "tips", "config"].forEach((name) => {
      document.getElementById("tab-" + name).hidden = tab.dataset.tab !== name;
    });
  };
});

document.getElementById("add-location").onclick = () => {
  data.locations.push({
    slug: "nova-lokalita",
    name: "Nová lokalita",
    district: "Žilina",
    region: "okres",
    distanceKm: 10,
    durationMin: 15,
  });
  renderLocations();
};

document.getElementById("add-tip").onclick = () => {
  data.tripTips.push({
    slug: "novy-tip",
    title: "Nový tip",
    locationSlug: "terchova",
    summary: "",
    highlights: [],
    duration: "celý deň",
    season: "celoročne",
    taxiNote: "",
  });
  renderTips();
};

document.getElementById("save-locations").onclick = async () => {
  try {
    const r = await api("PUT", { type: "locations", data: data.locations });
    showStatus(r.message || "Lokality uložené.");
  } catch (e) {
    showStatus(e.message, true);
  }
};

document.getElementById("save-tips").onclick = async () => {
  try {
    const r = await api("PUT", { type: "tripTips", data: data.tripTips });
    showStatus(r.message || "Tipy uložené.");
  } catch (e) {
    showStatus(e.message, true);
  }
};

document.getElementById("save-config").onclick = async () => {
  const form = document.getElementById("config-form");
  const get = (name) => form.querySelector('[data-field="' + name + '"]')?.value || "";
  data.config.phoneDisplay = get("phoneDisplay");
  data.config.phone = get("phoneDisplay").replace(/\s/g, "");
  data.config.email = get("email");
  data.config.siteName = get("siteName");
  data.config.siteUrl = get("siteUrl");
  data.config.address = data.config.address || {};
  data.config.address.street = get("street");
  data.config.address.city = get("city");
  data.config.address.postalCode = get("postalCode");
  data.config.business = data.config.business || {};
  data.config.business.ico = get("ico");
  data.config.googleMapsUrl = get("googleMapsUrl");
  const fb = get("facebook");
  data.config.sameAs = fb ? [fb] : [];
  try {
    const r = await api("PUT", { type: "config", data: data.config });
    showStatus(r.message || "Nastavenia uložené.");
  } catch (e) {
    showStatus(e.message, true);
  }
};

if (token) {
  loginView.hidden = true;
  appView.hidden = false;
  loadData().catch(() => {
    sessionStorage.removeItem("adminToken");
    location.reload();
  });
}
