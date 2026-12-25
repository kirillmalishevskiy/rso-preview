// RSO Events Organizer Cabinet (Create Event, Orders/Approval, QR Check-in, Finance & Widget)
function evOrgSetTab(t) { EV.orgTab = t; evSave(); evRender(); }
function evApproveOrder(ordId, nextStatus) {
  const ord = EV.orders.find(o => o.id === ordId); if (!ord) return;
  ord.status = nextStatus;
  EV.auditLog.unshift({ ts: "25.12.2026 23:12", actor: "Организатор", action: `Заказ ${ord.ticketCode} переведён в статус «${evOrderStatusMeta(nextStatus).lbl}»` });
  evSave(); evToast(`Статус заказа обновлён: ${evOrderStatusMeta(nextStatus).lbl}`); evRender();
}
function evCloneNextYear(evId) {
  const src = evById(evId); if (!src) return;
  const copy = JSON.parse(JSON.stringify(src));
  copy.id = "ev-clone-" + Date.now();
  copy.slug = src.slug + "-2028";
  copy.title = src.title.replace(/2027/g, "2028") + (src.title.includes("2027") ? "" : " (2028)");
  copy.dateFrom = (src.dateFrom || "2027-06-24").replace(/^2027/, "2028");
  copy.dateTo = (src.dateTo || copy.dateFrom).replace(/^2027/, "2028");
  copy.monthKey = (src.monthKey || "2027-06").replace(/^2027/, "2028");
  copy.dateLabel = "2028 (дата уточняется)";
  copy.datePrecision = "MONTH_TBA";
  copy.status = "PENDING_REVIEW";
  copy.tiers.forEach(t => { t.id = t.id + "-28"; t.sold = 0; });
  EV.events.unshift(copy);
  EV.auditLog.unshift({ ts: "25.12.2026 23:14", actor: "Организатор", action: `Клонирован выпуск на 2028: ${copy.title}` });
  evSave(); evToast("Создан черновик следующего выпуска (2028) и отправлен на модерацию!"); evRender();
}

function evRunCheckin(codeOrQ) {
  const q = (codeOrQ || "").trim().toLowerCase();
  const resEl = ev$("ev-checkin-res");
  if (!resEl) return;
  if (!q) { resEl.innerHTML = `<div class="notice">Введите номер билета (например <code>RSO-SB27-0412</code>) или фамилию участника.</div>`; return; }
  const ord = EV.orders.find(o => o.eventId === EV.orgEventId && (o.ticketCode.toLowerCase() === q || o.attendeeName.toLowerCase().includes(q) || o.attendeeEmail.toLowerCase().includes(q)));
  if (!ord) {
    resEl.innerHTML = `<div class="notice notice-err"><b>⛔ Билет не найден</b> на выбранное мероприятие. Проверьте код или переключите событие.</div>`;
    return;
  }
  if (ord.status === "REFUNDED") {
    resEl.innerHTML = `<div class="notice notice-err"><b>⛔ ПРОХОД ЗАПРЕЩЁН — билет аннулирован (возврат)</b><div class="small">${evEsc(ord.ticketCode)} · ${evEsc(ord.attendeeName)}</div></div>`;
    return;
  }
  if (ord.status !== "PAID") {
    resEl.innerHTML = `<div class="notice notice-warn"><b>⚠️ Внимание: ${evEsc(evOrderStatusMeta(ord.status).lbl)}</b><div class="small">${evEsc(ord.ticketCode)} · ${evEsc(ord.attendeeName)} — требуется подтвердить оплату/одобрение.</div></div>`;
    return;
  }
  if (ord.checkedInAt) {
    resEl.innerHTML = `<div class="notice notice-warn"><b>⚠️ ПОВТОРНЫЙ ПРОХОД!</b> Билет <b>${evEsc(ord.ticketCode)}</b> (${evEsc(ord.attendeeName)}) уже был отсканирован: <b>${evEsc(ord.checkedInAt)}</b>.</div>`;
    return;
  }
  ord.checkedInAt = "25.12.2026 23:15";
  EV.auditLog.unshift({ ts: ord.checkedInAt, actor: "Check-in стойка", action: `Проход разрешён: ${ord.ticketCode} (${ord.attendeeName})` });
  evSave();
  resEl.innerHTML = `<div class="notice notice-ok"><b>✅ ПРОХОД РАЗРЕШЁН!</b><div style="margin-top:4px">${evEsc(ord.attendeeName)} · <b>${evEsc(ord.tierName)}</b> · ${evEsc(ord.qty)} чел. (${evEsc(ord.ticketCode)})</div></div>`;
  const statEl = ev$("ev-checkin-stats");
  if (statEl) {
    const evOrds = EV.orders.filter(o => o.eventId === EV.orgEventId && o.status === "PAID");
    const passed = evOrds.filter(o => o.checkedInAt).length;
    statEl.innerHTML = `Прошли чекин: <b>${passed}</b> из <b>${evOrds.length}</b> оплаченных заказов`;
  }
}

function evCreateNewEvent() {
  const title = (ev$("ne-title")?.value || "").trim();
  if (title.length < 5) return evToast("Укажите название мероприятия (минимум 5 символов)");
  const family = ev$("ne-fam").value;
  const typeCode = ev$("ne-type").value;
  const orgSel = ev$("ne-org").value;
  const prec = ev$("ne-prec").value;
  const monthKey = ev$("ne-month").value;
  const dateFrom = ev$("ne-date").value || (monthKey + "-15");
  const price = Math.max(0, Number(ev$("ne-price").value || 0));
  const pkgTitle = (ev$("ne-pkg-title")?.value || "").trim();
  const pkgPrice = Math.max(0, Number(ev$("ne-pkg-price")?.value || 0));
  const id = "ev-new-" + Date.now();
  const mName = (EV_MONTHS_2027.find(m => m.key === monthKey) || { name: monthKey }).name;
  const newEv = {
    id, slug: "event-" + Date.now(), seriesId: null, editionLabel: "",
    title, family, typeCode, recurrence: ev$("ne-rec").value,
    audienceMode: ev$("ne-aud").value, forWhom: ["club", "venue", "individuals"],
    visitorRoles: ["Руководители и менеджмент"], ageRating: "16+",
    sportScope: "ALL", sports: [], workFormat: ev$("ne-fmt").value,
    datePrecision: prec, dateFrom, dateTo: dateFrom, monthKey,
    dateLabel: prec === "MONTH_TBA" ? `${mName} (дата уточняется)` : `${dateFrom} · 10:00 МСК`,
    city: (ev$("ne-city")?.value || "Москва").trim(),
    address: (ev$("ne-addr")?.value || "Площадка уточняется").trim(),
    venueOrgId: null,
    organizerType: orgSel === "PERSON" ? "PERSON" : "ORG",
    organizerOrgId: orgSel === "PERSON" ? null : Number(orgSel),
    organizerHandle: orgSel === "PERSON" ? "a_sokolov" : undefined,
    cover: family === "sport" ? "proto/img/cover-arena.jpg" : (family === "education" ? "proto/img/offer-tech.jpg" : "proto/img/offer-forum.jpg"),
    status: "PENDING_REVIEW", featured: false,
    summary: (ev$("ne-sum")?.value || "Новое мероприятие, созданное через кабинет организатора РСО.").trim(),
    refundPolicy: "100% возврат за 7+ дней до начала.",
    rsoBenefitBadge: price > 0 ? "Скидка −10% участникам РСО" : "",
    tiers: [{ id: "t-n-" + Date.now(), name: (ev$("ne-tier")?.value || "Основной билет / слот").trim(), price, rsoPrice: price > 0 ? Math.round(price * 0.9) : 0, quota: Math.max(10, Number(ev$("ne-quota").value || 100)), sold: 0, desc: "Создано в мастере организатора" }],
    promoCodes: [], customFields: [],
    packages: pkgTitle ? [{ id: "pkg-n-" + Date.now(), offerId: "o2", kind: "sponsor_inventory", title: pkgTitle, price: pkgPrice || 250000, rsoPrice: Math.round((pkgPrice || 250000) * 0.9), slots: "Доступен", deliverables: "Пакет партнёрства, привязанный к событию и каталогу /offers" }] : [],
    linkedRequests: [], program: [], attendeeHandles: [], partnerOrgIds: [], docs: []
  };
  EV.events.unshift(newEv);
  EV.auditLog.unshift({ ts: "25.12.2026 23:16", actor: "Организатор", action: `Отправлено на модерацию новое мероприятие: ${title}` });
  EV.orgTab = "list";
  evSave(); evToast("Мероприятие создано и отправлено в очередь модерации админки!"); evRender();
}

function evRenderOrganizerPage() {
  const tab = EV.orgTab || "list";
  const curEv = evById(EV.orgEventId) || EV.events[0];
  const evOrders = EV.orders.filter(o => o.eventId === curEv.id);
  const waitCnt = EV.orders.filter(o => o.status === "APPROVAL_WAIT").length;
  const paidSum = EV.orders.filter(o => o.status === "PAID").reduce((s, o) => s + o.totalRub, 0);
  const fee = Math.round(paidSum * 0.05);

  let body = "";
  if (tab === "list") {
    body = `<div class="stack-sm">${EV.events.map(e => {
      const sold = e.tiers.reduce((s, t) => s + t.sold, 0);
      const quota = e.tiers.reduce((s, t) => s + t.quota, 0);
      const rev = e.tiers.reduce((s, t) => s + t.sold * (t.rsoPrice ?? t.price), 0);
      const stCls = e.status === "APPROVED" ? "b-ok" : (e.status === "PENDING_REVIEW" ? "b-warn" : "b-err");
      const stLbl = e.status === "APPROVED" ? "Опубликовано" : (e.status === "PENDING_REVIEW" ? "На модерации" : "Отклонено");
      return `<article class="card row" style="gap:14px;align-items:flex-start">
        <img src="${evEsc(e.cover)}" alt="${evEsc(e.title)}" style="width:128px;aspect-ratio:16/9;object-fit:cover;border-radius:10px;flex:0 0 128px">
        <div style="flex:1;min-width:220px;display:grid;gap:5px">
          <div class="flex"><span class="badge ${stCls}">${stLbl}</span><span class="badge">${evEsc(evRec(e.recurrence).badge)}</span><span class="small">${evEsc(e.dateLabel)}</span></div>
          <a href="#/event/${evEsc(e.id)}" style="font-weight:800;font-size:15.5px;color:var(--ink)">${evEsc(e.title)}</a>
          <div class="small">Организатор: <b>${evEsc(evOrganizerInfo(e).name)}</b> · Билетов продано: <b>${sold} / ${quota}</b> · Оценка выручки: <b class="num">${evFmtRub(rev)}</b> · Пакетов: <b>${(e.packages||[]).length}</b></div>
          <div class="flex" style="margin-top:4px">
            <button type="button" class="btn btn-primary btn-sm" onclick="window._evMgmtSub='general';evGo('#/organizer/manage/${evEsc(e.id)}')">✏️ Изменить / Управлять</button>
            <a class="btn btn-sm" href="#/event/${evEsc(e.id)}">↗️ Открыть страницу</a>
            <button type="button" class="btn btn-sm" onclick="EV.orgEventId='${evEsc(e.id)}';evOrgSetTab('orders')">👥 Участники</button>
            <button type="button" class="btn btn-sm" onclick="EV.orgEventId='${evEsc(e.id)}';evOrgSetTab('checkin')">📱 QR Check-in</button>
            <button type="button" class="btn btn-sm" onclick="evCloneNextYear('${evEsc(e.id)}')">🔁 На 2028</button>
            <a class="btn btn-sm" href="#/admin/manage/${evEsc(e.id)}" onclick="window._evMgmtSub='admin'">🛡️ В админке →</a>
          </div>
        </div>
      </article>`;
    }).join("")}</div>`;
  } else if (tab === "create") {
    body = `<section class="card stack-sm">
      <h2>Новое мероприятие (мастер организатора)</h2>
      <div class="grid-2">
        <div class="field"><label>Название мероприятия *</label><input id="ne-title" placeholder="Например: XV Конференция спортивного маркетинга 2027"></div>
        <div class="field"><label>От кого проводится (Организатор)</label><select id="ne-org">
          ${Object.values(EV_ORGS).filter(o=>o.myRole).map(o=>`<option value="${o.id}">Компания: ${evEsc(o.name)} (реквизиты проверены ✓)</option>`).join("")}
          <option value="PERSON">Частное лицо: Александр Соколов (НПД)</option>
        </select></div>
        <div class="field"><label>1. Семейство</label><select id="ne-fam">${EV_FAMILIES.map(f=>`<option value="${f.code}">${evEsc(f.name)}</option>`).join("")}</select></div>
        <div class="field"><label>Тип события</label><select id="ne-type">${EV_TYPES.map(t=>`<option value="${t.code}">${evEsc(t.name)}</option>`).join("")}</select></div>
        <div class="field"><label>2. Аудитория</label><select id="ne-aud"><option value="B2B">B2B · Деловая</option><option value="B2C">B2C · Массовая / зрители</option><option value="B2B_B2C">B2B + B2C (смешанная)</option></select></div>
        <div class="field"><label>4. Регулярность</label><select id="ne-rec">${EV_RECURRENCE.map(r=>`<option value="${r.code}">${evEsc(r.name)}</option>`).join("")}</select></div>
        <div class="field"><label>3. Точность даты</label><select id="ne-prec"><option value="EXACT">Точная дата</option><option value="MONTH_TBA">Только месяц (дата уточняется — для календаря)</option></select></div>
        <div class="field"><label>Месяц в календаре</label><select id="ne-month">${EV_MONTHS_2027.map(m=>`<option value="${m.key}">${evEsc(m.name)}</option>`).join("")}</select></div>
        <div class="field"><label>Дата начала</label><input id="ne-date" type="date" value="2027-09-18"></div>
        <div class="field"><label>Формат (WorkFormat)</label><select id="ne-fmt"><option>На месте</option><option>Онлайн</option><option>Онлайн и на месте</option></select></div>
        <div class="field"><label>Город</label><input id="ne-city" value="Москва"></div>
        <div class="field"><label>Площадка / адрес</label><input id="ne-addr" placeholder="Конгресс-центр или ссылка на эфир"></div>
      </div>
      <div class="field"><label>Описание мероприятия</label><textarea id="ne-sum" placeholder="Ключевые темы, программа, выгоды для участников и спонсоров…"></textarea></div>
      <div class="card-soft stack-sm">
        <b style="font-size:13px">🎟 Первый тариф билета (Timepad-ядро)</b>
        <div class="grid-3">
          <div class="field"><label>Название тарифа</label><input id="ne-tier" value="Стандарт"></div>
          <div class="field"><label>Цена, ₽ (0 = бесплатно)</label><input id="ne-price" type="number" value="5000"></div>
          <div class="field"><label>Квота мест</label><input id="ne-quota" type="number" value="200"></div>
        </div>
      </div>
      <div class="card-soft stack-sm">
        <b style="font-size:13px">💼 Коммерческое предложение / спонсорский пакет (необязательно)</b>
        <div class="grid-2">
          <div class="field"><label>Название пакета для брендов</label><input id="ne-pkg-title" placeholder="Например: Партнёр сессии + стенд 6 м²"></div>
          <div class="field"><label>Стоимость пакета, ₽</label><input id="ne-pkg-price" type="number" value="350000"></div>
        </div>
      </div>
      <div class="flex"><button type="button" class="btn btn-primary" onclick="evCreateNewEvent()">Отправить на модерацию</button><button type="button" class="btn" onclick="evOrgSetTab('list')">Отмена</button></div>
    </section>`;
  } else if (tab === "orders") {
    body = `<section class="card stack-sm">
      <div class="row">
        <div><h2>Заказы, B2B-счета и премодерация</h2><div class="small">Событие: <b>${evEsc(curEv.title)}</b></div></div>
        <div class="flex">
          <select class="inp-uni" style="width:auto;height:36px;font-size:12.5px" onchange="EV.orgEventId=this.value;evSave();evRender()">
            ${EV.events.map(e=>`<option value="${evEsc(e.id)}" ${e.id===curEv.id?"selected":""}>${evEsc(e.title.slice(0,38))}</option>`).join("")}
          </select>
          <button type="button" class="btn btn-sm" onclick="evToast('Экспорт списка участников (CSV / XLSX) сформирован')">⬇ Экспорт CSV</button>
        </div>
      </div>
      <div class="table-wrap"><table class="tbl"><thead><tr><th>Билет</th><th>Участник / Плательщик</th><th>Тариф</th><th>Сумма</th><th>Статус</th><th>Действия</th></tr></thead><tbody>
        ${evOrders.length ? evOrders.map(o => {
          const st = evOrderStatusMeta(o.status);
          return `<tr>
            <td><code>${evEsc(o.ticketCode)}</code><div class="small">${evEsc(o.createdAt)}</div></td>
            <td><b>${evEsc(o.attendeeName)}</b><div class="small">${evEsc(o.payerName)}</div></td>
            <td>${evEsc(o.tierName)}</td>
            <td class="num"><b>${evFmtRub(o.totalRub)}</b></td>
            <td><span class="badge ${st.cls}">${evEsc(st.lbl)}</span>${o.checkedInAt?`<div class="small" style="color:var(--ok)">✓ Вход: ${evEsc(o.checkedInAt)}</div>`:""}</td>
            <td class="flex" style="gap:4px">
              ${o.status==="APPROVAL_WAIT" ? `<button type="button" class="btn btn-sm btn-ok" onclick="evApproveOrder('${evEsc(o.id)}','PAID')">Одобрить</button>` : ""}
              ${o.status==="RESERVED_INVOICE" ? `<button type="button" class="btn btn-sm btn-primary" onclick="evApproveOrder('${evEsc(o.id)}','PAID')">Оплата пришла</button>` : ""}
              ${o.status!=="REFUNDED" ? `<button type="button" class="btn btn-sm btn-outline-danger" onclick="evRefundOrder('${evEsc(o.id)}')">Возврат</button>` : ""}
            </td>
          </tr>`;
        }).join("") : `<tr><td colspan="6" class="small">На это мероприятие пока нет заказов. Оформите тестовый билет на карточке события.</td></tr>`}
      </tbody></table></div>
      ${EV.pkgInquiries.length ? `<div class="card-soft stack-sm"><b>Входящие запросы КП на спонсорские пакеты (${EV.pkgInquiries.length})</b>${EV.pkgInquiries.map(p=>`<div class="fact-row"><span><b>${evEsc(p.pkgTitle)}</b> · ${evEsc(p.email)}</span><b class="num">${evFmtRub(p.price)}</b></div>`).join("")}</div>` : ""}
    </section>`;
  } else if (tab === "checkin") {
    const evPaid = evOrders.filter(o => o.status === "PAID");
    const passed = evPaid.filter(o => o.checkedInAt).length;
    body = `<section class="stack-sm">
      <div class="checkin-scan-box">
        <div class="row"><div><h2 style="color:#fff;margin:0">📱 Контроль входа (QR Check-in)</h2><div style="font-size:12.5px;color:#dbeafe" id="ev-checkin-stats">Прошли чекин: <b>${passed}</b> из <b>${evPaid.length}</b> оплаченных заказов</div></div>
          <select class="inp-uni" style="width:auto;height:36px;color:#0f172a" onchange="EV.orgEventId=this.value;evSave();evRender()">
            ${EV.events.map(e=>`<option value="${evEsc(e.id)}" ${e.id===curEv.id?"selected":""}>${evEsc(e.title.slice(0,36))}</option>`).join("")}
          </select>
        </div>
        <div class="flex" style="gap:8px">
          <input id="ev-ci-inp" class="inp-uni" style="flex:1;color:#0f172a" placeholder="Сканируйте QR или введите код билета / ФИО (напр. RSO-SB27-0412)" value="RSO-SB27-0412">
          <button type="button" class="btn btn-red" style="height:38px" onclick="evRunCheckin(ev$('ev-ci-inp').value)">Проверить билет</button>
        </div>
        <div class="small" style="color:#bfdbfe">Попробуйте повторный проход: <code>RSO-SB27-0488</code> (уже проходил), <code>RSO-SB27-0499</code> (на одобрении), <code>RSO-SB27-0412</code> (готов к входу).</div>
      </div>
      <div id="ev-checkin-res"></div>
    </section>`;
  } else {
    body = `<div class="grid-2">
      <section class="card stack-sm">
        <h2>Выручка и вывод средств</h2>
        <div class="grid-2">
          <div class="kpi-card"><span class="small">Оплачено билетов (демо)</span><div class="kpi-v num">${evFmtRub(paidSum)}</div></div>
          <div class="kpi-card"><span class="small">Комиссия оператора (5%)</span><div class="kpi-v num" style="color:#64748b">${evFmtRub(fee)}</div></div>
        </div>
        <div class="notice notice-ok">Доступно к выводу на р/с <b>ООО «Арена Про Менеджмент»</b>: <b>${evFmtRub(paidSum - fee)}</b></div>
        <button type="button" class="btn btn-primary" style="width:fit-content" onclick="evToast('Демо: заявка на вывод средств сформирована')">Запросить вывод на расчётный счёт</button>
      </section>
      <section class="card stack-sm">
        <h2>Встраиваемый виджет для вашего сайта</h2>
        <div class="small">Скопируйте код на Tilda, Bitrix или собственный сайт — заказы и квоты синхронизируются с РСО:</div>
        <textarea readonly style="width:100%;min-height:92px;font-family:monospace;font-size:12px;padding:10px;border-radius:10px;border:1px solid #cbd5e1;background:#f8fafc">&lt;script src="https://rusport.org/widget/events.js" data-event="${evEsc(curEv.slug)}" async&gt;&lt;/script&gt;</textarea>
        <button type="button" class="btn btn-sm" style="width:fit-content" onclick="evToast('Код виджета скопирован')">Скопировать код виджета</button>
      </section>
    </div>`;
  }

  return `<div class="stack">
    <section class="cat-hero">
      <div><h1>Кабинет организатора мероприятий</h1><p>Создание событий, билеты и промокоды, B2B-счета, премодерация заявок, QR Check-in и продажа спонсорских пакетов.</p></div>
      <button type="button" class="btn btn-red btn-sm" onclick="evOrgSetTab('create')">+ Создать мероприятие</button>
    </section>
    <div class="tabs">
      <button type="button" class="tab ${tab==="list"?"active":""}" onclick="evOrgSetTab('list')">Мои мероприятия (${EV.events.length})</button>
      <button type="button" class="tab ${tab==="create"?"active":""}" onclick="evOrgSetTab('create')">+ Создать / Мастер</button>
      <button type="button" class="tab ${tab==="orders"?"active":""}" onclick="evOrgSetTab('orders')">Заказы и заявки (${EV.orders.length})${waitCnt?` <span class="badge b-warn">${waitCnt}</span>`:""}</button>
      <button type="button" class="tab ${tab==="checkin"?"active":""}" onclick="evOrgSetTab('checkin')">📱 QR Check-in</button>
      <button type="button" class="tab ${tab==="finance"?"active":""}" onclick="evOrgSetTab('finance')">Выручка и виджет</button>
    </div>
    ${body}
  </div>`;
}
