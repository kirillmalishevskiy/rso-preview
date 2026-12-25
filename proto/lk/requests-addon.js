// Purpose-built "Мои запросы" (Request) tab: fast 2-tab buyer modal grounded in live /admin/procurements & /reception
(function () {
  const C = window.RSO_OFFER_CFG;
  const REQ_KIND_LIST = Object.keys(C.REQ_TYPES);
  const RESP_OPTS = (window.RSO_D04 ? RSO_D04.byDict("AccessRule").map(x => x.name) : ["Любой авторизованный пользователь", "Только представитель компании", "Представитель компании или подтверждённый эксперт"]);

  function loadShared() {
    try {
      const raw = localStorage.getItem(C.KEY);
      if (raw) { const p = RSO_D04.normalizeRoles(JSON.parse(raw)); if (p && p.user && Array.isArray(p.user.requests)) return p; }
    } catch (e) {}
    return { schemaVersion: 11, version: 1, user: { id: 4082, offers: JSON.parse(JSON.stringify(C.DEFAULT_OFFERS)), requests: JSON.parse(JSON.stringify(C.DEFAULT_REQUESTS)), audit: [] }, notifications: [], responses: [], inquiries: [], deletedOrgIds: [] };
  }
  function saveShared(data) {
    try {
      data.schemaVersion = 11; data.version = (data.version || 0) + 1;
      data.productServiceVersion=8; localStorage.setItem(C.KEY, JSON.stringify(data));
      return true;
    } catch (e) { if (typeof toast === "function") toast("Не удалось сохранить изменения в браузере."); return false; }
  }
  function getReqs() { return loadShared().user.requests; }
  function getUserOrgs() {
    return (typeof S !== "undefined" && Array.isArray(S.orgs) )
      ? S.orgs.filter(o => o.role).map(o => ({ id: o.id, name: String(o.name || "").replace(/\s*\(Компания [А-Я]\)\s*/g, "").trim() || o.name }))
      : [];
  }
  function updateReqs(mutator, action, detail) {
    const data = loadShared(); if (!Array.isArray(data.user.requests)) data.user.requests = [];
    mutator(data.user.requests);
    if (action && Array.isArray(data.user.audit)) {
      const d = new Date(), p = n => String(n).padStart(2, "0");
      data.user.audit.unshift({ ts: `${p(d.getDate())}.${p(d.getMonth()+1)}.${d.getFullYear()} ${p(d.getHours())}:${p(d.getMinutes())}`, actor: `${S.user.firstName} ${S.user.lastName}`.trim(), action, detail });
    }
    saveShared(data); updateSbReq();
  }
  function updateSbReq() {
    const el = document.getElementById("sb-requests");
    if (el) el.textContent = String(getReqs().filter(r => r.status !== "DELETED").length);
  }
  function stBadge(st) {
    if (st === "APPROVED") return `<span class="badge b-ok">Опубликовано</span>`;
    if (st === "PENDING_REVIEW") return `<span class="badge b-warn">На проверке</span>`;
    if (st === "REJECTED") return `<span class="badge b-err">Отклонено</span>`;
    if (st === "HIDDEN") return `<span class="badge">Скрыто</span>`;
    if (st === "DELETED") return `<span class="badge">Удалено</span>`;
    return `<span class="badge b-info">Черновик</span>`;
  }
  function normReqMedia(m) {
    m = m || {};
    const files = Array.isArray(m.files) ? [...m.files] : (m.docName ? [{ name: m.docName, size: m.docSize || "PDF" }] : []);
    const photos = Array.isArray(m.photos) ? [...m.photos] : (m.photo ? [{ name: "Обложка", data: m.photo }] : []);
    return { files, photos, refUrl: m.refUrl || "" };
  }
  function thumbHtml(r, rm, clickAttr) {
    const nm = normReqMedia(r.media), rawPh = nm.photos[0] && nm.photos[0].data;
    const firstPhoto = rawPh ? (rawPh.startsWith("img/") ? "../" + rawPh : rawPh) : "";
    const inner = firstPhoto ? `<img src="${esc(firstPhoto)}" alt="">` : `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="${rm.color}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${rm.svg}</svg>`;
    return `<button type="button" class="off-thumb" ${clickAttr||""} title="Открыть подробности" style="background:${firstPhoto?"#fff":rm.tint};border-color:${firstPhoto?"var(--line)":rm.color+"30"}">${inner}</button>`;
  }
  function actionButtons(r, closeFirst) {
    const cf = closeFirst ? "closeModal();" : "", id = esc(r.id);
    if (r.status === "DELETED") return `<button type="button" class="off-btn prim" onclick="${cf}restoreLkReq('${id}')">♻️ Восстановить</button>`;
    const openLink = `<a class="off-btn" style="text-decoration:none" href="../index.html#/requests/${id}" target="_blank" rel="noopener">↗️ Открыть страницу</a>`;
    if (r.status === "COMPLETED") return `${openLink}<span class="badge">✅ Приём закрыт</span><button type="button" class="off-btn dang" style="margin-left:auto" onclick="${cf}deleteLkReq('${id}')">🗑️ Удалить</button>`;
    const statusAct = r.status === "APPROVED"
      ? `<button type="button" class="off-btn" onclick="if(confirm('Закрыть приём откликов? Это не подтверждает сделку.')) {${cf}setLkReqStatus('${id}','COMPLETED')}">✅ Завершить приём</button><button type="button" class="off-btn" onclick="${cf}setLkReqStatus('${id}','HIDDEN')">👁️ Скрыть</button>`
      : r.status === "HIDDEN"
      ? `<button type="button" class="off-btn prim" onclick="${cf}setLkReqStatus('${id}','APPROVED')">🚀 Показать</button>`
      : r.status === "PENDING_REVIEW"
      ? `<button type="button" class="off-btn" onclick="${cf}setLkReqStatus('${id}','DRAFT')">↩️ Отозвать</button>`
      : `<button type="button" class="off-btn prim" onclick="${cf}setLkReqStatus('${id}','PENDING_REVIEW')">📤 На проверку</button>`;
    return `${openLink}<button type="button" class="off-btn" onclick="openLkReqModal('${id}')">✏️ Править</button>${statusAct}<button type="button" class="off-btn dang" style="margin-left:auto" onclick="${cf}deleteLkReq('${id}')">🗑️ Удалить</button>`;
  }

  window._lkReqFilter = "APPROVED";
  window._lkReqOwner = "ALL";

  window.renderProfileRequests = function () {
    const all = getReqs(), of = window._lkReqOwner;
    const byOwner = of === "ALL" ? all : all.filter(r => (r.ownerType || "USER") === of);
    const cnt = fn => byOwner.filter(fn).length, f = window._lkReqFilter;
    const list = f === "ALL" ? byOwner.filter(r => r.status !== "DELETED") : f === "DRAFTS" ? byOwner.filter(r => r.status === "DRAFT" || r.status === "REJECTED") : byOwner.filter(r => r.status === f);

    return `<div class="card stack">
      <div class="row">
        <div><h2 style="margin:0">Мои запросы</h2><div class="small" style="margin-top:2px">По умолчанию показаны только активные (опубликованные). Остальные — по вкладкам ниже.</div></div>
        <button type="button" class="btn btn-primary" onclick="openLkReqModal(null)">+ Создать запрос</button>
      </div>
      <div class="row" style="gap:8px;padding:8px 10px;background:var(--fill);border:1px solid var(--line);border-radius:12px">
        <div class="flex" style="gap:5px">${[["APPROVED", `Активные (${cnt(r=>r.status==="APPROVED")})`], ["PENDING_REVIEW", `На проверке (${cnt(r=>r.status==="PENDING_REVIEW")})`], ["DRAFTS", `Черновики (${cnt(r=>r.status==="DRAFT"||r.status==="REJECTED")})`], ["COMPLETED", `Завершённые (${cnt(r=>r.status==="COMPLETED")})`], ["HIDDEN", `Скрытые (${cnt(r=>r.status==="HIDDEN")})`], ["ALL", `Все (${cnt(r=>r.status!=="DELETED")})`]].map(([k, l]) => `<button type="button" class="chip ${f===k?"sel":""}" onclick="window._lkReqFilter='${k}';render()">${l}</button>`).join("")}</div>
        <div class="flex" style="gap:5px">${[["ALL", "Все"], ["USER", "Личное"], ["ORG", "Компании"]].map(([k, l]) => `<button type="button" class="chip ${of===k?"sel":""}" onclick="window._lkReqOwner='${k}';render()">${l}</button>`).join("")}<button type="button" class="chip ${f==="DELETED"?"sel":""}" onclick="window._lkReqFilter='${f==="DELETED"?"APPROVED":"DELETED"}';render()">Удалённые (${cnt(r=>r.status==="DELETED")})</button></div>
      </div>
      ${list.length ? `<div class="off-list">${list.map(r => {
        const rm = C.REQ_TYPES[r.reqType] || C.REQ_TYPES.service_product;
        const isOrg = r.ownerType === "ORG", isDel = r.status === "DELETED", isHid = r.status === "HIDDEN";
        const nm = normReqMedia(r.media);
        return `<div class="off-row ${isDel||isHid?"is-muted":""}" style="border-left-color:${isDel?"#cbd5e1":rm.color}">
          <div class="off-body">
            <div class="off-top">
              <div class="flex" style="gap:6px"><span class="off-tag" style="${isOrg?"background:#e8eefc;color:var(--navy);border-color:#c7d7fb":""}">${isOrg ? esc(r.ownerOrgName) : "Личное"}</span><span class="badge ${rm.badge}" style="padding:1px 7px;font-size:11px">${esc(rm.lbl)}</span>${r.deadline?`<span class="small">${esc(C.fmtDateRu(r.deadline))}</span>`:""}</div>
              <div class="flex" style="gap:8px"><span class="off-price">${esc(r.budget)}</span>${stBadge(r.status)}</div>
            </div>
            <button type="button" class="off-title-btn" title="Редактировать запрос" onclick="openLkReqModal('${esc(r.id)}')">${esc(r.title)}</button>
            <div class="off-desc">${esc(r.desc || "")}</div>
            ${r.rejectReason ? `<div class="notice notice-err" style="padding:5px 9px;font-size:12px"><b>Правки:</b> ${esc(r.rejectReason)}</div>` : ""}
            <div class="off-meta" style="margin-top:2px">
              <span class="off-tag seg">Откликов: ${r.responsesCnt || 0}</span>
              ${(r.segments||[]).slice(0,1).map(x=>`<span class="off-tag">${esc(x)}</span>`).join("")}
              ${nm.files.length ? `<span class="off-tag">Файлы: ${nm.files.length}</span>` : ""}
              ${nm.photos.length ? `<span class="off-tag">Фото: ${nm.photos.length}</span>` : ""}
              ${r.mode ? `<span class="small">${esc(r.mode)}</span>` : ""}
            </div>
            <div class="off-acts" style="width:100%;padding-top:8px;margin-top:4px;border-top:1px solid #f1f5f9">${actionButtons(r, false)}</div>
          </div>
        </div>`;
      }).join("")}</div>` : `<div class="notice notice-info">В этом разделе запросов пока нет.</div>`}
    </div>`;
  };

  window.openLkReqViewModal = function (id) {
    const r = getReqs().find(x => x.id === id); if (!r) return;
    const rm = C.REQ_TYPES[r.reqType] || C.REQ_TYPES.service_product, isOrg = r.ownerType === "ORG", nm = normReqMedia(r.media);
    openM(r.title, `<div class="stack">
      <div class="flex" style="gap:8px"><span class="off-tag" style="${isOrg?"background:#e8eefc;color:var(--navy);border-color:#c7d7fb":""}">${isOrg ? `Компания · ${esc(r.ownerOrgName)}` : "Личный запрос"}</span><span class="badge ${rm.badge}">${esc(rm.lbl)}</span>${stBadge(r.status)}</div>
      <div style="font-size:14px;line-height:1.5;color:#1e293b">${esc(r.desc || "")}</div>
      ${nm.photos.length ? `<div class="flex" style="gap:8px">${nm.photos.map(p=>`<img src="${esc(p.data)}" alt="" style="width:110px;height:78px;object-fit:cover;border-radius:10px;border:1px solid var(--line)">`).join("")}</div>` : ""}
      ${r.rejectReason ? `<div class="notice notice-err"><b>Нужны правки:</b> ${esc(r.rejectReason)}</div>` : ""}
      <div class="off-info-kv">
        <span class="small">Условия</span><b>${esc(r.budget || "по договорённости")}</b>
        ${r.subjectCode?`<span class="small">${esc(RSO_D04.conditionLabel(r.reqType))}</span><b>${esc(RSO_D04.conditionName(r.subjectCode))}</b>`: ""}
        <span class="small">Срок откликов</span><span>${esc(r.deadline || "Не указан")}</span>
        <span class="small">Формат / география</span><span>${esc(r.mode || "Не указано")}</span>
        <span class="small">Кто может откликнуться</span><span>${esc(r.respondentType || "Любой пользователь")}</span>
        <span class="small">Откликов</span><b>${r.responsesCnt || 0}</b>
        <span class="small">Товары и услуги</span><span>${(r.segments||[]).length ? r.segments.map(x=>`<span class="off-tag seg">${esc(x)}</span>`).join(" ") : "—"}</span>
        ${nm.files.length ? `<span class="small">Файлы и ТЗ</span><div class="flex" style="gap:5px">${nm.files.map(f=>`<span class="badge b-info">${esc(f.name)} · ${esc(f.size)}</span>`).join("")}</div>` : ""}
        ${nm.refUrl ? `<span class="small">Ссылка / материалы</span><a href="${esc(nm.refUrl)}" target="_blank" rel="noopener" style="color:var(--navy);text-decoration:underline">${esc(nm.refUrl)}</a>` : ""}
        <span class="small">Дата создания</span><span>${esc(r.createdAt || "—")}${r.deletedAt ? ` · Удалено ${esc(r.deletedAt)}` : ""}</span>
      </div>
      <div class="row" style="padding-top:10px;border-top:1px solid var(--line)"><div class="off-acts">${actionButtons(r, true)}</div><button type="button" class="off-btn" onclick="closeModal()">Закрыть</button></div>
    </div>`);
  };

  window.openLkReqModal = function (id) {
    const ex = id ? getReqs().find(x => x.id === id) : null, orgs = getUserOrgs();
    if(ex?.status==="COMPLETED") return openLkReqViewModal(id);
    window._lkReqDraft = {
      id: id || null, tab: "main",
      ownerType: ex ? (ex.ownerType || "USER") : "USER",
      ownerOrgId: ex && ex.ownerOrgId ? ex.ownerOrgId : (orgs[0] ? orgs[0].id : null),
      reqType: ex ? ex.reqType : "goods", needsTypeReview:!!ex?.needsTypeReview,
      subjectCode: ex ? (ex.subjectCode || "") : "",
      title: ex ? ex.title : "", desc: ex ? (ex.desc || "") : "",
      budget: ex ? (ex.budget || "") : "", deadline: ex ? (ex.deadline || "") : "", executionDeadline: ex ? (ex.executionDeadline || "") : "",
      workFormat: ex ? (ex.workFormat || "Онлайн и на месте") : "Онлайн и на месте",
      geo: ex ? (ex.geo || "") : "",
      respondentType: ex ? (ex.respondentType || RESP_OPTS[0]) : RESP_OPTS[0],
      showCustomerToGuests: ex ? !!ex.showCustomerToGuests : false,
      segments: ex ? [...((ex.segments&&ex.segments.length)?ex.segments:(ex.categoryCodes||[]).map(c=>window.RSO_D04?RSO_D04.nameOf("Category",c):c))] : [],
      specs: ex ? [...((ex.specs&&ex.specs.length)?ex.specs:(ex.specializationCodes||[]).map(c=>window.RSO_D04?RSO_D04.nameOf("Specialization",c):c))] : [],
      sports: ex ? (ex.sportScope === "ALL" ? ["Все виды спорта"] : [...(ex.sports || (ex.sportCodes||[]).map(c=>window.RSO_D04?RSO_D04.nameOf("Sport",c):c))]) : [],
      directions: ex ? [...(ex.directions || (ex.directionCodes||[]).map(c=>window.RSO_D04?RSO_D04.nameOf("SportDirection",c):c))] : [],

      media: normReqMedia(ex && ex.media)
    };
    renderLkReqModal();
  };
  window.syncLkReqDraft = function () {
    const d = window._lkReqDraft; if (!d) return; const g = id => document.getElementById(id);
    if (g("lkr-title")) d.title = g("lkr-title").value; if (g("lkr-desc")) d.desc = g("lkr-desc").value;
    if (g("lkr-budget")) d.budget = g("lkr-budget").value; if (g("lkr-deadline")) d.deadline = g("lkr-deadline").value;
    if (g("lkr-exec-dl")) d.executionDeadline = g("lkr-exec-dl").value;
    if (g("lkr-wf")) d.workFormat = g("lkr-wf").value; if (g("lkr-resp")) d.respondentType = g("lkr-resp").value;
    if (g("lkr-show-guest")) d.showCustomerToGuests = !!g("lkr-show-guest").checked;
    if (g("lkr-ref")) d.media.refUrl = g("lkr-ref").value;
    if (g("lkr-org")) d.ownerOrgId = Number(g("lkr-org").value);
    if (g("lkr-type")) d.reqType = g("lkr-type").value;
    if (g("lkr-subj")) d.subjectCode = g("lkr-subj").value;
  };
  window.setLkReqTab = function (t) { syncLkReqDraft(); window._lkReqDraft.tab = t; renderLkReqModal(); };
  window.setLkReqOwner = function (ot) { syncLkReqDraft(); window._lkReqDraft.ownerType = ot; renderLkReqModal(); };
  window.pickLkReqPhotos = function (inp) {
    const fl = [...(inp.files || [])]; if (!fl.length) return; syncLkReqDraft();
    const curFiles = window._lkReqDraft.media.files.length, curPhotos = window._lkReqDraft.media.photos.length;
    const totalBytes = [...window._lkReqDraft.media.files, ...window._lkReqDraft.media.photos].reduce((s,x)=>s+(x.bytes||0),0);
    let runningBytes = totalBytes, valid = [];
    for (const f of fl) {
      const v = window.RSO_RULES ? RSO_RULES.validateUpload(f, "reqPhoto", curPhotos + valid.length, runningBytes) : { ok: f.size <= 8 * 1048576 };
      if (!v.ok) return toast(v.msg || "Проверьте формат и размер фото (до 8 МБ)");
      runningBytes += f.size; valid.push(f);
    }
    let left = valid.length;
    valid.forEach(f => {
      const r = new FileReader();
      r.onload = () => { window._lkReqDraft.media.photos.push({ name: f.name, bytes: f.size, data: r.result }); if (--left === 0) renderLkReqModal(); };
      r.readAsDataURL(f);
    });
  };
  window.pickLkReqDocs = function (inp) {
    const fl = [...(inp.files || [])]; if (!fl.length) return; syncLkReqDraft();
    const curDocs = window._lkReqDraft.media.files.length;
    let runningBytes = [...window._lkReqDraft.media.files, ...window._lkReqDraft.media.photos].reduce((s,x)=>s+(x.bytes||0),0);
    for (const f of fl) {
      const v = window.RSO_RULES ? RSO_RULES.validateUpload(f, "reqDoc", curDocs, runningBytes) : { ok: f.size <= 20 * 1048576 && /\.(pdf|pptx|docx|xlsx|dwg|zip)$/i.test(f.name) };
      if (!v.ok) return toast(v.msg || "Проверьте формат и размер документов (до 20 МБ)");
      runningBytes += f.size;
      const sz = v.sizeLabel || (f.size > 1048576 ? (f.size / 1048576).toFixed(1) + " МБ" : Math.max(1, Math.round(f.size / 1024)) + " КБ");
      window._lkReqDraft.media.files.push({ name: f.name, size: sz, bytes: f.size });
    }
    renderLkReqModal();
  };

  // Streamlined 2-tab buyer popup (matching real /reception & /admin/procurements workflow)
  window.renderLkReqModal = function () {
    const d = window._lkReqDraft, orgs = getUserOrgs();
    const tabs = [["main", "Запрос и отклики"], ["more", "Детали и файлы"]];
    const body = d.tab === "main" ? `<div class="stack">
      <div class="row" style="gap:10px">
        <div class="flex" style="gap:6px"><button type="button" class="chip ${d.ownerType==="USER"?"sel":""}" onclick="setLkReqOwner('USER')">От себя</button><button type="button" class="chip ${d.ownerType==="ORG"?"sel":""}" ${!orgs.length?"disabled title='Нет доступной компании'":""} onclick="setLkReqOwner('ORG')">От компании</button>${!orgs.length?`<span class="small">Нет активной компании</span>`:""}</div>
        ${d.ownerType === "ORG" && orgs.length ? `<select id="lkr-org" style="flex:1;min-width:180px" onchange="syncLkReqDraft()">${orgs.map(o => `<option value="${o.id}" ${o.id===d.ownerOrgId?"selected":""}>${esc(o.name)}</option>`).join("")}</select>` : ""}
      </div>
      <div class="grid-2" style="gap:10px">
        ${d.needsTypeReview?'<div class="notice">В старом запросе требуется уточнение. Проверьте тип и условия перед публикацией.</div>':""}
        <div class="field"><label>Что вы ищете?</label><select id="lkr-type" onchange="const draft=window._lkReqDraft;const dc=!!draft.subjectCode;const ds=(draft.specs||[]).length>0&&!RSO_D04.hasSpecs(this.value);if((dc||ds)&&!confirm('При смене типа будут сброшены: '+[dc&&'выбранные условия',ds&&'специализации'].filter(Boolean).join(', ')+'. Остальные поля сохранятся. Продолжить?')){this.value=draft.reqType;return}syncLkReqDraft();window._lkReqDraft.subjectCode='';if(!RSO_D04.hasSpecs(this.value))window._lkReqDraft.specs=[];renderLkReqModal()">${RSO_D04.typeOptions("PublicationType",REQ_KIND_LIST,d.reqType,"request")}</select><small>${esc(RSO_D04.getItem("PublicationType",d.reqType)?.requestLabel||"")}</small></div>
        ${window.RSO_D04 ? `<div class="field"><label>${esc(RSO_D04.conditionLabel(d.reqType))} (по желанию)</label><select id="lkr-subj" onchange="syncLkReqDraft();renderLkReqModal()"><option value="">Не указано</option>${RSO_D04.subjectMenu(d.reqType).map(entry => entry.kind === "group"
          ? `<optgroup label="${esc(entry.label)}">${entry.items.map(it=>`<option value="${esc(it.code)}" ${d.subjectCode===it.code?"selected":""}>${esc(it.name)}</option>`).join("")}</optgroup>`
          : `<option value="${esc(entry.item.code)}" ${d.subjectCode===entry.item.code?"selected":""}>${esc(entry.item.name)}</option>`).join("")}</select><small>${esc(RSO_D04.condition(d.subjectCode)?.desc||"")}</small></div>` : `<div></div>`}
      </div>
      ${d.reqType==="expert_offer"
        ? `${RSO_D04.hasSpecs(d.reqType) ? `<div class="field"><label>Специализации (до 3)</label>
          <div class="small" style="color:#64748b;margin:-1px 0 3px;line-height:1.3">Какие навыки нужны для задачи?</div>
          <div class="pick-box"><div class="flex" style="gap:5px;min-width:0">${d.specs.length ? d.specs.map(x=>`<span class="off-chip-x">${esc(x)}<button type="button" onclick="syncLkReqDraft();const a=window._lkReqDraft.specs;a.splice(a.indexOf('${esc(x)}'),1);renderLkReqModal()">×</button></span>`).join("") : `<span class="small">Не выбрано</span>`}</div><button type="button" class="off-btn" onclick="syncLkReqDraft();openDraftDictPicker('_lkReqDraft','renderLkReqModal','specs','Специализации',DICTS.specGroups,3)">${d.specs.length ? "+ Ещё" : "Выбрать"}</button></div>
        </div>` : ""}
        <div class="field"><label>Товары и услуги (необязательно, до 5)</label>
          <div class="small" style="color:#64748b;margin:-1px 0 3px;line-height:1.3">Что нужно получить или заказать?</div>
          <div class="pick-box"><div class="flex" style="gap:5px;min-width:0">${d.segments.length ? d.segments.map(x=>`<span class="off-chip-x">${esc(x)}<button type="button" onclick="syncLkReqDraft();const a=window._lkReqDraft.segments;a.splice(a.indexOf('${esc(x)}'),1);renderLkReqModal()">×</button></span>`).join("") : `<span class="small">Не выбрано</span>`}</div><button type="button" class="off-btn" onclick="syncLkReqDraft();openDraftDictPicker('_lkReqDraft','renderLkReqModal','segments','Товары и услуги',DICTS.categoryGroups,5)">${d.segments.length ? "+ Ещё" : "Выбрать"}</button></div>
        </div>`
        : `<div class="field"><label>Товары и услуги (необязательно, до 5)</label>
          <div class="small" style="color:#64748b;margin:-1px 0 3px;line-height:1.3">Что нужно получить или заказать?</div>
          <div class="pick-box"><div class="flex" style="gap:5px;min-width:0">${d.segments.length ? d.segments.map(x=>`<span class="off-chip-x">${esc(x)}<button type="button" onclick="syncLkReqDraft();const a=window._lkReqDraft.segments;a.splice(a.indexOf('${esc(x)}'),1);renderLkReqModal()">×</button></span>`).join("") : `<span class="small">Не выбрано</span>`}</div><button type="button" class="off-btn" onclick="syncLkReqDraft();openDraftDictPicker('_lkReqDraft','renderLkReqModal','segments','Товары и услуги',DICTS.categoryGroups,5)">${d.segments.length ? "+ Ещё" : "Выбрать"}</button></div>
        </div>
        ${RSO_D04.hasSpecs(d.reqType) ? `<div class="field"><label>Специализации (до 3)</label>
          <div class="small" style="color:#64748b;margin:-1px 0 3px;line-height:1.3">Какие навыки нужны для задачи?</div>
          <div class="pick-box"><div class="flex" style="gap:5px;min-width:0">${d.specs.length ? d.specs.map(x=>`<span class="off-chip-x">${esc(x)}<button type="button" onclick="syncLkReqDraft();const a=window._lkReqDraft.specs;a.splice(a.indexOf('${esc(x)}'),1);renderLkReqModal()">×</button></span>`).join("") : `<span class="small">Не выбрано</span>`}</div><button type="button" class="off-btn" onclick="syncLkReqDraft();openDraftDictPicker('_lkReqDraft','renderLkReqModal','specs','Специализации',DICTS.specGroups,3)">${d.specs.length ? "+ Ещё" : "Выбрать"}</button></div>
        </div>` : ""}`
      }
      <div class="field"><label>Заголовок запроса *</label><input type="text" id="lkr-title" value="${esc(d.title)}" placeholder="${esc(RSO_D04.getItem("PublicationType",d.reqType)?.requestExample||"")}"></div>
      <div class="field"><label>Требования / задача *</label><textarea id="lkr-desc" rows="3" placeholder="${esc(RSO_D04.getItem("PublicationType",d.reqType)?.prompt||"")}">${esc(d.desc)}</textarea></div>
      <div class="grid-3" style="gap:10px">
        <div class="field"><label>${RSO_D04.requestTerms(d)}</label><input type="text" id="lkr-budget" value="${esc(d.budget)}" placeholder="${RSO_D04.requestTerms(d)==="Объём помощи"?"Укажите необходимый вклад":"до 500 000 ₽"}"></div>
        <div class="field"><label>Приём откликов до (МСК) *</label><input type="date" id="lkr-deadline" value="${esc(d.deadline||"")}"></div>
        <div class="field"><label>Срок исполнения</label><input type="date" id="lkr-exec-dl" value="${esc(d.executionDeadline||"")}"></div>
      </div>
      <div class="grid-2" style="gap:10px">
        <div class="field"><label>Формат работы</label><select id="lkr-wf" onchange="syncLkReqDraft()">${C.WORK_FORMATS.map(x=>`<option ${d.workFormat===x?"selected":""}>${esc(x)}</option>`).join("")}</select></div>
        <div class="field"><label>Где нужно выполнить задачу?</label><button type="button" class="btn btn-sm" style="display:flex;align-items:center;justify-content:space-between;width:100%;height:38px;padding:0 11px;border-radius:10px;border:1px solid #cbd5e1;background:#fff;font-size:13.5px;font-weight:500" onclick="openDraftGeoPicker('_lkReqDraft','renderLkReqModal')"><span>${d.geo?esc(d.geo):"Выбрать город…"}</span><span class="small">Изменить</span></button></div>
      </div>
        <div class="field"><label>Кто может откликаться</label>
          <select id="lkr-resp" onchange="syncLkReqDraft()">${RESP_OPTS.map(x => `<option ${d.respondentType===x?"selected":""}>${esc(x)}</option>`).join("")}</select>
          <label style="display:flex;align-items:center;gap:7px;margin-top:6px;font-weight:500;font-size:12.5px;cursor:pointer">
            <input type="checkbox" id="lkr-show-guest" ${d.showCustomerToGuests?"checked":""} onchange="syncLkReqDraft()">
            <span>Показывать заказчика гостям</span>
          </label>
        </div>
    </div>` : `<div class="grid-2" style="gap:14px;align-items:start">
      <div class="stack-sm">
        <div class="field"><label>Виды спорта (необязательно)</label>
          <div class="small" style="color:#64748b;margin:-1px 0 3px;line-height:1.3">До 15 видов спорта или «Все виды спорта».</div>
          <div class="pick-box"><div class="flex" style="gap:5px;min-width:0">${(d.sports||[]).length ? d.sports.map(x=>`<span class="off-chip-x">${esc(x)}<button type="button" onclick="syncLkReqDraft();const a=window._lkReqDraft.sports;a.splice(a.indexOf('${esc(x)}'),1);renderLkReqModal()">×</button></span>`).join("") : `<span class="small">Не выбрано</span>`}</div><button type="button" class="off-btn" onclick="syncLkReqDraft();openDraftDictPicker('_lkReqDraft','renderLkReqModal','sports','Виды спорта',DICTS.sportGroups,15)">${(d.sports||[]).length ? "+ Ещё" : "Выбрать"}</button></div>
        </div>
        <div class="field"><label>Направления спорта (необязательно)</label>
          <div class="small" style="color:#64748b;margin:-1px 0 3px;line-height:1.3">От 0 до 7 направлений спорта.</div>
          <div class="pick-box"><div class="flex" style="gap:5px;min-width:0">${(d.directions||[]).length ? d.directions.map(x=>`<span class="off-chip-x">${esc(x)}<button type="button" onclick="syncLkReqDraft();const a=window._lkReqDraft.directions;a.splice(a.indexOf('${esc(x)}'),1);renderLkReqModal()">×</button></span>`).join("") : `<span class="small">Не выбрано</span>`}</div><button type="button" class="off-btn" onclick="syncLkReqDraft();openDraftDictPicker('_lkReqDraft','renderLkReqModal','directions','Направления спорта',DICTS.directionGroups,7)">${(d.directions||[]).length ? "+ Ещё" : "Выбрать"}</button></div>
        </div>
        <div class="field"><label>Ссылка на материалы</label>
          <div class="small" style="color:#64748b;margin:-1px 0 3px;line-height:1.3">Диск или папка с документами.</div>
          <input type="url" id="lkr-ref" value="${esc(d.media.refUrl || "")}" placeholder="https://disk.yandex.ru/...">
        </div>
      </div>
      <div class="stack-sm">
        <div class="field"><label>Спецификации, ТЗ и файлы</label>
          <div class="off-drop" style="padding:10px 12px;gap:8px;flex-direction:column;align-items:stretch">
            <div class="row" style="gap:8px"><span class="small">PDF, DOCX, XLSX, DWG, ZIP</span><label class="off-upload-lbl">+ Файлы<input type="file" multiple accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.dwg,.zip" onchange="pickLkReqDocs(this)"></label></div>
            ${d.media.files.length ? `<div class="flex" style="gap:5px">${d.media.files.map((f,i)=>`<span class="off-chip-x" style="word-break:break-word">${esc(f.name)} (${esc(f.size)})<button type="button" onclick="syncLkReqDraft();window._lkReqDraft.media.files.splice(${i},1);renderLkReqModal()">×</button></span>`).join("")}</div>` : ""}
          </div>
        </div>
        <div class="field"><label>Рисунки, фото и схемы (рекомендуем 16:9)</label>
          <div class="off-drop" style="padding:10px 12px;gap:8px">
            <div class="flex" style="gap:6px;min-width:0;flex:1">${d.media.photos.length ? d.media.photos.map((p,i)=>`<span style="position:relative;display:inline-block"><img src="${esc(p.data)}" alt="" style="width:64px;height:36px;object-fit:cover;border-radius:6px;border:1px solid var(--line);display:block"><button type="button" style="position:absolute;top:-5px;right:-5px;width:16px;height:16px;border-radius:99px;border:0;background:#0f172a;color:#fff;font-size:10px;cursor:pointer;line-height:1" onclick="syncLkReqDraft();window._lkReqDraft.media.photos.splice(${i},1);renderLkReqModal()">×</button></span>`).join("") : `<span class="small">16:9 (1920×1080 / 1280×720) · JPG, PNG, WebP до 8 МБ</span>`}</div>
            <label class="off-upload-lbl">+ Фото<input type="file" multiple accept="image/*" onchange="pickLkReqPhotos(this)"></label>
          </div>
        </div>
      </div>
    </div>`;

    const isEditingLive = d.id && (getReqs().find(x => x.id === d.id)?.status === "APPROVED");
    openM(d.id ? "Редактировать запрос" : "Новый запрос", `<div class="stack">
      ${isEditingLive ? `<div class="notice" style="padding:7px 10px;font-size:12px">Опубликованный запрос после нажатия «На проверку» снова уйдёт <b>на проверку</b>. «Черновик» снимет публикацию. Чтобы временно убрать без проверки — нажмите «Скрыть» в списке.</div>` : ""}
      <div class="tabs">${tabs.map(([k, l]) => `<button type="button" class="tab ${d.tab===k?"active":""}" onclick="setLkReqTab('${k}')">${l}</button>`).join("")}</div>
      ${body}
      <div class="row" style="padding-top:10px;border-top:1px solid var(--line)">
        <div class="off-acts">${d.tab==="more"?`<button type="button" class="off-btn" onclick="setLkReqTab('main')">← Назад</button>`:`<button type="button" class="off-btn" onclick="setLkReqTab('more')">Детали и файлы →</button>`}</div>
        <div class="off-acts"><button type="button" class="off-btn" onclick="saveLkReq('DRAFT')">${isEditingLive?"Снять и сохранить черновик":"Сохранить черновик"}</button><button type="button" class="off-btn prim" onclick="saveLkReq('PENDING_REVIEW')">${isEditingLive?"Отправить изменения на проверку":"Отправить на проверку"}</button></div>
      </div>
    </div>`);
  };

  window.saveLkReq = function (st) {
    syncLkReqDraft(); const d = window._lkReqDraft;
    if (st!=="DRAFT" && (!d.title.trim() || !d.desc.trim())) { d.tab = "main"; renderLkReqModal(); return toast("Заполните «Заголовок запроса» и «Требования»"); }
    const orgs = getUserOrgs(), orgObj = d.ownerType === "ORG" ? (orgs.find(o => o.id === d.ownerOrgId)) : null;
    if(d.ownerType==="ORG" && !orgObj) return toast("Выберите доступную компанию");
    if(st==="PENDING_REVIEW" && !d.deadline) {setLkReqTab("main");return toast("Для публикации запроса укажите срок приёма откликов");}
    if(st==="PENDING_REVIEW" && d.deadline && d.deadline<"2026-12-24") {setLkReqTab("main");return toast("Укажите актуальный срок приёма откликов");}
    const modeCombined = [d.workFormat, d.geo].filter(Boolean).join(" · ");
    const link=(d.media.refUrl || "").trim();
    if(link){try{if(new URL(link).protocol!=="https:") throw Error()}catch{ setLkReqTab("more"); return toast("Проверьте ссылку HTTPS") }}
    const budgetMax = RSO_D04.requestTerms(d)!=="Объём помощи" && window.RSO_RULES ? RSO_RULES.parseStructuredPrice(d.budget) : null;
    const rsArr = Array.isArray(d.sports) ? d.sports : [];
    const rSportScope = rsArr.includes("Все виды спорта") ? "ALL" : (rsArr.length ? "SELECTED" : "UNSPECIFIED");
    const rSportCodes = rSportScope === "SELECTED" ? rsArr.map(n => window.RSO_D04 ? RSO_D04.codeOf("Sport", n) : "").filter(Boolean) : [];
    const rDirCodes = (d.directions||[]).map(n => window.RSO_D04 ? RSO_D04.codeOf("SportDirection", n) : "").filter(Boolean);
    if(st!=="DRAFT"&&d.needsTypeReview&&!RSO_D04.validSubject(d.reqType,d.subjectCode)){setLkReqTab("main");return toast("Уточните условия старого запроса")}
    const payload = { needsTypeReview:d.needsTypeReview&&!RSO_D04.validSubject(d.reqType,d.subjectCode), sportScope: rSportScope, sportCodes: rSportCodes, sports: rSportScope==="ALL"?["Все виды спорта"]:rsArr, directionCodes: rDirCodes, directions: [...(d.directions||[])], ownerType: d.ownerType, ownerUserId: 4082, ownerOrgId: orgObj ? orgObj.id : null, ownerOrgName: orgObj ? orgObj.name : "", reqType: d.reqType, title: d.title.trim(), desc: d.desc.trim(), budget: d.budget.trim() || "по договорённости", budgetMax, deadline: d.deadline, executionDeadline: d.executionDeadline || "", workFormat: d.workFormat, geo: d.geo, mode: modeCombined, subjectCode: RSO_D04.validSubject(d.reqType,d.subjectCode) ? d.subjectCode : "", respondentType: d.respondentType, respondentTypeCode: window.RSO_D04 ? (RSO_D04.codeOf("AccessRule", d.respondentType) || "any") : "any", showCustomerToGuests: !!d.showCustomerToGuests, segments: [...d.segments], categoryCodes:d.segments.map(n=>RSO_D04.codeOf("Category",n)).filter(Boolean), specializationCodes:RSO_D04.hasSpecs(d.reqType)?d.specs.map(n=>RSO_D04.codeOf("Specialization",n)).filter(Boolean):[], specs: RSO_D04.hasSpecs(d.reqType) ? [...d.specs] : [], media: { ...d.media }, status: st, rejectReason: "", deletedAt: "" };
    updateReqs(arr => { if (d.id) { const i = arr.findIndex(x => x.id === d.id); if (i >= 0) arr[i] = { ...arr[i], ...payload, version: (arr[i].version || 1) + 1 }; } else arr.unshift({ id: "r" + Date.now(), version: 1, intakeStatus: "OPEN", outcome: "NONE", createdAt: "2026-12-24", responsesCnt: 0, ...payload }); }, d.id ? "Изменение запроса" : "Создание запроса", `${payload.title} → ${window.RSO_RULES ? RSO_RULES.STATUS_LABELS[st] : st}`);
    closeModal(); render(); toast(st === "PENDING_REVIEW" ? "Запрос отправлен на проверку" : "Черновик сохранён");
  };
  window.setLkReqStatus = function (id, st) { let t = ""; updateReqs(arr => { const r = arr.find(x => x.id === id); if (r) { r.status = st; if (st === "PENDING_REVIEW" || st === "APPROVED") r.rejectReason = ""; t = r.title; } }, "REQ_STATUS", `${t} → ${st}`); render(); toast(st === "HIDDEN" ? "Запрос скрыт" : st === "APPROVED" ? "Запрос опубликован" : st === "PENDING_REVIEW" ? "Отправлено на проверку" : "В черновиках"); };
  window.deleteLkReq = function (id) { let t = ""; updateReqs(arr => { const r = arr.find(x => x.id === id); if (r) { r.status = "DELETED"; r.deletedAt = "24.12.2026"; t = r.title; } }, "REQ_SOFT_DELETE", t); render(); toast("Перенесено в «Удалённые»"); };
  window.restoreLkReq = function (id) { let t = ""; updateReqs(arr => { const r = arr.find(x => x.id === id); if (r) { r.status = "DRAFT"; r.deletedAt = ""; t = r.title; } }, "REQ_RESTORE", t); render(); toast("Восстановлено в черновики"); };
  window._origUpdateSbReq = updateSbReq; updateSbReq();
  const qTab = new URLSearchParams(location.search).get("tab");
  if (qTab === "requests") { S.page = "profile"; S.profileTab = "requests"; render(); }
})();
