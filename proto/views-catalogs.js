// Public / Admin draft catalog views for #/offers and #/requests (live localStorage sync with LK)
const CAT_OFFER_META = {
  expert_offer: { lbl: "Экспертиза", badge: "b-info", color: "#2563eb" },
  sponsor_inventory: { lbl: "Спонсорство", badge: "b-err", color: "#e31e24" },
  project_initiative: { lbl: "Проект / НКО", badge: "b-ok", color: "#059669" },
  service_product: { lbl: "Услуга / IT", badge: "b-navy", color: "#12367c" },
  investment_deal: { lbl: "Инвестиции", badge: "b-warn", color: "#b45309" },
  franchise: { lbl: "Франшиза", badge: "b-info", color: "#7c3aed" }
};
const CAT_REQ_META = {
  procurement_rfq: { lbl: "Закупка / тендер", badge: "b-navy", color: "#12367c" },
  sponsorship_brief: { lbl: "Бриф бренда", badge: "b-err", color: "#e31e24" },
  grant_call: { lbl: "Грант / конкурс", badge: "b-ok", color: "#059669" },
  job_vacancy: { lbl: "Вакансия / эксперт", badge: "b-warn", color: "#b45309" },
  investor_mandate: { lbl: "Инвест-запрос", badge: "b-info", color: "#7c3aed" }
};

function getCatalogRequests() {
  if (Array.isArray(S.user.requests)) return S.user.requests;
  return [
    { id: "r1", ownerType: "ORG", ownerOrgName: "Арена Про", reqType: "procurement_rfq", title: "Подрядчик на модернизацию LED-бортов (240 пог. м)", desc: "Демонтаж старых модулей, поставка и пусконаладка влагозащищённых LED-экранов под хоккейный сезон 2027/28.", budget: "до 6 500 000 ₽", deadline: "до 20.01.2027", mode: "Москва · офлайн", responsesCnt: 4, segments: ["Управление и эксплуатация объектов"], status: "APPROVED" },
    { id: "r2", ownerType: "USER", ownerOrgName: "", reqType: "job_vacancy", title: "Ищу PR-директора / спикера по спонсорству на проект", desc: "Нужен специалист с кейсами в спортивном спонсорстве на запуск серии региональных форумов в 2027 году.", budget: "по договорённости", deadline: "до 15.01.2027", mode: "Удалённо / Москва", responsesCnt: 0, segments: ["Маркетинг, реклама и спонсорство"], status: "PENDING_REVIEW" },
    { id: "r3", ownerType: "ORG", ownerOrgName: "СпортТех Сенсор", reqType: "sponsorship_brief", title: "Ищем пилотные клубы для совместного спецпроекта с брендами", desc: "Открыты к коллаборациям с 3–5 профессиональными клубами и академиями для кейсов телеметрии.", budget: "софинансирование до 500 000 ₽", deadline: "до 01.02.2027", mode: "РФ и СНГ", responsesCnt: 0, segments: ["Спортивные технологии и IT"], status: "DRAFT" }
  ];
}

function renderOffersCatalog() {
  const f = S.catOfferKind || "ALL", ow = S.catOfferOwner || "ALL", q = (S.catOfferQ || "").trim().toLowerCase();
  const base = S.user.offers.filter(o => o.status !== "DELETED" && o.status !== "HIDDEN" && o.status !== "DRAFT");
  const list = base.filter(o => (f === "ALL" || o.kind === f) && (ow === "ALL" || (o.ownerType || "USER") === ow) && (!q || o.title.toLowerCase().includes(q) || (o.desc||"").toLowerCase().includes(q)));

  return `<div class="stack">
    <div class="notice notice-warn"><b>Черновик страницы каталога предложений (<code>/offers</code>):</b> синхронизирован с ЛК <code>Мои предложения</code>. Позже перенесётся в основную ветку платформы.</div>
    <div class="card stack-sm">
      <div class="row">
        <div><h2 style="margin:0">Каталог предложений (<code>Offer</code>)</h2><div class="small">Личные и от компаний — единая витрина 6 типов предложений.</div></div>
        <button class="btn btn-primary btn-sm" onclick="location.href='lk/index.html?tab=offers'">+ Добавить в ЛК</button>
      </div>
      <div class="row">
        <input style="flex:1;min-width:220px;padding:7px 10px;border:1px solid #cbd5e1;border-radius:9px" placeholder="Поиск по названию или описанию…" value="${esc(S.catOfferQ||"")}" oninput="S.catOfferQ=this.value;render()">
        <div class="chips">${[["ALL","Все"],["USER","Личные"],["ORG","От компаний"]].map(([k,l])=>`<button class="chip chip-btn ${ow===k?"active":""}" onclick="S.catOfferOwner='${k}';render()">${l}</button>`).join("")}</div>
      </div>
      <div class="chips">
        ${[["ALL","Все типы"],...Object.entries(CAT_OFFER_META).map(([k,m])=>[k,m.lbl])].map(([k,l])=>`<button class="chip chip-btn ${f===k?"active":""}" onclick="S.catOfferKind='${k}';render()">${l}</button>`).join("")}
      </div>
    </div>
    <div class="grid-2">
      ${list.length ? list.map(o => {
        const km = CAT_OFFER_META[o.kind] || CAT_OFFER_META.expert_offer;
        const isOrg = o.ownerType === "ORG";
        return `<article class="offer-card" style="border-left-color:${km.color}">
          <div class="row">
            <div class="flex"><span class="badge ${isOrg?"b-navy":""}">${isOrg?esc(o.ownerOrgName):"Личное · " + esc(fullName(S.user))}</span><span class="badge ${km.badge}">${esc(km.lbl)}</span>${offerStatusBadge(o.status)}</div>
            <b class="offer-price num">${esc(o.price)}</b>
          </div>
          <div><b style="font-size:15px">${esc(o.title)}</b><div class="small" style="margin-top:3px">${esc(o.desc)}</div></div>
          <div class="row">
            <div class="chips">${(o.segments||[]).slice(0,1).map(x=>`<span class="badge b-info">${esc(x)}</span>`).join("")}<span class="small">${esc(o.format)} · ${esc(o.mode||"")}</span></div>
            <button class="btn btn-sm btn-primary" onclick="toast('Отправлен запрос по предложению')">Запросить</button>
          </div>
        </article>`;
      }).join("") : `<div class="notice">Ничего не найдено.</div>`}
    </div>
  </div>`;
}

function renderRequestsCatalog() {
  const reqs = getCatalogRequests();
  const f = S.catReqKind || "ALL", ow = S.catReqOwner || "ALL", q = (S.catReqQ || "").trim().toLowerCase();
  const base = reqs.filter(r => r.status !== "DELETED" && r.status !== "HIDDEN");
  const list = base.filter(r => (f === "ALL" || r.reqType === f) && (ow === "ALL" || (r.ownerType || "USER") === ow) && (!q || r.title.toLowerCase().includes(q) || (r.desc||"").toLowerCase().includes(q)));
  const pubCnt = reqs.filter(r => r.status === "APPROVED").length;
  const pendCnt = reqs.filter(r => r.status === "PENDING_REVIEW").length;
  const respCnt = reqs.filter(r => (r.responsesCnt || 0) > 0 && r.status !== "DELETED").length;

  return `<div class="stack">
    <div class="notice notice-warn"><b>Черновик страницы «Тендеры и запросы» (<code>/requests</code>):</b> на живой платформе сейчас «СКОРО», поэтому проектируем здесь и в связке с админкой <code>/admin/procurements</code>. Перенесём в основную ветку на следующем этапе.</div>
    <div class="grid-3">
      <div class="kpi-card"><span class="small">Опубликовано</span><div class="kpi-v num">${pubCnt}</div></div>
      <div class="kpi-card"><span class="small">С ответами (Предл.)</span><div class="kpi-v num">${respCnt}</div></div>
      <div class="kpi-card"><span class="small">Ждут проверки</span><div class="kpi-v num">${pendCnt}</div></div>
    </div>
    <div class="card stack-sm">
      <div class="row">
        <div><h2 style="margin:0">Запросы и тендеры (<code>Request</code>)</h2><div class="small">Единый реестр задач: закупки, брифы, гранты, вакансии, инвест-запросы.</div></div>
        <button class="btn btn-primary btn-sm" onclick="location.href='lk/index.html?tab=requests'">+ Создать в ЛК</button>
      </div>
      <div class="row">
        <input style="flex:1;min-width:220px;padding:7px 10px;border:1px solid #cbd5e1;border-radius:9px" placeholder="Поиск по запросам…" value="${esc(S.catReqQ||"")}" oninput="S.catReqQ=this.value;render()">
        <div class="chips">${[["ALL","Все"],["USER","Личные"],["ORG","От компаний"]].map(([k,l])=>`<button class="chip chip-btn ${ow===k?"active":""}" onclick="S.catReqOwner='${k}';render()">${l}</button>`).join("")}</div>
      </div>
      <div class="chips">
        ${[["ALL","Все типы"],...Object.entries(CAT_REQ_META).map(([k,m])=>[k,m.lbl])].map(([k,l])=>`<button class="chip chip-btn ${f===k?"active":""}" onclick="S.catReqKind='${k}';render()">${l}</button>`).join("")}
      </div>
    </div>
    <div class="stack-sm">
      ${list.length ? list.map(r => {
        const rm = CAT_REQ_META[r.reqType] || CAT_REQ_META.procurement_rfq;
        const isOrg = r.ownerType === "ORG";
        return `<article class="offer-card" style="border-left-color:${rm.color}">
          <div class="row">
            <div class="flex"><span class="badge ${isOrg?"b-navy":""}">${isOrg?esc(r.ownerOrgName):"Личное · " + esc(fullName(S.user))}</span><span class="badge ${rm.badge}">${esc(rm.lbl)}</span>${offerStatusBadge(r.status)}</div>
            <b class="offer-price num">${esc(r.budget)}</b>
          </div>
          <div><b style="font-size:15px">${esc(r.title)}</b><div class="small" style="margin-top:3px">${esc(r.desc||"")}</div></div>
          <div class="row">
            <div class="chips"><span class="badge b-info">Откликов: ${r.responsesCnt || 0}</span>${r.deadline?`<span class="small">${esc(r.deadline)}</span>`:""}${r.mode?`<span class="small">· ${esc(r.mode)}</span>`:""}</div>
            <button class="btn btn-sm btn-primary" onclick="respondToDemoReq('${esc(r.id)}')">Откликнуться</button>
          </div>
        </article>`;
      }).join("") : `<div class="notice">Запросов по выбранному фильтру нет.</div>`}
    </div>
  </div>`;
}

function respondToDemoReq(id) {
  if (!Array.isArray(S.user.requests)) S.user.requests = getCatalogRequests();
  const r = S.user.requests.find(x => x.id === id);
  if (r) { r.responsesCnt = (r.responsesCnt || 0) + 1; saveState(); render(); toast("Отклик отправлен (+1 к счётчику)"); }
}
