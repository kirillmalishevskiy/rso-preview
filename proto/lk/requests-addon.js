// Purpose-built "Мои запросы" (Request) tab: fast 2-tab buyer modal grounded in live /admin/procurements & /reception
(function () {
  const C = window.RSO_OFFER_CFG;
  const REQ_KIND_LIST = Object.keys(C.REQ_TYPES);
  const RESP_OPTS = (window.RSO_D04 ? RSO_D04.byDict("AccessRule").map(x => x.name) : ["Любой авторизованный пользователь", "Только представитель компании"]);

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
      ? S.orgs.filter(o => ["OWNER","ADMIN","MANAGER"].includes(o.role) && !o.deleted && !o.suspended && o.modStatus === "APPROVED").map(o => ({ id: o.id, name: String(o.name || "").replace(/\s*\(Компания [А-Я]\)\s*/g, "").trim() || o.name }))
      : [];
  }
  function updateReqs(mutator, action, detail) {
    const data = loadShared(); if (!Array.isArray(data.user.requests)) data.user.requests = [];
    mutator(data.user.requests);
    if (action && Array.isArray(data.user.audit)) {
      const d = new Date(), p = n => String(n).padStart(2, "0");
      data.user.audit.unshift({ ts: `${p(d.getDate())}.${p(d.getMonth()+1)}.${d.getFullYear()} ${p(d.getHours())}:${p(d.getMinutes())}`, actor: `${S.user.firstName} ${S.user.lastName}`.trim(), action, detail });
    }
    if (!saveShared(data)) return false;
    updateSbReq();
    return true;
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
    const isPending = r.status === "PENDING_REVIEW";
    const editBtn = isPending
      ? `<button type="button" class="off-btn" disabled title="На модерации — сначала нажмите «Отозвать»" style="opacity:.52;cursor:not-allowed">🔒 Править</button>`
      : `<button type="button" class="off-btn" onclick="openLkReqModal('${id}')">✏️ Править</button>`;
    const statusAct = r.status === "APPROVED"
      ? `<button type="button" class="off-btn" onclick="if(confirm('Закрыть приём откликов? Это не подтверждает сделку.')) {${cf}setLkReqStatus('${id}','COMPLETED')}">✅ Завершить приём</button><button type="button" class="off-btn" onclick="${cf}setLkReqStatus('${id}','HIDDEN')">👁️ Скрыть</button>`
      : r.status === "HIDDEN"
      ? `<button type="button" class="off-btn prim" onclick="${cf}setLkReqStatus('${id}','APPROVED')">🚀 Показать</button>`
      : isPending
      ? `<button type="button" class="off-btn" onclick="${cf}setLkReqStatus('${id}','DRAFT')">↩️ Отозвать</button>`
      : `<button type="button" class="off-btn prim" onclick="${cf}openLkReqModal('${id}');saveLkReq('PENDING_REVIEW')">📤 На проверку</button>`;
    return `${openLink}${editBtn}${statusAct}<button type="button" class="off-btn dang" style="margin-left:auto" onclick="${cf}deleteLkReq('${id}')">🗑️ Удалить</button>`;
  }

  window._lkReqFilter = "APPROVED";
  window._lkReqOwner = "ALL";

  window.renderProfileRequests = function () {
    const scopedOrg = getUserOrgs().find(x=>x.id===window._reqCompanyId);
    const all = getReqs().filter(x=>!scopedOrg || (x.ownerType==="ORG"&&x.ownerOrgId===scopedOrg.id)), of = window._lkReqOwner;
    const byOwner = of === "ALL" ? all : all.filter(r => (r.ownerType || "USER") === of);
    const cnt = fn => byOwner.filter(fn).length, f = window._lkReqFilter;
    const list = f === "ALL" ? byOwner.filter(r => r.status !== "DELETED") : f === "DRAFTS" ? byOwner.filter(r => r.status === "DRAFT" || r.status === "REJECTED") : byOwner.filter(r => r.status === f);

    return `<div class="card stack">
      <div class="row">
        <div><h2 style="margin:0">Мои запросы</h2>${scopedOrg?`<button class="chip sel" onclick="window._reqCompanyId=null;window._lkReqOwner='ALL';render()">${esc(scopedOrg.name)} ×</button>`:""}<div class="small" style="margin-top:2px">По умолчанию показаны только активные (опубликованные). Остальные — по вкладкам ниже.</div></div>
        <button type="button" class="btn btn-primary" onclick="openLkReqModal(null)">+ Создать запрос</button>
      </div>
      <div class="row" style="gap:8px;padding:8px 10px;background:var(--fill);border:1px solid var(--line);border-radius:12px">
        <div class="flex" style="gap:5px">${[["APPROVED", `Активные (${cnt(r=>r.status==="APPROVED")})`], ["PENDING_REVIEW", `На проверке (${cnt(r=>r.status==="PENDING_REVIEW")})`], ["DRAFTS", `Черновики (${cnt(r=>r.status==="DRAFT"||r.status==="REJECTED")})`], ["COMPLETED", `Завершённые (${cnt(r=>r.status==="COMPLETED")})`], ["HIDDEN", `Скрытые (${cnt(r=>r.status==="HIDDEN")})`], ["ALL", `Все (${cnt(r=>r.status!=="DELETED")})`]].map(([k, l]) => `<button type="button" class="chip ${f===k?"sel":""}" onclick="window._lkReqFilter='${k}';render()">${l}</button>`).join("")}</div>
        <div class="flex" style="gap:5px">${[["ALL", "Все"], ["USER", "Личное"], ["ORG", "Компании"]].map(([k, l]) => `<button type="button" class="chip ${of===k?"sel":""}" onclick="window._reqCompanyId=null;window._lkReqOwner='${k}';render()">${l}</button>`).join("")}<button type="button" class="chip ${f==="DELETED"?"sel":""}" onclick="window._lkReqFilter='${f==="DELETED"?"APPROVED":"DELETED"}';render()">Удалённые (${cnt(r=>r.status==="DELETED")})</button></div>
      </div>
      ${list.length ? `<div class="off-list">${list.map(r => {
        const rm = C.REQ_TYPES[r.reqType] || C.REQ_TYPES.service_product;
        const isOrg = r.ownerType === "ORG", isDel = r.status === "DELETED", isHid = r.status === "HIDDEN", isPend = r.status === "PENDING_REVIEW";
        const openAct = isPend ? `openLkReqViewModal('${esc(r.id)}')` : `openLkReqModal('${esc(r.id)}')`;
        const nm = normReqMedia(r.media);
        return `<div class="off-row ${isDel||isHid?"is-muted":""}" style="border-left-color:${isDel?"#cbd5e1":rm.color}">
          <div class="off-body">
            <div class="off-top">
              <div class="flex" style="gap:6px"><span class="off-tag" style="${isOrg?"background:#e8eefc;color:var(--navy);border-color:#c7d7fb":""}">${isOrg ? esc(r.ownerOrgName) : "Личное"}</span><span class="badge ${rm.badge}" style="padding:1px 7px;font-size:11px">${esc(rm.lbl)}</span>${r.deadline?`<span class="small">${esc(C.fmtDateRu(r.deadline))}</span>`:""}</div>
              <div class="flex" style="gap:8px"><span class="off-price">${esc((r.budget&&String(r.budget).trim())||"Без бюджета")}</span>${stBadge(r.status)}</div>
            </div>
            <button type="button" class="off-title-btn" title="${isPend?"На модерации — просмотр":"Редактировать запрос"}" onclick="${openAct}">${esc(r.title)}</button>
            <div class="off-desc">${esc(r.desc || "")}</div>
            ${r.rejectReason ? `<div class="notice notice-err" style="padding:5px 9px;font-size:12px"><b>Правки:</b> ${esc(r.rejectReason)}</div>` : ""}
            <div class="off-meta" style="margin-top:2px">
              <span class="off-tag seg">Откликов: ${r.responsesCnt || 0}</span>
              ${(()=>{const hasCat=window.RSO_D04&&RSO_D04.hasCategory?RSO_D04.hasCategory(r.reqType,"Request"):["goods","service_product"].includes(r.reqType);const tags=r.reqType==="expert_offer"?(r.specs||[]).slice(0,1):(hasCat?(r.segments||[]).slice(0,1):[]);return tags.map(x=>`<span class="off-tag">${esc(x)}</span>`).join("");})()}
              ${(()=>{const mTxt=r.mode||[r.workFormat,r.geo].filter(Boolean).join(" · ");return mTxt?`<span class="small">${esc(mTxt)}</span>`:"";})()}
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
      ${nm.photos.length ? `<div class="flex" style="gap:8px">${nm.photos.map(p=>`<img src="${esc(String(p.data||"").startsWith("img/")?"../"+p.data:p.data)}" alt="" style="width:110px;height:78px;object-fit:cover;border-radius:10px;border:1px solid var(--line)">`).join("")}</div>` : ""}
      ${r.rejectReason ? `<div class="notice notice-err"><b>Нужны правки:</b> ${esc(r.rejectReason)}</div>` : ""}
      <div class="off-info-kv">
        <span class="small">Условия</span><b>${esc(r.budget || "по договорённости")}</b>
        ${r.subjectCode?`<span class="small">${esc(RSO_D04.conditionLabel(r.reqType))}</span><b>${esc(RSO_D04.conditionName(r.subjectCode))}</b>`: ""}
        <span class="small">Срок откликов</span><span>${esc(r.deadline || "Не указан")}</span>
        <span class="small">Формат / география</span><span>${esc(r.mode || "Не указано")}</span>
        <span class="small">Кто может откликнуться</span><span>${esc(r.respondentType || "Любой пользователь")}</span>
        <span class="small">Откликов</span><b>${r.responsesCnt || 0}</b>
        ${(window.RSO_D04&&RSO_D04.hasCategory?RSO_D04.hasCategory(r.reqType,"Request"):["goods","service_product"].includes(r.reqType)) ? `<span class="small">${r.reqType==="goods"?"Товары":"Услуги"}</span><span>${(r.segments||[]).length ? r.segments.map(x=>`<span class="off-tag seg">${esc(x)}</span>`).join(" ") : "—"}</span>` : ""}
        ${(window.RSO_D04&&RSO_D04.hasSpecs(r.reqType,"Request")) ? `<span class="small">Специализации</span><span>${(r.specs||[]).length ? r.specs.map(x=>`<span class="off-tag">${esc(x)}</span>`).join(" ") : "—"}</span>` : ""}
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
    if(ex?.status==="PENDING_REVIEW") { toast("Запрос на модерации — сначала отзовите его в черновик"); return openLkReqViewModal(id); }
    window._lkReqDraft = {
      locked: !!ex && ["APPROVED","HIDDEN"].includes(ex.status),
      id: id || null, tab: "main", prevTab: "main",
      ownerType: ex ? (ex.ownerType || "USER") : (window._reqCompanyId ? "ORG" : "USER"),
      ownerOrgId: ex && ex.ownerOrgId ? ex.ownerOrgId : window._reqCompanyId || (orgs[0] ? orgs[0].id : null),
      reqType: ex ? ex.reqType : "goods", needsTypeReview:!!ex?.needsTypeReview,
      subjectCode: ex ? (ex.subjectCode || "") : "",
      subjectCodes: ex ? (Array.isArray(ex.subjectCodes) && ex.subjectCodes.length ? [...ex.subjectCodes] : [ex.subjectCode].filter(Boolean)) : [],
      title: ex ? ex.title : "", shortDesc: ex ? (ex.shortDesc || "") : "", desc: ex ? (ex.desc || "") : "",
      budget: ex ? (ex.budget || "") : "",
      noBudget: ex ? (!!ex.noBudget || (ex.budget === "" && !!ex.id)) : false,
      deadline: ex ? (ex.deadline || "") : "", executionDeadline: ex ? (ex.executionDeadline || "") : "",
      workFormat: ex ? (ex.workFormat || "Онлайн и на месте") : "Онлайн и на месте",
      workFormats: (() => {
        const wf = ex ? (ex.workFormat || "") : "Онлайн и на месте";
        const wfc = ex ? (ex.workFormatCode || "") : "hybrid";
        if (wfc === "hybrid" || (wf.includes("Онлайн") && wf.includes("На месте")) || wf.includes("Онлайн и на месте")) return ["Онлайн", "На месте"];
        const out = []; if (wfc === "online" || wf.includes("Онлайн")) out.push("Онлайн"); if (wfc === "offline" || wf.includes("На месте")) out.push("На месте");
        return out;
      })(),
      geo: ex ? (ex.geo || "") : "",
      respondentType: ex ? (ex.respondentType || RESP_OPTS[0]) : RESP_OPTS[0],
      showCustomerToGuests: ex ? !!ex.showCustomerToGuests : false,
      segments: ex ? [...((ex.segments&&ex.segments.length)?ex.segments:(ex.categoryCodes||[]).map(c=>window.RSO_D04?RSO_D04.nameOf("Category",c):c))] : [],
      specs: ex ? [...((ex.specs&&ex.specs.length)?ex.specs:(ex.specializationCodes||[]).map(c=>window.RSO_D04?RSO_D04.nameOf("Specialization",c):c))] : [],
      sports: ex ? (ex.sportScope === "ALL" ? ["Все виды спорта"] : [...(ex.sports || (ex.sportCodes||[]).map(c=>window.RSO_D04?RSO_D04.nameOf("Sport",c):c))]) : [],
      directions: ex ? [...(ex.directions || (ex.directionCodes||[]).map(c=>window.RSO_D04?RSO_D04.nameOf("SportDirection",c):c))] : [],
      byType: {},
      media: normReqMedia(ex && ex.media)
    };
    if (typeof closeModal === "function" && document.getElementById("modal")?.open) closeModal();
    S.page = "req_edit";
    render();
    window.scrollTo({ top: 0 });
  };
  window.closeLkReqEditPage = function () {
    S.page = "profile"; S.profileTab = "requests"; render();
  };
  window.syncLkReqDraft = function () {
    const d = window._lkReqDraft; if (!d) return; const g = id => document.getElementById(id);
    if (g("lkr-title")) d.title = g("lkr-title").value; if (g("lkr-short-desc")) d.shortDesc = g("lkr-short-desc").value; if (g("lkr-desc")) d.desc = g("lkr-desc").value;
    if (g("lkr-no-budget")) d.noBudget = !!g("lkr-no-budget").checked;
    if (g("lkr-budget") && !d.noBudget) d.budget = g("lkr-budget").value; if (g("lkr-deadline")) d.deadline = g("lkr-deadline").value;
    if (g("lkr-exec-dl")) d.executionDeadline = g("lkr-exec-dl").value;
    if (g("lkr-wf")) d.workFormat = g("lkr-wf").value; if (g("lkr-resp")) d.respondentType = g("lkr-resp").value;
    if (g("lkr-show-guest")) d.showCustomerToGuests = !!g("lkr-show-guest").checked;
    if (g("lkr-ref")) d.media.refUrl = g("lkr-ref").value;
    if (g("lkr-org")) d.ownerOrgId = Number(g("lkr-org").value);
  };
  window.setLkReqTab = function (t) {
    syncLkReqDraft();
    const d = window._lkReqDraft; if (!d) return;
    if (t === "pub" && d.tab !== "pub") d.prevTab = d.tab || "main";
    d.tab = t;
    renderLkReqModal();
  };
  window.toggleLkReqPreview = function () {
    const d = window._lkReqDraft; if (!d) return;
    setLkReqTab(d.tab === "pub" ? (d.prevTab || "main") : "pub");
  };
  window.setLkReqOwner = function (ot) {
    syncLkReqDraft();
    const d = window._lkReqDraft, orgs = getUserOrgs();
    if (ot === "ORG" && !orgs.length) return toast("Сначала добавьте компанию в разделе «Мои компании»");
    d.ownerType = ot;
    if (ot === "ORG" && !d.ownerOrgId && orgs[0]) d.ownerOrgId = orgs[0].id;
    renderLkReqModal();
  };
  window.pickLkReqType = function (k) {
    syncLkReqDraft();
    const draft = window._lkReqDraft; if (!draft || k === draft.reqType) return;
    draft.byType = draft.byType || {};
    draft.byType[draft.reqType] = {
      subjectCode: draft.subjectCode || "",
      subjectCodes: [...(draft.subjectCodes || [])],
      segments: [...(draft.segments || [])],
      specs: [...(draft.specs || [])]
    };
    const prev = draft.byType[k];
    draft.reqType = k;
    if (prev) {
      draft.subjectCodes = Array.isArray(prev.subjectCodes) ? [...prev.subjectCodes] : [prev.subjectCode].filter(Boolean);
      draft.subjectCode = draft.subjectCodes[0] || "";
      draft.segments = Array.isArray(prev.segments) ? [...prev.segments] : [];
      draft.specs = [...(prev.specs || [])];
    } else {
      draft.subjectCodes = []; draft.subjectCode = "";
      draft.segments = [];
      draft.specs = [];
    }
    renderLkReqModal();
  };
  window.toggleLkReqSegment = function (val) {
    syncLkReqDraft(); const d = window._lkReqDraft; if (!d) return;
    const arr = Array.isArray(d.segments) ? d.segments : (d.segments = []);
    const i = arr.indexOf(val);
    if (i >= 0) arr.splice(i, 1); else if (arr.length >= 5) return toast("Максимум: 5"); else arr.push(val);
    renderLkReqModal();
  };
  window.pickLkReqCond = function (code) {
    syncLkReqDraft(); const d = window._lkReqDraft; if (!d) return;
    const arr = Array.isArray(d.subjectCodes) ? d.subjectCodes : (d.subjectCodes = [d.subjectCode].filter(Boolean));
    const i = arr.indexOf(code); if (i >= 0) arr.splice(i, 1); else arr.push(code);
    d.subjectCode = arr[0] || "";
    renderLkReqModal();
  };
  window.toggleLkReqWorkFormat = function (wf) {
    syncLkReqDraft(); const d = window._lkReqDraft; if (!d) return;
    const arr = Array.isArray(d.workFormats) ? d.workFormats : (d.workFormats = []);
    const i = arr.indexOf(wf); if (i >= 0) arr.splice(i, 1); else arr.push(wf);
    Object.assign(d, rsoWorkFormatToFields(arr));
    renderLkReqModal();
  };
  window.toggleLkReqNoBudget = function (chk) {
    syncLkReqDraft(); const d = window._lkReqDraft; if (!d) return;
    d.noBudget = !!chk; if (d.noBudget) d.budget = "";
    renderLkReqModal();
  };
  window.toggleLkReqDirection = function (code) {
    syncLkReqDraft(); const d = window._lkReqDraft; if (!d || !window.RSO_D04) return;
    const name = RSO_D04.nameOf("SportDirection", code);
    const arr = d.directions || (d.directions = []);
    const i = arr.indexOf(name); if (i >= 0) arr.splice(i, 1); else arr.push(name);
    renderLkReqModal();
  };
  window.setLkReqWorkFormat = function (wf) {
    syncLkReqDraft(); const d = window._lkReqDraft; if (!d) return;
    d.workFormat = wf; renderLkReqModal();
  };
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
    const docs = window._lkReqDraft.media.files, pending = [];
    let runningBytes = [...window._lkReqDraft.media.files, ...window._lkReqDraft.media.photos].reduce((s,x)=>s+(x.bytes||0),0);
    for (const f of fl) {
      const v = window.RSO_RULES ? RSO_RULES.validateUpload(f, "reqDoc", docs.length + pending.length, runningBytes) : { ok: f.size <= 20 * 1048576 && /\.(pdf|pptx|docx|xlsx|dwg|zip)$/i.test(f.name) };
      if (!v.ok) return toast(v.msg || "Проверьте формат и размер документов (до 20 МБ)");
      runningBytes += f.size;
      const sz = v.sizeLabel || (f.size > 1048576 ? (f.size / 1048576).toFixed(1) + " МБ" : Math.max(1, Math.round(f.size / 1024)) + " КБ");
      pending.push({ name: f.name, size: sz, bytes: f.size });
    }
    docs.push(...pending);
    renderLkReqModal();
  };

  window.renderLkReqModal = function () {
    if (S.page !== "req_edit") S.page = "req_edit";
    render();
  };

  window.renderLkReqEditPage = function () {
    if (!window._lkReqDraft) window.openLkReqModal(null);
    const d = window._lkReqDraft, orgs = getUserOrgs(), orgObj = orgs.find(o => o.id === d.ownerOrgId);
    const isLive = d.id && (getReqs().find(x => x.id === d.id)?.status === "APPROVED");
    const tabs = [["main", "1. Основное"], ["cat", "2. Категории и спорт"], ["terms", "3. Бюджет, сроки и доступ"], ["media", "4. Файлы и спецификации"]];
    const tabOrder = tabs.map(t => t[0]);
    const curTab = d.tab === "more" ? "media" : d.tab;
    const curIdx = tabOrder.indexOf(curTab);
    const pick = (lbl, hint, field, arr, title, groupsExpr, max) => `<div class="field"><label>${lbl}</label><div class="small" style="color:#64748b;margin:-1px 0 3px">${hint}</div><div class="pick-box"><div class="flex" style="gap:5px;min-width:0">${(arr||[]).length ? arr.map((x, idx)=>`<span class="off-chip-x">${esc(x)}<button type="button" onclick="syncLkReqDraft();window._lkReqDraft.${field}.splice(${idx},1);renderLkReqModal()">×</button></span>`).join("") : `<span class="small">Не выбрано</span>`}</div><button type="button" class="off-btn" onclick="syncLkReqDraft();openDraftDictPicker('_lkReqDraft','renderLkReqModal','${field}','${title}',${groupsExpr},${max})">${(arr||[]).length ? "+ Ещё" : "Выбрать"}</button></div></div>`;
    let body = "";
    if (curTab === "main") {
      body = `<div class="stack">
        ${rsoRenderOwnerBar({
          locked: d.locked, isOrg: d.ownerType === "ORG", orgs, ownerOrgId: d.ownerOrgId, selectId: "lkr-org",
          userLbl: "От себя", orgLbl: "От компании",
          onUser: "setLkReqOwner('USER')", onOrg: "setLkReqOwner('ORG')", onOrgChange: "syncLkReqDraft()"
        })}
        <div class="field"><label>Что вы ищете? *</label>
          ${rsoRenderTypeGrid("request", d.reqType, d.ownerType, "pickLkReqType", orgs.length > 0)}
        </div>
        ${rsoRenderCondPicker(d.reqType, d.subjectCodes, false, "pickLkReqCond")}
        ${d.needsTypeReview?'<div class="notice">В старом запросе требуется уточнение. Проверьте тип и условия перед публикацией.</div>':""}
        <div class="field"><label for="lkr-title">Заголовок запроса *</label><input type="text" id="lkr-title" value="${esc(d.title)}" placeholder="${esc(RSO_D04.getItem("PublicationType",d.reqType)?.requestExample||"")}"></div>
        <div class="field">
          <label for="lkr-short-desc">Краткий текст (на обложке и в каталоге)</label>
          <textarea id="lkr-short-desc" rows="2" maxlength="220" placeholder="1–2 коротких предложения для плашки на обложке и карточки в каталоге" oninput="const el=document.getElementById('lkr-short-cnt');if(el)el.textContent=this.value.length+'/220 зн.'">${esc(d.shortDesc||"")}</textarea>
          <div id="lkr-short-cnt" class="small">${(d.shortDesc||"").length}/220 зн.</div>
        </div>
        <div class="field">
          <label for="lkr-desc">Полное описание / задача *</label>
          <textarea id="lkr-desc" rows="5" placeholder="${esc(RSO_D04.getItem("PublicationType",d.reqType)?.prompt||"")}" oninput="const el=document.getElementById('lkr-desc-cnt');if(el)el.textContent=this.value.length+' зн.'">${esc(d.desc)}</textarea>
          <div id="lkr-desc-cnt" class="small">${(d.desc||"").length} зн.</div>
        </div>
      </div>`;
    } else if (curTab === "cat") {
      const showCat = window.RSO_D04 && RSO_D04.hasCategory ? RSO_D04.hasCategory(d.reqType, "Request") : ["goods","service_product"].includes(d.reqType);
      const catGroups = showCat ? ((window.RSO_D04 && RSO_D04.categoryGroupsForType) ? RSO_D04.categoryGroupsForType(d.reqType) : DICTS.categoryGroups) : [];
      const catAllowedSet = new Set(catGroups.flatMap(g => g.items));
      const catSelected = showCat ? (d.segments || []).filter(n => catAllowedSet.has(n)) : [];
      if (showCat && catSelected.length !== (d.segments || []).length) d.segments = catSelected;
      const quickCats = showCat ? (() => {
        const targetKind = d.reqType === "goods" ? "GOOD" : "SERVICE";
        const pool = (window.RSO_D04 && RSO_D04.categoriesForType) ? RSO_D04.categoriesForType(d.reqType).filter(x => (RSO_D04.categoryKind ? RSO_D04.categoryKind(x) : x.kind) === targetKind) : [];
        const picked = [], seenGrp = new Set();
        for (const it of pool) { if (!seenGrp.has(it.group)) { picked.push(it.name); seenGrp.add(it.group); } if (picked.length >= 6) break; }
        for (const it of pool) { if (picked.length >= 6) break; if (!picked.includes(it.name)) picked.push(it.name); }
        return picked;
      })() : [];
      const catTitle = d.reqType === "goods" ? "Какие товары нужны?" : "Какие услуги нужны?";
      const catSub = d.reqType === "goods" ? "Только товары (включая «Товар и услуга»), до 5" : "Только услуги (включая «Товар и услуга»), до 5";
      window._rsoCurReqCatGroups = catGroups;
      const catBody = catSelected.length
        ? rsoChipsView("_lkReqDraft","renderLkReqModal","segments",catSelected,"Не выбрано")
        : `<div class="stack-sm" style="gap:6px"><span class="small" style="color:#94a3b8">Пока не выбрано</span>${quickCats.length ? `<div class="flex" style="gap:6px;flex-wrap:wrap;align-items:center"><span class="small" style="color:#64748b">Быстрый выбор:</span>${quickCats.map(nm => `<button type="button" class="rso-cond-chip" style="padding:3px 9px;font-size:11.5px" onclick="toggleLkReqSegment('${esc(nm)}')">+ ${esc(nm)}</button>`).join("")}</div>` : ""}</div>`;
      const catBox = showCat ? rsoStepBox("🛠️", catTitle, catSub, catBody, `<button type="button" class="off-btn" onclick="syncLkReqDraft();openDraftDictPicker('_lkReqDraft','renderLkReqModal','segments','${catTitle}',window._rsoCurReqCatGroups,5)">${catSelected.length?"Изменить":"Выбрать"}</button>`) : "";
      const specBox = RSO_D04.hasSpecs(d.reqType, "Request")
        ? rsoStepBox("🧭", "Какие специалисты нужны?", "Профессиональные специализации (до 3)", rsoChipsView("_lkReqDraft","renderLkReqModal","specs",d.specs,"Не выбрано"), `<button type="button" class="off-btn" onclick="syncLkReqDraft();openDraftDictPicker('_lkReqDraft','renderLkReqModal','specs','Специализации',DICTS.specGroups,3)">${(d.specs||[]).length?"Изменить":"Выбрать"}</button>`)
        : "";
      const allDirs = window.RSO_D04 ? RSO_D04.grouped("SportDirection").flatMap(g => g.items) : [];
      const shortDir = (typeof DIR_SHORT_LABEL === "object" && DIR_SHORT_LABEL) || {};
      const dirTitle = d.reqType === "investment_deal" ? "В какие сегменты спорта?" : "Для какого сегмента спорта?";
      const dirBox = rsoStepBox("🎯", dirTitle, "Отметьте подходящие направления в 1 клик (0–7)", `<div style="display:flex;flex-wrap:wrap;gap:6px">${allDirs.map(item => {
        const on = (d.directions || []).includes(item.name);
        return `<button type="button" title="${esc(item.name)}" onclick="toggleLkReqDirection('${item.code}')" style="font-size:12px;line-height:1.25;padding:5px 11px;border-radius:999px;cursor:pointer;border:1px solid ${on?"#16337f":"#cbd5e1"};background:${on?"#16337f":"#f8fafc"};color:${on?"#fff":"#1e293b"};font-weight:${on?"600":"500"}">${on?"✓ ":""}${esc(shortDir[item.code]||item.name)}</button>`;
      }).join("")}</div>`);
      const geoBox = rsoStepBox("🌍", "Страны, регионы и города", "Сначала выберите охват или страну — затем появятся регионы и города", `<div class="flex" style="gap:6px;flex-wrap:wrap">${d.geo ? `<span class="off-chip-x">${window.rsoGeoFlagHtml?window.rsoGeoFlagHtml(d.geo):""}<span>${esc(d.geo)}</span><button type="button" title="Убрать" onclick="syncLkReqDraft();window._lkReqDraft.geo='';renderLkReqModal()">×</button></span>` : `<span class="small" style="color:#94a3b8">Не выбрано</span>`}</div>`, `<button type="button" class="off-btn" onclick="syncLkReqDraft();openDraftGeoPicker('_lkReqDraft','renderLkReqModal')">${d.geo?"Изменить":"Выбрать"}</button>`);
      const sportBox = rsoStepBox("⚽", "В каких видах спорта?", "До 15 дисциплин или «Все виды спорта»", rsoChipsView("_lkReqDraft","renderLkReqModal","sports",d.sports,"Не выбрано"), `<button type="button" class="off-btn" onclick="syncLkReqDraft();openDraftDictPicker('_lkReqDraft','renderLkReqModal','sports','Виды спорта',DICTS.sportGroups,15)">${(d.sports||[]).length?"Изменить":"Выбрать"}</button>`);
      body = `<div class="stack" style="gap:10px">${d.reqType==="expert_offer" ? specBox : catBox + specBox}${dirBox}${geoBox}${sportBox}</div>`;
    } else if (curTab === "terms") {
      const wfs = Array.isArray(d.workFormats) ? d.workFormats : [];
      body = `<div class="stack">
        <div class="grid-3" style="gap:12px">
          <div class="field">
            <div class="row" style="gap:8px;align-items:center"><label for="lkr-budget">${RSO_D04.requestTerms(d)}</label><label class="rso-chk-inline"><input type="checkbox" id="lkr-no-budget" ${d.noBudget?"checked":""} onchange="toggleLkReqNoBudget(this.checked)"><span>Без бюджета</span></label></div>
            <input type="text" id="lkr-budget" value="${esc(d.noBudget?"Без бюджета":d.budget)}" placeholder="${RSO_D04.requestTerms(d)==="Объём помощи"?"Укажите необходимый вклад":"до 500 000 ₽"}" ${d.noBudget?"disabled style='background:#f1f5f9;color:#64748b'":""}>
          </div>
          <div class="field"><label for="lkr-deadline">Приём откликов до (МСК) *</label><input type="date" id="lkr-deadline" value="${esc(d.deadline||"")}"></div>
          <div class="field"><label for="lkr-exec-dl">Срок исполнения</label><input type="date" id="lkr-exec-dl" value="${esc(d.executionDeadline||"")}"></div>
        </div>
        <div class="field"><label>Формат работы <span class="small" style="font-weight:400;color:#64748b">(можно выбрать оба)</span></label>
          <div class="flex" style="gap:6px;flex-wrap:wrap;min-height:38px;align-items:center">${["Онлайн","На месте"].map(x => `<button type="button" class="rso-cond-chip ${wfs.includes(x)?"active":""}" onclick="toggleLkReqWorkFormat('${x}')">${wfs.includes(x)?"✓ ":""}${x}</button>`).join("")}</div>
        </div>
        <div class="card-soft stack-sm" style="padding:14px">
          <div class="field"><label>Кто может откликаться</label><select id="lkr-resp" onchange="syncLkReqDraft();renderLkReqModal()">${RESP_OPTS.map(x => `<option ${d.respondentType===x?"selected":""}>${esc(x)}</option>`).join("")}</select>${(()=>{const c=window.RSO_D04?RSO_D04.codeOf("AccessRule",d.respondentType):"";const it=c&&window.RSO_D04?RSO_D04.getItem("AccessRule",c):null;return it&&it.desc?`<div class="small" style="color:#475569;margin-top:4px;line-height:1.4">${esc(it.desc)}</div>`:"";})()}</div>
          <label style="display:flex;align-items:center;gap:8px;font-weight:500;font-size:13px;cursor:pointer"><input type="checkbox" id="lkr-show-guest" ${d.showCustomerToGuests?"checked":""} onchange="syncLkReqDraft()"><span>Показывать заказчика гостям (по умолчанию имя и компания видны только после входа)</span></label>
        </div>
      </div>`;
    } else if (curTab === "media") {
      body = `<div class="grid-2" style="gap:14px;align-items:start">
        <div class="field"><label>Спецификации, ТЗ и файлы</label>
          <div class="off-drop" style="padding:12px;gap:8px;flex-direction:column;align-items:stretch">
            <div class="row" style="gap:8px"><span class="small">PDF, DOCX, XLSX, DWG, ZIP</span><label class="off-upload-lbl">+ Файлы<input type="file" multiple accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.dwg,.zip" onchange="pickLkReqDocs(this)"></label></div>
            ${d.media.files.length ? `<div class="flex" style="gap:5px">${d.media.files.map((f,i)=>`<span class="off-chip-x" style="word-break:break-word">${esc(f.name)} (${esc(f.size)})<button type="button" onclick="syncLkReqDraft();window._lkReqDraft.media.files.splice(${i},1);renderLkReqModal()">×</button></span>`).join("")}</div>` : `<span class="small" style="color:#94a3b8">Файлы не прикреплены</span>`}
          </div>
        </div>
        <div class="stack-sm">
          <div class="field"><label>Рисунки, фото и схемы (16:9)</label>
            <div class="off-drop" style="padding:12px;gap:8px">
              <div class="flex" style="gap:6px;min-width:0;flex:1">${d.media.photos.length ? d.media.photos.map((p,i)=>`<span style="position:relative;display:inline-block"><img src="${esc(p.data)}" alt="" style="width:64px;height:36px;object-fit:cover;border-radius:6px;border:1px solid var(--line);display:block"><button type="button" style="position:absolute;top:-5px;right:-5px;width:16px;height:16px;border-radius:99px;border:0;background:#0f172a;color:#fff;font-size:10px;cursor:pointer;line-height:1" onclick="syncLkReqDraft();window._lkReqDraft.media.photos.splice(${i},1);renderLkReqModal()">×</button></span>`).join("") : `<span class="small">JPG, PNG, WebP до 8 МБ</span>`}</div>
              <label class="off-upload-lbl">+ Фото<input type="file" multiple accept="image/*" onchange="pickLkReqPhotos(this)"></label>
            </div>
          </div>
          <div class="field"><label>Ссылка на материалы (HTTPS)</label><input type="url" id="lkr-ref" value="${esc(d.media.refUrl || "")}" placeholder="https://disk.yandex.ru/..."></div>
        </div>
      </div>`;
    } else {
      body = `<div class="stack"><div class="notice notice-info">${isLive ? "Предпросмотр запроса. Изменения сохраняются сразу и фиксируются в журнале правок." : "Предпросмотр запроса перед отправкой <b>на проверку</b>."}</div>
        <div class="card-soft stack-sm" style="border-left:4px solid #047857;padding:16px">
          <div class="row"><div class="flex" style="gap:6px"><span class="off-tag">${d.ownerType==="ORG"?esc(orgObj?orgObj.name:""):"Лично"}</span><span class="badge b-ok">${esc(RSO_D04.getItem("PublicationType",d.reqType)?.name||d.reqType)}</span></div><b style="font-size:15px">${esc(d.noBudget?"Без бюджета":(d.budget||"Без бюджета"))}</b></div>
          <div style="font-size:17px;font-weight:700">${esc(d.title||"Без заголовка")}</div>
          <div class="small" style="color:#334155;white-space:pre-line">${esc(d.desc||"Требования не заполнены")}</div>
          <div class="small">Приём откликов до: <b>${esc(d.deadline||"—")}</b> · Формат: <b>${esc(d.workFormat||"—")}</b> · Гео: <b>${esc(d.geo||"—")}</b> · Доступ: <b>${esc(d.respondentType||"—")}</b></div>
        </div></div>`;
    }
    const isPreview = curTab === "pub";
    return `<div class="stack rso-edit-page">
      <div class="row">
        <div class="flex" style="gap:10px;min-width:0">
          <button type="button" class="btn btn-sm" onclick="closeLkReqEditPage()">← Мои запросы</button>
          <div style="min-width:0"><h1 style="font-size:21px">${d.id ? "Редактирование <span>запроса</span>" : "Новый <span>запрос</span>"}</h1>
            <div class="muted">${isLive ? "Опубликованный запрос: правки сохраняются и публикуются сразу и фиксируются в журнале правок." : "Разделённая форма запроса: заполните разделы и проверьте вид перед публикацией."}</div></div>
        </div>
        <div class="flex" style="gap:6px">
          <button type="button" class="btn btn-sm ${isPreview?"btn-primary":""}" onclick="toggleLkReqPreview()">${isPreview?"← Вернуться к форме":"👁 Предпросмотр"}</button>
          ${d.id ? `<a class="btn btn-sm" style="text-decoration:none" href="../?v=rso30#/requests/${esc(d.id)}" target="_blank" rel="noopener">Открыть на сайте ↗</a>` : ""}
        </div>
      </div>
      ${isPreview ? "" : `<div class="tabs">${tabs.map(([k, l]) => `<button type="button" class="tab ${curTab===k?"active":""}" onclick="setLkReqTab('${k}')">${l}</button>`).join("")}</div>`}
      <div class="card stack rso-edit-card">${body}
        <div class="row" style="padding-top:12px;border-top:1px solid var(--line)">
          <div class="flex" style="gap:6px">
            ${!isPreview && curIdx > 0 ? `<button type="button" class="btn btn-sm" onclick="setLkReqTab('${tabOrder[curIdx-1]}')">← Назад</button>` : ""}
            ${!isPreview && curIdx < tabOrder.length - 1 ? `<button type="button" class="btn btn-sm" onclick="setLkReqTab('${tabOrder[curIdx+1]}')">Далее →</button>` : ""}
          </div>
          <div class="flex" style="gap:8px">
            ${isLive
              ? `<button type="button" class="btn btn-sm" onclick="closeLkReqEditPage()">Отмена</button><button type="button" class="btn btn-primary btn-sm" onclick="saveLkReq('APPROVED')">Сохранить изменения</button>`
              : `<button type="button" class="btn btn-sm" onclick="saveLkReq('DRAFT')">Сохранить черновик</button><button type="button" class="btn btn-primary btn-sm" onclick="saveLkReq('PENDING_REVIEW')">Отправить на проверку</button>`}
          </div>
        </div>
      </div>
    </div>`;
  };

  function getReqFilledTypes(d) {
    d.byType = d.byType || {};
    d.byType[d.reqType] = { subjectCode: d.subjectCode || "", subjectCodes: [...(d.subjectCodes || [])], segments: [...(d.segments || [])], specs: [...(d.specs || [])] };
    return Object.entries(d.byType).filter(([, t]) => ((t.subjectCodes||[]).length || !!t.subjectCode || (t.specs||[]).length || (t.segments||[]).length)).map(([reqType, data]) => ({ reqType, data }));
  }
  window.openReqMultiSubmitModal = function () {
    const d = window._lkReqDraft; if (!d) return;
    const filled = getReqFilledTypes(d);
    if (filled.length <= 1) { closeModal(); saveLkReq("PENDING_REVIEW", { mode: "single" }); return; }
    const n = filled.length;
    openM(`Заполнено: ${n} ${rsoPluralType(n)}`, `<div class="stack-sm">
      <div class="notice notice-info" style="font-size:13px">У вас заполнены <b>${n} ${rsoPluralType(n)}</b>. Отправить все на проверку или только текущую? Лишние можно удалить прямо здесь.</div>
      <div class="stack-sm" style="gap:6px">${filled.map(({ reqType, data }) => {
        const pt = RSO_D04.getItem("PublicationType", reqType);
        const conds = (data.subjectCodes||[]).map(c => RSO_D04.conditionName(c)).filter(Boolean);
        const info = [conds.length ? conds.join(", ") : "", (data.specs||[]).length ? `спец.: ${data.specs.length}` : ""].filter(Boolean).join(" · ") || "заполнено";
        const isCur = reqType === d.reqType;
        return `<div class="card-soft row" style="padding:9px 12px;align-items:center;gap:8px;${isCur?"border-color:var(--navy);background:#eef3fc":""}">
          <div style="min-width:0;flex:1"><b>${rsoPubTypeEmoji(reqType)} ${esc(pt?pt.name:reqType)}</b> ${isCur?`<span class="badge b-navy" style="font-size:10px">Текущая</span>`:""}<div class="small" style="color:#475569">${esc(info)}</div></div>
          <div class="flex" style="gap:5px;flex-shrink:0">
            ${!isCur ? `<button type="button" class="off-btn" onclick="closeModal();pickLkReqType('${reqType}')">Перейти</button>` : ""}
            <button type="button" class="off-btn dang" onclick="removeReqFilledType('${reqType}')">Удалить</button>
          </div>
        </div>`;
      }).join("")}</div>
      <div class="row" style="padding-top:10px;border-top:1px solid var(--line);gap:6px">
        <button type="button" class="btn btn-sm" onclick="closeModal()">Отмена</button>
        <div class="flex" style="gap:6px">
          <button type="button" class="btn btn-sm" onclick="closeModal();saveLkReq('PENDING_REVIEW',{mode:'single'})">Только текущую</button>
          <button type="button" class="btn btn-primary btn-sm" onclick="closeModal();saveLkReq('PENDING_REVIEW',{mode:'all'})">Отправить все (${n})</button>
        </div>
      </div>
    </div>`);
  };
  window.removeReqFilledType = function (reqType) {
    const d = window._lkReqDraft; if (!d) return;
    if (d.byType) delete d.byType[reqType];
    if (d.reqType === reqType) {
      d.subjectCodes = []; d.subjectCode = ""; d.specs = [];
      const left = Object.keys(d.byType || {}).filter(k => k !== reqType && ((d.byType[k].subjectCodes||[]).length || (d.byType[k].specs||[]).length));
      if (left[0]) pickLkReqType(left[0]);
    }
    renderLkReqModal();
    openReqMultiSubmitModal();
  };
  window.saveLkReq = function (st, opts) {
    syncLkReqDraft(); const d = window._lkReqDraft;
    const curEx = (d && d.id) ? getReqs().find(x => x.id === d.id) : null;
    if (d.id && (!curEx || ["DELETED","COMPLETED"].includes(curEx.status))) return toast("Запись недоступна");
    if (curEx?.ownerType==="ORG" && !getUserOrgs().some(c=>c.id===curEx.ownerOrgId)) return toast("Нет прав действовать от имени компании");
    if (d.locked && (curEx.ownerType!==d.ownerType || (d.ownerType==="ORG" && d.ownerOrgId!==curEx.ownerOrgId))) return toast("Автор опубликованной записи не меняется");
    if (curEx && curEx.status === "PENDING_REVIEW") return toast("Запрос на модерации — редактирование заблокировано");
    if (st === "APPROVED" && !(curEx && curEx.status === "APPROVED")) st = "PENDING_REVIEW";
    const mode = (opts && opts.mode) || "";
    if (st === "PENDING_REVIEW" && !mode) {
      const filled = getReqFilledTypes(d);
      if (filled.length > 1) return openReqMultiSubmitModal();
    }
    const wfObj = rsoWorkFormatToFields(Array.isArray(d.workFormats) ? d.workFormats : []);
    d.workFormat = wfObj.workFormat; d.workFormatCode = wfObj.workFormatCode;
    if (st!=="DRAFT" && (!d.title.trim() || !d.desc.trim())) { d.tab = "main"; renderLkReqModal(); return toast("Заполните «Заголовок запроса» и «Требования»"); }
    const orgs = getUserOrgs(), orgObj = d.ownerType === "ORG" ? (orgs.find(o => o.id === d.ownerOrgId)) : null;
    if(d.ownerType==="ORG" && !orgObj) return toast("Выберите доступную компанию");
    if((st==="PENDING_REVIEW"||st==="APPROVED") && !d.deadline) {setLkReqTab("terms");return toast("Для публикации запроса укажите срок приёма откликов");}
    if((st==="PENDING_REVIEW"||st==="APPROVED") && d.deadline && d.deadline<"2026-12-24") {setLkReqTab("terms");return toast("Укажите актуальный срок приёма откликов");}
    const modeCombined = [d.workFormat, d.geo].filter(Boolean).join(" · ");
    const link=(d.media.refUrl || "").trim();
    if(link){try{if(new URL(link).protocol!=="https:") throw Error()}catch{ setLkReqTab("media"); return toast("Проверьте ссылку HTTPS") }}
    const cleanBudget = d.noBudget ? "" : d.budget.trim();
    const budgetMax = !d.noBudget && RSO_D04.requestTerms(d)!=="Объём помощи" && window.RSO_RULES ? RSO_RULES.parseStructuredPrice(cleanBudget) : null;
    const rsArr = Array.isArray(d.sports) ? d.sports : [];
    const rSportScope = rsArr.includes("Все виды спорта") ? "ALL" : (rsArr.length ? "SELECTED" : "UNSPECIFIED");
    const rSportCodes = rSportScope === "SELECTED" ? rsArr.map(n => window.RSO_D04 ? RSO_D04.codeOf("Sport", n) : "").filter(Boolean) : [];
    const rDirCodes = (d.directions||[]).map(n => window.RSO_D04 ? RSO_D04.codeOf("SportDirection", n) : "").filter(Boolean);
    const targets = (st === "PENDING_REVIEW" && mode === "all")
      ? getReqFilledTypes(d)
      : [{ reqType: d.reqType, data: { subjectCodes: d.subjectCodes || [], subjectCode: d.subjectCode || "", specs: d.specs || [] } }];
    if (!targets.length) return toast("Выберите тип публикации");
    if (targets.some(t=>(t.data.subjectCodes||[]).some(c=>!RSO_D04.validSubject(t.reqType,c)))) return toast("Проверьте условия каждого типа");
    targets.sort((a,b) => Number(b.reqType === d.reqType) - Number(a.reqType === d.reqType));
    const payloads = targets.map(t => {
      const codes = Array.isArray(t.data.subjectCodes) && t.data.subjectCodes.length ? t.data.subjectCodes : [t.data.subjectCode].filter(Boolean);
      const hasSp = RSO_D04.hasSpecs(t.reqType, "Request");
      const hasCat = RSO_D04.hasCategory ? RSO_D04.hasCategory(t.reqType, "Request") : ["goods","service_product"].includes(t.reqType);
      const rawSegs = hasCat ? (Array.isArray(t.data.segments) ? t.data.segments : d.segments) : [];
      const allowedNames = hasCat && RSO_D04.categoriesForType ? new Set(RSO_D04.categoriesForType(t.reqType).map(x => x.name)) : null;
      const cleanSegs = allowedNames ? rawSegs.filter(n => allowedNames.has(n)) : rawSegs;
      return {
        reqType: t.reqType,
        needsTypeReview: d.needsTypeReview && !codes.every(c => RSO_D04.validSubject(t.reqType, c)),
        sportScope: rSportScope, sportCodes: rSportCodes, sports: rSportScope==="ALL"?["Все виды спорта"]:rsArr,
        directionCodes: rDirCodes, directions: [...(d.directions||[])],
        ownerType: d.ownerType, ownerUserId: 4082, ownerOrgId: orgObj ? orgObj.id : null, ownerOrgName: orgObj ? orgObj.name : "",
        title: d.title.trim(), shortDesc: (d.shortDesc || "").trim(), desc: d.desc.trim(), budget: cleanBudget, noBudget: !!d.noBudget, budgetMax,
        deadline: d.deadline, executionDeadline: d.executionDeadline || "",
        workFormatCode: d.workFormatCode, workFormat: d.workFormat, geo: d.geo, mode: modeCombined,
        subjectCode: codes.find(c => RSO_D04.validSubject(t.reqType, c)) || "", subjectCodes: codes.filter(c => RSO_D04.validSubject(t.reqType, c)),
        respondentType: d.respondentType, respondentTypeCode: window.RSO_D04 ? (RSO_D04.codeOf("AccessRule", d.respondentType) || "any") : "any",
        showCustomerToGuests: !!d.showCustomerToGuests, segments: hasCat ? [...cleanSegs] : [], categoryCodes: hasCat ? cleanSegs.map(n=>RSO_D04.codeOf("Category",n)).filter(Boolean) : [],
        specializationCodes: hasSp ? (t.data.specs||[]).map(n=>RSO_D04.codeOf("Specialization",n)).filter(Boolean) : [],
        specs: hasSp ? [...(t.data.specs||[])] : [],
        media: { ...d.media }, status: st, rejectReason: "", deletedAt: ""
      };
    });
    if (!updateReqs(arr => {
      payloads.forEach((payload, idx) => {
        if (idx === 0 && d.id) { const i = arr.findIndex(x => x.id === d.id); if (i >= 0) arr[i] = { ...arr[i], ...payload, version: (arr[i].version || 1) + 1 }; }
        else arr.unshift({ id: "r" + Date.now() + (idx ? "_" + idx : ""), version: 1, intakeStatus: "OPEN", outcome: "NONE", createdAt: "2026-12-26", responsesCnt: 0, ...payload });
      });
    }, st === "APPROVED" ? "Правка опубликованного запроса (журнал правок)" : (d.id ? "Изменение запроса" : "Создание запроса"), `${d.title.trim()} (${payloads.length} шт.) → ${window.RSO_RULES ? RSO_RULES.STATUS_LABELS[st] : st}`)) return;
    closeLkReqEditPage();
    toast(st === "APPROVED" ? "Изменения сохранены и опубликованы" : (st === "PENDING_REVIEW" ? (payloads.length > 1 ? `Отправлено на проверку: ${payloads.length} шт.` : "Запрос отправлен на проверку") : "Черновик сохранён"));
  };
  window.setLkReqStatus = function (id, st) { let t = ""; updateReqs(arr => { const r = arr.find(x => x.id === id); if (r) { r.status = st; if (st === "COMPLETED") { r.intakeStatus = "CLOSED"; r.outcome = "CLOSED_NO_WINNER"; } if (st === "PENDING_REVIEW" || st === "APPROVED") r.rejectReason = ""; t = r.title; } }, "REQ_STATUS", `${t} → ${st}`); render(); toast(st === "HIDDEN" ? "Запрос скрыт" : st === "APPROVED" ? "Запрос опубликован" : st === "PENDING_REVIEW" ? "Отправлено на проверку" : "В черновиках"); };
  window.deleteLkReq = function (id) { let t = ""; updateReqs(arr => { const r = arr.find(x => x.id === id); if (r) { r.status = "DELETED"; r.deletedAt = "24.12.2026"; t = r.title; } }, "REQ_SOFT_DELETE", t); render(); toast("Перенесено в «Удалённые»"); };
  window.restoreLkReq = function (id) { let t = ""; updateReqs(arr => { const r = arr.find(x => x.id === id); if (r) { r.status = "DRAFT"; r.deletedAt = ""; t = r.title; } }, "REQ_RESTORE", t); render(); toast("Восстановлено в черновики"); };
  window._origUpdateSbReq = updateSbReq; updateSbReq();
  const _rParams = new URLSearchParams(location.search);
  const qTab = _rParams.get("tab");
  if (qTab === "requests") { S.page = "profile"; S.profileTab = "requests"; render(); }
  else if (qTab === "req_edit") {
    const _reqId = _rParams.get("id") || null;
    const _all = getReqs();
    const target = _all.find(x => x.id === _reqId);
    if (_reqId && (!target || target.status === "DELETED")) {
      goProfileTab("requests");
      toast("Запись недоступна");
    } else {
      window.openLkReqModal(_reqId);
    }
  }
})();
