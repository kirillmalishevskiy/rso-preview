// Audit-grade catalogs #/offers and #/requests (real numeric price sorting, orgId filter, <a href> cards, 38px controls, pagination)
const CAT_OFFER_META = {
  goods: { lbl:"Товары", badge: "b-navy", color: "#16337f", grad: "linear-gradient(135deg,#0d2158,#2b59c3)", svg: "<rect x='3' y='4' width='18' height='14' rx='2'/><path d='M8 21h8M12 18v3'/>" },
  service_product: { lbl: "Услуги и аренда", badge: "b-navy", color: "#16337f", grad: "linear-gradient(135deg,#0d2158,#2b59c3)", svg: "<rect x='3' y='4' width='18' height='14' rx='2'/><path d='M8 21h8M12 18v3'/>" },
  sponsor_inventory: { lbl: "Реклама и спонсорство", badge: "b-err", color: "#d52b1e", grad: "linear-gradient(135deg,#991b1b,#ef4444)", svg: "<path d='M3 11v2a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1Z'/><path d='M15 9a5 5 0 0 1 0 6M18 6a9 9 0 0 1 0 12'/>" },
  expert_offer: { lbl: "Специалисты", badge: "b-info", color: "#1d4ed8", grad: "linear-gradient(135deg,#1e3a8a,#3b82f6)", svg: "<path d='M12 14a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v5a3 3 0 0 0 3 3Z'/><path d='M19 11a7 7 0 0 1-14 0M12 18v3'/>" },
  expert_speaking: { lbl: "Экспертное выступление", badge: "b-info", color: "#4f46e5", grad: "linear-gradient(135deg,#312e81,#6366f1)", svg: "<path d='M12 14a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v5a3 3 0 0 0 3 3Z'/><path d='M19 11a7 7 0 0 1-14 0M12 18v3'/>" },
  project_initiative: { lbl: "Партнёрство и благотворительность", badge: "b-ok", color: "#047857", grad: "linear-gradient(135deg,#065f46,#10b981)", svg: "<path d='M12 21s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.5-7 10-7 10Z'/>" },
  funding: { lbl:"Финансирование", badge: "b-warn", color: "#b45309", grad: "linear-gradient(135deg,#78350f,#d97706)", svg: "<path d='M4 19h16M7 15l4-4 3 3 5-6'/>" },
  investment_deal: { lbl: "Инвестиции", badge: "b-warn", color: "#b45309", grad: "linear-gradient(135deg,#78350f,#d97706)", svg: "<path d='M4 19h16M7 15l4-4 3 3 5-6'/>" },
  franchise: { lbl: "Франшизы", badge: "b-info", color: "#6d28d9", grad: "linear-gradient(135deg,#4c1d95,#8b5cf6)", svg: "<rect x='3' y='3' width='7' height='7' rx='1'/><rect x='14' y='3' width='7' height='7' rx='1'/><rect x='14' y='14' width='7' height='7' rx='1'/><path d='M10 6.5h4M17.5 10v4'/>" }
};
for(const item of RSO_D04.byDict("PublicationType"))CAT_OFFER_META[item.code].lbl=item.name;
const CAT_REQ_META = CAT_OFFER_META;
const requestAmount=r=>RSO_D04.requestTerms(r)==="Объём помощи"?-1:(parseNumPrice(r.budget)??-1);
const parseNumPrice = s => { const v = RSO_RULES.parseStructuredPrice(s); return v === null ? null : v; };
const matchAny = (arr, sel) => !sel.length || sel.some(x => (arr || []).includes(x));
const CAT_CIS_COUNTRIES = new Set(["Россия", "Беларусь", "Казахстан", "Азербайджан", "Армения", "Кыргызстан", "Туркменистан", "Узбекистан"]);
function catGeoFlagHtml(val) {
  if (!val || val === "ALL" || val === "Россия и СНГ" || val === "По всему миру") return "";
  if (val === "Вся Россия") return typeof flagCountry === "function" ? flagCountry("Россия", true) : "";
  const allCities = (typeof DICTS !== "undefined" && Array.isArray(DICTS.cities)) ? DICTS.cities : [];
  if (window.RSO_D04 && RSO_D04.byDict("Country").some(x => x.code !== "OTHER" && x.name === val)) return typeof flagCountry === "function" ? flagCountry(val, true) : "";
  const byCity = allCities.find(c => c.city === val);
  if (byCity) return typeof flagRegion === "function" ? flagRegion(byCity.region, byCity.country, true) : "";
  const byReg = allCities.find(c => c.region === val);
  if (byReg) return typeof flagRegion === "function" ? flagRegion(byReg.region, byReg.country, true) : "";
  return "";
}
function matchesGeoFilter(itemGeo, selectedGeo) {
  if (!selectedGeo || selectedGeo === "ALL" || selectedGeo === "По всему миру") return true;
  const g = String(itemGeo || "").trim();
  if (!g) return false;
  if (g === selectedGeo) return true;
  const allCities = (typeof DICTS !== "undefined" && Array.isArray(DICTS.cities)) ? DICTS.cities : [];
  if (selectedGeo === "Вся Россия" || selectedGeo === "Россия") {
    if (g === "Вся Россия" || g === "Россия" || g === "Россия и СНГ") return true;
    return allCities.some(c => c.country === "Россия" && (c.city === g || c.region === g));
  }
  if (selectedGeo === "Россия и СНГ") {
    if (g === "Вся Россия" || g === "Россия" || g === "Россия и СНГ" || CAT_CIS_COUNTRIES.has(g)) return true;
    return allCities.some(c => CAT_CIS_COUNTRIES.has(c.country) && (c.city === g || c.region === g));
  }
  if (window.RSO_D04 && RSO_D04.byDict("Country").some(x => x.code !== "OTHER" && x.name === selectedGeo)) {
    return allCities.some(c => c.country === selectedGeo && (c.city === g || c.region === g));
  }
  if (allCities.some(c => c.region === selectedGeo && c.city === g)) return true;
  return false;
}
function openCatalogGeoPicker(stateKey) {
  const cur = (S[stateKey] && S[stateKey] !== "ALL") ? S[stateKey] : "";
  const allCities = (typeof DICTS !== "undefined" && Array.isArray(DICTS.cities)) ? DICTS.cities : [];
  const allCountries = window.RSO_D04 ? RSO_D04.byDict("Country").filter(x => x.code !== "OTHER" && x.name !== "Другое" && x.name !== "Другая страна").map(x => x.name) : [];
  const scopeNames = ["Вся Россия", "Россия и СНГ", "По всему миру"];
  let scope = "";
  if (scopeNames.includes(cur) || allCountries.includes(cur)) scope = cur;
  else {
    const hitCity = allCities.find(c => c.city === cur);
    if (hitCity) scope = hitCity.country;
    else if (allCities.some(c => c.region === cur && c.country === "Россия")) scope = "Россия";
  }
  window._cgp = { stateKey, q: "", scope, sel: cur };
  renderCatalogGeoPicker();
}
function selectCatGeoScope(val) {
  const p = window._cgp; if (!p) return;
  if (p.scope === val && p.sel === val) { p.scope = ""; p.sel = ""; }
  else { p.scope = val; p.sel = val; }
  renderCatalogGeoPicker();
}
function renderCatalogGeoPicker() {
  const p = window._cgp; if (!p) return;
  const q = p.q.trim().toLowerCase(), cur = p.sel || "", scope = p.scope || "";
  const allCities = (typeof DICTS !== "undefined" && Array.isArray(DICTS.cities)) ? DICTS.cities : [];
  const quickScopes = ["Вся Россия", "Россия и СНГ", "По всему миру"].filter(s => !q || s.toLowerCase().includes(q));
  const countryItems = (window.RSO_D04 ? RSO_D04.byDict("Country") : []).filter(x => x.code !== "OTHER" && x.name !== "Другое" && x.name !== "Другая страна").map(x => x.name).filter(x => !q || x.toLowerCase().includes(q));
  const showDetails = Boolean(scope || q);
  const matchesScope = c => {
    if (!scope || scope === "По всему миру") return true;
    if (scope === "Вся Россия" || scope === "Россия") return c.country === "Россия";
    if (scope === "Россия и СНГ") return CAT_CIS_COUNTRIES.has(c.country);
    return c.country === scope;
  };
  const scopeCities = showDetails ? allCities.filter(matchesScope) : [];
  const regionItems = showDetails ? [...new Set(scopeCities.filter(c => c.country === "Россия" && c.region && c.region !== ("г. " + c.city)).map(c => c.region))].filter(r => !q || r.toLowerCase().includes(q)) : [];
  const cities = showDetails ? scopeCities.filter(c => !q || c.city.toLowerCase().includes(q) || (c.region && c.region.toLowerCase().includes(q)) || (c.country && c.country.toLowerCase().includes(q))) : [];
  const hint = !showDetails ? `<div class="notice">Выберите охват или страну — после этого появятся регионы и города.</div>` : "";
  openM("Фильтр по географии", `<div class="stack-sm">
    <input type="text" id="cgp-q" placeholder="Поиск: страна, регион или город…" value="${esc(p.q)}" oninput="window._cgp.q=this.value;renderCatalogGeoPicker()">
    <div style="display:grid;gap:10px;max-height:min(58vh,480px);overflow:auto">
      ${quickScopes.length ? `<div><div class="small" style="font-weight:700;margin-bottom:5px">Охват</div><div class="chips">${quickScopes.map(s => `<button type="button" class="btn btn-sm rso-geo-flag-btn ${scope===s?"btn-primary":""}" onclick="selectCatGeoScope('${esc(s)}')">${catGeoFlagHtml(s)}<span>${esc(s)}</span></button>`).join("")}</div></div>` : ""}
      ${countryItems.length ? `<div><div class="small" style="font-weight:700;margin-bottom:5px">Страны (${countryItems.length})</div><div class="chips">${countryItems.map(s => `<button type="button" class="btn btn-sm rso-geo-flag-btn ${scope===s?"btn-primary":""}" onclick="selectCatGeoScope('${esc(s)}')">${catGeoFlagHtml(s)}<span>${esc(s)}</span></button>`).join("")}</div></div>` : ""}
      ${hint}
      ${regionItems.length ? `<div><div class="small" style="font-weight:700;margin-bottom:5px">Регионы (${regionItems.length})</div><div class="rso-geo-subbox">${regionItems.map(s => `<button type="button" class="btn btn-sm rso-geo-flag-btn ${cur===s?"btn-primary":""}" onclick="pickCatGeo('${esc(s)}')">${catGeoFlagHtml(s)}<span>${esc(s)}</span></button>`).join("")}</div></div>` : ""}
      ${showDetails ? `<div><div class="small" style="font-weight:700;margin-bottom:5px">Города${scope?` · ${esc(scope)}`:""} (${cities.length})</div>${cities.length ? `<div class="rso-geo-subbox">${cities.map(c => `<button type="button" class="btn btn-sm rso-geo-flag-btn ${cur===c.city?"btn-primary":""}" onclick="pickCatGeo('${esc(c.city)}')">${typeof flagRegion==="function"?flagRegion(c.region,c.country,true):catGeoFlagHtml(c.country)}<span>${esc(c.city)}</span></button>`).join("")}</div>` : `<div class="small">По запросу городов не найдено.</div>`}</div>` : ""}
    </div>
    <div class="row" style="padding-top:10px;border-top:1px solid var(--line)">
      <button type="button" class="btn btn-sm" onclick="pickCatGeo('ALL')">Любая география</button>
      <div class="flex">${cur?`<button type="button" class="btn btn-sm btn-primary rso-geo-flag-btn" onclick="pickCatGeo('${esc(cur)}')">${catGeoFlagHtml(cur)}<span>Показать: ${esc(cur)}</span></button>`:`<button type="button" class="btn btn-sm" onclick="closeM()">Закрыть</button>`}</div>
    </div>
  </div>`);
  setTimeout(() => { const el = document.getElementById("cgp-q"); if (el) { el.focus(); const l = el.value.length; el.setSelectionRange(l, l); } }, 15);
}
function pickCatGeo(val) {
  const p = window._cgp; if (!p) return;
  S[p.stateKey] = val || "ALL";
  closeM(); render();
}
function renderGeoFilterBtn(stateKey) {
  const val = S[stateKey] || "ALL", has = val !== "ALL";
  return `<button type="button" class="geo-flt-btn ${has?"has":""}" onclick="openCatalogGeoPicker('${stateKey}')"><span class="geo-flt-val">${has?`${catGeoFlagHtml(val)}<span>${esc(val)}</span>`:"Любая география"}</span><span class="small">▾</span></button>`;
}
const WF_FILTER_OPTS = (window.RSO_D04 ? RSO_D04.byDict("WorkFormat").map(x => x.name) : ["Онлайн", "На месте", "Онлайн и на месте"]);

window._openMsel = null;
function toggleMsel(id) { window._openMsel = window._openMsel === id ? null : id; render(); }
function toggleMselVal(stateKey, val) { S[stateKey] = Array.isArray(S[stateKey]) ? S[stateKey] : []; const i = S[stateKey].indexOf(val); if (i >= 0) S[stateKey].splice(i, 1); else S[stateKey].push(val); render(); }
function clearMsel(stateKey) { S[stateKey] = []; render(); }
function renderMultiSelect(id, label, stateKey, groups) {
  const sel = Array.isArray(S[stateKey]) ? S[stateKey] : [], isOpen = window._openMsel === id;
  return `<div class="msel">
    <button type="button" class="msel-btn ${sel.length?"has":""}" onclick="toggleMsel('${id}')">
      <span>${esc(label)}${sel.length ? ` (${sel.length})` : ""}</span><span class="small">${isOpen?"▲":"▾"}</span>
    </button>
    ${isOpen ? `<div class="msel-pop" style="width:248px">
      ${groups.map(g => `<div class="msel-grp" ${stateKey.endsWith("Dir")?"hidden":""}>${esc(g.group)}</div>${g.items.map(it => `<label class="msel-opt"><input type="checkbox" ${sel.includes(it)?"checked":""} onchange="toggleMselVal('${stateKey}','${esc(it)}')"><span>${esc(it)}</span></label>`).join("")}`).join("")}
      <div class="msel-foot"><button type="button" class="btn btn-sm" onclick="clearMsel('${stateKey}')">Сбросить</button><button type="button" class="btn btn-sm btn-primary" onclick="window._openMsel=null;render()">Готово</button></div>
    </div>` : ""}
  </div>`;
}
function reqStatusBadge(st) { return st === "COMPLETED" ? `<span class="badge">Приём завершён</span>` : ""; }
function activeChipsHtml(list) {
  if (!list.length) return "";
  return `<div class="active-filters">${list.map(([lbl, fn]) => `<span class="af-chip">${esc(lbl)}<button type="button" aria-label="Снять фильтр ${esc(lbl)}" onclick="${fn}">×</button></span>`).join("")}</div>`;
}
function getCatalogRequests() {
  return (Array.isArray(S.user.requests) ? S.user.requests : []).filter(r => r.status === "APPROVED" || r.status === "COMPLETED");
}
const OFFER_TO_REQ_PAIR = Object.fromEntries(RSO_D04.byDict("PublicationType").map(x=>[x.code,x.code]));
const REQ_TO_OFFER_PAIR = Object.fromEntries(RSO_D04.byDict("PublicationType").map(x=>[x.code,x.code]));
function pickRelatedRequests(kind, selInd, selSport, limit) {
  const pair = OFFER_TO_REQ_PAIR[kind] || "";
  const pool = getCatalogRequests().filter(r => r.status === "APPROVED" && !RSO_RULES.isDateExpired(r.deadline) && (!pair || r.reqType===pair) && (!S.catOfferSubj || RSO_D04.publicationCodes(r).includes(S.catOfferSubj)));
  const sportCodes = (selSport || []).map(n => window.RSO_D04 ? RSO_D04.codeOf("Sport", n) : n).filter(Boolean);
  return pool.map(r => {
    let score = 0;
    if (pair && r.reqType === pair) score += 10;
    if ((selInd || []).some(x => (r.segments || []).includes(x))) score += 6;
    if (sportCodes.length && window.RSO_RULES && RSO_RULES.matchesSportFilter(r, sportCodes)) score += 4;
    return { r, score, d: dateSortKey(r) };
  }).sort((a, b) => b.score - a.score || b.d.localeCompare(a.d)).slice(0, limit || 3).map(x => x.r);
}
function pickRelatedOffers(reqType, selInd, selSport, limit) {
  const pair = REQ_TO_OFFER_PAIR[reqType] || "";
  const pool = (S.user.offers || []).filter(o => (!pair || o.kind===pair) && (!S.catReqSubj || RSO_D04.publicationCodes(o).includes(S.catReqSubj)) && RSO_RULES.canViewOffer(o, "GUEST", 0, {}) && !(o.ownerType === "ORG" && (S.deletedOrgIds || []).includes(o.ownerOrgId)));
  const sportCodes = (selSport || []).map(n => window.RSO_D04 ? RSO_D04.codeOf("Sport", n) : n).filter(Boolean);
  return pool.map(o => {
    let score = 0;
    if (pair && o.kind === pair) score += 10;
    if (o.rsoBenefit && o.rsoBenefit.enabled) score += 3;
    if ((selInd || []).some(x => (o.segments || o.niches || []).includes(x))) score += 6;
    if (sportCodes.length && window.RSO_RULES && RSO_RULES.matchesSportFilter(o, sportCodes)) score += 4;
    return { o, score, d: dateSortKey(o) };
  }).sort((a, b) => b.score - a.score || b.d.localeCompare(a.d)).slice(0, limit || 3).map(x => x.o);
}
function renderInlineRequestsBlock(view, kind, selInd, selSport) {
  const items = pickRelatedRequests(kind, selInd, selSport, view === "list" ? 4 : 3);
  if (!items.length) return "";
  const isGuest = S.pvRole === "GUEST";
  const allHref = `#/requests`;
  const pair = OFFER_TO_REQ_PAIR[kind] || "ALL";
  const goAll = `S.catReqKind='${pair}';S.catReqSubj=S.catOfferSubj||'';${(selInd||[]).length?`S.catReqInd=${JSON.stringify(selInd)};`:`S.catReqInd=[];`}`;
  const head = `<div class="cat-cross-head">
    <div>
      <div class="cat-cross-kicker">Открытые запросы по теме</div>
      <div class="cat-cross-title">Заказчики ищут исполнителей прямо сейчас</div>
    </div>
    <a class="btn btn-sm" href="${allHref}" onclick="${esc(goAll)}">Все запросы (${getCatalogRequests().filter(r=>r.status==="APPROVED").length}) →</a>
  </div>`;
  if (view === "list") {
    return `<section class="cat-cross is-req">${head}
      <div class="cat-cross-list">${items.map(r => {
        const rm = CAT_REQ_META[r.reqType] || CAT_REQ_META.service_product;
        const m = r.media || {};
        const docCnt = (Array.isArray(m.files) ? m.files.length : 0) || (m.docName ? 1 : 0);
        const custLbl = isGuest && !r.showCustomerToGuests ? "Наименование скрыто" : (r.ownerType === "ORG" ? r.ownerOrgName : "Личный запрос");
        return `<a href="#/requests/${esc(r.id)}" class="cat-cross-row" style="border-left-color:${rm.color}">
          <div class="cat-cross-row-body">
            <div class="flex" style="gap:5px"><span class="badge ${rm.badge}" style="font-size:11px">${esc(rm.lbl)}</span><span class="small">${esc(custLbl)}</span>${docCnt?`<span class="badge" style="font-size:10.5px">ТЗ: ${docCnt}</span>`:""}</div>
            <div class="cat-cross-row-title">${esc(r.title)}</div>
            <div class="cat-cross-row-desc">${esc(r.shortDesc || r.desc || "")}</div>
          </div>
          <div class="cat-cross-row-side">
            <b class="offer-price num" style="font-size:14.5px">${esc(r.budget)}</b>
            <span class="small">${esc(r.geo||"Не указана")}${r.deadline?` · до ${esc(RSO_RULES.fmtRuDate(r.deadline))}`:""}</span>
          </div>
        </a>`;
      }).join("")}</div>
    </section>`;
  }
  return `<section class="cat-cross is-req">${head}
    <div class="cat-cross-grid ${items.length===2?"cols-2":items.length===1?"cols-1":""}">${items.map(r => {
      const rm = CAT_REQ_META[r.reqType] || CAT_REQ_META.service_product;
      const m = r.media || {};
      const docCnt = (Array.isArray(m.files) ? m.files.length : 0) || (m.docName ? 1 : 0);
      const custLbl = isGuest && !r.showCustomerToGuests ? "Наименование скрыто" : (r.ownerType === "ORG" ? r.ownerOrgName : "Личный");
      return `<a href="#/requests/${esc(r.id)}" class="cat-cross-card is-req" style="border-top-color:${rm.color}">
        <div class="flex" style="gap:5px;justify-content:space-between;align-items:center">
          <span class="badge ${rm.badge}" style="font-size:10.5px">${esc(rm.lbl)}</span>
          ${docCnt?`<span class="badge" style="font-size:10px">ТЗ: ${docCnt}</span>`:""}
        </div>
        <div style="font-weight:700;font-size:13.5px;line-height:1.3;color:var(--ink)">${esc(r.title)}</div>
        <div class="cat-desc" style="font-size:12px">${esc(r.shortDesc || r.desc || "")}</div>
        <div style="margin-top:auto;padding-top:6px;border-top:1px solid #f1f5f9;display:grid;gap:2px">
          <b class="offer-price num" style="font-size:14px">${esc(r.budget)}</b>
          <div class="small" style="font-size:11.5px">${esc(custLbl)} · ${esc(r.geo||"РФ")}${r.deadline?` · до ${esc(RSO_RULES.fmtRuDate(r.deadline))}`:""}</div>
        </div>
      </a>`;
    }).join("")}</div>
  </section>`;
}
function renderInlineOffersBlock(view, reqType, selInd, selSport) {
  const items = pickRelatedOffers(reqType, selInd, selSport, 3);
  if (!items.length) return "";
  const isGuest = S.pvRole === "GUEST";
  const pair = REQ_TO_OFFER_PAIR[reqType] || "ALL";
  const goAll = `S.catOfferKind='${pair}';S.catOfferSubj=S.catReqSubj||'';${(selInd||[]).length?`S.catOfferInd=${JSON.stringify(selInd)};`:`S.catOfferInd=[];`}`;
  const totalPub = (S.user.offers || []).filter(o => RSO_RULES.canViewOffer(o, "GUEST", 0, {})).length;
  const head = `<div class="cat-cross-head">
    <div>
      <div class="cat-cross-kicker">Предложения по теме</div>
      <div class="cat-cross-title">Готовые решения от пользователей и компаний РСО</div>
    </div>
    <a class="btn btn-sm" href="#/offers" onclick="${esc(goAll)}">Все предложения (${totalPub}) →</a>
  </div>`;
  if (view === "list") {
    return `<section class="cat-cross">${head}
      <div class="cat-cross-list">${items.map(o => {
        const km = CAT_OFFER_META[o.kind] || CAT_OFFER_META.service_product;
        const m = o.media || {};
        const rb = (o.rsoBenefit && o.rsoBenefit.enabled) ? o.rsoBenefit : null;
        const showRb = rb && !isGuest;
        return `<a href="#/offers/${esc(o.id)}" class="cat-cross-row" style="border-left-color:${showRb?"#f59e0b":km.color}">
          <div class="cat-cross-row-thumb" style="background:${m.photo?"#0f172a":km.grad}">${m.photo ? `<img src="${esc(m.photo)}" alt="">` : ""}</div>
          <div class="cat-cross-row-body">
            <div class="flex" style="gap:5px"><span class="badge ${km.badge}" style="font-size:11px">${esc(km.lbl)}</span>${rb?`<span class="rso-benefit-pill" style="font-size:10.5px;padding:1px 7px">★ ${showRb?esc(rb.badge||"Условия РСО"):"Условия РСО"}</span>`:""}</div>
            <div class="cat-cross-row-title">${esc(o.title)}</div>
            <div class="cat-cross-row-desc">${esc(o.ownerType==="ORG"?o.ownerOrgName:fullName(offerOwnerUser(o)))} · ${esc(o.geo||"Не указана")}${o.deadline?` · до ${esc(RSO_RULES.fmtRuDate(o.deadline))}`:""}</div>
          </div>
          <div class="cat-cross-row-side">
            <b class="offer-price num" style="font-size:14.5px">${esc((o.price&&String(o.price).trim())||"Без цены")}</b>
            <span class="small" style="color:var(--navy);font-weight:600">Подробнее →</span>
          </div>
        </a>`;
      }).join("")}</div>
    </section>`;
  }
  return `<section class="cat-cross">${head}
    <div class="cat-cross-grid ${items.length===2?"cols-2":items.length===1?"cols-1":""}">${items.map(o => {
      const km = CAT_OFFER_META[o.kind] || CAT_OFFER_META.service_product;
      const m = o.media || {};
      const rb = (o.rsoBenefit && o.rsoBenefit.enabled) ? o.rsoBenefit : null;
      const showRb = rb && !isGuest;
      return `<a href="#/offers/${esc(o.id)}" class="cat-cross-card" style="${showRb?"border-color:#f59e0b":""}">
        <div class="cat-cross-thumb" style="background:${m.photo?"#0f172a":km.grad}">
          ${m.photo ? `<img src="${esc(m.photo)}" alt="">` : ""}
          <span class="badge" style="left:8px;top:8px;background:rgba(255,255,255,.94);color:#0f172a;font-size:10px">${esc(km.lbl)}</span>
          <span class="cat-cover-price" style="right:8px;bottom:8px;font-size:11px;padding:2px 7px">${esc((o.price&&String(o.price).trim())||"Без цены")}</span>
        </div>
        <div class="cat-cross-card-body">
          <div style="font-weight:700;font-size:13px;line-height:1.3;color:var(--ink)">${esc(o.title)}</div>
          <div class="small" style="font-size:11.5px;margin-top:auto">${rb?`<span style="color:#b45309;font-weight:700">★ ${showRb?esc(rb.badge):"Условия РСО"}</span> · `:""}${esc(o.geo||"РФ")}</div>
        </div>
      </a>`;
    }).join("")}</div>
  </section>`;
}
function dateSortKey(item) {
  const raw = String(item.publishedAt || item.createdAt || "");
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) return raw;
  const m = raw.match(/^(\d{2})\.(\d{2})\.(\d{4})$/);
  return m ? `${m[3]}-${m[2]}-${m[1]}` : "0000-00-00";
}

function resolveCatalogAuthor(key) {
  if (!key) return null;
  const k = String(key).trim().toLowerCase();
  return [S.user, ...(S.otherUsers || [])].find(p => p && (String(p.handle || "").toLowerCase() === k || String(p.id) === k)) || null;
}
function clearCatalogAuthorFilter(kind) {
  if (kind === "offers") { S.catOfferAuthor = null; if (location.hash.includes("author=")) history.replaceState(null, "", "#/offers"); }
  else { S.catReqAuthor = null; if (location.hash.includes("author=")) history.replaceState(null, "", "#/requests"); }
  render();
}
// Demo pictograms for selected Request types; TZ specifies icons for all 9 types
const REQ_DEMO_ICONS = new Set(["goods", "service_product", "expert_offer", "expert_speaking", "sponsor_inventory"]);
function reqTypeBadgeHtml(code, rm) {
  const ico = REQ_DEMO_ICONS.has(code) && rm.svg
    ? `<span class="req-type-ico" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${rm.svg}</svg></span>`
    : "";
  return `<span class="badge ${rm.badge}">${ico}${esc(rm.lbl)}</span>`;
}
function renderOffersCatalog() {
  document.title = "Каталог предложений · РСО";
  const f = S.catOfferKind || "ALL", ow = S.catOfferOwner || "ALL", orgFilter = S.catOfferOrgId || null, authorFilter = S.catOfferAuthor || null, authorPerson = resolveCatalogAuthor(authorFilter), wf = S.catOfferWf || "ALL", geo = S.catOfferGeo || "ALL", sort = S.catOfferSort || "rso", view = S.catOfferView || "grid", withMedia = !!S.catOfferMedia, onlyRso = !!S.catOfferRsoOnly, q = (S.catOfferQ || "").trim().toLowerCase();
  const limit = S.catOfferLimit || 12;
  if (f!=="ALL" && !RSO_D04.hasSpecs(f)) S.catOfferSpec=[];
  if (f!=="ALL" && !RSO_D04.hasCategory(f)) S.catOfferInd=[];
  if(f!=="ALL" && !RSO_D04.validSubject(f,S.catOfferSubj)) S.catOfferSubj="";
  const selInd = S.catOfferInd || [], selSpec = S.catOfferSpec || [], selAud = S.catOfferAud || [], selDir = S.catOfferDir || [], selSport = S.catOfferSport || [], selSubj = S.catOfferSubj || "";
  const audGroups = [{ group: "Типы организаций и частные лица", items: OFFER_DICTS.targetAudiences }];
  const offerAllowed = window.RSO_D04 && RSO_D04.offerKindCodes ? new Set(RSO_D04.offerKindCodes()) : null;
  const base = (S.user.offers || []).filter(o => (!offerAllowed || offerAllowed.has(o.kind)) && RSO_RULES.canViewOffer(o, "GUEST", 0, {}) && !(o.ownerType === "ORG" && (S.deletedOrgIds || []).includes(o.ownerOrgId)));
  let list = base.filter(o =>
    (f === "ALL" || o.kind === f) && (ow === "ALL" || (o.ownerType || "USER") === ow) &&
    (!orgFilter || (o.ownerType === "ORG" && Number(o.ownerOrgId) === Number(orgFilter))) &&
    (!authorPerson || Number(o.ownerUserId || 4082) === Number(authorPerson.id)) &&
    (wf === "ALL" || (o.workFormat || "Онлайн и на месте") === wf) &&
    (geo === "ALL" || matchesGeoFilter(o.geo, geo)) &&
    (!withMedia || (o.media && (o.media.docName || o.media.videoUrl))) &&
    (!onlyRso || (o.rsoBenefit && o.rsoBenefit.enabled)) &&
    matchAny(o.segments || o.niches, selInd) && matchAny(o.specs, selSpec) && matchAny(o.audience, selAud) &&
    (!selDir.length || selDir.some(n => (o.directionCodes||[]).includes(window.RSO_D04?RSO_D04.codeOf("SportDirection",n):n))) &&
    (!selSport.length || (window.RSO_RULES && RSO_RULES.matchesSportFilter(o, selSport.map(n=>window.RSO_D04?RSO_D04.codeOf("Sport",n):n).filter(Boolean)))) &&
    (!selSubj || RSO_D04.publicationCodes(o).includes(selSubj)) &&
    (!q || RSO_D04.publicationCodes(o).some(code => RSO_D04.subjectMatches(code,q)) || o.title.toLowerCase().includes(q) || (o.desc||"").toLowerCase().includes(q))
  );
  if (sort === "cheap") list = [...list].sort((a,b) => (parseNumPrice(a.price) ?? Number.MAX_SAFE_INTEGER) - (parseNumPrice(b.price) ?? Number.MAX_SAFE_INTEGER));
  else if (sort === "exp") list = [...list].sort((a,b) => (parseNumPrice(b.price) ?? -1) - (parseNumPrice(a.price) ?? -1));
  else if (sort === "new") list = [...list].sort((a,b) => dateSortKey(b).localeCompare(dateSortKey(a)) || String(b.id).localeCompare(String(a.id)));
  else list = [...list].sort((a,b) => Number(!!(b.rsoBenefit && b.rsoBenefit.enabled)) - Number(!!(a.rsoBenefit && a.rsoBenefit.enabled)) || dateSortKey(b).localeCompare(dateSortKey(a)) || String(b.id).localeCompare(String(a.id)));

  const shown = list.slice(0, limit);
  const ac = [];
  if (authorPerson) ac.push([`Автор: ${fullName(authorPerson)}`, "clearCatalogAuthorFilter('offers')"]);
  if (orgFilter) { const co = getCompanyById(orgFilter); ac.push([`Компания: ${co ? co.name : orgFilter}`, "S.catOfferOrgId=null;render()"]); }
  if (f !== "ALL") ac.push([CAT_OFFER_META[f].lbl, "S.catOfferKind='ALL';render()"]);
  if (ow !== "ALL") ac.push([ow==="ORG"?"От компаний":"Личные", "S.catOfferOwner='ALL';render()"]);
  if (wf !== "ALL") ac.push([wf, "S.catOfferWf='ALL';render()"]);
  if (geo !== "ALL") ac.push([geo, "S.catOfferGeo='ALL';render()"]);
  if (withMedia) ac.push(["С презентацией или видео", "S.catOfferMedia=false;render()"]);
  if (onlyRso) ac.push(["★ Специальные условия для РСО", "S.catOfferRsoOnly=false;render()"]);
  selInd.forEach(x => ac.push([x, `toggleMselVal('catOfferInd','${esc(x)}')`]));
  selSpec.forEach(x => ac.push([x, `toggleMselVal('catOfferSpec','${esc(x)}')`]));
  selAud.forEach(x => ac.push([x, `toggleMselVal('catOfferAud','${esc(x)}')`]));
  selDir.forEach(x => ac.push([x, `toggleMselVal('catOfferDir','${esc(x)}')`]));
  selSport.forEach(x => ac.push([x, `toggleMselVal('catOfferSport','${esc(x)}')`]));
  if (selSubj && window.RSO_D04) ac.push([RSO_D04.conditionName( selSubj), "S.catOfferSubj='';render()"]);

  const role = S.pvRole || "OWNER";
  const isGuest = role === "GUEST";
  const canUnlockRso = rb => !!(rb && rb.enabled && role !== "GUEST");
  const roleBarHtml = `<div class="row">
      <div class="small"><code>rusport.org/offers${authorPerson ? `?author=${esc(authorPerson.handle || authorPerson.id)}` : ""}</code></div>
      <div class="role-bar" style="background:#e2e8f0" aria-label="Демо-роль просмотра">
        ${[["GUEST","Гость"],["AUTH","Участник"],["OWNER","Владелец"]].map(([k,l]) =>
          `<button type="button" style="color:${role===k?"var(--navy)":"#334155"};${role===k?"background:#fff":""}" class="${role===k?"active":""}" onclick="S.pvRole='${k}';saveState();render()">${l}</button>`
        ).join("")}
      </div>
    </div>`;

  return `<div class="stack">
    ${roleBarHtml}
    <section class="cat-hero">
      <div>
        <h1>Каталог предложений <span style="opacity:.7;font-size:18px">(${base.length})</span></h1>
        <p>Что предлагают пользователи РСО — товары, услуги, рекламу, партнёрство, финансирование, инвестиции и франшизы.</p>
      </div>
      <div class="flex">${isGuest
        ? `<button type="button" class="btn btn-red" onclick="S.pvRole='AUTH';saveState();render()">Войти и разместить</button>`
        : `<a class="btn btn-red" href="lk/index.html?tab=offers">+ Разместить предложение</a>`}</div>
    </section>

    <div class="cat-layout">
      <aside class="flt-side">
        <div class="flt-sec">
          <div class="flt-lbl">Поиск</div>
          <input type="text" placeholder="Название, описание…" value="${esc(S.catOfferQ||"")}" oninput="S.catOfferQ=this.value;S.catOfferLimit=12;render()">
        </div>
        <div class="flt-sec">
          <button type="button" class="flt-benefit-btn ${onlyRso?"active":""}" onclick="S.catOfferRsoOnly=!S.catOfferRsoOnly;render()">
            <span>★ Специальные условия для РСО</span>
            <span class="num">${base.filter(x=>x.rsoBenefit && x.rsoBenefit.enabled).length}</span>
          </button>
        </div>
        <div class="flt-sec">
          <div class="flt-lbl">Источник</div>
          <div class="chips">${[["ALL","Все"],["USER","Личные"],["ORG","Компании"]].map(([k,l])=>`<button type="button" class="chip chip-btn ${ow===k?"active":""}" onclick="S.catOfferOwner='${k}';if('${k}'!=='ORG')S.catOfferOrgId=null;render()">${l}</button>`).join("")}</div>
        </div>
        <div class="flt-sec">
          <div class="flt-lbl">Тип предложения</div>
          <div class="flt-checks">
            <label class="flt-chk ${f==="ALL"?"active":""}" onclick="S.catOfferKind='ALL';render()"><span class="flt-chk-l"><input type="radio" ${f==="ALL"?"checked":""} readonly> Все типы</span><span class="flt-chk-n">${base.length}</span></label>
            ${Object.entries(CAT_OFFER_META).filter(([k]) => !offerAllowed || offerAllowed.has(k)).map(([k,m])=>`<label class="flt-chk ${f===k?"active":""}" onclick="S.catOfferKind='${k}';render()"><span class="flt-chk-l"><input type="radio" ${f===k?"checked":""} readonly> ${esc(m.lbl)}</span><span class="flt-chk-n">${base.filter(x=>x.kind===k).length}</span></label>`).join("")}
          </div>
        </div>
        <div class="flt-sec">
          <div class="flt-lbl">Условия и спорт</div>
          ${(f==="ALL" || (window.RSO_D04 && RSO_D04.hasCategory ? RSO_D04.hasCategory(f) : ["goods","service_product"].includes(f))) ? renderMultiSelect("oi", f==="goods"?"Товары":(f==="service_product"?"Услуги":"Товары и услуги"), "catOfferInd", (f!=="ALL" && window.RSO_D04 && RSO_D04.categoryGroupsForType) ? RSO_D04.categoryGroupsForType(f) : DICTS.categoryGroups) : ""}
          ${renderMultiSelect("osp", "Виды спорта", "catOfferSport", window.RSO_D04 ? RSO_D04.grouped("Sport").map(g=>({group:g.group,items:g.items.map(x=>x.name)})) : [])}
        </div>
        <details class="flt-more" ${(selSpec.length||selAud.length||selDir.length||selSubj||wf!=="ALL"||geo!=="ALL"||withMedia)?"open":""}>
          <summary><span>Ещё фильтры</span><span class="small">${[selSpec.length,selAud.length,selDir.length,selSubj?1:0,wf!=="ALL"?1:0,geo!=="ALL"?1:0,withMedia?1:0].reduce((a,b)=>a+b,0) || "▾"}</span></summary>
          <div class="flt-more-body">
            ${(f==="ALL" || RSO_D04.hasSpecs(f)) ? renderMultiSelect("os", "Специализации", "catOfferSpec", DICTS.specGroups) : ""}
            ${(f==="ALL" || (window.RSO_D04 && RSO_D04.hasAudience ? RSO_D04.hasAudience(f) : f!=="expert_offer")) ? renderMultiSelect("oa", "Для кого", "catOfferAud", audGroups) : ""}
            ${renderMultiSelect("od", "Направления спорта", "catOfferDir", DICTS.directionGroups)}
            ${window.RSO_D04 ? `<select onchange="S.catOfferSubj=this.value;render()"><option value="">${esc(RSO_D04.conditionLabel(f))} · любые</option>${RSO_D04.subjectMenu(f).map(e=>e.kind==="group"?`<optgroup label="${esc(e.label)}">${e.items.map(it=>`<option value="${esc(it.code)}" ${selSubj===it.code?"selected":""}>${esc(it.name)}</option>`).join("")}</optgroup>`:`<option value="${esc(e.item.code)}" ${selSubj===e.item.code?"selected":""}>${esc(e.item.name)}</option>`).join("")}</select>` : ""}
            <select onchange="S.catOfferWf=this.value;render()"><option value="ALL">Любой формат работы</option>${WF_FILTER_OPTS.map(x=>`<option ${wf===x?"selected":""}>${x}</option>`).join("")}</select>
            ${renderGeoFilterBtn("catOfferGeo")}
            <label class="flt-chk"><span class="flt-chk-l"><input type="checkbox" ${withMedia?"checked":""} onchange="S.catOfferMedia=this.checked;render()"> С презентацией или видео</span></label>
          </div>
        </details>
        <button type="button" class="btn btn-sm" onclick="S.catOfferKind='ALL';S.catOfferOwner='ALL';S.catOfferOrgId=null;S.catOfferWf='ALL';S.catOfferGeo='ALL';S.catOfferMedia=false;S.catOfferRsoOnly=false;S.catOfferInd=[];S.catOfferSpec=[];S.catOfferAud=[];S.catOfferDir=[];S.catOfferSport=[];S.catOfferSubj='';S.catOfferQ='';S.catOfferSort='rso';S.catOfferLimit=12;window._openMsel=null;render()">Сбросить все фильтры</button>
      </aside>

      <div class="stack-sm">
        <div class="row">
          <span class="small">Найдено: <b>${list.length}</b></span>
          <div class="flex">
            <div class="view-tog">
              <button type="button" class="${view==="grid"?"active":""}" onclick="S.catOfferView='grid';render()">Плитка</button>
              <button type="button" class="${view==="list"?"active":""}" onclick="S.catOfferView='list';render()">Список</button>
            </div>
            <select class="inp-uni" style="width:auto;height:38px;font-size:13px" onchange="S.catOfferSort=this.value;render()">
              <option value="rso" ${sort==="rso"?"selected":""}>Сначала с условиями РСО</option>
              <option value="new" ${sort==="new"?"selected":""}>Сначала новые</option>
              <option value="cheap" ${sort==="cheap"?"selected":""}>Сначала дешевле</option>
              <option value="exp" ${sort==="exp"?"selected":""}>Сначала дороже</option>
            </select>
          </div>
        </div>
        ${activeChipsHtml(ac)}
        ${shown.length ? (() => {
          const crossBlock = renderInlineRequestsBlock(view, f, selInd, selSport);
          const insAt = Math.min(2, shown.length);
          const renderItem = (o) => {
            const km = CAT_OFFER_META[o.kind] || CAT_OFFER_META.expert_offer, isOrg = o.ownerType === "ORG", m = o.media || {}, rb = (o.rsoBenefit && o.rsoBenefit.enabled) ? o.rsoBenefit : null;
            const showRb = canUnlockRso(rb);
            const ownerLbl = isOrg ? esc(o.ownerOrgName) : "Личное · " + esc(fullName(offerOwnerUser(o)));
            if (view === "list") {
              const showPrice = (showRb && rb.specialPrice) ? rb.specialPrice : ((o.price&&String(o.price).trim())||"Без цены");
              return `<a href="#/offers/${esc(o.id)}" class="req-item" style="padding:10px 12px;border-left-color:${showRb?"#f59e0b":km.color};${showRb?"background:#fffdf7;border-color:#fde68a;":""}color:var(--ink)">
                <div class="req-cover" style="position:relative;width:220px;height:124px;flex:0 0 220px;background:${m.photo?"#0f172a":km.grad}">
                  ${m.photo ? `<img src="${esc(m.photo)}" alt="">` : `<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,.94)" stroke-width="1.8">${km.svg}</svg>`}
                  <div class="cat-cover-plate">
                    <div class="cat-cover-meta">
                      <span class="cat-cover-org">${ownerLbl}</span>
                      <span class="cat-cover-val ${showRb && rb.specialPrice ? "is-rso" : ""}">${esc(showPrice)}</span>
                    </div>
                  </div>
                </div>
                <div style="min-width:0;flex:1;display:grid;gap:5px">
                  <div class="row"><div class="flex" style="gap:5px"><span class="badge ${km.badge}">${esc(km.lbl)}</span>${rb?`<span class="rso-benefit-pill">★ ${showRb?esc(rb.badge||"Условия для РСО"):"Условия для РСО"}</span>`:""}${o.kpiText?`<span class="badge b-ok">${esc(o.kpiText)}</span>`:""}</div></div>
                  <div style="font-weight:700;font-size:15px;line-height:1.28">${esc(o.title)}</div>
                  <div class="cat-desc" style="font-size:12.5px">${esc(o.shortDesc||o.desc||"")}</div>
                  <div class="row"><div class="chips">${(RSO_D04.hasSpecs(o.kind)&&((o.specs||[]).length)?o.specs:(o.segments||[])).slice(0,1).map(x=>`<span class="tag-soft">${esc(x)}</span>`).join("")}<span class="small">${esc(o.geo||"Не указана")}${o.deadline?` · ${esc(fmtRuDateDetail(o.deadline))}`:""}</span></div><span class="btn btn-sm btn-primary">Подробнее →</span></div>
                </div>
              </a>`;
            }
            const cardPrice = (showRb && rb.specialPrice) ? rb.specialPrice : ((o.price&&String(o.price).trim())||"Без цены");
            return `<a href="#/offers/${esc(o.id)}" class="cat-card ${showRb?"has-rso-benefit":""}" style="color:var(--ink)">
              <div class="cat-cover" style="background:${m.photo?"#0f172a":km.grad}">
                ${m.photo ? `<img src="${esc(m.photo)}" alt="">` : `<svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,.92)" stroke-width="1.7">${km.svg}</svg>`}
                <span class="cat-cover-kind badge" style="background:rgba(255,255,255,.94);color:#0f172a;font-size:10.5px">${esc(km.lbl)}</span>
                ${rb ? `<span class="rso-benefit-pill" style="position:absolute;right:10px;top:10px;box-shadow:0 4px 12px rgba(0,0,0,.18);font-size:10.5px">★ ${showRb?esc(rb.badge || "Условия РСО"):"Условия РСО"}</span>` : ""}
                <div class="cat-cover-plate">
                  <div class="cat-cover-meta">
                    <span class="cat-cover-org">${ownerLbl}</span>
                    <span class="cat-cover-val ${showRb && rb.specialPrice ? "is-rso" : ""}">${esc(cardPrice)}</span>
                  </div>
                  <div class="cat-cover-title">${esc(o.title)}</div>
                </div>
              </div>
              <div class="cat-body is-compact">
                <div class="cat-desc">${esc(o.shortDesc || o.desc || "")}</div>
                <div class="chips">${(RSO_D04.hasSpecs(o.kind)&&((o.specs||[]).length)?o.specs:(o.segments||[])).slice(0,1).map(x=>`<span class="tag-soft" style="font-size:11px;padding:2px 7px">${esc(x)}</span>`).join("")}</div>
              </div>
              <div class="cat-foot" style="padding:7px 12px"><span class="small" style="font-size:11.5px">${esc(o.geo||"Не указана")}${o.deadline?` · ${esc(RSO_RULES.fmtRuDate(o.deadline))}`:""}</span><span class="btn btn-sm btn-primary" style="height:28px;font-size:12px">Подробнее →</span></div>
            </a>`;
          };
          const parts = [];
          shown.forEach((o, i) => {
            if (i === insAt && crossBlock) parts.push(crossBlock);
            parts.push(renderItem(o));
          });
          if (shown.length < insAt && crossBlock) parts.push(crossBlock);
          return `<div class="${view === "list" ? "stack-sm" : "cat-grid-2"}">${parts.join("")}</div>`;
        })() : `<div class="notice">Ничего не найдено — попробуйте сбросить фильтры.</div>`}
        ${list.length > shown.length ? `<div style="text-align:center;margin-top:8px"><button type="button" class="btn" onclick="S.catOfferLimit=(S.catOfferLimit||12)+12;render()">Показать ещё (${list.length - shown.length})</button></div>` : ""}
      </div>
    </div>
  </div>`;
}

function renderRequestsCatalog() {
  document.title = "Тендеры и запросы · РСО";
  if (S.featureFlags && S.featureFlags.requestsPublic === false && S.pvRole !== "ADMIN_MOD" && S.pvRole !== "SUPERADMIN") {
    return `<div class="card stack-sm"><h2>Раздел «Тендеры и запросы» временно закрыт</h2><div class="small">Витрина включается флагом запуска в настройках админки после приёмки допуска и модерации.</div></div>`;
  }
  const reqs = getCatalogRequests();
  const f = S.catReqKind || "ALL", ow = S.catReqOwner || "ALL", authorFilter = S.catReqAuthor || null, authorPerson = resolveCatalogAuthor(authorFilter), st = S.catReqStatus || "APPROVED", wf = S.catReqWf || "ALL", geo = S.catReqGeo || "ALL", rawSort = S.catReqSort || "new", view = S.catReqView || "list", withDoc = !!S.catReqDoc, q = (S.catReqQ || "").trim().toLowerCase();
  const sort = (S.pvRole === "GUEST" && rawSort === "resp") ? "new" : rawSort;
  const limit = S.catReqLimit || 12;
  if (f!=="ALL" && !RSO_D04.hasSpecs(f,"Request")) S.catReqSpec=[];
  if (f!=="ALL" && !RSO_D04.hasCategory(f,"Request")) S.catReqInd=[];
  if(f!=="ALL" && !RSO_D04.validSubject(f,S.catReqSubj)) S.catReqSubj="";
  const selInd = S.catReqInd || [], selSpec = S.catReqSpec || [], selDir = S.catReqDir || [], selSport = S.catReqSport || [], selSubj = S.catReqSubj || "";
  let list = reqs.filter(r =>
    (f === "ALL" || r.reqType === f) && (ow === "ALL" || (r.ownerType || "USER") === ow) &&
    (!authorPerson || (S.pvRole !== "GUEST" || r.showCustomerToGuests) && Number(r.ownerUserId || 4082) === Number(authorPerson.id)) &&
    (st === "ALL" || r.status === st) &&
    (wf === "ALL" || (r.workFormat || "Онлайн и на месте") === wf) &&
    (geo === "ALL" || matchesGeoFilter(r.geo, geo)) &&
    matchAny(r.segments, selInd) && matchAny(r.specs, selSpec) &&
    (!selDir.length || selDir.some(n => (r.directionCodes||[]).includes(window.RSO_D04?RSO_D04.codeOf("SportDirection",n):n))) &&
    (!selSport.length || (window.RSO_RULES && RSO_RULES.matchesSportFilter(r, selSport.map(n=>window.RSO_D04?RSO_D04.codeOf("Sport",n):n).filter(Boolean)))) &&
    (!selSubj || RSO_D04.publicationCodes(r).includes(selSubj)) &&
    (!withDoc || (r.media && ((Array.isArray(r.media.files) && r.media.files.length) || r.media.docName))) &&
    (!q || RSO_D04.publicationCodes(r).some(code => RSO_D04.subjectMatches(code,q)) || r.title.toLowerCase().includes(q) || (r.desc||"").toLowerCase().includes(q))
  );
  if (sort === "resp") list = [...list].sort((a,b) => (b.responsesCnt||0) - (a.responsesCnt||0));
  else if (sort === "budget") list = [...list].sort((a,b) => requestAmount(b) - requestAmount(a));
  else list = [...list].sort((a,b) => dateSortKey(b).localeCompare(dateSortKey(a)) || String(b.id).localeCompare(String(a.id)));

  const shown = list.slice(0, limit);
  const ac = [];
  if (authorPerson) ac.push([`Автор: ${fullName(authorPerson)}`, "clearCatalogAuthorFilter('requests')"]);
  if (f !== "ALL") ac.push([CAT_REQ_META[f].lbl, "S.catReqKind='ALL';render()"]);
  if (st !== "APPROVED") ac.push([st==="COMPLETED"?"Приём завершён":"Все статусы", "S.catReqStatus='APPROVED';render()"]);
  if (ow !== "ALL") ac.push([ow==="ORG"?"От компаний":"Личные", "S.catReqOwner='ALL';render()"]);
  if (wf !== "ALL") ac.push([wf, "S.catReqWf='ALL';render()"]);
  if (geo !== "ALL") ac.push([geo, "S.catReqGeo='ALL';render()"]);
  if (withDoc) ac.push(["Только с ТЗ", "S.catReqDoc=false;render()"]);
  selInd.forEach(x => ac.push([x, `toggleMselVal('catReqInd','${esc(x)}')`]));
  selSpec.forEach(x => ac.push([x, `toggleMselVal('catReqSpec','${esc(x)}')`]));
  selDir.forEach(x => ac.push([x, `toggleMselVal('catReqDir','${esc(x)}')`]));
  selSport.forEach(x => ac.push([x, `toggleMselVal('catReqSport','${esc(x)}')`]));
  if (selSubj && window.RSO_D04) ac.push([RSO_D04.conditionName( selSubj), "S.catReqSubj='';render()"]);

  const role = S.pvRole || "OWNER";
  const isGuest = role === "GUEST";
  const reqRoleBar = `<div class="row">
      <div class="small"><code>rusport.org/requests${authorPerson ? `?author=${esc(authorPerson.handle || authorPerson.id)}` : ""}</code></div>
      <div class="role-bar" style="background:#e2e8f0" aria-label="Демо-роль просмотра">
        ${[["GUEST","Гость"],["AUTH","Участник"],["OWNER","Владелец"]].map(([k,l]) =>
          `<button type="button" style="color:${role===k?"var(--navy)":"#334155"};${role===k?"background:#fff":""}" class="${role===k?"active":""}" onclick="S.pvRole='${k}';saveState();render()">${l}</button>`
        ).join("")}
      </div>
    </div>`;

  return `<div class="stack">
    ${reqRoleBar}
    <section class="cat-hero" style="background:linear-gradient(125deg,#0d2158 0%,#16337f 66%,#047857 100%)">
      <div>
        <h1>Тендеры и запросы <span style="opacity:.7;font-size:18px">(${reqs.length})</span></h1>
        <p>Что ищут пользователи РСО — от поставщика формы и тренера до партнёра турнира и финансирования.</p>
      </div>
      <div class="flex">${isGuest
        ? `<button type="button" class="btn btn-red" onclick="S.pvRole='AUTH';saveState();render()">Войти и разместить</button>`
        : `<a class="btn btn-red" href="lk/index.html?tab=requests">+ Разместить запрос</a>`}</div>
    </section>

    <div class="cat-layout">
      <aside class="flt-side">
        <div class="flt-sec">
          <div class="flt-lbl">Поиск</div>
          <input type="text" placeholder="Задача, требования…" value="${esc(S.catReqQ||"")}" oninput="S.catReqQ=this.value;S.catReqLimit=12;render()">
        </div>
        <div class="flt-sec">
          <div class="flt-lbl">Статус</div>
          <div class="chips">${[["APPROVED","Опубликовано"],["COMPLETED","Завершено"],["ALL","Все"]].map(([k,l])=>`<button type="button" class="chip chip-btn ${st===k?"active":""}" onclick="S.catReqStatus='${k}';render()">${l}</button>`).join("")}</div>
        </div>
        <div class="flt-sec">
          <div class="flt-lbl">Что вы ищете?</div>
          <div class="flt-checks">
            <label class="flt-chk ${f==="ALL"?"active":""}" onclick="S.catReqKind='ALL';render()"><span class="flt-chk-l"><input type="radio" ${f==="ALL"?"checked":""} readonly> Все типы</span><span class="flt-chk-n">${reqs.length}</span></label>
            ${Object.entries(CAT_REQ_META).map(([k,m])=>`<label class="flt-chk ${f===k?"active":""}" onclick="S.catReqKind='${k}';render()"><span class="flt-chk-l"><input type="radio" ${f===k?"checked":""} readonly> ${esc(m.lbl)}</span><span class="flt-chk-n">${reqs.filter(x=>x.reqType===k).length}</span></label>`).join("")}
          </div>
        </div>
        <div class="flt-sec">
          <div class="flt-lbl">Товары, услуги и география</div>
          ${(f==="ALL" || (window.RSO_D04 && RSO_D04.hasCategory ? RSO_D04.hasCategory(f,"Request") : ["goods","service_product"].includes(f))) ? renderMultiSelect("ri", f==="goods"?"Товары":(f==="service_product"?"Услуги":"Товары и услуги"), "catReqInd", (f!=="ALL" && window.RSO_D04 && RSO_D04.categoryGroupsForType) ? RSO_D04.categoryGroupsForType(f) : DICTS.categoryGroups) : ""}
          ${renderGeoFilterBtn("catReqGeo")}
        </div>
        <details class="flt-more" ${(selSport.length||selSpec.length||selDir.length||selSubj||wf!=="ALL"||withDoc||ow!=="ALL")?"open":""}>
          <summary><span>Ещё фильтры</span><span class="small">${[selSport.length,selSpec.length,selDir.length,selSubj?1:0,wf!=="ALL"?1:0,withDoc?1:0,ow!=="ALL"?1:0].reduce((a,b)=>a+b,0) || "▾"}</span></summary>
          <div class="flt-more-body">
            ${renderMultiSelect("rsp", "Виды спорта", "catReqSport", window.RSO_D04 ? RSO_D04.grouped("Sport").map(g=>({group:g.group,items:g.items.map(x=>x.name)})) : [])}
            ${(f==="ALL" || RSO_D04.hasSpecs(f,"Request")) ? renderMultiSelect("rs", "Специализации", "catReqSpec", DICTS.specGroups) : ""}
            ${renderMultiSelect("rd", "Направления спорта", "catReqDir", DICTS.directionGroups)}
            ${window.RSO_D04 ? `<select onchange="S.catReqSubj=this.value;render()"><option value="">${esc(RSO_D04.conditionLabel(f))} · любые</option>${RSO_D04.subjectMenu(f).map(e=>e.kind==="group"?`<optgroup label="${esc(e.label)}">${e.items.map(it=>`<option value="${esc(it.code)}" ${selSubj===it.code?"selected":""}>${esc(it.name)}</option>`).join("")}</optgroup>`:`<option value="${esc(e.item.code)}" ${selSubj===e.item.code?"selected":""}>${esc(e.item.name)}</option>`).join("")}</select>` : ""}
            <select onchange="S.catReqWf=this.value;render()"><option value="ALL">Любой формат работы</option>${WF_FILTER_OPTS.map(x=>`<option ${wf===x?"selected":""}>${x}</option>`).join("")}</select>
            <label class="flt-chk"><span class="flt-chk-l"><input type="checkbox" ${withDoc?"checked":""} onchange="S.catReqDoc=this.checked;render()"> Только с файлами ТЗ</span></label>
            <div class="chips">${[["ALL","Все"],["USER","Личные"],["ORG","Компании"]].map(([k,l])=>`<button type="button" class="chip chip-btn ${ow===k?"active":""}" onclick="S.catReqOwner='${k}';render()">${l}</button>`).join("")}</div>
          </div>
        </details>
        <button type="button" class="btn btn-sm" onclick="S.catReqKind='ALL';S.catReqOwner='ALL';S.catReqInd=[];S.catReqSpec=[];S.catReqDir=[];S.catReqSport=[];S.catReqSubj='';S.catReqStatus='APPROVED';S.catReqWf='ALL';S.catReqGeo='ALL';S.catReqDoc=false;S.catReqQ='';S.catReqSort='new';S.catReqLimit=12;window._openMsel=null;render()">Сбросить все фильтры</button>
      </aside>

      <div class="stack-sm">
        <div class="row">
          <span class="small">Найдено: <b>${list.length}</b></span>
          <div class="flex">
            <div class="view-tog">
              <button type="button" class="${view==="grid"?"active":""}" onclick="S.catReqView='grid';render()">Плитка</button>
              <button type="button" class="${view==="list"?"active":""}" onclick="S.catReqView='list';render()">Список</button>
            </div>
            <select class="inp-uni" style="width:auto;height:38px;font-size:13px" onchange="S.catReqSort=this.value;render()">
              <option value="new" ${sort==="new"?"selected":""}>Сначала новые</option>
              ${!isGuest ? `<option value="resp" ${sort==="resp"?"selected":""}>Больше откликов</option>` : ""}
              <option value="budget" ${sort==="budget"?"selected":""}>Крупный бюджет</option>
            </select>
          </div>
        </div>
        ${activeChipsHtml(ac)}
        ${shown.length ? (() => {
          const crossBlock = renderInlineOffersBlock(view, f, selInd, selSport);
          const insAt = Math.min(2, shown.length);
          const renderItem = (r) => {
            const rm = CAT_REQ_META[r.reqType] || CAT_REQ_META.service_product, isOrg = r.ownerType === "ORG", m = r.media || {};
            const docCnt = (Array.isArray(m.files) ? m.files.length : 0) || (m.docName ? 1 : 0);
            if (view === "grid") {
              return `<a href="#/requests/${esc(r.id)}" class="cat-card" style="color:var(--ink);border-top:4px solid ${rm.color};${r.status==="COMPLETED"?"opacity:.88":""}">
                <div class="cat-body" style="padding:16px">
                  <div class="flex" style="gap:5px">${reqTypeBadgeHtml(r.reqType, rm)}<span class="badge ${isOrg && (S.pvRole!=="GUEST" || r.showCustomerToGuests)?"b-navy":""}">${S.pvRole==="GUEST" && !r.showCustomerToGuests ? "Наименование скрыто" : (isOrg?esc(r.ownerOrgName):"Личное")}</span>${reqStatusBadge(r.status)}</div>
                  <b class="offer-price num" style="font-size:15.5px">${esc(r.budget)}</b>
                  <div class="cat-title" style="font-size:15.5px">${esc(r.title)}</div>
                  <div class="cat-desc">${esc(r.shortDesc||r.desc||"")}</div>
                  <div class="chips">${S.pvRole!=="GUEST"?`<span class="badge b-info">Откликов: ${r.responsesCnt||0}</span>`:""}${(RSO_D04.hasSpecs(r.reqType,"Request")&&((r.specs||[]).length)?r.specs:(r.segments||[])).slice(0,1).map(x=>`<span class="tag-soft">${esc(x)}</span>`).join("")}</div>
                </div>
                <div class="cat-foot"><span class="small">${esc(r.geo||"Не указана")}${r.deadline?` · до ${esc(RSO_RULES.fmtRuDate(r.deadline))}`:""}</span><span class="btn btn-sm ${r.status==="COMPLETED"?"":"btn-primary"}">${r.status==="COMPLETED"?"Открыть итог":"Открыть →"}</span></div>
              </a>`;
            }
            return `<a href="#/requests/${esc(r.id)}" class="req-item" style="border-left-color:${rm.color};color:var(--ink);${r.status==="COMPLETED"?"opacity:.86":""}">
              <div style="min-width:0;flex:1;display:grid;gap:7px">
                <div class="row"><div class="flex" style="gap:6px">${reqTypeBadgeHtml(r.reqType, rm)}<span class="badge ${isOrg && (S.pvRole!=="GUEST" || r.showCustomerToGuests)?"b-navy":""}">${S.pvRole==="GUEST" && !r.showCustomerToGuests ? "Наименование скрыто" : (isOrg?esc(r.ownerOrgName):"Личное")}</span>${reqStatusBadge(r.status)}</div><b class="offer-price num" style="font-size:16px">${esc(r.budget)}</b></div>
                <div style="font-weight:700;font-size:16px;line-height:1.3">${esc(r.title)}</div>
                <div class="small" style="color:#475569;line-height:1.45">${esc(r.shortDesc||r.desc||"")}</div>
                <div class="req-foot-row"><div class="chips">${S.pvRole!=="GUEST"?`<span class="badge b-info">Откликов: ${r.responsesCnt||0}</span>`:""}${(RSO_D04.hasSpecs(r.reqType,"Request")&&((r.specs||[]).length)?r.specs:(r.segments||[])).slice(0,1).map(x=>`<span class="tag-soft">${esc(x)}</span>`).join("")}${r.deadline?`<span class="small">Приём ${esc(fmtRuDateDetail(r.deadline))}</span>`:""}<span class="small">· ${esc(r.geo||"Не указана")}</span></div><span class="btn btn-sm ${r.status==="COMPLETED"?"":"btn-primary"}">${r.status==="COMPLETED"?"Открыть итог":"Открыть →"}</span></div>
              </div>
            </a>`;
          };
          const parts = [];
          shown.forEach((r, i) => {
            if (i === insAt && crossBlock) parts.push(crossBlock);
            parts.push(renderItem(r));
          });
          if (shown.length < insAt && crossBlock) parts.push(crossBlock);
          return `<div class="${view === "grid" ? "cat-grid-2" : "stack-sm"}">${parts.join("")}</div>`;
        })() : `<div class="notice">Запросов по выбранному фильтру нет.</div>`}
        ${list.length > shown.length ? `<div style="text-align:center;margin-top:8px"><button type="button" class="btn" onclick="S.catReqLimit=(S.catReqLimit||12)+12;render()">Показать ещё (${list.length - shown.length})</button></div>` : ""}
      </div>
    </div>
  </div>`;
}
