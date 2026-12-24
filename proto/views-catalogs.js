// Audit-grade catalog pages #/offers and #/requests (sticky filter sidebar + active filter chips + clickable detail cards)
const CAT_OFFER_META = {
  expert_offer: { lbl: "Экспертиза", badge: "b-info", color: "#2563eb", grad: "linear-gradient(135deg,#1d4ed8,#60a5fa)", svg: "<path d='M12 14a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v5a3 3 0 0 0 3 3Z'/><path d='M19 11a7 7 0 0 1-14 0M12 18v3'/>" },
  sponsor_inventory: { lbl: "Спонсорство", badge: "b-err", color: "#e31e24", grad: "linear-gradient(135deg,#b91c1c,#fb7185)", svg: "<path d='M3 11v2a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1Z'/><path d='M15 9a5 5 0 0 1 0 6M18 6a9 9 0 0 1 0 12'/>" },
  project_initiative: { lbl: "Проект / НКО", badge: "b-ok", color: "#059669", grad: "linear-gradient(135deg,#047857,#34d399)", svg: "<path d='M12 21s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.5-7 10-7 10Z'/>" },
  service_product: { lbl: "Услуга / IT", badge: "b-navy", color: "#12367c", grad: "linear-gradient(135deg,#0f2c66,#3b82f6)", svg: "<rect x='3' y='4' width='18' height='14' rx='2'/><path d='M8 21h8M12 18v3'/>" },
  investment_deal: { lbl: "Инвестиции", badge: "b-warn", color: "#b45309", grad: "linear-gradient(135deg,#92400e,#fbbf24)", svg: "<path d='M4 19h16M7 15l4-4 3 3 5-6'/>" },
  franchise: { lbl: "Франшиза", badge: "b-info", color: "#7c3aed", grad: "linear-gradient(135deg,#5b21b6,#a78bfa)", svg: "<rect x='3' y='3' width='7' height='7' rx='1'/><rect x='14' y='3' width='7' height='7' rx='1'/><rect x='14' y='14' width='7' height='7' rx='1'/><path d='M10 6.5h4M17.5 10v4'/>" }
};
const CAT_REQ_META = {
  procurement_rfq: { lbl: "Закупка / тендер", badge: "b-navy", color: "#12367c", grad: "linear-gradient(135deg,#12367c,#3b82f6)", svg: "<path d='M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2'/><rect x='9' y='3' width='6' height='4' rx='1'/><path d='M9 12h6M9 16h4'/>" },
  sponsorship_brief: { lbl: "Бриф бренда", badge: "b-err", color: "#e31e24", grad: "linear-gradient(135deg,#b91c1c,#f87171)", svg: "<circle cx='12' cy='12' r='9'/><circle cx='12' cy='12' r='5'/><circle cx='12' cy='12' r='1.5'/>" },
  grant_call: { lbl: "Грант / конкурс", badge: "b-ok", color: "#059669", grad: "linear-gradient(135deg,#047857,#34d399)", svg: "<path d='M12 3l3 6 6 .8-4.5 4.2 1.1 6L12 17l-5.6 3 1.1-6L3 9.8 9 9l3-6Z'/>" },
  job_vacancy: { lbl: "Вакансия / эксперт", badge: "b-warn", color: "#b45309", grad: "linear-gradient(135deg,#92400e,#f59e0b)", svg: "<circle cx='12' cy='8' r='4'/><path d='M4 20c1.5-4 5-6 8-6s6.5 2 8 6'/>" },
  investor_mandate: { lbl: "Инвест-запрос", badge: "b-info", color: "#7c3aed", grad: "linear-gradient(135deg,#5b21b6,#a78bfa)", svg: "<path d='M4 19h16M7 15l4-4 3 3 5-6'/>" }
};
const parseNumPrice = s => { const m = String(s||"").replace(/\s+/g,"").match(/\d+/); return m ? Number(m[0]) : 0; };
const matchAny = (arr, sel) => !sel.length || sel.some(x => (arr || []).includes(x));
const GEO_FILTER_OPTS = ["Вся Россия", "РФ и СНГ", "Москва", "Санкт-Петербург", "Сочи", "Казань"];
const WF_FILTER_OPTS = ["Онлайн", "Офлайн", "Онлайн и офлайн"];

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
function reqStatusBadge(st) { return st === "COMPLETED" ? `<span class="badge">Завершено</span>` : `<span class="badge b-ok">Опубликовано</span>`; }
function activeChipsHtml(list) {
  if (!list.length) return "";
  return `<div class="active-filters">${list.map(([lbl, fn]) => `<span class="af-chip">${esc(lbl)}<button type="button" onclick="${fn}">×</button></span>`).join("")}</div>`;
}
function getCatalogRequests() {
  const src = Array.isArray(S.user.requests) ? S.user.requests : [];
  return src.filter(r => r.status === "APPROVED" || r.status === "COMPLETED");
}

function renderOffersCatalog() {
  const f = S.catOfferKind || "ALL", ow = S.catOfferOwner || "ALL", wf = S.catOfferWf || "ALL", geo = S.catOfferGeo || "ALL", sort = S.catOfferSort || "new", view = S.catOfferView || "grid", withMedia = !!S.catOfferMedia, q = (S.catOfferQ || "").trim().toLowerCase();
  const selInd = S.catOfferInd || [], selSpec = S.catOfferSpec || [], selAud = S.catOfferAud || [];
  const audGroups = [{ group: "Для кого", items: OFFER_DICTS.targetAudiences }];
  const base = S.user.offers.filter(o => o.status === "APPROVED");
  let list = base.filter(o =>
    (f === "ALL" || o.kind === f) && (ow === "ALL" || (o.ownerType || "USER") === ow) &&
    (wf === "ALL" || (o.workFormat || "Онлайн и офлайн") === wf) &&
    (geo === "ALL" || String(o.geo || o.mode || "").includes(geo)) &&
    (!withMedia || (o.media && (o.media.docName || o.media.videoUrl || o.media.photo))) &&
    matchAny(o.segments || o.niches, selInd) && matchAny(o.specs, selSpec) && matchAny(o.audience, selAud) &&
    (!q || o.title.toLowerCase().includes(q) || (o.desc||"").toLowerCase().includes(q))
  );
  if (sort === "cheap") list = [...list].sort((a,b) => parseNumPrice(a.price) - parseNumPrice(b.price));
  if (sort === "exp") list = [...list].sort((a,b) => parseNumPrice(b.price) - parseNumPrice(a.price));

  const ac = [];
  if (f !== "ALL") ac.push([CAT_OFFER_META[f].lbl, "S.catOfferKind='ALL';render()"]);
  if (ow !== "ALL") ac.push([ow==="ORG"?"От компаний":"Личные", "S.catOfferOwner='ALL';render()"]);
  if (wf !== "ALL") ac.push([wf, "S.catOfferWf='ALL';render()"]);
  if (geo !== "ALL") ac.push([geo, "S.catOfferGeo='ALL';render()"]);
  selInd.forEach(x => ac.push([x, `toggleMselVal('catOfferInd','${esc(x)}')`]));
  selSpec.forEach(x => ac.push([x, `toggleMselVal('catOfferSpec','${esc(x)}')`]));
  selAud.forEach(x => ac.push([x, `toggleMselVal('catOfferAud','${esc(x)}')`]));

  return `<div class="stack">
    <section class="cat-hero">
      <div>
        <h1>Каталог предложений <span style="opacity:.7;font-size:18px">(${base.length})</span></h1>
        <p>Услуги, спонсорский инвентарь, экспертиза, проекты НКО, инвестиции и франшизы от проверенных участников и компаний РСО.</p>
      </div>
      <div class="flex"><button class="btn btn-red" onclick="location.href='lk/index.html?tab=offers'">+ Разместить предложение</button></div>
    </section>

    <div class="cat-layout">
      <aside class="flt-side">
        <div class="flt-sec">
          <div class="flt-lbl">Поиск</div>
          <input type="text" placeholder="Название, описание…" value="${esc(S.catOfferQ||"")}" oninput="S.catOfferQ=this.value;render()">
        </div>
        <div class="flt-sec">
          <div class="flt-lbl">Источник</div>
          <div class="chips">${[["ALL","Все"],["USER","Личные"],["ORG","Компании"]].map(([k,l])=>`<button class="chip chip-btn ${ow===k?"active":""}" onclick="S.catOfferOwner='${k}';render()">${l}</button>`).join("")}</div>
        </div>
        <div class="flt-sec">
          <div class="flt-lbl">Тип предложения</div>
          <div class="flt-checks">
            <label class="flt-chk" onclick="S.catOfferKind='ALL';render()"><span class="flt-chk-l"><input type="radio" ${f==="ALL"?"checked":""} readonly> Все типы</span><span class="flt-chk-n">${base.length}</span></label>
            ${Object.entries(CAT_OFFER_META).map(([k,m])=>`<label class="flt-chk" onclick="S.catOfferKind='${k}';render()"><span class="flt-chk-l"><input type="radio" ${f===k?"checked":""} readonly> ${esc(m.lbl)}</span><span class="flt-chk-n">${base.filter(x=>x.kind===k).length}</span></label>`).join("")}
          </div>
        </div>
        <div class="flt-sec">
          <div class="flt-lbl">Справочники</div>
          ${renderMultiSelect("oi", "Отрасли", "catOfferInd", DICTS.categoryGroups)}
          ${renderMultiSelect("os", "Специализации", "catOfferSpec", DICTS.specGroups)}
          ${renderMultiSelect("oa", "Для кого", "catOfferAud", audGroups)}
        </div>
        <div class="flt-sec">
          <div class="flt-lbl">Формат и география</div>
          <select onchange="S.catOfferWf=this.value;render()"><option value="ALL">Любой формат</option>${WF_FILTER_OPTS.map(x=>`<option ${wf===x?"selected":""}>${x}</option>`).join("")}</select>
          <select onchange="S.catOfferGeo=this.value;render()"><option value="ALL">Любая география</option>${GEO_FILTER_OPTS.map(x=>`<option ${geo===x?"selected":""}>${x}</option>`).join("")}</select>
          <label class="flt-chk"><span class="flt-chk-l"><input type="checkbox" ${withMedia?"checked":""} onchange="S.catOfferMedia=this.checked;render()"> С презентацией или видео</span></label>
        </div>
        <button class="btn btn-sm" onclick="S.catOfferKind='ALL';S.catOfferOwner='ALL';S.catOfferWf='ALL';S.catOfferGeo='ALL';S.catOfferMedia=false;S.catOfferInd=[];S.catOfferSpec=[];S.catOfferAud=[];S.catOfferQ='';S.catOfferSort='new';window._openMsel=null;render()">Сбросить все фильтры</button>
      </aside>

      <div class="stack-sm">
        <div class="row">
          <span class="small">Найдено: <b>${list.length}</b></span>
          <div class="flex">
            <div class="view-tog">
              <button type="button" class="${view==="grid"?"active":""}" onclick="S.catOfferView='grid';render()">Плитка</button>
              <button type="button" class="${view==="list"?"active":""}" onclick="S.catOfferView='list';render()">Список</button>
            </div>
            <select class="inp-uni" style="width:auto;height:34px;font-size:12.5px" onchange="S.catOfferSort=this.value;render()">
              <option value="new" ${sort==="new"?"selected":""}>Сначала новые</option>
              <option value="cheap" ${sort==="cheap"?"selected":""}>Сначала дешевле</option>
              <option value="exp" ${sort==="exp"?"selected":""}>Сначала дороже</option>
            </select>
          </div>
        </div>
        ${activeChipsHtml(ac)}
        ${list.length ? (view === "list" ? `<div class="stack-sm">${list.map(o => {
          const km = CAT_OFFER_META[o.kind] || CAT_OFFER_META.expert_offer, isOrg = o.ownerType === "ORG", m = o.media || {};
          return `<article class="req-item cat-card-link" style="border-left-color:${km.color}" onclick="go('#/offers/${esc(o.id)}')">
            <div class="req-cover" style="background:${m.photo?"#0f172a":km.grad}">${m.photo ? `<img src="${esc(m.photo)}" alt="">` : `<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,.94)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${km.svg}</svg>`}</div>
            <div style="min-width:0;flex:1;display:grid;gap:6px">
              <div class="row"><div class="flex"><span class="badge ${isOrg?"b-navy":""}">${isOrg?esc(o.ownerOrgName):"Личное · "+esc(fullName(S.user))}</span><span class="badge ${km.badge}">${esc(km.lbl)}</span>${o.kpiText?`<span class="badge b-ok">${esc(o.kpiText)}</span>`:""}</div><b class="offer-price num">${esc(o.price)}</b></div>
              <div style="font-weight:700;font-size:15.5px;color:var(--ink)">${esc(o.title)}</div>
              <div class="small" style="color:#475569">${esc(o.desc||"")}</div>
              <div class="row"><div class="chips">${(o.segments||[]).slice(0,1).map(x=>`<span class="badge b-info">${esc(x)}</span>`).join("")}${m.docName?`<span class="badge">PDF</span>`:""}${m.videoUrl?`<span class="badge">Видео</span>`:""}<span class="small">${esc(o.geo||o.mode||o.format)}${o.deadline?` · ${esc(fmtRuDateDetail(o.deadline))}`:""}</span></div><span class="btn btn-sm btn-primary">Подробнее →</span></div>
            </div>
          </article>`;
        }).join("")}</div>` : `<div class="cat-grid-2">${list.map(o => {
          const km = CAT_OFFER_META[o.kind] || CAT_OFFER_META.expert_offer, isOrg = o.ownerType === "ORG", m = o.media || {};
          return `<article class="cat-card cat-card-link" onclick="go('#/offers/${esc(o.id)}')">
            <div class="cat-cover" style="background:${m.photo?"#0f172a":km.grad}">
              ${m.photo ? `<img src="${esc(m.photo)}" alt="">` : `<svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,.92)" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${km.svg}</svg>`}
              <span class="cat-cover-kind badge" style="background:rgba(255,255,255,.94);color:#0f172a">${esc(km.lbl)}</span>
              <span class="cat-cover-price">${esc(o.price)}</span>
            </div>
            <div class="cat-body">
              <div class="flex" style="gap:5px"><span class="badge ${isOrg?"b-navy":""}">${isOrg?esc(o.ownerOrgName):"Личное · "+esc(fullName(S.user))}</span>${o.kpiText?`<span class="badge b-ok">${esc(o.kpiText)}</span>`:""}</div>
              <div class="cat-title">${esc(o.title)}</div>
              <div class="cat-desc">${esc(o.desc)}</div>
              <div class="chips">${(o.segments||[]).slice(0,1).map(x=>`<span class="badge b-info">${esc(x)}</span>`).join("")}${m.docName?`<span class="badge">PDF</span>`:""}${m.videoUrl?`<span class="badge">Видео</span>`:""}</div>
            </div>
            <div class="cat-foot"><span class="small">${esc(o.geo||o.mode||o.format)}${o.deadline?` · ${esc(fmtRuDateDetail(o.deadline))}`:""}</span><span class="btn btn-sm btn-primary">Подробнее →</span></div>
          </article>`;
        }).join("")}</div>`) : `<div class="notice">Ничего не найдено — попробуйте сбросить фильтры.</div>`}
      </div>
    </div>
  </div>`;
}

function renderRequestsCatalog() {
  const reqs = getCatalogRequests();
  const f = S.catReqKind || "ALL", ow = S.catReqOwner || "ALL", st = S.catReqStatus || "ALL", wf = S.catReqWf || "ALL", geo = S.catReqGeo || "ALL", sort = S.catReqSort || "new", view = S.catReqView || "grid", withDoc = !!S.catReqDoc, q = (S.catReqQ || "").trim().toLowerCase();
  const selInd = S.catReqInd || [], selSpec = S.catReqSpec || [], selAud = S.catReqAud || [];
  const audGroups = [{ group: "Для кого", items: OFFER_DICTS.targetAudiences }];
  let list = reqs.filter(r =>
    (f === "ALL" || r.reqType === f) && (ow === "ALL" || (r.ownerType || "USER") === ow) &&
    (st === "ALL" || r.status === st) &&
    (wf === "ALL" || (r.workFormat || "Онлайн и офлайн") === wf) &&
    (geo === "ALL" || String(r.geo || r.mode || "").includes(geo)) &&
    matchAny(r.segments, selInd) && matchAny(r.specs, selSpec) && matchAny(r.audience, selAud) &&
    (!withDoc || (r.media && ((Array.isArray(r.media.files) && r.media.files.length) || r.media.docName))) &&
    (!q || r.title.toLowerCase().includes(q) || (r.desc||"").toLowerCase().includes(q))
  );
  if (sort === "resp") list = [...list].sort((a,b) => (b.responsesCnt||0) - (a.responsesCnt||0));
  if (sort === "budget") list = [...list].sort((a,b) => parseNumPrice(b.budget) - parseNumPrice(a.budget));

  const ac = [];
  if (f !== "ALL") ac.push([CAT_REQ_META[f].lbl, "S.catReqKind='ALL';render()"]);
  if (st !== "ALL") ac.push([st==="COMPLETED"?"Завершено":"Опубликовано", "S.catReqStatus='ALL';render()"]);
  if (ow !== "ALL") ac.push([ow==="ORG"?"От компаний":"Личные", "S.catReqOwner='ALL';render()"]);
  if (wf !== "ALL") ac.push([wf, "S.catReqWf='ALL';render()"]);
  if (geo !== "ALL") ac.push([geo, "S.catReqGeo='ALL';render()"]);
  if (withDoc) ac.push(["Только с ТЗ", "S.catReqDoc=false;render()"]);
  selInd.forEach(x => ac.push([x, `toggleMselVal('catReqInd','${esc(x)}')`]));
  selSpec.forEach(x => ac.push([x, `toggleMselVal('catReqSpec','${esc(x)}')`]));
  selAud.forEach(x => ac.push([x, `toggleMselVal('catReqAud','${esc(x)}')`]));

  return `<div class="stack">
    <section class="cat-hero" style="background:linear-gradient(125deg,#0f172a 0%,#12367c 68%,#0f766e 100%)">
      <div>
        <h1>Тендеры и запросы <span style="opacity:.7;font-size:18px">(${reqs.length})</span></h1>
        <p>Актуальные закупки, брифы брендов, гранты, вакансии и инвест-запросы. На витрине — только <b>Опубликованные</b> и <b>Завершённые</b>.</p>
      </div>
      <div class="flex"><button class="btn btn-red" onclick="location.href='lk/index.html?tab=requests'">+ Разместить запрос</button></div>
    </section>

    <div class="grid-3">
      <div class="kpi-card" onclick="S.catReqStatus='APPROVED';render()"><span class="small">Опубликовано</span><div class="kpi-v num">${reqs.filter(r=>r.status==="APPROVED").length}</div></div>
      <div class="kpi-card" onclick="S.catReqStatus='ALL';render()"><span class="small">Всего откликов</span><div class="kpi-v num">${reqs.reduce((s,r)=>s+(r.responsesCnt||0),0)}</div></div>
      <div class="kpi-card" onclick="S.catReqStatus='COMPLETED';render()"><span class="small">Завершено</span><div class="kpi-v num">${reqs.filter(r=>r.status==="COMPLETED").length}</div></div>
    </div>

    <div class="cat-layout">
      <aside class="flt-side">
        <div class="flt-sec">
          <div class="flt-lbl">Поиск</div>
          <input type="text" placeholder="Задача, требования…" value="${esc(S.catReqQ||"")}" oninput="S.catReqQ=this.value;render()">
        </div>
        <div class="flt-sec">
          <div class="flt-lbl">Статус</div>
          <div class="chips">${[["ALL","Все"],["APPROVED","Опубликовано"],["COMPLETED","Завершено"]].map(([k,l])=>`<button class="chip chip-btn ${st===k?"active":""}" onclick="S.catReqStatus='${k}';render()">${l}</button>`).join("")}</div>
        </div>
        <div class="flt-sec">
          <div class="flt-lbl">Тип задачи</div>
          <div class="flt-checks">
            <label class="flt-chk" onclick="S.catReqKind='ALL';render()"><span class="flt-chk-l"><input type="radio" ${f==="ALL"?"checked":""} readonly> Все типы</span><span class="flt-chk-n">${reqs.length}</span></label>
            ${Object.entries(CAT_REQ_META).map(([k,m])=>`<label class="flt-chk" onclick="S.catReqKind='${k}';render()"><span class="flt-chk-l"><input type="radio" ${f===k?"checked":""} readonly> ${esc(m.lbl)}</span><span class="flt-chk-n">${reqs.filter(x=>x.reqType===k).length}</span></label>`).join("")}
          </div>
        </div>
        <div class="flt-sec">
          <div class="flt-lbl">Справочники</div>
          ${renderMultiSelect("ri", "Отрасли", "catReqInd", DICTS.categoryGroups)}
          ${renderMultiSelect("rs", "Специализации", "catReqSpec", DICTS.specGroups)}
          ${renderMultiSelect("ra", "Для кого", "catReqAud", audGroups)}
        </div>
        <div class="flt-sec">
          <div class="flt-lbl">Формат, география и ТЗ</div>
          <select onchange="S.catReqWf=this.value;render()"><option value="ALL">Любой формат</option>${WF_FILTER_OPTS.map(x=>`<option ${wf===x?"selected":""}>${x}</option>`).join("")}</select>
          <select onchange="S.catReqGeo=this.value;render()"><option value="ALL">Любая география</option>${GEO_FILTER_OPTS.map(x=>`<option ${geo===x?"selected":""}>${x}</option>`).join("")}</select>
          <label class="flt-chk"><span class="flt-chk-l"><input type="checkbox" ${withDoc?"checked":""} onchange="S.catReqDoc=this.checked;render()"> Только с файлами ТЗ</span></label>
          <div class="chips" style="margin-top:4px">${[["ALL","Все"],["USER","Личные"],["ORG","Компании"]].map(([k,l])=>`<button class="chip chip-btn ${ow===k?"active":""}" onclick="S.catReqOwner='${k}';render()">${l}</button>`).join("")}</div>
        </div>
        <button class="btn btn-sm" onclick="S.catReqKind='ALL';S.catReqOwner='ALL';S.catReqInd=[];S.catReqSpec=[];S.catReqAud=[];S.catReqStatus='ALL';S.catReqWf='ALL';S.catReqGeo='ALL';S.catReqDoc=false;S.catReqQ='';S.catReqSort='new';window._openMsel=null;render()">Сбросить все фильтры</button>
      </aside>

      <div class="stack-sm">
        <div class="row">
          <span class="small">Найдено: <b>${list.length}</b></span>
          <div class="flex">
            <div class="view-tog">
              <button type="button" class="${view==="grid"?"active":""}" onclick="S.catReqView='grid';render()">Плитка</button>
              <button type="button" class="${view==="list"?"active":""}" onclick="S.catReqView='list';render()">Список</button>
            </div>
            <select class="inp-uni" style="width:auto;height:34px;font-size:12.5px" onchange="S.catReqSort=this.value;render()">
              <option value="new" ${sort==="new"?"selected":""}>Сначала новые</option>
              <option value="resp" ${sort==="resp"?"selected":""}>Больше откликов</option>
              <option value="budget" ${sort==="budget"?"selected":""}>Крупный бюджет</option>
            </select>
          </div>
        </div>
        ${activeChipsHtml(ac)}
        ${list.length ? (view === "grid" ? `<div class="cat-grid-2">${list.map(r => {
          const rm = CAT_REQ_META[r.reqType] || CAT_REQ_META.procurement_rfq, isOrg = r.ownerType === "ORG", m = r.media || {};
          const docCnt = (Array.isArray(m.files) ? m.files.length : 0) || (m.docName ? 1 : 0);
          const firstPh = (Array.isArray(m.photos) && m.photos[0] && m.photos[0].data) || m.photo || "";
          return `<article class="cat-card cat-card-link" style="${r.status==="COMPLETED"?"opacity:.86":""}" onclick="go('#/requests/${esc(r.id)}')">
            <div class="cat-cover" style="background:${firstPh?"#0f172a":rm.grad}">
              ${firstPh ? `<img src="${esc(firstPh)}" alt="">` : `<svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,.92)" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${rm.svg}</svg>`}
              <span class="cat-cover-kind badge" style="background:rgba(255,255,255,.94);color:#0f172a">${esc(rm.lbl)}</span>
              <span class="cat-cover-price">${esc(r.budget)}</span>
            </div>
            <div class="cat-body">
              <div class="flex" style="gap:5px"><span class="badge ${isOrg?"b-navy":""}">${isOrg?esc(r.ownerOrgName):"Личное · "+esc(fullName(S.user))}</span>${reqStatusBadge(r.status)}</div>
              <div class="cat-title">${esc(r.title)}</div>
              <div class="cat-desc">${esc(r.desc||"")}</div>
              <div class="chips"><span class="badge b-info">Откликов: ${r.responsesCnt||0}</span>${docCnt?`<span class="badge">ТЗ: ${docCnt}</span>`:""}${(r.segments||[]).slice(0,1).map(x=>`<span class="badge">${esc(x)}</span>`).join("")}</div>
            </div>
            <div class="cat-foot"><span class="small">${esc(r.geo||"Вся Россия")}${r.deadline?` · ${esc(fmtRuDateDetail(r.deadline))}`:""}</span><span class="btn btn-sm ${r.status==="COMPLETED"?"":"btn-primary"}">${r.status==="COMPLETED"?"Смотреть итог":"Открыть →"}</span></div>
          </article>`;
        }).join("")}</div>` : `<div class="stack-sm">${list.map(r => {
          const rm = CAT_REQ_META[r.reqType] || CAT_REQ_META.procurement_rfq, isOrg = r.ownerType === "ORG", m = r.media || {};
          const docCnt = (Array.isArray(m.files) ? m.files.length : 0) || (m.docName ? 1 : 0);
          const firstPh = (Array.isArray(m.photos) && m.photos[0] && m.photos[0].data) || m.photo || "";
          return `<article class="req-item cat-card-link" style="border-left-color:${rm.color};${r.status==="COMPLETED"?"opacity:.84":""}" onclick="go('#/requests/${esc(r.id)}')">
            <div class="req-cover" style="background:${firstPh?"#0f172a":rm.grad}">${firstPh ? `<img src="${esc(firstPh)}" alt="">` : `<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,.94)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${rm.svg}</svg>`}</div>
            <div style="min-width:0;flex:1;display:grid;gap:6px">
              <div class="row"><div class="flex"><span class="badge ${isOrg?"b-navy":""}">${isOrg?esc(r.ownerOrgName):"Личное · "+esc(fullName(S.user))}</span><span class="badge ${rm.badge}">${esc(rm.lbl)}</span>${reqStatusBadge(r.status)}</div><b class="offer-price num">${esc(r.budget)}</b></div>
              <div style="font-weight:700;font-size:15.5px;color:var(--ink)">${esc(r.title)}</div>
              <div class="small" style="color:#475569">${esc(r.desc||"")}</div>
              <div class="row"><div class="chips"><span class="badge b-info">Откликов: ${r.responsesCnt||0}</span>${docCnt?`<span class="badge">Файлов ТЗ: ${docCnt}</span>`:""}${r.deadline?`<span class="small">${esc(fmtRuDateDetail(r.deadline))}</span>`:""}${r.geo?`<span class="small">· ${esc(r.geo)}</span>`:""}</div><span class="btn btn-sm ${r.status==="COMPLETED"?"":"btn-primary"}">${r.status==="COMPLETED"?"Смотреть итог":"Открыть →"}</span></div>
            </div>
          </article>`;
        }).join("")}</div>`) : `<div class="notice">Запросов по выбранному фильтру нет.</div>`}
      </div>
    </div>
  </div>`;
}
