// Shared Offer create / edit / reject modals — strictly aligned to RSO-D04 §7
function openOfferModal(editId, fromAdmin) {
  const existing = editId ? S.user.offers.find(x => x.id === editId) : null;
  const k = existing ? existing.kind : "expert_offer";
  const fmtCode = existing ? (existing.offerFormatCode || (window.RSO_D04 ? RSO_D04.codeOf("OfferFormat", existing.format) : "")) : (window.RSO_D04 ? (RSO_D04.formatsFor(k)[0] || {}).code || "" : "");
  window._offCtx = { editId: editId || null, fromAdmin: !!fromAdmin };
  const aud = existing ? (existing.audience || []) : [];
  const bp = existing ? (existing.brandPolicy || "UNSPECIFIED") : "UNSPECIFIED";
  const resCodes = existing ? (existing.brandRestrictionCodes || []) : [];
  const R = window.RSO_D04;

  const fmtOptionsHtml = (kind, selCode) => {
    if (!R) return "";
    if (kind === "service_product") {
      return R.serviceSubjectMenu().map(e => e.kind === "group"
        ? `<optgroup label="${esc(e.label)}">${e.items.map(it => `<option value="${esc(it.code)}" ${selCode===it.code?"selected":""}>${esc(it.name)}</option>`).join("")}</optgroup>`
        : `<option value="${esc(e.item.code)}" ${selCode===e.item.code?"selected":""}>${esc(e.item.name)}</option>`).join("");
    }
    return R.formatsFor(kind).map(it => `<option value="${esc(it.code)}" ${selCode===it.code?"selected":""}>${esc(it.name)}</option>`).join("");
  };
  const showSpecs = k === "expert_offer";
  const showRestr = k === "sponsor_inventory" || k === "expert_offer";
  const showVenue = k === "service_product" && fmtCode === "service_product_venue";
  const kinds = (existing && existing.ownerType === "ORG")
    ? ["service_product", "sponsor_inventory", "project_initiative", "expert_offer", "investment_deal", "franchise"]
    : ["expert_offer", "sponsor_inventory", "project_initiative"];

  openM(existing ? "Редактировать предложение" : "Новое предложение", `
    ${!fromAdmin ? `<div class="notice notice-warn"><b>Публикация через модерацию:</b> после отправки статус станет <b>«На проверке»</b>, а после одобрения предложение появится в каталоге и профиле.</div>` : `<div class="notice">Правка от имени администратора записывается в журнал.</div>`}
    <div class="grid-2">
      <div class="field"><label>Тип предложения</label>
        <select id="mo-kind" onchange="updateOfferModalD04()">
          ${kinds.map(code => `<option value="${code}" ${k===code?"selected":""}>${esc(R ? R.nameOf("OfferKind", code) : code)}</option>`).join("")}
        </select>
      </div>
      <div class="field"><label>${k==="service_product"?"Что предлагаете (7 вариантов)":"Формат предложения"}</label>
        <select id="mo-fmt" onchange="updateOfferModalVenue()">${fmtOptionsHtml(k, fmtCode)}</select>
      </div>
    </div>
    <div id="mo-venue-wrap" class="card-soft stack-sm" style="display:${showVenue?"grid":"none"};padding:10px 12px">
      <div class="small" style="font-weight:700">Параметры площадки</div>
      <div class="grid-2">
        <div class="field"><label>Тип площадки</label><select id="mo-vtype"><option value="">Не указано</option>${(R?R.byDict("VenueType"):[]).map(v=>`<option value="${esc(v.code)}" ${existing&&existing.venueTypeCode===v.code?"selected":""}>${esc(v.name)}</option>`).join("")}</select></div>
        <div class="field"><label>Вместимость (мест)</label><input type="number" id="mo-vcap" min="0" step="1" value="${esc(existing&&existing.venueCapacity!=null?existing.venueCapacity:"")}"></div>
      </div>
      <div class="chips">${(R?R.byDict("VenueAmenity"):[]).map(a=>`<label class="chip chip-btn"><input type="checkbox" name="mo-vamen" value="${esc(a.code)}" ${existing&&(existing.venueAmenities||[]).includes(a.code)?"checked":""}>${esc(a.name)}</label>`).join("")}</div>
    </div>
    <div class="field"><label>Название*</label><input type="text" id="mo-title" value="${esc(existing ? existing.title : "")}" placeholder="Например: Аудит спонсорских пакетов клуба"></div>
    <div class="field"><label>Описание*</label><textarea id="mo-desc" placeholder="Что получит заказчик или партнёр…">${esc(existing ? existing.desc : "")}</textarea></div>
    <div class="grid-2">
      <div class="field"><label>Стоимость / условия</label><input type="text" id="mo-price" value="${esc(existing ? existing.price : "")}" placeholder="от 100 000 ₽ / бартер"></div>
      <div class="field"><label>Формат / география</label><input type="text" id="mo-mode" value="${esc(existing ? existing.mode : "")}" placeholder="На месте · Москва"></div>
    </div>
    <div class="field"><label>Отрасли (необязательно, до 5)</label>
      <div class="chips">${(R?R.byDict("Category"):[]).slice(0,28).map(c=>`<label class="chip chip-btn"><input type="checkbox" name="mo-cat" value="${esc(c.code)}" ${existing&&((existing.categoryCodes||[]).includes(c.code)||(existing.segments||[]).includes(c.name))?"checked":""}>${esc(c.name)}</label>`).join("")}</div>
    </div>
    <div id="mo-specs-wrap" class="field" style="display:${showSpecs?"grid":"none"}"><label>Специализации (только для экспертизы, до 3)</label>
      <div class="chips">${(R?R.byDict("Specialization"):[]).slice(0,42).map(s=>`<label class="chip chip-btn"><input type="checkbox" name="mo-spec" value="${esc(s.code)}" ${existing&&((existing.specializationCodes||[]).includes(s.code)||(existing.specs||[]).includes(s.name))?"checked":""}>${esc(s.name)}</label>`).join("")}</div>
    </div>
    <div class="field"><label>Направления спорта (необязательно, до 9)</label>
      <div class="chips">${(R?R.byDict("SportDirection"):[]).map(dr=>`<label class="chip chip-btn"><input type="checkbox" name="mo-dir" value="${esc(dr.code)}" ${existing&&(existing.directionCodes||[]).includes(dr.code)?"checked":""}>${esc(dr.name)}</label>`).join("")}</div>
    </div>
    <div class="field"><label>Виды спорта (необязательно, до 15 или «Все виды спорта»)</label>
      <div class="chips"><label class="chip chip-btn"><input type="checkbox" id="mo-sp-all" ${existing&&existing.sportScope==="ALL"?"checked":""} onchange="if(this.checked)document.querySelectorAll('input[name=mo-sp]').forEach(x=>x.checked=false)">Все виды спорта</label></div>
      <div class="chips" style="max-height:110px;overflow:auto;margin-top:4px">${(R?R.byDict("Sport"):[]).map(sp=>`<label class="chip chip-btn"><input type="checkbox" name="mo-sp" value="${esc(sp.code)}" ${existing&&(existing.sportCodes||[]).includes(sp.code)?"checked":""} onchange="if(this.checked){const a=document.getElementById('mo-sp-all');if(a)a.checked=false;}">${esc(sp.name)}</label>`).join("")}</div>
    </div>
    <div class="field"><label>Целевая аудитория</label>
      <div class="chips">${(R?R.byDict("TargetAudience"):[]).map(a => `<label class="chip chip-btn"><input type="checkbox" name="mo-aud" value="${esc(a.name)}" ${aud.includes(a.name)?"checked":""}>${esc(a.name)}</label>`).join("")}</div>
    </div>
    <div id="mo-restr-wrap" class="field" style="display:${showRestr?"grid":"none"}"><label>Ограничения по брендам</label>
      <select id="mo-bpol" onchange="document.getElementById('mo-restr-chips').style.display=this.value==='EXCLUDE'?'flex':'none'">
        <option value="UNSPECIFIED" ${bp==="UNSPECIFIED"?"selected":""}>Не указано</option>
        <option value="NONE" ${bp==="NONE"?"selected":""}>Без ограничений</option>
        <option value="EXCLUDE" ${bp==="EXCLUDE"?"selected":""}>Есть ограничения (выбрать 1–5)</option>
      </select>
      <div id="mo-restr-chips" class="chips" style="display:${bp==="EXCLUDE"?"flex":"none"};margin-top:6px">${(R?R.byDict("BrandRestriction"):[]).map(b => `<label class="chip chip-btn"><input type="checkbox" name="mo-res" value="${esc(b.code)}" ${resCodes.includes(b.code)?"checked":""}>${esc(b.name)}</label>`).join("")}</div>
    </div>
    <div class="flex">
      ${fromAdmin
        ? `<button class="btn btn-ok" onclick="saveOfferModal('APPROVED')">Сохранить и опубликовать</button>`
        : `<button class="btn btn-primary" onclick="saveOfferModal('PENDING_REVIEW')">Отправить на модерацию</button>
           <button class="btn" onclick="saveOfferModal('DRAFT')">Сохранить черновик</button>`}
      <button class="btn" onclick="closeM()">Отмена</button>
    </div>`);
}

function updateOfferModalD04() {
  const k = $("mo-kind").value, R = window.RSO_D04;
  if (R) {
    $("mo-fmt").innerHTML = k === "service_product"
      ? R.serviceSubjectMenu().map(e => e.kind === "group"
          ? `<optgroup label="${esc(e.label)}">${e.items.map(it => `<option value="${esc(it.code)}">${esc(it.name)}</option>`).join("")}</optgroup>`
          : `<option value="${esc(e.item.code)}">${esc(e.item.name)}</option>`).join("")
      : R.formatsFor(k).map(it => `<option value="${esc(it.code)}">${esc(it.name)}</option>`).join("");
  }
  $("mo-specs-wrap").style.display = k === "expert_offer" ? "grid" : "none";
  $("mo-restr-wrap").style.display = (k === "sponsor_inventory" || k === "expert_offer") ? "grid" : "none";
  updateOfferModalVenue();
}

function updateOfferModalVenue() {
  const isVenue = $("mo-kind").value === "service_product" && $("mo-fmt").value === "service_product_venue";
  $("mo-venue-wrap").style.display = isVenue ? "grid" : "none";
}

function saveOfferModal(targetStatus) {
  const R = window.RSO_D04;
  const title = $("mo-title").value.trim(), desc = $("mo-desc").value.trim();
  if (!title || !desc) return toast("Заполните название и описание");
  const k = $("mo-kind").value, fmtCode = $("mo-fmt").value;
  const catCodes = [...document.querySelectorAll('input[name="mo-cat"]:checked')].map(el => el.value);
  if (catCodes.length > 5) return toast("Отрасли: можно выбрать не более 5 значений.");
  const specCodes = k === "expert_offer" ? [...document.querySelectorAll('input[name="mo-spec"]:checked')].map(el => el.value) : [];
  if (specCodes.length > 3) return toast("Специализации: можно выбрать не более 3 значений.");
  const bpVal = (k === "sponsor_inventory" || k === "expert_offer") ? $("mo-bpol").value : "UNSPECIFIED";
  const resCodes = bpVal === "EXCLUDE" ? [...document.querySelectorAll('input[name="mo-res"]:checked')].map(el => el.value) : [];
  const bpCheck = RSO_RULES.validateBrandPolicy(k, bpVal, resCodes);
  if (!bpCheck.ok) return toast(bpCheck.msg);
  const isVenue = k === "service_product" && fmtCode === "service_product_venue";
  const vCapRaw = isVenue ? $("mo-vcap").value.trim() : "";
  if (isVenue && vCapRaw && !/^\d+$/.test(vCapRaw)) return toast("Вместимость площадки — целое неотрицательное число.");
  const ctx = window._offCtx || {};
  const payload = {
    kind: k,
    offerFormatCode: fmtCode,
    format: R ? R.nameOf("OfferFormat", fmtCode) : fmtCode,
    title, desc,
    price: $("mo-price").value.trim() || "по договорённости",
    mode: $("mo-mode").value.trim() || "Онлайн / по договорённости",
    categoryCodes: catCodes,
    segments: catCodes.map(c => R ? R.nameOf("Category", c) : c),
    specializationCodes: specCodes,
    specs: specCodes.map(c => R ? R.nameOf("Specialization", c) : c),
    directionCodes: [...document.querySelectorAll('input[name="mo-dir"]:checked')].map(el => el.value),
    sportScope: (document.getElementById('mo-sp-all') && document.getElementById('mo-sp-all').checked) ? "ALL" : (document.querySelectorAll('input[name="mo-sp"]:checked').length ? "SELECTED" : "UNSPECIFIED"),
    sportCodes: (document.getElementById('mo-sp-all') && document.getElementById('mo-sp-all').checked) ? [] : [...document.querySelectorAll('input[name="mo-sp"]:checked')].map(el => el.value),
    audience: [...document.querySelectorAll('input[name="mo-aud"]:checked')].map(el => el.value),
    brandPolicy: bpCheck.policy,
    brandRestrictionCodes: bpCheck.codes,
    restrictions: bpCheck.codes.map(c => R ? R.nameOf("BrandRestriction", c) : c),
    venueTypeCode: isVenue ? $("mo-vtype").value : "",
    venueCapacity: isVenue && vCapRaw !== "" ? Number(vCapRaw) : null,
    venueAmenities: isVenue ? [...document.querySelectorAll('input[name="mo-vamen"]:checked')].map(el => el.value) : [],
    status: targetStatus,
    rejectReason: ""
  };
  if (ctx.editId) {
    const idx = S.user.offers.findIndex(x => x.id === ctx.editId);
    if (idx >= 0) S.user.offers[idx] = { ...S.user.offers[idx], ...payload };
    logAudit("OFFER_EDIT", `${title} → ${targetStatus}`, ctx.fromAdmin ? "Админ" : fullName(S.user));
  } else {
    S.user.offers.unshift({ id: "o" + Date.now(), ownerType: "USER", ownerUserId: S.user.id, createdAt: "2026-12-24", kpis: [], ...payload });
    logAudit("OFFER_CREATE", `${title} → ${targetStatus}`, ctx.fromAdmin ? "Админ" : fullName(S.user));
  }
  closeM(); saveState(); render();
  toast(targetStatus === "PENDING_REVIEW" ? "Отправлено на модерацию" : targetStatus === "APPROVED" ? "Опубликовано" : "Черновик сохранён");
}

function openRejectOfferModal(id) {
  const o = S.user.offers.find(x => x.id === id); if (!o) return;
  openM("Отклонить предложение", `
    <div class="card-soft"><b>${esc(o.title)}</b><div class="small">${esc((window.RSO_D04 ? RSO_D04.nameOf("OfferKind", o.kind) : o.kind))} · ${esc(o.format)}</div></div>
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
  toast(st === "APPROVED" ? "Одобрено — теперь видно в каталоге" : "Снято с публикации");
}

function deleteOffer(id, actor) {
  const o = S.user.offers.find(x => x.id === id); if (!o) return;
  o.status = "DELETED"; o.deletedAt = "2026-12-24";
  logAudit("OFFER_SOFT_DELETE", o.title, actor || "Админ");
  saveState(); render(); toast("Перенесено в «Удалённые»");
}

function openOfferInquiryModal(id) {
  const o = (S.user.offers || []).find(x => x.id === id); if (!o) return;
  const kc = RSO_RULES.OFFER_KIND_COPY[o.kind] || RSO_RULES.OFFER_KIND_COPY.service_product;
  if (S.pvRole === "GUEST") {
    return openM("Войдите, чтобы отправить обращение", `<div class="stack-sm"><div class="notice notice-warn">Чтобы отправить личное обращение по предложению <b>«${esc(o.title)}»</b>, войдите в аккаунт РСО. После входа вы вернётесь на эту страницу.</div><div class="flex"><button type="button" class="btn btn-primary" onclick="S.pvRole='AUTH';saveState();closeM();render();openOfferInquiryModal('${esc(id)}')">Войти (демо)</button><button type="button" class="btn" onclick="closeM()">Закрыть</button></div></div>`);
  }
  const recipient = o.ownerType === "ORG" ? (o.ownerOrgName || "Компания") : fullName(S.user);
  openM(kc.cta, `
    <div class="card-soft">
      <b>${esc(o.title)}</b>
      <div class="small">${esc(o.format)} · ${esc(o.price)}</div>
      <div class="small">Получатель: <b>${esc(recipient)}</b> (личное обращение, не создаёт публичный запрос)</div>
    </div>
    <div class="field"><label>Сообщение*</label><textarea id="inq-msg" rows="4" placeholder="Опишите задачу, сроки и удобный способ связи…"></textarea></div>
    <div class="flex"><button class="btn btn-primary" onclick="sendOfferInquiry('${esc(id)}')">Отправить обращение</button><button class="btn" onclick="closeM()">Отмена</button></div>`);
}

function sendOfferInquiry(id) {
  const msg = ($("inq-msg") ? $("inq-msg").value : "").trim();
  if (!msg) return toast("Напишите сообщение");
  const o = (S.user.offers || []).find(x => x.id === id); if (!o) return;
  S.inquiries = Array.isArray(S.inquiries) ? S.inquiries : [];
  S.inquiries.unshift({
    id: "inq-" + Date.now(), targetType: "OFFER", targetId: o.id, targetTitle: o.title,
    fromType: "USER", fromUserId: S.user.id, fromName: fullName(S.user),
    toType: o.ownerType, toOrgId: o.ownerOrgId || null, toUserId: o.ownerUserId || S.user.id,
    toName: o.ownerType === "ORG" ? (o.ownerOrgName || "Компания") : fullName(S.user),
    message: msg, status: "OPEN", createdAt: nowStamp()
  });
  logAudit("INQUIRY_CREATE", o.title, fullName(S.user));
  closeM(); saveState(); render();
  toast("Обращение отправлено автору (в разделе «Обращения»)");
}
