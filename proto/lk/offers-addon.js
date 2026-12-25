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
      .off-thumb{width:112px;height:63px;aspect-ratio:16/9;padding:0;margin:0;border-radius:10px;flex:0 0 112px;overflow:hidden;display:grid;place-items:center;cursor:pointer;border:0;background:#0f172a;line-height:0}
      .off-thumb img{width:100%;height:100%;object-fit:cover;object-position:center;display:block}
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
      .dlg-body .field input,.dlg-body .field select,.dlg-body .field textarea,
      .rso-edit-page .field input,.rso-edit-page .field select,.rso-edit-page .field textarea{height:38px;padding:0 11px;border:1px solid #cbd5e1;border-radius:10px;background:#fff;font-size:13.5px;width:100%;box-sizing:border-box;color:var(--ink);font-family:inherit}
      .dlg-body .field textarea,.rso-edit-page .field textarea{height:auto;min-height:92px;padding:9px 11px;line-height:1.45;resize:vertical}
      .dlg-body .field input:focus,.dlg-body .field select:focus,.dlg-body .field textarea:focus,
      .rso-edit-page .field input:focus,.rso-edit-page .field select:focus,.rso-edit-page .field textarea:focus{outline:none;border-color:var(--navy);box-shadow:0 0 0 3px rgba(22,51,127,.12)}
      .dlg-body select,.dlg-body input[type=date],.rso-edit-page select,.rso-edit-page input[type=date]{height:38px;padding:0 11px;border:1px solid #cbd5e1;border-radius:10px;background:#fff;font-size:13.5px;color:var(--ink);font-family:inherit;box-sizing:border-box}
      .rso-edit-page select{width:100%}
      .rso-owner-bar{display:flex;align-items:flex-end;justify-content:space-between;gap:12px;flex-wrap:wrap;padding:12px 14px;border:1px solid var(--line);border-radius:12px;background:#f8fafc}
      .rso-owner-seg{display:inline-flex;align-self:flex-start;padding:3px;border-radius:10px;background:#e2e8f0;gap:3px}
      .rso-owner-seg button{border:0;background:transparent;color:#334155;font-size:13px;font-weight:600;padding:6px 14px;border-radius:8px;cursor:pointer;font-family:inherit;white-space:nowrap;transition:all .12s}
      .rso-owner-seg button.active{background:#fff;color:var(--navy);box-shadow:0 1px 3px rgba(15,23,42,.12)}
      .rso-owner-seg button:disabled{opacity:.45;cursor:not-allowed}
      .rso-owner-org{flex:1;min-width:220px;max-width:360px}
      .rso-type-groups{display:grid;gap:10px}
      .rso-type-grp-lbl{font-size:11px;font-weight:700;color:#64748b;text-transform:uppercase;letter-spacing:.04em;margin-bottom:5px}
      .rso-type-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:8px}
      .rso-type-card{display:flex;flex-direction:column;gap:3px;text-align:left;padding:10px 12px;border:1px solid #cbd5e1;border-radius:11px;background:#fff;cursor:pointer;font-family:inherit;transition:all .12s;min-width:0}
      .rso-type-card:hover{border-color:#94a3b8;background:#f8fafc}
      .rso-type-card.active{border-color:var(--navy);background:#eef3fc;box-shadow:0 0 0 2px rgba(22,51,127,.14)}
      .rso-type-card.is-org-only{background:#f8fafc;border-style:dashed;opacity:.82}
      .rso-type-card.is-org-only:hover{opacity:1;border-color:var(--navy);background:#f1f5f9}
      .rso-type-head{display:flex;align-items:center;justify-content:space-between;gap:6px;width:100%}
      .rso-type-name{font-size:13px;font-weight:700;color:#0f172a;line-height:1.25}
      .rso-type-card.active .rso-type-name{color:var(--navy)}
      .rso-type-sub{font-size:11.5px;color:#64748b;line-height:1.3}
      .rso-type-lock{font-size:10px;font-weight:700;padding:1px 6px;border-radius:999px;background:#e2e8f0;color:#475569;white-space:nowrap;flex-shrink:0}
      .rso-cond-box{padding:12px 14px;border:1px solid var(--line);border-radius:12px;background:#f8fafc;display:grid;gap:8px}
      .rso-cond-grp{font-size:11px;font-weight:700;color:#64748b;margin:2px 0 4px}
      .rso-cond-chip{display:inline-flex;align-items:center;gap:4px;font-size:12.5px;font-weight:500;padding:6px 12px;border-radius:999px;border:1px solid #cbd5e1;background:#fff;color:#1e293b;cursor:pointer;font-family:inherit;transition:all .12s}
      .rso-cond-chip:hover{border-color:#94a3b8;background:#f1f5f9}
      .rso-cond-chip.active{background:var(--navy);border-color:var(--navy);color:#fff;font-weight:600}
      .rso-geo-btn{display:flex;align-items:center;justify-content:space-between;width:100%;height:38px;padding:0 11px;border-radius:10px;border:1px solid #cbd5e1;background:#fff;font-size:13.5px;font-weight:500;color:var(--ink);cursor:pointer;font-family:inherit;text-align:left;box-sizing:border-box}
      .rso-geo-btn:hover{border-color:#94a3b8;background:#f8fafc}
      .rso-edit-card{padding:20px;gap:16px}
      .rso-step-nav{display:flex;flex-wrap:wrap;gap:6px;padding-bottom:10px;border-bottom:1px solid var(--line)}
      @media(max-width:720px){.off-row{flex-direction:column}.off-thumb{width:100%;height:auto;flex:none}.off-acts{flex-wrap:wrap}.off-info-kv{grid-template-columns:1fr}.rso-type-grid{grid-template-columns:1fr}}
    `;
    document.head.appendChild(st);
  }

  function loadShared() {
    try {
      const raw = localStorage.getItem(C.KEY);
      if (raw) { const p = RSO_D04.normalizeRoles(JSON.parse(raw)); if (p && p.user && Array.isArray(p.user.offers)) return p; }
    } catch (e) {}
    return { schemaVersion: 11, version: 1, user: { id: 4082, offers: JSON.parse(JSON.stringify(C.DEFAULT_OFFERS)), requests: JSON.parse(JSON.stringify(C.DEFAULT_REQUESTS)), audit: [] }, notifications: [], responses: [], inquiries: [], deletedOrgIds: [] };
  }
  function saveShared(data) {
    try {
      data.schemaVersion = 11; data.version = (data.version || 0) + 1;
      data.productServiceVersion=8; localStorage.setItem(C.KEY, JSON.stringify(data));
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
    return `<button type="button" class="off-thumb" ${clickAttr||""} title="Открыть подробности" style="background:${src?"#0f172a":km.tint}">${inner}</button>`;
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
        const seg1 = (o.kind==="expert_offer" ? (o.specs || []).slice(0, 1) : (o.segments || []).slice(0, 1)).map(x => `<span class="off-tag seg">${esc(x)}</span>`).join("");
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
            <div class="off-meta" style="margin-top:2px">${seg1}${o.deadline?`<span class="off-tag">${esc(C.fmtDateRu(o.deadline))}</span>`:""}${o.mode?`<span class="small">${esc(o.mode)}</span>`:""}</div>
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
        <span class="small">Товары и услуги</span><span>${(o.segments||[]).length ? o.segments.map(x=>`<span class="off-tag seg">${esc(x)}</span>`).join(" ") : "—"}</span>
        ${RSO_D04.hasSpecs(o.kind)?`<span class="small">Специализации</span><span>${(o.specs||[]).length ? o.specs.map(x=>`<span class="off-tag">${esc(x)}</span>`).join(" ") : "—"}</span>`:""}
        <span class="small">Для кого</span><span>${(o.audience||[]).length ? esc(o.audience.join(", ")) : "—"}</span>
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
    const scopes = ["Вся Россия","Россия и СНГ","По всему миру",...RSO_D04.byDict("Country").map(x=>x.name).filter(x=>!["Россия","Другая страна"].includes(x)),...new Set(allCities.filter(c=>c.country==="Россия" && c.region!==("г. "+c.city)).map(c=>c.region).filter(Boolean))].filter(s => !q || s.toLowerCase().includes(q));
    const cities = allCities.filter(c => !q || c.city.toLowerCase().includes(q) || c.region.toLowerCase().includes(q));
    openM(p.targetObjName==="_lkReqDraft"?"Где нужно выполнить задачу?":"Где вы работаете?", `<div class="stack">
      <input type="text" id="dgp-q" style="width:100%;border:1px solid #cbd5e1;border-radius:10px;padding:7px 10px" value="${esc(p.q)}" placeholder="Город, регион или страна" oninput="window._dgp.q=this.value;renderDraftGeoPicker()">
      <div class="pick-list-box">
        ${scopes.length ? `<div><div class="small" style="font-weight:700;margin-bottom:5px">Страны и регионы</div><div class="flex" style="gap:6px">${scopes.slice(0,q?scopes.length:3).map(s=>`<button type="button" class="off-btn ${cur===s?"prim":""}" onclick="pickDraftGeo('${esc(s)}')">${esc(s)}</button>`).join("")}</div></div>` : ""}
        <div><div class="small" style="font-weight:700;margin-bottom:5px">Города</div><div class="flex" style="gap:6px">${cities.map(c=>`<button type="button" class="off-btn ${cur===c.city?"prim":""}" style="height:26px;font-size:12px;font-weight:500" onclick="pickDraftGeo('${esc(c.city)}')">${esc(c.city)}</button>`).join("")}</div></div>
      </div>
      <div class="row" style="padding-top:8px;border-top:1px solid var(--line)"><button type="button" class="off-btn" onclick="modalBack()">← Назад</button>${cur?`<button type="button" class="off-btn dang" onclick="pickDraftGeo('')">Очистить</button>`:""}</div>
    </div>`);
    setTimeout(() => { const el = document.getElementById("dgp-q"); if (el) { el.focus(); const l = el.value.length; el.setSelectionRange(l, l); } }, 15);
  };
  window.pickDraftGeo = function (val) {
    const p = window._dgp; window[p.targetObjName].geo = val;
    if (S.page === "offer_edit" || S.page === "req_edit") { closeModal(); render(); return; }
    if (typeof modalPopSilently === "function") modalPopSilently();
    window[p.rerenderFnName]();
  };

  window.openLkOfferModal = function (id) {
    const ex = id ? getOffers().find(x => x.id === id) : null, orgs = getUserOrgs();
    window._lkDraft = {
      id: id || null, tab: "main", prevTab: "main",
      ownerType: ex ? (ex.ownerType || "USER") : "USER",
      ownerOrgId: ex && ex.ownerOrgId ? ex.ownerOrgId : (orgs[0] ? orgs[0].id : null),
      kind: ex ? ex.kind : "expert_offer",
      needsTypeReview: !!(ex && ex.needsTypeReview),
      offerFormatCode: ex ? (ex.offerFormatCode || RSO_D04.conditionCode(ex.format)) : "",
      format: ex ? ex.format : "",
      title: ex ? ex.title : "", desc: ex ? ex.desc : "", price: ex ? ex.price : "",
      workFormat: ex ? (ex.workFormat || "Онлайн и на месте") : "Онлайн и на месте",
      geo: ex ? (ex.geo || "") : "",
      deadline: ex ? (ex.deadline || "") : "",
      kpiText: ex ? (ex.kpiText || "") : "",
      kpis: ex && Array.isArray(ex.kpis) ? ex.kpis.slice(0, 4).map(k => [String(k[0] || ""), String(k[1] || "")]) : [],
      whatIncludedText: ex && Array.isArray(ex.whatIncluded) ? ex.whatIncluded.join("\n") : "",
      whatExcludedText: ex && Array.isArray(ex.whatExcluded) ? ex.whatExcluded.join("\n") : "",
      buyerReq: ex ? (ex.buyerReq || "") : "",
      segments: ex ? [...((ex.segments&&ex.segments.length)?ex.segments:(ex.categoryCodes||[]).map(c=>window.RSO_D04?RSO_D04.nameOf("Category",c):c))] : [],
      specs: ex ? [...((ex.specs&&ex.specs.length)?ex.specs:(ex.specializationCodes||[]).map(c=>window.RSO_D04?RSO_D04.nameOf("Specialization",c):c))] : [],
      sports: ex ? (ex.sportScope === "ALL" ? ["Все виды спорта"] : [...(ex.sports || (ex.sportCodes||[]).map(c=>window.RSO_D04?RSO_D04.nameOf("Sport",c):c))]) : [],
      directions: ex ? [...(ex.directions || (ex.directionCodes||[]).map(c=>window.RSO_D04?RSO_D04.nameOf("SportDirection",c):c))] : [],
      audience: ex ? [...((ex.audience&&ex.audience.length)?ex.audience:(ex.audienceCodes||[]).map(c=>c==="individuals"?"Частные лица":(window.RSO_D04?RSO_D04.nameOf("OrgType",c):c)))] : [],
      brandPolicy: ex ? (ex.brandPolicy || "UNSPECIFIED") : "UNSPECIFIED",
      restrictions: ex ? [...((ex.restrictions&&ex.restrictions.length)?ex.restrictions:(ex.brandRestrictionCodes||[]).map(c=>window.RSO_D04?RSO_D04.nameOf("BrandRestriction",c):c))].filter(x => x !== "Без ограничений") : [],
      rsoBenefit: ex && ex.rsoBenefit ? { ...ex.rsoBenefit } : { enabled: false, scope: "AUTH", badge: "", specialPrice: "", text: "" },
      media: ex && ex.media ? { ...ex.media } : { photo: "", videoUrl: "", docName: "", docSize: "" }
    };
    window._lkOfferReturnTo = S.page === "org_card" ? { page: "org_card", orgId: S.activeOrgId, orgTab: S.orgTab } : { page: "profile", profileTab: "offers" };
    if (typeof closeModal === "function" && document.getElementById("modal")?.open) closeModal();
    S.page = "offer_edit";
    render();
    window.scrollTo({ top: 0 });
  };
  window.closeLkOfferEditPage = function () {
    const ret = window._lkOfferReturnTo;
    if (ret && ret.page === "org_card") { S.page = "org_card"; S.activeOrgId = ret.orgId; S.orgTab = ret.orgTab || "offers"; }
    else { S.page = "profile"; S.profileTab = "offers"; }
    render();
  };
  window.syncLkDraft = function () {
    const d = window._lkDraft; if (!d) return; const g = id => document.getElementById(id);
    if (g("lko-title")) d.title = g("lko-title").value; if (g("lko-desc")) d.desc = g("lko-desc").value;
    if (g("lko-price")) d.price = g("lko-price").value; if (g("lko-wf")) d.workFormat = g("lko-wf").value;
    if (g("lko-dl")) d.deadline = g("lko-dl").value;
    if (g("lko-kpi")) d.kpiText = g("lko-kpi").value; if (g("lko-video")) d.media.videoUrl = g("lko-video").value;
    if (g("lko-design-det")) d.designOpen = !!g("lko-design-det").open;
    if (Array.isArray(d.kpis)) {
      d.kpis = d.kpis.map((k, i) => [
        g("lko-kpi-v-" + i) ? g("lko-kpi-v-" + i).value : k[0],
        g("lko-kpi-t-" + i) ? g("lko-kpi-t-" + i).value : k[1]
      ]);
    }
    if (g("lko-incl")) d.whatIncludedText = g("lko-incl").value;
    if (g("lko-excl")) d.whatExcludedText = g("lko-excl").value;
    if (g("lko-breq")) d.buyerReq = g("lko-breq").value;
    if (g("lko-org")) d.ownerOrgId = Number(g("lko-org").value);
    if (g("lko-fmt")) {
      const sel = g("lko-fmt");
      d.format = sel.value;
      const opt = sel.options && sel.options[sel.selectedIndex];
      if (opt && opt.dataset && opt.dataset.code) d.offerFormatCode = opt.dataset.code;
      else if (window.RSO_D04) d.offerFormatCode = RSO_D04.conditionCode(sel.value);
    }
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
  window.setLkOfferTab = function (t) {
    syncLkDraft();
    const d = window._lkDraft; if (!d) return;
    if (t === "pub" && d.tab !== "pub") d.prevTab = d.tab || "main";
    d.tab = t;
    renderLkOfferModal();
  };
  window.toggleLkOfferPreview = function () {
    const d = window._lkDraft; if (!d) return;
    setLkOfferTab(d.tab === "pub" ? (d.prevTab || "main") : "pub");
  };
  window.addLkKpiBlock = function () {
    syncLkDraft();
    const d = window._lkDraft;
    if (!d) return;
    d.kpis = d.kpis || [];
    if (d.kpis.length >= 4) return toast("Максимум 4 блока");
    d.kpis.push(["", ""]);
    d.designOpen = true;
    renderLkOfferModal();
  };
  window.removeLkKpiBlock = function (idx) {
    syncLkDraft();
    const d = window._lkDraft;
    if (!d || !Array.isArray(d.kpis)) return;
    d.kpis.splice(idx, 1);
    d.designOpen = true;
    renderLkOfferModal();
  };
  window.setLkDraftOwner = function (ot) {
    syncLkDraft();
    const d = window._lkDraft, orgs = getUserOrgs();
    if (ot === "ORG" && !orgs.length) return toast("Сначала добавьте компанию в разделе «Мои компании»");
    d.ownerType = ot;
    if (ot === "ORG" && !d.ownerOrgId && orgs[0]) d.ownerOrgId = orgs[0].id;
    const al = ot === "ORG" ? C.ORG_KINDS : C.USER_KINDS;
    if (!al.includes(d.kind)) { setLkDraftKind(al[0], true); toast("Выбран личный тип. Для остальных 5 типов переключитесь на «От компании»"); return; }
    renderLkOfferModal();
  };
  window.setLkDraftKind = function (k, skipConfirm, autoOrg) {
    syncLkDraft(); const d = window._lkDraft, orgs = getUserOrgs();
    if (autoOrg && d.ownerType === "USER" && !C.USER_KINDS.includes(k)) {
      if (!orgs.length) return toast("Этот тип доступен только от компании — добавьте её в «Мои компании»");
      d.ownerType = "ORG";
      if (!d.ownerOrgId && orgs[0]) d.ownerOrgId = orgs[0].id;
      const orgObj = orgs.find(o => o.id === d.ownerOrgId);
      toast(`Доступно от компании — переключили на «${orgObj ? orgObj.name : "компанию"}»`);
    }
    if (k === d.kind) { renderLkOfferModal(); return; }
    const dropCond = !!d.offerFormatCode;
    const dropSpecs = Array.isArray(d.specs) && d.specs.length > 0 && !RSO_D04.hasSpecs(k);
    const dropRestr = (d.brandPolicy !== "UNSPECIFIED" || (Array.isArray(d.restrictions) && d.restrictions.length > 0)) && k !== "sponsor_inventory" && k !== "expert_offer";
    if (!skipConfirm && (dropCond || dropSpecs || dropRestr)) {
      const lost = [dropCond && "выбранные условия", dropSpecs && "специализации", dropRestr && "ограничения брендов"].filter(Boolean).join(", ");
      if (!confirm(`При смене типа будут сброшены: ${lost}. Остальные поля сохранятся. Продолжить?`)) {
        renderLkOfferModal(); return;
      }
    }
    d.kind = k;
    d.offerFormatCode = ""; d.format = "";
    if (!RSO_D04.hasSpecs(k)) d.specs = [];
    if (k !== "sponsor_inventory" && k !== "expert_offer") { d.brandPolicy = "UNSPECIFIED"; d.restrictions = []; }
    renderLkOfferModal();
  };
  window.pickLkOfferType = function (k) { setLkDraftKind(k, false, true); };
  window.pickLkOfferCond = function (code) {
    syncLkDraft(); const d = window._lkDraft; if (!d) return;
    d.offerFormatCode = code;
    d.format = window.RSO_D04 ? RSO_D04.conditionName(code) : code;
    renderLkOfferModal();
  };
  window.setLkOfferWorkFormat = function (wf) {
    syncLkDraft(); const d = window._lkDraft; if (!d) return;
    d.workFormat = wf; renderLkOfferModal();
  };
  window.rsoRenderOwnerBar = function (opts) {
    const { isOrg, orgs, ownerOrgId, selectId, userLbl, orgLbl, onUser, onOrg, onOrgChange, hint } = opts;
    return `<div class="rso-owner-bar">
      <div class="field" style="gap:5px">
        <label>От кого публикуете</label>
        <div class="rso-owner-seg" role="tablist">
          <button type="button" class="${!isOrg?"active":""}" onclick="${onUser}">${esc(userLbl)}</button>
          <button type="button" class="${isOrg?"active":""}" ${!orgs.length?"disabled title='Нет доступной компании'":""} onclick="${onOrg}">${esc(orgLbl)}</button>
        </div>
        ${hint ? `<div class="small" style="color:#64748b">${hint}</div>` : ""}
      </div>
      ${isOrg && orgs.length ? `<div class="field rso-owner-org"><label for="${selectId}">Компания</label><select id="${selectId}" onchange="${onOrgChange}">${orgs.map(o => `<option value="${o.id}" ${o.id===ownerOrgId?"selected":""}>${esc(o.name)}</option>`).join("")}</select></div>` : ""}
    </div>`;
  };
  window.rsoRenderTypeGrid = function (side, selectedCode, ownerType, onClickFn, hasOrgs) {
    const R = window.RSO_D04; if (!R) return "";
    const groups = new Map();
    for (const x of R.byDict("PublicationType")) {
      if (!groups.has(x.group)) groups.set(x.group, []);
      groups.get(x.group).push(x);
    }
    return `<div class="rso-type-groups">${[...groups].map(([grp, items]) => `<div>
      <div class="rso-type-grp-lbl">${esc(grp)}</div>
      <div class="rso-type-grid">${items.map(it => {
        const act = it.code === selectedCode;
        const orgOnly = side === "offer" && ownerType === "USER" && !C.USER_KINDS.includes(it.code);
        const sub = side === "offer" ? it.offerLabel : it.requestLabel;
        const lock = orgOnly ? `<span class="rso-type-lock">${hasOrgs ? "От компании" : "Нужна компания"}</span>` : "";
        return `<button type="button" class="rso-type-card ${act?"active":""} ${orgOnly?"is-org-only":""}" onclick="${onClickFn}('${it.code}')">
          <div class="rso-type-head"><span class="rso-type-name">${act?"✓ ":""}${esc(it.name)}</span>${lock}</div>
          <div class="rso-type-sub">${esc(sub)}</div>
        </button>`;
      }).join("")}</div>
    </div>`).join("")}</div>`;
  };
  window.rsoRenderCondPicker = function (typeCode, selectedCode, required, onPickFn, catJumpTab, catLen, specJumpHas) {
    const R = window.RSO_D04; if (!R) return "";
    const pt = R.getItem("PublicationType", typeCode);
    const menu = R.subjectMenu(typeCode);
    const curObj = selectedCode ? R.condition(selectedCode) : null;
    const renderBtn = it => {
      const on = it.code === selectedCode;
      return `<button type="button" class="rso-cond-chip ${on?"active":""}" title="${esc(it.desc||"")}" onclick="${onPickFn}('${it.code}')">${on?"✓ ":""}${esc(it.name)}</button>`;
    };
    const body = menu.some(e => e.kind === "group")
      ? menu.map(e => `<div><div class="rso-cond-grp">${esc(e.label)}</div><div class="flex" style="gap:6px;flex-wrap:wrap">${e.items.map(renderBtn).join("")}</div></div>`).join("")
      : `<div class="flex" style="gap:6px;flex-wrap:wrap">${menu.map(e => renderBtn(e.item)).join("")}</div>`;
    const extraTip = typeCode === "service_product" || typeCode === "goods"
      ? `Конкретную категорию (табло, форма, строительство, маркетинг и др. из справочника 48 позиций) выберите на вкладке <button type="button" class="pick-link" style="padding:0" onclick="${catJumpTab}">«2. Категории»${catLen?` (${catLen})`:""} →</button>.`
      : specJumpHas
        ? `Конкретную специальность (справочник 43 специализации) выберите на вкладке <button type="button" class="pick-link" style="padding:0" onclick="${catJumpTab}">«2. Категории» →</button>.`
        : "";
    return `<div class="rso-cond-box">
      <div class="row" style="gap:8px"><b style="font-size:13px;color:#0f172a">${esc(pt ? pt.field : "Формат / условия")} ${required ? "*" : `<span style="font-weight:400;color:#64748b">(необязательно — повторный клик снимает)</span>`}</b></div>
      ${body}
      ${curObj && curObj.desc ? `<div class="small" style="color:#334155;background:#fff;border:1px solid #e2e8f0;border-radius:8px;padding:7px 10px">${esc(curObj.desc)}</div>` : ""}
      ${extraTip ? `<div class="small" style="color:#64748b">${extraTip}</div>` : ""}
    </div>`;
  };
  window.onLkFmtChange = function () {
    syncLkDraft();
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
      const items = g.items.filter(x => !q || x.toLowerCase().includes(q)||RSO_D04.byDict("Specialization").some(i=>i.name===x&&RSO_D04.matchesSearch(i,q)));
      if (!items.length) return "";
      return `<div><div class="small" style="font-weight:700;color:#475569;margin-bottom:5px" ${p.field==="directions"?"hidden":""}>${esc(g.group)}</div><div class="flex" style="gap:6px">${items.map(it => {
        const on = p.sel.includes(it);
        return `<button type="button" class="off-btn ${on?"prim":""}" style="height:26px;font-size:11.5px;font-weight:500" onclick="toggleDraftDictItem('${esc(it)}')">${on?"✓ ":""}${esc(it)}</button>`;
      }).join("")}</div></div>`;
    }).join("") || `<div class="notice notice-info">Ничего не найдено</div>`;
    openM(p.title, `<div class="stack">
      <div class="row" style="gap:8px"><input type="text" id="ddp-q" style="flex:1;border:1px solid #cbd5e1;border-radius:10px;padding:7px 10px" value="${esc(p.q)}" placeholder="Поиск по списку…" oninput="window._ddp.q=this.value;renderDraftDictPicker()"><span class="badge b-info">${p.sel.length} / ${p.maxCount}</span></div>
      <div class="pick-list-box">${listHtml}${refOther(p.field)}</div>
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
    if (S.page === "offer_edit" || S.page === "req_edit") { closeModal(); render(); return; }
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
  window._rsoAudGroups = [{ group: "Типы организаций и частные лица", items: C.AUDIENCES }];
  window._rsoRestrGroups = [{ group: "Ограничения по категориям брендов (5)", items: C.RESTRICTIONS }];

  window.renderLkOfferModal = function () {
    if (S.page !== "offer_edit") S.page = "offer_edit";
    render();
  };

  window.renderLkOfferEditPage = function () {
    if (!window._lkDraft) window.openLkOfferModal(null);
    const d = window._lkDraft, orgs = getUserOrgs(), al = d.ownerType === "ORG" ? C.ORG_KINDS : C.USER_KINDS;
    const km = C.KIND_META[d.kind] || C.KIND_META.expert_offer, orgObj = orgs.find(o => o.id === d.ownerOrgId);
    const showRestr = d.kind === "sponsor_inventory" || d.kind === "expert_offer";
    const isLive = d.id && (getOffers().find(x => x.id === d.id)?.status === "APPROVED");
    const tabs = [
      ["main", "1. Основное"],
      ["cat", "2. Категории и аудитория"],
      ["price", "3. Стоимость и сроки"],
      ["benefit", d.rsoBenefit && d.rsoBenefit.enabled ? "4. ★ Спецусловия РСО ✓" : "4. ★ Спецусловия РСО"],
      ["media", "5. Контент и файлы"]
    ];
    const tabOrder = tabs.map(t => t[0]);
    const curTab = d.tab === "seg" ? "cat" : d.tab;
    const curIdx = tabOrder.indexOf(curTab);
    let body = "";

    if (curTab === "main") {
      body = `<div class="stack">
        ${rsoRenderOwnerBar({
          isOrg: d.ownerType === "ORG", orgs, ownerOrgId: d.ownerOrgId, selectId: "lko-org",
          userLbl: "Личное", orgLbl: "От компании",
          onUser: "setLkDraftOwner('USER')", onOrg: "setLkDraftOwner('ORG')", onOrgChange: "syncLkDraft()",
          hint: d.ownerType === "USER" ? "Лично доступны 3 типа. Остальные 5 — при публикации от компании." : "От компании доступны все 8 типов предложений."
        })}
        <div class="field"><label>Что вы предлагаете? * <span class="small" style="font-weight:400;color:#64748b">(все 8 типов из справочника PublicationType)</span></label>
          ${rsoRenderTypeGrid("offer", d.kind, d.ownerType, "pickLkOfferType", orgs.length > 0)}
        </div>
        ${rsoRenderCondPicker(d.kind, d.offerFormatCode, true, "pickLkOfferCond", "setLkOfferTab('cat')", (d.segments||[]).length, RSO_D04.hasSpecs(d.kind))}
        ${d.needsTypeReview?'<div class="notice">В старом предложении требуется уточнение. Проверьте тип и условия перед публикацией.</div>':""}
        <div class="field"><label for="lko-title">Заголовок предложения *</label><input type="text" id="lko-title" value="${esc(d.title)}" placeholder="${esc(RSO_D04.getItem("PublicationType",d.kind).example)}"></div>
        <div class="field">
          <label for="lko-desc">Описание предложения *</label>
          <textarea id="lko-desc" rows="5" placeholder="${esc(RSO_D04.getItem("PublicationType",d.kind).prompt)}" oninput="const el=document.getElementById('lko-desc-cnt');if(el)el.textContent=this.value.length+' зн.'">${esc(d.desc)}</textarea>
          <div id="lko-desc-cnt" class="small">${(d.desc||"").length} зн.</div>
        </div>
      </div>`;
    } else if (curTab === "cat") {
      const catPick = renderSelPickRow("_lkDraft","renderLkOfferModal","segments","🛠️ Товары и услуги (до 5)","Конкретная предметная область из справочника 48 категорий (форма, табло, стройка, маркетинг и др.).","Не выбрано","Товары и услуги","DICTS.categoryGroups",5,d.segments);
      const specPick = RSO_D04.hasSpecs(d.kind)
        ? renderSelPickRow("_lkDraft","renderLkOfferModal","specs","🧭 Специализации (до 3)","Какие профессиональные функции и навыки предлагаете?","Не выбрано","Специализации","DICTS.specGroups",3,d.specs)
        : `<div class="card-soft small" style="padding:12px">🧭 Специализации заполняются только для типов «Специалисты», «Услуги и аренда» и «Партнёрство и благотворительность».</div>`;
      body = `<div class="stack">
        <div class="grid-2" style="gap:14px;align-items:start">
          ${d.kind === "expert_offer" ? specPick + catPick : catPick + specPick}
          ${renderSelPickRow("_lkDraft","renderLkOfferModal","sports","⚽ Виды спорта (до 15)","Выберите до 15 видов спорта или отметьте «Все виды спорта».","Не выбрано","Виды спорта","DICTS.sportGroups",15,d.sports||[])}
          ${renderSelPickRow("_lkDraft","renderLkOfferModal","directions","🎯 Для какой аудитории (0–7)","Направления спорта (детско-юношеский, массовый, корпоративный и др.).","Не выбрано","Направления спорта","DICTS.directionGroups",7,d.directions||[])}
        </div>
        <div class="grid-2" style="gap:14px;align-items:start">
          ${renderSelPickRow("_lkDraft","renderLkOfferModal","audience","🏢 Кому подходит предложение","Типы организаций из единого справочника или «Частные лица».","Не выбрано","Для кого (типы организаций и частные лица)","window._rsoAudGroups",RSO_D04.limits.Offer.audienceCodes,d.audience)}
          ${showRestr ? `<div class="field"><label for="lko-bpol">Ограничения по брендам</label>
            <select id="lko-bpol" onchange="syncLkDraft();renderLkOfferModal()">
              <option value="UNSPECIFIED" ${d.brandPolicy==="UNSPECIFIED"?"selected":""}>Не указано</option>
              <option value="NONE" ${d.brandPolicy==="NONE"?"selected":""}>Без ограничений</option>
              <option value="EXCLUDE" ${d.brandPolicy==="EXCLUDE"?"selected":""}>Есть ограничения (выбрать 1–5)</option>
            </select>
            <div class="small">Доступно для рекламы/спонсорства и специалистов.</div>
          </div>` : `<div></div>`}
        </div>
        ${showRestr && d.brandPolicy === "EXCLUDE" ? renderSelPickRow("_lkDraft","renderLkOfferModal","restrictions","Исключаемые категории брендов","Выберите от 1 до 5 категорий.","Не выбрано","Исключаемые категории","window._rsoRestrGroups",5,d.restrictions) : ""}
      </div>`;
    } else if (curTab === "price") {
      body = `<div class="stack">
        <div class="grid-2">
          <div class="field"><label for="lko-price">Стоимость / условия</label><input type="text" id="lko-price" value="${esc(d.price)}" placeholder="от 100 000 ₽ / бартер / по договорённости"><div class="small">Числовое значение автоматически используется в сортировке и фильтрах каталога.</div></div>
          <div class="field"><label for="lko-dl">Срок действия предложения</label><input type="date" id="lko-dl" value="${esc(d.deadline||"")}"><div class="small">Оставьте пустым, если предложение бессрочное.</div></div>
        </div>
        <div class="grid-2">
          <div class="field"><label>Формат работы</label>
            <div class="flex" style="gap:6px;flex-wrap:wrap;min-height:38px;align-items:center">${C.WORK_FORMATS.map(x => `<button type="button" class="rso-cond-chip ${d.workFormat===x?"active":""}" onclick="setLkOfferWorkFormat('${esc(x)}')">${d.workFormat===x?"✓ ":""}${esc(x)}</button>`).join("")}</div>
          </div>
          <div class="field"><label>Где вы работаете?</label><button type="button" class="rso-geo-btn" onclick="openDraftGeoPicker('_lkDraft','renderLkOfferModal')"><span>${d.geo?esc(d.geo):"Выбрать город…"}</span><span class="small">Изменить</span></button></div>
        </div>
        <div class="field"><label for="lko-breq">Требования к заказчику (по желанию)</label><input type="text" id="lko-breq" value="${esc(d.buyerReq || "")}" placeholder="Например: согласование ТЗ за 14 дней, предоплата 30%"></div>
      </div>`;
    } else if (curTab === "benefit") {
      const en = !!(d.rsoBenefit && d.rsoBenefit.enabled);
      body = `<div class="stack">
        <div class="notice" style="background:#fffbeb;border-color:#f59e0b;color:#78350f">
          Гости видят только бейдж <b>«★ Условия для РСО»</b> без спеццены и подробностей. Полные условия открываются только авторизованным участникам платформы.
        </div>
        <label class="card-soft" style="display:flex;align-items:center;gap:10px;cursor:pointer;padding:14px 16px;border:1.5px solid ${en?"#f59e0b":"var(--line)"};background:${en?"#fffbeb":"#fff"}">
          <input type="checkbox" id="lko-rb-en" ${en?"checked":""} onchange="syncLkDraft();renderLkOfferModal()">
          <div><b style="font-size:14.5px;color:#0f172a">★ Предоставить спецусловия для участников РСО</b><div class="small">Выделяет карточку в каталоге и повышает её в сортировке «Рекомендованные».</div></div>
        </label>
        ${en ? `<div class="stack">
          <div class="grid-3">
            <div class="field"><label>Кому доступно</label><select id="lko-rb-scope" onchange="syncLkDraft()"><option value="AUTH" selected>Участники платформы РСО</option></select></div>
            <div class="field"><label>Короткий бейдж (до 28 зн.)</label><input type="text" id="lko-rb-badge" maxlength="28" value="${esc(d.rsoBenefit.badge||"")}" placeholder="−15% для РСО"></div>
            <div class="field"><label>Спеццена (необязательно)</label><input type="text" id="lko-rb-price" value="${esc(d.rsoBenefit.specialPrice||"")}" placeholder="от 127 500 ₽"></div>
          </div>
          <div class="field"><label>Описание преимущества (до 240 зн.)</label><textarea id="lko-rb-text" rows="3" maxlength="240" placeholder="Скидка, бесплатный пилот, приоритетный слот, бонусные опции…">${esc(d.rsoBenefit.text||"")}</textarea></div>
        </div>` : ""}
      </div>`;
    } else if (curTab === "media") {
      body = `<div class="stack">
        <div class="grid-2" style="gap:14px;align-items:start">
          <div class="field"><label>Обложка / фото (формат 16:9)</label>
            <div class="off-drop" style="flex-direction:column;align-items:flex-start;gap:10px">
              <div class="flex" style="gap:12px;align-items:center">${thumbHtml(d, km, "")}<div><div style="font-weight:600;font-size:13px">${d.media.photo ? "Обложка загружена" : "Фото не выбрано"}</div><div class="small">16:9 · JPG, PNG, WebP до 5 МБ</div></div></div>
              <div class="flex" style="gap:6px"><label class="off-upload-lbl">${d.media.photo ? "Заменить фото" : "Выбрать фото"}<input type="file" accept="image/*" onchange="pickLkOfferPhoto(this)"></label>${d.media.photo ? `<button type="button" class="off-btn dang" onclick="syncLkDraft();window._lkDraft.media.photo='';renderLkOfferModal()">Убрать</button>` : ""}</div>
            </div>
          </div>
          <div class="stack-sm">
            <div class="field"><label>Ссылка на видео (RuTube / VK Видео / YouTube)</label><input type="url" id="lko-video" value="${esc(d.media.videoUrl || "")}" placeholder="https://rutube.ru/video/..."></div>
            <div class="field"><label>Документ или презентация</label>
              <div class="off-drop">
                <div><div style="font-weight:600;font-size:13px">${d.media.docName ? esc(d.media.docName) : "Файл не прикреплён"}</div><div class="small">${d.media.docName ? esc(d.media.docSize) : "PDF, PPTX или DOCX · до 20 МБ"}</div></div>
                <div class="flex" style="gap:6px"><label class="off-upload-lbl">${d.media.docName ? "Заменить" : "Загрузить"}<input type="file" accept=".pdf,.ppt,.pptx,.doc,.docx" onchange="pickLkOfferDoc(this)"></label>${d.media.docName ? `<button type="button" class="off-btn dang" onclick="syncLkDraft();window._lkDraft.media.docName='';window._lkDraft.media.docSize='';renderLkOfferModal()">×</button>` : ""}</div>
              </div>
            </div>
          </div>
        </div>
        <div class="card-soft stack" style="padding:14px">
          <h3 style="margin:0">Состав и показатели карточки (по желанию)</h3>
          <div class="field"><label>Краткий результат в цифрах (одна строка)</label><input type="text" id="lko-kpi" value="${esc(d.kpiText)}" placeholder="+28% выручка · 45 тыс. TG"></div>
          <div class="field">
            <label>Ключевые факты / цифры (до 4 блоков)</label>
            <div class="stack-sm" style="gap:6px">
              ${(d.kpis || []).map((k, i) => `<div style="display:grid;grid-template-columns:130px 1fr auto;gap:6px;align-items:center">
                <input type="text" id="lko-kpi-v-${i}" value="${esc(k[0])}" placeholder="12 лет / +28%">
                <input type="text" id="lko-kpi-t-${i}" value="${esc(k[1])}" placeholder="Короткое описание">
                <button type="button" class="off-btn dang" title="Удалить блок" onclick="removeLkKpiBlock(${i})">×</button>
              </div>`).join("")}
              <div><button type="button" class="off-btn" ${(d.kpis||[]).length>=4?"disabled":""} onclick="addLkKpiBlock()">+ Добавить блок</button></div>
            </div>
          </div>
          <div class="grid-2">
            <div class="field"><label>Что входит (по пункту на строку)</label><textarea id="lko-incl" rows="3" placeholder="Интервью с руководством&#10;План роста выручки">${esc(d.whatIncludedText || "")}</textarea></div>
            <div class="field"><label>Что не входит (по пункту на строку)</label><textarea id="lko-excl" rows="3" placeholder="Прямые продажи&#10;Разработка сайта">${esc(d.whatExcludedText || "")}</textarea></div>
          </div>
        </div>
      </div>`;
    } else {
      body = `<div class="stack">
        <div class="notice notice-info">Так карточка будет выглядеть в каталоге. После отправки предложение уйдёт <b>на проверку</b>.</div>
        <div class="off-row" style="border:1px solid var(--line);border-radius:12px;border-left:4px solid ${km.color}">${thumbHtml(d, km, "")}<div class="off-body"><div class="off-top"><div class="flex" style="gap:5px"><span class="off-tag">${d.ownerType==="ORG"?esc(orgObj?orgObj.name:""):"Личное"}</span><span class="badge ${km.badge}">${esc(km.lbl)}</span>${d.rsoBenefit&&d.rsoBenefit.enabled?`<span class="badge b-warn">★ ${esc(d.rsoBenefit.badge||"Условия для РСО")}</span>`:""}</div><span class="off-price">${esc(d.price||"по договорённости")}</span></div><div style="font-weight:700;font-size:16px">${esc(d.title||"Без заголовка")}</div><div class="off-desc">${esc(d.desc||"Описание не заполнено")}</div><div class="off-meta">${(d.kind==="expert_offer"?[...d.specs,...d.segments]:[...d.segments,...d.specs]).slice(0,4).map(x=>`<span class="off-tag seg">${esc(x)}</span>`).join("")}${mediaTags(d)}</div></div></div>
        <div class="grid-2">
          <div class="card-soft stack-sm"><h3>Параметры публикации</h3><div class="small">Формат: <b>${esc(d.workFormat||"—")}</b> · Гео: <b>${esc(d.geo||"—")}</b></div><div class="small">Срок действия: <b>${esc(d.deadline||"Бессрочно")}</b></div><div class="small">Для кого: <b>${esc((d.audience||[]).join(", ")||"Не указано")}</b></div></div>
          <div class="card-soft stack-sm"><h3>Спорт и ограничения</h3><div class="small">Виды спорта: <b>${esc((d.sports||[]).join(", ")||"Не указано")}</b></div><div class="small">Направления: <b>${esc((d.directions||[]).join(", ")||"Не указано")}</b></div>${showRestr?`<div class="small">Ограничения по брендам: <b>${esc(d.brandPolicy==="EXCLUDE"?(d.restrictions||[]).join(", "):d.brandPolicy==="NONE"?"Без ограничений":"Не указано")}</b></div>`:""}</div>
        </div>
      </div>`;
    }

    const isPreview = curTab === "pub";
    return `<div class="stack rso-edit-page">
      <div class="row">
        <div class="flex" style="gap:10px;min-width:0">
          <button type="button" class="btn btn-sm" onclick="closeLkOfferEditPage()">← Мои предложения</button>
          <div style="min-width:0">
            <h1 style="font-size:21px">${d.id ? "Редактирование <span>предложения</span>" : "Новое <span>предложение</span>"}</h1>
            <div class="muted">${isLive ? "Опубликованное предложение: изменения снова уйдут на модерацию, «Черновик» снимет с сайта." : "Заполните разделы по шагам и посмотрите предпросмотр перед отправкой на проверку."}</div>
          </div>
        </div>
        <div class="flex" style="gap:6px">
          <button type="button" class="btn btn-sm ${isPreview?"btn-primary":""}" onclick="toggleLkOfferPreview()">${isPreview?"← Вернуться к форме":"👁 Предпросмотр"}</button>
          ${d.id ? `<a class="btn btn-sm" style="text-decoration:none" href="../?v=rso30#/offers/${esc(d.id)}" target="_blank" rel="noopener">Открыть на сайте ↗</a>` : ""}
        </div>
      </div>
      ${isPreview ? "" : `<div class="tabs">${tabs.map(([k, l]) => `<button type="button" class="tab ${curTab===k?"active":""}" onclick="setLkOfferTab('${k}')">${l}</button>`).join("")}</div>`}
      <div class="card stack rso-edit-card">${body}
        <div class="row" style="padding-top:12px;border-top:1px solid var(--line)">
          <div class="flex" style="gap:6px">
            ${!isPreview && curIdx > 0 ? `<button type="button" class="btn btn-sm" onclick="setLkOfferTab('${tabOrder[curIdx-1]}')">← Назад</button>` : ""}
            ${!isPreview && curIdx < tabOrder.length - 1 ? `<button type="button" class="btn btn-sm" onclick="setLkOfferTab('${tabOrder[curIdx+1]}')">Далее →</button>` : ""}
          </div>
          <div class="flex" style="gap:8px">
            <button type="button" class="btn btn-sm" onclick="saveLkOffer('DRAFT')">${isLive?"Снять в черновик":"Сохранить черновик"}</button>
            <button type="button" class="btn btn-primary btn-sm" onclick="saveLkOffer('PENDING_REVIEW')">${isLive?"Отправить изменения на проверку":"Отправить на проверку"}</button>
          </div>
        </div>
      </div>
    </div>`;
  };

  window.saveLkOffer = function (st) {
    syncLkDraft(); const d = window._lkDraft;
    if(st!=="DRAFT" && RSO_D04.condition(d.offerFormatCode)?.group!==d.kind){d.tab="main";renderLkOfferModal();return toast("Уточните условия предложения");}
    if (st!=="DRAFT" && (!d.title.trim() || !d.desc.trim())) { d.tab = "main"; renderLkOfferModal(); return toast("Заполните заголовок и описание"); }
    const orgs = getUserOrgs(), orgObj = d.ownerType === "ORG" ? (orgs.find(o => o.id === d.ownerOrgId)) : null;
    if(d.ownerType==="ORG" && !orgObj) return toast("Выберите доступную компанию");
    if(st==="PENDING_REVIEW" && d.deadline && d.deadline<"2026-12-24") return toast("Укажите актуальную дату");
    const modeCombined = [d.workFormat, d.geo].filter(Boolean).join(" · ");
    const priceNum = window.RSO_RULES ? RSO_RULES.parseStructuredPrice(d.price) : null;
    const vid = window.RSO_RULES ? RSO_RULES.validateVideoUrl(d.media.videoUrl || "") : { ok: true, url: d.media.videoUrl || "" };
    if (!vid.ok) { d.tab="media"; renderLkOfferModal(); return toast(vid.msg); }
    const bp = window.RSO_RULES && RSO_RULES.validateBrandPolicy ? RSO_RULES.validateBrandPolicy(d.kind, d.brandPolicy, d.restrictions) : { ok: true, policy: d.brandPolicy || "UNSPECIFIED", codes: [] };
    if (!bp.ok) { d.tab = "cat"; renderLkOfferModal(); return toast(bp.msg); }
    const sArr = Array.isArray(d.sports) ? d.sports : [];
    const sportScope = sArr.includes("Все виды спорта") ? "ALL" : (sArr.length ? "SELECTED" : "UNSPECIFIED");
    const sportCodes = sportScope === "SELECTED" ? sArr.map(n => window.RSO_D04 ? RSO_D04.codeOf("Sport", n) : "").filter(Boolean) : [];
    const directionCodes = (d.directions||[]).map(n => window.RSO_D04 ? RSO_D04.codeOf("SportDirection", n) : "").filter(Boolean);
    const rbClean = (d.rsoBenefit && d.rsoBenefit.enabled) ? { enabled: true, scope: "AUTH", badge: (d.rsoBenefit.badge || "Условия для РСО").trim(), specialPrice: (d.rsoBenefit.specialPrice || "").trim(), text: (d.rsoBenefit.text || "").trim() } : { enabled: false, scope: "AUTH", badge: "", specialPrice: "", text: "" };
    const kpisClean = (d.kpis || []).map(k => [String(k[0] || "").trim(), String(k[1] || "").trim()]).filter(k => k[0] || k[1]).slice(0, 4);
    const whatIncluded = (d.whatIncludedText || "").split(/\r?\n/).map(s => s.trim()).filter(Boolean);
    const whatExcluded = (d.whatExcludedText || "").split(/\r?\n/).map(s => s.trim()).filter(Boolean);
    const buyerReq = (d.buyerReq || "").trim();
    const payload = { needsTypeReview: !!(d.needsTypeReview && !RSO_D04.validSubject(d.kind, d.offerFormatCode)), offerFormatCode: d.offerFormatCode, sportScope, sportCodes, sports: sportScope==="ALL"?["Все виды спорта"]:sArr, directionCodes, directions: [...(d.directions||[])], brandPolicy: bp.policy, brandRestrictionCodes: bp.codes, rsoBenefit: rbClean, ownerType: d.ownerType, ownerUserId: 4082, ownerOrgId: orgObj ? orgObj.id : null, ownerOrgName: orgObj ? orgObj.name : "", kind: d.kind, format: d.format, title: d.title.trim(), desc: d.desc.trim(), price: d.price.trim() || "по договорённости", priceMin: priceNum, workFormat: d.workFormat, geo: d.geo, deadline: d.deadline, mode: modeCombined, kpiText: d.kpiText.trim(), kpis: kpisClean, whatIncluded, whatExcluded, buyerReq, segments: [...d.segments], categoryCodes:d.segments.map(n=>RSO_D04.codeOf("Category",n)).filter(Boolean), specs:RSO_D04.hasSpecs(d.kind)?[...d.specs]:[], specializationCodes:RSO_D04.hasSpecs(d.kind)?d.specs.map(n=>RSO_D04.codeOf("Specialization",n)).filter(Boolean):[], audience: [...d.audience], audienceCodes: RSO_D04.recipientCodes(d.audience), restrictions: ["expert_offer","sponsor_inventory"].includes(d.kind) ? [...d.restrictions] : [], media: { ...d.media, videoUrl: vid.url }, status: st, rejectReason: "", deletedAt: "" };
    updateOffers(arr => { if (d.id) { const i = arr.findIndex(x => x.id === d.id); if (i >= 0) arr[i] = { ...arr[i], ...payload, version: (arr[i].version || 1) + 1 }; } else arr.unshift({ id: "o" + Date.now(), version: 1, createdAt: "2026-12-24", publishedAt: "", ...payload }); }, d.id ? "Изменение предложения" : "Создание предложения", `${payload.title} → ${window.RSO_RULES ? RSO_RULES.STATUS_LABELS[st] : st}`);
    closeLkOfferEditPage(); toast(st === "PENDING_REVIEW" ? "Отправлено на проверку" : "Черновик сохранён");
  };
  window.setLkOfferStatus = function (id, st) { let t = ""; updateOffers(arr => { const o = arr.find(x => x.id === id); if (o) { o.status = st; if (st === "PENDING_REVIEW" || st === "APPROVED") o.rejectReason = ""; t = o.title; } }, "OFFER_STATUS", `${t} → ${st}`); render(); toast(st === "HIDDEN" ? "Скрыто" : st === "APPROVED" ? "Опубликовано" : st === "PENDING_REVIEW" ? "Отправлено на проверку" : "В черновиках"); };
  window.deleteLkOffer = function (id) { let t = ""; updateOffers(arr => { const o = arr.find(x => x.id === id); if (o) { o.status = "DELETED"; o.deletedAt = "24.12.2026"; t = o.title; } }, "OFFER_SOFT_DELETE", t); render(); toast("Перенесено в «Удалённые»"); };
  window.restoreLkOffer = function (id) { let t = ""; updateOffers(arr => { const o = arr.find(x => x.id === id); if (o) { o.status = "DRAFT"; o.deletedAt = ""; t = o.title; } }, "OFFER_RESTORE", t); render(); toast("Восстановлено в черновики"); };
  window._origUpdateSb = updateSbCnt; updateSbCnt();
  const _oParams = new URLSearchParams(location.search);
  if (_oParams.get("tab") === "offers") { S.page = "profile"; S.profileTab = "offers"; render(); }
  else if (_oParams.get("tab") === "offer_edit") { window.openLkOfferModal(_oParams.get("id") || null); }
})();
