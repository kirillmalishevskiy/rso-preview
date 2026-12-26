// RSO Events Catalog (Showcase + Packages & Monthly Business Calendar)
function evFilterList(forceBusiness) {
  const f = EV.filters;
  const q = (f.q || "").trim().toLowerCase();
  return EV.events.filter(e => {
    if (e.status !== "APPROVED" && EV.role !== "OWNER") return false;
    if (e.status !== "APPROVED") return false; // Public catalog shows only approved; pending lives in Organizer & Admin
    if (forceBusiness && f.family === "ALL" && !evFam(e.family).isCalendarCore) return false;
    if (f.family !== "ALL" && e.family !== f.family) return false;
    if (f.type !== "ALL" && e.typeCode !== f.type) return false;
    if (f.audience !== "ALL" && e.audienceMode !== f.audience && e.audienceMode !== "B2B_B2C") return false;
    if (f.month !== "ALL" && e.monthKey !== f.month) return false;
    if (f.format !== "ALL" && e.workFormat !== f.format) return false;
    if (f.rec !== "ALL" && e.recurrence !== f.rec) return false;
    if (f.forWhom !== "ALL" && !(e.forWhom || []).includes(f.forWhom)) return false;
    if (f.onlyPkg && !(e.packages || []).length) return false;
    if (f.onlyRso && !e.rsoBenefitBadge) return false;
    if (q) {
      const hay = [e.title, e.summary, e.city, evType(e.typeCode).name, evOrganizerInfo(e).name, ...(e.sports || [])].join(" ").toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  }).sort((a, b) => {
    if (f.sort === "price") return evMinPrice(a, EV.role !== "GUEST") - evMinPrice(b, EV.role !== "GUEST");
    if (f.sort === "packages") return (b.packages || []).length - (a.packages || []).length;
    if (f.sort === "rso") return Number(!!b.rsoBenefitBadge) - Number(!!a.rsoBenefitBadge) || (a.dateFrom || "").localeCompare(b.dateFrom || "");
    return (a.dateFrom || "9999").localeCompare(b.dateFrom || "9999");
  });
}

function evSetFilter(key, val) { EV.filters[key] = val; evSave(); evRender(); }
function evResetFilters() {
  EV.filters = { q: "", family: "ALL", type: "ALL", audience: "ALL", month: "ALL", format: "ALL", rec: "ALL", onlyPkg: false, onlyRso: false, forWhom: "ALL", sort: "date" };
  evSave(); evRender();
}

function evActiveFiltersList() {
  const f = EV.filters, out = [];
  if (f.family !== "ALL") out.push([evFam(f.family).short, "evSetFilter('family','ALL');EV.filters.type='ALL';evSave();evRender()"]);
  if (f.type !== "ALL") out.push([evType(f.type).name.split("(")[0].trim(), "evSetFilter('type','ALL')"]);
  if (f.audience !== "ALL") out.push([f.audience, "evSetFilter('audience','ALL')"]);
  if (f.forWhom !== "ALL") out.push([evForWhomName(f.forWhom), "evSetFilter('forWhom','ALL')"]);
  if (f.month !== "ALL") out.push([(EV_MONTHS_2027.find(m=>m.key===f.month)||{name:f.month}).name, "evSetFilter('month','ALL')"]);
  if (f.format !== "ALL") out.push([f.format, "evSetFilter('format','ALL')"]);
  if (f.rec !== "ALL") out.push([evRec(f.rec).badge, "evSetFilter('rec','ALL')"]);
  if (f.onlyPkg) out.push(["С пакетами", "evSetFilter('onlyPkg',false)"]);
  if (f.onlyRso) out.push(["★ Условия РСО", "evSetFilter('onlyRso',false)"]);
  return out;
}

function evRenderFiltersSidebar(isCal) {
  const f = EV.filters;
  const pubEv = EV.events.filter(e => e.status === "APPROVED");
  const forWhomOpts = evGetForWhomList();
  const typeOpts = f.family === "ALL" ? EV_TYPES : EV_TYPES.filter(t => t.family === f.family);
  const moreCnt = [f.type !== "ALL", f.forWhom !== "ALL", f.format !== "ALL", f.rec !== "ALL", f.onlyPkg, f.onlyRso].filter(Boolean).length;
  return `<aside class="flt-side">
    <div class="row"><b style="font-size:14px">Фильтры</b>${evActiveFiltersList().length || f.q ? `<button type="button" class="btn btn-sm" onclick="evResetFilters()">Сбросить</button>` : ""}</div>
    <div class="flt-sec">
      <input type="text" placeholder="Поиск: форум, город, организатор…" value="${evEsc(f.q)}" oninput="EV.filters.q=this.value;evSave();evRenderListOnly(${!!isCal})">
    </div>
    <div class="flt-sec">
      <div class="flt-lbl">Направление</div>
      <select onchange="evSetFilter('family',this.value);EV.filters.type='ALL';evSave();evRender()">
        <option value="ALL">Все направления (${pubEv.length})</option>
        ${EV_FAMILIES.map(fam => `<option value="${fam.code}" ${f.family===fam.code?"selected":""}>${evEsc(fam.name)}</option>`).join("")}
      </select>
    </div>
    <div class="flt-sec">
      <div class="flt-lbl">Месяц</div>
      <select onchange="evSetFilter('month',this.value)">
        <option value="ALL">Весь 2027 год</option>
        ${EV_MONTHS_2027.map(m => `<option value="${m.key}" ${f.month===m.key?"selected":""}>${evEsc(m.name)}</option>`).join("")}
      </select>
    </div>
    <div class="flt-sec">
      <div class="flt-lbl">Аудитория</div>
      <select onchange="evSetFilter('audience',this.value)">
        <option value="ALL">Любая (B2B и B2C)</option>
        <option value="B2B" ${f.audience==="B2B"?"selected":""}>B2B · Деловая</option>
        <option value="B2C" ${f.audience==="B2C"?"selected":""}>B2C · Спортсмены и зрители</option>
      </select>
    </div>
    <details class="ev-more-flt" ${moreCnt?"open":""}>
      <summary><span>Ещё фильтры${moreCnt?` (${moreCnt})`:""}</span></summary>
      <div class="ev-more-flt-body">
        <select onchange="evSetFilter('type',this.value)">
          <option value="ALL">Любой тип события</option>
          ${typeOpts.map(t => `<option value="${t.code}" ${f.type===t.code?"selected":""}>${evEsc(t.name)}</option>`).join("")}
        </select>
        <select onchange="evSetFilter('forWhom',this.value)">
          <option value="ALL">Для кого (все роли)</option>
          ${forWhomOpts.map(w => `<option value="${w.code}" ${f.forWhom===w.code?"selected":""}>${evEsc(w.name)}</option>`).join("")}
        </select>
        <select onchange="evSetFilter('format',this.value)">
          <option value="ALL">Любой формат</option>
          <option value="На месте" ${f.format==="На месте"?"selected":""}>Офлайн (на месте)</option>
          <option value="Онлайн" ${f.format==="Онлайн"?"selected":""}>Онлайн</option>
          <option value="Онлайн и на месте" ${f.format==="Онлайн и на месте"?"selected":""}>Гибрид</option>
        </select>
        <select onchange="evSetFilter('rec',this.value)">
          <option value="ALL">Разовые и регулярные</option>
          ${EV_RECURRENCE.map(r => `<option value="${r.code}" ${f.rec===r.code?"selected":""}>${evEsc(r.name)}</option>`).join("")}
        </select>
        <label class="msel-opt" style="padding:2px 0;font-size:12.5px"><input type="checkbox" ${f.onlyPkg?"checked":""} onchange="evSetFilter('onlyPkg',this.checked)"><span>С пакетами спонсоров (${pubEv.filter(x=>(x.packages||[]).length).length})</span></label>
        <label class="msel-opt" style="padding:2px 0;font-size:12.5px"><input type="checkbox" ${f.onlyRso?"checked":""} onchange="evSetFilter('onlyRso',this.checked)"><span>★ Условия РСО (${pubEv.filter(x=>x.rsoBenefitBadge).length})</span></label>
      </div>
    </details>
  </aside>`;
}

function evRenderCrossPackagesBlock() {
  const pkgItems = [];
  EV.events.filter(e => e.status === "APPROVED").forEach(e => {
    (e.packages || []).slice(0, 1).forEach(p => pkgItems.push({ e, p }));
  });
  if (!pkgItems.length) return "";
  const isGuest = EV.role === "GUEST";
  return `<section class="cat-cross">
    <div class="cat-cross-head">
      <div>
        <div class="cat-cross-kicker">Спонсорские пакеты</div>
        <div class="cat-cross-title">Интеграции, стенды и корпоративные слоты</div>
      </div>
      <a class="btn btn-sm" href="proto/?v=rso60#/offers">Весь каталог /offers →</a>
    </div>
    <div class="cat-cross-grid">
      ${pkgItems.slice(0, 3).map(({ e, p }) => `<a href="#/event/${evEsc(e.id)}" class="cat-cross-card" style="padding:12px 13px;gap:6px;border-top:3px solid ${p.kind==="sponsor_inventory"?"#d52b1e":"#16337f"}">
        <div class="flex" style="justify-content:space-between;gap:6px">
          <span class="badge ${p.kind==="sponsor_inventory"?"b-err":"b-navy"}" style="font-size:10.5px">${p.kind==="sponsor_inventory"?"Спонсорство":"Экспо / Услуга"}</span>
          <span class="small" style="font-weight:700">${evEsc(p.slots)}</span>
        </div>
        <div style="font-weight:700;font-size:13.5px;line-height:1.3">${evEsc(p.title)}</div>
        <div class="small" style="color:var(--navy);font-weight:600">${evEsc(e.title)}</div>
        <div style="margin-top:auto;padding-top:6px;border-top:1px solid #f1f5f9;display:flex;justify-content:space-between;align-items:center;gap:6px">
          <b class="num" style="color:var(--navy);font-size:14px">${evFmtRub(isGuest ? p.price : p.rsoPrice)}</b>
          <span class="small">${isGuest ? "★ Спеццена РСО" : "Цена РСО"}</span>
        </div>
      </a>`).join("")}
    </div>
  </section>`;
}

function evRenderCatalogCard(e) {
  const fam = evFam(e.family), org = evOrganizerInfo(e), rec = evRec(e.recurrence);
  const isGuest = EV.role === "GUEST";
  const minP = evMinPrice(e, !isGuest);
  const pkgCnt = (e.packages || []).length;
  const priceLabel = minP === 0 ? "Бесплатно" : `от ${evFmtRub(minP)}`;
  const benefits = [];
  if (pkgCnt) benefits.push(`<span>💼 ${pkgCnt} ${pkgCnt===1?"пакет":"пакета"}</span>`);
  if (e.rsoBenefitBadge) benefits.push(`<span class="is-rso">★ ${isGuest ? "Условия РСО" : evEsc(e.rsoBenefitBadge)}</span>`);
  return `<article class="cat-card ev-card-clean ${e.rsoBenefitBadge ? "has-rso-benefit" : ""}">
    <a href="#/event/${evEsc(e.id)}" class="cat-cover" style="background:${fam.color}">
      <img src="${evEsc(e.cover)}" alt="${evEsc(e.title)}">
      <span class="ev-date-badge ${e.datePrecision==="MONTH_TBA"?"is-tba":""}">${evEsc(e.dateLabel.split("·")[0].trim())}</span>
      <span class="cat-cover-price">${evEsc(priceLabel)}</span>
    </a>
    <div class="cat-body">
      <div class="ev-meta-line">
        <b style="color:${fam.color}">${evEsc(fam.short)}</b>
        <span>·</span><span>${evEsc(e.city)}</span>
        ${e.recurrence !== "ONCE" ? `<span>·</span><span>${evEsc(rec.badge)}</span>` : ""}
      </div>
      <a href="#/event/${evEsc(e.id)}" class="cat-title">${evEsc(e.title)}</a>
      <div class="small" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${evEsc(org.name)} · ${evEsc(e.workFormat)}</div>
      ${benefits.length ? `<div class="ev-benefit-line">${benefits.join('<span style="color:#cbd5e1">·</span>')}</div>` : ""}
    </div>
    <div class="cat-foot">
      <span class="small">${e.datePrecision==="MONTH_TBA" ? "Лист ожидания" : `Осталось: <b>${evTotalQuotaLeft(e).toLocaleString("ru-RU")}</b>`}</span>
      <a href="#/event/${evEsc(e.id)}" class="btn btn-sm">${minP === 0 ? "Регистрация →" : "Открыть →"}</a>
    </div>
  </article>`;
}

function evRenderCalendarRows(list) {
  if (!list.length) return `<div class="card stack-sm"><b>По выбранным фильтрам деловых событий не найдено</b><button type="button" class="btn btn-sm" style="width:fit-content" onclick="evResetFilters()">Сбросить фильтры</button></div>`;
  const byMonth = {};
  list.forEach(e => { (byMonth[e.monthKey] = byMonth[e.monthKey] || []).push(e); });
  return `<div class="cal-month-grid">${Object.keys(byMonth).sort().map(mk => {
    const mName = (EV_MONTHS_2027.find(m => m.key === mk) || { name: mk }).name;
    const rows = byMonth[mk];
    return `<section class="cal-month-card">
      <div class="cal-month-head">
        <div class="cal-month-title">${evEsc(mName)} <span class="badge b-navy">${rows.length}</span></div>
        <span class="small">Время МСК</span>
      </div>
      ${rows.map(e => {
        const fam = evFam(e.family), org = evOrganizerInfo(e);
        const isTba = e.datePrecision === "MONTH_TBA";
        return `<a href="#/event/${evEsc(e.id)}" class="cal-ev-row fam-${evEsc(e.family)}">
          <div class="cal-ev-datebox ${isTba?"is-tba":""}">
            <b>${isTba ? "Дата TBA" : evEsc(e.dateLabel.split("·")[0].replace("2027","").trim())}</b>
            <span>${evEsc(isTba ? mName.split(" ")[0] : e.workFormat)}</span>
          </div>
          <div style="min-width:0;display:grid;gap:4px">
            <div class="ev-meta-line">
              <b style="color:${fam.color}">${evEsc(evType(e.typeCode).name.split("(")[0].trim())}</b>
              <span>·</span><span>${evEsc(e.city)}</span><span>·</span><span>${evEsc(org.name)}</span>
              ${e.packages.length ? `<span>·</span><span style="color:var(--navy);font-weight:600">💼 ${e.packages.length} пак.</span>` : ""}
            </div>
            <div style="font-weight:700;font-size:15px;color:var(--ink)">${evEsc(e.title)}</div>
          </div>
          <div style="display:grid;gap:6px;justify-items:end">
            <b class="num" style="color:var(--navy);font-size:14px">${evFmtRub(evMinPrice(e, EV.role!=="GUEST"))}</b>
            <span class="btn btn-sm">${isTba ? "Лист ожидания" : "Открыть →"}</span>
          </div>
        </a>`;
      }).join("")}
    </section>`;
  }).join("")}</div>`;
}

function evRenderListOnly(isCal) {
  const box = ev$("ev-list-box");
  if (!box) return;
  const list = evFilterList(isCal);
  const cnt = ev$("ev-res-cnt");
  if (cnt) cnt.textContent = String(list.length);
  if (isCal) { box.innerHTML = evRenderCalendarRows(list); return; }
  if (!list.length) { box.innerHTML = `<div class="card stack-sm" style="grid-column:1/-1"><b>Ничего не найдено</b><button type="button" class="btn btn-sm" style="width:fit-content" onclick="evResetFilters()">Сбросить фильтры</button></div>`; return; }
  box.innerHTML = list.map(evRenderCatalogCard).join("");
}

function evRenderCatalogPage(isCal) {
  const list = evFilterList(isCal);
  const pubEv = EV.events.filter(e => e.status === "APPROVED");
  const totalPkgs = pubEv.reduce((s, e) => s + (e.packages || []).length, 0);
  const activeFlt = evActiveFiltersList();
  const gridContent = isCal
    ? evRenderCalendarRows(list)
    : (list.length ? list.map(evRenderCatalogCard).join("") : `<div class="card stack-sm" style="grid-column:1/-1"><b>Мероприятия не найдены</b><button type="button" class="btn btn-sm" style="width:fit-content" onclick="evResetFilters()">Сбросить фильтры</button></div>`);
  return `<div class="stack">
    <section class="ev-head-slim">
      <div>
        <h1>${isCal ? "Деловой календарь · 2027" : "Мероприятия"}</h1>
        <p>${isCal
          ? `Форумы, конференции и выставки по месяцам · ${pubEv.length} событий`
          : `Билеты, регистрация и спонсорские пакеты · ${pubEv.length} событий, ${totalPkgs} пакетов`}</p>
      </div>
      <div class="flex" style="gap:8px">
        <div class="ev-mode-switch" role="tablist">
          <button type="button" class="${!isCal?"active":""}" onclick="evGo('#/catalog')">Витрина</button>
          <button type="button" class="${isCal?"active":""}" onclick="evGo('#/calendar')">Календарь</button>
        </div>
        <button type="button" class="btn btn-red btn-sm" onclick="EV.orgTab='create';evSave();evGo('#/organizer')">+ Добавить</button>
      </div>
    </section>
    <div class="cat-layout">
      ${evRenderFiltersSidebar(isCal)}
      <div class="stack-sm">
        <div class="row">
          <div class="flex" style="gap:8px">
            <span class="small">Найдено: <b id="ev-res-cnt">${list.length}</b></span>
            ${activeFlt.length ? `<div class="ev-af-chips">${activeFlt.map(([lbl, fn]) => `<span class="ev-af-chip">${evEsc(lbl)}<button type="button" aria-label="Убрать ${evEsc(lbl)}" onclick="${fn}">×</button></span>`).join("")}</div>` : ""}
          </div>
          <select class="inp-uni" style="width:auto;height:34px;font-size:12.5px" onchange="evSetFilter('sort',this.value)">
            <option value="date" ${EV.filters.sort==="date"?"selected":""}>Сначала ближайшие</option>
            <option value="rso" ${EV.filters.sort==="rso"?"selected":""}>Сначала с условиями РСО</option>
            <option value="packages" ${EV.filters.sort==="packages"?"selected":""}>Больше пакетов</option>
            <option value="price" ${EV.filters.sort==="price"?"selected":""}>Сначала дешевле</option>
          </select>
        </div>
        <div id="ev-list-box" class="${isCal?"":"cat-grid-2"}">${gridContent}</div>
        ${!isCal ? evRenderCrossPackagesBlock() : ""}
      </div>
    </div>
  </div>`;
}
