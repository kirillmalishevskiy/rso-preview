// Audit-grade catalogs #/offers and #/requests (real numeric price sorting, orgId filter, <a href> cards, 38px controls, pagination)
const CAT_OFFER_META = {
  service_product: { lbl: "Товары и услуги", badge: "b-navy", color: "#16337f", grad: "linear-gradient(135deg,#0d2158,#2b59c3)", svg: "<rect x='3' y='4' width='18' height='14' rx='2'/><path d='M8 21h8M12 18v3'/>" },
  sponsor_inventory: { lbl: "Рекламные возможности", badge: "b-err", color: "#d52b1e", grad: "linear-gradient(135deg,#991b1b,#ef4444)", svg: "<path d='M3 11v2a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1Z'/><path d='M15 9a5 5 0 0 1 0 6M18 6a9 9 0 0 1 0 12'/>" },
  expert_offer: { lbl: "Экспертиза", badge: "b-info", color: "#1d4ed8", grad: "linear-gradient(135deg,#1e3a8a,#3b82f6)", svg: "<path d='M12 14a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v5a3 3 0 0 0 3 3Z'/><path d='M19 11a7 7 0 0 1-14 0M12 18v3'/>" },
  project_initiative: { lbl: "Проекты и инициативы", badge: "b-ok", color: "#047857", grad: "linear-gradient(135deg,#065f46,#10b981)", svg: "<path d='M12 21s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.5-7 10-7 10Z'/>" },
  investment_deal: { lbl: "Инвестиции", badge: "b-warn", color: "#b45309", grad: "linear-gradient(135deg,#78350f,#d97706)", svg: "<path d='M4 19h16M7 15l4-4 3 3 5-6'/>" },
  franchise: { lbl: "Франшиза", badge: "b-info", color: "#6d28d9", grad: "linear-gradient(135deg,#4c1d95,#8b5cf6)", svg: "<rect x='3' y='3' width='7' height='7' rx='1'/><rect x='14' y='3' width='7' height='7' rx='1'/><rect x='14' y='14' width='7' height='7' rx='1'/><path d='M10 6.5h4M17.5 10v4'/>" }
};
const CAT_REQ_META = {
  procurement_rfq: { lbl: "Закупка / тендер", badge: "b-navy", color: "#16337f", grad: "linear-gradient(135deg,#0d2158,#2b59c3)", svg: "<path d='M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2'/><rect x='9' y='3' width='6' height='4' rx='1'/><path d='M9 12h6M9 16h4'/>" },
  sponsorship_brief: { lbl: "Бриф бренда", badge: "b-err", color: "#d52b1e", grad: "linear-gradient(135deg,#991b1b,#ef4444)", svg: "<circle cx='12' cy='12' r='9'/><circle cx='12' cy='12' r='5'/><circle cx='12' cy='12' r='1.5'/>" },
  grant_call: { lbl: "Грант / конкурс", badge: "b-ok", color: "#047857", grad: "linear-gradient(135deg,#065f46,#10b981)", svg: "<path d='M12 3l3 6 6 .8-4.5 4.2 1.1 6L12 17l-5.6 3 1.1-6L3 9.8 9 9l3-6Z'/>" },
  job_vacancy: { lbl: "Вакансия / эксперт", badge: "b-warn", color: "#b45309", grad: "linear-gradient(135deg,#78350f,#d97706)", svg: "<circle cx='12' cy='8' r='4'/><path d='M4 20c1.5-4 5-6 8-6s6.5 2 8 6'/>" },
  investor_mandate: { lbl: "Инвест-запрос", badge: "b-info", color: "#6d28d9", grad: "linear-gradient(135deg,#4c1d95,#8b5cf6)", svg: "<path d='M4 19h16M7 15l4-4 3 3 5-6'/>" }
};
const parseNumPrice = s => { const v = RSO_RULES.parseStructuredPrice(s); return v === null ? null : v; };
const matchAny = (arr, sel) => !sel.length || sel.some(x => (arr || []).includes(x));
const GEO_FILTER_OPTS = ["Вся Россия", "РФ и СНГ", "Москва", "Санкт-Петербург", "Сочи", "Казань"];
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
      ${groups.map(g => `<div class="msel-grp">${esc(g.group)}</div>${g.items.map(it => `<label class="msel-opt"><input type="checkbox" ${sel.includes(it)?"checked":""} onchange="toggleMselVal('${stateKey}','${esc(it)}')"><span>${esc(it)}</span></label>`).join("")}`).join("")}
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
function dateSortKey(item) {
  const raw = String(item.publishedAt || item.createdAt || "");
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) return raw;
  const m = raw.match(/^(\d{2})\.(\d{2})\.(\d{4})$/);
  return m ? `${m[3]}-${m[2]}-${m[1]}` : "0000-00-00";
}

function renderOffersCatalog() {
  document.title = "Каталог предложений · РСО";
  const f = S.catOfferKind || "ALL", ow = S.catOfferOwner || "ALL", orgFilter = S.catOfferOrgId || null, wf = S.catOfferWf || "ALL", geo = S.catOfferGeo || "ALL", sort = S.catOfferSort || "rso", view = S.catOfferView || "grid", withMedia = !!S.catOfferMedia, onlyRso = !!S.catOfferRsoOnly, q = (S.catOfferQ || "").trim().toLowerCase();
  const limit = S.catOfferLimit || 12;
  const selInd = S.catOfferInd || [], selSpec = S.catOfferSpec || [], selAud = S.catOfferAud || [], selDir = S.catOfferDir || [], selSport = S.catOfferSport || [], selSubj = S.catOfferSubj || "";
  const audGroups = [{ group: "Для кого", items: OFFER_DICTS.targetAudiences }];
  const base = (S.user.offers || []).filter(o => RSO_RULES.canViewOffer(o, "GUEST", 0, {}) && !(o.ownerType === "ORG" && (S.deletedOrgIds || []).includes(o.ownerOrgId)));
  let list = base.filter(o =>
    (f === "ALL" || o.kind === f) && (ow === "ALL" || (o.ownerType || "USER") === ow) &&
    (!orgFilter || (o.ownerType === "ORG" && Number(o.ownerOrgId) === Number(orgFilter))) &&
    (wf === "ALL" || (o.workFormat || "Онлайн и офлайн") === wf) &&
    (geo === "ALL" || String(o.geo || o.mode || "").includes(geo)) &&
    (!withMedia || (o.media && (o.media.docName || o.media.videoUrl || o.media.photo))) &&
    (!onlyRso || (o.rsoBenefit && o.rsoBenefit.enabled)) &&
    matchAny(o.segments || o.niches, selInd) && matchAny(o.specs, selSpec) && matchAny(o.audience, selAud) &&
    (!selDir.length || selDir.some(n => (o.directionCodes||[]).includes(window.RSO_D04?RSO_D04.codeOf("SportDirection",n):n))) &&
    (!selSport.length || (window.RSO_RULES && RSO_RULES.matchesSportFilter(o, selSport.map(n=>window.RSO_D04?RSO_D04.codeOf("Sport",n):n).filter(Boolean)))) &&
    (!selSubj || o.offerFormatCode === selSubj) &&
    (!q || o.title.toLowerCase().includes(q) || (o.desc||"").toLowerCase().includes(q))
  );
  if (sort === "cheap") list = [...list].sort((a,b) => (parseNumPrice(a.price) ?? Number.MAX_SAFE_INTEGER) - (parseNumPrice(b.price) ?? Number.MAX_SAFE_INTEGER));
  else if (sort === "exp") list = [...list].sort((a,b) => (parseNumPrice(b.price) ?? -1) - (parseNumPrice(a.price) ?? -1));
  else if (sort === "new") list = [...list].sort((a,b) => dateSortKey(b).localeCompare(dateSortKey(a)) || String(b.id).localeCompare(String(a.id)));
  else list = [...list].sort((a,b) => Number(!!(b.rsoBenefit && b.rsoBenefit.enabled)) - Number(!!(a.rsoBenefit && a.rsoBenefit.enabled)) || dateSortKey(b).localeCompare(dateSortKey(a)) || String(b.id).localeCompare(String(a.id)));

  const shown = list.slice(0, limit);
  const ac = [];
  if (orgFilter) { const co = getCompanyById(orgFilter); ac.push([`Компания: ${co ? co.name : orgFilter}`, "S.catOfferOrgId=null;render()"]); }
  if (f !== "ALL") ac.push([CAT_OFFER_META[f].lbl, "S.catOfferKind='ALL';render()"]);
  if (ow !== "ALL") ac.push([ow==="ORG"?"От компаний":"Личные", "S.catOfferOwner='ALL';render()"]);
  if (wf !== "ALL") ac.push([wf, "S.catOfferWf='ALL';render()"]);
  if (geo !== "ALL") ac.push([geo, "S.catOfferGeo='ALL';render()"]);
  if (withMedia) ac.push(["С презентацией или видео", "S.catOfferMedia=false;render()"]);
  if (onlyRso) ac.push(["★ Условия для РСО", "S.catOfferRsoOnly=false;render()"]);
  selInd.forEach(x => ac.push([x, `toggleMselVal('catOfferInd','${esc(x)}')`]));
  selSpec.forEach(x => ac.push([x, `toggleMselVal('catOfferSpec','${esc(x)}')`]));
  selAud.forEach(x => ac.push([x, `toggleMselVal('catOfferAud','${esc(x)}')`]));

  return `<div class="stack">
    <section class="cat-hero">
      <div>
        <h1>Каталог предложений <span style="opacity:.7;font-size:18px">(${base.length})</span></h1>
        <p>Услуги, спонсорский инвентарь, экспертиза, инициативы, инвестиции и франшизы от проверенных участников и компаний РСО.</p>
      </div>
      <div class="flex"><a class="btn btn-red" href="lk/index.html?tab=offers">+ Разместить предложение</a></div>
    </section>

    <div class="cat-layout">
      <aside class="flt-side">
        <div class="flt-sec">
          <div class="flt-lbl">Поиск</div>
          <input type="text" placeholder="Название, описание…" value="${esc(S.catOfferQ||"")}" oninput="S.catOfferQ=this.value;S.catOfferLimit=12;render()">
        </div>
        <div class="flt-sec">
          <button type="button" class="flt-benefit-btn ${onlyRso?"active":""}" onclick="S.catOfferRsoOnly=!S.catOfferRsoOnly;render()">
            <span>★ Условия для РСО</span>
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
            <label class="flt-chk" onclick="S.catOfferKind='ALL';render()"><span class="flt-chk-l"><input type="radio" ${f==="ALL"?"checked":""} readonly> Все типы</span><span class="flt-chk-n">${base.length}</span></label>
            ${Object.entries(CAT_OFFER_META).map(([k,m])=>`<label class="flt-chk" onclick="S.catOfferKind='${k}';render()"><span class="flt-chk-l"><input type="radio" ${f===k?"checked":""} readonly> ${esc(m.lbl)}</span><span class="flt-chk-n">${base.filter(x=>x.kind===k).length}</span></label>`).join("")}
          </div>
        </div>
        <div class="flt-sec">
          <div class="flt-lbl">Отрасли и спорт</div>
          ${renderMultiSelect("oi", "Отрасли", "catOfferInd", DICTS.categoryGroups)}
          ${renderMultiSelect("osp", "Виды спорта", "catOfferSport", window.RSO_D04 ? RSO_D04.grouped("Sport").map(g=>({group:g.group,items:g.items.map(x=>x.name)})) : [])}
        </div>
        <details class="flt-more" ${(selSpec.length||selAud.length||selDir.length||selSubj||wf!=="ALL"||geo!=="ALL"||withMedia)?"open":""}>
          <summary><span>Ещё фильтры</span><span class="small">${[selSpec.length,selAud.length,selDir.length,selSubj?1:0,wf!=="ALL"?1:0,geo!=="ALL"?1:0,withMedia?1:0].reduce((a,b)=>a+b,0) || "▾"}</span></summary>
          <div class="flt-more-body">
            ${renderMultiSelect("os", "Специализации (экспертиза)", "catOfferSpec", DICTS.specGroups)}
            ${renderMultiSelect("oa", "Для кого", "catOfferAud", audGroups)}
            ${renderMultiSelect("od", "Направления спорта", "catOfferDir", DICTS.directionGroups)}
            ${window.RSO_D04 ? `<select onchange="S.catOfferSubj=this.value;render()"><option value="">Любой товар или услуга</option>${RSO_D04.serviceSubjectMenu().map(e=>e.kind==="group"?`<optgroup label="${esc(e.label)}">${e.items.map(it=>`<option value="${esc(it.code)}" ${selSubj===it.code?"selected":""}>${esc(it.name)}</option>`).join("")}</optgroup>`:`<option value="${esc(e.item.code)}" ${selSubj===e.item.code?"selected":""}>${esc(e.item.name)}</option>`).join("")}</select>` : ""}
            <select onchange="S.catOfferWf=this.value;render()"><option value="ALL">Любой формат работы</option>${WF_FILTER_OPTS.map(x=>`<option ${wf===x?"selected":""}>${x}</option>`).join("")}</select>
            <select onchange="S.catOfferGeo=this.value;render()"><option value="ALL">Любая география</option>${GEO_FILTER_OPTS.map(x=>`<option ${geo===x?"selected":""}>${x}</option>`).join("")}</select>
            <label class="flt-chk"><span class="flt-chk-l"><input type="checkbox" ${withMedia?"checked":""} onchange="S.catOfferMedia=this.checked;render()"> С презентацией или видео</span></label>
          </div>
        </details>
        <button type="button" class="btn btn-sm" onclick="S.catOfferKind='ALL';S.catOfferOwner='ALL';S.catOfferOrgId=null;S.catOfferWf='ALL';S.catOfferGeo='ALL';S.catOfferMedia=false;S.catOfferInd=[];S.catOfferSpec=[];S.catOfferAud=[];S.catOfferDir=[];S.catOfferSport=[];S.catOfferSubj='';S.catOfferQ='';S.catOfferSort='new';S.catOfferLimit=12;window._openMsel=null;render()">Сбросить все фильтры</button>
        ${(() => {
          const openReqs = getCatalogRequests().filter(r => r.status === "APPROVED").slice(0, 3);
          if (!openReqs.length) return "";
          return `<div class="flt-sec">
            <div class="row"><div class="flt-lbl">Открытые запросы</div><a class="small" href="#/requests">Все →</a></div>
            <div class="stack-sm" style="gap:6px">${openReqs.map(r => `<a href="#/requests/${esc(r.id)}" class="rel-item">
              <b>${esc(r.title)}</b>
              <div class="rel-meta"><span>${esc((CAT_REQ_META[r.reqType]||{}).lbl||r.reqType)}</span><b style="color:var(--navy)">${esc(r.budget)}</b></div>
            </a>`).join("")}</div>
          </div>`;
        })()}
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
        ${shown.length ? (view === "list" ? `<div class="stack-sm">${shown.map(o => {
          const km = CAT_OFFER_META[o.kind] || CAT_OFFER_META.expert_offer, isOrg = o.ownerType === "ORG", m = o.media || {}, rb = (o.rsoBenefit && o.rsoBenefit.enabled) ? o.rsoBenefit : null;
          return `<a href="#/offers/${esc(o.id)}" class="req-item" style="border-left-color:${rb?"#f59e0b":km.color};${rb?"background:#fffdf7;border-color:#fde68a;":""}color:var(--ink)">
            <div class="req-cover" style="background:${m.photo?"#0f172a":km.grad}">${m.photo ? `<img src="${esc(m.photo)}" alt="">` : `<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,.94)" stroke-width="1.8">${km.svg}</svg>`}</div>
            <div style="min-width:0;flex:1;display:grid;gap:6px">
              <div class="row"><div class="flex"><span class="badge ${isOrg?"b-navy":""}">${isOrg?esc(o.ownerOrgName):"Личное · "+esc(fullName(S.user))}</span><span class="badge ${km.badge}">${esc(km.lbl)}</span>${rb?`<span class="rso-benefit-pill">★ ${esc(rb.badge||"Условия для РСО")}</span>`:""}${o.kpiText?`<span class="badge b-ok">${esc(o.kpiText)}</span>`:""}</div><b class="offer-price num">${esc(o.price)}</b></div>
              <div style="font-weight:700;font-size:15.5px">${esc(o.title)}</div>
              <div class="small" style="color:#475569">${esc(o.desc||"")}</div>
              <div class="row"><div class="chips">${(o.segments||[]).slice(0,1).map(x=>`<span class="tag-soft">${esc(x)}</span>`).join("")}${m.docName?`<span class="badge">${esc(RSO_RULES.fileExtBadge(m.docName))}</span>`:""}${m.videoUrl?`<span class="badge">Видео</span>`:""}<span class="small">${esc(o.geo||"Не указана")}${o.deadline?` · ${esc(fmtRuDateDetail(o.deadline))}`:""}</span></div><span class="btn btn-sm btn-primary">Подробнее →</span></div>
            </div>
          </a>`;
        }).join("")}</div>` : `<div class="cat-grid-2">${shown.map(o => {
          const km = CAT_OFFER_META[o.kind] || CAT_OFFER_META.expert_offer, isOrg = o.ownerType === "ORG", m = o.media || {}, rb = (o.rsoBenefit && o.rsoBenefit.enabled) ? o.rsoBenefit : null;
          return `<a href="#/offers/${esc(o.id)}" class="cat-card ${rb?"has-rso-benefit":""}" style="color:var(--ink)">
            <div class="cat-cover" style="background:${m.photo?"#0f172a":km.grad}">
              ${m.photo ? `<img src="${esc(m.photo)}" alt="">` : `<svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,.92)" stroke-width="1.7">${km.svg}</svg>`}
              <span class="cat-cover-kind badge" style="background:rgba(255,255,255,.94);color:#0f172a">${esc(km.lbl)}</span>
              ${rb ? `<span class="rso-benefit-pill" style="position:absolute;right:10px;top:10px;box-shadow:0 4px 12px rgba(0,0,0,.18)">★ ${esc(rb.badge || "Условия РСО")}</span>` : ""}
              <span class="cat-cover-price">${esc(o.price)}</span>
            </div>
            <div class="cat-body">
              <div class="flex" style="gap:5px"><span class="badge ${isOrg?"b-navy":""}">${isOrg?esc(o.ownerOrgName):"Личное · "+esc(fullName(S.user))}</span>${o.kpiText?`<span class="badge b-ok">${esc(o.kpiText)}</span>`:""}</div>
              <div class="cat-title">${esc(o.title)}</div>
              <div class="cat-desc">${esc(o.desc)}</div>
              ${rb ? `<div class="rso-benefit-strip"><b>★ ${rb.scope==="MEMBER"?"Членам РСО":"Участникам РСО"}:</b> <span>${esc(rb.specialPrice ? rb.specialPrice + " · " : "")}${esc(rb.badge)}</span></div>` : ""}
              <div class="chips">${(o.segments||[]).slice(0,1).map(x=>`<span class="tag-soft">${esc(x)}</span>`).join("")}${m.docName?`<span class="badge">${esc(RSO_RULES.fileExtBadge(m.docName))}</span>`:""}${m.videoUrl?`<span class="badge">Видео</span>`:""}</div>
            </div>
            <div class="cat-foot"><span class="small">${esc(o.geo||"Не указана")}${o.deadline?` · ${esc(RSO_RULES.fmtRuDate(o.deadline))}`:""}</span><span class="btn btn-sm btn-primary">Подробнее →</span></div>
          </a>`;
        }).join("")}</div>`) : `<div class="notice">Ничего не найдено — попробуйте сбросить фильтры.</div>`}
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
  const f = S.catReqKind || "ALL", ow = S.catReqOwner || "ALL", st = S.catReqStatus || "ALL", wf = S.catReqWf || "ALL", geo = S.catReqGeo || "ALL", sort = S.catReqSort || "new", view = S.catReqView || "grid", withDoc = !!S.catReqDoc, q = (S.catReqQ || "").trim().toLowerCase();
  const limit = S.catReqLimit || 12;
  const selInd = S.catReqInd || [], selSpec = S.catReqSpec || [], selDir = S.catReqDir || [], selSport = S.catReqSport || [], selSubj = S.catReqSubj || "";
  let list = reqs.filter(r =>
    (f === "ALL" || r.reqType === f) && (ow === "ALL" || (r.ownerType || "USER") === ow) &&
    (st === "ALL" || r.status === st) &&
    (wf === "ALL" || (r.workFormat || "Онлайн и офлайн") === wf) &&
    (geo === "ALL" || String(r.geo || r.mode || "").includes(geo)) &&
    matchAny(r.segments, selInd) && matchAny(r.specs, selSpec) &&
    (!selDir.length || selDir.some(n => (r.directionCodes||[]).includes(window.RSO_D04?RSO_D04.codeOf("SportDirection",n):n))) &&
    (!selSport.length || (window.RSO_RULES && RSO_RULES.matchesSportFilter(r, selSport.map(n=>window.RSO_D04?RSO_D04.codeOf("Sport",n):n).filter(Boolean)))) &&
    (!selSubj || (r.reqType === "procurement_rfq" && r.subjectCode === selSubj)) &&
    (!withDoc || (r.media && ((Array.isArray(r.media.files) && r.media.files.length) || r.media.docName))) &&
    (!q || r.title.toLowerCase().includes(q) || (r.desc||"").toLowerCase().includes(q))
  );
  if (sort === "resp") list = [...list].sort((a,b) => (b.responsesCnt||0) - (a.responsesCnt||0));
  else if (sort === "budget") list = [...list].sort((a,b) => (parseNumPrice(b.budget) ?? -1) - (parseNumPrice(a.budget) ?? -1));
  else list = [...list].sort((a,b) => dateSortKey(b).localeCompare(dateSortKey(a)) || String(b.id).localeCompare(String(a.id)));

  const shown = list.slice(0, limit);
  const ac = [];
  if (f !== "ALL") ac.push([CAT_REQ_META[f].lbl, "S.catReqKind='ALL';render()"]);
  if (st !== "ALL") ac.push([st==="COMPLETED"?"Приём завершён":"Опубликовано", "S.catReqStatus='ALL';render()"]);
  if (ow !== "ALL") ac.push([ow==="ORG"?"От компаний":"Личные", "S.catReqOwner='ALL';render()"]);
  if (wf !== "ALL") ac.push([wf, "S.catReqWf='ALL';render()"]);
  if (geo !== "ALL") ac.push([geo, "S.catReqGeo='ALL';render()"]);
  if (withDoc) ac.push(["Только с ТЗ", "S.catReqDoc=false;render()"]);
  selInd.forEach(x => ac.push([x, `toggleMselVal('catReqInd','${esc(x)}')`]));
  selSpec.forEach(x => ac.push([x, `toggleMselVal('catReqSpec','${esc(x)}')`]));
  selDir.forEach(x => ac.push([x, `toggleMselVal('catReqDir','${esc(x)}')`]));
  selSport.forEach(x => ac.push([x, `toggleMselVal('catReqSport','${esc(x)}')`]));
  if (selSubj && window.RSO_D04) ac.push([RSO_D04.nameOf("OfferFormat", selSubj), "S.catReqSubj='';render()"]);

  return `<div class="stack">
    <section class="cat-hero" style="background:linear-gradient(125deg,#0d2158 0%,#16337f 66%,#047857 100%)">
      <div>
        <h1>Тендеры и запросы <span style="opacity:.7;font-size:18px">(${reqs.length})</span></h1>
        <p>Закупки, брифы брендов, гранты, вакансии и инвестиционные запросы участников РСО.</p>
      </div>
      <div class="flex"><a class="btn btn-red" href="lk/index.html?tab=requests">+ Разместить запрос</a></div>
    </section>

    <div class="cat-layout">
      <aside class="flt-side">
        <div class="flt-sec">
          <div class="flt-lbl">Поиск</div>
          <input type="text" placeholder="Задача, требования…" value="${esc(S.catReqQ||"")}" oninput="S.catReqQ=this.value;S.catReqLimit=12;render()">
        </div>
        <div class="flt-sec">
          <div class="flt-lbl">Статус</div>
          <div class="chips">${[["ALL","Все"],["APPROVED","Опубликовано"],["COMPLETED","Завершено"]].map(([k,l])=>`<button type="button" class="chip chip-btn ${st===k?"active":""}" onclick="S.catReqStatus='${k}';render()">${l}</button>`).join("")}</div>
        </div>
        <div class="flt-sec">
          <div class="flt-lbl">Тип задачи</div>
          <div class="flt-checks">
            <label class="flt-chk" onclick="S.catReqKind='ALL';render()"><span class="flt-chk-l"><input type="radio" ${f==="ALL"?"checked":""} readonly> Все типы</span><span class="flt-chk-n">${reqs.length}</span></label>
            ${Object.entries(CAT_REQ_META).map(([k,m])=>`<label class="flt-chk" onclick="S.catReqKind='${k}';render()"><span class="flt-chk-l"><input type="radio" ${f===k?"checked":""} readonly> ${esc(m.lbl)}</span><span class="flt-chk-n">${reqs.filter(x=>x.reqType===k).length}</span></label>`).join("")}
          </div>
        </div>
        <div class="flt-sec">
          <div class="flt-lbl">Отрасль и география</div>
          ${renderMultiSelect("ri", "Отрасли", "catReqInd", DICTS.categoryGroups)}
          <select onchange="S.catReqGeo=this.value;render()"><option value="ALL">Любая география</option>${GEO_FILTER_OPTS.map(x=>`<option ${geo===x?"selected":""}>${x}</option>`).join("")}</select>
        </div>
        <details class="flt-more" ${(selSport.length||selSpec.length||selDir.length||selSubj||wf!=="ALL"||withDoc||ow!=="ALL")?"open":""}>
          <summary><span>Ещё фильтры</span><span class="small">${[selSport.length,selSpec.length,selDir.length,selSubj?1:0,wf!=="ALL"?1:0,withDoc?1:0,ow!=="ALL"?1:0].reduce((a,b)=>a+b,0) || "▾"}</span></summary>
          <div class="flt-more-body">
            ${renderMultiSelect("rsp", "Виды спорта", "catReqSport", window.RSO_D04 ? RSO_D04.grouped("Sport").map(g=>({group:g.group,items:g.items.map(x=>x.name)})) : [])}
            ${renderMultiSelect("rs", "Специализации (вакансии)", "catReqSpec", DICTS.specGroups)}
            ${renderMultiSelect("rd", "Направления спорта", "catReqDir", DICTS.directionGroups)}
            ${window.RSO_D04 ? `<select onchange="S.catReqSubj=this.value;render()"><option value="">Любой предмет закупки</option>${RSO_D04.serviceSubjectMenu().map(e=>e.kind==="group"?`<optgroup label="${esc(e.label)}">${e.items.map(it=>`<option value="${esc(it.code)}" ${selSubj===it.code?"selected":""}>${esc(it.name)}</option>`).join("")}</optgroup>`:`<option value="${esc(e.item.code)}" ${selSubj===e.item.code?"selected":""}>${esc(e.item.name)}</option>`).join("")}</select>` : ""}
            <select onchange="S.catReqWf=this.value;render()"><option value="ALL">Любой формат работы</option>${WF_FILTER_OPTS.map(x=>`<option ${wf===x?"selected":""}>${x}</option>`).join("")}</select>
            <label class="flt-chk"><span class="flt-chk-l"><input type="checkbox" ${withDoc?"checked":""} onchange="S.catReqDoc=this.checked;render()"> Только с файлами ТЗ</span></label>
            <div class="chips">${[["ALL","Все"],["USER","Личные"],["ORG","Компании"]].map(([k,l])=>`<button type="button" class="chip chip-btn ${ow===k?"active":""}" onclick="S.catReqOwner='${k}';render()">${l}</button>`).join("")}</div>
          </div>
        </details>
        <button type="button" class="btn btn-sm" onclick="S.catReqKind='ALL';S.catReqOwner='ALL';S.catReqInd=[];S.catReqSpec=[];S.catReqDir=[];S.catReqSport=[];S.catReqSubj='';S.catReqStatus='ALL';S.catReqWf='ALL';S.catReqGeo='ALL';S.catReqDoc=false;S.catReqQ='';S.catReqSort='new';S.catReqLimit=12;window._openMsel=null;render()">Сбросить все фильтры</button>
        ${(() => {
          const topOffers = (S.user.offers || []).filter(o => RSO_RULES.canViewOffer(o, "GUEST", 0, {})).slice(0, 3);
          if (!topOffers.length) return "";
          return `<div class="flt-sec">
            <div class="row"><div class="flt-lbl">Предложения рынка</div><a class="small" href="#/offers">Все →</a></div>
            <div class="stack-sm" style="gap:6px">${topOffers.map(o => `<a href="#/offers/${esc(o.id)}" class="rel-item">
              <b>${esc(o.title)}</b>
              <div class="rel-meta"><span>${esc((CAT_OFFER_META[o.kind]||{}).lbl||o.kind)}</span><b style="color:var(--navy)">${esc(o.price)}</b></div>
            </a>`).join("")}</div>
          </div>`;
        })()}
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
              <option value="resp" ${sort==="resp"?"selected":""}>Больше откликов</option>
              <option value="budget" ${sort==="budget"?"selected":""}>Крупный бюджет</option>
            </select>
          </div>
        </div>
        ${activeChipsHtml(ac)}
        ${shown.length ? (view === "grid" ? `<div class="cat-grid-2">${shown.map(r => {
          const rm = CAT_REQ_META[r.reqType] || CAT_REQ_META.procurement_rfq, isOrg = r.ownerType === "ORG", m = r.media || {};
          const docCnt = (Array.isArray(m.files) ? m.files.length : 0) || (m.docName ? 1 : 0);
          const firstPh = (Array.isArray(m.photos) && m.photos[0] && m.photos[0].data) || m.photo || "";
          return `<a href="#/requests/${esc(r.id)}" class="cat-card" style="color:var(--ink);${r.status==="COMPLETED"?"opacity:.88":""}">
            <div class="cat-cover" style="background:${firstPh?"#0f172a":rm.grad}">
              ${firstPh ? `<img src="${esc(firstPh)}" alt="">` : `<svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,.92)" stroke-width="1.7">${rm.svg}</svg>`}
              <span class="cat-cover-kind badge" style="background:rgba(255,255,255,.94);color:#0f172a">${esc(rm.lbl)}</span>
              <span class="cat-cover-price">${esc(r.budget)}</span>
            </div>
            <div class="cat-body">
              <div class="flex" style="gap:5px"><span class="badge ${isOrg && (S.pvRole!=="GUEST" || r.showCustomerToGuests)?"b-navy":""}">${S.pvRole==="GUEST" && !r.showCustomerToGuests ? "Заказчик скрыт" : (isOrg?esc(r.ownerOrgName):"Личное")}</span>${reqStatusBadge(r.status)}</div>
              <div class="cat-title">${esc(r.title)}</div>
              <div class="cat-desc">${esc(r.desc||"")}</div>
              <div class="chips">${S.pvRole!=="GUEST"?`<span class="badge b-info">Откликов: ${r.responsesCnt||0}</span>`:""}${docCnt?`<span class="badge">ТЗ: ${docCnt}</span>`:""}${(r.segments||[]).slice(0,1).map(x=>`<span class="tag-soft">${esc(x)}</span>`).join("")}</div>
            </div>
            <div class="cat-foot"><span class="small">${esc(r.geo||"Не указана")}${r.deadline?` · ${esc(RSO_RULES.fmtRuDate(r.deadline))}`:""}</span><span class="btn btn-sm ${r.status==="COMPLETED"?"":"btn-primary"}">${r.status==="COMPLETED"?"Открыть итог":"Открыть →"}</span></div>
          </a>`;
        }).join("")}</div>` : `<div class="stack-sm">${shown.map(r => {
          const rm = CAT_REQ_META[r.reqType] || CAT_REQ_META.procurement_rfq, isOrg = r.ownerType === "ORG", m = r.media || {};
          const docCnt = (Array.isArray(m.files) ? m.files.length : 0) || (m.docName ? 1 : 0);
          const firstPh = (Array.isArray(m.photos) && m.photos[0] && m.photos[0].data) || m.photo || "";
          return `<a href="#/requests/${esc(r.id)}" class="req-item" style="border-left-color:${rm.color};color:var(--ink);${r.status==="COMPLETED"?"opacity:.86":""}">
            <div class="req-cover" style="background:${firstPh?"#0f172a":rm.grad}">${firstPh ? `<img src="${esc(firstPh)}" alt="">` : `<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,.94)" stroke-width="1.8">${rm.svg}</svg>`}</div>
            <div style="min-width:0;flex:1;display:grid;gap:6px">
              <div class="row"><div class="flex"><span class="badge ${isOrg && (S.pvRole!=="GUEST" || r.showCustomerToGuests)?"b-navy":""}">${S.pvRole==="GUEST" && !r.showCustomerToGuests ? "Заказчик скрыт" : (isOrg?esc(r.ownerOrgName):"Личное")}</span><span class="badge ${rm.badge}">${esc(rm.lbl)}</span>${reqStatusBadge(r.status)}</div><b class="offer-price num">${esc(r.budget)}</b></div>
              <div style="font-weight:700;font-size:15.5px">${esc(r.title)}</div>
              <div class="small" style="color:#475569">${esc(r.desc||"")}</div>
              <div class="row"><div class="chips">${S.pvRole!=="GUEST"?`<span class="badge b-info">Откликов: ${r.responsesCnt||0}</span>`:""}${docCnt?`<span class="badge">Файлов ТЗ: ${docCnt}</span>`:""}${r.deadline?`<span class="small">${esc(fmtRuDateDetail(r.deadline))}</span>`:""}<span class="small">· ${esc(r.geo||"Не указана")}</span></div><span class="btn btn-sm ${r.status==="COMPLETED"?"":"btn-primary"}">${r.status==="COMPLETED"?"Открыть итог":"Открыть →"}</span></div>
            </div>
          </a>`;
        }).join("")}</div>`) : `<div class="notice">Запросов по выбранному фильтру нет.</div>`}
        ${list.length > shown.length ? `<div style="text-align:center;margin-top:8px"><button type="button" class="btn" onclick="S.catReqLimit=(S.catReqLimit||12)+12;render()">Показать ещё (${list.length - shown.length})</button></div>` : ""}
      </div>
    </div>
  </div>`;
}
