// Auto-extracted verbatim from _archive/lk-v01-7a3d9f (approved dicts, SVG flags, handle rules)
const RSO_COUNTRY_ISO = {"Россия": "RU", "Беларусь": "BY", "Казахстан": "KZ", "Азербайджан": "AZ", "Армения": "AM", "Грузия": "GE", "Китай": "CN", "Кыргызстан": "KG", "ОАЭ": "AE", "Пакистан": "PK", "Саудовская Аравия": "SA", "Сербия": "RS", "Туркменистан": "TM", "Турция": "TR", "Узбекистан": "UZ", "Другая страна": "OTHER"};
const RSO_COUNTRY_FLAGS = {"RU": "<rect width='20' height='4.67' fill='#fff'/><rect y='4.67' width='20' height='4.67' fill='#0039a6'/><rect y='9.33' width='20' height='4.67' fill='#d52b1e'/>", "BY": "<rect width='20' height='9.3' fill='#c8313e'/><rect y='9.3' width='20' height='4.7' fill='#4aa657'/><rect width='3.2' height='14' fill='#fff'/><rect x='0.7' y='1.5' width='1.8' height='11' fill='#c8313e' opacity='.65'/>", "KZ": "<rect width='20' height='14' fill='#00afca'/><circle cx='10' cy='7' r='2.6' fill='#fec50c'/><rect x='1.2' y='1.2' width='1.3' height='11.6' fill='#fec50c' opacity='.85'/>", "AZ": "<rect width='20' height='4.67' fill='#0092bc'/><rect y='4.67' width='20' height='4.67' fill='#e4002b'/><rect y='9.33' width='20' height='4.67' fill='#00af66'/><circle cx='9.6' cy='7' r='1.7' fill='#fff'/><circle cx='10.2' cy='7' r='1.4' fill='#e4002b'/><circle cx='12.2' cy='7' r='0.6' fill='#fff'/>", "AM": "<rect width='20' height='4.67' fill='#d90012'/><rect y='4.67' width='20' height='4.67' fill='#0033a0'/><rect y='9.33' width='20' height='4.67' fill='#f2a800'/>", "GE": "<rect width='20' height='14' fill='#fff'/><rect x='8.4' width='3.2' height='14' fill='#e8112d'/><rect y='5.4' width='20' height='3.2' fill='#e8112d'/><path d='M3.4 2.7h2M4.4 1.7v2M14.6 2.7h2M15.6 1.7v2M3.4 11.3h2M4.4 10.3v2M14.6 11.3h2M15.6 10.3v2' stroke='#e8112d' stroke-width='0.9'/>", "CN": "<rect width='20' height='14' fill='#de2910'/><polygon points='4,2.2 4.7,4.2 6.8,4.2 5.1,5.4 5.7,7.4 4,6.2 2.3,7.4 2.9,5.4 1.2,4.2 3.3,4.2' fill='#ffde00'/><circle cx='8.2' cy='2.2' r='0.6' fill='#ffde00'/><circle cx='9.3' cy='3.6' r='0.6' fill='#ffde00'/><circle cx='9.3' cy='5.6' r='0.6' fill='#ffde00'/><circle cx='8.2' cy='7' r='0.6' fill='#ffde00'/>", "KG": "<rect width='20' height='14' fill='#e8112d'/><circle cx='10' cy='7' r='3.1' fill='#ffef00'/><circle cx='10' cy='7' r='1.7' fill='#e8112d'/><path d='M8.5 6.3h3M8.5 7.7h3' stroke='#ffef00' stroke-width='0.5'/>", "AE": "<rect x='5' width='15' height='4.67' fill='#00732f'/><rect x='5' y='4.67' width='15' height='4.67' fill='#fff'/><rect x='5' y='9.33' width='15' height='4.67' fill='#000'/><rect width='5' height='14' fill='#f00'/>", "PK": "<rect width='5' height='14' fill='#fff'/><rect x='5' width='15' height='14' fill='#01411c'/><circle cx='12.8' cy='7' r='2.9' fill='#fff'/><circle cx='13.6' cy='6.3' r='2.4' fill='#01411c'/><circle cx='14.6' cy='5.3' r='0.7' fill='#fff'/>", "SA": "<rect width='20' height='14' fill='#006c35'/><rect x='4' y='5.2' width='12' height='1.6' rx='0.6' fill='#fff' opacity='.9'/><rect x='5.5' y='8.6' width='9' height='1' fill='#fff'/>", "RS": "<rect width='20' height='4.67' fill='#c6363c'/><rect y='4.67' width='20' height='4.67' fill='#0c4076'/><rect y='9.33' width='20' height='4.67' fill='#fff'/><rect x='5.2' y='4.2' width='3' height='4.2' rx='1' fill='#c6363c' stroke='#edb92e' stroke-width='0.6'/>", "TM": "<rect width='20' height='14' fill='#28ae60'/><rect x='2.5' width='3.2' height='14' fill='#a62639'/><circle cx='9.5' cy='4.6' r='2' fill='#fff'/><circle cx='10.3' cy='4.6' r='1.7' fill='#28ae60'/>", "TR": "<rect width='20' height='14' fill='#e30a17'/><circle cx='8.2' cy='7' r='3.3' fill='#fff'/><circle cx='9.1' cy='7' r='2.6' fill='#e30a17'/><polygon points='12.6,7 13.6,7.3 13.2,6.2 14,5.5 13,5.5' fill='#fff'/>", "UZ": "<rect width='20' height='4.4' fill='#1eb53a'/><rect y='4.4' width='20' height='0.5' fill='#ce1126'/><rect y='4.9' width='20' height='4.2' fill='#fff'/><rect y='9.1' width='20' height='0.5' fill='#ce1126'/><rect y='9.6' width='20' height='4.4' fill='#0099b5'/>", "OTHER": "<rect width='20' height='14' fill='#e2e8f0'/><circle cx='10' cy='7' r='4.2' fill='none' stroke='#475569' stroke-width='1.1'/><ellipse cx='10' cy='7' rx='2' ry='4.2' fill='none' stroke='#475569' stroke-width='0.9'/><path d='M5.8 7h8.4' stroke='#475569' stroke-width='0.9'/>"};
const RSO_REGION_FLAGS = {"г. Москва": "<rect width='20' height='14' fill='#9d1b22'/><path d='M13.8 8.3c-1.4-.2-2.7-.2-3.9.2l-.9 1.9-1.2.4.4.7 1.3-.3.8-1.4c.7-.1 1.4 0 2 .3l.9 1.8.8-.1-.5-1.7c.7-.2 1.2-.8 1.2-1.4 0-.4-.4-.4-.9-.4z' fill='#fff'/><path d='M8.5 7.2l-1.6-1.7-.9.4.2.9 1 .6c.4.8 1 1.3 1.8 1.4z' fill='#fff'/><path d='M5.5 11.4c1.2-.9 2.6-.9 3.9-.3.9.4 1.9.6 2.9.2l.7.5c-1.1.8-2.6.9-3.9.4-1-.4-2.2-.5-3.4.1z' fill='#d4af37'/><path d='M6.2 11.9c.7-.4 1.3-.3 1.9.1l-.5.5c-.6-.2-1-.2-1.4 0z' fill='#1f3d2b'/><path d='M11.1 3.7c1.4-.3 2.7.2 3.3 1.2-.9.2-1.8.2-2.6-.1l-.4 1.1-1-.3z' fill='#1d4ed8'/><circle cx='10.6' cy='3.6' r='1.05' fill='#f8fafc'/><circle cx='10.6' cy='3.6' r='1.45' fill='none' stroke='#facc15' stroke-width='.4'/><path d='M10.1 4.8h1.3l.3 2.5h-1.8z' fill='#e2e8f0'/><path d='M13 2.4L6.3 11.3' stroke='#facc15' stroke-width='.75' stroke-linecap='round'/><polygon points='5.6,12.1 6.7,11.6 6,10.8' fill='#facc15'/>", "г. Санкт-Петербург": "<rect width='20' height='14' fill='#ce1126'/><path d='M4 4l12 6M16 4L4 10' stroke='#fff' stroke-width='1.6'/><rect x='9.2' y='2.5' width='1.6' height='9' fill='#f5c518'/>", "г. Севастополь": "<rect width='20' height='14' fill='#ce1126'/><circle cx='10' cy='7' r='3.5' fill='#f5c518' opacity='.9'/><circle cx='10' cy='7' r='2.1' fill='#fff'/>", "Московская область": "<rect width='20' height='14' fill='#cc142b'/><circle cx='5' cy='4.8' r='2.4' fill='#fff' opacity='.9'/>", "Ленинградская область": "<rect width='20' height='9.5' fill='#fff'/><rect y='9.5' width='20' height='4.5' fill='#005eb8'/><path d='M0 9.5Q5 7.5 10 9.5T20 9.5V11H0Z' fill='#ce1126'/>", "Краснодарский край": "<rect width='20' height='3.5' fill='#0057b7'/><rect y='3.5' width='20' height='7' fill='#d52b1e'/><rect y='10.5' width='20' height='3.5' fill='#009639'/>", "Республика Татарстан": "<rect width='20' height='6.3' fill='#008000'/><rect y='6.3' width='20' height='1.4' fill='#fff'/><rect y='7.7' width='20' height='6.3' fill='#cc0000'/>", "Республика Башкортостан": "<rect width='20' height='4.67' fill='#0071bc'/><rect y='4.67' width='20' height='4.67' fill='#fff'/><rect y='9.33' width='20' height='4.67' fill='#009944'/><circle cx='10' cy='7' r='1.7' fill='#f5c518'/>", "Свердловская область": "<rect width='20' height='3.5' fill='#fff'/><rect y='3.5' width='20' height='4.2' fill='#0066b3'/><rect y='7.7' width='20' height='3.5' fill='#fff'/><rect y='11.2' width='20' height='2.8' fill='#009639'/>", "Новосибирская область": "<rect width='6.5' height='14' fill='#ce1126'/><rect x='6.5' width='7' height='14' fill='#fff'/><rect x='13.5' width='6.5' height='14' fill='#009639'/><rect x='8' width='4' height='14' fill='#0057b7' opacity='.25'/>", "Самарская область": "<rect width='20' height='4.67' fill='#ce1126'/><rect y='4.67' width='20' height='4.67' fill='#fff'/><rect y='9.33' width='20' height='4.67' fill='#0057b7'/>", "Нижегородская область": "<rect width='20' height='14' fill='#fff'/><circle cx='10' cy='7' r='3.6' fill='#ce1126'/>", "Ростовская область": "<rect width='4' height='14' fill='#ce1126'/><rect x='4' width='16' height='4.67' fill='#0039a6'/><rect x='4' y='4.67' width='16' height='4.67' fill='#f5c518'/><rect x='4' y='9.33' width='16' height='4.67' fill='#ce1126'/>", "Челябинская область": "<rect width='20' height='10' fill='#ce1126'/><rect y='10' width='20' height='4' fill='#f5c518'/>", "Красноярский край": "<rect width='20' height='14' fill='#ce1126'/><circle cx='10' cy='7' r='3.2' fill='#f5c518'/>", "Пермский край": "<rect width='20' height='14' fill='#ce1126'/><rect x='8' width='4' height='14' fill='#fff'/><rect y='5' width='20' height='4' fill='#fff'/><rect x='12' y='9' width='8' height='5' fill='#0057b7'/>", "Воронежская область": "<rect width='20' height='14' fill='#ce1126'/><polygon points='12,14 20,14 20,6' fill='#f5c518'/>", "Волгоградская область": "<rect width='20' height='14' fill='#ce1126'/><rect x='3.2' width='2' height='14' fill='#0057b7'/><rect x='6.4' width='2' height='14' fill='#0057b7'/><rect x='4.9' width='1.6' height='14' fill='#fff'/>", "Тюменская область": "<rect width='20' height='4.67' fill='#fff'/><rect y='4.67' width='20' height='4.67' fill='#0057b7'/><rect y='9.33' width='20' height='4.67' fill='#009639'/><polygon points='0,0 7,7 0,14' fill='#ce1126'/>", "Ярославская область": "<rect width='20' height='14' fill='#f5c518'/><circle cx='10' cy='7' r='2.6' fill='#1e293b'/>", "Приморский край": "<rect width='20' height='14' fill='#0057b7'/><polygon points='0,0 20,0 0,14' fill='#ce1126'/><path d='M0 14L20 0' stroke='#fff' stroke-width='2.5'/>", "Кемеровская область": "<rect width='4.5' height='14' fill='#0057b7'/><rect x='4.5' width='15.5' height='14' fill='#ce1126'/>", "Республика Крым": "<rect width='20' height='3' fill='#0057b7'/><rect y='3' width='20' height='8' fill='#fff'/><rect y='11' width='20' height='3' fill='#ce1126'/>", "Калининградская область": "<rect width='20' height='6.5' fill='#ce1126'/><rect y='6.5' width='20' height='1.6' fill='#f5c518'/><rect y='8.1' width='20' height='5.9' fill='#0057b7'/>", "Ставропольский край": "<rect width='20' height='14' fill='#f5c518'/><rect x='7' width='3' height='14' fill='#fff'/><rect y='5.5' width='20' height='3' fill='#fff'/>", "ХМАО — Югра": "<rect width='20' height='7' fill='#0057b7'/><rect y='7' width='20' height='7' fill='#009639'/><rect x='17' width='3' height='14' fill='#fff'/>", "ЯНАО": "<rect width='20' height='10' fill='#0057b7'/><rect y='10' width='20' height='1.3' fill='#fff'/><rect y='11.3' width='20' height='1.4' fill='#ce1126'/><rect y='12.7' width='20' height='1.3' fill='#0057b7'/>", "Тульская область": "<rect width='20' height='14' fill='#ce1126'/><path d='M5 4l10 6M15 4L5 10' stroke='#fff' stroke-width='1.2'/>", "Омская область": "<rect width='6.5' height='14' fill='#ce1126'/><rect x='6.5' width='7' height='14' fill='#fff'/><rect x='13.5' width='6.5' height='14' fill='#ce1126'/><rect x='9.1' width='1.8' height='14' fill='#0057b7'/>", "Иркутская область": "<rect width='5' height='14' fill='#0057b7'/><rect x='5' width='10' height='14' fill='#fff'/><rect x='15' width='5' height='14' fill='#0057b7'/>", "Вологодская область": "<rect width='20' height='14' fill='#fff'/><rect x='17' width='3' height='14' fill='#ce1126'/><circle cx='4.5' cy='4' r='2' fill='#ce1126'/>", "Республика Дагестан": "<rect width='20' height='4.67' fill='#009639'/><rect y='4.67' width='20' height='4.67' fill='#0057b7'/><rect y='9.33' width='20' height='4.67' fill='#ce1126'/>", "Чеченская Республика": "<rect width='20' height='7' fill='#009639'/><rect y='7' width='20' height='1.6' fill='#fff'/><rect y='8.6' width='20' height='5.4' fill='#ce1126'/>", "Удмуртская Республика": "<rect width='6.6' height='14' fill='#111'/><rect x='6.6' width='6.8' height='14' fill='#fff'/><rect x='13.4' width='6.6' height='14' fill='#ce1126'/>", "Чувашская Республика": "<rect width='20' height='11' fill='#f5c518'/><rect y='11' width='20' height='3' fill='#9e1b32'/>", "Хабаровский край": "<rect width='20' height='7' fill='#fff'/><rect y='7' width='20' height='7' fill='#0099cc'/><polygon points='0,0 9,7 0,14' fill='#009639'/>"};
const RSO_RESERVED_HANDLES = new Set(["admin", "api", "people", "org", "orgs", "companies", "company", "settings", "profile", "me", "help", "support", "login", "logout", "auth", "register", "offers", "offer", "events", "event", "news", "media", "search", "catalog", "rso", "rusport", "id", "b2b", "system", "about", "terms", "privacy", "null", "undefined"]);
const RSO_TAKEN_HANDLES = new Set(["a_sokolov", "d_krylova", "i_petrov", "alex_sokolov", "m_ivanova", "k_malishevskiy", "rso_official", "sokolov", "sport_arena", "test_user", "elena_orlova", "igor_volkov"]);
const RSO_DEMO_TODAY = new Date("2026-12-24T12:00:00Z");

function flagCountry(name, sm) {
  const iso = RSO_COUNTRY_ISO[name] || (RSO_COUNTRY_FLAGS[name] ? name : "OTHER");
  const inner = RSO_COUNTRY_FLAGS[iso] || RSO_COUNTRY_FLAGS.OTHER;
  return `<svg class="flag-ico${sm?' flag-sm':''}" viewBox="0 0 20 14" aria-hidden="true" title="${esc(name||'')}">${inner}</svg>`;
}
function flagRegion(region, country, sm) {
  if (country && country !== "Россия") return flagCountry(country, sm);
  const inner = RSO_REGION_FLAGS[region];
  if (inner) return `<svg class="flag-ico${sm?' flag-sm':''}" viewBox="0 0 20 14" aria-hidden="true" title="${esc(region||'')}">${inner}</svg>`;
  return flagCountry("Россия", sm);
}
function geoInlineHtml(country, city, region, opts) {
  const o = opts || {};
  const cFlag = flagCountry(country || "Россия", o.sm);
  const rFlag = (country === "Россия" && region && RSO_REGION_FLAGS[region]) ? flagRegion(region, country, o.sm) : "";
  const showCtry = country && country !== "Россия";
  const regPart = (region && region !== city && (!country || country === "Россия")) ? ` · ${esc(region)}` : "";
  if (!city) return `<span class="geo-chip">${cFlag}<span>${esc(country||"Страна не указана")}</span></span>`;
  return `<span class="geo-chip">${rFlag || cFlag}${showCtry ? `${esc(country)} · ` : ""}<b>${esc(city)}</b>${regPart}</span>`;
}
function parseRuDate(str) {
  if (!str) return null;
  const m = String(str).match(/^(\d{2})\.(\d{2})\.(\d{4})$/);
  if (!m) return null;
  return new Date(`${m[3]}-${m[2]}-${m[1]}T12:00:00Z`);
}
function handleCooldownHours(changedAt) {
  const dt = parseRuDate(changedAt);
  if (!dt) return 0;
  const leftMs = 72 * 3600 * 1000 - (RSO_DEMO_TODAY - dt);
  return leftMs > 0 ? Math.ceil(leftMs / (3600 * 1000)) : 0;
}
function checkHandleSync(raw, currentHandle) {
  const val = String(raw || "").trim().toLowerCase();
  if (!val) return { ok:false, code:"EMPTY", msg:"Введите желаемую ссылку (5–32 символа).", val };
  if (val === String(currentHandle || "").toLowerCase()) return { ok:false, code:"SAME", msg:"Это ваша текущая ссылка.", val };
  if (!/^[a-z][a-z0-9_]{4,31}$/.test(val)) {
    return { ok:false, code:"FORMAT", msg:"Формат: 5–32 символа, начинается с лат. буквы; допустимы a–z, 0–9 и _.", val };
  }
  if (RSO_RESERVED_HANDLES.has(val)) {
    return { ok:false, code:"RESERVED", msg:`«${val}» зарезервировано системой (служебный адрес платформы).`, val, sugs:suggestFreeHandles(val) };
  }
  if (RSO_TAKEN_HANDLES.has(val)) {
    return { ok:false, code:"TAKEN", msg:`Ссылка «${val}» уже занята другим пользователем.`, val, sugs:suggestFreeHandles(val) };
  }
  return { ok:true, code:"FREE", msg:`Свободна! Адрес: rusport.org/people/${val}`, val };
}
function suggestFreeHandles(base) {
  const clean = String(base || "user").toLowerCase().replace(/[^a-z0-9_]/g, "").slice(0, 24) || "user";
  const cands = [`${clean}_pro`, `${clean}_2026`, `${clean}_msk`, `${clean}_sport`, `${clean}_1`];
  return cands.filter(c => /^[a-z][a-z0-9_]{4,31}$/.test(c) && !RSO_RESERVED_HANDLES.has(c) && !RSO_TAKEN_HANDLES.has(c)).slice(0, 3);
}
function renderHandleLockedField(handle, changedAt, scope) {
  const hrs = handleCooldownHours(changedAt);
  const cdNote = hrs > 0 ? ` · след. смена через ${hrs} ч.` : (changedAt ? ` · изм. ${esc(changedAt)}` : "");
  return `<div class="handle-locked">
    <span title="Поле закрыто от случайного редактирования" aria-hidden="true">🔒</span>
    <code>rusport.org/people/${esc(handle)}</code>
    <button type="button" class="btn btn-sm" onclick="openHandleModal('${scope}')">Изменить</button>
  </div>
  <div class="small">Смена 1 раз в 3 дня с проверкой уникальности (попап)${cdNote}</div>`;
}
function rsoOpenHandleModal(ctx) {
  window._hmCtx = ctx;
  window._hmTimer = null;
  window._hmLastOk = false;
  window._hmVal = "";
  const u = ctx.getUser();
  const hrs = handleCooldownHours(u.handleChangedAt);
  const adminNote = ctx.isAdmin
    ? `<label style="display:flex;align-items:center;gap:7px;font-size:12.5px;cursor:pointer"><input type="checkbox" id="hm-bypass" onchange="hmRunCheck()"> Снять ограничение 3 дня <span class="badge b-warn">только SUPERADMIN</span></label>`
    : (hrs > 0 ? `<div class="handle-status err">Ограничение активно: менять ссылку можно 1 раз в 3 дня (осталось ≈ ${hrs} ч.).</div>`
               : `<div class="small">Кулдаун не активен (${u.handleChangedAt ? `последняя смена ${esc(u.handleChangedAt)}` : "смен не было"}).</div>`);
  const body = `<div class="stack-sm">
    <div class="small">Текущий адрес: <code>rusport.org/people/${esc(u.handle)}</code>. Старая ссылка освобождается не сразу (рекомендуем 301-редирект).</div>
    ${adminNote}
    <div class="field">
      <label for="hm-input">Новая публичная ссылка (латиница, цифры, _)</label>
      <div style="display:flex;align-items:center;border:1px solid #cbd5e1;border-radius:10px;overflow:hidden;background:#fff">
        <span style="padding:8px 10px;background:#f1f5f9;border-right:1px solid #cbd5e1;font-size:12.5px;color:#475569;white-space:nowrap">rusport.org/people/</span>
        <input id="hm-input" type="text" maxlength="32" value="${esc(u.handle)}" placeholder="например, a_sokolov_pro" style="border:0;outline:0;padding:8px 10px;width:100%;font-size:13.5px;font-family:ui-monospace,Consolas,monospace" oninput="hmOnInput(this.value)">
      </div>
      <div class="small">Пример занятых в демо: <code>d_krylova</code>, <code>i_petrov</code>, <code>sokolov</code> · зарезерв.: <code>admin</code>, <code>api</code>, <code>people</code></div>
    </div>
    <div id="hm-status" class="handle-status wait">Введите новый вариант — проверим формат, резерв и уникальность (<code>GET /api/handle/check</code>).</div>
    <div id="hm-sugs" style="display:flex;flex-wrap:wrap;gap:6px"></div>
    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;padding-top:4px">
      ${!ctx.isAdmin ? `<button type="button" class="btn btn-sm" onclick="hmToggleDemoCooldown()">${hrs>0?"Сбросить демо-кулдаун":"Сымитировать кулдаун"}</button>` : `<span></span>`}
      <div style="display:flex;gap:8px">
        <button type="button" class="btn btn-primary" id="hm-save" disabled onclick="hmSave()">Сохранить ссылку</button>
        <button type="button" class="btn" onclick="${ctx.closeName}()">Отмена</button>
      </div>
    </div>
  </div>`;
  ctx.openFn("Изменение публичной ссылки", body);
  setTimeout(()=>{ const el=$("hm-input"); if(el){ el.focus(); el.select(); } }, 30);
}
function hmOnInput(v) {
  const norm = v.toLowerCase().replace(/[^a-z0-9_]/g, "");
  const st = $("hm-status"), sugs = $("hm-sugs"), btn = $("hm-save");
  window._hmLastOk = false;
  if (btn) btn.disabled = true;
  if (sugs) sugs.innerHTML = "";
  if (st) { st.className = "handle-status wait"; st.textContent = "Проверяем уникальность…"; }
  clearTimeout(window._hmTimer);
  window._hmTimer = setTimeout(()=>hmRunCheck(v), 220);
}
function hmRunCheck(rawOverride) {
  const ctx = window._hmCtx; if (!ctx) return;
  const u = ctx.getUser();
  const inp = $("hm-input"); if (!inp) return;
  const raw = rawOverride !== undefined ? rawOverride : inp.value;
  const hrs = handleCooldownHours(u.handleChangedAt);
  const bypass = ctx.isAdmin && $("hm-bypass") && $("hm-bypass").checked;
  const res = checkHandleSync(raw, u.handle);
  const st = $("hm-status"), sugs = $("hm-sugs"), btn = $("hm-save");
  window._hmVal = res.val;
  if (!res.ok) {
    window._hmLastOk = false;
    if (st) { st.className = res.code==="SAME" ? "handle-status wait" : "handle-status err"; st.textContent = res.msg; }
    if (sugs) sugs.innerHTML = (res.sugs||[]).map(s=>`<button type="button" class="handle-sug" onclick="hmPickSug('${s}')">${s}</button>`).join("");
    if (btn) btn.disabled = true;
    return;
  }
  if (hrs > 0 && !bypass) {
    window._hmLastOk = false;
    if (st) { st.className = "handle-status err"; st.textContent = `«${res.val}» свободна, но кулдаун ещё ${hrs} ч. (смена 1 раз в 3 дня).`; }
    if (sugs) sugs.innerHTML = "";
    if (btn) btn.disabled = true;
    return;
  }
  window._hmLastOk = true;
  if (st) { st.className = "handle-status ok"; st.textContent = "✓ " + res.msg; }
  if (sugs) sugs.innerHTML = "";
  if (btn) btn.disabled = false;
}
function hmPickSug(s) {
  const inp = $("hm-input"); if (!inp) return;
  inp.value = s; hmRunCheck(s);
}
function hmToggleDemoCooldown() {
  const ctx = window._hmCtx; if (!ctx) return;
  const u = ctx.getUser();
  u.handleChangedAt = handleCooldownHours(u.handleChangedAt) > 0 ? "15.12.2026" : "24.12.2026";
  rsoOpenHandleModal(ctx);
}
function hmSave() {
  const ctx = window._hmCtx; if (!ctx || !window._hmLastOk) return;
  const u = ctx.getUser();
  const oldH = u.handle, newH = window._hmVal;
  RSO_TAKEN_HANDLES.delete(oldH);
  RSO_TAKEN_HANDLES.add(newH);
  u.handle = newH;
  u.handleChangedAt = "24.12.2026";
  if (ctx.onSaved) ctx.onSaved(oldH, newH);
  ctx.closeCall();
  render();
  toast(`Ссылка обновлена: rusport.org/people/${newH}`);
}

function openHandleModal() {
  rsoOpenHandleModal({
    isAdmin: false,
    getUser: () => S.user,
    openFn: (title, body) => openM(title, body),
    closeName: "closeModal",
    closeCall: () => closeModal(),
    onSaved: () => {}
  });
}


const DICTS = {
  nichesTree: [
    { name:"Проектирование и архитектура объектов", sub:[] },
    { name:"Строительство и девелопмент объектов", sub:[] },
    { name:"Управление и эксплуатация объектов", sub:[] },
    { name:"Экипировка, одежда и атрибутика", sub:[] },
    { name:"Инвентарь, оборудование и награды", sub:[] },
    { name:"Спортивные технологии и IT", sub:[] },
    { name:"Маркетинг, реклама и спонсорство", sub:[] },
    { name:"Медиа, контент и трансляции", sub:[] },
    { name:"Мероприятия и соревнования", sub:[] },
    { name:"Логистика и транспорт", sub:[] },
    { name:"Гостиницы, туризм и сборы", sub:[] },
    { name:"Кейтеринг и питание на событиях", sub:[] },
    { name:"Медицина и реабилитация", sub:[] },
    { name:"Спортивное питание и фармацевтика", sub:[] },
    { name:"Спортивная психология", sub:[] },
    { name:"Инвестиции и ГЧП", sub:[] },
    { name:"Банки и финансы", sub:[] },
    { name:"Страхование", sub:[] },
    { name:"Букмекерство и беттинг", sub:[] },
    { name:"Консалтинг и аудит", sub:[] },
    { name:"Юридические услуги", sub:[] },
    { name:"HR и подбор персонала", sub:[] },
    { name:"Охрана и безопасность", sub:[] },
    { name:"Образование и обучение", sub:[] },
    { name:"Корпоративный спорт", sub:[] },
    { name:"Другое", sub:[] }
  ],
  specGroups: [{"group": "Управление и бизнес", "items": ["Руководитель / директор / владелец", "Спортивный директор / функционер", "Управление проектами (PM)", "Управляющий объектом / фитнес-клубом", "Администрирование и АХО"]}, {"group": "Коммерция, партнёрства и закупки", "items": ["Продажи и работа с клиентами", "Развитие бизнеса и партнёрств", "Спонсорство и фандрайзинг", "Закупки и тендеры"]}, {"group": "Маркетинг, медиа и события", "items": ["Маркетинг и бренд", "PR и работа со СМИ", "SMM и контент", "Журналистика и редактура", "Креатив и дизайн", "Фото, видео и продакшн", "Организация мероприятий (Event)"]}, {"group": "Спорт, медицина и образование", "items": ["Тренер / инструктор", "Преподаватель / методист", "Судейство и проведение соревнований", "Агент и скаутинг", "Спортивная аналитика", "Спортивная медицина и реабилитация", "Нутрициология и питание", "Спортивная психология"]}, {"group": "Стройка и технологии", "items": ["Архитектура и проектирование", "Строительство и инженерия", "Эксплуатация и тех. обеспечение", "IT, разработка и продукт", "Данные, BI и автоматизация"]}, {"group": "Право, финансы, HR и обеспечение", "items": ["Юриспруденция и право", "Финансы и бухгалтерия", "Инвестиции и ГЧП", "HR и подбор персонала", "Безопасность и охрана", "Консалтинг и стратегия", "Логистика и travel-менеджмент"]}],
  sportGroups: [
    { group:"Спец-опция", items:["Все виды спорта"] },
    { group:"Летние олимпийские", items:["Бадминтон","Баскетбол","Бейсбол","Бокс","Борьба","Брейкинг","Велосипедный спорт","Водное поло","Волейбол","Гандбол","Гольф","Гребля на байдарках и каноэ","Гребной слалом","Гребной спорт","Дзюдо","Карате","Конный спорт","Лёгкая атлетика","Настольный теннис","Парусный спорт","Плавание","Прыжки в воду","Прыжки на батуте","Регби","Сёрфинг","Синхронное плавание","Скалолазание","Сквош","Скейтбординг","Современное пятиборье","Софтбол","Спортивная гимнастика","Стрельба","Стрельба из лука","Теннис","Триатлон","Тхэквондо","Тяжёлая атлетика","Фехтование","Футбол","Хоккей на траве","Художественная гимнастика"] },
    { group:"Зимние олимпийские", items:["Альпинизм","Биатлон","Бобслей","Горнолыжный спорт","Кёрлинг","Конькобежный спорт","Лыжное двоеборье","Лыжные гонки","Прыжки на лыжах с трамплина","Санный спорт","Скелетон","Сноуборд","Фигурное катание","Фристайл","Хоккей","Шорт-трек"] },
    { group:"Неолимпийские", items:["Автоспорт","Боулинг","Единоборства (MMA / рукопашный бой)","Падел","Самбо","Танцевальный спорт","Фитнес","Футзал (мини-футбол)","Шахматы"] },
    { group:"Киберспорт", items:["Киберспорт (общее)","CS2 / шутеры","Dota 2 / MOBA и спортивные симуляторы (FC)"] },
    { group:"Адаптивный спорт", items:["Паралимпийские дисциплины","Сурдлимпийские дисциплины"] }
  ],
  categoryGroups: [{"group": "Инфраструктура и материальная база", "items": ["Проектирование и архитектура объектов", "Строительство и девелопмент объектов", "Управление и эксплуатация объектов", "Экипировка, одежда и атрибутика", "Инвентарь, оборудование и награды"]}, {"group": "Технологии, маркетинг и события", "items": ["Спортивные технологии и IT", "Маркетинг, реклама и спонсорство", "Медиа, контент и трансляции", "Мероприятия и соревнования"]}, {"group": "Сервисы, туризм и здоровье", "items": ["Логистика и транспорт", "Гостиницы, туризм и сборы", "Кейтеринг и питание на событиях", "Медицина и реабилитация", "Спортивное питание и фармацевтика", "Спортивная психология"]}, {"group": "Финансы, инвестиции и беттинг", "items": ["Инвестиции и ГЧП", "Банки и финансы", "Страхование", "Букмекерство и беттинг"]}, {"group": "Бизнес-услуги, образование и прочее", "items": ["Консалтинг и аудит", "Юридические услуги", "HR и подбор персонала", "Охрана и безопасность", "Образование и обучение", "Корпоративный спорт", "Другое"]}],
  orgTypeGroups: [{"group": "Спортивные организации", "items": ["Всероссийская федерация", "Региональная федерация", "Лига", "Клуб / команда", "Школа / академия / секция"]}, {"group": "Площадки и фитнес", "items": ["Стадион / арена / объект", "Фитнес-клуб / сеть"]}, {"group": "Государство и НКО", "items": ["Орган власти", "Госучреждение", "Ассоциация / союз", "Фонд"]}, {"group": "Бизнес, сервис и медиа", "items": ["Производитель", "Поставщик / дистрибьютор", "Агентство / организатор", "IT-компания / платформа", "Медиа / СМИ", "Образовательная организация"]}, {"group": "Спонсоры и капитал", "items": ["Корпорация / бренд", "Банк / инвестор", "Букмекер"]}],
  orgTypes: ["Всероссийская федерация", "Региональная федерация", "Лига", "Клуб / команда", "Школа / академия / секция", "Стадион / арена / объект", "Фитнес-клуб / сеть", "Орган власти", "Госучреждение", "Ассоциация / союз", "Фонд", "Производитель", "Поставщик / дистрибьютор", "Агентство / организатор", "IT-компания / платформа", "Медиа / СМИ", "Образовательная организация", "Корпорация / бренд", "Банк / инвестор", "Букмекер"],
  sportOrgTypes: new Set(["Всероссийская федерация","Региональная федерация","Клуб / команда","Лига","Школа / академия / секция"]),
  ages: ["Стартап (0–3 года)","Молодая компания (3–5 лет)","Давно в бизнесе (5+ лет)"],
  sizes: ["1–10 сотрудников","11–50 сотрудников","51–200 сотрудников","201–1000 сотрудников","более 1000 сотрудников"],
  partnerTypes: ["Агентство","Поставщик","Официальный дилер","Экипировщик","Технологичная компания","Спонсор","Подрядчик","Инфопартнёр"],
  countries: [
    "Россия","Беларусь","Казахстан","Азербайджан","Армения","Грузия",
    "Китай","Кыргызстан","ОАЭ","Пакистан","Саудовская Аравия","Сербия",
    "Туркменистан","Турция","Узбекистан","Другая страна"
  ],
  cities: [{"city": "Минск", "region": "Столица РБ", "country": "Беларусь"}, {"city": "Астана", "region": "Столица РК", "country": "Казахстан"}, {"city": "Баку", "region": "Столица АР", "country": "Азербайджан"}, {"city": "Ереван", "region": "Столица РА", "country": "Армения"}, {"city": "Тбилиси", "region": "Столица Грузии", "country": "Грузия"}, {"city": "Пекин", "region": "Столица КНР", "country": "Китай"}, {"city": "Бишкек", "region": "Столица КР", "country": "Кыргызстан"}, {"city": "Абу-Даби", "region": "Столица ОАЭ", "country": "ОАЭ"}, {"city": "Исламабад", "region": "Столица Пакистана", "country": "Пакистан"}, {"city": "Эр-Рияд", "region": "Столица КСА", "country": "Саудовская Аравия"}, {"city": "Белград", "region": "Столица Сербии", "country": "Сербия"}, {"city": "Ашхабад", "region": "Столица Туркменистана", "country": "Туркменистан"}, {"city": "Анкара", "region": "Столица Турции", "country": "Турция"}, {"city": "Ташкент", "region": "Столица РУз", "country": "Узбекистан"}, {"city": "Москва", "region": "г. Москва", "country": "Россия"}, {"city": "Санкт-Петербург", "region": "г. Санкт-Петербург", "country": "Россия"}, {"city": "Севастополь", "region": "г. Севастополь", "country": "Россия"}, {"city": "Майкоп", "region": "Республика Адыгея", "country": "Россия"}, {"city": "Горно-Алтайск", "region": "Республика Алтай", "country": "Россия"}, {"city": "Уфа", "region": "Республика Башкортостан", "country": "Россия"}, {"city": "Улан-Удэ", "region": "Республика Бурятия", "country": "Россия"}, {"city": "Махачкала", "region": "Республика Дагестан", "country": "Россия"}, {"city": "Донецк", "region": "ДНР", "country": "Россия"}, {"city": "Магас", "region": "Республика Ингушетия", "country": "Россия"}, {"city": "Нальчик", "region": "Кабардино-Балкарская Республика", "country": "Россия"}, {"city": "Элиста", "region": "Республика Калмыкия", "country": "Россия"}, {"city": "Черкесск", "region": "Карачаево-Черкесская Республика", "country": "Россия"}, {"city": "Петрозаводск", "region": "Республика Карелия", "country": "Россия"}, {"city": "Сыктывкар", "region": "Республика Коми", "country": "Россия"}, {"city": "Симферополь", "region": "Республика Крым", "country": "Россия"}, {"city": "Луганск", "region": "ЛНР", "country": "Россия"}, {"city": "Йошкар-Ола", "region": "Республика Марий Эл", "country": "Россия"}, {"city": "Саранск", "region": "Республика Мордовия", "country": "Россия"}, {"city": "Якутск", "region": "Республика Саха (Якутия)", "country": "Россия"}, {"city": "Владикавказ", "region": "Республика Северная Осетия", "country": "Россия"}, {"city": "Казань", "region": "Республика Татарстан", "country": "Россия"}, {"city": "Кызыл", "region": "Республика Тыва", "country": "Россия"}, {"city": "Ижевск", "region": "Удмуртская Республика", "country": "Россия"}, {"city": "Абакан", "region": "Республика Хакасия", "country": "Россия"}, {"city": "Грозный", "region": "Чеченская Республика", "country": "Россия"}, {"city": "Чебоксары", "region": "Чувашская Республика", "country": "Россия"}, {"city": "Барнаул", "region": "Алтайский край", "country": "Россия"}, {"city": "Чита", "region": "Забайкальский край", "country": "Россия"}, {"city": "Петропавловск-Камчатский", "region": "Камчатский край", "country": "Россия"}, {"city": "Краснодар", "region": "Краснодарский край", "country": "Россия"}, {"city": "Красноярск", "region": "Красноярский край", "country": "Россия"}, {"city": "Пермь", "region": "Пермский край", "country": "Россия"}, {"city": "Владивосток", "region": "Приморский край", "country": "Россия"}, {"city": "Ставрополь", "region": "Ставропольский край", "country": "Россия"}, {"city": "Хабаровск", "region": "Хабаровский край", "country": "Россия"}, {"city": "Благовещенск", "region": "Амурская область", "country": "Россия"}, {"city": "Архангельск", "region": "Архангельская область", "country": "Россия"}, {"city": "Астрахань", "region": "Астраханская область", "country": "Россия"}, {"city": "Белгород", "region": "Белгородская область", "country": "Россия"}, {"city": "Брянск", "region": "Брянская область", "country": "Россия"}, {"city": "Владимир", "region": "Владимирская область", "country": "Россия"}, {"city": "Волгоград", "region": "Волгоградская область", "country": "Россия"}, {"city": "Вологда", "region": "Вологодская область", "country": "Россия"}, {"city": "Воронеж", "region": "Воронежская область", "country": "Россия"}, {"city": "Мелитополь", "region": "Запорожская область", "country": "Россия"}, {"city": "Иваново", "region": "Ивановская область", "country": "Россия"}, {"city": "Иркутск", "region": "Иркутская область", "country": "Россия"}, {"city": "Калининград", "region": "Калининградская область", "country": "Россия"}, {"city": "Калуга", "region": "Калужская область", "country": "Россия"}, {"city": "Кемерово", "region": "Кемеровская область", "country": "Россия"}, {"city": "Киров", "region": "Кировская область", "country": "Россия"}, {"city": "Кострома", "region": "Костромская область", "country": "Россия"}, {"city": "Курган", "region": "Курганская область", "country": "Россия"}, {"city": "Курск", "region": "Курская область", "country": "Россия"}, {"city": "Гатчина", "region": "Ленинградская область", "country": "Россия"}, {"city": "Липецк", "region": "Липецкая область", "country": "Россия"}, {"city": "Магадан", "region": "Магаданская область", "country": "Россия"}, {"city": "Красногорск", "region": "Московская область", "country": "Россия"}, {"city": "Мурманск", "region": "Мурманская область", "country": "Россия"}, {"city": "Нижний Новгород", "region": "Нижегородская область", "country": "Россия"}, {"city": "Великий Новгород", "region": "Новгородская область", "country": "Россия"}, {"city": "Новосибирск", "region": "Новосибирская область", "country": "Россия"}, {"city": "Омск", "region": "Омская область", "country": "Россия"}, {"city": "Оренбург", "region": "Оренбургская область", "country": "Россия"}, {"city": "Орёл", "region": "Орловская область", "country": "Россия"}, {"city": "Пенза", "region": "Пензенская область", "country": "Россия"}, {"city": "Псков", "region": "Псковская область", "country": "Россия"}, {"city": "Ростов-на-Дону", "region": "Ростовская область", "country": "Россия"}, {"city": "Рязань", "region": "Рязанская область", "country": "Россия"}, {"city": "Самара", "region": "Самарская область", "country": "Россия"}, {"city": "Саратов", "region": "Саратовская область", "country": "Россия"}, {"city": "Южно-Сахалинск", "region": "Сахалинская область", "country": "Россия"}, {"city": "Екатеринбург", "region": "Свердловская область", "country": "Россия"}, {"city": "Смоленск", "region": "Смоленская область", "country": "Россия"}, {"city": "Тамбов", "region": "Тамбовская область", "country": "Россия"}, {"city": "Тверь", "region": "Тверская область", "country": "Россия"}, {"city": "Томск", "region": "Томская область", "country": "Россия"}, {"city": "Тула", "region": "Тульская область", "country": "Россия"}, {"city": "Тюмень", "region": "Тюменская область", "country": "Россия"}, {"city": "Ульяновск", "region": "Ульяновская область", "country": "Россия"}, {"city": "Геническ", "region": "Херсонская область", "country": "Россия"}, {"city": "Челябинск", "region": "Челябинская область", "country": "Россия"}, {"city": "Ярославль", "region": "Ярославская область", "country": "Россия"}, {"city": "Биробиджан", "region": "Еврейская АО", "country": "Россия"}, {"city": "Нарьян-Мар", "region": "Ненецкий АО", "country": "Россия"}, {"city": "Ханты-Мансийск", "region": "ХМАО — Югра", "country": "Россия"}, {"city": "Анадырь", "region": "Чукотский АО", "country": "Россия"}, {"city": "Салехард", "region": "ЯНАО", "country": "Россия"}, {"city": "Сочи", "region": "Краснодарский край", "country": "Россия"}, {"city": "Анапа", "region": "Краснодарский край", "country": "Россия"}, {"city": "Новороссийск", "region": "Краснодарский край", "country": "Россия"}, {"city": "Тольятти", "region": "Самарская область", "country": "Россия"}, {"city": "Химки", "region": "Московская область", "country": "Россия"}, {"city": "Одинцово", "region": "Московская область", "country": "Россия"}, {"city": "Подольск", "region": "Московская область", "country": "Россия"}, {"city": "Мытищи", "region": "Московская область", "country": "Россия"}, {"city": "Балашиха", "region": "Московская область", "country": "Россия"}, {"city": "Набережные Челны", "region": "Республика Татарстан", "country": "Россия"}, {"city": "Нижнекамск", "region": "Республика Татарстан", "country": "Россия"}, {"city": "Магнитогорск", "region": "Челябинская область", "country": "Россия"}, {"city": "Новокузнецк", "region": "Кемеровская область", "country": "Россия"}, {"city": "Череповец", "region": "Вологодская область", "country": "Россия"}],
  visContact: [["NONE","Никому"],["PUBLIC","Всем"]],
  visInteract: [["AUTH","Зарегистрированным"],["NONE","Никому"]],
  emailFreq: [["INSTANT","Сразу"],["DAILY","Раз в день"],["OFF","Выкл"]],
  visLabels: {PUBLIC:"Всем",AUTH:"Зарегистрированным",HIDDEN:"Скрыт (404)",NONE:"Никому"},
  orgRoles: {OWNER:"Владелец",ADMIN:"Администратор",MANAGER:"Сотрудник"},
  modLabels: {DRAFT:"Черновик",PENDING_REVIEW:"На модерации",APPROVED:"Одобрена",REJECTED:"Отклонена"}
};

// Offer & userTag dicts from _archive/person-v01-950395
const OFFER_DICTS = {
  userTags: ["VIP","Спикер","Эксперт / ментор","Инвестор / ЛПР","Лидер региона","Ждём оплату РСО","СМИ / блогер","Участник форума","Требуется связь"],
  offerFormats: {
    service_product:["Услуга","Товар / оборудование","ПО / SaaS","Аренда (площадка / техника)","Обучение / курс","Комплексное решение"],
    sponsor_inventory:["Титульное / генеральное партнёрство","Интеграция на мероприятии","Форма и экипировка","LED / баннеры / поверхности","Нейминг","Цифровой / соцсети / медиа","Амбассадор / участие звезды","Спецпроект / активация"],
    project_initiative:["Грант / финансирование","КСО / спонсорство","Товарная / бартерная помощь","Инфоподдержка","Волонтёрство / участие людей"],
    expert_offer:["Выступление / спикер","Консалтинг / аудит","Мастер-класс / тренинг","Менторство / наставничество","Комментарий для СМИ","Проектная работа"],
    investment_deal:["Долевое участие (Equity)","Займ / финансирование","ГЧП / концессия","Совместное предприятие (JV)","Продажа бизнеса / актива"],
    franchise:["Мастер-франшиза","Региональная / моно-точка","Сублицензия / партнёрский филиал","Спортшкола / секция под брендом"]
  },
  offerKindMeta: {
    expert_offer:{lbl:"Экспертиза и услуги", cls:"kind-expert", badge:"b-info", cta:"Запросить"},
    sponsor_inventory:{lbl:"Рекламный инвентарь", cls:"kind-sponsor", badge:"b-err", cta:"Обсудить интеграцию"},
    project_initiative:{lbl:"Проект / инициатива", cls:"kind-project", badge:"b-ok", cta:"Поддержать проект"},
    service_product:{lbl:"Услуга / товар / аренда", cls:"kind-expert", badge:"b-navy", cta:"Запросить КП"},
    investment_deal:{lbl:"Инвестиции / ГЧП", cls:"kind-project", badge:"b-warn", cta:"Обсудить сделку"},
    franchise:{lbl:"Франшиза", cls:"kind-sponsor", badge:"b-info", cta:"Получить условия"}
  },
  targetAudiences:["Клубы и лиги","Федерации и ассоциации","Госорганы и учреждения","Объекты и фитнес","Бизнес / бренды / спонсоры","Детско-юношеский спорт и школы","Частные лица / болельщики (B2C)"],
  brandRestrictions:["Без ограничений","Алкоголь","Табак / вейпы","Беттинг / букмекеры","Крипта / 18+"],
  visContact:{NONE:"Никому", PUBLIC:"Всем"},
  visComm:{AUTH:"Зарегистрированным", NONE:"Никому"}
};

