// Standalone Offer addon for the approved lk-v01 UI (exact TZ v01 dicts + table UI + 3-tab modal)
(function () {
  const KEY = "rso_unified_proto_v3";
  const USER_KINDS = ["expert_offer", "sponsor_inventory", "project_initiative"];
  const ORG_KINDS = ["service_product", "sponsor_inventory", "project_initiative", "expert_offer", "investment_deal", "franchise"];
  const KIND_META = {
    expert_offer: { lbl: "Экспертиза и услуги", badge: "b-info", color: "#2563eb" },
    sponsor_inventory: { lbl: "Рекламный инвентарь", badge: "b-err", color: "#e31e24" },
    project_initiative: { lbl: "Проект / инициатива", badge: "b-ok", color: "#059669" },
    service_product: { lbl: "Услуга / товар / аренда", badge: "b-info", color: "#12367c" },
    investment_deal: { lbl: "Инвестиции / ГЧП", badge: "b-warn", color: "#b45309" },
    franchise: { lbl: "Франшиза", badge: "b-info", color: "#7c3aed" }
  };
  // Exact TZ 2026-12-24_рсо_тз_справочники-v01 §3.4 OfferFormat
  const FORMATS = {
    service_product: ["Услуга", "Товар / оборудование", "ПО / SaaS", "Аренда (площадка / техника)", "Обучение / курс", "Комплексное решение"],
    sponsor_inventory: ["Титульное / генеральное партнёрство", "Интеграция на мероприятии", "Форма и экипировка", "LED / баннеры / поверхности", "Нейминг", "Цифровой / соцсети / медиа", "Амбассадор / участие звезды", "Спецпроект / активация"],
    project_initiative: ["Грант / финансирование", "КСО / спонсорство", "Товарная / бартерная помощь", "Инфоподдержка", "Волонтёрство / участие людей"],
    expert_offer: ["Выступление / спикер", "Консалтинг / аудит", "Мастер-класс / тренинг", "Менторство / наставничество", "Комментарий для СМИ", "Проектная работа"],
    investment_deal: ["Долевое участие (Equity)", "Займ / финансирование", "ГЧП / концессия", "Совместное предприятие (JV)", "Продажа бизнеса / актива"],
    franchise: ["Мастер-франшиза", "Региональная / моно-точка", "Сублицензия / партнёрский филиал", "Спортшкола / секция под брендом"]
  };
  // Exact TZ §3.4 TargetAudience (7) & BrandRestriction (5)
  const AUDIENCES = ["Клубы и лиги", "Федерации и ассоциации", "Госорганы и учреждения", "Объекты и фитнес", "Бизнес / бренды / спонсоры", "Детско-юношеский спорт и школы", "Частные лица / болельщики (B2C)"];
  const RESTRICTIONS = ["Без ограничений", "Алкоголь", "Табак / вейпы", "Беттинг / букмекеры", "Крипта / 18+"];

  const DEFAULT_OFFERS = [
    { id: "o1", ownerType: "USER", ownerOrgId: null, ownerOrgName: "", kind: "expert_offer", format: "Консалтинг / аудит", title: "Аудит коммерциализации спортивного объекта или лиги", desc: "Разбор билетной воронки, спонсорских пакетов, загрузки площадок и план роста выручки на 12 месяцев.", price: "от 150 000 ₽", mode: "Офлайн / онлайн · РФ и СНГ", kpiText: "12 лет опыта · +28% ср. рост выручки", audience: ["Клубы и лиги", "Объекты и фитнес"], restrictions: ["Без ограничений"], status: "APPROVED", createdAt: "10.12.2026", rejectReason: "", deletedAt: "" },
    { id: "o2", ownerType: "USER", ownerOrgId: null, ownerOrgName: "", kind: "sponsor_inventory", format: "Интеграция на мероприятии", title: "Партнёрские слоты и выступления на форумах «СпортБизнес 2027»", desc: "Брендирование деловой зоны, доступ к ЛПР клубов и арен, нативные кейсы и упоминания в каналах.", price: "от 250 000 ₽", mode: "Москва / регионы", kpiText: "1 200+ участников B2B · 45 000 охват TG", audience: ["Бизнес / бренды / спонсоры"], restrictions: ["Алкоголь", "Табак / вейпы"], status: "APPROVED", createdAt: "12.12.2026", rejectReason: "", deletedAt: "" },
    { id: "o3", ownerType: "USER", ownerOrgId: null, ownerOrgName: "", kind: "project_initiative", format: "КСО / спонсорство", title: "Школьная программа «Открытый лёд» — поиск партнёров", desc: "Инициатива для 6 региональных спортшкол: ищем бренды и фонды на форму и мастер-классы с тренерами.", price: "бартер / договорная", mode: "РФ · 6 регионов", kpiText: "320 детей · 6 регионов", audience: ["Детско-юношеский спорт и школы", "Бизнес / бренды / спонсоры"], restrictions: ["Без ограничений"], status: "PENDING_REVIEW", createdAt: "23.12.2026", rejectReason: "", deletedAt: "" },
    { id: "o4", ownerType: "ORG", ownerOrgId: 101, ownerOrgName: "Арена Про", kind: "sponsor_inventory", format: "LED / баннеры / поверхности", title: "Годовой спонсорский пакет ледовой арены «Арена Про»", desc: "Размещение на бортах, LED-кубе, билетной системе и совместные B2C-активации на 48 матчах сезона.", price: "от 1 200 000 ₽ / сезон", mode: "Москва · офлайн + ТВ", kpiText: "180 000 зрителей / сезон", audience: ["Бизнес / бренды / спонсоры"], restrictions: ["Табак / вейпы"], status: "APPROVED", createdAt: "14.12.2026", rejectReason: "", deletedAt: "" },
    { id: "o5", ownerType: "ORG", ownerOrgId: 102, ownerOrgName: "СпортТех Сенсор", kind: "service_product", format: "ПО / SaaS", title: "Пилот системы трекинга и телеметрии для клубов", desc: "Подключение датчиков нагрузки, аналитика травматизма и дашборды для тренерского штаба под ключ.", price: "от 90 000 ₽ / мес", mode: "РФ и СНГ", kpiText: "Внедрение за 14 дней", audience: ["Клубы и лиги", "Федерации и ассоциации", "Детско-юношеский спорт и школы"], restrictions: ["Без ограничений"], status: "HIDDEN", createdAt: "20.12.2026", rejectReason: "", deletedAt: "" },
    { id: "o6", ownerType: "USER", ownerOrgId: null, ownerOrgName: "", kind: "expert_offer", format: "Мастер-класс / тренинг", title: "Закрытый воркшоп по продажам абонементов (архив)", desc: "Программа прошлого сезона — удалена пользователем.", price: "от 60 000 ₽", mode: "Онлайн", kpiText: "", audience: ["Объекты и фитнес"], restrictions: ["Без ограничений"], status: "DELETED", createdAt: "01.11.2026", rejectReason: "", deletedAt: "18.12.2026" }
  ];

  function loadShared() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) { const p = JSON.parse(raw); if (p && p.user && Array.isArray(p.user.offers)) return p; }
    } catch (e) {}
    return { user: { id: 4082, offers: JSON.parse(JSON.stringify(DEFAULT_OFFERS)), audit: [] } };
  }
  function saveShared(data) { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) {} }
  function getOffers() { return loadShared().user.offers; }
  function getUserOrgs() {
    return (typeof S !== "undefined" && Array.isArray(S.orgs) && S.orgs.length)
      ? S.orgs.filter(o => o.role).map(o => ({ id: o.id, name: String(o.name || "").replace(/\s*\(Компания [А-Я]\)\s*/g, "").trim() || o.name }))
      : [{ id: 101, name: "Арена Про" }, { id: 102, name: "СпортТех Сенсор" }];
  }
  function updateOffers(mutator, action, detail) {
    const data = loadShared();
    mutator(data.user.offers);
    if (action && Array.isArray(data.user.audit)) {
      const d = new Date(), p = n => String(n).padStart(2, "0");
      data.user.audit.unshift({ ts: `${p(d.getDate())}.${p(d.getMonth()+1)}.${d.getFullYear()} ${p(d.getHours())}:${p(d.getMinutes())}`, actor: `${S.user.firstName} ${S.user.lastName}`.trim(), action, detail });
    }
    saveShared(data); updateSbCnt();
  }
  function updateSbCnt() {
    const el = document.getElementById("sb-offers");
    if (el) el.textContent = String(getOffers().filter(o => o.status !== "DELETED").length);
  }
  function stBadge(st) {
    if (st === "APPROVED") return `<span class="badge b-ok">Опубликовано</span>`;
    if (st === "PENDING_REVIEW") return `<span class="badge b-warn">На проверке</span>`;
    if (st === "REJECTED") return `<span class="badge b-err">Отклонено</span>`;
    if (st === "HIDDEN") return `<span class="badge">Скрыто</span>`;
    if (st === "DELETED") return `<span class="badge">Удалено</span>`;
    return `<span class="badge b-info">Черновик</span>`;
  }

  window._lkOfferFilter = "ALL";
  window._lkOfferOwner = "ALL";

  window.renderProfileOffers = function () {
    const all = getOffers();
    const of = window._lkOfferOwner;
    const byOwner = of === "ALL" ? all : all.filter(o => (o.ownerType || "USER") === of);
    const liveCnt = byOwner.filter(o => o.status !== "DELETED").length;
    const pubCnt = byOwner.filter(o => o.status === "APPROVED").length;
    const pendCnt = byOwner.filter(o => o.status === "PENDING_REVIEW").length;
    const draftCnt = byOwner.filter(o => o.status === "DRAFT" || o.status === "REJECTED").length;
    const hidCnt = byOwner.filter(o => o.status === "HIDDEN").length;
    const delCnt = byOwner.filter(o => o.status === "DELETED").length;
    const f = window._lkOfferFilter;
    const list = f === "ALL" ? byOwner.filter(o => o.status !== "DELETED")
      : f === "DRAFTS" ? byOwner.filter(o => o.status === "DRAFT" || o.status === "REJECTED")
      : byOwner.filter(o => o.status === f);

    return `
    <div class="card stack">
      <div class="row">
        <div>
          <h2 style="margin:0">Мои предложения (<code>Offer</code>)</h2>
          <div class="small" style="margin-top:2px">Личные (видны на <code>/people/${esc(S.user.handle)}</code>) и от ваших компаний.</div>
        </div>
        <button type="button" class="btn btn-primary" onclick="openLkOfferModal(null)">+ Создать предложение</button>
      </div>

      <div class="row" style="gap:10px;padding:9px 12px;background:var(--fill);border:1px solid var(--line);border-radius:12px">
        <div class="flex" style="gap:6px">
          ${[["ALL", `Все (${liveCnt})`], ["APPROVED", `Опубликовано (${pubCnt})`], ["PENDING_REVIEW", `На проверке (${pendCnt})`], ["DRAFTS", `Черновики (${draftCnt})`], ["HIDDEN", `Скрытые (${hidCnt})`]].map(([k, l]) =>
            `<button type="button" class="chip ${f===k?"sel":""}" onclick="window._lkOfferFilter='${k}';render()">${l}</button>`
          ).join("")}
        </div>
        <div class="flex" style="gap:6px">
          ${[["ALL", "Все"], ["USER", "Личное"], ["ORG", "Компании"]].map(([k, l]) =>
            `<button type="button" class="chip ${of===k?"sel":""}" onclick="window._lkOfferOwner='${k}';render()">${l}</button>`
          ).join("")}
          <button type="button" class="btn btn-sm ${f==="DELETED"?"btn-primary":""}" onclick="window._lkOfferFilter='${f==="DELETED"?"ALL":"DELETED"}';render()">Удалённые (${delCnt})</button>
        </div>
      </div>

      ${list.length ? `<div style="overflow-x:auto"><table class="tbl-aligned" style="width:100%;border-collapse:collapse;font-size:13px">
        <thead><tr style="border-bottom:1px solid var(--line);text-align:left;color:#64748b;font-size:11.5px;text-transform:uppercase">
          <th style="padding:8px 10px">Предложение</th>
          <th style="padding:8px 10px;width:136px">Статус</th>
          <th style="padding:8px 10px;width:210px;text-align:right">Действия</th>
        </tr></thead>
        <tbody>${list.map(o => {
          const km = KIND_META[o.kind] || KIND_META.expert_offer;
          const isOrg = o.ownerType === "ORG";
          const isDel = o.status === "DELETED";
          const metaLine = [km.lbl, o.format, o.price, o.mode].filter(Boolean).join(" · ");
          return `<tr style="border-bottom:1px solid var(--line);vertical-align:top;${isDel?"background:#f8fafc;opacity:.8":""}">
            <td style="padding:12px 10px">
              <div class="flex" style="gap:6px;margin-bottom:5px">
                <span class="badge" style="background:${isOrg?"#eef2ff":"#f1f5f9"};color:${isOrg?"var(--navy)":"#334155"}">${isOrg ? `Компания · ${esc(o.ownerOrgName)}` : "Личное"}</span>
                ${o.kpiText ? `<span class="small">${esc(o.kpiText)}</span>` : ""}
              </div>
              <div style="font-weight:700;font-size:14px;color:var(--ink)">${esc(o.title)}</div>
              <div class="small" style="margin-top:3px;color:#475569">${esc(o.desc)}</div>
              <div class="small" style="margin-top:5px;color:#64748b">${esc(metaLine)}${(o.audience||[]).length ? ` · ЦА: ${esc(o.audience.join(", "))}` : ""}</div>
              ${o.rejectReason ? `<div class="notice notice-err" style="margin-top:6px;padding:6px 10px;font-size:12px"><b>Нужны правки:</b> ${esc(o.rejectReason)}</div>` : ""}
            </td>
            <td style="padding:12px 10px">
              ${stBadge(o.status)}
              <div class="small" style="margin-top:4px">${isDel && o.deletedAt ? `Удал. ${esc(o.deletedAt)}` : esc(o.createdAt || "")}</div>
            </td>
            <td style="padding:12px 10px;text-align:right">
              <div class="flex" style="gap:5px;justify-content:flex-end">
                ${isDel
                  ? `<button type="button" class="btn btn-sm btn-primary" onclick="restoreLkOffer('${esc(o.id)}')">Восстановить</button>`
                  : `
                    ${o.status==="APPROVED" ? `<button type="button" class="btn btn-sm" onclick="setLkOfferStatus('${esc(o.id)}','HIDDEN')">Скрыть</button>` : ""}
                    ${o.status==="HIDDEN" ? `<button type="button" class="btn btn-sm btn-primary" onclick="setLkOfferStatus('${esc(o.id)}','APPROVED')">Показать</button>` : ""}
                    ${o.status==="PENDING_REVIEW" ? `<button type="button" class="btn btn-sm" onclick="setLkOfferStatus('${esc(o.id)}','DRAFT')">Отозвать</button>` : ""}
                    ${(o.status==="DRAFT"||o.status==="REJECTED") ? `<button type="button" class="btn btn-sm btn-primary" onclick="setLkOfferStatus('${esc(o.id)}','PENDING_REVIEW')">На проверку</button>` : ""}
                    <button type="button" class="btn btn-sm" onclick="openLkOfferModal('${esc(o.id)}')">Править</button>
                    <button type="button" class="btn btn-sm" style="color:var(--red)" onclick="deleteLkOffer('${esc(o.id)}')">Удалить</button>
                  `}
              </div>
            </td>
          </tr>`;
        }).join("")}</tbody>
      </table></div>` : `<div class="notice notice-info">В этом разделе предложений пока нет.</div>`}
    </div>`;
  };

  window.openLkOfferModal = function (id) {
    const ex = id ? getOffers().find(x => x.id === id) : null;
    const orgs = getUserOrgs();
    window._lkDraft = {
      id: id || null, tab: "main",
      ownerType: ex ? (ex.ownerType || "USER") : "USER",
      ownerOrgId: ex && ex.ownerOrgId ? ex.ownerOrgId : (orgs[0] ? orgs[0].id : null),
      kind: ex ? ex.kind : "expert_offer",
      format: ex ? ex.format : FORMATS.expert_offer[0],
      title: ex ? ex.title : "", desc: ex ? ex.desc : "",
      price: ex ? ex.price : "", mode: ex ? ex.mode : "", kpiText: ex ? (ex.kpiText || "") : "",
      audience: ex ? [...(ex.audience || [])] : ["Бизнес / бренды / спонсоры"],
      restrictions: ex ? [...(ex.restrictions || [])] : ["Без ограничений"]
    };
    renderLkOfferModal();
  };
  window.syncLkDraft = function () {
    const d = window._lkDraft; if (!d) return;
    const g = id => document.getElementById(id);
    if (g("lko-title")) d.title = g("lko-title").value;
    if (g("lko-desc")) d.desc = g("lko-desc").value;
    if (g("lko-price")) d.price = g("lko-price").value;
    if (g("lko-mode")) d.mode = g("lko-mode").value;
    if (g("lko-kpi")) d.kpiText = g("lko-kpi").value;
    if (g("lko-org")) d.ownerOrgId = Number(g("lko-org").value);
    if (g("lko-fmt")) d.format = g("lko-fmt").value;
  };
  window.setLkOfferTab = function (t) { syncLkDraft(); window._lkDraft.tab = t; renderLkOfferModal(); };
  window.setLkDraftOwner = function (ot) {
    syncLkDraft(); const d = window._lkDraft; d.ownerType = ot;
    const allowed = ot === "ORG" ? ORG_KINDS : USER_KINDS;
    if (!allowed.includes(d.kind)) { d.kind = allowed[0]; d.format = FORMATS[d.kind][0]; }
    renderLkOfferModal();
  };
  window.setLkDraftKind = function (k) { syncLkDraft(); const d = window._lkDraft; d.kind = k; d.format = FORMATS[k][0]; renderLkOfferModal(); };
  window.toggleLkDraftChip = function (field, val) {
    syncLkDraft(); const arr = window._lkDraft[field]; const i = arr.indexOf(val);
    if (i >= 0) arr.splice(i, 1); else arr.push(val);
    renderLkOfferModal();
  };

  window.renderLkOfferModal = function () {
    const d = window._lkDraft, orgs = getUserOrgs();
    const allowedKinds = d.ownerType === "ORG" ? ORG_KINDS : USER_KINDS;
    const km = KIND_META[d.kind] || KIND_META.expert_offer;
    const orgObj = orgs.find(o => o.id === d.ownerOrgId) || orgs[0];
    const showRestr = d.kind === "sponsor_inventory" || d.kind === "expert_offer";
    const tabs = [["main", "1. Основное"], ["terms", "2. Условия и ЦА"], ["pub", "3. Превью"]];

    let body = "";
    if (d.tab === "main") {
      body = `<div class="stack">
        <div class="field"><label>От кого предложение</label>
          <div class="flex" style="gap:8px">
            <button type="button" class="chip ${d.ownerType==="USER"?"sel":""}" onclick="setLkDraftOwner('USER')">Личное (${esc(S.user.firstName)} ${esc(S.user.lastName)})</button>
            <button type="button" class="chip ${d.ownerType==="ORG"?"sel":""}" onclick="setLkDraftOwner('ORG')">От компании</button>
          </div>
        </div>
        ${d.ownerType === "ORG" ? `<div class="field"><label>Компания</label><select id="lko-org" onchange="syncLkDraft()">${orgs.map(o => `<option value="${o.id}" ${o.id===d.ownerOrgId?"selected":""}>${esc(o.name)}</option>`).join("")}</select></div>` : ""}
        <div class="grid-2">
          <div class="field"><label>Тип предложения (${allowedKinds.length})</label><select id="lko-kind" onchange="setLkDraftKind(this.value)">${allowedKinds.map(k => `<option value="${k}" ${d.kind===k?"selected":""}>${esc(KIND_META[k].lbl)}</option>`).join("")}</select></div>
          <div class="field"><label>Формат (справочник OfferFormat)</label><select id="lko-fmt" onchange="syncLkDraft()">${FORMATS[d.kind].map(x => `<option ${d.format===x?"selected":""}>${esc(x)}</option>`).join("")}</select></div>
        </div>
        <div class="field"><label>Заголовок *</label><input type="text" id="lko-title" value="${esc(d.title)}" placeholder="Например: Аудит спонсорских пакетов клуба"></div>
        <div class="field"><label>Короткий текст / описание *</label><textarea id="lko-desc" rows="4" placeholder="Что получит заказчик или партнёр…">${esc(d.desc)}</textarea></div>
      </div>`;
    } else if (d.tab === "terms") {
      body = `<div class="stack">
        <div class="grid-2">
          <div class="field"><label>Стоимость / условия</label><input type="text" id="lko-price" value="${esc(d.price)}" placeholder="от 100 000 ₽ / бартер"></div>
          <div class="field"><label>Формат работы / география</label><input type="text" id="lko-mode" value="${esc(d.mode)}" placeholder="Офлайн РФ / онлайн"></div>
        </div>
        <div class="field"><label>Ключевые сведения / KPI (опц.)</label><input type="text" id="lko-kpi" value="${esc(d.kpiText)}" placeholder="Например: 12 лет опыта · 45 000 охват Telegram"></div>
        <div class="field">
          <label>Целевая аудитория (справочник <code>TargetAudience</code>, 7 значений)</label>
          <div class="flex" style="gap:6px;flex-wrap:wrap">${AUDIENCES.map(a => `<button type="button" class="chip ${d.audience.includes(a)?"sel":""}" onclick="toggleLkDraftChip('audience','${esc(a)}')">${d.audience.includes(a)?"✓ ":""}${esc(a)}</button>`).join("")}</div>
          <span class="small">Управляется в админке: <code>05 · Настройки → Справочники</code>.</span>
        </div>
        ${showRestr ? `<div class="field">
          <label>Ограничения по брендам (справочник <code>BrandRestriction</code>, 5 значений)</label>
          <div class="flex" style="gap:6px;flex-wrap:wrap">${RESTRICTIONS.map(b => `<button type="button" class="chip ${d.restrictions.includes(b)?"sel":""}" onclick="toggleLkDraftChip('restrictions','${esc(b)}')">${d.restrictions.includes(b)?"✓ ":""}${esc(b)}</button>`).join("")}</div>
        </div>` : `<div class="small">Ограничения по брендам показываются только для типов <code>sponsor_inventory</code> и <code>expert_offer</code> (по ТЗ).</div>`}
      </div>`;
    } else {
      body = `<div class="stack">
        <div class="notice notice-info">После отправки предложение уйдёт <b>на проверку</b>. После одобрения появится ${d.ownerType==="ORG" ? `в карточке компании <b>${esc(orgObj?orgObj.name:"")}</b>` : `на странице <code>/people/${esc(S.user.handle)}</code>`}.</div>
        <div class="card stack-sm" style="border-left:4px solid ${km.color}">
          <div class="row"><div class="flex" style="gap:6px"><span class="badge">${d.ownerType==="ORG" ? `Компания · ${esc(orgObj?orgObj.name:"")}` : "Личное"}</span><span class="badge ${km.badge}">${esc(km.lbl)}</span><span class="badge">${esc(d.format)}</span></div><b class="num">${esc(d.price || "по договорённости")}</b></div>
          <div><b>${esc(d.title || "Без заголовка")}</b><div class="small" style="margin-top:3px">${esc(d.desc || "Описание не заполнено")}</div></div>
          <div class="small">${esc([d.mode, d.kpiText, d.audience.length ? "ЦА: " + d.audience.join(", ") : ""].filter(Boolean).join(" · "))}</div>
        </div>
      </div>`;
    }

    const idx = tabs.findIndex(x => x[0] === d.tab);
    openM(d.id ? "Редактировать предложение (Offer)" : "Новое предложение (Offer)", `
      <div class="stack">
        <div class="tabs">${tabs.map(([k, l]) => `<button type="button" class="tab ${d.tab===k?"active":""}" onclick="setLkOfferTab('${k}')">${l}</button>`).join("")}</div>
        ${body}
        <div class="row" style="padding-top:10px;border-top:1px solid var(--line)">
          <div class="flex" style="gap:6px">${idx>0?`<button type="button" class="btn btn-sm" onclick="setLkOfferTab('${tabs[idx-1][0]}')">← Назад</button>`:""}${idx<tabs.length-1?`<button type="button" class="btn btn-sm" onclick="setLkOfferTab('${tabs[idx+1][0]}')">Далее →</button>`:""}</div>
          <div class="flex" style="gap:6px"><button type="button" class="btn btn-sm" onclick="saveLkOffer('DRAFT')">Сохранить черновик</button><button type="button" class="btn btn-sm btn-primary" onclick="saveLkOffer('PENDING_REVIEW')">На проверку</button></div>
        </div>
      </div>`);
  };

  window.saveLkOffer = function (st) {
    syncLkDraft(); const d = window._lkDraft;
    if (!d.title.trim() || !d.desc.trim()) { d.tab = "main"; renderLkOfferModal(); return toast("Заполните заголовок и описание"); }
    const orgs = getUserOrgs(), orgObj = d.ownerType === "ORG" ? (orgs.find(o => o.id === d.ownerOrgId) || orgs[0]) : null;
    const payload = { ownerType: d.ownerType, ownerOrgId: orgObj ? orgObj.id : null, ownerOrgName: orgObj ? orgObj.name : "", kind: d.kind, format: d.format, title: d.title.trim(), desc: d.desc.trim(), price: d.price.trim() || "по договорённости", mode: d.mode.trim() || "Онлайн / по договорённости", kpiText: d.kpiText.trim(), kpis: d.kpiText.trim() ? [[d.kpiText.trim(), ""]] : [], audience: [...d.audience], restrictions: [...d.restrictions], status: st, rejectReason: "", deletedAt: "" };
    updateOffers(arr => { if (d.id) { const i = arr.findIndex(x => x.id === d.id); if (i >= 0) arr[i] = { ...arr[i], ...payload }; } else arr.unshift({ id: "o" + Date.now(), createdAt: "24.12.2026", ...payload }); }, d.id ? "OFFER_EDIT" : "OFFER_CREATE", `${payload.title} (${payload.ownerType}) → ${st}`);
    closeModal(); render(); toast(st === "PENDING_REVIEW" ? "Отправлено на проверку" : "Черновик сохранён");
  };
  window.setLkOfferStatus = function (id, st) {
    let t = "";
    updateOffers(arr => { const o = arr.find(x => x.id === id); if (o) { o.status = st; if (st === "PENDING_REVIEW" || st === "APPROVED") o.rejectReason = ""; t = o.title; } }, "OFFER_STATUS", `${t} → ${st}`);
    render(); toast(st === "HIDDEN" ? "Предложение скрыто" : st === "APPROVED" ? "Предложение снова опубликовано" : st === "PENDING_REVIEW" ? "Отправлено на проверку" : "Возвращено в черновики");
  };
  window.deleteLkOffer = function (id) {
    let t = "";
    updateOffers(arr => { const o = arr.find(x => x.id === id); if (o) { o.status = "DELETED"; o.deletedAt = "24.12.2026"; t = o.title; } }, "OFFER_SOFT_DELETE", t);
    render(); toast("Перенесено в «Удалённые»");
  };
  window.restoreLkOffer = function (id) {
    let t = "";
    updateOffers(arr => { const o = arr.find(x => x.id === id); if (o) { o.status = "DRAFT"; o.deletedAt = ""; t = o.title; } }, "OFFER_RESTORE", t);
    render(); toast("Восстановлено в черновики");
  };
  window._origUpdateSb = updateSbCnt;
  updateSbCnt();
  if (new URLSearchParams(location.search).get("tab") === "offers") { S.page = "profile"; S.profileTab = "offers"; render(); }
})();
