// Shared Offer create / edit / reject modals (LK -> PENDING_REVIEW; Admin -> APPROVED/REJECTED)
function openOfferModal(editId, fromAdmin) {
  const existing = editId ? S.user.offers.find(x => x.id === editId) : null;
  const k = existing ? existing.kind : "expert_offer";
  window._offCtx = { editId: editId || null, fromAdmin: !!fromAdmin };
  const fmts = OFFER_DICTS.offerFormats[k];
  const aud = existing ? (existing.audience || []) : ["Бизнес / бренды / спонсоры"];
  const res = existing ? (existing.restrictions || []) : ["Без ограничений"];

  openM(existing ? "Редактировать предложение (Offer)" : "Новое предложение (Offer)", `
    ${!fromAdmin ? `<div class="notice notice-warn"><b>Публикация через модерацию:</b> создавать может любой зарегистрированный пользователь. После отправки статус станет <b>«На модерации»</b>, а после одобрения админом предложение появится на <code>/people/${esc(S.user.handle)}</code>.</div>` : `<div class="notice">Создание/правка от имени админа — записывается в <code>AuditLog</code>.</div>`}
    <div class="grid-2">
      <div class="field"><label>Тип предложения (3 типа для человека)</label>
        <select id="mo-kind" onchange="updateOfferFmtSelect()">
          <option value="expert_offer" ${k==="expert_offer"?"selected":""}>Экспертиза и услуги (expert_offer)</option>
          <option value="sponsor_inventory" ${k==="sponsor_inventory"?"selected":""}>Рекламный / спонсорский инвентарь</option>
          <option value="project_initiative" ${k==="project_initiative"?"selected":""}>Проект / инициатива (НКО)</option>
        </select>
      </div>
      <div class="field"><label>Формат (OfferFormat)</label>
        <select id="mo-fmt">${fmts.map(x => `<option ${existing && existing.format===x ? "selected" : ""}>${esc(x)}</option>`).join("")}</select>
      </div>
    </div>
    <div class="field"><label>Название*</label><input type="text" id="mo-title" value="${esc(existing ? existing.title : "")}" placeholder="Например: Аудит спонсорских пакетов клуба"></div>
    <div class="field"><label>Описание*</label><textarea id="mo-desc" placeholder="Что получит заказчик / партнёр…">${esc(existing ? existing.desc : "")}</textarea></div>
    <div class="grid-2">
      <div class="field"><label>Стоимость / условия</label><input type="text" id="mo-price" value="${esc(existing ? existing.price : "")}" placeholder="от 100 000 ₽ / бартер"></div>
      <div class="field"><label>Формат / география</label><input type="text" id="mo-mode" value="${esc(existing ? existing.mode : "")}" placeholder="Офлайн РФ / онлайн"></div>
    </div>
    <div class="field"><label>Целевая аудитория (TargetAudience)</label>
      <div class="chips">${OFFER_DICTS.targetAudiences.map(a => `<label class="chip chip-btn"><input type="checkbox" name="mo-aud" value="${esc(a)}" ${aud.includes(a)?"checked":""}>${esc(a)}</label>`).join("")}</div>
    </div>
    <div class="field"><label>Ограничения брендов (BrandRestriction)</label>
      <div class="chips">${OFFER_DICTS.brandRestrictions.map(b => `<label class="chip chip-btn"><input type="checkbox" name="mo-res" value="${esc(b)}" ${res.includes(b)?"checked":""}>${esc(b)}</label>`).join("")}</div>
    </div>
    <div class="flex">
      ${fromAdmin
        ? `<button class="btn btn-ok" onclick="saveOfferModal('APPROVED')">Сохранить и опубликовать</button>`
        : `<button class="btn btn-primary" onclick="saveOfferModal('PENDING_REVIEW')">Отправить на модерацию</button>
           <button class="btn" onclick="saveOfferModal('DRAFT')">Сохранить черновик</button>`}
      <button class="btn" onclick="closeM()">Отмена</button>
    </div>`);
}

function updateOfferFmtSelect() {
  const k = $("mo-kind").value;
  $("mo-fmt").innerHTML = OFFER_DICTS.offerFormats[k].map(x => `<option>${esc(x)}</option>`).join("");
}

function saveOfferModal(targetStatus) {
  const title = $("mo-title").value.trim(), desc = $("mo-desc").value.trim();
  if (!title || !desc) return toast("Заполните название и описание");
  const ctx = window._offCtx || {};
  const payload = {
    kind: $("mo-kind").value,
    format: $("mo-fmt").value,
    title, desc,
    price: $("mo-price").value.trim() || "по договорённости",
    mode: $("mo-mode").value.trim() || "Онлайн / по договорённости",
    audience: [...document.querySelectorAll('input[name="mo-aud"]:checked')].map(el => el.value),
    restrictions: [...document.querySelectorAll('input[name="mo-res"]:checked')].map(el => el.value),
    status: targetStatus,
    rejectReason: ""
  };
  if (ctx.editId) {
    const idx = S.user.offers.findIndex(x => x.id === ctx.editId);
    if (idx >= 0) S.user.offers[idx] = { ...S.user.offers[idx], ...payload };
    logAudit("OFFER_EDIT", `${title} → ${targetStatus}`, ctx.fromAdmin ? "Админ" : fullName(S.user));
  } else {
    S.user.offers.unshift({ id: "o" + Date.now(), createdAt: "24.12.2026", kpis: [], ...payload });
    logAudit("OFFER_CREATE", `${title} → ${targetStatus}`, ctx.fromAdmin ? "Админ" : fullName(S.user));
  }
  closeM(); saveState(); render();
  toast(targetStatus === "PENDING_REVIEW" ? "Отправлено на модерацию (видно в разделе «Модерация»)" : targetStatus === "APPROVED" ? "Опубликовано на /people" : "Черновик сохранён");
}

function openRejectOfferModal(id) {
  const o = S.user.offers.find(x => x.id === id); if (!o) return;
  openM("Отклонить предложение", `
    <div class="card-soft"><b>${esc(o.title)}</b><div class="small">${esc(OFFER_DICTS.offerKindMeta[o.kind].lbl)} · ${esc(o.format)}</div></div>
    <div class="field"><label>Причина отклонения (увидит пользователь в ЛК)*</label>
      <textarea id="rej-reason" placeholder="Например: уточните условия или уберите внешние ссылки на оплату…"></textarea>
    </div>
    <div class="flex">
      <button class="btn btn-red" onclick="confirmRejectOffer('${esc(id)}')">Отклонить</button>
      <button class="btn" onclick="closeM()">Отмена</button>
    </div>`);
}

function confirmRejectOffer(id) {
  const r = ($("rej-reason").value || "").trim() || "Требуется доработка по правилам платформы";
  const o = S.user.offers.find(x => x.id === id); if (!o) return;
  o.status = "REJECTED"; o.rejectReason = r;
  logAudit("OFFER_REJECT", `${o.title}: ${r}`, "Админ");
  closeM(); saveState(); render(); toast("Предложение отклонено с причиной");
}

function setOfferStatus(id, st) {
  const o = S.user.offers.find(x => x.id === id); if (!o) return;
  o.status = st; if (st === "APPROVED") o.rejectReason = "";
  logAudit("OFFER_STATUS", `${o.title} → ${st}`, "Админ");
  saveState(); render();
  toast(st === "APPROVED" ? "Одобрено — теперь видно на /people" : "Снято с публикации");
}

function deleteOffer(id, actor) {
  const o = S.user.offers.find(x => x.id === id); if (!o) return;
  o.status = "DELETED"; o.deletedAt = "24.12.2026";
  logAudit("OFFER_SOFT_DELETE", o.title, actor || "Админ");
  saveState(); render(); toast("Перенесено в «Удалённые»");
}

function openOfferInquiryModal(id) {
  const o = (S.user.offers || []).find(x => x.id === id); if (!o) return;
  const kc = RSO_RULES.OFFER_KIND_COPY[o.kind] || RSO_RULES.OFFER_KIND_COPY.service_product;
  const recipient = o.ownerType === "ORG" ? (o.ownerOrgName || "Компания") : fullName(S.user);
  openM(kc.cta, `
    <div class="card-soft">
      <b>${esc(o.title)}</b>
      <div class="small">${esc(o.format)} · ${esc(o.price)}</div>
      <div class="small" style="margin-top:4px">Кому: <b>${esc(recipient)}</b></div>
    </div>
    ${S.pvRole === "GUEST"
      ? `<div class="notice notice-warn">Чтобы отправить обращение, войдите в аккаунт на платформе.</div>
         <div class="flex"><button type="button" class="btn btn-primary" onclick="S.pvRole='AUTH';closeM();render();openOfferInquiryModal('${esc(o.id)}')">Войти (демо)</button><button type="button" class="btn" onclick="closeM()">Закрыть</button></div>`
      : `<div class="field"><label>От кого</label><input type="text" value="${esc(fullName(S.user))}" disabled></div>
         <div class="field"><label>Сообщение и задача *</label><textarea id="inq-msg" placeholder="Опишите объём, сроки и удобный способ связи…"></textarea></div>
         <div class="small">Создаётся личное обращение. В общем каталоге запросов оно не публикуется.</div>
         <div class="flex"><button type="button" class="btn btn-primary" id="inq-send-btn" onclick="submitOfferInquiry('${esc(o.id)}')">Отправить обращение</button><button type="button" class="btn" onclick="closeM()">Отмена</button></div>`}`);
}

function submitOfferInquiry(offerId) {
  const o = (S.user.offers || []).find(x => x.id === offerId); if (!o) return;
  const msg = ($("inq-msg").value || "").trim();
  if (!msg) return toast("Опишите задачу или вопрос");
  const btn = $("inq-send-btn"); if (btn) btn.disabled = true;
  if (!Array.isArray(S.inquiries)) S.inquiries = [];
  const toName = o.ownerType === "ORG" ? (o.ownerOrgName || "Компания") : fullName(S.user);
  S.inquiries.unshift({
    id: "inq-" + Date.now(), targetType: "OFFER", targetId: o.id, targetTitle: o.title,
    fromType: "USER", fromUserId: S.user.id, fromName: fullName(S.user),
    toType: o.ownerType, toOrgId: o.ownerOrgId || null, toUserId: o.ownerUserId || null, toName,
    message: msg, status: "OPEN", createdAt: nowStamp()
  });
  pushNotification(`Новое обращение по «${o.title}»`, msg.slice(0, 90), `#/offers/${o.id}`, "INQUIRY");
  logAudit("Обращение по предложению", `${o.title} → ${toName}`, fullName(S.user));
  closeM();
  toast("Обращение отправлено. История сохранена в переписке.");
}
