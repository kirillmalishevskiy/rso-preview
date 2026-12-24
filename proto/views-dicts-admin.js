// Unified Dictionaries Manager (#/admin/settings) — matches "Единая панель управления → 05 · Настройки → Справочники"
function getAdminDictsStore() {
  if (!S.adminDicts) {
    S.adminDicts = { tab: "OrgType", q: "", grp: "ALL", disabled: {}, custom: {} };
  }
  if (!S.adminDicts.grp) S.adminDicts.grp = "ALL";
  return S.adminDicts;
}

function getDictDefinitions() {
  const R = window.RSO_D04;
  if (!R) return [];
  const mkRows = (dict) => R.grouped(dict, true).flatMap(g => g.items.map(x => ({ name: x.name, code: x.code || "", group: g.group || "Общее" })));
  const total = (d) => R.byDict(d, true).length;
  return [
    { key: "OrgType", title: "Типы организаций", count: total("OrgType"), meta: "28 типов (банк отдельно, фонд ≠ УК, other требует уточнения 2–100 зн.)", rows: mkRows("OrgType") },
    { key: "Category", title: "Отрасли", count: total("Category"), meta: "28 плоских отраслей (необязательны 0–5, 0% веса в заполненности)", rows: mkRows("Category") },
    { key: "Specialization", title: "Специализации", count: total("Specialization"), meta: "42 роли (человек 0–5, экспертиза 0–3, вакансия 0–3; у компании нет)", rows: mkRows("Specialization") },
    { key: "Sport", title: "Виды спорта", count: total("Sport"), meta: "72 вида спорта + режим sportScope (ALL / SELECTED / UNSPECIFIED)", rows: mkRows("Sport") },
    { key: "SportDirection", title: "Направления спорта", count: total("SportDirection"), meta: "9 направлений среды работы (directionCodes)", rows: mkRows("SportDirection") },
    { key: "geo", title: "Страны и города", count: total("Country") + (DICTS.cities ? DICTS.cities.length : 0), meta: "16 стран + города и авто-регионы (в продакшене ФИАС / DaData)", isGeo: true },
    { key: "companyParams", title: "Параметры компании", count: total("CompanySize") + total("CompanyAge"), meta: "Количество сотрудников (5) и срок работы (3). Параметры площадок и оснащения пока убраны.", rows: [...mkRows("CompanySize"), ...mkRows("CompanyAge")] },
    { key: "tags", title: "Внутренние теги", count: total("UserTag") + total("OrgTag"), meta: "Внутренние пометки админки: пользователи (9) и организации (8). Никогда не публикуются.", rows: [...mkRows("UserTag"), ...mkRows("OrgTag")] }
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
  if (!st.custom[dictKey]) st.custom[dictKey] = [];
  st.custom[dictKey].push({ group: grp, val });
  logAudit("Добавление в справочник", `${dictKey} / ${grp}: «${val}»`, "Администратор");
  closeM(); saveState(); render(); toast(`Добавлено значение «${val}»`);
}

function renderAdminSettings() {
  document.title = "Настройки · Справочники · РСО";
  const st = getAdminDictsStore();
  const defs = getDictDefinitions();
  const cur = defs.find(d => d.key === st.tab) || defs[0];
  const q = (st.q || "").trim().toLowerCase();
  const disabledSet = new Set(st.disabled[cur.key] || []);
  const customArr = st.custom[cur.key] || [];
  const reqEnabled = !(S.featureFlags && S.featureFlags.requestsPublic === false);

  let bodyHtml = "";
  if (cur.isGeo) {
    const fCountries = DICTS.countries.filter(c => !q || c.toLowerCase().includes(q));
    const fCities = DICTS.cities.filter(c => !q || c.city.toLowerCase().includes(q) || c.region.toLowerCase().includes(q) || c.country.toLowerCase().includes(q));
    bodyHtml = `<div class="stack-sm">
      <div class="row" style="gap:8px">
        <input type="text" class="inp-uni" style="max-width:340px" placeholder="Поиск страны, города или региона…" value="${esc(st.q||"")}" oninput="getAdminDictsStore().q=this.value;render()">
        <span class="small">${esc(cur.meta)}</span>
      </div>
      <div class="chips">${fCountries.map(c => `<span class="tag-soft">${flagCountry(c, true)}<span>${esc(c)}</span></span>`).join("")}</div>
      <div class="table-wrap" style="max-height:54vh;overflow:auto"><table class="tbl"><thead><tr><th style="width:44px">№</th><th>Город</th><th>Авто-регион</th><th>Страна</th><th style="width:110px">Статус</th></tr></thead><tbody>
        ${fCities.slice(0, 80).map((c, idx) => `<tr><td class="small">${idx+1}</td><td><b>${esc(c.city)}</b></td><td>${flagRegion(c.region, c.country, true)} ${esc(c.region)}</td><td>${flagCountry(c.country, true)} ${esc(c.country)}</td><td><span class="badge b-ok">Активно</span></td></tr>`).join("")}
      </tbody></table></div>
      <div class="small">Показано: <b>${Math.min(80, fCities.length)}</b> из ${fCities.length} городов · стран: <b>${fCountries.length}</b>.</div>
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
      if (q && !`${r.name} ${r.code} ${r.group}`.toLowerCase().includes(q)) return false;
      return true;
    });
    bodyHtml = `<div class="stack-sm">
      <div class="small">${esc(cur.meta)}</div>
      <div class="row" style="gap:8px">
        <div class="flex" style="flex:1;gap:8px;min-width:0">
          <input type="text" class="inp-uni" style="max-width:300px" placeholder="Поиск по справочнику…" value="${esc(st.q||"")}" oninput="getAdminDictsStore().q=this.value;render()">
          ${groups.length > 1 ? `<select class="inp-uni" style="width:auto;max-width:260px" onchange="getAdminDictsStore().grp=this.value;render()"><option value="ALL">Все группы (${groups.length})</option>${groups.map(g => `<option value="${esc(g)}" ${gf===g?"selected":""}>${esc(g)}</option>`).join("")}</select>` : ""}
          ${(q || gf !== "ALL") ? `<button type="button" class="btn btn-sm" onclick="const s=getAdminDictsStore();s.q='';s.grp='ALL';render()">Сбросить</button>` : ""}
        </div>
        <button type="button" class="btn btn-primary btn-sm" onclick="openAddDictItemModal('${esc(cur.key)}', ${esc(JSON.stringify(groups.length ? groups : ["Общее"]))})">+ Добавить строку</button>
      </div>
      <div class="table-wrap" style="max-height:58vh;overflow:auto"><table class="tbl"><thead><tr><th style="width:44px">№</th><th>Название</th><th>Группа</th><th style="width:150px">Код</th><th style="width:110px">Статус</th><th style="width:120px;text-align:right">Действие</th></tr></thead><tbody>
        ${rows.length ? rows.map((r, idx) => {
          const keyVal = r.name + (r.code && r.code !== "custom" ? " [" + r.code + "]" : "");
          const off = disabledSet.has(keyVal);
          return `<tr style="${off?"opacity:.55":""}">
            <td class="small">${idx + 1}</td>
            <td><b>${esc(r.name)}</b>${r.isCustom ? ` <span class="badge b-info" style="margin-left:6px">Добавлено</span>` : ""}</td>
            <td><span class="tag-soft">${esc(r.group)}</span></td>
            <td class="small"><code>${esc(r.code || "—")}</code></td>
            <td>${off ? `<span class="badge">Отключено</span>` : `<span class="badge b-ok">Активно</span>`}</td>
            <td style="text-align:right"><button type="button" class="btn btn-sm" onclick="toggleDictItemDisabled('${esc(cur.key)}','${esc(keyVal).replace(/'/g,"&#39;")}')">${off ? "Включить" : "Отключить"}</button></td>
          </tr>`;
        }).join("") : `<tr><td colspan="6" class="small" style="text-align:center;padding:18px">По запросу «${esc(st.q)}» ничего не найдено.</td></tr>`}
      </tbody></table></div>
      <div class="small">Показано: <b>${rows.length}</b> из ${allRows.length}</div>
    </div>`;
  }

  return `<div class="stack">
    <div class="row">
      <div>
        <div class="small" style="margin-bottom:4px">📍 Раздел в админке: <b>Единая панель управления → 05 · Настройки → Справочники</b> · <code>b2b.rusport.org/admin/settings</code></div>
        <h1 style="margin:0;font-size:22px">05 · Настройки · Справочники</h1>
        <div class="small">Единый реестр управляемых справочников платформы (8 разделов). Используемые значения не удаляются — их можно безопасно отключить.</div>
      </div>
      <a class="btn btn-sm" href="admin/index.html">← Единая панель управления</a>
    </div>

    <div class="card stack-sm">
      <div class="chips" style="gap:6px">
        ${defs.map(d => `<button type="button" class="chip chip-btn ${d.key===cur.key?"active":""}" onclick="const s=getAdminDictsStore();s.tab='${d.key}';s.q='';s.grp='ALL';render()">${esc(d.title)} <span style="opacity:.7;margin-left:3px">${d.count}</span></button>`).join("")}
      </div>
      <div style="border-top:1px solid var(--line);padding-top:12px">${bodyHtml}</div>
    </div>

    <details class="card" style="padding:14px 18px">
      <summary style="cursor:pointer;font-weight:700;font-size:13.5px;color:#334155">Системные списки форм (не редактируются в таблице)</summary>
      <div class="small" style="margin-top:8px;line-height:1.55">
        Эти списки задают логику форм, фильтров и правил доступа, поэтому они меняются только вместе с разработкой и не выносятся в общую таблицу справочников:<br>
        • <b>Формат работы (3)</b> — Онлайн, На месте, Онлайн и на месте.<br>
        • <b>Охват территории (5)</b> — город, регион, страна, Россия и СНГ, весь мир.<br>
        • <b>Предложения (6 типов, 35 форматов), целевая аудитория (7) и ограничения по брендам (5)</b> — определяют состав полей и подсказок в форме предложения.<br>
        • <b>Типы запросов (5) и допуск к откликам (3)</b> — кто может откликаться (любой участник, только компания, компания или подтверждённый эксперт); это правило прав доступа, его нельзя менять вручную как строку списка.
      </div>
    </details>

    <div class="card row">
      <div><b>Витрина «Запросы и тендеры» (/requests)</b><div class="small">Системный флаг запуска раздела (в продакшене находится в Единая панель управления → Настройки → API и доступ).</div></div>
      <label class="flex" style="font-size:13px;font-weight:600;cursor:pointer"><input type="checkbox" ${reqEnabled?"checked":""} onchange="S.featureFlags.requestsPublic=this.checked;saveState();render();toast(this.checked?'Витрина «Запросы» включена':'Витрина «Запросы» скрыта')"> ${reqEnabled?"Включена":"Отключена"}</label>
    </div>
  </div>`;
}
