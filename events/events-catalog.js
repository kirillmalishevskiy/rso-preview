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

function evRenderFiltersSidebar(isCal) {
  const f = EV.filters;
  const pubEv = EV.events.filter(e => e.status === "APPROVED");
  const forWhomOpts = evGetForWhomList();
  const typeOpts = f.family === "ALL" ? EV_TYPES : EV_TYPES.filter(t => t.family === f.family);
  return `<aside class="flt-side">
    <div class="row"><b style="font-size:14px">Фильтры</b><button type="button" class="btn btn-sm" onclick="evResetFilters()">Сбросить</button></div>
    <div class="flt-sec">
      <label class="flt-lbl">Поиск</label>
      <input type="text" placeholder="Форум, забег, город, организатор…" value="${evEsc(f.q)}" oninput="EV.filters.q=this.value;evSave();evRenderListOnly(${!!isCal})">
    </div>
    <div class="flt-sec">
      <div class="flt-lbl">1. Тип мероприятия</div>
      <select onchange="evSetFilter('family',this.value);EV.filters.type='ALL';evSave();evRender()">
        <option value="ALL">Все направления (${pubEv.length})</option>
        ${EV_FAMILIES.map(fam => `<option value="${fam.code}" ${f.family===fam.code?"selected":""}>${evEsc(fam.name)}</option>`).join("")}
      </select>
      <select onchange="evSetFilter('type',this.value)">
        <option value="ALL">Любой тип события</option>
        ${typeOpts.map(t => `<option value="${t.code}" ${f.type===t.code?"selected":""}>${evEsc(t.name)}</option>`).join("")}
      </select>
    </div>
    <div class="flt-sec">
      <div class="flt-lbl">2. Аудитория</div>
      <select onchange="evSetFilter('audience',this.value)">
        <option value="ALL">Любая (B2B и B2C)</option>
        <option value="B2B" ${f.audience==="B2B"?"selected":""}>B2B · Деловой и индустриальный</option>
        <option value="B2C" ${f.audience==="B2C"?"selected":""}>B2C · Спортсмены и зрители</option>
      </select>
      <select onchange="evSetFilter('forWhom',this.value)">
        <option value="ALL">Для кого (все роли РСО)</option>
        ${forWhomOpts.map(w => `<option value="${w.code}" ${f.forWhom===w.code?"selected":""}>${evEsc(w.name)}</option>`).join("")}
      </select>
    </div>
    <div class="flt-sec">
      <div class="flt-lbl">3. Период и формат</div>
      <select onchange="evSetFilter('month',this.value)">
        <option value="ALL">Весь 2027 год</option>
        ${EV_MONTHS_2027.map(m => `<option value="${m.key}" ${f.month===m.key?"selected":""}>${evEsc(m.name)}</option>`).join("")}
      </select>
      <select onchange="evSetFilter('format',this.value)">
        <option value="ALL">Любой формат</option>
        <option value="На месте" ${f.format==="На месте"?"selected":""}>На месте (офлайн)</option>
        <option value="Онлайн" ${f.format==="Онлайн"?"selected":""}>Онлайн</option>
        <option value="Онлайн и на месте" ${f.format==="Онлайн и на месте"?"selected":""}>Онлайн и на месте (гибрид)</option>
      </select>
    </div>
    <div class="flt-sec">
      <div class="flt-lbl">4. Регулярность</div>
      <select onchange="evSetFilter('rec',this.value)">
        <option value="ALL">Разовые и регулярные</option>
        ${EV_RECURRENCE.map(r => `<option value="${r.code}" ${f.rec===r.code?"selected":""}>${evEsc(r.name)}</option>`).join("")}
      </select>
    </div>
    <div class="flt-sec">
      <button type="button" class="flt-benefit-btn ${f.onlyPkg?"active":""}" style="border-color:#93c5fd;background:${f.onlyPkg?"#16337f":"#eff6ff"};color:${f.onlyPkg?"#fff":"#16337f"}" onclick="evSetFilter('onlyPkg',!EV.filters.onlyPkg)">
        <span>💼 С пакетами спонсоров</span><span>${pubEv.filter(x=>(x.packages||[]).length).length}</span>
      </button>
      <button type="button" class="flt-benefit-btn ${f.onlyRso?"active":""}" onclick="evSetFilter('onlyRso',!EV.filters.onlyRso)">
        <span>★ Условия РСО</span><span>${pubEv.filter(x=>x.rsoBenefitBadge).length}</span>
      </button>
    </div>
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
        <div class="cat-cross-kicker">Коммерческие предложения на мероприятиях</div>
        <div class="cat-cross-title">Спонсорские пакеты, стенды и корпоративные слоты — в 1 клик</div>
      </div>
      <a class="btn btn-sm" href="proto/?v=rso11#/offers">Весь каталог предложений →</a>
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
  const minReg = evMinPrice(e, false);
  const pkgCnt = (e.packages || []).length;
  const priceLabel = minP === 0 ? "Бесплатно" : `от ${evFmtRub(minP)}`;
  return `<article class="cat-card ${e.rsoBenefitBadge ? "has-rso-benefit" : ""}">
    <a href="#/event/${evEsc(e.id)}" class="cat-cover" style="background:${fam.color}">
      <img src="${evEsc(e.cover)}" alt="${evEsc(e.title)}">
      <div class="cat-cover-kind flex" style="gap:5px">
        <span class="badge ${fam.badge}" style="background:rgba(255,255,255,.94);color:${fam.color}">${evEsc(fam.short)}</span>
        ${e.recurrence !== "ONCE" ? `<span class="badge" style="background:rgba(15,23,42,.72);color:#fff">${evEsc(rec.badge)}</span>` : ""}
      </div>
      <span class="ev-date-badge ${e.datePrecision==="MONTH_TBA"?"is-tba":""}">${e.datePrecision==="MONTH_TBA"?"📅 ":""}${evEsc(e.dateLabel.split("·")[0].trim())}</span>
      <span class="cat-cover-price">${evEsc(priceLabel)}</span>
    </a>
    <div class="cat-body">
      <div class="ev-org-line">
        <span class="ev-org-dot" style="background:${org.color}">${evEsc(org.name.slice(0,2).toUpperCase())}</span>
        <span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis"><b>${evEsc(org.name)}</b> · ${evEsc(e.city)} · ${evEsc(e.audienceMode.replace("_","/"))}</span>
      </div>
      <a href="#/event/${evEsc(e.id)}" class="cat-title">${evEsc(e.title)}</a>
      <div class="cat-desc">${evEsc(e.summary)}</div>
      <div class="chips">
        <span class="tag-soft">${evEsc(evType(e.typeCode).name.split("(")[0].trim())}</span>
        <span class="tag-soft">${evEsc(e.workFormat)}</span>
        ${e.ageRating ? `<span class="tag-soft">${evEsc(e.ageRating)}</span>` : ""}
      </div>
      ${pkgCnt ? `<div class="ev-pkg-strip"><span>💼 ${pkgCnt} комм. предл. / пакетов</span><span>от ${evFmtRub(Math.min(...e.packages.map(x=>isGuest?x.price:x.rsoPrice)))}</span></div>` : ""}
      ${e.rsoBenefitBadge ? `<div class="rso-benefit-strip"><span>★</span><span>${isGuest ? "Спецусловия для участников РСО" : evEsc(e.rsoBenefitBadge)}</span>${!isGuest && minP < minReg ? `<b style="margin-left:auto">экономия</b>` : ""}</div>` : ""}
    </div>
    <div class="cat-foot">
      <span class="small">${e.datePrecision==="MONTH_TBA" ? "Лист ожидания" : `Осталось мест: <b>${evTotalQuotaLeft(e).toLocaleString("ru-RU")}</b>`}</span>
      <a href="#/event/${evEsc(e.id)}" class="btn btn-primary btn-sm">${minP === 0 ? "Регистрация →" : "Билеты и пакеты →"}</a>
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
        <div class="cal-month-title">📅 ${evEsc(mName)} <span class="badge b-navy">${rows.length}</span></div>
        <span class="small">Индустриальный календарь · время по Москве (МСК)</span>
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
            <div class="flex" style="gap:6px">
              <span class="badge ${fam.badge}">${evEsc(evType(e.typeCode).name.split("(")[0].trim())}</span>
              <span class="badge">${evEsc(evRec(e.recurrence).badge)}</span>
              <span class="small">${evEsc(e.city)} · <b>${evEsc(org.name)}</b></span>
            </div>
            <div style="font-weight:700;font-size:15px;color:var(--ink)">${evEsc(e.title)}</div>
            <div class="small">Для кого: ${(e.forWhom||[]).slice(0,3).map(evForWhomName).join(", ")}${e.packages.length ? ` · 💼 <b>${e.packages.length} спонсор. пакет(ов)</b>` : ""}</div>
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
  const first = list.slice(0, 2).map(evRenderCatalogCard).join("");
  const rest = list.slice(2).map(evRenderCatalogCard).join("");
  box.innerHTML = `${first}${evRenderCrossPackagesBlock()}${rest}`;
}

function evRenderCatalogPage(isCal) {
  const list = evFilterList(isCal);
  const pubEv = EV.events.filter(e => e.status === "APPROVED");
  const totalPkgs = pubEv.reduce((s, e) => s + (e.packages || []).length, 0);
  const gridContent = isCal
    ? evRenderCalendarRows(list)
    : (list.length ? `${list.slice(0,2).map(evRenderCatalogCard).join("")}${evRenderCrossPackagesBlock()}${list.slice(2).map(evRenderCatalogCard).join("")}` : `<div class="card stack-sm" style="grid-column:1/-1"><b>Мероприятия не найдены</b><button type="button" class="btn btn-sm" style="width:fit-content" onclick="evResetFilters()">Сбросить фильтры</button></div>`);
  return `<div class="stack">
    <section class="cat-hero">
      <div style="display:grid;gap:8px;max-width:700px">
        <h1>${isCal ? "Деловой календарь спортивной индустрии · 2027" : "Мероприятия, билеты и коммерческие пакеты"}</h1>
        <p>${isCal
          ? "Помесячное планирование форумов, конференций, выставок и встреч (включая события с уточняемой датой), чтобы не пересекать графики и заранее бронировать спонсорство."
          : "Покупка билетов и слотов (включая B2B-счета от юрлица и QR-проход), а также спонсорские пакеты, стенды и предложения организаторов."}</p>
        <div class="chips">
          <span class="hero-pill">Событий: ${pubEv.length}</span>
          <span class="hero-pill gold">💼 Коммерческих пакетов: ${totalPkgs}</span>
          <span class="hero-pill">Серий: ${Object.keys(EV.series).length}</span>
        </div>
      </div>
      <div style="display:grid;gap:10px;justify-items:end">
        <div class="ev-mode-switch" role="tablist">
          <button type="button" class="${!isCal?"active":""}" onclick="evGo('#/catalog')">🎟 Витрина и пакеты</button>
          <button type="button" class="${isCal?"active":""}" onclick="evGo('#/calendar')">📅 Деловой календарь</button>
        </div>
        <button type="button" class="btn btn-red btn-sm" onclick="EV.orgTab='create';evSave();evGo('#/organizer')">+ Добавить мероприятие</button>
      </div>
    </section>
    <div class="cat-layout">
      ${evRenderFiltersSidebar(isCal)}
      <div class="stack-sm">
        <div class="row">
          <div class="small">Найдено: <b id="ev-res-cnt">${list.length}</b> ${isCal ? "событий в календаре" : "мероприятий"}</div>
          <div class="flex">
            <select class="inp-uni" style="width:auto;height:36px;font-size:12.5px" onchange="evSetFilter('sort',this.value)">
              <option value="date" ${EV.filters.sort==="date"?"selected":""}>Сначала ближайшие</option>
              <option value="rso" ${EV.filters.sort==="rso"?"selected":""}>Сначала с условиями РСО</option>
              <option value="packages" ${EV.filters.sort==="packages"?"selected":""}>Больше спонсорских пакетов</option>
              <option value="price" ${EV.filters.sort==="price"?"selected":""}>Сначала бесплатные / дешевле</option>
            </select>
          </div>
        </div>
        <div id="ev-list-box" class="${isCal?"":"cat-grid-2"}">${gridContent}</div>
      </div>
    </div>
  </div>`;
}
