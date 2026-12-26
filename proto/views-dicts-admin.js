// Unified Dictionaries Manager (#/admin/settings) — 15 unique dictionaries in 3 groups
let initialDict = new URLSearchParams(location.search).get("dict");
if(["OfferKind","RequestType","OfferFormat"].includes(initialDict))initialDict="PublicationType";
function getAdminDictsStore() {
  if (!S.adminDicts) {
    S.adminDicts = { tab: "OrgType", q: "", grp: "ALL", disabled: {}, custom: {}, catKinds: {} };
  }
  if (!S.adminDicts.grp) S.adminDicts.grp = "ALL";
  if (!S.adminDicts.catKinds) S.adminDicts.catKinds = {};
  window._rsoCatKindOverrides = S.adminDicts.catKinds;
  if (initialDict && DICT_ORDER.includes(initialDict)) {
    Object.assign(S.adminDicts, {tab:initialDict,grp:"ALL",q:""});
    initialDict=null;
  }
  return S.adminDicts;
}

const DICT_GROUPS = [
  { id: "profiles", label: "Профили и рынок (9)" },
  { id: "market", label: "Публикации и доступ (4)" },
  { id: "tags", label: "Служебные теги админки (2)" }
];

const DICT_ORDER = [
  "OrgType", "Specialization", "SportDirection", "Category", "VenueType", "Sport", "geo", "CompanySize", "CompanyAge",
  "PublicationType", "BrandRestriction", "AccessRule", "WorkFormat",
  "UserTag", "OrgTag"
];

const DICT_MODE_META = {
  managed: { label: "Управляемый", cls: "b-ok", note: "Можно добавлять и отключать строки (используемые не удаляются)." },
  internal: { label: "Только админка", cls: "b-info", note: "Не публикуется на сайте." },
  system: { label: "Только просмотр", cls: "b-warn", note: "Меняется вместе с разработкой." }
};

function getDictDefinitions() {
  const R = window.RSO_D04;
  const P = window.RSO_DICT_PASSPORTS || {};
  if (!R) return [];
  const mkRows = (dict) => R.grouped(dict, true).flatMap(g => g.items.map(x => {
    let grp = g.group || "Общее";

    return { name: x.name, code: x.code || "", group: grp, kind: dict === "Category" && R.categoryKind ? R.categoryKind(x) : (x.kind || ""), sides: x.sides, cta: x.cta || "", synonyms:x.synonyms, desc: x.desc || "", options:x.options,field:x.field,requestLabel:x.requestLabel,offerLabel:x.offerLabel };
  }));
  const total = (d) => R.byDict(d, true).length;

  return DICT_ORDER.map(key => {
    const p = P[key] || { group: "profiles", title: key, mode: "managed", summary: "" };
    if (key === "geo") {
      return {
        key, ...p, isGeo: true,
        count: total("Country") + (DICTS.cities ? DICTS.cities.length : 0),
        subMeta: `Стран: ${total("Country")} · городов в демо-реестре: ${DICTS.cities ? DICTS.cities.length : 0} (в продакшене ФИАС / DaData)`
      };
    }
    return { key, ...p, count: total(key), rows: mkRows(key) };
  });
}

function toggleCategoryKindFlag(code, flag) {
  const st = getAdminDictsStore();
  const it = window.RSO_D04 && RSO_D04.getItem("Category", code);
  if (!it) return;
  const cur = st.catKinds[code] || it.kind || "SERVICE";
  let isGood = cur === "GOOD" || cur === "BOTH";
  let isSvc = cur === "SERVICE" || cur === "BOTH";
  if (flag === "GOOD") isGood = !isGood; else isSvc = !isSvc;
  if (!isGood && !isSvc) return toast("Отметьте хотя бы одну галочку: Товар или Услуга");
  const next = isGood && isSvc ? "BOTH" : (isGood ? "GOOD" : "SERVICE");
  st.catKinds[code] = next;
  window._rsoCatKindOverrides = st.catKinds;
  const lbl = next === "BOTH" ? "Товар и услуга" : (next === "GOOD" ? "Товар" : "Услуга");
  logAudit("Изменение справочника", `Category: «${it.name}» [${code}] → ${lbl}`, "Администратор");
  saveState(); render();
}

function toggleDictItemDisabled(dictKey, val) {
  const st = getAdminDictsStore();
  if (!st.disabled[dictKey]) st.disabled[dictKey] = [];
  const arr = st.disabled[dictKey];
  const i = arr.indexOf(val);
  if (i >= 0) arr.splice(i, 1); else arr.push(val);
  logAudit("Изменение справочника", `${dictKey}: «${val}» → ${i >= 0 ? "включено" : "отключено"}`, "Администратор");
  saveState(); render();
}

function openAddDictItemModal(dictKey, groupNames) {
  openM("Добавить строку в справочник", `<div class="stack-sm">
    <div class="field"><label>Группа / раздел</label><select id="adm-d-grp">${groupNames.map(g => `<option>${esc(g)}</option>`).join("")}</select></div>
    <div class="field"><label>Название значения *</label><input type="text" id="adm-d-val" placeholder="Например: Новая категория или роль"></div>
    <div class="small">Новое значение сразу появится в таблице и попадёт в журнал действий.</div>
    <div class="flex"><button type="button" class="btn btn-primary" onclick="saveNewDictItem('${esc(dictKey)}')">Добавить</button><button type="button" class="btn" onclick="closeM()">Отмена</button></div>
  </div>`);
}

function saveNewDictItem(dictKey) {
  const grp = ($("adm-d-grp").value || "Общее").trim();
  const val = ($("adm-d-val").value || "").trim();
  if (!val) return toast("Введите название значения");
  const st = getAdminDictsStore();
  const def = getDictDefinitions().find(x=>x.key===dictKey);
  if (!def?.rows || def.mode==="system") return toast("Справочник доступен только для чтения");
  const normalize = s=>s.trim().replace(/\s+/g," ").toLowerCase().replace(/ё/g,"е");
  if ([...def.rows.map(x=>x.name), ...(st.custom[dictKey]||[]).map(x=>x.val)].some(x=>normalize(x)===normalize(val))) return toast("Такое значение уже есть в справочнике");
  if (!st.custom[dictKey]) st.custom[dictKey] = [];
  st.custom[dictKey].push({ group: grp, val });
  logAudit("Добавление в справочник", `${dictKey} / ${grp}: «${val}»`, "Администратор");
  closeM(); saveState(); render(); toast(`Добавлено значение «${val}»`);
}

function renderDictPassport(cur) {
  const mm = DICT_MODE_META[cur.mode] || DICT_MODE_META.managed;
  return `<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:10px 14px;display:flex;flex-direction:column;gap:4px">
    <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
      <b style="font-size:15px;color:#0f172a">${esc(cur.title)}</b>
      <span class="badge ${mm.cls}">${esc(mm.label)}</span>
      <span class="small" style="color:#64748b">Код: <code>${cur.isGeo ? "Country + City" : esc(cur.key)}</code> · значений: <b>${cur.count}</b> · ${esc(mm.note)}</span>
    </div>
    <div style="font-size:12.5px;line-height:1.45;color:#334155">${esc(cur.summary || "—")}</div>
  </div>`;
}

function openPubTypeOptionsModal(code) {
  const pt = window.RSO_D04 && RSO_D04.getItem("PublicationType", code);
  if (!pt) return;
  const opts = pt.options || [];
  openM(`${pt.name} · варианты условий (${opts.length})`, `
    <div class="stack-sm">
      <div class="card-soft small"><b>Запрос:</b> ${esc(pt.requestLabel)}<br><b>Предложение:</b> ${esc(pt.offerLabel)}${pt.cta?`<br><b>Кнопка (CTA):</b> «${esc(pt.cta)}»`:""}<br><b>Поле:</b> ${esc(pt.field)}</div>
      <div class="stack-sm" style="max-height:52vh;overflow:auto">
        ${opts.map((o, i) => `<div style="padding:8px 10px;border:1px solid var(--line);border-radius:10px">
          <div class="row"><b>${i+1}. ${esc(o.name)}</b><code>${esc(o.code)}</code></div>
          ${o.desc ? `<div class="small" style="margin-top:3px">${esc(o.desc)}</div>` : ""}
        </div>`).join("")}
      </div>
      <div class="row" style="justify-content:flex-end"><button type="button" class="btn btn-primary btn-sm" onclick="closeM()">Закрыть</button></div>
    </div>`);
}

function renderRolesRegistryHtml() {
  const mkTbl = (headers, rows) => `<div class="table-wrap"><table class="tbl"><thead><tr>${headers.map(h=>`<th>${esc(h)}</th>`).join("")}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map((c,i)=>`<td${i===0?' style="white-space:nowrap"':''}>${c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  const viewRoles = [
    ["<code>GUEST</code>", "<b>Гость</b>", "Неавторизованный посетитель. Видит APPROVED-карточки, PUBLIC-контакты, общие контакты компании и тизер ★ Условия РСО. Скрыты AUTH/NONE-контакты, заказчик/ТЗ запроса и счётчики откликов."],
    ["<code>AUTH</code>", "<b>Участник</b>", "Вошедший пользователь. Видит PUBLIC и AUTH-контакты, полные ★ Условия РСО и ТЗ, пишет сообщения (при AUTH), отзывы, обращения Inquiry и откликается по AccessRule."],
    ["<code>OWNER</code>", "<b>Владелец страницы</b>", "Автор профиля / публикации или представитель компании. Видит кнопки перехода в ЛК и NONE-поля. В PENDING_REVIEW правка заблокирована до отзыва в DRAFT."],
    ["<code>ADMIN_MOD</code>", "<b>Модератор</b>", "Админка: очередь PENDING_REVIEW, одобрение/отклонение с причиной, просмотр скрытых/удалённых записей и обращений."],
    ["<code>SUPERADMIN</code>", "<b>Суперадминистратор</b>", "Полный доступ: справочники, флаги разделов, права админов, выдача isMember, обход кулдауна handle (72 ч) с причиной в AuditLog."]
  ];
  const flags = [
    ["<code>emailVerified</code>", "Подтверждённый Email", "Обязателен к релизу для публикаций/откликов. Не даёт прав админа."],
    ["<code>tgLinked</code> / <code>vkId</code> / <code>yaId</code> / <code>maxId</code>", "Каналы входа", "Telegram работает; VK ID, Yandex ID и MAX — статус «Скоро»."],
    ["<code>isMember</code>", "Член РСО", "Бейдж членства в профиле. Отдельных прав отклика и прав админа не даёт."],
    ["<code>readyVolunteer</code> / <code>readySpeaking</code>", "Готовность в ЛК", "Быстрые чекбоксы в ЛК «Личные данные»: создают/включают личное Offer (Волонтёрское участие или Экспертное выступление) и выводят бейдж в профиле."],
    ["<code>openToOffers</code>", "Открыт к предложениям", "Публичный статус «Открыт к работе · SportHunter» в шапке профиля."],
    ["<code>inCatalog</code> / <code>noIndex</code>", "Видимость и SEO", "Скрытие из /people (доступ только по прямой ссылке) и запрет индексации роботами."],
    ["<code>blocked</code> / <code>isTest</code>", "Служебные флаги", "blocked запрещает вход и действия; isTest исключает из каталога и выгрузок."],
    ["<code>UserTag</code>", "Внутренние теги", "Видны только админам (вкл. «Эксперт / ментор»). Наружу не отдаются и прав доступа не дают."]
  ];
  const orgRoles = [
    ["<code>OWNER</code>", "<b>Владелец</b> (1 активный)", "Полный доступ: профиль, деятельность, медиа, контакты, реквизиты, удаление компании, передача OWNER, команда (вкл. jobTitle всех), публикации, выбор победителя."],
    ["<code>ADMIN</code>", "<b>Администратор</b>", "Профиль, деятельность, медиа, контакты, команда (только MANAGER и своя jobTitle), публикации, выбор победителя. Без реквизитов, удаления и передачи OWNER."],
    ["<code>MANAGER</code>", "<b>Сотрудник</b>", "Предложения, запросы, портфолио, мероприятия, переписка. Без настроек профиля, команды и выбора победителя. В публичной «Команде» роль скрыта — видна только должность."]
  ];
  const accRows = (window.RSO_D04 ? RSO_D04.byDict("AccessRule") : []).map(x => [`<code>${esc(x.code)}</code>`, `<b>${esc(x.name)}</b>`, esc(x.desc || "—")]);
  const ids = [
    ["<code>User.id</code> / <code>handle</code>", "Пользователь", "Стабильный ID + уникальный alias для /people/:handle (кулдаун 72 ч). loginEmail и phone — строго приватные."],
    ["<code>Organization.id</code> / <code>slug</code>", "Компания", "Маршрут /companies/:id (slug — к релизу). Дубли ищутся по form (LEGAL/IP/FOREIGN) и ИНН → accessRequest."],
    ["<code>Offer.id</code> / <code>Request.id</code>", "Публикации", "Поля ownerType (USER|ORG), ownerUserId/ownerOrgId (ровно один), version, status. В PENDING_REVIEW → 409 Conflict."],
    ["<code>Response.id</code> / <code>Inquiry.id</code>", "Отклики и обращения", "Response уникален на requestId + сторона (включает requestVersion). Inquiry адресный (OFFER|ORG), не создаёт Request."],
    ["<code>RSO-D04 code</code>", "Справочники", "15 словарей / 260 значений / 42 условия. В БД хранятся коды, в UI выводятся name. См. tz/specs/RSO-ROLES.md."]
  ];
  return `<div class="stack" style="gap:14px">
    <div style="background:#eef3fc;border:1px solid #c7d7fb;border-radius:10px;padding:10px 14px">
      <b style="font-size:15px;color:var(--navy)">Реестр ролей, статусов доступа и идентификаторов платформы</b>
      <div class="small" style="color:#334155;margin-top:3px">Единый справочник (SSOT в документации: <code>tz/specs/RSO-ROLES.md</code>). Независимые флаги, роли в компании, членство РСО и права админки никогда не смешиваются.</div>
    </div>
    <div><h3 style="margin-bottom:6px">1. Режимы и роли просмотра (pvRole)</h3>${mkTbl(["Код","Роль","Что означает и что видит"], viewRoles)}</div>
    <div><h3 style="margin-bottom:6px">2. Независимые флаги аккаунта (User)</h3>${mkTbl(["Флаг","Название","Смысл и права"], flags)}</div>
    <div><h3 style="margin-bottom:6px">3. Роли в компании (Membership.role)</h3>${mkTbl(["Код","Роль","Права (core-rules.js)"], orgRoles)}</div>
    <div><h3 style="margin-bottom:6px">4. Правила допуска к отклику (AccessRule)</h3>${mkTbl(["Код","Правило","Кто может откликнуться"], accRows)}</div>
    <div><h3 style="margin-bottom:6px">5. Идентификаторы и ключи сущностей</h3>${mkTbl(["Поле / ID","Сущность","Формат и назначение"], ids)}</div>
  </div>`;
}

function renderAdminSettings() {
  document.title = "Настройки · Справочники · РСО";
  const st = getAdminDictsStore();
  const defs = getDictDefinitions();
  const isRolesView = st.tab === "roles";
  const cur = defs.find(d => d.key === st.tab) || defs[0];
  const isReadonly = cur.mode === "system";
  const q = (st.q || "").trim().toLowerCase();
  const disabledSet = new Set(st.disabled[cur.key] || []);
  const customArr = st.custom[cur.key] || [];
  const reqEnabled = !(S.featureFlags && S.featureFlags.requestsPublic === false);

  let bodyHtml = "";
  if (isRolesView) {
    bodyHtml = renderRolesRegistryHtml();
  } else if (cur.isGeo) {
    const fCountries = DICTS.countries.filter(c => !q || c.toLowerCase().includes(q));
    const fCities = DICTS.cities.filter(c => !q || c.city.toLowerCase().includes(q) || c.region.toLowerCase().includes(q) || c.country.toLowerCase().includes(q));
    bodyHtml = `<div class="stack-sm">
      ${renderDictPassport(cur)}
      <div class="row" style="gap:8px;flex-wrap:wrap">
        <input type="text" class="inp-uni" style="max-width:340px" placeholder="Поиск страны, города или региона…" value="${esc(st.q||"")}" oninput="getAdminDictsStore().q=this.value;render()">
        <span class="small">${esc(cur.subMeta)}</span>
      </div>
      <div class="chips">${fCountries.map(c => `<span class="tag-soft">${flagCountry(c, true)}<span>${esc(c)}</span></span>`).join("")}</div>
      <div class="table-wrap" style="max-height:54vh;overflow:auto"><table class="tbl"><thead><tr><th style="width:44px">№</th><th>Город</th><th>Авто-регион</th><th>Страна</th><th style="width:110px">Статус</th></tr></thead><tbody>
        ${fCities.map((c, idx) => `<tr><td class="small">${idx+1}</td><td><b>${esc(c.city)}</b></td><td>${flagRegion(c.region, c.country, true)} ${esc(c.region)}</td><td>${flagCountry(c.country, true)} ${esc(c.country)}</td><td><span class="badge b-ok">Активно</span></td></tr>`).join("")}
      </tbody></table></div>
      <div class="small">Показано: <b>${fCities.length}</b> из ${fCities.length} городов · стран: <b>${fCountries.length}</b>.</div>
    </div>`;
  } else {
    const allRows = [
      ...cur.rows.map(r => ({ ...r, isCustom: false })),
      ...customArr.map(c => ({ name: c.val, code: "custom", group: c.group, isCustom: true }))
    ];
    const groups = [...new Set(allRows.map(r => r.group).filter(Boolean))];
    const gf = groups.includes(st.grp) ? st.grp : "ALL";
    const rows = allRows.filter(r => {
      if (gf !== "ALL" && r.group !== gf) return false;
      if (q && !`${r.name} ${(r.synonyms||[]).join(" ")} ${r.desc || ""} ${r.code} ${r.group}`.toLowerCase().includes(q)) return false;
      return true;
    });
    const isCatDict = cur.key === "Category";
    const useSectionHeaders = groups.length > 1;
    const colCount = (useSectionHeaders ? 4 : 5) + (isCatDict ? 1 : 0) + (isReadonly ? 0 : 1);
    const buildRowHtml = (r, num) => {
      const keyVal = r.name + (r.code && r.code !== "custom" ? " [" + r.code + "]" : "");
      const off = !isReadonly && disabledSet.has(keyVal);
      const ck = isCatDict && !r.isCustom ? (r.kind || "SERVICE") : "";
      const isG = ck === "GOOD" || ck === "BOTH", isS = ck === "SERVICE" || ck === "BOTH";
      const kindCell = isCatDict ? (r.isCustom ? `<td class="small" style="color:#64748b">—</td>` : `<td><div style="display:flex;gap:10px;align-items:center;white-space:nowrap;font-size:12.5px"><label style="display:inline-flex;align-items:center;gap:4px;cursor:pointer;margin:0"><input type="checkbox" ${isG?"checked":""} style="width:15px;height:15px;accent-color:var(--navy);cursor:pointer" onchange="toggleCategoryKindFlag('${esc(r.code)}','GOOD')">Товар</label><label style="display:inline-flex;align-items:center;gap:4px;cursor:pointer;margin:0"><input type="checkbox" ${isS?"checked":""} style="width:15px;height:15px;accent-color:var(--navy);cursor:pointer" onchange="toggleCategoryKindFlag('${esc(r.code)}','SERVICE')">Услуга</label></div></td>`) : "";
      return `<tr style="${off?"opacity:.55;":""}${cur.key==="PublicationType"?"cursor:pointer":""}" ${cur.key==="PublicationType"?`onclick="openPubTypeOptionsModal('${esc(r.code)}')"`:""}>
        <td class="small" style="color:#64748b">${num}</td>
        <td><b>${esc(r.name)}</b>${Array.isArray(r.sides)&&r.sides.length===1&&r.sides[0]==="REQUEST"?` <span class="badge b-info" style="margin-left:6px">Только запросы</span>`:""}${r.isCustom ? ` <span class="badge b-info" style="margin-left:6px">Добавлено</span>` : ""}${r.desc ? `<div class="small" style="color:#64748b;margin-top:2px;line-height:1.35">${r.requestLabel?`<b>Запрос</b> · ${esc(r.requestLabel)}${Array.isArray(r.sides)&&r.sides.length===1&&r.sides[0]==="REQUEST"?"":`<br><b>Предложение</b> · ${esc(r.offerLabel)}${r.cta?` · Кнопка: <b>«${esc(r.cta)}»</b>`:""}`}<br><b>${esc(r.field)}</b> · ${r.options.length} вар. <span style="color:var(--navy);font-weight:600">(нажмите, чтобы открыть)</span>`:esc(r.desc)}</div>` : ""}</td>
        ${useSectionHeaders ? "" : `<td><span class="tag-soft">${esc(r.group)}</span></td>`}
        ${kindCell}
        <td class="small"><code>${esc(r.code || "—")}</code></td>
        <td>${off ? `<span class="badge">Отключено</span>` : `<span class="badge b-ok">Активно</span>`}</td>
        ${isReadonly ? "" : `<td style="text-align:right"><button type="button" class="btn btn-sm" onclick="toggleDictItemDisabled('${esc(cur.key)}','${esc(keyVal).replace(/'/g,"&#39;")}')">${off ? "Включить" : "Отключить"}</button></td>`}
      </tr>`;
    };
    let tbodyHtml = "";
    if (!rows.length) {
      tbodyHtml = `<tr><td colspan="${colCount}" class="small" style="text-align:center;padding:18px">По запросу «${esc(st.q)}» ничего не найдено.</td></tr>`;
    } else if (useSectionHeaders) {
      const orderedGroups = [];
      const grpMap = new Map();
      rows.forEach(r => {
        const g = r.group || "Общее";
        if (!grpMap.has(g)) { grpMap.set(g, []); orderedGroups.push(g); }
        grpMap.get(g).push(r);
      });
      let n = 0;
      tbodyHtml = orderedGroups.map(g => {
        const items = grpMap.get(g);
        return `<tr><td colspan="${colCount}" style="background:#eef2ff;color:#0d2158;font-weight:700;font-size:13px;padding:9px 12px;border-top:2px solid #cbd5e1;border-bottom:1px solid #c7d2fe">${esc(g)} <span style="font-weight:500;color:#475569;margin-left:6px">(${items.length})</span></td></tr>` +
          items.map(r => buildRowHtml(r, ++n)).join("");
      }).join("");
    } else {
      tbodyHtml = rows.map((r, idx) => buildRowHtml(r, idx + 1)).join("");
    }
    bodyHtml = `<div class="stack-sm">
      ${renderDictPassport(cur)}
      <div class="row" style="gap:8px;flex-wrap:wrap">
        <div class="flex" style="flex:1;gap:8px;min-width:0;flex-wrap:wrap">
          <input type="text" class="inp-uni" style="max-width:300px" placeholder="Поиск по справочнику…" value="${esc(st.q||"")}" oninput="getAdminDictsStore().q=this.value;render()">
          ${groups.length > 1 ? `<select class="inp-uni" style="width:auto;max-width:290px" onchange="getAdminDictsStore().grp=this.value;render()"><option value="ALL">Все разделы (${groups.length})</option>${groups.map(g => `<option value="${esc(g)}" ${gf===g?"selected":""}>${esc(g)}</option>`).join("")}</select>` : ""}
          ${(q || gf !== "ALL") ? `<button type="button" class="btn btn-sm" onclick="const s=getAdminDictsStore();s.q='';s.grp='ALL';render()">Сбросить</button>` : ""}
        </div>
        ${isReadonly ? `<span class="small" style="color:#92400e;font-weight:600">🔒 Редактирование через разработку</span>` : `<button type="button" class="btn btn-primary btn-sm" onclick="openAddDictItemModal('${esc(cur.key)}', ${esc(JSON.stringify(groups.length ? groups : ["Общее"]))})">+ Добавить строку</button>`}
      </div>
      <div class="table-wrap" style="max-height:60vh;overflow:auto"><table class="tbl"><thead><tr><th style="width:44px">№</th><th>Название и пояснение</th>${useSectionHeaders ? "" : `<th>Группа</th>`}${isCatDict?`<th style="width:185px">Тип (галочки)</th>`:""}<th style="width:185px">Код</th><th style="width:110px">Статус</th>${isReadonly ? "" : `<th style="width:120px;text-align:right">Действие</th>`}</tr></thead><tbody>
        ${tbodyHtml}
      </tbody></table></div>
      <div class="small">Показано: <b>${rows.length}</b> из ${allRows.length}${useSectionHeaders ? ` · разделов: <b>${groups.length}</b>` : ""}</div>
    </div>`;
  }

  return `<div class="stack">
    <div class="row" style="align-items:flex-start;gap:12px;flex-wrap:wrap">
      <div style="flex:1;min-width:260px">
        <div class="small" style="margin-bottom:4px">📍 Раздел в админке: <b>Единая панель управления → 05 · Настройки → Справочники</b> · <code>b2b.rusport.org/admin/settings</code></div>
        <h1 style="margin:0;font-size:22px">05 · Настройки · Справочники</h1>
        <div class="small">Редакция 12 · 15 справочников · 260 значений</div>
      </div>
      <div class="flex" style="gap:6px;flex-wrap:wrap;align-items:center"><button class="btn btn-sm ${isRolesView?"btn-primary":""}" type="button" onclick="const s=getAdminDictsStore();s.tab=s.tab==='roles'?'OrgType':'roles';render()">Роли и идентификаторы</button><button class="btn btn-sm" type="button" data-ref-inbox>Предложения пользователей</button><a class="btn btn-sm" style="flex-shrink:0;white-space:nowrap" href="admin/index.html?v=rso58">← Единая панель управления</a></div>
    </div>

    <div class="card stack-sm">
      <div style="display:flex;flex-direction:column;gap:8px">
        ${DICT_GROUPS.map(g => `<div style="display:flex;align-items:flex-start;gap:10px;flex-wrap:wrap">
          <div style="min-width:195px;font-size:11.5px;font-weight:700;color:#64748b;text-transform:uppercase;letter-spacing:.03em;padding-top:6px">${esc(g.label)}</div>
          <div class="chips" style="gap:6px;flex:1">
            ${defs.filter(d => d.group === g.id).map(d => `<button type="button" class="chip chip-btn ${!isRolesView && d.key===cur.key?"active":""}" onclick="const s=getAdminDictsStore();s.tab='${d.key}';s.q='';s.grp='ALL';render()">${d.mode==="system"?"🔒 ":""}${esc(d.title)} <span style="opacity:.7;margin-left:3px">${d.count}</span></button>`).join("")}
          </div>
        </div>`).join("")}
      </div>
      <div style="border-top:1px solid var(--line);padding-top:12px">${bodyHtml}</div>
    </div>

    <div class="card row">
      <div><b>Витрина «Запросы и тендеры» (/requests)</b><div class="small">Системный флаг запуска раздела (в продакшене находится в Единая панель управления → Настройки → API и доступ).</div></div>
      <label class="flex" style="font-size:13px;font-weight:600;cursor:pointer"><input type="checkbox" ${reqEnabled?"checked":""} onchange="S.featureFlags.requestsPublic=this.checked;saveState();render();toast(this.checked?'Витрина «Запросы» включена':'Витрина «Запросы» скрыта')"> ${reqEnabled?"Включена":"Отключена"}</label>
    </div>
  </div>`;
}
