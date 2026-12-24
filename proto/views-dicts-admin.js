// Full interactive Dictionaries Manager page (#/admin/settings) — all approved dictionaries pre-filled with search/add/toggle/edit
function getAdminDictsStore() {
  if (!S.adminDicts) {
    S.adminDicts = { tab: "OrgType", q: "", disabled: {}, custom: {} };
  }
  return S.adminDicts;
}

function getDictDefinitions() {
  const R = window.RSO_D04;
  if (!R) return [];
  const mkG = (dict) => R.grouped(dict, true).map(g => ({ group: g.group, items: g.items.map(x => x.name + (x.code ? " [" + x.code + "]" : "")) }));
  const total = (d) => R.byDict(d, true).length;
  return [
    { key: "OrgType", title: "Типы организаций", count: total("OrgType"), meta: "D04: 28 типов (банк отдельно, фонд ≠ УК)", groups: mkG("OrgType") },
    { key: "Category", title: "Отрасли", count: total("Category"), meta: "D04: 28 плоских отраслей (везде необязательны, 0–5)", groups: mkG("Category") },
    { key: "Specialization", title: "Специализации", count: total("Specialization"), meta: "D04: 42 роли (человек 0–5, expert_offer 0–3, job_vacancy 0–3; у компании нет)", groups: mkG("Specialization") },
    { key: "Sport", title: "Виды спорта", count: total("Sport"), meta: "D04: 72 вида спорта + отдельный режим sportScope (ALL/SELECTED/UNSPECIFIED)", groups: mkG("Sport") },
    { key: "SportDirection", title: "Направления спорта", count: total("SportDirection"), meta: "D04: 9 направлений (бывш. contextCodes → directionCodes)", groups: mkG("SportDirection") },
    { key: "geo", title: "Страны и города", count: total("Country") + (DICTS.cities ? DICTS.cities.length : 0), meta: "D04: 16 стран + столицы; полный ФИАС подключается на сервере", isGeo: true },
    { key: "companyParams", title: "Параметры и площадки", count: total("CompanySize")+total("CompanyAge")+total("WorkFormat")+total("GeoScope")+total("VenueType")+total("VenueAmenity"), meta: "Размер (5), возраст (3), формат (3), охват (5), тип площадки (8), оснащение (3)", groups: [...mkG("CompanySize"), ...mkG("CompanyAge"), ...mkG("WorkFormat"), ...mkG("GeoScope"), ...mkG("VenueType"), ...mkG("VenueAmenity")] },
    { key: "offers", title: "Предложения и форматы", count: total("OfferKind")+total("OfferFormat")+total("TargetAudience")+total("BrandRestriction"), meta: "6 типов, 35 форматов (вкл. 7 плоских service_product), ЦА (7), ограничения брендов (5)", groups: [...mkG("OfferKind"), ...mkG("OfferFormat"), ...mkG("TargetAudience"), ...mkG("BrandRestriction")] },
    { key: "requests", title: "Запросы и допуск", count: total("RequestType")+total("RespondentType"), meta: "5 типов запросов и 3 режима допуска (any/org/verified)", groups: [...mkG("RequestType"), ...mkG("RespondentType")] },
    { key: "tags", title: "Внутренние теги (админ)", count: total("UserTag")+total("OrgTag"), meta: "UserTag (9) и OrgTag (8) — НИКОГДА не публикуются", groups: [...mkG("UserTag"), ...mkG("OrgTag")] }
  ];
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
  openM("Добавить значение в справочник", `<div class="stack-sm">
    <div class="field"><label>Группа / раздел</label><select id="adm-d-grp">${groupNames.map(g => `<option>${esc(g)}</option>`).join("")}</select></div>
    <div class="field"><label>Название значения *</label><input type="text" id="adm-d-val" placeholder="Например: Новая категория или роль"></div>
    <div class="small">Новое значение сразу появится в справочнике демо и попадёт в историю изменений.</div>
    <div class="flex"><button type="button" class="btn btn-primary" onclick="saveNewDictItem('${esc(dictKey)}')">Добавить</button><button type="button" class="btn" onclick="closeM()">Отмена</button></div>
  </div>`);
}

function saveNewDictItem(dictKey) {
  const grp = ($("adm-d-grp").value || "Общее").trim();
  const val = ($("adm-d-val").value || "").trim();
  if (!val) return toast("Введите название значения");
  const st = getAdminDictsStore();
  if (!st.custom[dictKey]) st.custom[dictKey] = [];
  st.custom[dictKey].push({ group: grp, val });
  logAudit("Добавление в справочник", `${dictKey} / ${grp}: «${val}»`, "Администратор");
  closeM(); saveState(); render(); toast(`Добавлено значение «${val}»`);
}

function renderAdminSettings() {
  document.title = "Справочники и управление · РСО";
  const st = getAdminDictsStore();
  const defs = getDictDefinitions();
  const cur = defs.find(d => d.key === st.tab) || defs[0];
  const q = (st.q || "").trim().toLowerCase();
  const disabledSet = new Set(st.disabled[cur.key] || []);
  const customArr = st.custom[cur.key] || [];

  let contentHtml = "";
  if (cur.isGeo) {
    const fCountries = DICTS.countries.filter(c => !q || c.toLowerCase().includes(q));
    const fCities = DICTS.cities.filter(c => !q || c.city.toLowerCase().includes(q) || c.region.toLowerCase().includes(q) || c.country.toLowerCase().includes(q));
    contentHtml = `<div class="stack">
      <div class="card-soft stack-sm">
        <h3>Страны (${fCountries.length} из ${DICTS.countries.length})</h3>
        <div class="chips">${fCountries.map(c => `<span class="chip">${flagCountry(c, true)}<span>${esc(c)}</span></span>`).join("")}</div>
      </div>
      <div class="stack-sm">
        <div class="row"><h3>Города и авто-регионы (${fCities.length} из ${DICTS.cities.length})</h3><span class="small">В продакшене подключается полная база ФИАС / DaData (~1 126 городов РФ + 14 столиц)</span></div>
        <div class="table-wrap"><table class="tbl"><thead><tr><th>Город</th><th>Авто-регион</th><th>Страна</th><th>Статус</th></tr></thead><tbody>
          ${fCities.slice(0, 60).map(c => `<tr><td><b>${esc(c.city)}</b></td><td>${flagRegion(c.region, c.country, true)} ${esc(c.region)}</td><td>${flagCountry(c.country, true)} ${esc(c.country)}</td><td><span class="badge b-ok">Активен</span></td></tr>`).join("")}
        </tbody></table></div>
        ${fCities.length > 60 ? `<div class="small">Показаны первые 60 из ${fCities.length} городов. Используйте поиск выше для фильтрации.</div>` : ""}
      </div>
    </div>`;
  } else {
    const mergedGroups = cur.groups.map(g => ({
      group: g.group,
      items: [...g.items, ...customArr.filter(c => c.group === g.group).map(c => c.val)]
    }));
    const grpNames = cur.groups.map(g => g.group);
    contentHtml = `<div class="stack">
      <div class="row">
        <span class="small">${esc(cur.meta)}</span>
        <button type="button" class="btn btn-primary btn-sm" onclick='openAddDictItemModal("${esc(cur.key)}", ${JSON.stringify(grpNames)})'>+ Добавить значение</button>
      </div>
      ${mergedGroups.map(g => {
        const items = g.items.filter(it => !q || String(it).toLowerCase().includes(q));
        if (!items.length) return "";
        return `<div class="card-soft stack-sm">
          <div class="row"><h3>${esc(g.group)}</h3><span class="small">${items.length} поз.</span></div>
          <div class="table-wrap"><table class="tbl"><thead><tr><th>Значение</th><th style="width:130px">Статус</th><th style="width:140px;text-align:right">Действие</th></tr></thead><tbody>
            ${items.map(it => {
              const off = disabledSet.has(it);
              const isCustom = customArr.some(c => c.val === it);
              return `<tr style="${off?"opacity:.55":""}">
                <td><b>${esc(it)}</b>${isCustom?` <span class="badge b-info" style="margin-left:6px">Добавлено</span>`:""}</td>
                <td>${off?`<span class="badge">Отключено</span>`:`<span class="badge b-ok">Активно</span>`}</td>
                <td style="text-align:right"><button type="button" class="btn btn-sm" onclick="toggleDictItemDisabled('${esc(cur.key)}','${esc(it).replace(/'/g,"&#39;")}')">${off?"Включить":"Отключить"}</button></td>
              </tr>`;
            }).join("")}
          </tbody></table></div>
        </div>`;
      }).join("") || `<div class="notice">По запросу «${esc(st.q)}» ничего не найдено.</div>`}
    </div>`;
  }

  return `<div class="stack">
    <div class="row">
      <div><h1 style="margin:0;font-size:22px">Справочники и управление</h1><div class="small">Единый реестр всех утверждённых справочников платформы. Используемые значения не удаляются — их можно безопасно отключить.</div></div>
      <a class="btn btn-sm" href="admin/index.html">← Единая панель управления</a>
    </div>

    <div class="card stack-sm">
      <div class="switch-row">
        <div><b>Витрина «Запросы и тендеры» (/requests)</b><div class="small">Отдельный флаг запуска раздела после приёмки допуска и модерации.</div></div>
        <label class="chip chip-btn"><input type="checkbox" ${S.featureFlags?.requestsPublic?"checked":""} onchange="S.featureFlags.requestsPublic=this.checked;logAudit('Флаг запуска','requestsPublic='+this.checked);render()"> ${S.featureFlags?.requestsPublic?"Включена":"Выключена"}</label>
      </div>
    </div>

    <div class="tabs" style="background:#fff;border:1px solid var(--line);border-radius:12px;padding:6px 8px;flex-wrap:wrap">
      ${defs.map(d => `<button type="button" class="tab ${cur.key===d.key?"active":""}" onclick="getAdminDictsStore().tab='${d.key}';getAdminDictsStore().q='';render()">${esc(d.title)} <span class="small">(${d.count})</span></button>`).join("")}
    </div>

    <div class="card stack">
      <div class="row">
        <h2 style="font-size:18px">${esc(cur.title)} <span class="small">(${cur.count})</span></h2>
        <input type="text" class="inp-uni" style="max-width:300px" placeholder="Поиск по значениям…" value="${esc(st.q||"")}" oninput="getAdminDictsStore().q=this.value;render()">
      </div>
      ${contentHtml}
    </div>
  </div>`;
}
