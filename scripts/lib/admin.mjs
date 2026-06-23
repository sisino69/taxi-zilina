import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { dist, writePage } from "./utils.mjs";

function writeRaw(relativePath, content) {
  const filePath = join(dist, relativePath);
  mkdirSync(dirname(filePath), { recursive: true });
  writeFileSync(filePath, content, "utf8");
}

export function generateAdminPage() {
  writePage(
    "admin/index.html",
    `<!DOCTYPE html>
<html lang="sk">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex,nofollow">
  <title>Admin | Taxi Žilina</title>
  <link rel="stylesheet" href="/assets/styles.css">
  <link rel="stylesheet" href="/admin/admin.css">
</head>
<body class="admin-body">
  <main class="admin-shell">
    <section id="login-view" class="admin-card">
      <h1>Admin panel</h1>
      <p class="muted">Správa lokalít, fotiek a tipov na výlet.</p>
      <label>Heslo<input id="admin-password" type="password" autocomplete="current-password"></label>
      <button id="login-btn" class="btn btn-primary">Prihlásiť</button>
      <p id="login-error" class="admin-error" hidden></p>
    </section>
    <section id="app-view" hidden>
      <header class="admin-top">
        <div><h1>Admin panel</h1><p class="muted">Úpravy sa uložia a spustia nový deploy.</p></div>
        <button id="logout-btn" class="btn btn-secondary">Odhlásiť</button>
      </header>
      <div class="admin-tabs">
        <button class="admin-tab is-active" data-tab="locations">Lokality</button>
        <button class="admin-tab" data-tab="tips">Tipy na výlet</button>
        <button class="admin-tab" data-tab="config">Nastavenia</button>
      </div>
      <div id="tab-locations" class="admin-panel">
        <div class="admin-toolbar">
          <button id="add-location" class="btn btn-secondary">+ Pridať lokalitu</button>
          <button id="save-locations" class="btn btn-primary">Uložiť lokality</button>
        </div>
        <div id="locations-list" class="admin-list"></div>
      </div>
      <div id="tab-tips" class="admin-panel" hidden>
        <div class="admin-toolbar">
          <button id="add-tip" class="btn btn-secondary">+ Pridať tip</button>
          <button id="save-tips" class="btn btn-primary">Uložiť tipy</button>
        </div>
        <div id="tips-list" class="admin-list"></div>
      </div>
      <div id="tab-config" class="admin-panel" hidden>
        <div class="admin-grid" id="config-form"></div>
        <button id="save-config" class="btn btn-primary">Uložiť nastavenia</button>
      </div>
      <p id="admin-status" class="admin-status" role="status"></p>
    </section>
  </main>
  <script src="/admin/admin.js" type="module"></script>
</body>
</html>`
  );

  writeRaw("admin/admin.css", ADMIN_CSS);
  writeRaw("admin/admin.js", ADMIN_JS);
}

const ADMIN_CSS = `body.admin-body{background:#0b1220}.admin-shell{width:min(960px,calc(100% - 2rem));margin:2rem auto}.admin-card,.admin-panel{background:#17233a;border:1px solid rgba(255,255,255,.08);border-radius:14px;padding:1.25rem}.admin-card{display:grid;gap:.75rem}label{display:grid;gap:.35rem;color:#9aa8bd}input,textarea,select{width:100%;padding:.75rem;border-radius:10px;border:1px solid rgba(255,255,255,.12);background:#0b1220;color:#eef2f7}textarea{min-height:90px}.admin-top{display:flex;justify-content:space-between;gap:1rem;align-items:center;margin-bottom:1rem}.admin-tabs{display:flex;gap:.5rem;margin-bottom:1rem;flex-wrap:wrap}.admin-tab{padding:.55rem .9rem;border-radius:999px;border:1px solid rgba(255,255,255,.12);background:transparent;color:#eef2f7;cursor:pointer}.admin-tab.is-active{background:rgba(245,185,66,.16);border-color:rgba(245,185,66,.35)}.admin-toolbar{display:flex;gap:.75rem;flex-wrap:wrap;margin-bottom:1rem}.admin-list{display:grid;gap:1rem}.admin-item{border:1px solid rgba(255,255,255,.08);border-radius:12px;padding:1rem;display:grid;gap:.65rem}.admin-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:1rem;margin-bottom:1rem}.admin-error,.admin-status{color:#ffd978}.admin-preview{width:100%;max-width:220px;border-radius:10px;aspect-ratio:16/10;object-fit:cover}@media(max-width:800px){.admin-grid{grid-template-columns:1fr}}`;

const ADMIN_JS = `const API="/api/admin/data";let token=sessionStorage.getItem("adminToken")||"";let data={locations:[],tripTips:[],config:{}};const loginView=document.getElementById("login-view"),appView=document.getElementById("app-view"),statusEl=document.getElementById("admin-status");function authHeaders(){return{Authorization:"Bearer "+token,"Content-Type":"application/json"}}async function api(method,body){const res=await fetch(API,{method,headers:authHeaders(),body:body?JSON.stringify(body):undefined});const json=await res.json().catch(()=>({}));if(!res.ok)throw new Error(json.error||"Chyba API");return json}function showStatus(msg){statusEl.textContent=msg}async function loadData(){data=await (await fetch(API)).json();renderAll()}function renderAll(){renderLocations();renderTips();renderConfig()}function field(label,id,value,type="text"){return \`<label>\${label}<input data-field="\${id}" type="\${type}" value="\${value??""}"></label>\`}function renderLocations(){const root=document.getElementById("locations-list");root.innerHTML=data.locations.map((loc,i)=>\`<article class="admin-item" data-index="\${i}">\${field("Nazov","name",loc.name)}\${field("Slug","slug",loc.slug)}\${field("Okres","district",loc.district)}\${field("Region","region",loc.region)}\${field("Vzdialenost km","distanceKm",loc.distanceKm,"number")}\${field("Cas min","durationMin",loc.durationMin,"number")}\${field("URL fotky","image",loc.image||"")}\${loc.image?\`<img class="admin-preview" src="\${loc.image}" alt="">\`:""}<button class="btn btn-secondary" data-remove="\${i}">Odstranit</button></article>\`).join("");root.querySelectorAll("[data-remove]").forEach(btn=>btn.onclick=()=>{data.locations.splice(Number(btn.dataset.remove),1);renderLocations()});root.querySelectorAll(".admin-item").forEach(item=>{item.querySelectorAll("[data-field]").forEach(input=>{input.oninput=()=>{const loc=data.locations[item.dataset.index],key=input.dataset.field;loc[key]=key.endsWith("Km")||key.endsWith("Min")?Number(input.value):input.value}})})}function renderTips(){const root=document.getElementById("tips-list");root.innerHTML=data.tripTips.map((tip,i)=>\`<article class="admin-item" data-index="\${i}">\${field("Titulok","title",tip.title)}\${field("Slug","slug",tip.slug)}\${field("Lokalita slug","locationSlug",tip.locationSlug)}\${field("Obrazok URL","image",tip.image||"")}\${field("Trvanie","duration",tip.duration)}\${field("Sezona","season",tip.season)}<label>Popis<textarea data-field="summary">\${tip.summary||""}</textarea></label><label>Highlights<textarea data-field="highlights">\${(tip.highlights||[]).join("\\n")}</textarea></label><label>Taxi tip<textarea data-field="taxiNote">\${tip.taxiNote||""}</textarea></label><button class="btn btn-secondary" data-remove="\${i}">Odstranit</button></article>\`).join("");root.querySelectorAll("[data-remove]").forEach(btn=>btn.onclick=()=>{data.tripTips.splice(Number(btn.dataset.remove),1);renderTips()});root.querySelectorAll(".admin-item").forEach(item=>{item.querySelectorAll("[data-field]").forEach(input=>{input.oninput=()=>{const tip=data.tripTips[item.dataset.index],key=input.dataset.field;if(key==="highlights")tip.highlights=input.value.split("\\n").map(s=>s.trim()).filter(Boolean);else tip[key]=input.value}})})}function renderConfig(){const c=data.config;document.getElementById("config-form").innerHTML=[field("Nazov","siteName",c.siteName),field("Web URL","siteUrl",c.siteUrl),field("Telefon","phoneDisplay",c.phoneDisplay),field("Email","email",c.email),field("Ulica","street",c.address?.street),field("Mesto","city",c.address?.city),field("PSC","postalCode",c.address?.postalCode),field("ICO","ico",c.business?.ico),field("Google Maps URL","googleMapsUrl",c.googleMapsUrl),field("Facebook URL","facebook",(c.sameAs||[])[0]||"")].join("")}document.getElementById("login-btn").onclick=async()=>{token=document.getElementById("admin-password").value;try{await api("PUT",{type:"ping"});sessionStorage.setItem("adminToken",token);loginView.hidden=true;appView.hidden=false;await loadData()}catch(e){const err=document.getElementById("login-error");err.hidden=false;err.textContent="Nespravne heslo alebo API nedostupne."}};document.getElementById("logout-btn").onclick=()=>{sessionStorage.removeItem("adminToken");location.reload()};document.querySelectorAll(".admin-tab").forEach(tab=>{tab.onclick=()=>{document.querySelectorAll(".admin-tab").forEach(t=>t.classList.remove("is-active"));tab.classList.add("is-active");["locations","tips","config"].forEach(name=>{document.getElementById("tab-"+name).hidden=tab.dataset.tab!==name})}});document.getElementById("add-location").onclick=()=>{data.locations.push({slug:"nova-lokalita",name:"Nova lokalita",district:"Zilina",region:"okres",distanceKm:10,durationMin:15,image:""});renderLocations()};document.getElementById("add-tip").onclick=()=>{data.tripTips.push({slug:"novy-tip",title:"Novy tip",locationSlug:"terchova",image:"",summary:"",highlights:[],duration:"cely den",season:"celorocne",taxiNote:""});renderTips()};document.getElementById("save-locations").onclick=async()=>{try{const r=await api("PUT",{type:"locations",data:data.locations});showStatus(r.message||"Lokality ulozene.")}catch(e){showStatus(e.message)}};document.getElementById("save-tips").onclick=async()=>{try{const r=await api("PUT",{type:"tripTips",data:data.tripTips});showStatus(r.message||"Tipy ulozene.")}catch(e){showStatus(e.message)}};document.getElementById("save-config").onclick=async()=>{const form=document.getElementById("config-form"),get=name=>form.querySelector('[data-field="'+name+'"]')?.value||"";data.config.phoneDisplay=get("phoneDisplay");data.config.phone=get("phoneDisplay").replace(/\\s/g,"");data.config.email=get("email");data.config.siteName=get("siteName");data.config.siteUrl=get("siteUrl");data.config.address.street=get("street");data.config.address.city=get("city");data.config.address.postalCode=get("postalCode");data.config.business=data.config.business||{};data.config.business.ico=get("ico");data.config.googleMapsUrl=get("googleMapsUrl");const fb=get("facebook");data.config.sameAs=fb?[fb]:[];try{const r=await api("PUT",{type:"config",data:data.config});showStatus(r.message||"Nastavenia ulozene.")}catch(e){showStatus(e.message)}};if(token){loginView.hidden=true;appView.hidden=false;loadData().catch(()=>{sessionStorage.removeItem("adminToken");location.reload()})};`;
