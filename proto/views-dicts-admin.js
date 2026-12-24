// Unified Dictionaries Manager (#/admin/settings) — 18 separate dictionaries in 3 groups with passports
function getAdminDictsStore() {
  if (!S.adminDicts) {
    S.adminDicts = { tab: "OrgType", q: "", grp: "ALL", disabled: {}, custom: {} };
  }
  if (!S.adminDicts.grp) S.adminDicts.grp = "ALL";
  return S.adminDicts;
}

const DICT_GROUPS = [
  { id: "profiles", label: "Профили и рынок (8)" },
  { id: "market", label: "Предложения и запросы (8)" },
  { id: "tags", label: "Служебные теги админки (2)" }
];

const DICT_ORDER = [
  "OrgType", "Category", "Specialization", "Sport", "SportDirection", "geo", "CompanySize", "CompanyAge",
  "OfferKind", "OfferFormat", "TargetAudience", "BrandRestriction", "RequestType", "RespondentType", "WorkFormat", "GeoScope",
  "UserTag", "OrgTag"
];

const DICT_MODE_META = {
  managed: { label: "Управляемый", cls: "b-ok", note: "Значения можно безопасно добавлять и отключать (используемые не удаляются)." },
  internal: { label: "Служебный · только админка", cls: "b-info", note: "Внутренняя пометка команды РСО — никогда не публикуется и не меняет роли." },
  system: { label: "Системный · только просмотр", cls: "b-warn", note: "Задаёт логику форм, фильтров и прав доступа — меняется только вместе с разработкой." }
};

function getDictDefinitions() {
  const R = window.RSO_D04;
  const P = window.RSO_DICT_PASSPORTS || {};
  if (!R) return [];
  const mkRows = (dict) => R.grouped(dict, true).flatMap(g => g.items.map(x => {
    let grp = g.group || "Общее";
    if (dict === "OfferFormat" && grp !== "Общее") {
      const kName = R.nameOf("OfferKind", grp);
      if (kName) grp = kName;
    }
    return { name: x.name, code: x.code || "", group: grp, desc: x.desc || "" };
  }));
  const total = (d) => R.byDict(d, true).length;

  return DICT_ORDER.map(key => {
    const p = P[key] || { group: "profiles", title: key, mode: "managed", purpose: "", usage: "", diff: "", shape: "" };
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

function renderDictPassport(cur) {
  const mm = DICT_MODE_META[cur.mode] || DICT_MODE_META.managed;
  const cells = [
    ["Зачем нужен", cur.purpose],
    ["Где используется (сейчас и в будущем)", cur.usage],
    ["Чем отличается от похожих справочников", cur.diff],
    ["Почему нужен именно в таком виде", cur.shape]
  ];
  return `<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:14px 16px;display:flex;flex-direction:column;gap:10px">
    <div class="row" style="gap:8px;align-items:center;flex-wrap:wrap">
      <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
        <b style="font-size:16px;color:#0f172a">${esc(cur.title)}</b>
        <span class="badge ${mm.cls}">${esc(mm.label)}</span>
        <span class="small" style="color:#64748b">Код: <code>${cur.isGeo ? "Country + City" : esc(cur.key)}</code> · значений: <b>${cur.count}</b></span>
      </div>
    </div>
    <div class="small" style="color:#475569;margin-top:-4px">${esc(mm.note)}</div>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr));gap:10px">
      ${cells.map(([t, txt]) => `<div style="background:#fff;border:1px solid #e2e8f0;border-radius:10px;padding:10px 12px">
        <div style="font-size:12px;font-weight:700;color:#0d2158;margin-bottom:4px">${esc(t)}</div>
        <div style="font-size:12.5px;line-height:1.5;color:#334155">${esc(txt || "—")}</div>
      </div>`).join("")}
    </div>
  </div>`;
}

function renderAdminSettings() {
  document.title = "Настройки · Справочники · РСО";
  const st = getAdminDictsStore();
  const defs = getDictDefinitions();
  const cur = defs.find(d => d.key === st.tab) || defs[0];
  const isReadonly = cur.mode === "system";
  const q = (st.q || "").trim().toLowerCase();
  const disabledSet = new Set(st.disabled[cur.key] || []);
  const customArr = st.custom[cur.key] || [];
  const reqEnabled = !(S.featureFlags && S.featureFlags.requestsPublic === false);

  let bodyHtml = "";
  if (cur.isGeo) {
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
      if (q && !`${r.name} ${r.desc || ""} ${r.code} ${r.group}`.toLowerCase().includes(q)) return false;
      return true;
    });
    const useSectionHeaders = groups.length > 1;
    const colCount = (useSectionHeaders ? 4 : 5) + (isReadonly ? 0 : 1);
    const buildRowHtml = (r, num) => {
      const keyVal = r.name + (r.code && r.code !== "custom" ? " [" + r.code + "]" : "");
      const off = !isReadonly && disabledSet.has(keyVal);
      return `<tr style="${off?"opacity:.55":""}">
        <td class="small" style="color:#64748b">${num}</td>
        <td><b>${esc(r.name)}</b>${r.isCustom ? ` <span class="badge b-info" style="margin-left:6px">Добавлено</span>` : ""}${r.desc ? `<div class="small" style="color:#64748b;margin-top:2px;line-height:1.35">${esc(r.desc)}</div>` : ""}</td>
        ${useSectionHeaders ? "" : `<td><span class="tag-soft">${esc(r.group)}</span></td>`}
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
      <div class="table-wrap" style="max-height:60vh;overflow:auto"><table class="tbl"><thead><tr><th style="width:44px">№</th><th>Название и пояснение</th>${useSectionHeaders ? "" : `<th>Группа</th>`}<th style="width:185px">Код</th><th style="width:110px">Статус</th>${isReadonly ? "" : `<th style="width:120px;text-align:right">Действие</th>`}</tr></thead><tbody>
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
        <div class="small">18 отдельных справочников платформы (277 значений в базовом реестре), сгруппированных по назначению. У каждого справочника — паспорт с назначением, отличиями и формой.</div>
      </div>
      <a class="btn btn-sm" style="flex-shrink:0;white-space:nowrap;margin-top:14px" href="admin/index.html">← Единая панель управления</a>
    </div>

    <div class="card stack-sm">
      <div style="display:flex;flex-direction:column;gap:8px">
        ${DICT_GROUPS.map(g => `<div style="display:flex;align-items:flex-start;gap:10px;flex-wrap:wrap">
          <div style="min-width:195px;font-size:11.5px;font-weight:700;color:#64748b;text-transform:uppercase;letter-spacing:.03em;padding-top:6px">${esc(g.label)}</div>
          <div class="chips" style="gap:6px;flex:1">
            ${defs.filter(d => d.group === g.id).map(d => `<button type="button" class="chip chip-btn ${d.key===cur.key?"active":""}" onclick="const s=getAdminDictsStore();s.tab='${d.key}';s.q='';s.grp='ALL';render()">${d.mode==="system"?"🔒 ":""}${esc(d.title)} <span style="opacity:.7;margin-left:3px">${d.count}</span></button>`).join("")}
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
