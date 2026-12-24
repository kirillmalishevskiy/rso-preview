// Clean unified Offers list, uniform 1-row action buttons, clickable title -> info popup, 4-tab edit modal
(function () {
  const C = window.RSO_OFFER_CFG;
  if (!document.getElementById("rso-offers-css")) {
    const st = document.createElement("style");
    st.id = "rso-offers-css";
    st.textContent = `
      .off-list{display:grid;border:1px solid var(--line);border-radius:14px;overflow:hidden;background:#fff}
      .off-row{display:flex;gap:14px;align-items:flex-start;padding:14px 16px;border-bottom:1px solid var(--line);border-left:4px solid var(--navy);transition:background .12s}
      .off-row:last-child{border-bottom:0}
      .off-row:hover{background:#f8fbff}
      .off-row.is-muted{background:#f8fafc;opacity:.82}
      .off-thumb{width:96px;height:54px;aspect-ratio:16/9;border-radius:9px;flex:0 0 96px;overflow:hidden;display:grid;place-items:center;cursor:pointer;border:1px solid var(--line)}
      .off-thumb img{width:100%;height:100%;object-fit:cover;display:block}
      .off-body{min-width:0;flex:1;display:grid;gap:5px}
      .off-top{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
      .off-title-btn{background:none;border:0;padding:0;margin:0;text-align:left;font-weight:700;font-size:14.5px;color:#0f172a;cursor:pointer;line-height:1.3}
      .off-title-btn:hover{color:var(--navy);text-decoration:underline}
      .off-desc{font-size:12.8px;color:#475569;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
      .off-foot{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-top:2px}
      .off-meta{display:flex;align-items:center;gap:5px;flex-wrap:wrap;min-width:0}
      .off-tag{font-size:11px;font-weight:600;padding:2px 7px;border-radius:6px;background:#f1f5f9;color:#475569;border:1px solid #e2e8f0;white-space:nowrap}
      .off-tag.seg{background:#eef3fc;color:#12367c;border-color:#d4e1f8}
      .off-acts{display:flex;align-items:center;gap:6px;flex-shrink:0;flex-wrap:nowrap}
      .off-btn{height:28px;padding:0 11px;border-radius:8px;border:1px solid #cbd5e1;background:#fff;color:#1e293b;font-size:12px;font-weight:600;cursor:pointer;white-space:nowrap;display:inline-flex;align-items:center;justify-content:center;transition:all .12s}
      .off-btn:hover{background:#f1f5f9;border-color:#94a3b8}
      .off-btn.prim{background:var(--navy);border-color:var(--navy);color:#fff}
      .off-btn.prim:hover{background:#1b45a1}
      .off-btn.dang{color:#b91c1c;border-color:#fecaca}
      .off-btn.dang:hover{background:#fef2f2;border-color:#f87171}
      .off-price{font-weight:800;font-size:13.5px;color:var(--navy);font-variant-numeric:tabular-nums;white-space:nowrap}
      .off-info-kv{display:grid;grid-template-columns:150px 1fr;gap:8px 12px;font-size:13px;padding:10px 0;border-top:1px solid var(--line)}
      .pick-box{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:9px 12px;border:1px solid var(--line);border-radius:10px;background:#f8fafc;min-height:44px}
      .pick-list-box{max-height:300px;overflow:auto;display:grid;gap:10px;padding:10px;border:1px solid var(--line);border-radius:10px;background:#fff}
      .off-chip-x{display:inline-flex;align-items:center;gap:5px;font-size:11.5px;font-weight:600;padding:4px 9px;border-radius:999px;background:#eef3fc;color:var(--navy);border:1px solid #c7d7fb;max-width:100%;line-height:1.25}
      .off-chip-x button{border:0;background:none;color:var(--navy);cursor:pointer;padding:0;font-size:13px;line-height:1;font-weight:800;opacity:.7}
      .off-chip-x button:hover{opacity:1;color:var(--red)}
      .off-drop{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 14px;border:1.5px dashed #94a3b8;border-radius:12px;background:#f8fafc;flex-wrap:wrap}
      .off-upload-lbl{display:inline-flex;align-items:center;gap:6px;height:32px;padding:0 13px;border-radius:8px;border:1px solid var(--navy);background:#fff;color:var(--navy);font-size:12.5px;font-weight:700;cursor:pointer;white-space:nowrap}
      .off-upload-lbl:hover{background:#eef3fc}
      .off-upload-lbl input{display:none}
      .dlg-body .field input,.dlg-body .field select,.dlg-body .field textarea{height:38px;padding:0 11px;border:1px solid #cbd5e1;border-radius:10px;background:#fff;font-size:13.5px;width:100%;box-sizing:border-box}
      .dlg-body .field textarea{height:auto;min-height:80px;padding:9px 11px;line-height:1.45}
      .dlg-body .field input:focus,.dlg-body .field select:focus,.dlg-body .field textarea:focus{outline:none;border-color:var(--navy);box-shadow:0 0 0 3px rgba(22,51,127,.12)}
      .dlg-body select,.dlg-body input[type=date]{height:38px;padding:0 11px;border:1px solid #cbd5e1;border-radius:10px;background:#fff;font-size:13.5px}
      @media(max-width:720px){.off-row{flex-direction:column}.off-acts{flex-wrap:wrap}.off-info-kv{grid-template-columns:1fr}}
    `;
    document.head.appendChild(st);
  }

  function loadShared() {
    try {
      const raw = localStorage.getItem(C.KEY);
      if (raw) { const p = JSON.parse(raw); if (p && p.user && Array.isArray(p.user.offers)) return p; }
    } catch (e) {}
    return { schemaVersion: 11, version: 1, user: { id: 4082, offers: JSON.parse(JSON.stringify(C.DEFAULT_OFFERS)), requests: JSON.parse(JSON.stringify(C.DEFAULT_REQUESTS)), audit: [] }, notifications: [], responses: [], inquiries: [], deletedOrgIds: [] };
  }
  function saveShared(data) {
    try {
      data.schemaVersion = 10; data.version = (data.version || 0) + 1;
      localStorage.setItem(C.KEY, JSON.stringify(data));
      return true;
    } catch (e) { if (typeof toast === "function") toast("Не удалось сохранить изменения в браузере (превышен лимит хранилища)."); return false; }
  }
  function getOffers() { return loadShared().user.offers; }
  function getRequests() { const d = loadShared(); return Array.isArray(d.user.requests) ? d.user.requests : C.DEFAULT_REQUESTS; }
  function getUserOrgs() {
    return (typeof S !== "undefined" && Array.isArray(S.orgs) )
      ? S.orgs.filter(o => o.role).map(o => ({ id: o.id, name: String(o.name || "").replace(/\s*\(Компания [А-Я]\)\s*/g, "").trim() || o.name }))
      : [];
  }
  function updateOffers(mutator, action, detail) {
    const data = loadShared(); mutator(data.user.offers);
    if (action && Array.isArray(data.user.audit)) {
      const d = new Date(), p = n => String(n).padStart(2, "0");
      data.user.audit.unshift({ ts: `${p(d.getDate())}.${p(d.getMonth()+1)}.${d.getFullYear()} ${p(d.getHours())}:${p(d.getMinutes())}`, actor: `${S.user.firstName} ${S.user.lastName}`.trim(), action, detail });
    }
    saveShared(data); updateSbCnt();
  }
  function updateSbCnt() {
    const el = document.getElementById("sb-offers");
    if (el) el.textContent = String(getOffers().filter(o => o.status !== "DELETED").length);
  }
  function stBadge(st) {
    if (st === "APPROVED") return `<span class="badge b-ok">Опубликовано</span>`;
    if (st === "PENDING_REVIEW") return `<span class="badge b-warn">На проверке</span>`;
    if (st === "REJECTED") return `<span class="badge b-err">Отклонено</span>`;
    if (st === "HIDDEN") return `<span class="badge">Скрыто</span>`;
    if (st === "DELETED") return `<span class="badge">Удалено</span>`;
    return `<span class="badge b-info">Черновик</span>`;
  }
  function thumbHtml(o, km, clickAttr) {
    const m = o.media || {};
    const src = m.photo ? (m.photo.startsWith("img/") ? "../" + m.photo : m.photo) : "";
    const inner = src
      ? `<img src="${esc(src)}" alt="">`
      : `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="${km.color}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${km.svg}</svg>`;
    return `<button type="button" class="off-thumb" ${clickAttr||""} title="Открыть подробности" style="background:${src?"#fff":km.tint};border-color:${src?"var(--line)":km.color+"30"}">${inner}</button>`;
  }
  function actionButtons(o, closeFirst) {
    const cf = closeFirst ? "closeModal();" : "";
    const id = esc(o.id);
    if (o.status === "DELETED") {
      return `<button type="button" class="off-btn prim" onclick="${cf}restoreLkOffer('${id}')">♻️ Восстановить</button>`;
    }
    const openLink = `<a class="off-btn" style="text-decoration:none" href="../index.html#/offers/${id}" target="_blank" rel="noopener">↗️ Открыть страницу</a>`;
    const statusAct = o.status === "APPROVED"
      ? `<button type="button" class="off-btn" onclick="${cf}setLkOfferStatus('${id}','HIDDEN')">👁️ Скрыть</button>`
      : o.status === "HIDDEN"
      ? `<button type="button" class="off-btn prim" onclick="${cf}setLkOfferStatus('${id}','APPROVED')">🚀 Показать</button>`
      : o.status === "PENDING_REVIEW"
      ? `<button type="button" class="off-btn" onclick="${cf}setLkOfferStatus('${id}','DRAFT')">↩️ Отозвать</button>`
      : `<button type="button" class="off-btn prim" onclick="${cf}setLkOfferStatus('${id}','PENDING_REVIEW')">📤 На проверку</button>`;
    return `${openLink}<button type="button" class="off-btn" onclick="openLkOfferModal('${id}')">✏️ Править</button>${statusAct}<button type="button" class="off-btn dang" style="margin-left:auto" onclick="${cf}deleteLkOffer('${id}')">🗑️ Удалить</button>`;
  }
  function mediaTags(o) {
    const m = o.media || {}, out = [];
    if (m.photo) out.push(`<span class="off-tag">Фото</span>`);
    if (m.videoUrl) out.push(`<span class="off-tag">Видео</span>`);
    if (m.docName) out.push(`<span class="off-tag">${esc(m.docSize || "Файл")}</span>`);
    return out.join("");
  }

  window._lkOfferFilter = "APPROVED";
  window._lkOfferOwner = "ALL";

  window.renderProfileOffers = function () {
    const all = getOffers();
    const of = window._lkOfferOwner, byOwner = of === "ALL" ? all : all.filter(o => (o.ownerType || "USER") === of);
    const cnt = fn => byOwner.filter(fn).length;
    const f = window._lkOfferFilter;
    const list = f === "ALL" ? byOwner.filter(o => o.status !== "DELETED") : f === "DRAFTS" ? byOwner.filter(o => o.status === "DRAFT" || o.status === "REJECTED") : byOwner.filter(o => o.status === f);

    return `<div class="card stack">
      <div class="row">
        <div>
          <h2 style="margin:0">Мои предложения</h2>
          <div class="small" style="margin-top:2px">По умолчанию показаны только активные (опубликованные). Остальные — по вкладкам ниже.</div>
        </div>
        <button type="button" class="btn btn-primary" onclick="openLkOfferModal(null)">+ Создать предложение</button>
      </div>

      <div class="row" style="gap:8px;padding:8px 10px;background:var(--fill);border:1px solid var(--line);border-radius:12px">
        <div class="flex" style="gap:5px">${[["APPROVED", `Активные (${cnt(o=>o.status==="APPROVED")})`], ["PENDING_REVIEW", `На проверке (${cnt(o=>o.status==="PENDING_REVIEW")})`], ["DRAFTS", `Черновики (${cnt(o=>o.status==="DRAFT"||o.status==="REJECTED")})`], ["HIDDEN", `Скрытые (${cnt(o=>o.status==="HIDDEN")})`], ["ALL", `Все (${cnt(o=>o.status!=="DELETED")})`]].map(([k, l]) => `<button type="button" class="chip ${f===k?"sel":""}" onclick="window._lkOfferFilter='${k}';render()">${l}</button>`).join("")}</div>
        <div class="flex" style="gap:5px">${[["ALL", "Все"], ["USER", "Личное"], ["ORG", "Компании"]].map(([k, l]) => `<button type="button" class="chip ${of===k?"sel":""}" onclick="window._lkOfferOwner='${k}';render()">${l}</button>`).join("")}<button type="button" class="chip ${f==="DELETED"?"sel":""}" onclick="window._lkOfferFilter='${f==="DELETED"?"APPROVED":"DELETED"}';render()">Удалённые (${cnt(o=>o.status==="DELETED")})</button></div>
      </div>

      ${list.length ? `<div class="off-list">${list.map(o => {
        const km = C.KIND_META[o.kind] || C.KIND_META.expert_offer;
        const isOrg = o.ownerType === "ORG", isDel = o.status === "DELETED", isHid = o.status === "HIDDEN";
        const seg1 = [...(o.segments || []).slice(0, 1), ...(o.specs || []).slice(0, 1)].map(x => `<span class="off-tag seg">${esc(x)}</span>`).join("");
        const extra = Math.max(0, (o.segments||[]).length + (o.specs||[]).length - 2);
        return `<div class="off-row ${isDel||isHid?"is-muted":""}" style="border-left-color:${isDel?"#cbd5e1":km.color}">
          ${thumbHtml(o, km, `onclick="openLkOfferModal('${esc(o.id)}')"`)}
          <div class="off-body">
            <div class="off-top">
              <div class="flex" style="gap:6px">
                <span class="off-tag" style="${isOrg?"background:#e8eefc;color:var(--navy);border-color:#c7d7fb":""}">${isOrg ? esc(o.ownerOrgName) : "Личное"}</span>
                <span class="badge ${km.badge}" style="padding:1px 7px;font-size:11px">${esc(km.lbl)}</span>
                <span class="small">${esc(o.format)}</span>
              </div>
              <div class="flex" style="gap:8px">
                <span class="off-price">${esc(o.price)}</span>
                ${stBadge(o.status)}
              </div>
            </div>
            <button type="button" class="off-title-btn" title="Редактировать предложение" onclick="openLkOfferModal('${esc(o.id)}')">${esc(o.title)}</button>
            <div class="off-desc">${esc(o.desc)}</div>
            ${o.rejectReason ? `<div class="notice notice-err" style="padding:5px 9px;font-size:12px"><b>Правки:</b> ${esc(o.rejectReason)}</div>` : ""}
            <div class="off-meta" style="margin-top:2px">${o.rsoBenefit && o.rsoBenefit.enabled ? `<span class="off-tag" style="background:#fffbeb;color:#92400e;border-color:#f59e0b;font-weight:700">★ ${esc(o.rsoBenefit.badge||"Условия РСО")}</span>` : ""}${seg1}${extra?`<span class="small">+${extra}</span>`:""}${mediaTags(o)}${o.deadline?`<span class="off-tag">${esc(C.fmtDateRu(o.deadline))}</span>`:""}${o.mode?`<span class="small">${esc(o.mode)}</span>`:""}</div>
            <div class="off-acts" style="width:100%;padding-top:8px;margin-top:4px;border-top:1px solid #f1f5f9">${actionButtons(o, false)}</div>
          </div>
        </div>`;
      }).join("")}</div>` : `<div class="notice notice-info">В этом разделе предложений пока нет.</div>`}
    </div>`;
  };

  window.openLkOfferViewModal = function (id) {
    const o = getOffers().find(x => x.id === id); if (!o) return;
    const km = C.KIND_META[o.kind] || C.KIND_META.expert_offer, isOrg = o.ownerType === "ORG", m = o.media || {};
    openM(o.title, `<div class="stack">
      <div class="flex" style="gap:8px">
        <span class="off-tag" style="${isOrg?"background:#e8eefc;color:var(--navy);border-color:#c7d7fb":""}">${isOrg ? `Компания · ${esc(o.ownerOrgName)}` : "Личное предложение"}</span>
        <span class="badge ${km.badge}">${esc(km.lbl)}</span>
        <span class="badge">${esc(o.format)}</span>
        ${stBadge(o.status)}
      </div>
      ${m.photo ? `<img src="${esc(m.photo)}" alt="" style="width:100%;max-height:240px;object-fit:cover;border-radius:12px;border:1px solid var(--line)">` : ""}
      <div style="font-size:14px;line-height:1.5;color:#1e293b">${esc(o.desc)}</div>
      ${o.rejectReason ? `<div class="notice notice-err"><b>Нужны правки:</b> ${esc(o.rejectReason)}</div>` : ""}
      <div class="off-info-kv">
        <span class="small">Стоимость / условия</span><b>${esc(o.price || "по договорённости")}</b>
        <span class="small">Формат / география</span><span>${esc(o.mode || "Не указано")}</span>
        ${o.kpiText ? `<span class="small">KPI / цифры</span><span>${esc(o.kpiText)}</span>` : ""}
        <span class="small">Отрасли</span><span>${(o.segments||[]).length ? o.segments.map(x=>`<span class="off-tag seg">${esc(x)}</span>`).join(" ") : "—"}</span>
        ${o.kind==="expert_offer"?`<span class="small">Специализации</span><span>${(o.specs||[]).length ? o.specs.map(x=>`<span class="off-tag">${esc(x)}</span>`).join(" ") : "—"}</span>`:""}
        <span class="small">Целевая аудитория</span><span>${(o.audience||[]).length ? esc(o.audience.join(", ")) : "—"}</span>
        ${(o.kind==="sponsor_inventory"||o.kind==="expert_offer") ? `<span class="small">Ограничения брендов</span><span>${(()=>{const bp=o.brandPolicy||"UNSPECIFIED";if(bp==="UNSPECIFIED")return "Не указано";if(bp==="NONE")return "Без ограничений";return (o.brandRestrictionCodes||[]).map(c=>window.RSO_D04?RSO_D04.nameOf("BrandRestriction",c):c).join(", ")||esc((o.restrictions||[]).join(", "))||"Не указано";})()}</span>` : ""}
        ${m.videoUrl ? `<span class="small">Видео</span><a href="${esc(m.videoUrl)}" target="_blank" rel="noopener" style="color:var(--navy);text-decoration:underline">${esc(m.videoUrl)}</a>` : ""}
        ${m.docName ? `<span class="small">Документ</span><span class="badge b-info">${esc(m.docName)} · ${esc(m.docSize||"")}</span>` : ""}
        <span class="small">Дата создания</span><span>${esc(o.createdAt || "—")}${o.deletedAt ? ` · Удалено ${esc(o.deletedAt)}` : ""}</span>
      </div>
      <div class="row" style="padding-top:10px;border-top:1px solid var(--line)">
        <div class="off-acts">${actionButtons(o, true)}</div>
        <button type="button" class="off-btn" onclick="closeModal()">Закрыть</button>
      </div>
    </div>`);
  };

  window.openDraftGeoPicker = function (targetObjName, rerenderFnName) {
    const syncFn = targetObjName === "_lkReqDraft" ? "syncLkReqDraft" : "syncLkDraft";
    if (window[syncFn]) window[syncFn]();
    window._dgp = { targetObjName, rerenderFnName, q: "" };
    renderDraftGeoPicker();
  };
  window.renderDraftGeoPicker = function () {
    const p = window._dgp; if (!p) return;
    const q = p.q.trim().toLowerCase();
    const cur = (window[p.targetObjName] && window[p.targetObjName].geo) || "";
    const allCities = (typeof DICTS !== "undefined" && Array.isArray(DICTS.cities)) ? DICTS.cities : [{ city:"Москва", region:"г. Москва", country:"Россия" }];
    const scopes = C.GEO_SCOPES.filter(s => !q || s.toLowerCase().includes(q));
    const cities = allCities.filter(c => !q || c.city.toLowerCase().includes(q) || c.region.toLowerCase().includes(q)).slice(0, 36);
    openM("Выбор города или региона", `<div class="stack">
      <input type="text" id="dgp-q" style="width:100%;border:1px solid #cbd5e1;border-radius:10px;padding:7px 10px" value="${esc(p.q)}" placeholder="Поиск города (Москва, Сочи, Казань…)" oninput="window._dgp.q=this.value;renderDraftGeoPicker()">
      <div class="pick-list-box">
        ${scopes.length ? `<div><div class="small" style="font-weight:700;margin-bottom:5px">Широкая география</div><div class="flex" style="gap:6px">${scopes.map(s=>`<button type="button" class="off-btn ${cur===s?"prim":""}" onclick="pickDraftGeo('${esc(s)}')">${esc(s)}</button>`).join("")}</div></div>` : ""}
        <div><div class="small" style="font-weight:700;margin-bottom:5px">Города</div><div class="flex" style="gap:6px">${cities.map(c=>`<button type="button" class="off-btn ${cur===c.city?"prim":""}" style="height:26px;font-size:12px;font-weight:500" onclick="pickDraftGeo('${esc(c.city)}')">${esc(c.city)}</button>`).join("")}</div></div>
      </div>
      <div class="row" style="padding-top:8px;border-top:1px solid var(--line)"><button type="button" class="off-btn" onclick="modalBack()">← Назад</button>${cur?`<button type="button" class="off-btn dang" onclick="pickDraftGeo('')">Очистить</button>`:""}</div>
    </div>`);
    setTimeout(() => { const el = document.getElementById("dgp-q"); if (el) { el.focus(); const l = el.value.length; el.setSelectionRange(l, l); } }, 15);
  };
  window.pickDraftGeo = function (val) {
    const p = window._dgp; window[p.targetObjName].geo = val;
    if (typeof modalPopSilently === "function") modalPopSilently();
    window[p.rerenderFnName]();
  };

  window.openLkOfferModal = function (id) {
    const ex = id ? getOffers().find(x => x.id === id) : null, orgs = getUserOrgs();
    window._lkDraft = {
      id: id || null, tab: "main",
      ownerType: ex ? (ex.ownerType || "USER") : "USER",
      ownerOrgId: ex && ex.ownerOrgId ? ex.ownerOrgId : (orgs[0] ? orgs[0].id : null),
      kind: ex ? ex.kind : "expert_offer",
      offerFormatCode: ex ? (ex.offerFormatCode || (window.RSO_D04 ? (RSO_D04.formatsFor(ex.kind)[0]||{}).code : "")) : "expert_offer_advisory",
      format: ex ? ex.format : C.FORMATS.expert_offer[0],
      title: ex ? ex.title : "", desc: ex ? ex.desc : "", price: ex ? ex.price : "",
      workFormat: ex ? (ex.workFormat || "Онлайн и на месте") : "Онлайн и на месте",
      geo: ex ? (ex.geo || "") : "",
      deadline: ex ? (ex.deadline || "") : "",
      kpiText: ex ? (ex.kpiText || "") : "",
      segments: ex ? [...((ex.segments&&ex.segments.length)?ex.segments:(ex.categoryCodes||[]).map(c=>window.RSO_D04?RSO_D04.nameOf("Category",c):c))] : [],
      specs: ex ? [...((ex.specs&&ex.specs.length)?ex.specs:(ex.specializationCodes||[]).map(c=>window.RSO_D04?RSO_D04.nameOf("Specialization",c):c))] : [],
      sports: ex ? (ex.sportScope === "ALL" ? ["Все виды спорта"] : [...(ex.sports || (ex.sportCodes||[]).map(c=>window.RSO_D04?RSO_D04.nameOf("Sport",c):c))]) : [],
      directions: ex ? [...(ex.directions || (ex.directionCodes||[]).map(c=>window.RSO_D04?RSO_D04.nameOf("SportDirection",c):c))] : [],
      audience: ex ? [...((ex.audience&&ex.audience.length)?ex.audience:(ex.audienceCodes||[]).map(c=>window.RSO_D04?RSO_D04.nameOf("TargetAudience",c):c))] : [],
      brandPolicy: ex ? (ex.brandPolicy || "UNSPECIFIED") : "UNSPECIFIED",
      restrictions: ex ? [...((ex.restrictions&&ex.restrictions.length)?ex.restrictions:(ex.brandRestrictionCodes||[]).map(c=>window.RSO_D04?RSO_D04.nameOf("BrandRestriction",c):c))].filter(x => x !== "Без ограничений") : [],
      venueTypeCode: ex ? (ex.venueTypeCode || "") : "",
      venueCapacity: ex && ex.venueCapacity != null ? String(ex.venueCapacity) : "",
      venueAmenities: ex ? [...(ex.venueAmenities || [])] : [],
      rsoBenefit: ex && ex.rsoBenefit ? { ...ex.rsoBenefit } : { enabled: false, scope: "AUTH", badge: "", specialPrice: "", text: "" },
      media: ex && ex.media ? { ...ex.media } : { photo: "", videoUrl: "", docName: "", docSize: "" }
    };
    renderLkOfferModal();
  };
  window.syncLkDraft = function () {
    const d = window._lkDraft; if (!d) return; const g = id => document.getElementById(id);
    if (g("lko-title")) d.title = g("lko-title").value; if (g("lko-desc")) d.desc = g("lko-desc").value;
    if (g("lko-price")) d.price = g("lko-price").value; if (g("lko-wf")) d.workFormat = g("lko-wf").value;
    if (g("lko-dl")) d.deadline = g("lko-dl").value;
    if (g("lko-kpi")) d.kpiText = g("lko-kpi").value; if (g("lko-video")) d.media.videoUrl = g("lko-video").value;
    if (g("lko-org")) d.ownerOrgId = Number(g("lko-org").value);
    if (g("lko-fmt")) {
      const sel = g("lko-fmt");
      d.format = sel.value;
      const opt = sel.options[sel.selectedIndex];
      if (opt && opt.dataset && opt.dataset.code) d.offerFormatCode = opt.dataset.code;
      else if (window.RSO_D04) d.offerFormatCode = RSO_D04.codeOf("OfferFormat", sel.value);
    }
    if (g("lko-vtype")) d.venueTypeCode = g("lko-vtype").value;
    if (g("lko-vcap")) d.venueCapacity = g("lko-vcap").value;
    if (!d.rsoBenefit) d.rsoBenefit = { enabled: false, scope: "AUTH", badge: "", specialPrice: "", text: "" };
    if (g("lko-rb-en")) d.rsoBenefit.enabled = !!g("lko-rb-en").checked;
    if (g("lko-rb-scope")) d.rsoBenefit.scope = g("lko-rb-scope").value;
    if (g("lko-rb-badge")) d.rsoBenefit.badge = g("lko-rb-badge").value;
    if (g("lko-rb-price")) d.rsoBenefit.specialPrice = g("lko-rb-price").value;
    if (g("lko-rb-text")) d.rsoBenefit.text = g("lko-rb-text").value;
    if (g("lko-bpol")) {
      d.brandPolicy = g("lko-bpol").value;
      if (d.brandPolicy !== "EXCLUDE") d.restrictions = [];
    }
  };
  window.setLkOfferTab = function (t) { syncLkDraft(); window._lkDraft.tab = t; renderLkOfferModal(); };
  window.setLkDraftOwner = function (ot) { syncLkDraft(); const d = window._lkDraft; d.ownerType = ot; const al = ot === "ORG" ? C.ORG_KINDS : C.USER_KINDS; if (!al.includes(d.kind)) { setLkDraftKind(al[0], true); return; } renderLkOfferModal(); };
  window.setLkDraftKind = function (k, skipConfirm) {
    syncLkDraft(); const d = window._lkDraft;
    if (k === d.kind) return;
    const hasCond = (d.specs && d.specs.length) || d.venueTypeCode || d.venueCapacity || (d.venueAmenities && d.venueAmenities.length) || (d.restrictions && d.restrictions.length);
    if (!skipConfirm && hasCond && !confirm("При смене типа предложения поля, недоступные для нового типа (специализации, площадка или ограничения брендов), будут очищены. Продолжить?")) {
      renderLkOfferModal(); return;
    }
    d.kind = k;
    const fmts = window.RSO_D04 ? RSO_D04.formatsFor(k) : [];
    d.offerFormatCode = fmts[0] ? fmts[0].code : "";
    d.format = fmts[0] ? fmts[0].name : (C.FORMATS[k] ? C.FORMATS[k][0] : "");
    if (k !== "expert_offer") d.specs = [];
    if (k !== "service_product") { d.venueTypeCode = ""; d.venueCapacity = ""; d.venueAmenities = []; }
    if (k !== "sponsor_inventory" && k !== "expert_offer") { d.brandPolicy = "UNSPECIFIED"; d.restrictions = []; }
    renderLkOfferModal();
  };
  window.onLkFmtChange = function () {
    syncLkDraft(); const d = window._lkDraft;
    if (d.offerFormatCode !== "service_product_venue") { d.venueTypeCode = ""; d.venueCapacity = ""; d.venueAmenities = []; }
    renderLkOfferModal();
  };
  window.toggleLkVenueAmenity = function (code) {
    syncLkDraft(); const d = window._lkDraft;
    if (!Array.isArray(d.venueAmenities)) d.venueAmenities = [];
    const i = d.venueAmenities.indexOf(code);
    if (i >= 0) d.venueAmenities.splice(i, 1); else d.venueAmenities.push(code);
    renderLkOfferModal();
  };
  window.toggleLkDraftChip = function (field, val, max) { syncLkDraft(); const arr = window._lkDraft[field]; const i = arr.indexOf(val); if (i >= 0) arr.splice(i, 1); else if (max && arr.length >= max) return toast(`Максимум: ${max}`); else arr.push(val); renderLkOfferModal(); };
  window.pickLkOfferPhoto = function (inp) {
    const f = inp.files && inp.files[0]; if (!f) return;
    const v = window.RSO_RULES ? RSO_RULES.validateUpload(f, "offerPhoto", 0, 0) : { ok: f.size <= 5 * 1048576 };
    if (!v.ok) return toast(v.msg || "Нужно изображение JPG, PNG или WebP до 5 МБ");
    syncLkDraft(); const r = new FileReader(); r.onload = () => { window._lkDraft.media.photo = r.result; renderLkOfferModal(); }; r.readAsDataURL(f);
  };
  window.pickLkOfferDoc = function (inp) {
    const f = inp.files && inp.files[0]; if (!f) return;
    const v = window.RSO_RULES ? RSO_RULES.validateUpload(f, "offerDoc", 0, 0) : { ok: f.size <= 20 * 1048576 };
    if (!v.ok) return toast(v.msg || "Нужен PDF, PPTX или DOCX до 20 МБ");
    syncLkDraft(); window._lkDraft.media.docName = f.name; window._lkDraft.media.docSize = v.sizeLabel || (f.size > 1048576 ? (f.size / 1048576).toFixed(1) + " МБ" : Math.max(1, Math.round(f.size / 1024)) + " КБ"); renderLkOfferModal();
  };

  // Shared clean searchable picker inside the modal (no scary 62-chip walls!)
  window.openDraftDictPicker = function (targetObjName, rerenderFnName, field, title, groups, maxCount) {
    const obj = window[targetObjName]; if (!obj) return;
    window._ddp = { targetObjName, rerenderFnName, field, title, groups, maxCount, sel: [...(obj[field] || [])], q: "" };
    renderDraftDictPicker();
  };
  window.renderDraftDictPicker = function () {
    const p = window._ddp; if (!p) return;
    const q = p.q.trim().toLowerCase();
    const listHtml = p.groups.map(g => {
      const items = g.items.filter(x => !q || x.toLowerCase().includes(q));
      if (!items.length) return "";
      return `<div><div class="small" style="font-weight:700;color:#475569;margin-bottom:5px">${esc(g.group)}</div><div class="flex" style="gap:6px">${items.map(it => {
        const on = p.sel.includes(it);
        return `<button type="button" class="off-btn ${on?"prim":""}" style="height:26px;font-size:11.5px;font-weight:500" onclick="toggleDraftDictItem('${esc(it)}')">${on?"✓ ":""}${esc(it)}</button>`;
      }).join("")}</div></div>`;
    }).join("") || `<div class="notice notice-info">Ничего не найдено</div>`;
    openM(p.title, `<div class="stack">
      <div class="row" style="gap:8px"><input type="text" id="ddp-q" style="flex:1;border:1px solid #cbd5e1;border-radius:10px;padding:7px 10px" value="${esc(p.q)}" placeholder="Поиск по списку…" oninput="window._ddp.q=this.value;renderDraftDictPicker()"><span class="badge b-info">${p.sel.length} / ${p.maxCount}</span></div>
      <div class="pick-list-box">${listHtml}</div>
      <div class="row" style="padding-top:8px;border-top:1px solid var(--line)"><button type="button" class="off-btn" onclick="modalBack()">← Назад без сохранения</button><button type="button" class="off-btn prim" onclick="applyDraftDictPicker()">Применить (${p.sel.length})</button></div>
    </div>`);
    setTimeout(() => { const el = document.getElementById("ddp-q"); if (el) { el.focus(); const l = el.value.length; el.setSelectionRange(l, l); } }, 15);
  };
  window.toggleDraftDictItem = function (it) {
    const p = window._ddp;
    if (p.field === "sports") {
      if (it === "Все виды спорта") {
        p.sel = p.sel.includes(it) ? [] : ["Все виды спорта"];
        return renderDraftDictPicker();
      }
      p.sel = p.sel.filter(x => x !== "Все виды спорта");
    }
    const i = p.sel.indexOf(it);
    if (i >= 0) p.sel.splice(i, 1); else if (p.sel.length >= p.maxCount) return toast(`Максимум: ${p.maxCount}`); else p.sel.push(it);
    renderDraftDictPicker();
  };
  window.applyDraftDictPicker = function () {
    const p = window._ddp; window[p.targetObjName][p.field] = [...p.sel];
    if (typeof modalPopSilently === "function") modalPopSilently();
    window[p.rerenderFnName]();
  };

  window.removeLkDraftChip = function (field, val) {
    syncLkDraft(); const arr = window._lkDraft[field]; const i = arr.indexOf(val);
    if (i >= 0) arr.splice(i, 1); renderLkOfferModal();
  };
  function renderSelPickRow(targetName, rerenderName, field, label, hint, emptyTxt, pickerTitle, groupsExpr, maxCount, arr) {
    const syncFn = targetName === "_lkReqDraft" ? "syncLkReqDraft" : "syncLkDraft";
    return `<div class="field"><label>${label}</label>${hint ? `<div class="small" style="color:#64748b;margin:-1px 0 3px;line-height:1.35">${hint}</div>` : ""}
      <div class="pick-box">
        <div class="flex" style="gap:5px;min-width:0">${arr.length ? arr.map(x => `<span class="off-chip-x">${esc(x)}<button type="button" title="Убрать" onclick="if(window.${syncFn})window.${syncFn}();const a=window.${targetName}.${field};const i=a.indexOf('${esc(x)}');if(i>=0)a.splice(i,1);window.${rerenderName}()">×</button></span>`).join("") : `<span class="small">${emptyTxt}</span>`}</div>
        <button type="button" class="off-btn" onclick="if(window.${syncFn})window.${syncFn}();openDraftDictPicker('${targetName}','${rerenderName}','${field}','${pickerTitle}',${groupsExpr},${maxCount})">${arr.length ? "+ Ещё" : "Выбрать"}</button>
      </div>
    </div>`;
  }
  window._rsoAudGroups = [{ group: "Целевая аудитория (7)", items: C.AUDIENCES }];
  window._rsoRestrGroups = [{ group: "Ограничения по категориям брендов (5)", items: C.RESTRICTIONS }];

  window.renderLkOfferModal = function () {
    const d = window._lkDraft, orgs = getUserOrgs(), al = d.ownerType === "ORG" ? C.ORG_KINDS : C.USER_KINDS;
    const km = C.KIND_META[d.kind] || C.KIND_META.expert_offer, orgObj = orgs.find(o => o.id === d.ownerOrgId);
    const showRestr = d.kind === "sponsor_inventory" || d.kind === "expert_offer";
    const catList = (typeof DICTS !== "undefined" && DICTS.categoryGroups) ? DICTS.categoryGroups : [];
    const specList = (typeof DICTS !== "undefined" && DICTS.specGroups) ? DICTS.specGroups : [];
    const tabs = [["main", "1. Основное"], ["seg", "2. Отрасли, спорт и ЦА"], ["media", "3. Медиа и файлы"], ["pub", "4. Превью"]];

    let body = "";
    if (d.tab === "main") {
      body = `<div class="stack">
        <div class="row" style="gap:10px"><div class="flex" style="gap:6px"><button type="button" class="chip ${d.ownerType==="USER"?"sel":""}" onclick="setLkDraftOwner('USER')">Личное</button><button type="button" class="chip ${d.ownerType==="ORG"?"sel":""}" ${!orgs.length?"disabled title='Нет доступной компании'":""} onclick="setLkDraftOwner('ORG')">От компании</button>${!orgs.length?`<span class="small">Нет активной компании</span>`:""}</div>${d.ownerType === "ORG" && orgs.length ? `<select id="lko-org" style="flex:1;min-width:180px" onchange="syncLkDraft()">${orgs.map(o => `<option value="${o.id}" ${o.id===d.ownerOrgId?"selected":""}>${esc(o.name)}</option>`).join("")}</select>` : ""}</div>
        <div class="grid-2"><div class="field"><label>Тип предложения (${al.length})</label><select id="lko-kind" onchange="setLkDraftKind(this.value)">${al.map(k => `<option value="${k}" ${d.kind===k?"selected":""}>${esc(C.KIND_META[k].lbl)}</option>`).join("")}</select></div><div class="field"><label>${d.kind==="service_product"?"Что предлагаете (7 вариантов)":"Формат размещения"}</label><select id="lko-fmt" onchange="onLkFmtChange()">${(()=>{
          if (d.kind === "service_product" && window.RSO_D04) {
            return RSO_D04.serviceSubjectMenu().map(entry => entry.kind === "group"
              ? `<optgroup label="${esc(entry.label)}">${entry.items.map(it=>`<option value="${esc(it.name)}" data-code="${esc(it.code)}" ${(d.offerFormatCode===it.code||d.format===it.name)?"selected":""}>${esc(it.name)}</option>`).join("")}</optgroup>`
              : `<option value="${esc(entry.item.name)}" data-code="${esc(entry.item.code)}" ${(d.offerFormatCode===entry.item.code||d.format===entry.item.name)?"selected":""}>${esc(entry.item.name)}</option>`
            ).join("");
          }
          return (window.RSO_D04 ? RSO_D04.formatsFor(d.kind) : []).map(it => `<option value="${esc(it.name)}" data-code="${esc(it.code)}" ${(d.offerFormatCode===it.code||d.format===it.name)?"selected":""}>${esc(it.name)}</option>`).join("");
        })()}</select></div></div>
        ${(d.kind === "service_product" && d.offerFormatCode === "service_product_venue") ? `<div class="card-soft stack-sm" id="lko-venue-box" style="padding:10px 12px">
          <div class="small" style="font-weight:700;color:#1e293b">Параметры площадки (только для аренды площадки)</div>
          <div class="grid-2">
            <div class="field"><label>Тип площадки</label><select id="lko-vtype" onchange="syncLkDraft()"><option value="">Не указано</option>${(window.RSO_D04?RSO_D04.byDict("VenueType"):[]).map(v=>`<option value="${esc(v.code)}" ${d.venueTypeCode===v.code?"selected":""}>${esc(v.name)}</option>`).join("")}</select></div>
            <div class="field"><label>Вместимость (мест)</label><input type="number" id="lko-vcap" min="0" step="1" value="${esc(d.venueCapacity||"")}" placeholder="Например: 7500"></div>
          </div>
          <div class="field"><label>Оснащение</label><div class="flex" style="gap:6px;flex-wrap:wrap">${(window.RSO_D04?RSO_D04.byDict("VenueAmenity"):[]).map(a=>{const on=(d.venueAmenities||[]).includes(a.code);return `<button type="button" class="chip ${on?"sel":""}" onclick="toggleLkVenueAmenity('${esc(a.code)}')">${on?"✓ ":""}${esc(a.name)}</button>`;}).join("")}</div></div>
        </div>` : ""}
        <div class="field"><label>Заголовок *</label><input type="text" id="lko-title" value="${esc(d.title)}" placeholder="Короткое понятное название"></div>
        <div class="field"><label>Короткий текст *</label><textarea id="lko-desc" rows="3" placeholder="Что получит заказчик или партнёр…">${esc(d.desc)}</textarea></div>
        <div class="grid-2"><div class="field"><label>Стоимость / условия</label><input type="text" id="lko-price" value="${esc(d.price)}" placeholder="от 100 000 ₽ / бартер"></div><div class="field"><label>Срок действия</label><input type="date" id="lko-dl" value="${esc(d.deadline||"")}"></div></div>
        <div class="grid-2">
          <div class="field"><label>Формат работы</label><select id="lko-wf" onchange="syncLkDraft()">${C.WORK_FORMATS.map(x=>`<option ${d.workFormat===x?"selected":""}>${esc(x)}</option>`).join("")}</select></div>
          <div class="field"><label>Город / география</label><button type="button" class="btn btn-sm" style="display:flex;align-items:center;justify-content:space-between;width:100%;height:38px;padding:0 11px;border-radius:10px;border:1px solid #cbd5e1;background:#fff;font-size:13.5px;font-weight:500" onclick="openDraftGeoPicker('_lkDraft','renderLkOfferModal')"><span>${d.geo?esc(d.geo):"Выбрать город…"}</span><span class="small">Изменить</span></button></div>
        </div>
        <div class="card-soft stack-sm" style="border:1px solid #f59e0b;background:#fffbeb">
          <label style="display:flex;align-items:center;gap:8px;cursor:pointer;font-weight:700;font-size:13px;color:#78350f">
            <input type="checkbox" id="lko-rb-en" ${d.rsoBenefit && d.rsoBenefit.enabled ? "checked" : ""} onchange="syncLkDraft();renderLkOfferModal()">
            <span>★ Добавить спецусловия для РСО (подсвечивается и показывается выше в каталоге)</span>
          </label>
          ${d.rsoBenefit && d.rsoBenefit.enabled ? `<div class="grid-3">
            <div class="field"><label>Кому доступно</label><select id="lko-rb-scope" onchange="syncLkDraft()"><option value="AUTH" ${d.rsoBenefit.scope==="AUTH"?"selected":""}>Все участники РСО</option><option value="MEMBER" ${d.rsoBenefit.scope==="MEMBER"?"selected":""}>Только члены РСО</option></select></div>
            <div class="field"><label>Короткий бейдж (до 28 зн.)</label><input type="text" id="lko-rb-badge" maxlength="28" value="${esc(d.rsoBenefit.badge||"")}" placeholder="−15% для РСО"></div>
            <div class="field"><label>Спеццена (необязательно)</label><input type="text" id="lko-rb-price" value="${esc(d.rsoBenefit.specialPrice||"")}" placeholder="от 127 500 ₽"></div>
          </div>
          <div class="field"><label>Описание преимущества (до 240 зн.)</label><input type="text" id="lko-rb-text" maxlength="240" value="${esc(d.rsoBenefit.text||"")}" placeholder="Скидка, бесплатный пилот, приоритетный слот…"></div>` : ""}
        </div>
        <div style="display:none">
        </div>
      </div>`;
    } else if (d.tab === "seg") {
      body = `<div class="grid-2" style="gap:10px;align-items:start">
        ${renderSelPickRow("_lkDraft","renderLkOfferModal","segments","Отрасли","К какому рынку относится (0–5, необяз.).","Не выбрано","Отрасли","DICTS.categoryGroups",5,d.segments)}
        ${d.kind === "expert_offer" ? renderSelPickRow("_lkDraft","renderLkOfferModal","specs","Специализации","Какую функцию специалиста продаёте (0–3).","Не выбрано","Специализации","DICTS.specGroups",3,d.specs) : ""}
        ${renderSelPickRow("_lkDraft","renderLkOfferModal","sports","Виды спорта","До 15 или «Все виды спорта».","Не выбрано","Виды спорта","DICTS.sportGroups",15,d.sports||[])}
        ${renderSelPickRow("_lkDraft","renderLkOfferModal","directions","Направления спорта","Необязательно (0–9).","Не выбрано","Направления спорта","DICTS.directionGroups",9,d.directions||[])}
        ${renderSelPickRow("_lkDraft","renderLkOfferModal","audience","Целевая аудитория","Для кого предложение.","Не выбрано","Целевая аудитория","window._rsoAudGroups",7,d.audience)}
        ${showRestr ? `<div class="field"><label>Ограничения по брендам</label>
          <select id="lko-bpol" onchange="syncLkDraft();renderLkOfferModal()">
            <option value="UNSPECIFIED" ${d.brandPolicy==="UNSPECIFIED"?"selected":""}>Не указано</option>
            <option value="NONE" ${d.brandPolicy==="NONE"?"selected":""}>Без ограничений</option>
            <option value="EXCLUDE" ${d.brandPolicy==="EXCLUDE"?"selected":""}>Есть ограничения (выбрать 1–5)</option>
          </select>
        </div>` : ""}
      </div>
      ${showRestr && d.brandPolicy === "EXCLUDE" ? `<div style="margin-top:8px">${renderSelPickRow("_lkDraft","renderLkOfferModal","restrictions","Исключаемые категории брендов","Выберите от 1 до 5 категорий.","Не выбрано","Исключаемые категории","window._rsoRestrGroups",5,d.restrictions)}</div>` : ""}`;
    } else if (d.tab === "media") {
      body = `<div class="stack">
        <div class="field"><label>Обложка / фото (формат 16:9)</label>
          <div class="off-drop">
            <div class="flex" style="gap:12px;align-items:center">${thumbHtml(d, km, "")}<div><div style="font-weight:600;font-size:13px">${d.media.photo ? "Обложка загружена" : "Фото не выбрано"}</div><div class="small">Рекомендуем 16:9 (1920×1080 или 1280×720) · JPG, PNG, WebP до 5 МБ</div></div></div>
            <div class="flex" style="gap:6px"><label class="off-upload-lbl">${d.media.photo ? "Заменить фото" : "Выбрать фото"}<input type="file" accept="image/*" onchange="pickLkOfferPhoto(this)"></label>${d.media.photo ? `<button type="button" class="off-btn dang" onclick="syncLkDraft();window._lkDraft.media.photo='';renderLkOfferModal()">Убрать</button>` : ""}</div>
          </div>
        </div>
        <div class="field"><label>Ссылка на видео (RuTube / VK Видео / YouTube)</label><input type="url" id="lko-video" value="${esc(d.media.videoUrl || "")}" placeholder="https://rutube.ru/video/..."></div>
        <div class="field"><label>Документ или презентация</label>
          <div class="off-drop">
            <div><div style="font-weight:600;font-size:13px">${d.media.docName ? esc(d.media.docName) : "Файл не прикреплён"}</div><div class="small">${d.media.docName ? esc(d.media.docSize) : "PDF, PPTX или DOCX · до 20 МБ"}</div></div>
            <div class="flex" style="gap:6px"><label class="off-upload-lbl">${d.media.docName ? "Заменить файл" : "Загрузить файл"}<input type="file" accept=".pdf,.ppt,.pptx,.doc,.docx" onchange="pickLkOfferDoc(this)"></label>${d.media.docName ? `<button type="button" class="off-btn dang" onclick="syncLkDraft();window._lkDraft.media.docName='';window._lkDraft.media.docSize='';renderLkOfferModal()">Убрать</button>` : ""}</div>
          </div>
        </div>
        <div class="field"><label>Короткий KPI (опц.)</label><input type="text" id="lko-kpi" value="${esc(d.kpiText)}" placeholder="+28% выручка · 45 тыс. TG"></div>
      </div>`;
    } else {
      body = `<div class="stack"><div class="notice notice-info">После отправки предложение уйдёт <b>на проверку</b>.</div><div class="off-row" style="border:1px solid var(--line);border-radius:12px;border-left:4px solid ${km.color}">${thumbHtml(d, km, "")}<div class="off-body"><div class="off-top"><div class="flex" style="gap:5px"><span class="off-tag">${d.ownerType==="ORG"?esc(orgObj?orgObj.name:""):"Личное"}</span><span class="badge ${km.badge}">${esc(km.lbl)}</span></div><span class="off-price">${esc(d.price||"по договорённости")}</span></div><div style="font-weight:700">${esc(d.title||"Без заголовка")}</div><div class="off-desc">${esc(d.desc||"Описание не заполнено")}</div><div class="off-meta">${[...d.segments,...d.specs].slice(0,2).map(x=>`<span class="off-tag seg">${esc(x)}</span>`).join("")}${mediaTags(d)}</div></div></div></div>`;
    }

    const isEditingLive = d.id && (getOffers().find(x => x.id === d.id)?.status === "APPROVED");
    const idx = tabs.findIndex(x => x[0] === d.tab);
    openM(d.id ? "Редактировать предложение" : "Новое предложение", `<div class="stack">
      ${isEditingLive ? `<div class="notice" style="padding:7px 10px;font-size:12px">Опубликованное предложение после нажатия «На проверку» снова уйдёт <b>на проверку</b>. «Черновик» снимет публикацию. Чтобы просто временно убрать его с сайта без проверки — нажмите «Скрыть» в списке.</div>` : ""}
      <div class="tabs">${tabs.map(([k, l]) => `<button type="button" class="tab ${d.tab===k?"active":""}" onclick="setLkOfferTab('${k}')">${l}</button>`).join("")}</div>
      ${body}
      <div class="row" style="padding-top:10px;border-top:1px solid var(--line)">
        <div class="off-acts">${idx>0?`<button type="button" class="off-btn" onclick="setLkOfferTab('${tabs[idx-1][0]}')">← Назад</button>`:""}${idx<tabs.length-1?`<button type="button" class="off-btn" onclick="setLkOfferTab('${tabs[idx+1][0]}')">Далее →</button>`:""}</div>
        <div class="off-acts"><button type="button" class="off-btn" onclick="saveLkOffer('DRAFT')">${isEditingLive?"Снять и сохранить черновик":"Сохранить черновик"}</button><button type="button" class="off-btn prim" onclick="saveLkOffer('PENDING_REVIEW')">${isEditingLive?"Отправить изменения на проверку":"Отправить на проверку"}</button></div>
      </div>
    </div>`);
  };

  window.saveLkOffer = function (st) {
    syncLkDraft(); const d = window._lkDraft;
    if (!d.title.trim() || !d.desc.trim()) { d.tab = "main"; renderLkOfferModal(); return toast("Заполните заголовок и описание"); }
    const orgs = getUserOrgs(), orgObj = d.ownerType === "ORG" ? (orgs.find(o => o.id === d.ownerOrgId)) : null;
    if(d.ownerType==="ORG" && !orgObj) return toast("Выберите доступную компанию");
    if(st==="PENDING_REVIEW" && d.deadline && d.deadline<"2026-12-24") return toast("Укажите актуальную дату");
    const modeCombined = [d.workFormat, d.geo].filter(Boolean).join(" · ");
    const priceNum = window.RSO_RULES ? RSO_RULES.parseStructuredPrice(d.price) : null;
    const vid = window.RSO_RULES ? RSO_RULES.validateVideoUrl(d.media.videoUrl || "") : { ok: true, url: d.media.videoUrl || "" };
    if (!vid.ok) return toast(vid.msg);
    const bp = window.RSO_RULES && RSO_RULES.validateBrandPolicy ? RSO_RULES.validateBrandPolicy(d.kind, d.brandPolicy, d.restrictions) : { ok: true, policy: d.brandPolicy || "UNSPECIFIED", codes: [] };
    if (!bp.ok) { d.tab = "seg"; renderLkOfferModal(); return toast(bp.msg); }
    const isVenue = d.kind === "service_product" && d.offerFormatCode === "service_product_venue";
    if (isVenue && d.venueCapacity !== "" && (!/^\d+$/.test(String(d.venueCapacity).trim()))) {
      d.tab = "main"; renderLkOfferModal(); return toast("Вместимость площадки — целое неотрицательное число.");
    }
    const sArr = Array.isArray(d.sports) ? d.sports : [];
    const sportScope = sArr.includes("Все виды спорта") ? "ALL" : (sArr.length ? "SELECTED" : "UNSPECIFIED");
    const sportCodes = sportScope === "SELECTED" ? sArr.map(n => window.RSO_D04 ? RSO_D04.codeOf("Sport", n) : "").filter(Boolean) : [];
    const directionCodes = (d.directions||[]).map(n => window.RSO_D04 ? RSO_D04.codeOf("SportDirection", n) : "").filter(Boolean);
    const rbClean = (d.rsoBenefit && d.rsoBenefit.enabled) ? { enabled: true, scope: d.rsoBenefit.scope === "MEMBER" ? "MEMBER" : "AUTH", badge: (d.rsoBenefit.badge || "Условия для РСО").trim(), specialPrice: (d.rsoBenefit.specialPrice || "").trim(), text: (d.rsoBenefit.text || "").trim() } : { enabled: false, scope: "AUTH", badge: "", specialPrice: "", text: "" };
    const payload = { offerFormatCode: d.offerFormatCode, sportScope, sportCodes, sports: sportScope==="ALL"?["Все виды спорта"]:sArr, directionCodes, directions: [...(d.directions||[])], brandPolicy: bp.policy, brandRestrictionCodes: bp.codes, venueTypeCode: isVenue ? d.venueTypeCode : "", venueCapacity: isVenue && d.venueCapacity !== "" ? Number(d.venueCapacity) : null, venueAmenities: isVenue ? [...(d.venueAmenities||[])] : [], rsoBenefit: rbClean, ownerType: d.ownerType, ownerUserId: 4082, ownerOrgId: orgObj ? orgObj.id : null, ownerOrgName: orgObj ? orgObj.name : "", kind: d.kind, format: d.format, title: d.title.trim(), desc: d.desc.trim(), price: d.price.trim() || "по договорённости", priceMin: priceNum, workFormat: d.workFormat, geo: d.geo, deadline: d.deadline, mode: modeCombined, kpiText: d.kpiText.trim(), segments: [...d.segments], specs: [...d.specs], audience: [...d.audience], restrictions: ["expert_offer","sponsor_inventory"].includes(d.kind) ? [...d.restrictions] : [], media: { ...d.media, videoUrl: vid.url }, status: st, rejectReason: "", deletedAt: "" };
    updateOffers(arr => { if (d.id) { const i = arr.findIndex(x => x.id === d.id); if (i >= 0) arr[i] = { ...arr[i], ...payload, version: (arr[i].version || 1) + 1 }; } else arr.unshift({ id: "o" + Date.now(), version: 1, createdAt: "2026-12-24", publishedAt: "", ...payload }); }, d.id ? "Изменение предложения" : "Создание предложения", `${payload.title} → ${window.RSO_RULES ? RSO_RULES.STATUS_LABELS[st] : st}`);
    closeModal(); render(); toast(st === "PENDING_REVIEW" ? "Отправлено на проверку" : "Черновик сохранён");
  };
  window.setLkOfferStatus = function (id, st) { let t = ""; updateOffers(arr => { const o = arr.find(x => x.id === id); if (o) { o.status = st; if (st === "PENDING_REVIEW" || st === "APPROVED") o.rejectReason = ""; t = o.title; } }, "OFFER_STATUS", `${t} → ${st}`); render(); toast(st === "HIDDEN" ? "Скрыто" : st === "APPROVED" ? "Опубликовано" : st === "PENDING_REVIEW" ? "Отправлено на проверку" : "В черновиках"); };
  window.deleteLkOffer = function (id) { let t = ""; updateOffers(arr => { const o = arr.find(x => x.id === id); if (o) { o.status = "DELETED"; o.deletedAt = "24.12.2026"; t = o.title; } }, "OFFER_SOFT_DELETE", t); render(); toast("Перенесено в «Удалённые»"); };
  window.restoreLkOffer = function (id) { let t = ""; updateOffers(arr => { const o = arr.find(x => x.id === id); if (o) { o.status = "DRAFT"; o.deletedAt = ""; t = o.title; } }, "OFFER_RESTORE", t); render(); toast("Восстановлено в черновики"); };
  window._origUpdateSb = updateSbCnt; updateSbCnt();
  if (new URLSearchParams(location.search).get("tab") === "offers") { S.page = "profile"; S.profileTab = "offers"; render(); }
})();
