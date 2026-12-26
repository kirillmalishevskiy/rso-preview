// RSO Events — Full Event Management & Editing Panel (used from both Organizer Cabinet & Admin)
window._evMgmtSub = "general"; // general | tickets | promos | packages | program | admin

function evMgmtSetSub(sub) { window._evMgmtSub = sub; evRender(); }

function evSaveMgmtGeneral(evId) {
  const e = evById(evId); if (!e) return;
  const title = (ev$("mg-title")?.value || "").trim();
  if (title.length < 4) return evToast("Укажите корректное название");
  e.title = title;
  e.slug = (ev$("mg-slug")?.value || e.slug).trim();
  e.family = ev$("mg-fam").value;
  e.typeCode = ev$("mg-type").value;
  e.audienceMode = ev$("mg-aud").value;
  e.recurrence = ev$("mg-rec").value;
  e.seriesId = ev$("mg-series").value || null;
  e.datePrecision = ev$("mg-prec").value;
  e.monthKey = ev$("mg-month").value;
  e.dateFrom = ev$("mg-date").value || e.dateFrom;
  e.dateTo = ev$("mg-date-to").value || e.dateFrom;
  const mName = (EV_MONTHS_2027.find(m => m.key === e.monthKey) || { name: e.monthKey }).name;
  e.dateLabel = e.datePrecision === "MONTH_TBA" ? `${mName} (точная дата уточняется)` : ((ev$("mg-date-lbl")?.value || "").trim() || `${e.dateFrom} · 10:00 МСК`);
  e.workFormat = ev$("mg-fmt").value;
  e.city = (ev$("mg-city")?.value || e.city).trim();
  e.address = (ev$("mg-addr")?.value || "").trim();
  e.ageRating = ev$("mg-age").value;
  e.rsoBenefitBadge = (ev$("mg-rso")?.value || "").trim();
  e.summary = (ev$("mg-sum")?.value || "").trim();
  e.refundPolicy = (ev$("mg-refund")?.value || "").trim();
  const orgSel = ev$("mg-org").value;
  if (orgSel === "PERSON") { e.organizerType = "PERSON"; e.organizerHandle = "a_sokolov"; e.organizerOrgId = null; }
  else { e.organizerType = "ORG"; e.organizerOrgId = Number(orgSel); }
  const selFW = [...document.querySelectorAll('input[name="mg-fw"]:checked')].map(x => x.value);
  if (selFW.length) e.forWhom = selFW;
  EV.auditLog.unshift({ ts: "25.12.2026 23:25", actor: "Управление мероприятием", action: `Сохранены изменения карточки: ${e.title}` });
  evSave(); evToast("Изменения мероприятия сохранены!"); evRender();
}

function evMgmtAddTier(evId) {
  const e = evById(evId); if (!e) return;
  const name = (ev$("mgt-name")?.value || "").trim();
  if (!name) return evToast("Укажите название тарифа");
  const price = Math.max(0, Number(ev$("mgt-price")?.value || 0));
  const rsoP = ev$("mgt-rso")?.value !== "" ? Math.max(0, Number(ev$("mgt-rso").value)) : price;
  e.tiers.push({
    id: "t-" + Date.now(), name, price, rsoPrice: rsoP,
    quota: Math.max(1, Number(ev$("mgt-quota")?.value || 50)), sold: 0,
    desc: (ev$("mgt-desc")?.value || "").trim(),
    requiresApproval: !!ev$("mgt-appr")?.checked,
    hiddenPromo: (ev$("mgt-hidden")?.value || "").trim().toUpperCase() || undefined
  });
  evSave(); evToast("Тариф добавлен"); evRender();
}
function evMgmtDelTier(evId, tierId) {
  const e = evById(evId); if (!e) return;
  e.tiers = e.tiers.filter(t => t.id !== tierId);
  evSave(); evToast("Тариф удалён"); evRender();
}
function evMgmtAddPromo(evId) {
  const e = evById(evId); if (!e) return;
  const code = (ev$("mgp-code")?.value || "").trim().toUpperCase();
  if (!code) return evToast("Укажите код промокода");
  e.promoCodes = e.promoCodes || [];
  e.promoCodes.push({
    code, type: ev$("mgp-type").value,
    value: Math.max(0, Number(ev$("mgp-val")?.value || 10)),
    maxUses: Math.max(1, Number(ev$("mgp-max")?.value || 50)), used: 0,
    note: (ev$("mgp-note")?.value || "").trim()
  });
  evSave(); evToast(`Промокод ${code} создан`); evRender();
}
function evMgmtDelPromo(evId, code) {
  const e = evById(evId); if (!e) return;
  e.promoCodes = (e.promoCodes || []).filter(p => p.code !== code);
  evSave(); evToast("Промокод удалён"); evRender();
}
function evMgmtAddPkg(evId) {
  const e = evById(evId); if (!e) return;
  const title = (ev$("mgk-title")?.value || "").trim();
  if (!title) return evToast("Укажите название пакета");
  const price = Math.max(0, Number(ev$("mgk-price")?.value || 100000));
  e.packages = e.packages || [];
  e.packages.push({
    id: "pkg-" + Date.now(), offerId: "o2", kind: ev$("mgk-kind").value, title,
    price, rsoPrice: Math.round(price * 0.9),
    slots: (ev$("mgk-slots")?.value || "Доступен").trim(),
    deliverables: (ev$("mgk-deliv")?.value || "").trim()
  });
  evSave(); evToast("Коммерческий пакет добавлен и связан с /offers"); evRender();
}
function evMgmtDelPkg(evId, pkgId) {
  const e = evById(evId); if (!e) return;
  e.packages = (e.packages || []).filter(p => p.id !== pkgId);
  evSave(); evToast("Пакет удалён"); evRender();
}
function evMgmtAddProg(evId) {
  const e = evById(evId); if (!e) return;
  const title = (ev$("mgpr-title")?.value || "").trim();
  if (!title) return evToast("Укажите название пункта программы");
  e.program = e.program || [];
  e.program.push({
    day: (ev$("mgpr-day")?.value || "День 1").trim(),
    time: (ev$("mgpr-time")?.value || "10:00–11:00").trim(),
    track: (ev$("mgpr-track")?.value || "Главный зал").trim(),
    title, speakers: ev$("mgpr-spk").value ? [ev$("mgpr-spk").value] : []
  });
  evSave(); evToast("Пункт программы добавлен"); evRender();
}
function evMgmtDelProg(evId, idx) {
  const e = evById(evId); if (!e) return;
  e.program.splice(idx, 1);
  evSave(); evToast("Пункт программы удалён"); evRender();
}
function evMgmtAddField(evId) {
  const e = evById(evId); if (!e) return;
  const label = (ev$("mgf-label")?.value || "").trim();
  if (!label) return evToast("Укажите текст вопроса анкеты");
  e.customFields = e.customFields || [];
  e.customFields.push({
    key: "f" + Date.now(), label, type: ev$("mgf-type").value,
    required: !!ev$("mgf-req")?.checked,
    options: ev$("mgf-type").value === "select" ? (ev$("mgf-opts")?.value || "Вариант 1, Вариант 2").split(",").map(s=>s.trim()).filter(Boolean) : undefined
  });
  evSave(); evToast("Вопрос добавлен в анкету участника"); evRender();
}

function evRenderMgmtGeneralTab(e) {
  const fwList = evGetForWhomList();
  return `<section class="card stack-sm">
    <div class="row"><h2>Основное и даты</h2><button type="button" class="btn btn-primary btn-sm" onclick="evSaveMgmtGeneral('${evEsc(e.id)}')">💾 Сохранить</button></div>
    <details class="ev-fold" open>
      <summary>1. Главное: название, тип, даты, место</summary>
      <div class="ev-fold-body">
        <div class="grid-2">
          <div class="field"><label>Название мероприятия *</label><input id="mg-title" value="${evEsc(e.title)}"></div>
          <div class="field"><label>Организатор</label><select id="mg-org">
            ${Object.values(EV_ORGS).map(o => `<option value="${o.id}" ${e.organizerType==="ORG"&&Number(e.organizerOrgId)===o.id?"selected":""}>Компания: ${evEsc(o.name)}</option>`).join("")}
            <option value="PERSON" ${e.organizerType==="PERSON"?"selected":""}>Частное лицо: Александр Соколов</option>
          </select></div>
          <div class="field"><label>Направление</label><select id="mg-fam">${EV_FAMILIES.map(f=>`<option value="${f.code}" ${e.family===f.code?"selected":""}>${evEsc(f.name)}</option>`).join("")}</select></div>
          <div class="field"><label>Тип события</label><select id="mg-type">${EV_TYPES.map(t=>`<option value="${t.code}" ${e.typeCode===t.code?"selected":""}>${evEsc(t.name)}</option>`).join("")}</select></div>
          <div class="field"><label>Месяц в календаре</label><select id="mg-month">${EV_MONTHS_2027.map(m=>`<option value="${m.key}" ${e.monthKey===m.key?"selected":""}>${evEsc(m.name)}</option>`).join("")}</select></div>
          <div class="field"><label>Дата начала</label><input id="mg-date" type="date" value="${evEsc(e.dateFrom||"2027-06-24")}"></div>
          <div class="field"><label>Город</label><input id="mg-city" value="${evEsc(e.city||"")}"></div>
          <div class="field"><label>Формат</label><select id="mg-fmt">
            <option ${e.workFormat==="На месте"?"selected":""}>На месте</option>
            <option ${e.workFormat==="Онлайн"?"selected":""}>Онлайн</option>
            <option ${e.workFormat==="Онлайн и на месте"?"selected":""}>Онлайн и на месте</option>
          </select></div>
        </div>
        <div class="field"><label>Описание мероприятия</label><textarea id="mg-sum">${evEsc(e.summary||"")}</textarea></div>
      </div>
    </details>
    <details class="ev-fold">
      <summary>2. Аудитория, серия и регулярность</summary>
      <div class="ev-fold-body">
        <div class="grid-2">
          <div class="field"><label>Аудитория</label><select id="mg-aud">
            <option value="B2B" ${e.audienceMode==="B2B"?"selected":""}>B2B · Деловая</option>
            <option value="B2C" ${e.audienceMode==="B2C"?"selected":""}>B2C · Массовая</option>
            <option value="B2B_B2C" ${e.audienceMode==="B2B_B2C"?"selected":""}>B2B + B2C</option>
          </select></div>
          <div class="field"><label>Возрастной рейтинг (436-ФЗ)</label><select id="mg-age">${["0+","6+","12+","16+","18+"].map(a=>`<option ${e.ageRating===a?"selected":""}>${a}</option>`).join("")}</select></div>
          <div class="field"><label>Регулярность</label><select id="mg-rec">${EV_RECURRENCE.map(r=>`<option value="${r.code}" ${e.recurrence===r.code?"selected":""}>${evEsc(r.name)}</option>`).join("")}</select></div>
          <div class="field"><label>Серия (SEO-хаб)</label><select id="mg-series"><option value="">— Без серии —</option>${Object.values(EV.series).map(s=>`<option value="${evEsc(s.id)}" ${e.seriesId===s.id?"selected":""}>${evEsc(s.title)}</option>`).join("")}</select></div>
        </div>
        <div class="small"><b>Для кого (RSO-D04):</b></div>
        <div class="chips">${fwList.map(w => `<label class="chip chip-btn" style="font-size:11.5px"><input type="checkbox" name="mg-fw" value="${evEsc(w.code)}" ${(e.forWhom||[]).includes(w.code)?"checked":""}><span>${evEsc(w.name)}</span></label>`).join("")}</div>
      </div>
    </details>
    <details class="ev-fold">
      <summary>3. Дополнительно: точные даты, адрес, возвраты и SEO</summary>
      <div class="ev-fold-body">
        <div class="grid-2">
          <div class="field"><label>SEO-адрес (slug)</label><input id="mg-slug" value="${evEsc(e.slug)}"></div>
          <div class="field"><label>Точность даты</label><select id="mg-prec">
            <option value="EXACT" ${e.datePrecision==="EXACT"?"selected":""}>Точная дата</option>
            <option value="MONTH_TBA" ${e.datePrecision==="MONTH_TBA"?"selected":""}>Только месяц (TBA)</option>
          </select></div>
          <div class="field"><label>Дата окончания</label><input id="mg-date-to" type="date" value="${evEsc(e.dateTo||e.dateFrom||"2027-06-24")}"></div>
          <div class="field"><label>Отображаемая строка дат</label><input id="mg-date-lbl" value="${evEsc(e.dateLabel||"")}"></div>
          <div class="field"><label>Адрес / площадка / эфир</label><input id="mg-addr" value="${evEsc(e.address||"")}"></div>
          <div class="field"><label>Бейдж «★ Условия РСО»</label><input id="mg-rso" value="${evEsc(e.rsoBenefitBadge||"")}" placeholder="Скидка −20% пользователям РСО"></div>
        </div>
        <div class="field"><label>Политика возвратов</label><input id="mg-refund" value="${evEsc(e.refundPolicy||"")}"></div>
      </div>
    </details>
    <div class="flex"><button type="button" class="btn btn-primary" onclick="evSaveMgmtGeneral('${evEsc(e.id)}')">💾 Сохранить изменения</button><a class="btn" href="#/event/${evEsc(e.id)}">Открыть страницу ↗</a></div>
  </section>`;
}

function evRenderMgmtTicketsTab(e) {
  return `<section class="card stack-sm">
    <h2>Тарифы и категории билетов (${e.tiers.length})</h2>
    <div class="table-wrap"><table class="tbl"><thead><tr><th>Название тарифа</th><th>Цена / РСО</th><th>Продано / Квота</th><th>Режим</th><th></th></tr></thead><tbody>
      ${e.tiers.map(t => `<tr>
        <td><b>${evEsc(t.name)}</b><div class="small">${evEsc(t.desc||"")}</div></td>
        <td class="num"><b>${evFmtRub(t.price)}</b><div class="small" style="color:#b45309">РСО: ${evFmtRub(t.rsoPrice??t.price)}</div></td>
        <td class="num">${t.sold} / ${t.quota}</td>
        <td>${t.requiresApproval?`<span class="badge b-warn">Премодерация</span> `:""}${t.hiddenPromo?`<span class="badge b-info">Код: ${evEsc(t.hiddenPromo)}</span>`:`<span class="badge b-ok">Открытый</span>`}</td>
        <td><button type="button" class="btn btn-sm btn-outline-danger" onclick="evMgmtDelTier('${evEsc(e.id)}','${evEsc(t.id)}')">Удалить</button></td>
      </tr>`).join("")}
    </tbody></table></div>
    <details class="ev-fold">
      <summary>+ Добавить тариф / слот</summary>
      <div class="ev-fold-body">
        <div class="grid-3">
          <div class="field"><label>Название *</label><input id="mgt-name" placeholder="Например: VIP + презентации"></div>
          <div class="field"><label>Обычная цена, ₽</label><input id="mgt-price" type="number" value="9900"></div>
          <div class="field"><label>Спеццена РСО, ₽</label><input id="mgt-rso" type="number" value="7900"></div>
          <div class="field"><label>Квота мест</label><input id="mgt-quota" type="number" value="50"></div>
          <div class="field"><label>Скрыть под промокодом</label><input id="mgt-hidden" placeholder="Необязательно (напр. PRESS)"></div>
          <div class="field"><label>Описание</label><input id="mgt-desc" placeholder="Что входит в билет"></div>
        </div>
        <div class="row">
          <label class="msel-opt"><input type="checkbox" id="mgt-appr"><span>Требовать ручное одобрение заявки</span></label>
          <button type="button" class="btn btn-primary btn-sm" onclick="evMgmtAddTier('${evEsc(e.id)}')">+ Добавить тариф</button>
        </div>
      </div>
    </details>
  </section>`;
}

function evRenderMgmtPromosTab(e) {
  return `<div class="stack-sm">
    <section class="card stack-sm">
      <h2>Промокоды (${(e.promoCodes||[]).length})</h2>
      ${(e.promoCodes||[]).length ? `<div class="table-wrap"><table class="tbl"><thead><tr><th>Код</th><th>Тип</th><th>Значение</th><th>Использовано</th><th>Описание</th><th></th></tr></thead><tbody>
        ${e.promoCodes.map(p => `<tr><td><code>${evEsc(p.code)}</code></td><td>${p.type==="PERCENT"?"%":(p.type==="FIXED"?"Фикс ₽":"Открытие тарифа")}</td><td class="num">${p.type==="PERCENT"?p.value+"%":(p.type==="FIXED"?evFmtRub(p.value):"UNLOCK")}</td><td class="num">${p.used} / ${p.maxUses}</td><td class="small">${evEsc(p.note||"")}</td><td><button type="button" class="btn btn-sm btn-outline-danger" onclick="evMgmtDelPromo('${evEsc(e.id)}','${evEsc(p.code)}')">×</button></td></tr>`).join("")}
      </tbody></table></div>` : `<div class="small">Промокоды пока не добавлены.</div>`}
      <details class="ev-fold">
        <summary>+ Создать промокод</summary>
        <div class="ev-fold-body grid-3" style="align-items:end">
          <div class="field"><label>Код промокода *</label><input id="mgp-code" placeholder="PARTNER15"></div>
          <div class="field"><label>Тип скидки</label><select id="mgp-type"><option value="PERCENT">Процент (%)</option><option value="FIXED">Фиксированная сумма (₽)</option><option value="UNLOCK">Открыть скрытый тариф</option></select></div>
          <div class="field"><label>Значение</label><input id="mgp-val" type="number" value="15"></div>
          <div class="field"><label>Лимит активаций</label><input id="mgp-max" type="number" value="50"></div>
          <div class="field"><label>Комментарий</label><input id="mgp-note" placeholder="Для партнёров / СМИ"></div>
          <button type="button" class="btn btn-primary btn-sm" style="height:38px" onclick="evMgmtAddPromo('${evEsc(e.id)}')">+ Создать</button>
        </div>
      </details>
    </section>
    <section class="card stack-sm">
      <h2>Анкета участника (${(e.customFields||[]).length})</h2>
      ${(e.customFields||[]).map(cf => `<div class="fact-row"><span><b>${evEsc(cf.label)}</b> ${cf.required?`<span class="badge b-warn">обяз.</span>`:""} <span class="small">(${evEsc(cf.type)}${cf.options?": "+cf.options.join(", "):""})</span></span></div>`).join("") || `<div class="small">Только базовые поля (ФИО, Email, Телефон).</div>`}
      <details class="ev-fold">
        <summary>+ Добавить вопрос в анкету</summary>
        <div class="ev-fold-body grid-3" style="align-items:end">
          <div class="field"><label>Вопрос анкеты *</label><input id="mgf-label" placeholder="Например: Размер футболки"></div>
          <div class="field"><label>Тип поля</label><select id="mgf-type"><option value="text">Короткий текст</option><option value="select">Выбор из списка</option><option value="checkbox">Чекбокс</option></select></div>
          <div class="field"><label>Варианты (через запятую)</label><input id="mgf-opts" placeholder="S, M, L, XL"></div>
          <label class="msel-opt"><input type="checkbox" id="mgf-req"><span>Обязательное поле</span></label>
          <button type="button" class="btn btn-primary btn-sm" style="height:38px" onclick="evMgmtAddField('${evEsc(e.id)}')">+ Добавить</button>
        </div>
      </details>
    </section>
  </div>`;
}

function evRenderMgmtPackagesTab(e) {
  return `<section class="card stack-sm">
    <div class="row"><h2>Коммерческие пакеты (${(e.packages||[]).length})</h2><span class="small">Синхронизация с /offers</span></div>
    ${(e.packages||[]).map(p => `<div class="card-soft row" style="align-items:flex-start">
      <div style="flex:1;min-width:220px"><div class="flex"><span class="badge ${p.kind==="sponsor_inventory"?"b-err":"b-navy"}">${p.kind==="sponsor_inventory"?"Спонсорство":"Экспо"}</span><span class="small">${evEsc(p.slots)}</span></div><b>${evEsc(p.title)}</b><div class="small">${evEsc(p.deliverables)}</div><div class="small">Цена: <b>${evFmtRub(p.price)}</b> · Для РСО: <b>${evFmtRub(p.rsoPrice)}</b></div></div>
      <button type="button" class="btn btn-sm btn-outline-danger" onclick="evMgmtDelPkg('${evEsc(e.id)}','${evEsc(p.id)}')">Удалить</button>
    </div>`).join("") || `<div class="small">Пакеты для спонсоров пока не добавлены.</div>`}
    <details class="ev-fold">
      <summary>+ Добавить коммерческий пакет</summary>
      <div class="ev-fold-body">
        <div class="grid-2">
          <div class="field"><label>Название пакета *</label><input id="mgk-title" placeholder="Например: Партнёр зоны нетворкинга"></div>
          <div class="field"><label>Категория</label><select id="mgk-kind"><option value="sponsor_inventory">Реклама и спонсорство</option><option value="service_product">Экспо-стенд / Услуга</option><option value="expert_offer">Консультация / аудит</option></select></div>
          <div class="field"><label>Стоимость, ₽</label><input id="mgk-price" type="number" value="300000"></div>
          <div class="field"><label>Свободные слоты</label><input id="mgk-slots" value="Свободно 2 слота"></div>
        </div>
        <div class="field"><label>Что входит в пакет</label><input id="mgk-deliv" placeholder="Логотип, доклад, лиды, VIP-билеты…"></div>
        <button type="button" class="btn btn-primary btn-sm" style="width:fit-content" onclick="evMgmtAddPkg('${evEsc(e.id)}')">+ Добавить пакет</button>
      </div>
    </details>
  </section>`;
}

function evRenderMgmtProgramTab(e) {
  return `<section class="card stack-sm">
    <h2>Программа и спикеры (${(e.program||[]).length})</h2>
    ${(e.program||[]).map((pr, idx) => `<div class="card-soft row">
      <div><div class="small"><b>${evEsc(pr.day)}</b> · ${evEsc(pr.time)} · ${evEsc(pr.track)}</div><b>${evEsc(pr.title)}</b><div class="small">Спикеры: ${(pr.speakers||[]).map(h=>(EV_PEOPLE[h]||{}).name||h).join(", ")||"—"}</div></div>
      <button type="button" class="btn btn-sm btn-outline-danger" onclick="evMgmtDelProg('${evEsc(e.id)}',${idx})">×</button>
    </div>`).join("") || `<div class="small">Программа пока не заполнена.</div>`}
    <details class="ev-fold">
      <summary>+ Добавить пункт программы</summary>
      <div class="ev-fold-body grid-3" style="align-items:end">
        <div class="field"><label>День</label><input id="mgpr-day" value="День 1"></div>
        <div class="field"><label>Время</label><input id="mgpr-time" value="14:00–15:30"></div>
        <div class="field"><label>Зал / поток</label><input id="mgpr-track" value="Главный зал"></div>
        <div class="field"><label>Тема выступления *</label><input id="mgpr-title" placeholder="Название доклада или сессии"></div>
        <div class="field"><label>Спикер</label><select id="mgpr-spk"><option value="">— Без спикера —</option>${Object.values(EV_PEOPLE).map(p=>`<option value="${evEsc(p.handle)}">${evEsc(p.name)}</option>`).join("")}</select></div>
        <button type="button" class="btn btn-primary btn-sm" style="height:38px" onclick="evMgmtAddProg('${evEsc(e.id)}')">+ Добавить</button>
      </div>
    </details>
  </section>`;
}

function evRenderMgmtAdminTab(e) {
  const stCls = e.status === "APPROVED" ? "b-ok" : (e.status === "PENDING_REVIEW" ? "b-warn" : "b-err");
  const stLbl = e.status === "APPROVED" ? "Опубликовано" : (e.status === "PENDING_REVIEW" ? "На модерации" : "Отклонено");
  return `<section class="card stack-sm">
    <h2>Модерация, SEO и статус публикации</h2>
    <div class="row card-soft">
      <div><div class="small">Текущий статус события</div><span class="badge ${stCls}" style="margin-top:4px">${stLbl}</span></div>
      <div class="flex">
        <button type="button" class="btn btn-sm btn-ok" onclick="evModerateEvent('${evEsc(e.id)}','APPROVED')">Одобрить и опубликовать</button>
        <button type="button" class="btn btn-sm" onclick="evModerateEvent('${evEsc(e.id)}','PENDING_REVIEW')">На проверку</button>
        <button type="button" class="btn btn-sm btn-outline-danger" onclick="evModerateEvent('${evEsc(e.id)}','REJECTED')">Отклонить</button>
      </div>
    </div>
    <div class="card-soft stack-sm">
      <b style="font-size:13px">SEO и микроразметка (Schema.org)</b>
      <div class="fact-row"><span class="muted">Канонический URL</span><code>https://rusport.org/events/${evEsc(e.slug)}</code></div>
      <div class="fact-row"><span class="muted">Тип Schema.org</span><code>${e.family==="sport"?"SportsEvent":(e.family==="education"?"EducationEvent":(e.family==="festival"?"Festival":"BusinessEvent"))}</code></div>
      <div class="fact-row"><span class="muted">Серия (isPartOf)</span><code>${e.seriesId && EV.series[e.seriesId] ? "/events/series/" + EV.series[e.seriesId].slug : "Разовое событие"}</code></div>
    </div>
    <div class="flex">
      <button type="button" class="btn btn-sm" onclick="evCloneNextYear('${evEsc(e.id)}')">🔁 Клонировать выпуск на 2028 год</button>
      <a class="btn btn-sm" href="#/event/${evEsc(e.id)}">↗️ Открыть публичную страницу</a>
    </div>
  </section>`;
}

function evRenderManageEventPage(evId, ctx) {
  const e = evById(evId || EV.orgEventId) || EV.events[0];
  EV.orgEventId = e.id;
  const sub = window._evMgmtSub || "general";
  const isAdm = ctx === "admin";
  const sold = e.tiers.reduce((s, t) => s + t.sold, 0);
  const quota = e.tiers.reduce((s, t) => s + t.quota, 0);
  const rev = e.tiers.reduce((s, t) => s + t.sold * (t.rsoPrice ?? t.price), 0);
  const stCls = e.status === "APPROVED" ? "b-ok" : (e.status === "PENDING_REVIEW" ? "b-warn" : "b-err");
  const stLbl = e.status === "APPROVED" ? "Опубликовано" : (e.status === "PENDING_REVIEW" ? "На модерации" : "Отклонено");

  const body = sub === "tickets" ? evRenderMgmtTicketsTab(e)
    : sub === "promos" ? evRenderMgmtPromosTab(e)
    : sub === "packages" ? evRenderMgmtPackagesTab(e)
    : sub === "program" ? evRenderMgmtProgramTab(e)
    : sub === "admin" ? evRenderMgmtAdminTab(e)
    : evRenderMgmtGeneralTab(e);

  return `<div class="stack">
    <div class="row">
      <div class="small">
        ${isAdm ? `<a href="#/admin">← Админка мероприятий</a>` : `<a href="#/organizer">← Кабинет организатора</a>`}
      </div>
      <div class="flex" style="gap:6px">
        <a class="btn btn-sm" href="#/event/${evEsc(e.id)}">Страница ↗</a>
        <details class="ev-menu">
          <summary class="btn btn-sm">⋯ Ещё</summary>
          <div class="ev-menu-pop">
            <button type="button" onclick="EV.orgEventId='${evEsc(e.id)}';EV.orgTab='orders';evSave();evGo('#/organizer')">👥 Участники и заказы</button>
            <button type="button" onclick="EV.orgEventId='${evEsc(e.id)}';EV.orgTab='checkin';evSave();evGo('#/organizer')">📱 QR Check-in</button>
            ${isAdm ? `<a href="#/organizer/manage/${evEsc(e.id)}">В кабинет организатора</a>` : `<a href="#/admin/manage/${evEsc(e.id)}">🛡️ Открыть в админке</a>`}
          </div>
        </details>
      </div>
    </div>
    <section class="ev-page-head">
      <div style="display:grid;gap:4px">
        <div class="ev-meta-line"><span class="badge ${stCls}">${stLbl}</span><span>${isAdm?"Админка":"Организатор"}</span><span>·</span><span>Билеты: <b>${sold}/${quota}</b></span><span>·</span><b class="num">${evFmtRub(rev)}</b></div>
        <h1>${evEsc(e.title)}</h1>
      </div>
      <select class="inp-uni" style="width:auto;max-width:260px;height:36px;font-size:12.5px" onchange="evGo('#/${isAdm?"admin":"organizer"}/manage/'+this.value)">
        ${EV.events.map(x => `<option value="${evEsc(x.id)}" ${x.id===e.id?"selected":""}>${evEsc(x.title.slice(0,36))}</option>`).join("")}
      </select>
    </section>
    <div class="tabs">
      <button type="button" class="tab ${sub==="general"?"active":""}" onclick="evMgmtSetSub('general')">Основное</button>
      <button type="button" class="tab ${sub==="tickets"?"active":""}" onclick="evMgmtSetSub('tickets')">Билеты (${e.tiers.length})</button>
      <button type="button" class="tab ${sub==="promos"?"active":""}" onclick="evMgmtSetSub('promos')">Промокоды и анкета</button>
      <button type="button" class="tab ${sub==="packages"?"active":""}" onclick="evMgmtSetSub('packages')">Пакеты (${(e.packages||[]).length})</button>
      <button type="button" class="tab ${sub==="program"?"active":""}" onclick="evMgmtSetSub('program')">Программа (${(e.program||[]).length})</button>
      <button type="button" class="tab ${sub==="admin"?"active":""}" onclick="evMgmtSetSub('admin')">Модерация и SEO</button>
    </div>
    ${body}
  </div>`;
}
