// Clean redesigned Company Card (8 focused tabs) & matching public Company preview
(function () {
  const C = window.RSO_OFFER_CFG;
  const orgKey = o => String(o.name || "").replace(/\s*\(Компания [А-Я]\)\s*/g, "").trim() || o.name;
  const inpCss = "border:1px solid #cbd5e1;border-radius:10px;padding:0 11px;font-size:13.5px;background:#fff;height:38px;box-sizing:border-box;min-width:0";
  const qTip = txt => `<span title="${esc(txt)}" aria-label="${esc(txt)}" style="display:inline-grid;place-items:center;width:16px;height:16px;border-radius:999px;background:#e2e8f0;color:#475569;font-size:11px;font-weight:800;cursor:help;margin-left:4px">?</span>`;

  function ensureOrgExtras(o) {
    if (!Array.isArray(o.phones)) o.phones = o.pubPhone ? [{ label: "Офис", val: o.pubPhone }] : [{ label: "Офис", val: "+7 495 000-00-00" }];
    if (!Array.isArray(o.addresses)) o.addresses = [{ label: "Главный офис", val: o.city ? `${o.city}, ул. Спортивная, д. 1` : "" }];
    if (!Array.isArray(o.gallery)) o.gallery = [];
    if (!Array.isArray(o.presentations)) o.presentations = o.pdf ? [{ name: o.pdf, size: "4.2 МБ", kind: "Презентация" }] : [{ name: "Презентация_компании_2027.pdf", size: "4.2 МБ", kind: "Презентация" }, { name: "Лицензия_и_сертификаты.pdf", size: "1.8 МБ", kind: "Сертификат / лицензия" }];
    if (!Array.isArray(o.videos)) o.videos = o.videoUrl ? [{ title: "Видео о компании", url: o.videoUrl }] : [{ title: "Обзор площадки / продукта", url: "https://rutube.ru/video/demo-company" }];
    if (!Array.isArray(o.orgEvents)) o.orgEvents = [{ id: 1, title: "Отраслевой форум «СпортБизнес 2027»", date: "18.03.2027", city: o.city || "Москва", role: "Партнёр / спонсор", status: "Опубликовано", desc: "Деловая программа по коммерциализации арен и спонсорским активациям.", url: "https://rusport.org/events/sportbusiness-2027" }];
    return o;
  }
  function getOrgOffers(o) {
    try {
      const raw = localStorage.getItem(C.KEY);
      const arr = raw ? RSO_D04.normalizeRoles(JSON.parse(raw)).user.offers : C.DEFAULT_OFFERS;
      return (arr || []).filter(x => x.ownerType === "ORG" && x.status !== "DELETED" && (x.ownerOrgId === o.id));
    } catch (e) { return []; }
  }

  window.renderOrgCardPage = function () {
    const o = ensureOrgExtras(S.orgs.find(x => x.id === S.activeOrgId) || S.orgs[0]);
    const isPendingMod = o.modStatus === "PENDING_REVIEW";
    const canEdit = ["OWNER","ADMIN"].includes(o.role) && !isPendingMod;
    const valid = ["main", "dicts", "media", "contacts", "offers", "portfolio", "team", "events", "req"];
    if (!valid.includes(S.orgTab)) S.orgTab = "main";
    const orgOffers = getOrgOffers(o);
    const coreTabs = [
      ["main", "Профиль"],
      ["dicts", "Деятельность"],
      ["media", "Медиа"],
      ["contacts", "Контакты"],
      ["req", "Реквизиты"],
      ["portfolio", `Портфолио (${(o.cases||[]).length})`],
      ["team", `Команда (${(o.team||[]).length})`]
    ];
    const extraTabs = [
      ["offers", `Предложения (${orgOffers.length})`],
      ["events", `Мероприятия (${(o.orgEvents||[]).length})`]
    ];
    let body = "";
    if (S.orgTab === "dicts") body = orgTabDicts(o, canEdit);
    else if (S.orgTab === "media") body = orgTabMedia(o, canEdit);
    else if (S.orgTab === "contacts") body = orgTabContacts(o, canEdit);
    else if (S.orgTab === "offers") body = orgTabOffers(o, orgOffers, !!o.role && !isPendingMod);
    else if (S.orgTab === "portfolio") body = orgTabPortfolio(o, !!o.role && !isPendingMod);
    else if (S.orgTab === "team") body = orgTabTeam(o, isPendingMod);
    else if (S.orgTab === "events") body = orgTabEvents(o, !!o.role && !isPendingMod);
    else if (S.orgTab === "req") body = renderOrgReq(o);
    else body = orgTabMain(o, canEdit);

    const modBanner = isPendingMod
      ? `<div class="notice row" style="padding:10px 14px;align-items:center"><span>⏳ <b>Компания на модерации</b> — редактирование заблокировано до решения модератора. Чтобы внести правки, сначала отзовите заявку в черновик.</span>${o.role==="OWNER"?`<button type="button" class="btn btn-sm" onclick="withdrawOrgModeration(${o.id})">↩️ Отозвать заявку</button>`:""}</div>`
      : "";

    const coreHtml = coreTabs.map(([k,l])=>`<button type="button" class="tab ${S.orgTab===k?"active":""}" onclick="goOrgTab('${k}')">${l}</button>`).join("");
    const extraHtml = extraTabs.map(([k,l])=>{
      const act = S.orgTab === k;
      const st = act
        ? "background:#047857;color:#fff;border-color:#047857;font-weight:700"
        : "background:#ecfdf5;color:#065f46;border-color:#a7f3d0;font-weight:600";
      return `<button type="button" class="tab ${act?"active":""}" style="${st}" onclick="goOrgTab('${k}')">${l}</button>`;
    }).join("");

    return `<div class="row">
      <div class="flex"><button type="button" class="btn btn-sm" onclick="goPage('companies')">← Мои компании</button><h1>${esc(o.name)}</h1></div>
      <button type="button" class="btn btn-primary btn-sm" onclick="location.href='../?v=rso57#/companies/${o.id}'">Смотреть на сайте ↗</button>
    </div>
    <div class="tabs" style="align-items:center">${coreHtml}<span style="width:1px;height:22px;background:#cbd5e1;margin:0 4px" aria-hidden="true"></span>${extraHtml}</div>
    ${modBanner}
    ${body}`;
  };
  window.withdrawOrgModeration = function (orgId) {
    const o = S.orgs.find(x => x.id === orgId); if (!o || o.role !== "OWNER" || o.modStatus !== "PENDING_REVIEW") return;
    o.modStatus = "DRAFT"; render(); toast("Заявка отозвана в черновик — можно редактировать");
  };

  function orgTabMain(o, canEdit) {
    const dis = canEdit ? "" : "disabled", stCls = o.modStatus==="APPROVED"?"b-ok":o.modStatus==="PENDING_REVIEW"?"b-warn":"b-err";
    const oTypes = (Array.isArray(o.orgTypes) && o.orgTypes.length) ? o.orgTypes : (o.orgType ? [o.orgType] : []);
    const y = Number(o.foundedYear);
    const ac = (window.RSO_D04 && y) ? RSO_D04.calcCompanyAgeCode(y, o.regDate) : "";
    const ageLbl = ac ? RSO_D04.nameOf("CompanyAge", ac) : "";
    return `<div class="grid-main">
      <div class="card stack">
        <div class="flex" style="gap:14px">
          <button type="button" class="avatar-btn" style="border-radius:16px" onclick="openOrgLogoModal(${o.id})"><div class="logo xl">${o.logoData?`<img src="${esc(o.logoData)}" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:16px">`:esc(orgShort(o))}</div><span class="avatar-cap">📷</span></button>
          <div class="stack-sm" style="gap:4px">
            <h2 style="font-size:20px">${esc(o.name)}</h2>
            <div class="small">${esc(o.legalName)} · ИНН <b class="num">${esc(o.inn||"—")}</b></div>
            <div class="chip-list">
              <span class="badge ${stCls}">${esc(DICTS.modLabels[o.modStatus]||o.modStatus)}</span>
              ${o.role?`<span class="badge b-navy">${esc(DICTS.orgRoles[o.role])}</span>`:""}
              ${oTypes.map(t=>`<span class="badge" style="background:#eff6ff;color:#1d4ed8;border-color:#bfdbfe">${esc(t)}</span>`).join("")}
            </div>
          </div>
        </div>
        <div class="grid-2">
          <div class="field"><label>Название бренда *</label><input type="text" id="og-name" value="${esc(o.name)}" ${dis}></div>
          <div class="field"><label>Официальное название *</label><input type="text" id="og-legal" value="${esc(o.legalName)}" ${dis}></div>
          <div class="field"><label>Размер компании</label><select id="og-size" ${dis}>${DICTS.sizes.map(t=>`<option ${o.size===t?"selected":""}>${esc(t)}</option>`).join("")}</select></div>
          <div class="field">
            <label>Год основания ${ageLbl?`<span class="badge" style="margin-left:6px;font-weight:500">${esc(ageLbl)}</span>`:""}</label>
            <input type="number" id="og-year" min="1900" max="2026" value="${esc(o.foundedYear||"")}" placeholder="2018" ${dis}>
            <div class="small">Возраст компании для фильтров каталога считается автоматически.</div>
          </div>
        </div>
        <div class="field"><label>Короткий анонс для каталога</label><input type="text" id="og-short" value="${esc(o.shortSummary||"")}" placeholder="Одна фраза о пользе компании" ${dis}></div>
        <div class="field"><label>Описание компании *</label><textarea id="og-desc" rows="4" ${dis}>${esc(o.desc||"")}</textarea></div>
        <div class="grid-2">
          <div class="field">
            <label>Страна ${flagCountry(o.country||"Россия", true)}</label>
            <select id="og-country" ${dis} onchange="const x=S.orgs.find(q=>q.id===${o.id});if(x){x.country=this.value;x.city='';x.region='';render();}">${DICTS.countries.map(c=>`<option ${o.country===c?"selected":""}>${esc(c)}</option>`).join("")}</select>
            ${o.country==="Другое"?`<input type="text" style="margin-top:6px" placeholder="Предложите страну (укажите ваш вариант)…" value="${esc(o.customCountry||"")}" ${dis} oninput="const x=S.orgs.find(q=>q.id===${o.id});if(x)x.customCountry=this.value">`:""}
          </div>
          <div class="field">
            <label>Город и регион</label>
            <button type="button" class="btn btn-sm" ${dis} style="display:flex;align-items:center;justify-content:space-between;width:100%;height:38px;padding:0 11px;border-radius:10px;border:1px solid #cbd5e1;background:#fff;font-size:13.5px;font-weight:500;text-align:left;gap:8px;overflow:hidden" onclick="openCityPicker('activeOrg')">
              <span style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${o.city ? geoInlineHtml(o.country, o.city, o.region, {sm:true}) : "Выбрать город…"}</span>
              <span class="small" style="flex:0 0 auto">Изменить</span>
            </button>
          </div>
        </div>
        ${canEdit?`<div class="row"><button type="button" class="btn btn-primary" onclick="saveOrgMain(${o.id})">Сохранить профиль</button>${o.role==="OWNER"?`<button type="button" class="btn btn-red btn-sm" onclick="openDeleteOrgModal(${o.id})">Удалить компанию</button>`:""}</div>`:""}
      </div>
      <div class="card stack-sm">
        <h3>Статус</h3>
        <div class="status-item"><span class="small">Модерация</span><span class="badge ${stCls}">${esc(DICTS.modLabels[o.modStatus]||o.modStatus)}</span></div>
        <div class="status-item"><span class="small">ФНС</span><span class="badge ${o.fnsChecked?"b-info":""}">${o.fnsChecked?"Проверена":"Не проверена"}</span></div>
        <div class="status-item"><span class="small">Ваша роль</span><span class="badge">${o.role?esc(DICTS.orgRoles[o.role]):"Гость"}</span></div>
        <div class="small" style="margin-top:4px">Тип организации, товары и услуги, аудитория и виды спорта настраиваются во вкладке <button type="button" class="pick-link" style="padding:0" onclick="goOrgTab('dicts')">«Деятельность»</button>, логотипы и видео — в <b>«Медиа»</b>.</div>
      </div>
    </div>`;
  }

  window.openOrgAudiencePicker = function () {
    const audItems = [
      ...(window.RSO_D04 ? RSO_D04.byDict("OrgType").filter(x => x.code !== "other").map(x => x.name) : []),
      "Частные лица"
    ];
    if (typeof openMultiPicker === "function") {
      openMultiPicker("activeOrg", "audience", "Для кого работает компания", [{ group: "Типы организаций и частные лица", items: audItems }], audItems.length, "Выберите типы организаций из единого справочника или отметьте «Частные лица».");
    }
  };

  function orgTabDicts(o, canEdit) {
    const dis = canEdit ? "" : "disabled";
    const oTypes = (Array.isArray(o.orgTypes) && o.orgTypes.length) ? o.orgTypes : (o.orgType ? [o.orgType] : []);
    const oTypeCodes = (Array.isArray(o.orgTypeCodes) && o.orgTypeCodes.length) ? o.orgTypeCodes : oTypes.map(n => window.RSO_D04 ? RSO_D04.codeOf("OrgType", n) : "").filter(Boolean);
    const hasVenue = oTypeCodes.includes("venue");
    const curDirs = (Array.isArray(o.directionCodes) && o.directionCodes.length) ? o.directionCodes : (o.directions||[]).map(n => window.RSO_D04 ? RSO_D04.codeOf("SportDirection", n) : "").filter(Boolean);
    const allDirs = window.RSO_D04 ? RSO_D04.grouped("SportDirection").flatMap(g => g.items) : [];
    const shortDir = (typeof DIR_SHORT_LABEL === "object" && DIR_SHORT_LABEL) || {};
    const stepBox = (ico, title, sub, bodyHtml, actBtn = "") => `<div style="padding:14px 16px;border:1px solid #e2e8f0;border-radius:12px;background:#fff">
      <div class="row" style="align-items:flex-start;margin-bottom:8px">
        <div style="min-width:0;flex:1">
          <div style="font-size:15px;font-weight:700;color:#0f172a">${ico} ${title}</div>
          <div class="small" style="color:#64748b;margin-top:2px">${sub}</div>
        </div>
        ${actBtn}
      </div>
      ${bodyHtml}
    </div>`;
    const chipsView = (arr, empty="Не выбрано") => `<div class="flex" style="gap:6px;flex-wrap:wrap">${(arr||[]).length ? arr.map(x=>`<span class="off-chip-x">${esc(x)}</span>`).join("") : `<span class="small" style="color:#94a3b8">${empty}</span>`}</div>`;
    return `<div class="card stack" style="gap:12px">
      ${stepBox("🏢", "Кто мы?", "Укажите, чем занимается ваша организация",
        chipsView(oTypes, "Не выбрано") + (hasVenue ? `<div style="margin-top:10px;padding:9px 11px;border-left:3px solid #2563eb;background:#f8fafc;border-radius:8px">
          <div class="row" style="margin-bottom:5px"><b style="font-size:12.5px">🏟️ Типы спортивных объектов</b>${canEdit?`<button type="button" class="off-btn" onclick="openVenuePicker('activeOrg')">${(o.venueTypes||[]).length?"Изменить":"Выбрать"}</button>`:""}</div>
          ${chipsView(o.venueTypes||[], "Не выбраны")}
        </div>` : ""),
        canEdit?`<button type="button" class="off-btn" onclick="openOrgTypesPicker('activeOrg')">${oTypes.length?"Изменить":"Выбрать"}</button>`:""
      )}
      ${stepBox("🛠️", "Что мы делаем?", "Товары и услуги вашей организации",
        chipsView(o.niches||[], "Не выбрано"),
        canEdit?`<button type="button" class="off-btn" onclick="openNichesPicker('activeOrg')">${(o.niches||[]).length?"Изменить":"Выбрать"}</button>`:""
      )}
      ${stepBox("🎯", "Для кого мы работаем?", "Ваша целевая аудитория",
        `<div style="display:flex;flex-wrap:wrap;gap:6px">${allDirs.map(item => {
          const on = curDirs.includes(item.code);
          return `<button type="button" ${dis} title="${esc(item.name)}" onclick="toggleOrgDirection(${o.id},'${item.code}')" style="font-size:12px;line-height:1.25;padding:5px 11px;border-radius:999px;cursor:${canEdit?"pointer":"default"};border:1px solid ${on?"#16337f":"#cbd5e1"};background:${on?"#16337f":"#f8fafc"};color:${on?"#fff":"#1e293b"};font-weight:${on?"600":"500"}">${on?"✓ ":""}${esc(shortDir[item.code]||item.name)}</button>`;
        }).join("")}</div>`
      )}
      ${stepBox("⚽", "В каких видах спорта?", "Перечислите виды спорта",
        chipsView(o.sports||[], "Не выбрано"),
        canEdit?`<button type="button" class="off-btn" onclick="openSportsPicker('activeOrg')">${(o.sports||[]).length?"Изменить":"Выбрать"}</button>`:""
      )}
    </div>`;
  }

  function orgTabContacts(o, canEdit) {
    const dis = canEdit ? "" : "disabled", soc = o.socials || {};
    const socList = [["telegram","Telegram","tg"],["vk","ВКонтакте","vk"],["vkvideo","VK Видео","vkv"],["max","MAX","max"],["youtube","YouTube","yt"],["rutube","Rutube","rt"],["dzen","Дзен","dz"]];
    return `<div class="stack">
      <div class="grid-2" style="align-items:start">
        <div class="card stack-sm">
          <h3>Почта и сайт</h3>
          <div class="field">
            <label style="display:flex;align-items:center">Служебный email ${qTip("Отображается только в админке и используется для уведомлений о заявках. На публичной странице компании не публикуется.")}</label>
            <input type="email" id="og-leads" value="${esc(o.leadsEmail||"")}" placeholder="leads@company.ru" ${dis}>
          </div>
          <div class="field"><label>Публичный email</label><input type="email" id="og-email" value="${esc(o.pubEmail||"")}" placeholder="info@company.ru" ${dis}></div>
          <div class="field"><label>Официальный сайт</label><input type="url" id="og-site" value="${esc(o.site||"")}" placeholder="https://company.ru" ${dis}></div>
        </div>
        <div class="card stack-sm">
          <div class="row"><h3>Телефоны</h3>${canEdit?`<button type="button" class="off-btn" onclick="addOrgPhone(${o.id})">+ Телефон</button>`:""}</div>
          <div class="stack-sm" style="gap:8px">
            ${o.phones.map((p,i)=>`<div style="display:grid;grid-template-columns:120px minmax(0,1fr) ${canEdit&&o.phones.length>1?"32px":""};gap:6px;align-items:center">
              <input type="text" style="${inpCss}" value="${esc(p.label)}" placeholder="Отдел" ${dis} onchange="S.orgs.find(x=>x.id===${o.id}).phones[${i}].label=this.value">
              <input type="tel" style="${inpCss}" value="${esc(p.val)}" placeholder="+7 495 000-00-00" ${dis} onchange="S.orgs.find(x=>x.id===${o.id}).phones[${i}].val=this.value">
              ${canEdit&&o.phones.length>1?`<button type="button" class="off-btn dang" style="height:36px;padding:0" onclick="S.orgs.find(x=>x.id===${o.id}).phones.splice(${i},1);render()">×</button>`:""}
            </div>`).join("")}
          </div>
          <div class="row" style="margin-top:8px"><h3>Адреса</h3>${canEdit?`<button type="button" class="off-btn" onclick="addOrgAddr(${o.id})">+ Адрес</button>`:""}</div>
          <div class="stack-sm" style="gap:8px">
            ${o.addresses.map((a,i)=>`<div style="display:grid;grid-template-columns:120px minmax(0,1fr) ${canEdit&&o.addresses.length>1?"32px":""};gap:6px;align-items:center">
              <input type="text" style="${inpCss}" value="${esc(a.label)}" placeholder="Офис / арена" ${dis} onchange="S.orgs.find(x=>x.id===${o.id}).addresses[${i}].label=this.value">
              <input type="text" style="${inpCss}" value="${esc(a.val)}" placeholder="Город, улица, дом" ${dis} onchange="S.orgs.find(x=>x.id===${o.id}).addresses[${i}].val=this.value">
              ${canEdit&&o.addresses.length>1?`<button type="button" class="off-btn dang" style="height:36px;padding:0" onclick="S.orgs.find(x=>x.id===${o.id}).addresses.splice(${i},1);render()">×</button>`:""}
            </div>`).join("")}
          </div>
        </div>
      </div>
      <div class="card stack-sm">
        <h3>Соцсети и видеоканалы</h3>
        <div class="grid-2">${socList.map(([k,l,ico])=>`<div style="display:grid;grid-template-columns:30px 104px minmax(0,1fr);gap:8px;align-items:center">${brandIcon(ico)}<span style="font-size:13px;font-weight:600">${l}</span><input id="og-soc-${k}" type="url" value="${esc(soc[k]||"")}" placeholder="https://…" ${dis} style="${inpCss}"></div>`).join("")}</div>
        ${canEdit?`<div class="flex"><button type="button" class="btn btn-primary btn-sm" onclick="saveOrgContacts(${o.id})">Сохранить контакты</button></div>`:""}
      </div>
    </div>`;
  }
  window.addOrgPhone = id => { ensureOrgExtras(S.orgs.find(x=>x.id===id)).phones.push({label:"Отдел",val:""}); render(); };
  window.addOrgAddr = id => { ensureOrgExtras(S.orgs.find(x=>x.id===id)).addresses.push({label:"Филиал",val:""}); render(); };

  function orgTabOffers(o, list, canEdit) {
    return `<div class="card stack">
      <div class="row"><div><h2 style="margin:0">Предложения компании</h2><div class="small">Управляйте публикациями или переходите на публичную страницу предложения.</div></div>${canEdit?`<button type="button" class="btn btn-primary btn-sm" onclick="openOrgOfferModal(${o.id})">+ Создать предложение</button>`:""}</div>
      ${list.length ? `<div class="off-list">${list.map(x => { const km = C.KIND_META[x.kind] || C.KIND_META.service_product; const isPend = x.status === "PENDING_REVIEW"; const openAct = isPend ? `openLkOfferViewModal('${esc(x.id)}')` : `openLkOfferModal('${esc(x.id)}')`; return `<div class="off-row" style="border-left-color:${km.color}"><div class="off-body"><div class="off-top"><div class="flex" style="gap:6px"><span class="badge ${km.badge}">${esc(km.lbl)}</span><span class="small">${esc(x.format)}</span></div><div class="flex" style="gap:8px"><span class="off-price">${esc((x.price&&String(x.price).trim())||"Без цены")}</span><span class="badge ${x.status==="APPROVED"?"b-ok":isPend?"b-warn":"b-info"}">${x.status==="APPROVED"?"Опубликовано":isPend?"На проверке":x.status==="HIDDEN"?"Скрыто":"Черновик"}</span></div></div><button type="button" class="off-title-btn" onclick="${openAct}">${esc(x.title)}</button><div class="off-desc">${esc(x.desc)}</div><div class="off-acts" style="width:100%;padding-top:8px;margin-top:4px;border-top:1px solid #f1f5f9"><a class="off-btn" style="text-decoration:none" href="../index.html#/offers/${esc(x.id)}" target="_blank" rel="noopener">↗️ Открыть страницу</a>${canEdit?(isPend?`<button type="button" class="off-btn" disabled title="На модерации — сначала отзовите" style="opacity:.52;cursor:not-allowed">🔒 Править</button>`:`<button type="button" class="off-btn" onclick="openLkOfferModal('${esc(x.id)}')">✏️ Править</button>`):""}</div></div></div>`; }).join("")}</div>` : `<div class="notice notice-info">У этой компании пока нет предложений.</div>`}
    </div>`;
  }
  window.openOrgOfferModal = function (orgId) {
    if (typeof window.openLkOfferModal === "function") {
      window.openLkOfferModal(null);
      if (window._lkDraft) {
        window._lkDraft.ownerType = "ORG";
        window._lkDraft.ownerOrgId = orgId;
        window._lkDraft.kind = "service_product";
        window._lkDraft.offerFormatCode = "service_product_service";
        window._lkDraft.format = window.RSO_D04 ? RSO_D04.conditionName("service_product_service") : (C.FORMATS.service_product[0] || "");
        window.renderLkOfferModal();
      }
    }
  };

  function orgTabMedia(o, canEdit) {
    return `<div class="stack">
      <div class="grid-2" style="align-items:start">
        <div class="card stack-sm">
          <h3>Логотип компании</h3>
          <div class="small">До 5 МБ (JPG, PNG, WebP → квадрат 256×256). Светлая/монохромная версия — опционально (из in_Sport).</div>
          <div class="off-drop">
            <div class="flex" style="gap:10px;align-items:center"><div class="logo" style="width:52px;height:52px;border-radius:12px">${o.logoData?`<img src="${esc(o.logoData)}" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:12px">`:esc(orgShort(o))}</div><div><b>Основной логотип</b><div class="small">${o.logoData?"Загружен":"Пока инициалы"}</div></div></div>
            ${canEdit?`<button type="button" class="off-btn" onclick="openOrgLogoModal(${o.id})">Изменить</button>`:""}
          </div>
          <div class="off-drop">
            <div><b style="font-size:13px">Монохромная версия</b><div class="small">${o.logoDarkData?"Загружена (для тёмного фона)":"Опционально"}</div></div>
            ${canEdit?`<label class="off-upload-lbl">${o.logoDarkData?"Заменить":"Загрузить"}<input type="file" accept="image/*" onchange="pickOrgImg(${o.id},'logoDarkData',this)"></label>`:""}
          </div>
        </div>
        <div class="card stack-sm">
          <h3>Обложка шапки (16:9)</h3>
          <div class="small">Фон верхней карточки на странице компании. JPG, PNG или WebP до 8 МБ (1600×900).</div>
          <div style="height:108px;border-radius:12px;overflow:hidden;border:1px solid var(--line);background:${o.coverData?"#0f172a":"linear-gradient(125deg,#0f2c66,#12367c 65%,#244ba8)"};display:grid;place-items:center;color:rgba(255,255,255,.8);font-size:12.5px">
            ${o.coverData?`<img src="${esc(o.coverData)}" alt="" style="width:100%;height:100%;object-fit:cover">`:`Стандартный фон РСО`}
          </div>
          ${canEdit?`<div class="flex" style="gap:6px"><label class="off-upload-lbl">${o.coverData?"Заменить обложку":"Загрузить обложку"}<input type="file" accept="image/*" onchange="pickOrgImg(${o.id},'coverData',this)"></label>${o.coverData?`<button type="button" class="off-btn dang" onclick="S.orgs.find(x=>x.id===${o.id}).coverData='';render()">Убрать</button>`:""}</div>`:""}
        </div>
      </div>

      <div class="card stack-sm">
        <div class="row"><div><h3>Фотогалерея компании <span class="badge">${o.gallery.length} / 10</span></h3><div class="small">Офис, арена, производство, команда и мероприятия. До 10 фото, JPG/PNG/WebP до 8 МБ (16:9).</div></div>${canEdit&&o.gallery.length<10?`<label class="off-upload-lbl">+ Добавить фото<input type="file" multiple accept="image/*" onchange="addOrgGallery(${o.id},this)"></label>`:""}</div>
        ${o.gallery.length?`<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(136px,1fr));gap:10px">${o.gallery.map((g,i)=>`<div style="position:relative;border-radius:10px;overflow:hidden;border:1px solid var(--line);height:88px"><img src="${esc(g.data)}" alt="" style="width:100%;height:100%;object-fit:cover;display:block">${canEdit?`<button type="button" style="position:absolute;top:5px;right:5px;width:20px;height:20px;border-radius:99px;border:0;background:rgba(15,23,42,.82);color:#fff;cursor:pointer;font-size:12px;line-height:1" onclick="S.orgs.find(x=>x.id===${o.id}).gallery.splice(${i},1);render()">×</button>`:""}</div>`).join("")}</div>`:`<div class="small" style="padding:14px;border:1px dashed #cbd5e1;border-radius:10px;text-align:center">Фотогалерея пока пуста — добавьте до 10 фотографий компании.</div>`}
      </div>

      <div class="grid-2" style="align-items:start">
        <div class="card stack-sm">
          <div class="row"><div><h3>Презентации и документы (${o.presentations.length})</h3><div class="small">Презентация, медиакит, каталог, сертификаты и лицензии (до 20 МБ).</div></div>${canEdit?`<label class="off-upload-lbl">+ Файл<input type="file" multiple accept=".pdf,.ppt,.pptx,.doc,.docx,.xls,.xlsx" onchange="addOrgPres(${o.id},this)"></label>`:""}</div>
          ${o.presentations.map((p,i)=>`<div class="pick-box"><div style="min-width:0"><div class="flex" style="gap:6px"><span class="badge b-info">${esc(p.kind||"Документ")}</span><b style="font-size:12.5px">${esc(p.name)}</b></div><div class="small">${esc(p.size)}</div></div>${canEdit?`<button type="button" class="off-btn dang" onclick="S.orgs.find(x=>x.id===${o.id}).presentations.splice(${i},1);render()">×</button>`:""}</div>`).join("")}
        </div>
        <div class="card stack-sm">
          <div class="row"><div><h3>Видео о компании (${o.videos.length})</h3><div class="small">Ссылки на RuTube, VK Видео или YouTube.</div></div>${canEdit?`<button type="button" class="off-btn" onclick="addOrgVideo(${o.id})">+ Видео</button>`:""}</div>
          ${o.videos.map((v,i)=>`<div class="pick-box"><div style="min-width:0"><div style="font-weight:600;font-size:12.5px">${esc(v.title||"Видео")}</div><div class="small" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(v.url)}</div></div>${canEdit?`<button type="button" class="off-btn dang" onclick="S.orgs.find(x=>x.id===${o.id}).videos.splice(${i},1);render()">×</button>`:""}</div>`).join("")}
        </div>
      </div>
    </div>`;
  }
  window.pickOrgImg = (id, key, inp) => { const f = inp.files && inp.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => { S.orgs.find(x=>x.id===id)[key] = r.result; render(); toast("Изображение обновлено"); }; r.readAsDataURL(f); };
  window.addOrgGallery = (id, inp) => { const o = ensureOrgExtras(S.orgs.find(x=>x.id===id)); const fl = [...(inp.files||[])].slice(0, Math.max(0, 10 - o.gallery.length)); if (!fl.length) return toast("Достигнут лимит 10 фото"); let left = fl.length; fl.forEach(f => { const r = new FileReader(); r.onload = () => { o.gallery.push({ name:f.name, data:r.result }); if (--left===0) render(); }; r.readAsDataURL(f); }); };

  function orgTabPortfolio(o, canEdit) {
    const cases = o.cases || [];
    return `<div class="card stack-sm">
      <div class="row"><div><h3 style="margin:0">Кейсы и реализованные проекты (${cases.length})</h3><div class="small">Общие презентации, фотогалерея и видео компании перенесены во вкладку <b>«Медиа»</b>.</div></div>${canEdit?`<button type="button" class="btn btn-primary btn-sm" onclick="openOrgCaseModal(${o.id}, -1)">+ Новый кейс</button>`:""}</div>
      ${cases.length ? `<div class="off-list">${cases.map((c,i)=>`<div class="off-row" style="border-left-color:var(--navy)"><div class="off-body"><div class="off-top"><button type="button" class="off-title-btn" onclick="openOrgCaseModal(${o.id}, ${i})">${esc(c.title)}</button><div class="flex" style="gap:6px"><span class="badge ${c.status==="Опубликован"?"b-ok":"b-info"}">${esc(c.status||"Черновик")}</span></div></div><div class="small">${esc(c.client||"Клиент не указан")} · ${esc(c.year||"—")}${c.scale?` · ${esc(c.scale)}`:""}${(c.files||[]).length?` · Файлов: ${c.files.length}`:""}${(c.photos||[]).length?` · Фото: ${c.photos.length}`:""}</div><div class="off-foot"><div class="off-desc" style="flex:1">${esc(c.desc)} ${c.result?`<b>Результат:</b> ${esc(c.result)}`:""}</div>${canEdit?`<div class="off-acts"><button type="button" class="off-btn" onclick="openOrgCaseModal(${o.id}, ${i})">Править</button><button type="button" class="off-btn dang" onclick="S.orgs.find(x=>x.id===${o.id}).cases.splice(${i},1);render()">Удалить</button></div>`:""}</div></div></div>`).join("")}</div>` : `<div class="small">Кейсов пока нет.</div>`}
    </div>`;
  }
  window.openOrgCaseModal = function (orgId, idx) {
    const o = S.orgs.find(x => x.id === orgId); if (!o) return;
    o.cases = o.cases || [];
    const c = idx >= 0 ? o.cases[idx] : { title:"", client:"", year:"2026", scale:"", desc:"", result:"", videoUrl:"", status:"Черновик", files:[], photos:[] };
    window._ocDraft = {
      orgId, idx,
      title: c.title||"", client: c.client||"", year: c.year||"2026", scale: c.scale||"",
      desc: c.desc||"", result: c.result||"", videoUrl: c.videoUrl||"", status: c.status||"Черновик",
      files: Array.isArray(c.files) ? [...c.files] : [],
      photos: Array.isArray(c.photos) ? [...c.photos] : []
    };
    renderOrgCaseModal();
  };
  window.syncOcDraft = function () {
    const d = window._ocDraft; if (!d) return;
    const map = [["oc-t","title"],["oc-cl","client"],["oc-y","year"],["oc-sc","scale"],["oc-d","desc"],["oc-r","result"],["oc-v","videoUrl"],["oc-s","status"]];
    map.forEach(([id,k]) => { const el = $(id); if (el) d[k] = el.value; });
  };
  window.pickOcFiles = function (inp) {
    syncOcDraft();
    [...(inp.files||[])].forEach(f => window._ocDraft.files.push({ name:f.name, size: f.size>1048576 ? (f.size/1048576).toFixed(1)+" МБ" : Math.max(1,Math.round(f.size/1024))+" КБ" }));
    renderOrgCaseModal();
  };
  window.pickOcPhotos = function (inp) {
    syncOcDraft();
    const fl = [...(inp.files||[])]; let left = fl.length; if (!left) return;
    fl.forEach(f => { const r = new FileReader(); r.onload = () => { window._ocDraft.photos.push({ name:f.name, data:r.result }); if (--left===0) renderOrgCaseModal(); }; r.readAsDataURL(f); });
  };
  window.renderOrgCaseModal = function () {
    const d = window._ocDraft; if (!d) return;
    openM(d.idx >= 0 ? "Редактировать кейс" : "Новый кейс", `<div class="stack">
      <div class="field"><label>Название кейса *</label><input type="text" id="oc-t" value="${esc(d.title)}" placeholder="Например: Запуск спонсорского пакета арены"></div>
      <div class="grid-3" style="display:grid;grid-template-columns:1.4fr .8fr 1fr;gap:10px">
        <div class="field"><label>Клиент / партнёр</label><input type="text" id="oc-cl" value="${esc(d.client)}"></div>
        <div class="field"><label>Год</label><input type="text" id="oc-y" value="${esc(d.year)}" placeholder="2026"></div>
        <div class="field"><label>Масштаб / бюджет</label><input type="text" id="oc-sc" value="${esc(d.scale)}" placeholder="15 млн ₽"></div>
      </div>
      <div class="field"><label>Задача и решение *</label><textarea id="oc-d" rows="3" placeholder="Что сделали для клиента…">${esc(d.desc)}</textarea></div>
      <div class="grid-2">
        <div class="field"><label>Результат / цифры</label><input type="text" id="oc-r" value="${esc(d.result)}" placeholder="+28% выручки за сезон"></div>
        <div class="field"><label>Ссылка на видео / проект</label><input type="url" id="oc-v" value="${esc(d.videoUrl)}" placeholder="https://rutube.ru/..."></div>
      </div>
      <div class="grid-2" style="align-items:start">
        <div class="field"><label>Файлы и презентации</label>
          <div class="off-drop" style="padding:10px 12px;gap:8px">
            <div class="flex" style="gap:5px;min-width:0;flex:1">${d.files.length ? d.files.map((f,i)=>`<span class="off-chip-x">${esc(f.name)} (${esc(f.size)})<button type="button" onclick="syncOcDraft();window._ocDraft.files.splice(${i},1);renderOrgCaseModal()">×</button></span>`).join("") : `<span class="small">PDF, PPTX, DOCX, XLSX</span>`}</div>
            <label class="off-upload-lbl">+ Файлы<input type="file" multiple accept=".pdf,.ppt,.pptx,.doc,.docx,.xls,.xlsx" onchange="pickOcFiles(this)"></label>
          </div>
        </div>
        <div class="field"><label>Фото и скриншоты</label>
          <div class="off-drop" style="padding:10px 12px;gap:8px">
            <div class="flex" style="gap:6px;min-width:0;flex:1">${d.photos.length ? d.photos.map((p,i)=>`<span style="position:relative;display:inline-block"><img src="${esc(p.data)}" alt="" style="width:46px;height:36px;object-fit:cover;border-radius:7px;border:1px solid var(--line);display:block"><button type="button" style="position:absolute;top:-5px;right:-5px;width:16px;height:16px;border-radius:99px;border:0;background:#0f172a;color:#fff;font-size:10px;cursor:pointer;line-height:1" onclick="syncOcDraft();window._ocDraft.photos.splice(${i},1);renderOrgCaseModal()">×</button></span>`).join("") : `<span class="small">JPG, PNG, WebP</span>`}</div>
            <label class="off-upload-lbl">+ Фото<input type="file" multiple accept="image/*" onchange="pickOcPhotos(this)"></label>
          </div>
        </div>
      </div>
      <div class="row" style="padding-top:8px;border-top:1px solid var(--line)">
        <select id="oc-s" style="${inpCss};width:160px"><option ${d.status==="Опубликован"?"selected":""}>Опубликован</option><option ${d.status!=="Опубликован"?"selected":""}>Черновик</option></select>
        <div class="flex" style="gap:6px"><button type="button" class="btn btn-primary btn-sm" onclick="saveOrgCase()">Сохранить кейс</button><button type="button" class="off-btn" onclick="closeModal()">Отмена</button></div>
      </div>
    </div>`);
  };
  window.saveOrgCase = function () {
    syncOcDraft(); const d = window._ocDraft;
    if (!d.title.trim() || !d.desc.trim()) return toast("Заполните название и описание");
    const o = S.orgs.find(x => x.id === d.orgId);
    const obj = { title:d.title.trim(), client:d.client.trim(), year:d.year.trim(), scale:d.scale.trim(), desc:d.desc.trim(), result:d.result.trim(), videoUrl:d.videoUrl.trim(), status:d.status, files:[...d.files], photos:[...d.photos] };
    if (d.idx >= 0) o.cases[d.idx] = { ...o.cases[d.idx], ...obj }; else o.cases.unshift(obj);
    closeModal(); render(); toast("Кейс сохранён");
  };
  window.addOrgPres = (id, inp) => { const o = ensureOrgExtras(S.orgs.find(x=>x.id===id)); [...(inp.files||[])].forEach(f=>o.presentations.push({name:f.name,size:(f.size/1048576).toFixed(1)+" МБ",kind:"Документ"})); render(); };
  window.addOrgVideo = id => { openM("Добавить видео", `<div class="stack"><div class="field"><label>Название</label><input type="text" id="ov-t" placeholder="Видеообзор продукта"></div><div class="field"><label>Ссылка (RuTube / VK Видео / YouTube)</label><input type="url" id="ov-u" placeholder="https://rutube.ru/video/..."></div><div class="flex"><button type="button" class="btn btn-primary btn-sm" onclick="const u=$('ov-u').value.trim();if(!u)return toast('Укажите ссылку');ensureOrgExtras(S.orgs.find(x=>x.id===${id})).videos.push({title:$('ov-t').value.trim()||'Видео',url:u});closeModal();render()">Добавить</button></div></div>`); };

  function orgTabTeam(o, isPendingMod) {
    const canTeam = (o.role === "OWNER" || o.role === "ADMIN") && !isPendingMod;
    const isOwner = o.role === "OWNER" && !isPendingMod;
    const team = o.team || [];
    const others = team.filter(t => t.role !== "OWNER");
    return `<div class="card stack-sm">
      <div class="row">
        <div><h2 style="margin:0">Команда (${team.length})</h2><div class="small">У компании всегда <b>ровно один владелец</b>. Администратор может управлять только ролью «Менеджер».</div></div>
        <div class="flex" style="gap:6px">
          ${isOwner && others.length ? `<button type="button" class="btn btn-sm" onclick="openTransferOwnerModal(${o.id})">Передать права владельца</button>` : ""}
          ${canTeam ? `<button type="button" class="btn btn-primary btn-sm" onclick="openInviteMemberModal(${o.id})">+ Пригласить</button>` : ""}
        </div>
      </div>
      <div class="table-wrap"><table><thead><tr><th>Сотрудник</th><th>Должность</th><th style="width:190px">Роль</th>${canTeam?`<th style="width:90px"></th>`:""}</tr></thead><tbody>
        ${team.map((t,i)=>{
          const canEditJt = isOwner || (o.role==="ADMIN" && (t.role==="MANAGER" || (t.handle && t.handle===S.user.handle) || t.name===fullName(S.user)));
          return `<tr>
          <td>${t.handle ? `<a href="../#/people/${esc(t.handle)}" style="color:var(--navy);font-weight:700;text-decoration:underline">${esc(t.name)} ↗</a>` : `<b>${esc(t.name)}</b>`}</td>
          <td>${canEditJt ? `<input type="text" maxlength="100" value="${esc(t.jobTitle||"")}" placeholder="Указать должность" style="${inpCss};width:100%" onchange="updateTeamJobTitle(${o.id},${i},this.value)">` : esc(t.jobTitle||"—")}</td>
          <td>${t.role==="OWNER"
            ? `<span class="badge b-navy" style="background:var(--navy);color:#fff">✓ Владелец</span>`
            : (isOwner ? `<select style="${inpCss};width:100%" onchange="S.orgs.find(x=>x.id===${o.id}).team[${i}].role=this.value;toast('Роль обновлена: '+DICTS.orgRoles[this.value])"><option value="ADMIN" ${t.role==="ADMIN"?"selected":""}>Администратор</option><option value="MANAGER" ${t.role==="MANAGER"?"selected":""}>Менеджер</option></select>` : `<span class="badge">${esc(DICTS.orgRoles[t.role]||t.role)}</span>`)}</td>
          ${canTeam ? `<td style="text-align:right">${((isOwner && t.role!=="OWNER") || (o.role==="ADMIN" && t.role==="MANAGER"))?`<button type="button" class="off-btn dang" onclick="S.orgs.find(x=>x.id===${o.id}).team.splice(${i},1);render();toast('Сотрудник удалён')">Убрать</button>`:""}</td>` : ""}
        </tr>`;
        }).join("")}
      </tbody></table></div>
      <div class="small">Владелец может менять должности всех сотрудников; Администратор — свои и сотрудников. Инвариант: нельзя назначить второго владельца напрямую — используйте «Передать права владельца».</div>
    </div>`;
  }
  window.updateTeamJobTitle = function (orgId, idx, val) {
    const o = S.orgs.find(x => x.id === orgId); if (!o || !Array.isArray(o.team) || !o.team[idx]) return;
    const t = o.team[idx], clean = String(val || "").trim();
    t.jobTitle = clean;
    if ((t.handle && t.handle === S.user.handle) || t.name === fullName(S.user)) o.jobTitle = clean;
    try {
      const raw = localStorage.getItem(C.KEY);
      if (raw) {
        const data = RSO_D04.normalizeRoles(JSON.parse(raw));
        const dc = (data.companies || []).find(c => Number(c.id) === Number(orgId));
        if (dc && Array.isArray(dc.team)) {
          const dm = dc.team.find(x => (t.handle && x.handle === t.handle) || x.name === t.name);
          if (dm) dm.jobTitle = clean;
        }
        data.version = (data.version || 0) + 1;
        data.productServiceVersion = 8;
        localStorage.setItem(C.KEY, JSON.stringify(data));
      }
    } catch (e) {}
    toast("Должность обновлена");
  };
  window.openTransferOwnerModal = function (orgId) {
    const o = S.orgs.find(x => x.id === orgId); if (!o) return;
    const candidates = (o.team || []).map((t, idx) => ({ t, idx })).filter(x => x.t.role !== "OWNER");
    if (!candidates.length) return toast("Сначала пригласите хотя бы одного сотрудника");
    openM("Передача прав владельца", `<div class="stack">
      <div class="notice">У компании <b>«${esc(o.name)}»</b> может быть только <b>один владелец</b>. После передачи вы автоматически станете <b>Администратором</b>.</div>
      <div class="field"><label>Новый владелец</label><select id="tr-owner">${candidates.map(x=>`<option value="${x.idx}">${esc(x.t.name)} (${esc(DICTS.orgRoles[x.t.role]||x.t.role)})</option>`).join("")}</select></div>
      <div class="flex"><button type="button" class="btn btn-primary btn-sm" onclick="confirmTransferOwner(${orgId})">Передать права</button><button type="button" class="off-btn" onclick="closeModal()">Отмена</button></div>
    </div>`);
  };
  window.confirmTransferOwner = function (orgId) {
    const o = S.orgs.find(x => x.id === orgId); if (!o) return;
    if (o.role !== "OWNER") return;
    const idx = Number($("tr-owner").value);
    const target = o.team[idx]; if (!target) return;
    o.team.forEach(t => { if (t.role === "OWNER") t.role = "ADMIN"; });
    target.role = "OWNER";
    o.role = (target.handle && target.handle === S.user.handle) ? "OWNER" : "ADMIN";
    try {
      const raw = localStorage.getItem(C.KEY);
      if (raw) {
        const data = RSO_D04.normalizeRoles(JSON.parse(raw));
        const dc = (data.companies || []).find(c => Number(c.id) === Number(orgId));
        if (dc && Array.isArray(dc.team)) {
          dc.team.forEach(t => { if (t.role === "OWNER") t.role = "ADMIN"; });
          const dt = dc.team.find(t => t.name === target.name);
          if (dt) dt.role = "OWNER";
        }
        const uc = (data.user && data.user.companies || []).find(c => Number(c.id) === Number(orgId));
        if (uc) uc.orgRole = o.role;
        data.version = (data.version || 0) + 1;
        data.productServiceVersion=8; localStorage.setItem(C.KEY, JSON.stringify(data));
      }
    } catch (e) {}
    closeModal(); render(); toast(`Владелец изменён: ${target.name}. Вы теперь Администратор.`);
  };

  function orgTabEvents(o, canEdit) {
    return `<div class="card stack-sm">
      <div class="row"><div><h2 style="margin:0">Мероприятия компании</h2><div class="small">Клик по мероприятию открывает карточку события и редактирование.</div></div>${canEdit?`<button type="button" class="btn btn-primary btn-sm" onclick="openOrgEventModal(${o.id}, -1)">+ Добавить мероприятие</button>`:""}</div>
      ${o.orgEvents.length ? `<div class="off-list">${o.orgEvents.map((e,i)=>`<div class="off-row" style="border-left-color:#059669"><div class="off-body"><div class="off-top"><button type="button" class="off-title-btn" onclick="openOrgEventModal(${o.id}, ${i})">${esc(e.title)}</button><span class="badge ${e.status==="Опубликовано"?"b-ok":"b-warn"}">${esc(e.status)}</span></div><div class="off-foot"><div class="small">${esc(e.date)} · ${esc(e.city||"")} · ${esc(e.role||"Участник")}</div>${canEdit?`<div class="off-acts"><button type="button" class="off-btn" onclick="openOrgEventModal(${o.id}, ${i})">Открыть</button><button type="button" class="off-btn dang" onclick="S.orgs.find(x=>x.id===${o.id}).orgEvents.splice(${i},1);render()">Удалить</button></div>`:""}</div></div></div>`).join("")}</div>` : `<div class="small">Мероприятий пока нет.</div>`}
    </div>`;
  }
  window.openOrgEventModal = function (orgId, idx) {
    const o = ensureOrgExtras(S.orgs.find(x => x.id === orgId));
    const e = idx >= 0 ? o.orgEvents[idx] : { title:"", date:"", city:o.city||"Москва", role:"Участник", status:"Черновик", desc:"", url:"" };
    openM(idx >= 0 ? e.title : "Новое мероприятие", `<div class="stack">
      <div class="field"><label>Название *</label><input type="text" id="oe-t" value="${esc(e.title||"")}" placeholder="Форум или турнир"></div>
      <div class="grid-2"><div class="field"><label>Дата</label><input type="text" id="oe-d" value="${esc(e.date||"")}" placeholder="18.03.2027"></div><div class="field"><label>Город</label><input type="text" id="oe-c" value="${esc(e.city||"")}" placeholder="Москва"></div></div>
      <div class="grid-2"><div class="field"><label>Роль компании</label><select id="oe-r"><option ${e.role==="Организатор"?"selected":""}>Организатор</option><option ${e.role==="Партнёр / спонсор"?"selected":""}>Партнёр / спонсор</option><option ${e.role==="Участник"?"selected":""}>Участник</option></select></div><div class="field"><label>Статус</label><select id="oe-s"><option ${e.status==="Опубликовано"?"selected":""}>Опубликовано</option><option ${e.status!=="Опубликовано"?"selected":""}>Черновик</option></select></div></div>
      <div class="field"><label>Описание</label><textarea id="oe-desc" rows="3">${esc(e.desc||"")}</textarea></div>
      <div class="field"><label>Ссылка на страницу мероприятия</label><input type="url" id="oe-u" value="${esc(e.url||"")}" placeholder="https://..."></div>
      <div class="row"><button type="button" class="btn btn-primary btn-sm" onclick="saveOrgEvent(${orgId}, ${idx})">Сохранить</button><button type="button" class="off-btn" onclick="closeModal()">Закрыть</button></div>
    </div>`);
  };
  window.saveOrgEvent = function (orgId, idx) {
    const t = $("oe-t").value.trim(); if (!t) return toast("Введите название");
    const o = ensureOrgExtras(S.orgs.find(x => x.id === orgId));
    const obj = { id: idx>=0?o.orgEvents[idx].id:Date.now(), title:t, date:$("oe-d").value.trim()||"2027", city:$("oe-c").value.trim()||"Москва", role:$("oe-r").value, status:$("oe-s").value, desc:$("oe-desc").value.trim(), url:$("oe-u").value.trim() };
    if (idx >= 0) o.orgEvents[idx] = obj; else o.orgEvents.push(obj);
    closeModal(); render(); toast("Мероприятие сохранено");
  };

  window.openDeleteOrgModal = function (orgId) {
    const o = S.orgs.find(x => x.id === orgId); if (!o) return;
    if (o.role !== "OWNER") return toast("Удалить компанию может только владелец");
    const offCnt = getOrgOffers(o).length;
    let reqCnt = 0, activeDeals = 0, hasDisputes = false;
    try {
      const raw = localStorage.getItem(C.KEY);
      const data = raw ? RSO_D04.normalizeRoles(JSON.parse(raw)) : null;
      const rArr = data ? (data.user.requests || []) : C.DEFAULT_REQUESTS;
      reqCnt = rArr.filter(r => r.ownerType === "ORG" && r.status !== "DELETED" && (r.ownerOrgId === o.id)).length;
      const sc = data && (data.companies || []).find(c => Number(c.id) === Number(o.id));
      if (sc) { activeDeals = sc.activeDealsCount || 0; hasDisputes = !!sc.hasDisputes; }
    } catch (e) {}
    const teamCnt = (o.team || []).length;
    const blocked = activeDeals > 0 || hasDisputes;
    openM("Удаление компании", `<div class="stack">
      ${blocked ? `<div class="notice notice-warn"><b>Автоматическое удаление приостановлено:</b> у компании есть незавершённые сделки (${activeDeals})${hasDisputes?" или открытый спор":""}. Завершите расчёты и закройте обязательства либо передайте права владельца другому сотруднику.</div>` : ""}
      <div class="notice notice-err">
        <b>Последствия удаления «${esc(o.name)}» (ИНН ${esc(o.inn||"—")}):</b>
        <ul style="margin:6px 0 0;padding-left:18px;font-size:12.5px">
          <li>Сотрудников в команде: <b>${teamCnt}</b> — потеряют доступ к кабинету компании.</li>
          <li>Предложений: <b>${offCnt}</b> — будут сняты с публикации и перенесены в архив.</li>
          <li>Запросов: <b>${reqCnt}</b> — будут закрыты и перенесены в архив.</li>
          <li>Публичная страница <code>/companies/${o.id}</code> станет недоступна.</li>
        </ul>
      </div>
      <label class="chip" style="border-color:#fca5a5;background:#fef2f2;color:#7f1d1d"><input type="checkbox" id="del-org-chk" ${blocked?"disabled":""} onchange="$('del-org-go').disabled=!this.checked"> Подтверждаю удаление компании и снятие всех её публикаций</label>
      <div class="row"><button type="button" class="btn" onclick="closeModal()">Отмена</button><button type="button" class="btn btn-red" id="del-org-go" disabled onclick="confirmDeleteOrg(${o.id})">Удалить компанию</button></div>
    </div>`);
  };
  window.confirmDeleteOrg = function (orgId) {
    const idx = S.orgs.findIndex(x => x.id === orgId); if (idx < 0) return;
    const o = S.orgs[idx], nm = o.name; if (o.role !== "OWNER") return;
    try {
      const raw = localStorage.getItem(C.KEY);
      const data = raw ? RSO_D04.normalizeRoles(JSON.parse(raw)) : { schemaVersion: 10, version: 1, companies: [], user: { offers: C.DEFAULT_OFFERS, requests: C.DEFAULT_REQUESTS, companies: [] } };
      data.deletedOrgIds = [...new Set([...(data.deletedOrgIds || []), orgId])];
      if (data.companies) { const dc = data.companies.find(c => Number(c.id) === Number(orgId)); if (dc) dc.deleted = true; }
      if (data.user.companies) data.user.companies = data.user.companies.filter(c => c.id !== orgId);
      (data.user.offers || []).forEach(x => { if (x.ownerType === "ORG" && x.ownerOrgId === orgId) { x.status = "DELETED"; x.deletedAt = "24.12.2026"; } });
      (data.user.requests || []).forEach(x => { if (x.ownerType === "ORG" && x.ownerOrgId === orgId) { x.status = "DELETED"; x.deletedAt = "24.12.2026"; } });
      data.version = (data.version || 0) + 1;
      data.productServiceVersion=8; localStorage.setItem(C.KEY, JSON.stringify(data));
    } catch (e) { return toast("Не удалось сохранить удаление"); }
    S.orgs.splice(idx, 1);
    closeModal(); S.page = "companies"; S.compTab = "list"; render();
    toast(`Компания «${nm}» удалена, её предложения и запросы перенесены в архив`);
  };

  window.renderOrgPublicPage = function () {
    const o = ensureOrgExtras(S.orgs.find(x => x.id === S.activeOrgId) || S.orgs[0]);
    const list = getOrgOffers(o), cases = o.cases || [];
    return `<div class="stack">
      <div class="row"><button type="button" class="btn btn-sm" onclick="goPage('org_card')">← Вернуться в редактирование</button><span class="badge b-info">Публичный вид /companies/${esc(o.id)}</span></div>
      <div class="hero">
        <div class="flex" style="gap:16px"><div class="logo xl">${o.logoData?`<img src="${esc(o.logoData)}" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:16px">`:esc(orgShort(o))}</div>
          <div><div class="flex"><h1 style="color:#fff">${esc(o.name)}</h1><span class="badge" style="background:rgba(255,255,255,.2);color:#fff">${esc(o.orgType)}</span></div><div style="opacity:.9;font-size:13.5px;margin-top:4px">${esc(o.shortSummary||o.city)}</div><div style="opacity:.8;font-size:12.5px;margin-top:3px">${esc(o.country)} · ${esc(o.city)} · ${esc(o.size)}</div></div>
        </div>
      </div>
      <div class="grid-main">
        <div class="stack">
          <div class="card stack-sm"><h2>Предложения (${list.length})</h2>${list.length?`<div class="off-list">${list.map(x=>{const km=C.KIND_META[x.kind]||C.KIND_META.service_product;return `<div class="off-row" style="border-left-color:${km.color}"><div class="off-body"><div class="off-top"><span class="badge ${km.badge}">${esc(km.lbl)}</span><span class="off-price">${esc(x.price)}</span></div><div style="font-weight:700">${esc(x.title)}</div><div class="small">${esc(x.desc)}</div></div></div>`;}).join("")}</div>`:`<div class="small">Опубликованных предложений пока нет.</div>`}</div>
          <div class="card stack-sm"><h2>О компании</h2><p style="margin:0;font-size:13.8px">${esc(o.desc)}</p><div class="flex" style="gap:5px">${(o.niches||[]).concat(o.specs||[],o.orgTypeCode==="venue"?o.venueTypes||[]:[],o.sports||[]).map(x=>`<span class="badge b-info">${esc(x)}</span>`).join("")}</div></div>
          <div class="card stack-sm"><h2>Портфолио</h2>${cases.map(c=>`<div class="card-soft"><b>${esc(c.title)}</b><div class="small">${esc(c.desc)}</div></div>`).join("")}<div class="flex" style="gap:6px">${o.presentations.map(p=>`<span class="badge b-info">PDF · ${esc(p.name)}</span>`).join("")}${o.videos.map(v=>`<span class="badge">Видео · ${esc(v.title)}</span>`).join("")}</div></div>
          <div class="card stack-sm"><h2>Мероприятия (${o.orgEvents.length})</h2>${o.orgEvents.map(e=>`<div class="card-soft row"><b>${esc(e.title)}</b><span class="small">${esc(e.date)} · ${esc(e.role)}</span></div>`).join("")}</div>
        </div>
        <div class="stack">
          <div class="card stack-sm"><h3>Контакты</h3>${o.phones.map(p=>`<div class="small"><b>${esc(p.label)}:</b> ${esc(p.val)}</div>`).join("")}${o.pubEmail?`<div class="small"><b>Email:</b> ${esc(o.pubEmail)}</div>`:""}${o.site?`<div class="small"><b>Сайт:</b> ${esc(o.site)}</div>`:""}${o.addresses.map(a=>`<div class="small"><b>${esc(a.label)}:</b> ${esc(a.val)}</div>`).join("")}</div>
          <div class="card stack-sm"><h3>Команда</h3>${(o.team||[]).map(t=>`<a href="../#/people/${esc(t.handle||"a_sokolov")}" class="card-soft row" style="color:var(--ink)"><b>${esc(t.name)}</b><span class="small">${esc(t.jobTitle||"")}</span></a>`).join("")}</div>
        </div>
      </div>
    </div>`;
  };
  const qTabOrg = new URLSearchParams(location.search).get("tab") || "";
  if (qTabOrg === "company-101" || qTabOrg === "company-102") {
    const cid = Number(qTabOrg.split("-")[1]);
    if (S.orgs.some(x => x.id === cid)) { S.activeOrgId = cid; S.page = "org_card"; S.orgTab = "main"; render(); }
  }
})();
