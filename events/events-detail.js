// RSO Event Detail Page (Series Switcher, Commercial Packages, Program, Timepad Checkout) & My Tickets
window._evCart = {};        // { tierId: qty }
window._evPromo = "";       // applied promo code
window._evCartEventId = ""; // reset cart when switching event
window._evActiveEd = null;  // active archive edition year if clicked

function evSyncCartEvent(evId) {
  if (window._evCartEventId !== evId) {
    window._evCart = {};
    window._evPromo = "";
    window._evActiveEd = null;
    window._evCartEventId = evId;
  }
}

function evCartQty(tierId) { return window._evCart[tierId] || 0; }
function evChangeQty(evId, tierId, delta) {
  evSyncCartEvent(evId);
  const e = evById(evId); if (!e) return;
  const t = e.tiers.find(x => x.id === tierId); if (!t) return;
  const left = Math.max(0, t.quota - t.sold);
  const next = Math.max(0, Math.min(Math.min(10, left), evCartQty(tierId) + delta));
  window._evCart[tierId] = next;
  evRender();
}

function evApplyPromo(evId) {
  const inp = ev$("ev-promo-inp");
  const code = (inp ? inp.value : "").trim().toUpperCase();
  const e = evById(evId); if (!e) return;
  if (!code) { window._evPromo = ""; evRender(); return; }
  const pm = (e.promoCodes || []).find(p => p.code.toUpperCase() === code);
  if (!pm) return evToast("Промокод не найден для этого мероприятия");
  if (pm.used >= pm.maxUses) return evToast("Лимит активаций промокода исчерпан");
  window._evPromo = pm.code.toUpperCase();
  evToast(pm.type === "UNLOCK" ? `Открыт скрытый тариф по коду ${pm.code}` : `Промокод ${pm.code} применён`);
  evRender();
}

function evCalcCart(e) {
  const isGuest = EV.role === "GUEST";
  const pm = window._evPromo ? (e.promoCodes || []).find(p => p.code.toUpperCase() === window._evPromo) : null;
  let subtotal = 0, totalQty = 0;
  const lines = [];
  (e.tiers || []).forEach(t => {
    const q = evCartQty(t.id);
    if (!q) return;
    const unit = (!isGuest && t.rsoPrice != null) ? t.rsoPrice : t.price;
    subtotal += unit * q;
    totalQty += q;
    lines.push({ t, qty: q, unit, sum: unit * q });
  });
  let discount = 0;
  if (pm && subtotal > 0) {
    if (pm.type === "PERCENT") discount = Math.round(subtotal * pm.value / 100);
    else if (pm.type === "FIXED") discount = Math.min(subtotal, pm.value);
  }
  return { lines, totalQty, subtotal, discount, total: Math.max(0, subtotal - discount), pm };
}

function evOpenPackageModal(evId, pkgId) {
  const e = evById(evId); if (!e) return;
  const p = (e.packages || []).find(x => x.id === pkgId); if (!p) return;
  const isGuest = EV.role === "GUEST";
  const org = evOrganizerInfo(e);
  evOpenM(`Запрос КП: ${p.title}`, `<div class="stack-sm">
    <div class="card-soft stack-sm" style="gap:4px">
      <div class="flex"><span class="badge ${p.kind==="sponsor_inventory"?"b-err":"b-navy"}">${p.kind==="sponsor_inventory"?"Спонсорство":"Экспо / Услуга"}</span><span class="small">${evEsc(p.slots)}</span></div>
      <b>${evEsc(p.title)}</b>
      <div class="small">${evEsc(p.deliverables)}</div>
      <div class="row" style="margin-top:4px"><span class="small">Организатор: <b>${evEsc(org.name)}</b></span><b class="num" style="color:var(--navy)">${evFmtRub(isGuest ? p.price : p.rsoPrice)}</b></div>
    </div>
    ${isGuest ? `<div class="notice notice-warn">Войдите в аккаунт РСО, чтобы получить спеццену <b>${evFmtRub(p.rsoPrice)}</b> и отправить заявку напрямую от своей компании.</div>
      <div class="modal-actions"><button type="button" class="btn btn-primary" onclick="EV.role='AUTH';evSave();evCloseM();evRender();evOpenPackageModal('${evEsc(evId)}','${evEsc(pkgId)}')">Войти (демо)</button><button type="button" class="btn" onclick="evCloseM()">Закрыть</button></div>`
    : `<div class="field"><label>Компания-заказчик</label><select id="pkg-org">${Object.values(EV_ORGS).filter(o=>o.myRole).map(o=>`<option value="${o.id}">${evEsc(o.name)} (ИНН ${o.inn})</option>`).join("")}<option value="0">Частное лицо (Александр Соколов)</option></select></div>
      <div class="field"><label>Контактный Email *</label><input id="pkg-email" value="a.sokolov@arenapro.ru"></div>
      <div class="field"><label>Комментарий / пожелания к интеграции</label><textarea id="pkg-msg" placeholder="Например: интересует эксклюзив в категории напитков, нужна смета к пятнице…"></textarea></div>
      <div class="small">Заявка также связывается с предложением <a href="proto/?v=rso11#/offers/${evEsc(p.offerId)}" target="_blank" style="text-decoration:underline">/offers/${evEsc(p.offerId)}</a> в маркетплейсе РСО.</div>
      <div class="modal-actions"><button type="button" class="btn" onclick="evCloseM()">Отмена</button><button type="button" class="btn btn-primary" onclick="evSubmitPackageInquiry('${evEsc(evId)}','${evEsc(pkgId)}')">Отправить запрос КП</button></div>`}
  </div>`);
}

function evSubmitPackageInquiry(evId, pkgId) {
  const e = evById(evId), p = e && e.packages.find(x => x.id === pkgId);
  const email = (ev$("pkg-email")?.value || "").trim();
  if (!email) return evToast("Укажите email");
  EV.pkgInquiries.unshift({
    id: "pinq-" + Date.now(), eventId: evId, eventTitle: e.title, pkgTitle: p.title,
    price: p.rsoPrice, email, orgId: Number(ev$("pkg-org")?.value || 0),
    msg: (ev$("pkg-msg")?.value || "").trim(), createdAt: "25.12.2026 23:00"
  });
  EV.auditLog.unshift({ ts: "25.12.2026 23:00", actor: "Александр Соколов", action: `Запрос спонсорского пакета «${p.title}» (${e.title})` });
  evSave(); evCloseM();
  evToast("Запрос КП отправлен организатору! Сообщение появится в ЛК и админке.");
}

function evOpenCheckoutModal(evId) {
  const e = evById(evId); if (!e) return;
  const cart = evCalcCart(e);
  if (!cart.totalQty) return evToast("Выберите хотя бы один билет или слот");
  const isAuth = EV.role !== "GUEST";
  const myOrgs = Object.values(EV_ORGS).filter(o => o.myRole);
  const needsApproval = cart.lines.some(l => l.t.requiresApproval);
  const customHtml = (e.customFields || []).map(cf => {
    if (cf.type === "select") {
      return `<div class="field"><label>${evEsc(cf.label)}${cf.required?" *":""}</label><select id="cf-${evEsc(cf.key)}">${cf.options.map(o=>`<option value="${evEsc(o)}">${evEsc(o)}</option>`).join("")}</select></div>`;
    }
    if (cf.type === "checkbox") {
      return `<label class="msel-opt" style="padding:6px 0"><input type="checkbox" id="cf-${evEsc(cf.key)}"><span>${evEsc(cf.label)}${cf.required?" *":""}</span></label>`;
    }
    return `<div class="field"><label>${evEsc(cf.label)}${cf.required?" *":""}</label><input id="cf-${evEsc(cf.key)}" placeholder="Ваш ответ…"></div>`;
  }).join("");

  evOpenM("Оформление билетов и регистрация", `<div class="stack-sm">
    <div class="card-soft stack-sm" style="gap:4px">
      <b>${evEsc(e.title)}</b>
      <div class="small">${evEsc(e.dateLabel)} · ${evEsc(e.city)}</div>
      ${cart.lines.map(l => `<div class="fact-row" style="padding:4px 0"><span>${evEsc(l.t.name)} × ${l.qty}</span><b class="num">${evFmtRub(l.sum)}</b></div>`).join("")}
      ${cart.discount > 0 ? `<div class="fact-row" style="padding:4px 0;color:var(--ok)"><span>Промокод ${evEsc(cart.pm.code)}</span><b class="num">−${evFmtRub(cart.discount)}</b></div>` : ""}
      <div class="fact-row" style="padding:6px 0 0;border-top:1px solid #cbd5e1"><b>Итого к оплате</b><b class="num" style="font-size:17px;color:var(--navy)">${evFmtRub(cart.total)}</b></div>
    </div>
    ${needsApproval ? `<div class="notice notice-warn">Выбран тариф с ручной премодерацией организатора. После отправки анкеты заявка получит статус «На одобрении», билет выпустится после подтверждения.</div>` : ""}
    <div class="grid-2">
      <div class="field"><label>Имя и фамилия участника *</label><input id="chk-name" value="${isAuth?"Александр Соколов":""}" placeholder="Иван Иванов"></div>
      <div class="field"><label>Email для QR-билета *</label><input id="chk-email" value="${isAuth?"a.sokolov@arenapro.ru":""}" placeholder="name@company.ru"></div>
    </div>
    <div class="field"><label>Телефон *</label><input id="chk-phone" value="${isAuth?"+7 999 123-45-67":""}" placeholder="+7 999 000-00-00"></div>
    ${customHtml ? `<div class="card-soft stack-sm" style="gap:6px"><b style="font-size:12.5px">Анкета организатора</b>${customHtml}</div>` : ""}
    ${cart.total > 0 ? `<div class="card-soft stack-sm" style="gap:8px">
      <b style="font-size:12.5px">Способ оплаты</b>
      <label class="msel-opt"><input type="radio" name="chk-payer" value="PERSON" checked onchange="ev$('chk-b2b-box').style.display='none'"><span>Физлицо — СБП / банковская карта (чек 54-ФЗ сразу)</span></label>
      <label class="msel-opt"><input type="radio" name="chk-payer" value="ORG_INVOICE" onchange="ev$('chk-b2b-box').style.display='grid'"><span>Юрлицо / ИП — счёт и закрывающие документы (ЭДО)</span></label>
      <div id="chk-b2b-box" style="display:none;gap:8px;padding-left:20px">
        ${myOrgs.length ? `<select id="chk-org" class="inp-uni">${myOrgs.map(o=>`<option value="${o.id}">${evEsc(o.legal)} · ИНН ${o.inn}</option>`).join("")}</select>`
        : `<input id="chk-inn" class="inp-uni" placeholder="Введите ИНН компании для счёта (10/12 цифр)">`}
        <div class="small">Квота резервируется на 3 рабочих дня. PDF-счёт и договор-оферта доступны в «Моих билетах».</div>
      </div>
    </div>` : ""}
    <div style="display:grid;gap:4px;font-size:12px">
      <label class="msel-opt"><input type="checkbox" id="chk-net" ${isAuth?"checked":""}><span>Показывать меня в списке участников для нетворкинга РСО (по желанию)</span></label>
      <label class="msel-opt"><input type="checkbox" id="chk-terms"><span>Принимаю условия <a href="https://rusport.org/terms" target="_blank" style="text-decoration:underline">Пользовательского соглашения</a> и оферту организатора *</span></label>
      <label class="msel-opt"><input type="checkbox" id="chk-pd"><span>Даю отдельное согласие на обработку и передачу ПДн организатору (152-ФЗ) *</span></label>
    </div>
    <div class="small">Политика возврата: ${evEsc(e.refundPolicy || "по правилам организатора")}</div>
    <div class="modal-actions">
      <button type="button" class="btn" onclick="evCloseM()">Отмена</button>
      <button type="button" class="btn btn-primary" onclick="evSubmitOrder('${evEsc(evId)}')">${needsApproval ? "Отправить заявку на одобрение" : (cart.total === 0 ? "Зарегистрироваться бесплатно" : "Подтвердить и получить билет")}</button>
    </div>
  </div>`);
}

function evSubmitOrder(evId) {
  const e = evById(evId), cart = evCalcCart(e);
  const name = (ev$("chk-name")?.value || "").trim();
  const email = (ev$("chk-email")?.value || "").trim();
  const phone = (ev$("chk-phone")?.value || "").trim();
  if (!name || !email || !phone) return evToast("Заполните имя, email и телефон");
  if (!ev$("chk-terms")?.checked || !ev$("chk-pd")?.checked) return evToast("Подтвердите оба обязательных согласия (152-ФЗ)");
  const answers = {};
  for (const cf of (e.customFields || [])) {
    const el = ev$("cf-" + cf.key);
    const val = cf.type === "checkbox" ? !!el?.checked : (el?.value || "").trim();
    if (cf.required && !val) return evToast(`Заполните поле анкеты: ${cf.label}`);
    answers[cf.key] = val;
  }
  const payerEl = document.querySelector('input[name="chk-payer"]:checked');
  const payerType = (cart.total > 0 && payerEl) ? payerEl.value : "PERSON";
  const orgId = payerType === "ORG_INVOICE" ? Number(ev$("chk-org")?.value || 101) : null;
  const payerName = orgId ? `${(EV_ORGS[orgId]||EV_ORGS[101]).legal} (ИНН ${(EV_ORGS[orgId]||EV_ORGS[101]).inn})` : name;
  const needsApproval = cart.lines.some(l => l.t.requiresApproval);
  const status = needsApproval ? "APPROVAL_WAIT" : (payerType === "ORG_INVOICE" ? "RESERVED_INVOICE" : "PAID");
  const code = `RSO-${e.id.slice(3,5).toUpperCase()}27-${Math.floor(1000+Math.random()*8999)}`;

  cart.lines.forEach(l => {
    const tier = e.tiers.find(x => x.id === l.t.id);
    if (tier) tier.sold = Math.min(tier.quota, tier.sold + l.qty);
  });
  if (cart.pm) cart.pm.used = Math.min(cart.pm.maxUses, cart.pm.used + 1);

  EV.orders.unshift({
    id: "ord-" + Date.now(), ticketCode: code, eventId: e.id,
    tierId: cart.lines[0].t.id, tierName: cart.lines.map(l => `${l.t.name} × ${l.qty}`).join("; "),
    qty: cart.totalQty, unitPrice: cart.lines[0].unit, discountRub: cart.discount, totalRub: cart.total,
    payerType, payerOrgId: orgId, payerName, attendeeName: name, attendeeEmail: email, attendeePhone: phone,
    status, checkedInAt: "", answers, publicNetworking: !!ev$("chk-net")?.checked, createdAt: "25.12.2026 23:05"
  });
  EV.auditLog.unshift({ ts: "25.12.2026 23:05", actor: payerName, action: `Заказ ${code} (${evOrderStatusMeta(status).lbl}) — ${e.title}` });
  window._evCart = {}; window._evPromo = "";
  evSave(); evCloseM();
  evToast(status === "PAID" ? `Билет ${code} выпущен! Отправлен на ${email}` : (status === "RESERVED_INVOICE" ? `Счёт сформирован, квота в резерве (${code})` : `Заявка ${code} отправлена организатору`));
  evGo("#/my-tickets");
}

function evRenderTicketWidget(e) {
  const isGuest = EV.role === "GUEST";
  const unlockedPromo = window._evPromo ? (e.promoCodes || []).find(p => p.code.toUpperCase() === window._evPromo && p.type === "UNLOCK") : null;
  const visibleTiers = (e.tiers || []).filter(t => !t.hiddenPromo || (unlockedPromo && unlockedPromo.unlockTierId === t.id));
  const cart = evCalcCart(e);
  return `<aside class="tkt-box">
    <div class="row">
      <div>
        <div class="small" style="font-weight:700;color:var(--navy);text-transform:uppercase;letter-spacing:.4px">Билеты и регистрация</div>
        <b style="font-size:16px">${e.datePrecision==="MONTH_TBA" ? "Лист ожидания" : "Выберите тариф / слот"}</b>
      </div>
      <span class="badge b-ok" style="font-size:10.5px">Timepad-ядро</span>
    </div>
    ${e.rsoBenefitBadge && isGuest ? `<div class="rso-benefit-box"><h4><span>★ Спецусловия РСО</span><button type="button" class="btn btn-sm btn-primary" onclick="EV.role='AUTH';evSave();evRender()">Войти</button></h4><div class="small" style="color:#78350f">Участникам платформы доступна спеццена на билеты и пакеты.</div></div>` : ""}
    <div class="stack-sm" style="gap:8px">
      ${visibleTiers.map(t => {
        const q = evCartQty(t.id), left = Math.max(0, t.quota - t.sold);
        const eff = (!isGuest && t.rsoPrice != null) ? t.rsoPrice : t.price;
        const hasRsoDisc = !isGuest && t.rsoPrice != null && t.rsoPrice < t.price;
        return `<div class="tkt-tier ${q>0?"has-qty":""} ${t.hiddenPromo?"is-hidden-unlocked":""}">
          <div class="row" style="align-items:flex-start;gap:8px">
            <div style="flex:1;min-width:0">
              <b style="font-size:13.2px;line-height:1.25">${evEsc(t.name)}</b>
              ${t.requiresApproval ? `<div class="small" style="color:#b45309;font-weight:600">По одобрению организатора</div>` : ""}
              ${t.hiddenPromo ? `<div class="small" style="color:#047857;font-weight:700">✓ Скрытый тариф открыт</div>` : ""}
            </div>
            <div style="text-align:right;white-space:nowrap">
              ${hasRsoDisc ? `<div class="small" style="text-decoration:line-through">${evFmtRub(t.price)}</div>` : ""}
              <b class="num" style="color:${hasRsoDisc?"#b45309":"var(--navy)"};font-size:14px">${evFmtRub(eff)}</b>
            </div>
          </div>
          <div class="small" style="line-height:1.35">${evEsc(t.desc || "")}</div>
          <div class="row" style="padding-top:2px">
            <span class="small">${left > 0 ? `Осталось: <b>${left}</b>` : `<span style="color:var(--err);font-weight:700">Мест нет</span>`}</span>
            <div class="tkt-qty">
              <button type="button" aria-label="Меньше" ${q<=0?"disabled":""} onclick="evChangeQty('${evEsc(e.id)}','${evEsc(t.id)}',-1)">−</button>
              <span>${q}</span>
              <button type="button" aria-label="Больше" ${left<=q?"disabled":""} onclick="evChangeQty('${evEsc(e.id)}','${evEsc(t.id)}',1)">+</button>
            </div>
          </div>
        </div>`;
      }).join("")}
    </div>
    ${(e.promoCodes || []).length ? `<div class="flex" style="gap:6px">
      <input id="ev-promo-inp" class="inp-uni" style="flex:1;height:36px;font-size:12.5px" placeholder="Промокод (напр. ${evEsc(e.promoCodes[0].code)})" value="${evEsc(window._evPromo)}">
      <button type="button" class="btn btn-sm" style="height:36px" onclick="evApplyPromo('${evEsc(e.id)}')">OK</button>
    </div>` : ""}
    ${cart.totalQty > 0 ? `<div class="card-soft" style="padding:10px 12px">
      <div class="fact-row" style="padding:2px 0"><span>Билетов: <b>${cart.totalQty}</b></span><span class="num">${evFmtRub(cart.subtotal)}</span></div>
      ${cart.discount > 0 ? `<div class="fact-row" style="padding:2px 0;color:var(--ok)"><span>Скидка (${evEsc(cart.pm.code)})</span><b class="num">−${evFmtRub(cart.discount)}</b></div>` : ""}
      <div class="fact-row" style="padding:4px 0 0;border-top:1px solid #cbd5e1"><b>Итого</b><b class="num" style="color:var(--navy);font-size:16px">${evFmtRub(cart.total)}</b></div>
    </div>` : ""}
    <button type="button" class="btn btn-red" style="width:100%;height:42px;font-size:14px" onclick="${cart.totalQty>0 ? `evOpenCheckoutModal('${evEsc(e.id)}')` : `evToast('Нажмите + напротив нужного билета')`}">
      ${cart.totalQty > 0 ? `Оформить · ${evFmtRub(cart.total)}` : (e.datePrecision==="MONTH_TBA" ? "Встать в лист ожидания" : "Выбрать билеты")}
    </button>
    <div class="small" style="text-align:center">QR-билет сразу на email · Оплата картой, СБП или <b>по счёту от юрлица</b></div>
  </aside>`;
}

function evRenderDetailPage(id) {
  const e = evById(id) || EV.events[0];
  evSyncCartEvent(e.id);
  const fam = evFam(e.family), org = evOrganizerInfo(e), rec = evRec(e.recurrence);
  const isGuest = EV.role === "GUEST";
  const series = e.seriesId ? EV.series[e.seriesId] : null;
  const venue = e.venueOrgId ? EV_ORGS[e.venueOrgId] : null;
  const activeArchive = (series && window._evActiveEd != null) ? series.editions.find(x => String(x.year) === String(window._evActiveEd)) : null;

  return `<div class="stack">
    <div class="row">
      <div class="small"><a href="#/catalog">← Все мероприятия</a> · <a href="#/calendar">Деловой календарь</a> · <code>rusport.org/events/${evEsc(e.slug)}</code></div>
      <div class="flex">
        <button type="button" class="btn btn-sm" onclick="evDownloadIcs('${evEsc(e.id)}')">📅 В календарь (.ics)</button>
        ${EV.role === "OWNER" ? `<a class="btn btn-sm btn-primary" href="#/organizer/manage/${evEsc(e.id)}" onclick="window._evMgmtSub='general'">✏️ Изменить мероприятие</a><a class="btn btn-sm" href="#/admin/manage/${evEsc(e.id)}" onclick="window._evMgmtSub='admin'">🛡️ В админке</a>` : ""}
      </div>
    </div>

    <section class="ev-hero-card">
      <div class="ev-hero-banner">
        <img src="${evEsc(e.cover)}" alt="${evEsc(e.title)}">
        <div class="ev-hero-over">
          <div class="chips">
            <span class="hero-pill" style="background:rgba(255,255,255,.92);color:${fam.color}">${evEsc(fam.name)}</span>
            <span class="hero-pill">${evEsc(evType(e.typeCode).name.split("(")[0].trim())}</span>
            <span class="hero-pill">${evEsc(e.audienceMode.replace("_"," / "))}</span>
            <span class="hero-pill">${evEsc(rec.badge)}</span>
            ${e.ageRating ? `<span class="hero-pill">${evEsc(e.ageRating)}</span>` : ""}
          </div>
          <div style="display:grid;gap:6px;max-width:860px">
            <h1>${evEsc(e.title)}</h1>
            <div style="font-size:14px;color:rgba(255,255,255,.92);display:flex;gap:14px;flex-wrap:wrap">
              <span>📅 ${evEsc(e.dateLabel)}</span>
              <span>📍 ${evEsc(e.city)} · ${evEsc(e.workFormat)}</span>
              <span>🏢 Организатор: <b>${evEsc(org.name)}</b></span>
            </div>
          </div>
        </div>
      </div>
      ${series ? `<div class="ev-series-bar">
        <div class="small"><b>Серия:</b> ${evEsc(series.title)} · <code>/events/series/${evEsc(series.slug)}</code></div>
        <div class="ev-ed-pills">
          ${series.editions.map(ed => `<button type="button" class="ev-ed-pill ${(ed.status==="ACTIVE"&&!window._evActiveEd)||(String(ed.year)===String(window._evActiveEd))?"active":""}" onclick="window._evActiveEd=${ed.status==="ACTIVE"?"null":JSON.stringify(ed.year)};evRender()">${evEsc(ed.label)}</button>`).join("")}
        </div>
      </div>` : ""}
    </section>

    ${activeArchive ? `<div class="notice notice-warn row">
      <div><b>Архив / будущий этап — ${evEsc(activeArchive.label)}:</b> ${evEsc(activeArchive.stats)}<div class="small" style="margin-top:2px;color:#78350f">${evEsc(activeArchive.recap)}</div></div>
      <button type="button" class="btn btn-sm" onclick="window._evActiveEd=null;evRender()">Вернуться к текущему выпуску</button>
    </div>` : ""}

    <div class="grid-thirds">
      <div class="col-2 stack">
        <section class="card stack-sm">
          <h2>О мероприятии</h2>
          <p style="margin:0;line-height:1.6;color:#1e293b">${evEsc(e.summary)}</p>
          <div class="grid-2" style="gap:10px">
            <a href="${evEsc(org.href)}" class="author-card">
              <span class="ev-org-dot" style="width:40px;height:40px;border-radius:10px;background:${org.color};font-size:14px">${evEsc(org.name.slice(0,2).toUpperCase())}</span>
              <div style="min-width:0"><div class="small">Организатор ${org.fns?"· ✓ ФНС проверен":""}</div><b style="color:var(--ink)">${evEsc(org.name)}</b><div class="small">${evEsc(org.sub)}</div></div>
            </a>
            ${venue ? `<a href="proto/?v=rso11#/companies/${venue.id}" class="author-card">
              <span class="ev-org-dot" style="width:40px;height:40px;border-radius:10px;background:${venue.color};font-size:14px">ПЛ</span>
              <div style="min-width:0"><div class="small">Площадка (спортобъект)</div><b style="color:var(--ink)">${evEsc(venue.name)}</b><div class="small">${evEsc(e.address)}</div></div>
            </a>` : `<div class="author-card"><div style="min-width:0"><div class="small">Место проведения</div><b>${evEsc(e.city)}</b><div class="small">${evEsc(e.address)}</div></div></div>`}
          </div>
          <div class="stack-sm" style="gap:5px">
            <div class="small"><b>Для кого:</b></div>
            <div class="chips">
              ${(e.forWhom || []).map(w => `<span class="tag-soft">${evEsc(evForWhomName(w))}</span>`).join("")}
              ${(e.sports || []).map(s => `<span class="tag-soft" style="background:#ecfdf5;color:#065f46">🏅 ${evEsc(s)}</span>`).join("")}
            </div>
          </div>
        </section>

        ${(e.packages || []).length ? `<section class="card stack-sm" id="ev-packages">
          <div class="row">
            <div><h2>💼 Коммерческие предложения и спонсорские пакеты (${e.packages.length})</h2><div class="small">Синхронизируются с общим каталогом предложений РСО (/offers)</div></div>
            <a class="btn btn-sm" href="proto/?v=rso11#/offers">Каталог предложений →</a>
          </div>
          <div class="pkg-grid">
            ${e.packages.map(p => `<div class="pkg-card ${p.kind==="sponsor_inventory"?"is-sponsor":""} ${!isGuest?"is-rso":""}">
              <div class="row"><span class="badge ${p.kind==="sponsor_inventory"?"b-err":"b-navy"}">${p.kind==="sponsor_inventory"?"Реклама и спонсорство":"Экспо / Услуга"}</span><span class="small" style="font-weight:700">${evEsc(p.slots)}</span></div>
              <b style="font-size:14.5px;line-height:1.3">${evEsc(p.title)}</b>
              <div class="small" style="line-height:1.45">${evEsc(p.deliverables)}</div>
              <div style="margin-top:auto;padding-top:8px;border-top:1px solid #f1f5f9;display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap">
                <div>
                  ${!isGuest && p.rsoPrice < p.price ? `<div class="small" style="text-decoration:line-through">${evFmtRub(p.price)}</div>` : ""}
                  <b class="num" style="font-size:16px;color:var(--navy)">${evFmtRub(isGuest ? p.price : p.rsoPrice)}</b>
                </div>
                <button type="button" class="btn btn-primary btn-sm" onclick="evOpenPackageModal('${evEsc(e.id)}','${evEsc(p.id)}')">Запросить КП</button>
              </div>
            </div>`).join("")}
          </div>
        </section>` : ""}

        ${(e.program || []).length ? `<section class="card stack-sm">
          <h2>Программа и спикеры</h2>
          ${e.program.map(pr => `<div class="prog-row">
            <div><div class="prog-time">${evEsc(pr.time)}</div><div class="small">${evEsc(pr.day)}</div><span class="tag-soft" style="margin-top:4px;font-size:11px">${evEsc(pr.track)}</span></div>
            <div class="stack-sm" style="gap:6px">
              <b style="font-size:14.5px">${evEsc(pr.title)}</b>
              <div class="chips">${(pr.speakers || []).map(h => {
                const sp = EV_PEOPLE[h]; if (!sp) return "";
                return `<a href="proto/?v=rso11#/people/${evEsc(h)}" class="soc-pill"><img src="${evEsc(sp.avatar)}" alt="${evEsc(sp.name)}" style="width:18px;height:18px;border-radius:50%;object-fit:cover"><span>${evEsc(sp.name)}</span></a>`;
              }).join("")}</div>
            </div>
          </div>`).join("")}
        </section>` : ""}

        ${(e.linkedRequests || []).length ? `<section class="card stack-sm">
          <h2>Организатор ищет подрядчиков (Запросы РСО)</h2>
          ${e.linkedRequests.map(rq => `<a href="proto/?v=rso11#/requests/${evEsc(rq.reqId)}" class="file-row" style="color:var(--ink)">
            <div><b>${evEsc(rq.title)}</b><div class="small">Бюджет: ${evEsc(rq.budget)} · приём до ${evEsc(rq.deadline)}</div></div>
            <span class="btn btn-sm">Перейти к тендеру →</span>
          </a>`).join("")}
        </section>` : ""}

        ${(e.docs || []).length ? `<section class="card stack-sm">
          <h2>Документы и материалы</h2>
          ${e.docs.map(d => `<div class="file-row"><div class="flex"><span class="badge b-info">PDF</span><b>${evEsc(d.name)}</b><span class="small">${evEsc(d.size)}</span></div><button type="button" class="btn btn-sm" onclick="evToast('Демо: файл выдаётся по защищённой ссылке')">Скачать</button></div>`).join("")}
        </section>` : ""}

        ${!isGuest && (e.attendeeHandles || []).length ? `<section class="card stack-sm">
          <div class="row"><h3>Кто идёт из сообщества РСО (${e.attendeeHandles.length})</h3><span class="small">Только давшие согласие на нетворкинг</span></div>
          <div class="chips">${e.attendeeHandles.map(h => {
            const p = EV_PEOPLE[h]; if (!p) return "";
            return `<a href="proto/?v=rso11#/people/${evEsc(h)}" class="soc-pill"><img src="${evEsc(p.avatar)}" alt="${evEsc(p.name)}" style="width:20px;height:20px;border-radius:50%;object-fit:cover"><span>${evEsc(p.name)}</span></a>`;
          }).join("")}</div>
        </section>` : ""}
      </div>

      <div class="col-1 stack">
        ${EV.role === "OWNER" ? (() => {
          const sold = e.tiers.reduce((s, t) => s + t.sold, 0);
          const quota = e.tiers.reduce((s, t) => s + t.quota, 0);
          const rev = e.tiers.reduce((s, t) => s + t.sold * (t.rsoPrice ?? t.price), 0);
          const wait = EV.orders.filter(o => o.eventId === e.id && o.status === "APPROVAL_WAIT").length;
          return `<section class="card stack-sm" style="border:2px solid var(--navy);background:#f5f8ff">
            <div class="row" style="gap:6px"><h3 style="font-size:14.5px">🛡️ Управление мероприятием</h3><span class="badge ${e.status==="APPROVED"?"b-ok":"b-warn"}">${e.status==="APPROVED"?"Опубликовано":"На модерации"}</span></div>
            <div class="fact-row"><span class="muted">Билетов продано</span><b class="num">${sold} / ${quota}</b></div>
            <div class="fact-row"><span class="muted">Оценка выручки</span><b class="num" style="color:var(--navy)">${evFmtRub(rev)}</b></div>
            <div class="fact-row"><span class="muted">Заявок на одобрении</span><b class="num" style="color:${wait?"var(--warn)":"inherit"}">${wait}</b></div>
            <div class="grid-2" style="gap:6px">
              <a class="btn btn-primary btn-sm" href="#/organizer/manage/${evEsc(e.id)}" onclick="window._evMgmtSub='general'">✏️ Редактировать</a>
              <a class="btn btn-sm" href="#/admin/manage/${evEsc(e.id)}" onclick="window._evMgmtSub='admin'">🛡️ Админка</a>
              <button type="button" class="btn btn-sm" onclick="window._evMgmtSub='tickets';evGo('#/organizer/manage/${evEsc(e.id)}')">🎟 Тарифы (${e.tiers.length})</button>
              <button type="button" class="btn btn-sm" onclick="EV.orgEventId='${evEsc(e.id)}';EV.orgTab='checkin';evSave();evGo('#/organizer')">📱 QR Check-in</button>
              <button type="button" class="btn btn-sm" onclick="EV.orgEventId='${evEsc(e.id)}';EV.orgTab='orders';evSave();evGo('#/organizer')">👥 Участники</button>
              <button type="button" class="btn btn-sm" onclick="window._evMgmtSub='packages';evGo('#/organizer/manage/${evEsc(e.id)}')">💼 Пакеты (${(e.packages||[]).length})</button>
            </div>
          </section>`;
        })() : ""}
        ${evRenderTicketWidget(e)}
        ${(e.partnerOrgIds || []).length ? `<section class="card stack-sm">
          <h3>Партнёры и экспоненты (${e.partnerOrgIds.length})</h3>
          ${e.partnerOrgIds.map(oid => {
            const po = EV_ORGS[oid]; if (!po) return "";
            return `<a href="proto/?v=rso11#/companies/${po.id}" class="comp-mini" style="color:var(--ink)"><div class="flex"><span class="ev-org-dot" style="background:${po.color}">${evEsc(po.name.slice(0,2).toUpperCase())}</span><div><b>${evEsc(po.name)}</b><div class="small">${evEsc(po.city)}</div></div></div><span class="small">→</span></a>`;
          }).join("")}
        </section>` : ""}
      </div>
    </div>
  </div>`;
}

function evRefundOrder(ordId) {
  const ord = EV.orders.find(o => o.id === ordId); if (!ord || ord.status === "REFUNDED") return;
  ord.status = "REFUNDED";
  const e = evById(ord.eventId);
  if (e) {
    const t = e.tiers.find(x => x.id === ord.tierId);
    if (t) t.sold = Math.max(0, t.sold - ord.qty);
  }
  EV.auditLog.unshift({ ts: "25.12.2026 23:10", actor: ord.attendeeName, action: `Оформлен возврат билета ${ord.ticketCode}, квота возвращена в продажу` });
  evSave(); evToast(`Возврат ${ord.ticketCode} оформлен, места вернулись в квоту`); evRender();
}

function evRenderMyTicketsPage() {
  const orders = EV.orders;
  return `<div class="stack">
    <section class="cat-hero">
      <div><h1>Мои билеты и регистрации</h1><p>Электронные QR-билеты, счета юрлицам, закрывающие документы (ЭДО), добавление в календарь и возвраты.</p></div>
      <a class="btn btn-red btn-sm" href="#/catalog">Найти ещё мероприятие →</a>
    </section>
    ${orders.length ? `<div class="stack-sm">${orders.map(o => {
      const e = evById(o.eventId) || EV.events[0];
      const st = evOrderStatusMeta(o.status);
      return `<article class="qr-pass ${o.status==="REFUNDED"?"is-refunded":""}">
        <div class="stack-sm" style="gap:6px">
          <div class="flex"><span class="badge ${st.cls}">${evEsc(st.lbl)}</span><span class="badge">${evEsc(o.ticketCode)}</span>${o.checkedInAt?`<span class="badge b-ok">✓ Прошёл вход ${evEsc(o.checkedInAt)}</span>`:""}</div>
          <a href="#/event/${evEsc(e.id)}" style="font-size:17px;font-weight:800;color:var(--ink)">${evEsc(e.title)}</a>
          <div class="small">📅 ${evEsc(e.dateLabel)} · 📍 ${evEsc(e.city)} · ${evEsc(o.tierName)}</div>
          <div class="small">Участник: <b>${evEsc(o.attendeeName)}</b> (${evEsc(o.attendeeEmail)}) · Плательщик: <b>${evEsc(o.payerName)}</b> · <b class="num">${evFmtRub(o.totalRub)}</b></div>
          <div class="flex" style="margin-top:4px">
            <button type="button" class="btn btn-sm" onclick="evDownloadIcs('${evEsc(e.id)}')">📅 .ics</button>
            ${o.payerType==="ORG_INVOICE" ? `<button type="button" class="btn btn-sm" onclick="evToast('Демо: сформирован PDF-счёт и договор-оферта для бухгалтерии')">📄 Счёт / УПД</button>` : ""}
            ${o.status !== "REFUNDED" ? `<button type="button" class="btn btn-sm btn-outline-danger" onclick="evRefundOrder('${evEsc(o.id)}')">Оформить возврат</button>` : ""}
          </div>
        </div>
        <div style="text-align:center">
          <div class="qr-svg-box">${o.status==="REFUNDED" ? `<span class="small" style="font-weight:700;color:var(--err)">АННУЛИРОВАН</span>` : evQrSvg(o.ticketCode)}</div>
          <div class="small" style="margin-top:4px;font-family:monospace">${evEsc(o.ticketCode)}</div>
        </div>
      </article>`;
    }).join("")}</div>` : `<div class="card">У вас пока нет зарегистрированных билетов.</div>`}
  </div>`;
}
