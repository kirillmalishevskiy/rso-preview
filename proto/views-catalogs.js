// Visual distinct catalogs: #/offers (marketplace card grid with covers) & #/requests (tender list with thumbnails & full filters)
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
const ALL_CAT_SEGMENTS = ["Управление и эксплуатация объектов","Строительство и девелопмент объектов","Маркетинг, реклама и спонсорство","Мероприятия и соревнования","Спортивные технологии и IT","Инвентарь, оборудование и награды","Консалтинг и аудит","Образование и обучение"];
const ALL_AUD_FILTER = ["Клубы и лиги","Федерации и ассоциации","Госорганы и учреждения","Объекты и фитнес","Бизнес / бренды / спонсоры","Детско-юношеский спорт и школы","Частные лица / болельщики (B2C)"];
const parseNumPrice = s => { const m = String(s||"").replace(/\s+/g,"").match(/\d+/); return m ? Number(m[0]) : 0; };

function getCatalogRequests() {
  if (Array.isArray(S.user.requests)) return S.user.requests;
  return [
    { id: "r1", ownerType: "ORG", ownerOrgName: "Арена Про", reqType: "procurement_rfq", title: "Подрядчик на модернизацию LED-бортов (240 пог. м)", desc: "Демонтаж старых модулей, поставка и пусконаладка влагозащищённых LED-экранов под хоккейный сезон 2027/28.", budget: "до 6 500 000 ₽", deadline: "до 20.01.2027", mode: "Москва · офлайн", responsesCnt: 4, segments: ["Управление и эксплуатация объектов"], media: { docName: "ТЗ_LED_борта_АренаПро.pdf", docSize: "3.2 МБ" }, status: "APPROVED" },
    { id: "r2", ownerType: "USER", ownerOrgName: "", reqType: "job_vacancy", title: "Ищу PR-директора / спикера по спонсорству на проект", desc: "Нужен специалист с кейсами в спортивном спонсорстве на запуск серии региональных форумов в 2027 году.", budget: "по договорённости", deadline: "до 15.01.2027", mode: "Удалённо / Москва", responsesCnt: 0, segments: ["Маркетинг, реклама и спонсорство"], media: {}, status: "PENDING_REVIEW" },
    { id: "r3", ownerType: "ORG", ownerOrgName: "СпортТех Сенсор", reqType: "sponsorship_brief", title: "Ищем пилотные клубы для совместного спецпроекта с брендами", desc: "Открыты к коллаборациям с 3–5 профессиональными клубами и академиями для кейсов телеметрии.", budget: "софинансирование до 500 000 ₽", deadline: "до 01.02.2027", mode: "РФ и СНГ", responsesCnt: 0, segments: ["Спортивные технологии и IT"], media: { docName: "Бриф_пилот_СпортТех.pdf", docSize: "1.4 МБ" }, status: "APPROVED" }
  ];
}

function renderOffersCatalog() {
  const f = S.catOfferKind || "ALL", ow = S.catOfferOwner || "ALL", seg = S.catOfferSeg || "ALL", aud = S.catOfferAud || "ALL", sort = S.catOfferSort || "new", q = (S.catOfferQ || "").trim().toLowerCase();
  const base = S.user.offers.filter(o => o.status !== "DELETED" && o.status !== "HIDDEN" && o.status !== "DRAFT");
  let list = base.filter(o => (f === "ALL" || o.kind === f) && (ow === "ALL" || (o.ownerType || "USER") === ow) && (seg === "ALL" || (o.segments||[]).includes(seg)) && (aud === "ALL" || (o.audience||[]).includes(aud)) && (!q || o.title.toLowerCase().includes(q) || (o.desc||"").toLowerCase().includes(q)));
  if (sort === "cheap") list = [...list].sort((a,b) => parseNumPrice(a.price) - parseNumPrice(b.price));
  if (sort === "exp") list = [...list].sort((a,b) => parseNumPrice(b.price) - parseNumPrice(a.price));

  return `<div class="stack">
    <div class="notice notice-warn"><b>Черновик · Каталог предложений (<code>/offers</code>):</b> синхронизирован с ЛК <code>Мои предложения</code>. Позже перенесётся в основную ветку.</div>
    <div class="card stack-sm">
      <div class="row"><div><h2 style="margin:0">Каталог предложений (${list.length})</h2><div class="small">Витрина предложений с обложками, сегментами и ЦА</div></div><button class="btn btn-primary btn-sm" onclick="location.href='lk/index.html?tab=offers'">+ Добавить в ЛК</button></div>
      <div class="flt-bar">
        <input placeholder="Поиск по названию или тексту…" value="${esc(S.catOfferQ||"")}" oninput="S.catOfferQ=this.value;render()">
        <select onchange="S.catOfferSeg=this.value;render()"><option value="ALL">Все сегменты</option>${ALL_CAT_SEGMENTS.map(x=>`<option ${seg===x?"selected":""}>${esc(x)}</option>`).join("")}</select>
        <select onchange="S.catOfferAud=this.value;render()"><option value="ALL">Любая ЦА</option>${ALL_AUD_FILTER.map(x=>`<option ${aud===x?"selected":""}>${esc(x)}</option>`).join("")}</select>
        <select onchange="S.catOfferSort=this.value;render()"><option value="new" ${sort==="new"?"selected":""}>Сначала новые</option><option value="cheap" ${sort==="cheap"?"selected":""}>Сначала дешевле</option><option value="exp" ${sort==="exp"?"selected":""}>Сначала дороже</option></select>
        <button class="btn btn-sm" onclick="S.catOfferKind='ALL';S.catOfferOwner='ALL';S.catOfferSeg='ALL';S.catOfferAud='ALL';S.catOfferQ='';S.catOfferSort='new';render()">Сбросить</button>
      </div>
      <div class="row">
        <div class="chips">${[["ALL","Все типы"],...Object.entries(CAT_OFFER_META).map(([k,m])=>[k,m.lbl])].map(([k,l])=>`<button class="chip chip-btn ${f===k?"active":""}" onclick="S.catOfferKind='${k}';render()">${l}</button>`).join("")}</div>
        <div class="chips">${[["ALL","Все"],["USER","Личные"],["ORG","Компании"]].map(([k,l])=>`<button class="chip chip-btn ${ow===k?"active":""}" onclick="S.catOfferOwner='${k}';render()">${l}</button>`).join("")}</div>
      </div>
    </div>
    <div class="cat-grid">
      ${list.length ? list.map(o => {
        const km = CAT_OFFER_META[o.kind] || CAT_OFFER_META.expert_offer, isOrg = o.ownerType === "ORG", m = o.media || {};
        return `<article class="cat-card">
          <div class="cat-cover" style="background:${m.photo?"#0f172a":km.grad}">
            ${m.photo ? `<img src="${esc(m.photo)}" alt="">` : `<svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,.92)" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${km.svg}</svg>`}
            <span class="cat-cover-kind badge" style="background:rgba(255,255,255,.94);color:#0f172a">${esc(km.lbl)}</span>
            <span class="cat-cover-price">${esc(o.price)}</span>
          </div>
          <div class="cat-body">
            <div class="flex" style="gap:5px"><span class="badge ${isOrg?"b-navy":""}">${isOrg?esc(o.ownerOrgName):"Личное"}</span>${offerStatusBadge(o.status)}</div>
            <div class="cat-title">${esc(o.title)}</div>
            <div class="cat-desc">${esc(o.desc)}</div>
            <div class="chips">${(o.segments||[]).slice(0,1).map(x=>`<span class="badge b-info">${esc(x)}</span>`).join("")}${m.videoUrl?`<span class="badge">Видео</span>`:""}${m.docName?`<span class="badge">${esc(m.docSize||"PDF")}</span>`:""}</div>
          </div>
          <div class="cat-foot"><span class="small">${esc(o.mode||o.format)}</span><button class="btn btn-sm btn-primary" onclick="toast('Запрос отправлен автору')">Запросить</button></div>
        </article>`;
      }).join("") : `<div class="notice">Ничего не найдено — попробуйте сбросить фильтры.</div>`}
    </div>
  </div>`;
}

function renderRequestsCatalog() {
  const reqs = getCatalogRequests();
  const f = S.catReqKind || "ALL", ow = S.catReqOwner || "ALL", seg = S.catReqSeg || "ALL", st = S.catReqStatus || "ALL", sort = S.catReqSort || "new", withDoc = !!S.catReqDoc, q = (S.catReqQ || "").trim().toLowerCase();
  let list = reqs.filter(r => r.status !== "DELETED" && r.status !== "HIDDEN" && (f === "ALL" || r.reqType === f) && (ow === "ALL" || (r.ownerType || "USER") === ow) && (seg === "ALL" || (r.segments||[]).includes(seg)) && (st === "ALL" || (st === "WITH_RESP" ? (r.responsesCnt||0) > 0 : r.status === st)) && (!withDoc || (r.media && r.media.docName)) && (!q || r.title.toLowerCase().includes(q) || (r.desc||"").toLowerCase().includes(q)));
  if (sort === "resp") list = [...list].sort((a,b) => (b.responsesCnt||0) - (a.responsesCnt||0));
  if (sort === "budget") list = [...list].sort((a,b) => parseNumPrice(b.budget) - parseNumPrice(a.budget));

  return `<div class="stack">
    <div class="notice notice-warn"><b>Черновик · Тендеры и запросы (<code>/requests</code>):</b> на живой платформе сейчас «СКОРО». Синхронизировано с ЛК <code>Мои запросы</code> и воронкой <code>/admin/procurements</code>.</div>
    <div class="grid-3">
      <div class="kpi-card" onclick="S.catReqStatus='APPROVED';render()"><span class="small">Опубликовано</span><div class="kpi-v num">${reqs.filter(r=>r.status==="APPROVED").length}</div></div>
      <div class="kpi-card" onclick="S.catReqStatus='WITH_RESP';render()"><span class="small">С ответами (Предл.)</span><div class="kpi-v num">${reqs.filter(r=>(r.responsesCnt||0)>0&&r.status!=="DELETED").length}</div></div>
      <div class="kpi-card" onclick="S.catReqStatus='PENDING_REVIEW';render()"><span class="small">На проверке</span><div class="kpi-v num">${reqs.filter(r=>r.status==="PENDING_REVIEW").length}</div></div>
    </div>
    <div class="card stack-sm">
      <div class="row"><div><h2 style="margin:0">Тендеры и запросы (${list.length})</h2><div class="small">Список задач с обложками, ТЗ и фильтрами</div></div><button class="btn btn-primary btn-sm" onclick="location.href='lk/index.html?tab=requests'">+ Создать в ЛК</button></div>
      <div class="flt-bar">
        <input placeholder="Поиск по запросам…" value="${esc(S.catReqQ||"")}" oninput="S.catReqQ=this.value;render()">
        <select onchange="S.catReqSeg=this.value;render()"><option value="ALL">Все направления</option>${ALL_CAT_SEGMENTS.map(x=>`<option ${seg===x?"selected":""}>${esc(x)}</option>`).join("")}</select>
        <select onchange="S.catReqStatus=this.value;render()"><option value="ALL" ${st==="ALL"?"selected":""}>Любой статус</option><option value="APPROVED" ${st==="APPROVED"?"selected":""}>Опубликовано</option><option value="WITH_RESP" ${st==="WITH_RESP"?"selected":""}>С ответами</option><option value="PENDING_REVIEW" ${st==="PENDING_REVIEW"?"selected":""}>На проверке</option></select>
        <select onchange="S.catReqSort=this.value;render()"><option value="new" ${sort==="new"?"selected":""}>Сначала новые</option><option value="resp" ${sort==="resp"?"selected":""}>Больше откликов</option><option value="budget" ${sort==="budget"?"selected":""}>Крупный бюджет</option></select>
        <button class="btn btn-sm" onclick="S.catReqKind='ALL';S.catReqOwner='ALL';S.catReqSeg='ALL';S.catReqStatus='ALL';S.catReqDoc=false;S.catReqQ='';S.catReqSort='new';render()">Сбросить</button>
      </div>
      <div class="row">
        <div class="chips">${[["ALL","Все типы"],...Object.entries(CAT_REQ_META).map(([k,m])=>[k,m.lbl])].map(([k,l])=>`<button class="chip chip-btn ${f===k?"active":""}" onclick="S.catReqKind='${k}';render()">${l}</button>`).join("")}</div>
        <div class="chips"><label class="chip chip-btn"><input type="checkbox" ${withDoc?"checked":""} onchange="S.catReqDoc=this.checked;render()"> Только с ТЗ</label>${[["ALL","Все"],["USER","Личные"],["ORG","Компании"]].map(([k,l])=>`<button class="chip chip-btn ${ow===k?"active":""}" onclick="S.catReqOwner='${k}';render()">${l}</button>`).join("")}</div>
      </div>
    </div>
    <div class="stack-sm">
      ${list.length ? list.map(r => {
        const rm = CAT_REQ_META[r.reqType] || CAT_REQ_META.procurement_rfq, isOrg = r.ownerType === "ORG", m = r.media || {};
        return `<article class="req-item" style="border-left-color:${rm.color}">
          <div class="req-cover" style="background:${m.photo?"#0f172a":rm.grad}">${m.photo ? `<img src="${esc(m.photo)}" alt="">` : `<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,.94)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${rm.svg}</svg>`}</div>
          <div style="min-width:0;flex:1;display:grid;gap:6px">
            <div class="row"><div class="flex"><span class="badge ${isOrg?"b-navy":""}">${isOrg?esc(r.ownerOrgName):"Личное · "+esc(fullName(S.user))}</span><span class="badge ${rm.badge}">${esc(rm.lbl)}</span>${offerStatusBadge(r.status)}</div><b class="offer-price num">${esc(r.budget)}</b></div>
            <div style="font-weight:700;font-size:15px">${esc(r.title)}</div>
            <div class="small">${esc(r.desc||"")}</div>
            <div class="row"><div class="chips"><span class="badge b-info">Откликов: ${r.responsesCnt||0}</span>${m.docName?`<span class="badge">ТЗ: ${esc(m.docName)}</span>`:""}${r.deadline?`<span class="small">${esc(r.deadline)}</span>`:""}${r.mode?`<span class="small">· ${esc(r.mode)}</span>`:""}</div><button class="btn btn-sm btn-primary" onclick="respondToDemoReq('${esc(r.id)}')">Откликнуться</button></div>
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
