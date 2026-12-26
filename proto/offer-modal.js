// Shared Offer create / edit / reject modals — strictly aligned to RSO-D04 $7
function openOfferModal(editId, fromAdmin) {
  const existing = editId ? S.user.offers.find(x => x.id === editId) : null;
  const k = existing ? (existing.kind === "expert_offer" ? "service_product" : existing.kind) : "service_product";
  const fmtCode = existing ? (existing.offerFormatCode || (window.RSO_D04 ? RSO_D04.conditionCode( existing.format) : "")) : "";
  window._offCtx = { kind:k, editId: editId || null, fromAdmin: !!fromAdmin };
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
  const showSpecs = RSO_D04.hasSpecs(k);
  const showRestr = R && R.hasBrandRestrictions ? R.hasBrandRestrictions(k) : k === "sponsor_inventory";
  const kinds = (existing && existing.ownerType === "ORG")
    ? (R && R.offerKindCodes ? R.offerKindCodes() : RSO_D04.byDict("PublicationType").filter(t=>t.code!=="expert_offer").map(t=>t.code))
    : ((R && R.userOfferKinds) ? R.userOfferKinds() : ["service_product", "sponsor_inventory", "project_initiative", "funding", "investment_deal"]);

  openM(existing ? "Редактировать предложение" : "Новое предложение", `
    ${!fromAdmin ? `<div class="notice notice-warn"><b>Публикация через модерацию:</b> после отправки статус станет <b>«На проверке»</b>, а после одобрения предложение появится в каталоге и профиле.</div>` : `<div class="notice">Правка от имени администратора записывается в журнал.</div>`}
    ${existing && existing.needsTypeReview ? `<div class="notice">В старом предложении требуется уточнение. Проверьте тип и условия перед публикацией.</div>` : ""}
    <div class="grid-2">
      <div class="field"><label>Что вы предлагаете?</label>
        <select id="mo-kind" onchange="updateOfferModalD04()">
          ${R.typeOptions("PublicationType",kinds,k)}
        </select>
      </div>
      <div class="field"><label><span id="mo-field">${esc(R.getItem("PublicationType",k).field)}</span></label>
        <select id="mo-fmt" onchange="$('mo-help').textContent=RSO_D04.condition(this.value)?.desc||RSO_D04.getItem('PublicationType',$('mo-kind').value).desc"><option value="">Выберите вариант</option>${fmtOptionsHtml(k, fmtCode)}</select><small id="mo-help">${esc(R.getItem("PublicationType",k).offerLabel)}</small>
      </div>
    </div>
    <div class="field"><label>Название*</label><input type="text" id="mo-title" value="${esc(existing ? existing.title : "")}" placeholder="${esc(R.getItem("PublicationType",k).example)}"></div>
    <div class="field"><label>Краткий текст (на обложке и в каталоге)</label><textarea id="mo-short-desc" rows="2" maxlength="220" placeholder="1–2 коротких предложения поверх фотографии">${esc(existing ? (existing.shortDesc || "") : "")}</textarea></div>
    <div class="field"><label>Полное описание*</label><textarea id="mo-desc" placeholder="${esc(R.getItem("PublicationType",k).prompt)}">${esc(existing ? existing.desc : "")}</textarea></div>
    <div class="grid-2">
      <div class="field"><label>Стоимость / условия</label><input type="text" id="mo-price" value="${esc(existing ? existing.price : "")}" placeholder="от 100 000 ₽ / бартер"></div>
      <div class="field"><label>Формат / география</label><input type="text" id="mo-mode" value="${esc(existing ? existing.mode : "")}" placeholder="На месте · Москва"></div>
    </div>
    ${fromAdmin?"":`<details id="mo-more"><summary style="cursor:pointer;font-weight:600">Товары, услуги, спорт и получатели · по желанию</summary>`}
    <div id="mo-cats-wrap" class="field" style="display:${R&&R.hasCategory?R.hasCategory(k)?"grid":"none":"grid"}"><label id="mo-cats-lbl">${k==="goods"?"Товары (необязательно, до 5)":"Услуги (необязательно, до 5)"}</label>${refOther("Category")}
      <div id="mo-cats-chips" class="chips">${(R&&R.categoriesForType?R.categoriesForType(k):(R?R.byDict("Category"):[])).map(c=>`<label class="chip chip-btn"><input type="checkbox" name="mo-cat" value="${esc(c.code)}" ${existing&&((existing.categoryCodes||[]).includes(c.code)||(existing.segments||[]).includes(c.name))?"checked":""}>${esc(c.name)}</label>`).join("")}</div>
    </div>
    <div id="mo-specs-wrap" class="field" style="display:${showSpecs?"grid":"none"}"><label>Специализации (до 3)</label>${refOther("Specialization")}
      <div class="chips">${(R?R.byDict("Specialization"):[]).map(s=>`<label class="chip chip-btn"><input type="checkbox" name="mo-spec" value="${esc(s.code)}" ${existing&&((existing.specializationCodes||[]).includes(s.code)||(existing.specs||[]).includes(s.name))?"checked":""}>${esc(s.name)}</label>`).join("")}</div>
    </div>
    <div class="field"><label>Направления спорта (необязательно, до 7)</label>${refOther("SportDirection")}
      <div class="chips">${(R?R.byDict("SportDirection"):[]).map(dr=>`<label class="chip chip-btn"><input type="checkbox" name="mo-dir" value="${esc(dr.code)}" ${existing&&(existing.directionCodes||[]).includes(dr.code)?"checked":""}>${esc(dr.name)}</label>`).join("")}</div>
    </div>
    <div class="field"><label>Виды спорта (необязательно, до 15 или «Все виды спорта»)</label>${refOther("Sport")}
      <div class="chips"><label class="chip chip-btn"><input type="checkbox" id="mo-sp-all" ${existing&&existing.sportScope==="ALL"?"checked":""} onchange="if(this.checked)document.querySelectorAll('input[name=mo-sp]').forEach(x=>x.checked=false)">Все виды спорта</label></div>
      <div class="chips" style="max-height:110px;overflow:auto;margin-top:4px">${(R?R.byDict("Sport"):[]).map(sp=>`<label class="chip chip-btn"><input type="checkbox" name="mo-sp" value="${esc(sp.code)}" ${existing&&(existing.sportCodes||[]).includes(sp.code)?"checked":""} onchange="if(this.checked){const a=document.getElementById('mo-sp-all');if(a)a.checked=false;}">${esc(sp.name)}</label>`).join("")}</div>
    </div>
    <div id="mo-aud-wrap" class="field" style="display:${R&&R.hasAudience?R.hasAudience(k)?"grid":"none":"grid"}"><label>Для кого (типы организаций и частные лица)</label>${refOther("OrgType")}
      <div class="chips">${[...(R?R.byDict("OrgType").filter(x=>x.code!=="other").map(x=>x.name):[]),"Частные лица"].map(nm => `<label class="chip chip-btn"><input type="checkbox" name="mo-aud" value="${esc(nm)}" ${aud.includes(nm)?"checked":""}>${esc(nm)}</label>`).join("")}</div>
    </div>
    ${fromAdmin?"":"</details>"}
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
  const cw=$("mo-cats-wrap"), sw=$("mo-specs-wrap");
  if(cw && sw && cw.parentNode===sw.parentNode && k==="expert_offer") cw.parentNode.insertBefore(sw, cw);
}

function updateOfferModalD04() {
  const k = $("mo-kind").value, R = window.RSO_D04;
  if (!k || k === "__OTHER__") return;
  if (R) {
    const dropCond = !!$("mo-fmt").value;
    const dropSpecs = !!document.querySelector('[name="mo-spec"]:checked') && !RSO_D04.hasSpecs(k);
    const dropRestr = (!!document.querySelector('[name="mo-res"]:checked') || $("mo-bpol").value !== "UNSPECIFIED") && !(R.hasBrandRestrictions ? R.hasBrandRestrictions(k) : k === "sponsor_inventory");
    if (dropCond || dropSpecs || dropRestr) {
      const lost = [dropCond && "выбранные условия", dropSpecs && "специализации", dropRestr && "ограничения брендов"].filter(Boolean).join(", ");
      if (!confirm(`При смене типа будут сброшены: ${lost}. Остальные поля сохранятся. Продолжить?`)) {
        $("mo-kind").value = window._offCtx.kind; return;
      }
    }
    window._offCtx.kind=k;
    if(!RSO_D04.hasSpecs(k))document.querySelectorAll('[name="mo-spec"]').forEach(el=>el.checked=false);
    if(!(R.hasBrandRestrictions ? R.hasBrandRestrictions(k) : k === "sponsor_inventory")){
      $("mo-bpol").value="UNSPECIFIED";document.querySelectorAll('[name="mo-res"]').forEach(el=>el.checked=false);
    }
    $("mo-fmt").innerHTML = k === "service_product"
      ? R.serviceSubjectMenu().map(e => e.kind === "group"
          ? `<optgroup label="${esc(e.label)}">${e.items.map(it => `<option value="${esc(it.code)}">${esc(it.name)}</option>`).join("")}</optgroup>`
          : `<option value="${esc(e.item.code)}">${esc(e.item.name)}</option>`).join("")
      : R.formatsFor(k).map(it => `<option value="${esc(it.code)}">${esc(it.name)}</option>`).join("");
  }
  $("mo-fmt").prepend(new Option("Выберите вариант","",false,true));
  $("mo-title").placeholder=R.getItem("PublicationType",k).example;
  $("mo-desc").placeholder=R.getItem("PublicationType",k).prompt;
  $("mo-field").textContent=R.getItem("PublicationType",k).field;
  $("mo-help").textContent=R.getItem("PublicationType",k).offerLabel;
  $("mo-specs-wrap").style.display = RSO_D04.hasSpecs(k) ? "grid" : "none";
  const cw=$("mo-cats-wrap"), sw=$("mo-specs-wrap"), aw=$("mo-aud-wrap"), cl=$("mo-cats-lbl"), cc=$("mo-cats-chips");
  const showCat = R && R.hasCategory ? R.hasCategory(k) : ["goods","service_product"].includes(k);
  if (cw) cw.style.display = showCat ? "grid" : "none";
  if (cl) cl.textContent = k === "goods" ? "Товары (необязательно, до 5)" : "Услуги (необязательно, до 5)";
  if (cc && R && R.categoriesForType) {
    const prevSel = new Set([...document.querySelectorAll('input[name="mo-cat"]:checked')].map(x=>x.value));
    cc.innerHTML = R.categoriesForType(k).map(c=>`<label class="chip chip-btn"><input type="checkbox" name="mo-cat" value="${esc(c.code)}" ${prevSel.has(c.code)?"checked":""}>${esc(c.name)}</label>`).join("");
  }
  if (aw) aw.style.display = (R && R.hasAudience ? R.hasAudience(k) : k !== "expert_offer") ? "grid" : "none";
  if(cw && sw && cw.parentNode===sw.parentNode){
    if(k==="expert_offer") cw.parentNode.insertBefore(sw, cw);
    else cw.parentNode.insertBefore(cw, sw);
  }
  $("mo-restr-wrap").style.display = (R && R.hasBrandRestrictions ? R.hasBrandRestrictions(k) : k === "sponsor_inventory") ? "grid" : "none";
}

function saveOfferModal(targetStatus) {
  const R = window.RSO_D04;
  const title = $("mo-title").value.trim(), shortDesc = ($("mo-short-desc") ? $("mo-short-desc").value : "").trim(), desc = $("mo-desc").value.trim();
  if (!title || !desc) return toast("Заполните название и описание");
  const k = $("mo-kind").value, fmtCode = $("mo-fmt").value;
  if(targetStatus!=="DRAFT" && R.condition(fmtCode)?.group!==k)return toast("Уточните условия предложения");
  const showCat = R && R.hasCategory ? R.hasCategory(k) : ["goods","service_product"].includes(k);
  const catCodes = showCat ? [...document.querySelectorAll('input[name="mo-cat"]:checked')].map(el => el.value) : [];
  if (catCodes.length > 5) return toast("Товары и услуги: можно выбрать не более 5 значений.");
  const specCodes = RSO_D04.hasSpecs(k) ? [...document.querySelectorAll('input[name="mo-spec"]:checked')].map(el => el.value) : [];
  if (specCodes.length > 3) return toast("Специализации: можно выбрать не более 3 значений.");
  const showRestr = R && R.hasBrandRestrictions ? R.hasBrandRestrictions(k) : k === "sponsor_inventory";
  const showAud = R && R.hasAudience ? R.hasAudience(k) : k !== "expert_offer";
  const bpVal = showRestr ? $("mo-bpol").value : "UNSPECIFIED";
  const resCodes = bpVal === "EXCLUDE" ? [...document.querySelectorAll('input[name="mo-res"]:checked')].map(el => el.value) : [];
  const bpCheck = RSO_RULES.validateBrandPolicy(k, bpVal, resCodes);
  if (!bpCheck.ok) return toast(bpCheck.msg);
  const ctx = window._offCtx || {};
  const existing = ctx.editId ? S.user.offers.find(x => x.id === ctx.editId) : null;
  const prior = existing ? R.publicationCodes(existing) : [];
  const unchanged = existing && existing.kind === k && prior[0] === fmtCode;
  if (!unchanged && prior.length > 1 && !confirm("Заменить все условия выбранным условием?")) return;
  const conditions = unchanged ? prior : [fmtCode].filter(Boolean);
  const payload = {
    needsTypeReview: !!(existing && existing.needsTypeReview && !(R && R.validSubject(k, fmtCode))),
    kind: k,
    offerFormatCode: fmtCode,
    offerFormatCodes: conditions,
    format: conditions.map(R.conditionName).join(", "),
    title, shortDesc, desc,
    price: $("mo-price").value.trim() || "по договорённости",
    mode: $("mo-mode").value.trim() || "Онлайн / по договорённости",
    categoryCodes: catCodes,
    segments: catCodes.map(c => R ? R.nameOf("Category", c) : c),
    specializationCodes: specCodes,
    specs: specCodes.map(c => R ? R.nameOf("Specialization", c) : c),
    directionCodes: [...document.querySelectorAll('input[name="mo-dir"]:checked')].map(el => el.value),
    sportScope: (document.getElementById('mo-sp-all') && document.getElementById('mo-sp-all').checked) ? "ALL" : (document.querySelectorAll('input[name="mo-sp"]:checked').length ? "SELECTED" : "UNSPECIFIED"),
    sportCodes: (document.getElementById('mo-sp-all') && document.getElementById('mo-sp-all').checked) ? [] : [...document.querySelectorAll('input[name="mo-sp"]:checked')].map(el => el.value),
    audienceCodes: showAud ? RSO_D04.recipientCodes([...document.querySelectorAll('input[name="mo-aud"]:checked')].map(el => el.value)) : [],
    audience: showAud ? [...document.querySelectorAll('input[name="mo-aud"]:checked')].map(el => el.value) : [],
    brandPolicy: bpCheck.policy,
    brandRestrictionCodes: bpCheck.codes,
    restrictions: bpCheck.codes.map(c => R ? R.nameOf("BrandRestriction", c) : c),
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
    <div class="card-soft"><b>${esc(o.title)}</b><div class="small">${esc((window.RSO_D04 ? RSO_D04.nameOf("PublicationType", o.kind) : o.kind))} · ${esc(o.format)}</div></div>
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

function openRequestAdminModal(id) {
  const r = (S.user.requests || []).find(x => x.id === id); if (!r) return;
  openM("Редактировать запрос (Админка)", `
    <div class="notice">Правка от имени администратора записывается в журнал.</div>
    <div class="field"><label>Заголовок*</label><input type="text" id="mr-title" value="${esc(r.title || "")}"></div>
    <div class="field"><label>Краткий текст (на обложке и в каталоге)</label><textarea id="mr-short-desc" rows="2" maxlength="220" placeholder="1–2 коротких предложения для плашки на обложке">${esc(r.shortDesc || "")}</textarea></div>
    <div class="field"><label>Полное описание*</label><textarea id="mr-desc" rows="4">${esc(r.desc || "")}</textarea></div>
    <div class="field"><label>Критерии выбора</label><textarea id="mr-criteria" rows="2">${esc(r.criteria || "")}</textarea></div>
    <div class="grid-2">
      <div class="field"><label>Бюджет / условия</label><input type="text" id="mr-budget" value="${esc(r.budget || "")}" placeholder="по договорённости"></div>
      <div class="field"><label>Приём откликов до</label><input type="date" id="mr-deadline" value="${esc(r.deadline || "")}"></div>
    </div>
    <div class="field"><label>Статус</label>
      <select id="mr-status">
        ${[["DRAFT","Черновик"],["PENDING_REVIEW","На проверке"],["APPROVED","Опубликовано"],["HIDDEN","Скрыто"],["COMPLETED","Завершено"],["REJECTED","Отклонено"]].map(([k,l])=>`<option value="${k}" ${r.status===k?"selected":""}>${l}</option>`).join("")}
      </select>
    </div>
    <div class="flex">
      <button type="button" class="btn btn-primary" onclick="saveRequestAdminModal('${esc(r.id)}')">Сохранить</button>
      <button type="button" class="btn" onclick="closeM()">Отмена</button>
    </div>`);
}

function saveRequestAdminModal(id) {
  const r = (S.user.requests || []).find(x => x.id === id); if (!r) return;
  const title = ($("mr-title")?.value || "").trim();
  const desc = ($("mr-desc")?.value || "").trim();
  if (!title || !desc) return toast("Заполните заголовок и полное описание");
  r.title = title;
  r.shortDesc = ($("mr-short-desc")?.value || "").trim();
  r.desc = desc;
  r.criteria = ($("mr-criteria")?.value || "").trim();
  r.budget = ($("mr-budget")?.value || "").trim();
  r.deadline = ($("mr-deadline")?.value || "").trim();
  const nextSt = $("mr-status")?.value || r.status;
  if (nextSt !== r.status) { r.status = nextSt; if (nextSt === "APPROVED") r.rejectReason = ""; }
  r.version = (r.version || 1) + 1;
  logAudit("REQ_EDIT", `${title} → ${r.status}`, "Админ");
  closeM(); saveState(); render();
  toast("Запрос обновлён");
}
