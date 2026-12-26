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
      .dlg-body .field input[type=checkbox],.rso-edit-page .field input[type=checkbox]{width:16px!important;height:16px!important;min-width:16px!important;padding:0!important;border-radius:4px;flex:0 0 16px;accent-color:var(--navy);cursor:pointer;margin:0}
      .rso-chk-inline{display:inline-flex!important;align-items:center;gap:6px;white-space:nowrap;cursor:pointer;font-weight:600;color:#334155;font-size:12px;margin:0}
      .dlg-body .field textarea,.rso-edit-page .field textarea{height:auto;min-height:92px;padding:9px 11px;line-height:1.45;resize:vertical}
      .dlg-body .field input:focus,.dlg-body .field select:focus,.dlg-body .field textarea:focus,
      .rso-edit-page .field input:focus,.rso-edit-page .field select:focus,.rso-edit-page .field textarea:focus{outline:none;border-color:var(--navy);box-shadow:0 0 0 3px rgba(22,51,127,.12)}
      .dlg-body select,.dlg-body input[type=date],.rso-edit-page select,.rso-edit-page input[type=date]{height:38px;padding:0 11px;border:1px solid #cbd5e1;border-radius:10px;background:#fff;font-size:13.5px;color:var(--ink);font-family:inherit;box-sizing:border-box}
      .rso-edit-page select{width:100%}
      .rso-owner-bar{display:flex;align-items:center;gap:12px;flex-wrap:wrap;padding:8px 12px;border:1px solid var(--line);border-radius:11px;background:#f8fafc}
      .rso-owner-lbl{font-size:12.5px;font-weight:700;color:#334155;white-space:nowrap}
      .rso-owner-seg{display:inline-flex;padding:2px;border-radius:9px;background:#e2e8f0;gap:2px}
      .rso-owner-seg button{border:0;background:transparent;color:#334155;font-size:12.5px;font-weight:600;padding:5px 12px;border-radius:7px;cursor:pointer;font-family:inherit;white-space:nowrap;transition:all .12s}
      .rso-owner-seg button.active{background:#fff;color:var(--navy);box-shadow:0 1px 3px rgba(15,23,42,.12)}
      .rso-owner-seg button:disabled{opacity:.45;cursor:not-allowed}
      .rso-owner-org{min-width:200px;max-width:300px;flex:0 1 260px}
      .rso-owner-org select{height:32px!important;padding:0 9px!important;font-size:12.5px!important}
      .rso-type-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}
      .rso-type-card{display:flex;flex-direction:column;gap:2px;text-align:left;padding:7px 10px;border:1px solid #cbd5e1;border-radius:10px;background:#fff;cursor:pointer;font-family:inherit;transition:all .12s;min-width:0}
      .rso-type-card:hover{border-color:#94a3b8;background:#f8fafc}
      .rso-type-card.active{border-color:var(--navy);background:var(--navy);color:#fff;box-shadow:0 4px 12px rgba(22,51,127,.22)}
      .rso-type-card.is-org-only{background:#f8fafc;border-style:dashed;opacity:.82}
      .rso-type-card.is-org-only:hover{opacity:1;border-color:var(--navy);background:#f1f5f9}
      .rso-type-head{display:flex;align-items:center;justify-content:space-between;gap:5px;width:100%;min-width:0}
      .rso-type-name{font-size:12.5px;font-weight:700;color:#0f172a;line-height:1.25;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
      .rso-type-card.active .rso-type-name{color:#fff}
      .rso-type-sub{font-size:11px;color:#64748b;line-height:1.25;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
      .rso-type-card.active .rso-type-sub{color:rgba(255,255,255,.86)}
      .rso-type-lock{font-size:9.5px;font-weight:700;padding:1px 5px;border-radius:999px;background:#e2e8f0;color:#475569;white-space:nowrap;flex-shrink:0}
      .rso-cond-box{padding:10px 12px;border:1px solid var(--line);border-radius:11px;background:#f8fafc;display:grid;gap:7px}
      .rso-cond-grp{font-size:11px;font-weight:700;color:#64748b;margin:2px 0 4px}
      .rso-cond-chip{display:inline-flex;align-items:center;gap:4px;font-size:12px;font-weight:500;padding:5px 11px;border-radius:999px;border:1px solid #cbd5e1;background:#fff;color:#1e293b;cursor:pointer;font-family:inherit;transition:all .12s}
      .rso-cond-chip:hover{border-color:#94a3b8;background:#f1f5f9}
      .rso-cond-chip.active{background:var(--navy);border-color:var(--navy);color:#fff;font-weight:600}
      .rso-geo-btn{display:flex;align-items:center;justify-content:space-between;width:100%;height:38px;padding:0 11px;border-radius:10px;border:1px solid #cbd5e1;background:#fff;font-size:13.5px;font-weight:500;color:var(--ink);cursor:pointer;font-family:inherit;text-align:left;box-sizing:border-box}
      .rso-geo-btn:hover{border-color:#94a3b8;background:#f8fafc}
      .rso-edit-card{padding:16px 18px;gap:12px}
      .rso-step-nav{display:flex;flex-wrap:wrap;gap:6px;padding-bottom:10px;border-bottom:1px solid var(--line)}
      .rso-aud-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
      .rso-aud-col{border:1px solid var(--line);border-radius:12px;padding:11px 12px;background:#fff;display:grid;gap:2px;align-content:start}
      .rso-aud-grp{font-size:13px;font-weight:700;color:var(--ink);padding-bottom:6px;margin-bottom:3px;border-bottom:1px solid #f1f5f9;line-height:1.3}
      .rso-aud-chk{display:flex;align-items:flex-start;gap:7px;font:500 13px/1.32 "Onest",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#1e293b;cursor:pointer;padding:4px 6px;margin:0;border-radius:8px;border:1px solid transparent;transition:all .12s}
      .rso-aud-chk:hover{background:#f8fafc}
      .rso-aud-chk.checked{background:#eef3fc;border-color:#c7d7fb;color:var(--navy);font-weight:600}
      .rso-aud-chk input{width:16px!important;height:16px!important;min-width:16px!important;margin:1px 0 0;accent-color:var(--navy);cursor:pointer;flex:0 0 16px}
      .rso-geo-flag-btn{display:inline-flex!important;align-items:center;gap:5px}
      .rso-geo-subbox{max-height:102px;overflow:auto;display:flex;flex-wrap:wrap;gap:5px;padding:6px;border:1px solid #e2e8f0;border-radius:9px;background:#f8fafc}
      @media(max-width:1080px){.rso-type-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.rso-aud-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
      @media(max-width:720px){.off-row{flex-direction:column}.off-thumb{width:100%;height:auto;flex:none}.off-acts{flex-wrap:wrap}.off-info-kv{grid-template-columns:1fr}.rso-type-grid,.rso-aud-grid{grid-template-columns:1fr}.rso-owner-org{max-width:100%;flex:1 1 100%}}
    `;
    document.head.appendChild(st);
  }

  function loadShared() {
    try {
      const raw = localStorage.getItem(C.KEY);
      if (raw) {
        const p = RSO_D04.normalizeRoles(JSON.parse(raw));
        if (p && p.user && Array.isArray(p.user.offers)) {
          p.user.offers = p.user.offers.map(o => o && o.kind === "expert_offer" ? { ...o, kind: "service_product", offerFormatCode: "service_product_service", offerFormatCodes: ["service_product_service"], format: "Работы или услуги", needsTypeReview: true } : o);
          return p;
        }
      }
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
      ? S.orgs.filter(o => ["OWNER","ADMIN","MANAGER"].includes(o.role) && !o.deleted && !o.suspended && o.modStatus === "APPROVED").map(o => ({ id: o.id, name: String(o.name || "").replace(/\s*\(Компания [А-Я]\)\s*/g, "").trim() || o.name }))
      : [];
  }
  function updateOffers(mutator, action, detail) {
    const data = loadShared(); mutator(data.user.offers);
    if (action && Array.isArray(data.user.audit)) {
      const d = new Date(), p = n => String(n).padStart(2, "0");
      data.user.audit.unshift({ ts: `${p(d.getDate())}.${p(d.getMonth()+1)}.${d.getFullYear()} ${p(d.getHours())}:${p(d.getMinutes())}`, actor: `${S.user.firstName} ${S.user.lastName}`.trim(), action, detail });
    }
    if (!saveShared(data)) return false;
    updateSbCnt();
    return true;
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
    const isPending = o.status === "PENDING_REVIEW";
    const editBtn = isPending
      ? `<button type="button" class="off-btn" disabled title="На модерации — сначала нажмите «Отозвать»" style="opacity:.52;cursor:not-allowed">🔒 Править</button>`
      : `<button type="button" class="off-btn" onclick="openLkOfferModal('${id}')">✏️ Править</button>`;
    const statusAct = o.status === "APPROVED"
      ? `<button type="button" class="off-btn" onclick="${cf}setLkOfferStatus('${id}','HIDDEN')">👁️ Скрыть</button>`
      : o.status === "HIDDEN"
      ? `<button type="button" class="off-btn prim" onclick="${cf}setLkOfferStatus('${id}','APPROVED')">🚀 Показать</button>`
      : isPending
      ? `<button type="button" class="off-btn" onclick="${cf}setLkOfferStatus('${id}','DRAFT')">↩️ Отозвать</button>`
      : `<button type="button" class="off-btn prim" onclick="${cf}openLkOfferModal('${id}');saveLkOffer('PENDING_REVIEW')">📤 На проверку</button>`;
    return `${openLink}${editBtn}${statusAct}<button type="button" class="off-btn dang" style="margin-left:auto" onclick="${cf}deleteLkOffer('${id}')">🗑️ Удалить</button>`;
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
        const isOrg = o.ownerType === "ORG", isDel = o.status === "DELETED", isHid = o.status === "HIDDEN", isPend = o.status === "PENDING_REVIEW";
        const openAct = isPend ? `openLkOfferViewModal('${esc(o.id)}')` : `openLkOfferModal('${esc(o.id)}')`;
        const seg1 = (o.kind==="expert_offer" ? (o.specs || []).slice(0, 1) : ((window.RSO_D04 && RSO_D04.hasCategory && RSO_D04.hasCategory(o.kind)) ? (o.segments || []).slice(0, 1) : [])).map(x => `<span class="off-tag seg">${esc(x)}</span>`).join("");
        const extra = Math.max(0, (o.segments||[]).length + (o.specs||[]).length - 2);
        return `<div class="off-row ${isDel||isHid?"is-muted":""}" style="border-left-color:${isDel?"#cbd5e1":km.color}">
          ${thumbHtml(o, km, `onclick="${openAct}"`)}
          <div class="off-body">
            <div class="off-top">
              <div class="flex" style="gap:6px">
                <span class="off-tag" style="${isOrg?"background:#e8eefc;color:var(--navy);border-color:#c7d7fb":""}">${isOrg ? esc(o.ownerOrgName) : "Личное"}</span>
                <span class="badge ${km.badge}" style="padding:1px 7px;font-size:11px">${esc(km.lbl)}</span>
                <span class="small">${esc(o.format)}</span>
              </div>
              <div class="flex" style="gap:8px">
                <span class="off-price">${esc((o.price&&String(o.price).trim())||"Без цены")}</span>
                ${stBadge(o.status)}
              </div>
            </div>
            <button type="button" class="off-title-btn" title="${isPend?"На модерации — просмотр":"Редактировать предложение"}" onclick="${openAct}">${esc(o.title)}</button>
            <div class="off-desc">${esc(o.desc)}</div>
            ${o.rejectReason ? `<div class="notice notice-err" style="padding:5px 9px;font-size:12px"><b>Правки:</b> ${esc(o.rejectReason)}</div>` : ""}
            <div class="off-meta" style="margin-top:2px">${seg1}${o.deadline?`<span class="off-tag">${esc(C.fmtDateRu(o.deadline))}</span>`:""}${(()=>{const mTxt=o.mode||[o.workFormat,o.geo].filter(Boolean).join(" · ");return mTxt?`<span class="small">${esc(mTxt)}</span>`:"";})()}</div>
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
      ${m.photo ? `<img src="${esc(m.photo.startsWith("img/") ? "../" + m.photo : m.photo)}" alt="" style="width:100%;max-height:240px;object-fit:cover;border-radius:12px;border:1px solid var(--line)">` : ""}
      <div style="font-size:14px;line-height:1.5;color:#1e293b">${esc(o.desc)}</div>
      ${o.rejectReason ? `<div class="notice notice-err"><b>Нужны правки:</b> ${esc(o.rejectReason)}</div>` : ""}
      <div class="off-info-kv">
        <span class="small">Стоимость / условия</span><b>${esc((o.price&&String(o.price).trim())||"Без цены")}</b>
        <span class="small">Формат / география</span><span>${esc(o.mode || [o.workFormat, o.geo].filter(Boolean).join(" · ") || "Не указано")}</span>
        ${o.kpiText ? `<span class="small">KPI / цифры</span><span>${esc(o.kpiText)}</span>` : ""}
        ${(window.RSO_D04 && RSO_D04.hasCategory ? RSO_D04.hasCategory(o.kind) : ["goods","service_product"].includes(o.kind)) ? `<span class="small">${o.kind==="goods"?"Товары":"Услуги"}</span><span>${(o.segments||[]).length ? o.segments.map(x=>`<span class="off-tag seg">${esc(x)}</span>`).join(" ") : "—"}</span>` : ""}
        ${RSO_D04.hasSpecs(o.kind)?`<span class="small">Специализации</span><span>${(o.specs||[]).length ? o.specs.map(x=>`<span class="off-tag">${esc(x)}</span>`).join(" ") : "—"}</span>`:""}
        ${(window.RSO_D04 && RSO_D04.hasAudience ? RSO_D04.hasAudience(o.kind) : o.kind!=="expert_offer") ? `<span class="small">Для кого</span><span>${(o.audience||[]).length ? esc(o.audience.join(", ")) : "—"}</span>` : ""}
        ${(window.RSO_D04 && RSO_D04.hasBrandRestrictions ? RSO_D04.hasBrandRestrictions(o.kind) : o.kind==="sponsor_inventory") ? `<span class="small">Ограничения брендов</span><span>${(()=>{const bp=o.brandPolicy||"UNSPECIFIED";if(bp==="UNSPECIFIED")return "Не указано";if(bp==="NONE")return "Без ограничений";return (o.brandRestrictionCodes||[]).map(c=>window.RSO_D04?RSO_D04.nameOf("BrandRestriction",c):c).join(", ")||esc((o.restrictions||[]).join(", "))||"Не указано";})()}</span>` : ""}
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

  const CIS_COUNTRIES = new Set(["Россия", "Беларусь", "Казахстан", "Азербайджан", "Армения", "Кыргызстан", "Туркменистан", "Узбекистан"]);
  window.rsoGeoFlagHtml = function (val) {
    if (!val) return "";
    if (val === "Вся Россия") return typeof flagCountry === "function" ? flagCountry("Россия", true) : "";
    if (val === "Россия и СНГ") return `<span aria-hidden="true">🌐</span>`;
    if (val === "По всему миру") return `<span aria-hidden="true">🌍</span>`;
    const allCountries = window.RSO_D04 ? RSO_D04.byDict("Country").map(x => x.name) : [];
    if (allCountries.includes(val)) return typeof flagCountry === "function" ? flagCountry(val, true) : "";
    const allCities = (typeof DICTS !== "undefined" && Array.isArray(DICTS.cities)) ? DICTS.cities : [];
    const byCity = allCities.find(c => c.city === val);
    if (byCity) return typeof flagRegion === "function" ? flagRegion(byCity.region, byCity.country, true) : (typeof flagCountry === "function" ? flagCountry(byCity.country, true) : "");
    const byReg = allCities.find(c => c.region === val);
    if (byReg) return typeof flagRegion === "function" ? flagRegion(byReg.region, byReg.country, true) : "";
    return "";
  };
  window.openDraftGeoPicker = function (targetObjName, rerenderFnName) {
    const syncFn = targetObjName === "_lkReqDraft" ? "syncLkReqDraft" : "syncLkDraft";
    if (window[syncFn]) window[syncFn]();
    const cur = (window[targetObjName] && window[targetObjName].geo) || "";
    const allCities = (typeof DICTS !== "undefined" && Array.isArray(DICTS.cities)) ? DICTS.cities : [];
    const allCountries = window.RSO_D04 ? RSO_D04.byDict("Country").map(x => x.name).filter(x => x !== "Другое" && x !== "Другая страна") : [];
    const scopeNames = ["Вся Россия", "Россия и СНГ", "По всему миру"];
    let scope = "";
    if (scopeNames.includes(cur) || allCountries.includes(cur)) scope = cur;
    else {
      const hitCity = allCities.find(c => c.city === cur);
      if (hitCity) scope = hitCity.country;
      else if (allCities.some(c => c.region === cur && c.country === "Россия")) scope = "Россия";
    }
    window._dgp = { targetObjName, rerenderFnName, q: "", scope, sel: cur };
    renderDraftGeoPicker();
  };
  window.selectDraftGeoScope = function (val) {
    const p = window._dgp; if (!p) return;
    if (p.scope === val && p.sel === val) { p.scope = ""; p.sel = ""; }
    else { p.scope = val; p.sel = val; }
    renderDraftGeoPicker();
  };
  window.renderDraftGeoPicker = function () {
    const p = window._dgp; if (!p) return;
    const q = p.q.trim().toLowerCase();
    const cur = p.sel || "";
    const scope = p.scope || "";
    const allCities = (typeof DICTS !== "undefined" && Array.isArray(DICTS.cities)) ? DICTS.cities : [{ city:"Москва", region:"г. Москва", country:"Россия" }];
    const quickScopes = ["Вся Россия","Россия и СНГ","По всему миру"].filter(s => !q || s.toLowerCase().includes(q));
    const countryItems = RSO_D04.byDict("Country").map(x=>x.name).filter(x=>x!=="Другое" && x!=="Другая страна" && (!q || x.toLowerCase().includes(q)));
    const showDetails = Boolean(scope || q);
    const matchesScope = c => {
      if (!scope) return true;
      if (scope === "По всему миру") return true;
      if (scope === "Вся Россия" || scope === "Россия") return c.country === "Россия";
      if (scope === "Россия и СНГ") return CIS_COUNTRIES.has(c.country);
      return c.country === scope;
    };
    const scopeCities = showDetails ? allCities.filter(matchesScope) : [];
    const regionItems = showDetails ? [...new Set(scopeCities.filter(c => c.country === "Россия" && c.region && c.region !== ("г. " + c.city)).map(c => c.region))].filter(r => !q || r.toLowerCase().includes(q)) : [];
    const cities = showDetails ? scopeCities.filter(c => !q || c.city.toLowerCase().includes(q) || (c.region && c.region.toLowerCase().includes(q)) || (c.country && c.country.toLowerCase().includes(q))) : [];
    const scopeHint = !showDetails ? `<div class="notice notice-info" style="font-size:12.5px;padding:8px 11px">Сначала выберите охват (например, «Вся Россия» или «Россия и СНГ») или страну — после этого появятся регионы и города.</div>` : "";
    openM(p.targetObjName==="_lkReqDraft"?"Где нужно выполнить задачу?":"Страны, регионы и города", `<div class="stack">
      <input type="text" id="dgp-q" style="width:100%;border:1px solid #cbd5e1;border-radius:10px;padding:7px 10px" value="${esc(p.q)}" placeholder="Поиск: страна, регион или город" oninput="window._dgp.q=this.value;renderDraftGeoPicker()">
      <div class="pick-list-box" style="max-height:min(58vh,520px)">
        ${quickScopes.length ? `<div><div class="small" style="font-weight:700;margin-bottom:5px">Охват</div><div class="flex" style="gap:6px;flex-wrap:wrap">${quickScopes.map(s=>`<button type="button" class="off-btn rso-geo-flag-btn ${scope===s?"prim":""}" onclick="selectDraftGeoScope('${esc(s)}')">${window.rsoGeoFlagHtml(s)}<span>${esc(s)}</span></button>`).join("")}</div></div>` : ""}
        ${countryItems.length ? `<div><div class="small" style="font-weight:700;margin-bottom:5px">Страны</div><div class="flex" style="gap:6px;flex-wrap:wrap">${countryItems.map(s=>`<button type="button" class="off-btn rso-geo-flag-btn ${scope===s?"prim":""}" style="height:28px;font-size:12px;font-weight:500" onclick="selectDraftGeoScope('${esc(s)}')">${window.rsoGeoFlagHtml(s)}<span>${esc(s)}</span></button>`).join("")}</div></div>` : ""}
        ${scopeHint}
        ${regionItems.length ? `<div><div class="small" style="font-weight:700;margin-bottom:5px">Регионы (${regionItems.length})</div><div class="rso-geo-subbox">${regionItems.map(s=>`<button type="button" class="off-btn rso-geo-flag-btn ${cur===s?"prim":""}" style="height:26px;font-size:12px;font-weight:500" onclick="pickDraftGeo('${esc(s)}')">${window.rsoGeoFlagHtml(s)}<span>${esc(s)}</span></button>`).join("")}</div></div>` : ""}
        ${showDetails ? `<div><div class="small" style="font-weight:700;margin-bottom:5px">Города${scope?` · ${esc(scope)}`:""} (${cities.length})</div>${cities.length ? `<div class="rso-geo-subbox">${cities.map(c=>`<button type="button" class="off-btn rso-geo-flag-btn ${cur===c.city?"prim":""}" style="height:26px;font-size:12px;font-weight:500" onclick="pickDraftGeo('${esc(c.city)}')">${typeof flagRegion==="function"?flagRegion(c.region,c.country,true):window.rsoGeoFlagHtml(c.country)}<span>${esc(c.city)}</span></button>`).join("")}</div>` : `<div class="small" style="color:#64748b">По запросу городов не найдено.</div>`}</div>` : ""}
      </div>
      <div class="row" style="padding-top:8px;border-top:1px solid var(--line);gap:8px"><button type="button" class="off-btn" onclick="modalBack()">← Назад</button><div class="flex" style="gap:6px">${cur?`<button type="button" class="off-btn dang" onclick="pickDraftGeo('')">Очистить</button><button type="button" class="off-btn prim rso-geo-flag-btn" onclick="pickDraftGeo('${esc(cur)}')">${cur==="Россия и СНГ"||cur==="По всему миру"?"":window.rsoGeoFlagHtml(cur)}<span>Применить: ${esc(cur)}</span></button>`:""}</div></div>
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
    if (ex && ex.status === "PENDING_REVIEW") { toast("Предложение на модерации — сначала отзовите его в черновик"); return openLkOfferViewModal(id); }
    window._lkDraft = {
      locked: !!ex && ["APPROVED","HIDDEN"].includes(ex.status),
      id: id || null, tab: "main", prevTab: "main",
      ownerType: ex ? (ex.ownerType || "USER") : "USER",
      ownerOrgId: ex && ex.ownerOrgId ? ex.ownerOrgId : (orgs[0] ? orgs[0].id : null),
      kind: ex ? (ex.kind === "expert_offer" ? "service_product" : ex.kind) : "service_product",
      needsTypeReview: !!(ex && ex.needsTypeReview),
      offerFormatCode: ex ? (ex.offerFormatCode || RSO_D04.conditionCode(ex.format)) : "",
      offerFormatCodes: ex ? (Array.isArray(ex.offerFormatCodes) && ex.offerFormatCodes.length ? [...ex.offerFormatCodes] : [ex.offerFormatCode || RSO_D04.conditionCode(ex.format)].filter(Boolean)) : [],
      format: ex ? ex.format : "",
      title: ex ? ex.title : "", shortDesc: ex ? (ex.shortDesc || "") : "", desc: ex ? ex.desc : "",
      price: ex ? ex.price : "",
      noPrice: ex ? (!!ex.noPrice || (ex.price === "" && !!ex.id)) : false,
      workFormat: ex ? (ex.workFormat || "Онлайн и на месте") : "Онлайн и на месте",
      workFormats: (() => {
        const wf = ex ? (ex.workFormat || "") : "Онлайн и на месте";
        const wfc = ex ? (ex.workFormatCode || "") : "hybrid";
        if (wfc === "hybrid" || (wf.includes("Онлайн") && wf.includes("На месте")) || wf.includes("Онлайн и на месте")) return ["Онлайн", "На месте"];
        const out = []; if (wfc === "online" || wf.includes("Онлайн")) out.push("Онлайн"); if (wfc === "offline" || wf.includes("На месте")) out.push("На месте");
        return out;
      })(),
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
      byType: {},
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
    if (g("lko-title")) d.title = g("lko-title").value; if (g("lko-short-desc")) d.shortDesc = g("lko-short-desc").value; if (g("lko-desc")) d.desc = g("lko-desc").value;
    if (g("lko-no-price")) d.noPrice = !!g("lko-no-price").checked;
    if (g("lko-price") && !d.noPrice) d.price = g("lko-price").value;
    if (g("lko-wf")) d.workFormat = g("lko-wf").value;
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
    if (t === "benefit") t = "price";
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
    if (!al.includes(d.kind)) { setLkDraftKind(al[0], true); toast("Выбран личный тип. Для товаров и франшиз переключитесь на «От компании»"); return; }
    renderLkOfferModal();
  };
  window.setLkDraftKind = function (k, skipConfirm, autoOrg) {
    syncLkDraft(); const d = window._lkDraft, orgs = getUserOrgs();
    if (autoOrg && d.ownerType === "USER" && !C.USER_KINDS.includes(k)) {
      if (d.locked) return toast("Создайте отдельное предложение от компании");
      if (!orgs.length) return toast("Этот тип доступен только от компании — добавьте её в «Мои компании»");
      d.ownerType = "ORG";
      if (!d.ownerOrgId && orgs[0]) d.ownerOrgId = orgs[0].id;
      const orgObj = orgs.find(o => o.id === d.ownerOrgId);
      toast(`Доступно от компании — переключили на «${orgObj ? orgObj.name : "компанию"}»`);
    }
    if (k === d.kind) { renderLkOfferModal(); return; }
    // Persist per-type fields so switching types never resets or pops a confirm dialog
    d.byType = d.byType || {};
    d.byType[d.kind] = {
      offerFormatCode: d.offerFormatCode || "",
      offerFormatCodes: [...(d.offerFormatCodes || [])],
      format: d.format || "",
      segments: [...(d.segments || [])],
      specs: [...(d.specs || [])],
      brandPolicy: d.brandPolicy || "UNSPECIFIED",
      restrictions: [...(d.restrictions || [])]
    };
    const prev = d.byType[k];
    d.kind = k;
    if (prev) {
      d.offerFormatCodes = Array.isArray(prev.offerFormatCodes) ? [...prev.offerFormatCodes] : [prev.offerFormatCode].filter(Boolean);
      d.offerFormatCode = d.offerFormatCodes[0] || "";
      d.format = prev.format || "";
      d.segments = Array.isArray(prev.segments) ? [...prev.segments] : [];
      d.specs = [...(prev.specs || [])];
      d.brandPolicy = prev.brandPolicy || "UNSPECIFIED";
      d.restrictions = [...(prev.restrictions || [])];
    } else {
      d.offerFormatCodes = []; d.offerFormatCode = ""; d.format = "";
      d.segments = [];
      d.specs = [];
      d.brandPolicy = "UNSPECIFIED"; d.restrictions = [];
    }
    renderLkOfferModal();
  };
  window.pickLkOfferType = function (k) { setLkDraftKind(k, true, true); };
  window.pickLkOfferCond = function (code) {
    syncLkDraft(); const d = window._lkDraft; if (!d) return;
    const arr = Array.isArray(d.offerFormatCodes) ? d.offerFormatCodes : (d.offerFormatCodes = [d.offerFormatCode].filter(Boolean));
    const i = arr.indexOf(code);
    if (i >= 0) arr.splice(i, 1); else arr.push(code);
    d.offerFormatCode = arr[0] || "";
    d.format = arr.map(c => window.RSO_D04 ? RSO_D04.conditionName(c) : c).filter(Boolean).join(", ");
    renderLkOfferModal();
  };
  window.rsoWorkFormatToFields = function (arr) {
    const hasOn = arr.includes("Онлайн"), hasOff = arr.includes("На месте");
    if (hasOn && hasOff) return { workFormatCode: "hybrid", workFormat: "Онлайн и на месте" };
    if (hasOn) return { workFormatCode: "online", workFormat: "Онлайн" };
    if (hasOff) return { workFormatCode: "offline", workFormat: "На месте" };
    return { workFormatCode: "", workFormat: "" };
  };
  window.toggleLkOfferWorkFormat = function (wf) {
    syncLkDraft(); const d = window._lkDraft; if (!d) return;
    const arr = Array.isArray(d.workFormats) ? d.workFormats : (d.workFormats = []);
    const i = arr.indexOf(wf); if (i >= 0) arr.splice(i, 1); else arr.push(wf);
    Object.assign(d, rsoWorkFormatToFields(arr));
    renderLkOfferModal();
  };
  window.toggleLkOfferNoPrice = function (chk) {
    syncLkDraft(); const d = window._lkDraft; if (!d) return;
    d.noPrice = !!chk; if (d.noPrice) d.price = "";
    renderLkOfferModal();
  };
  window.toggleLkOfferDirection = function (code) {
    syncLkDraft(); const d = window._lkDraft; if (!d || !window.RSO_D04) return;
    const name = RSO_D04.nameOf("SportDirection", code);
    const arr = d.directions || (d.directions = []);
    const i = arr.indexOf(name); if (i >= 0) arr.splice(i, 1); else arr.push(name);
    renderLkOfferModal();
  };
  window.setLkOfferWorkFormat = function (wf) {
    syncLkDraft(); const d = window._lkDraft; if (!d) return;
    d.workFormat = wf; renderLkOfferModal();
  };
  const PUB_TYPE_EMOJI = { goods:"📦", service_product:"🛠️", expert_offer:"👤", expert_speaking:"🎤", sponsor_inventory:"📣", project_initiative:"🤝", funding:"💳", investment_deal:"📈", franchise:"🏪" };
  window.rsoRenderOwnerBar = function (opts) {
    const { isOrg, orgs, ownerOrgId, selectId, userLbl, orgLbl, onUser, onOrg, onOrgChange } = opts;
    if (opts.locked) return `<div class="rso-owner-bar"><span class="rso-owner-lbl">Автор публикации</span><b>${esc(isOrg ? orgs.find(o=>o.id===ownerOrgId)?.name || "Компания" : userLbl)}</b></div>`;
    return `<div class="rso-owner-bar">
      <span class="rso-owner-lbl">От кого публикуете</span>
      <div class="rso-owner-seg" role="tablist">
        <button type="button" class="${!isOrg?"active":""}" onclick="${onUser}">${esc(userLbl)}</button>
        <button type="button" class="${isOrg?"active":""}" ${!orgs.length?"disabled title='Нет доступной компании'":""} onclick="${onOrg}">${esc(orgLbl)}</button>
      </div>
      ${isOrg && orgs.length ? `<div class="field rso-owner-org"><select id="${selectId}" aria-label="Компания" onchange="${onOrgChange}">${orgs.map(o => `<option value="${o.id}" ${o.id===ownerOrgId?"selected":""}>${esc(o.name)}</option>`).join("")}</select></div>` : ""}
    </div>`;
  };
  window.rsoRenderTypeGrid = function (side, selectedCode, ownerType, onClickFn, hasOrgs) {
    const R = window.RSO_D04; if (!R) return "";
    const items = side === "offer"
      ? (R.offerKinds ? R.offerKinds() : R.byDict("PublicationType").filter(t => t.code !== "expert_offer"))
      : (R.requestKinds ? R.requestKinds() : R.byDict("PublicationType"));
    return `<div class="rso-type-grid">${items.map(it => {
      const act = it.code === selectedCode;
      const orgOnly = side === "offer" && ownerType === "USER" && !C.USER_KINDS.includes(it.code);
      const sub = side === "offer" ? it.offerLabel : it.requestLabel;
      const em = PUB_TYPE_EMOJI[it.code] || "•";
      const lock = orgOnly ? `<span class="rso-type-lock">${hasOrgs ? "Компания" : "Нужна комп."}</span>` : "";
      return `<button type="button" class="rso-type-card ${act?"active":""} ${orgOnly?"is-org-only":""}" title="${esc(it.name+" — "+sub)}" onclick="${onClickFn}('${it.code}')">
        <div class="rso-type-head"><span class="rso-type-name">${em} ${esc(it.name)}</span>${lock}</div>
        <div class="rso-type-sub">${esc(sub)}</div>
      </button>`;
    }).join("")}</div>`;
  };
  window.rsoStepBox = function (ico, title, sub, bodyHtml, actBtn) {
    return `<div style="padding:14px 16px;border:1px solid #e2e8f0;border-radius:12px;background:#fff">
      <div class="row" style="align-items:flex-start;margin-bottom:8px">
        <div style="min-width:0;flex:1">
          <div style="font-size:15px;font-weight:700;color:#0f172a">${ico} ${title}</div>
          <div class="small" style="color:#64748b;margin-top:2px">${sub}</div>
        </div>
        ${actBtn || ""}
      </div>
      ${bodyHtml}
    </div>`;
  };
  window.rsoChipsView = function (targetName, rerenderName, field, arr, empty) {
    const syncFn = targetName === "_lkReqDraft" ? "syncLkReqDraft" : "syncLkDraft";
    return `<div class="flex" style="gap:6px;flex-wrap:wrap">${(arr||[]).length ? arr.map((x,i)=>`<span class="off-chip-x">${esc(x)}<button type="button" title="Убрать" onclick="if(window.${syncFn})window.${syncFn}();window.${targetName}.${field}.splice(${i},1);window.${rerenderName}()">×</button></span>`).join("") : `<span class="small" style="color:#94a3b8">${empty||"Не выбрано"}</span>`}</div>`;
  };
  window.rsoRenderCondPicker = function (typeCode, selectedCodes, required, onPickFn) {
    const R = window.RSO_D04; if (!R) return "";
    const pt = R.getItem("PublicationType", typeCode);
    const menu = R.subjectMenu(typeCode);
    const selSet = new Set(Array.isArray(selectedCodes) ? selectedCodes : (selectedCodes ? [selectedCodes] : []));
    const renderBtn = it => {
      const on = selSet.has(it.code);
      return `<button type="button" class="rso-cond-chip ${on?"active":""}" title="${esc(it.desc||"")}" onclick="${onPickFn}('${it.code}')">${on?"✓ ":""}${esc(it.name)}</button>`;
    };
    const body = menu.some(e => e.kind === "group")
      ? menu.map(e => `<div><div class="rso-cond-grp">${esc(e.label)}</div><div class="flex" style="gap:6px;flex-wrap:wrap">${e.items.map(renderBtn).join("")}</div></div>`).join("")
      : `<div class="flex" style="gap:6px;flex-wrap:wrap">${menu.map(e => renderBtn(e.item)).join("")}</div>`;
    return `<div class="rso-cond-box">
      <div class="row" style="gap:8px"><b style="font-size:13px;color:#0f172a">${esc(pt ? pt.field : "Формат / условия")} ${required ? "*" : ""} <span style="font-weight:400;color:#64748b;font-size:12px">(можно выбрать несколько)</span></b></div>
      ${body}
    </div>`;
  };
  window.rsoPluralType = n => {
    const m = n % 10, h = n % 100;
    if (m === 1 && h !== 11) return "категория";
    if (m >= 2 && m <= 4 && (h < 12 || h > 14)) return "категории";
    return "категорий";
  };
  window.rsoPubTypeEmoji = c => PUB_TYPE_EMOJI[c] || "•";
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
    const listHtml = p.field === "audience"
      ? (() => {
        const cols = p.groups.map(g => {
          const items = g.items.filter(x => !q || x.toLowerCase().includes(q));
          if (!items.length) return "";
          return `<div class="rso-aud-col"><div class="rso-aud-grp">${esc(g.group)}</div>${items.map(it => {
            const on = p.sel.includes(it);
            return `<label class="rso-aud-chk ${on?"checked":""}"><input type="checkbox" ${on?"checked":""} onchange="toggleDraftDictItem('${esc(it)}')"><span>${esc(it)}</span></label>`;
          }).join("")}</div>`;
        }).filter(Boolean).join("");
        return cols ? `<div class="rso-aud-grid">${cols}</div>` : `<div class="notice notice-info">Ничего не найдено</div>`;
      })()
      : (p.groups.map(g => {
        const items = g.items.filter(x => !q || x.toLowerCase().includes(q)||RSO_D04.byDict("Specialization").some(i=>i.name===x&&RSO_D04.matchesSearch(i,q)));
        if (!items.length) return "";
        return `<div><div class="small" style="font-weight:700;color:#475569;margin-bottom:5px" ${p.field==="directions"?"hidden":""}>${esc(g.group)}</div><div class="flex" style="gap:6px">${items.map(it => {
          const on = p.sel.includes(it);
          return `<button type="button" class="off-btn ${on?"prim":""}" style="height:26px;font-size:11.5px;font-weight:500" onclick="toggleDraftDictItem('${esc(it)}')">${on?"✓ ":""}${esc(it)}</button>`;
        }).join("")}</div></div>`;
      }).join("") || `<div class="notice notice-info">Ничего не найдено</div>`);
    openM(p.title, `<div class="stack">
      <div class="row" style="gap:8px"><input type="text" id="ddp-q" style="flex:1;border:1px solid #cbd5e1;border-radius:10px;padding:7px 10px" value="${esc(p.q)}" placeholder="Поиск по списку…" oninput="window._ddp.q=this.value;renderDraftDictPicker()"><span class="badge b-info">${p.sel.length} / ${p.maxCount}</span></div>
      <div class="pick-list-box" ${p.field==="audience"?'style="max-height:min(68vh,630px)"':""}>${listHtml}${refOther(p.field)}</div>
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
  window.toggleLkOfferSegment = function (val) {
    syncLkDraft(); const d = window._lkDraft; if (!d) return;
    const arr = Array.isArray(d.segments) ? d.segments : (d.segments = []);
    const i = arr.indexOf(val);
    if (i >= 0) arr.splice(i, 1); else if (arr.length >= 5) return toast("Максимум: 5"); else arr.push(val);
    renderLkOfferModal();
  };
  window._rsoAudGroups = (() => {
    if (window.RSO_D04 && typeof RSO_D04.grouped === "function") {
      const gs = RSO_D04.grouped("OrgType").map(g => ({
        group: g.group,
        items: g.items.filter(x => x.code !== "other").map(x => x.name)
      })).filter(g => g.items.length);
      if (gs.length) {
        gs.push({ group: "👤 Частные лица", items: ["Частные лица"] });
        return gs;
      }
    }
    return [{ group: "Типы организаций и частные лица", items: C.AUDIENCES }];
  })();
  window._rsoRestrGroups = [{ group: "Ограничения по категориям брендов (5)", items: C.RESTRICTIONS }];

  window.renderLkOfferModal = function () {
    if (S.page !== "offer_edit") S.page = "offer_edit";
    render();
  };

  window.renderLkOfferEditPage = function () {
    if (!window._lkDraft) window.openLkOfferModal(null);
    const d = window._lkDraft, orgs = getUserOrgs(), al = d.ownerType === "ORG" ? C.ORG_KINDS : C.USER_KINDS;
    const km = C.KIND_META[d.kind] || C.KIND_META.expert_offer, orgObj = orgs.find(o => o.id === d.ownerOrgId);
    const showCat = window.RSO_D04 && RSO_D04.hasCategory ? RSO_D04.hasCategory(d.kind) : ["goods","service_product"].includes(d.kind);
    const showAud = window.RSO_D04 && RSO_D04.hasAudience ? RSO_D04.hasAudience(d.kind) : d.kind !== "expert_offer";
    const showRestr = window.RSO_D04 && RSO_D04.hasBrandRestrictions ? RSO_D04.hasBrandRestrictions(d.kind) : d.kind === "sponsor_inventory";
    const isLive = d.id && (getOffers().find(x => x.id === d.id)?.status === "APPROVED");
    const tabs = [
      ["main", "1. Основное"],
      ["cat", "2. Категории и аудитория"],
      ["price", d.rsoBenefit && d.rsoBenefit.enabled ? "3. Стоимость и сроки ★" : "3. Стоимость и сроки"],
      ["media", "4. Оформление и контент"]
    ];
    const tabOrder = tabs.map(t => t[0]);
    const curTab = d.tab === "seg" ? "cat" : (d.tab === "benefit" ? "price" : d.tab);
    const curIdx = tabOrder.indexOf(curTab);
    let body = "";

    if (curTab === "main") {
      body = `<div class="stack">
        ${rsoRenderOwnerBar({
          locked: d.locked, isOrg: d.ownerType === "ORG", orgs, ownerOrgId: d.ownerOrgId, selectId: "lko-org",
          userLbl: "От себя", orgLbl: "От компании",
          onUser: "setLkDraftOwner('USER')", onOrg: "setLkDraftOwner('ORG')", onOrgChange: "syncLkDraft()"
        })}
        <div class="field"><label>Что вы предлагаете? *</label>
          ${rsoRenderTypeGrid("offer", d.kind, d.ownerType, "pickLkOfferType", orgs.length > 0)}
        </div>
        ${rsoRenderCondPicker(d.kind, d.offerFormatCodes, true, "pickLkOfferCond")}
        ${d.needsTypeReview?'<div class="notice">В старом предложении требуется уточнение. Проверьте тип и условия перед публикацией.</div>':""}
        <div class="field"><label for="lko-title">Заголовок предложения *</label><input type="text" id="lko-title" value="${esc(d.title)}" placeholder="${esc(RSO_D04.getItem("PublicationType",d.kind).example)}"></div>
        <div class="field">
          <label for="lko-short-desc">Краткий текст (на обложке и в каталоге)</label>
          <textarea id="lko-short-desc" rows="2" maxlength="220" placeholder="1–2 коротких предложения, которые отображаются поверх фотографии" oninput="const el=document.getElementById('lko-short-cnt');if(el)el.textContent=this.value.length+'/220 зн.'">${esc(d.shortDesc||"")}</textarea>
          <div id="lko-short-cnt" class="small">${(d.shortDesc||"").length}/220 зн.</div>
        </div>
        <div class="field">
          <label for="lko-desc">Полное описание *</label>
          <textarea id="lko-desc" rows="5" placeholder="${esc(RSO_D04.getItem("PublicationType",d.kind).prompt)}" oninput="const el=document.getElementById('lko-desc-cnt');if(el)el.textContent=this.value.length+' зн.'">${esc(d.desc)}</textarea>
          <div id="lko-desc-cnt" class="small">${(d.desc||"").length} зн.</div>
        </div>
      </div>`;
    } else if (curTab === "cat") {
      const catGroups = showCat ? ((window.RSO_D04 && RSO_D04.categoryGroupsForType) ? RSO_D04.categoryGroupsForType(d.kind) : DICTS.categoryGroups) : [];
      const catAllowedSet = new Set(catGroups.flatMap(g => g.items));
      const catSelected = showCat ? (d.segments || []).filter(n => catAllowedSet.has(n)) : [];
      if (showCat && catSelected.length !== (d.segments || []).length) d.segments = catSelected;
      const quickCats = showCat ? (() => {
        const targetKind = d.kind === "goods" ? "GOOD" : "SERVICE";
        const pool = (window.RSO_D04 && RSO_D04.categoriesForType) ? RSO_D04.categoriesForType(d.kind).filter(x => (RSO_D04.categoryKind ? RSO_D04.categoryKind(x) : x.kind) === targetKind) : [];
        const picked = [], seenGrp = new Set();
        for (const it of pool) { if (!seenGrp.has(it.group)) { picked.push(it.name); seenGrp.add(it.group); } if (picked.length >= 6) break; }
        for (const it of pool) { if (picked.length >= 6) break; if (!picked.includes(it.name)) picked.push(it.name); }
        return picked;
      })() : [];
      const catTitle = d.kind === "goods" ? "Какие товары предлагаете?" : "Какие услуги предлагаете?";
      const catSub = d.kind === "goods" ? "Только товары (включая «Товар и услуга»), до 5" : "Только услуги (включая «Товар и услуга»), до 5";
      window._rsoCurCatGroups = catGroups;
      const catBody = catSelected.length
        ? rsoChipsView("_lkDraft","renderLkOfferModal","segments",catSelected,"Не выбрано")
        : `<div class="stack-sm" style="gap:6px"><span class="small" style="color:#94a3b8">Пока не выбрано</span>${quickCats.length ? `<div class="flex" style="gap:6px;flex-wrap:wrap;align-items:center"><span class="small" style="color:#64748b">Быстрый выбор:</span>${quickCats.map(nm => `<button type="button" class="rso-cond-chip" style="padding:3px 9px;font-size:11.5px" onclick="toggleLkOfferSegment('${esc(nm)}')">+ ${esc(nm)}</button>`).join("")}</div>` : ""}</div>`;
      const catBox = showCat ? rsoStepBox("🛠️", catTitle, catSub, catBody, `<button type="button" class="off-btn" onclick="syncLkDraft();openDraftDictPicker('_lkDraft','renderLkOfferModal','segments','${catTitle}',window._rsoCurCatGroups,5)">${catSelected.length?"Изменить":"Выбрать"}</button>`) : "";
      const specTitle = (d.kind === "expert_offer" || d.kind === "expert_speaking") ? "Какие темы и задачи закрываете?" : "Какие задачи и специализации?";
      const specBox = RSO_D04.hasSpecs(d.kind)
        ? rsoStepBox("🧭", specTitle, "Профессиональные специализации (до 3)", rsoChipsView("_lkDraft","renderLkOfferModal","specs",d.specs,"Не выбрано"), `<button type="button" class="off-btn" onclick="syncLkDraft();openDraftDictPicker('_lkDraft','renderLkOfferModal','specs','Специализации',DICTS.specGroups,3)">${(d.specs||[]).length?"Изменить":"Выбрать"}</button>`)
        : "";
      const allDirs = window.RSO_D04 ? RSO_D04.grouped("SportDirection").flatMap(g => g.items) : [];
      const shortDir = (typeof DIR_SHORT_LABEL === "object" && DIR_SHORT_LABEL) || {};
      const dirTitle = d.kind === "investment_deal" ? "В какие сегменты спорта?" : "Для какого сегмента спорта?";
      const dirBox = rsoStepBox("🎯", dirTitle, "Отметьте подходящие направления в 1 клик (0–7)", `<div style="display:flex;flex-wrap:wrap;gap:6px">${allDirs.map(item => {
        const on = (d.directions || []).includes(item.name);
        return `<button type="button" title="${esc(item.name)}" onclick="toggleLkOfferDirection('${item.code}')" style="font-size:12px;line-height:1.25;padding:5px 11px;border-radius:999px;cursor:pointer;border:1px solid ${on?"#16337f":"#cbd5e1"};background:${on?"#16337f":"#f8fafc"};color:${on?"#fff":"#1e293b"};font-weight:${on?"600":"500"}">${on?"✓ ":""}${esc(shortDir[item.code]||item.name)}</button>`;
      }).join("")}</div>`);
      const audMeta = {
        project_initiative: ["Кому подходит партнёрство?", "Типы организаций или «Частные лица»"],
        funding: ["Кому доступно финансирование?", "Кто может подать заявку или получить средства"],
        investment_deal: ["Какие организации интересуют?", "Типы компаний, проектов или «Частные лица»"],
        franchise: ["Кому подходит франшиза?", "Потенциальные партнёры: типы организаций или «Частные лица»"]
      }[d.kind] || ["Кому подходит предложение?", "Типы организаций или «Частные лица»"];
      const audBox = showAud ? rsoStepBox("🏢", audMeta[0], audMeta[1], rsoChipsView("_lkDraft","renderLkOfferModal","audience",d.audience,"Не выбрано"), `<button type="button" class="off-btn" onclick="syncLkDraft();openDraftDictPicker('_lkDraft','renderLkOfferModal','audience','Для кого (типы организаций и частные лица)',window._rsoAudGroups,RSO_D04.limits.Offer.audienceCodes)">${(d.audience||[]).length?"Изменить":"Выбрать"}</button>`) : "";
      const geoBox = rsoStepBox("🌍", "Страны, регионы и города", "Сначала выберите охват или страну — затем появятся регионы и города", `<div class="flex" style="gap:6px;flex-wrap:wrap">${d.geo ? `<span class="off-chip-x">${window.rsoGeoFlagHtml(d.geo)}<span>${esc(d.geo)}</span><button type="button" title="Убрать" onclick="syncLkDraft();window._lkDraft.geo='';renderLkOfferModal()">×</button></span>` : `<span class="small" style="color:#94a3b8">Не выбрано</span>`}</div>`, `<button type="button" class="off-btn" onclick="syncLkDraft();openDraftGeoPicker('_lkDraft','renderLkOfferModal')">${d.geo?"Изменить":"Выбрать"}</button>`);
      const sportBox = rsoStepBox("⚽", "В каких видах спорта?", "До 15 дисциплин или «Все виды спорта»", rsoChipsView("_lkDraft","renderLkOfferModal","sports",d.sports,"Не выбрано"), `<button type="button" class="off-btn" onclick="syncLkDraft();openDraftDictPicker('_lkDraft','renderLkOfferModal','sports','Виды спорта',DICTS.sportGroups,15)">${(d.sports||[]).length?"Изменить":"Выбрать"}</button>`);
      const restrBox = showRestr ? rsoStepBox("🚫", "Ограничения по брендам", "Если нельзя размещать отдельные категории брендов", `<div class="stack-sm"><select id="lko-bpol" style="max-width:340px" onchange="syncLkDraft();renderLkOfferModal()"><option value="UNSPECIFIED" ${d.brandPolicy==="UNSPECIFIED"?"selected":""}>Не указано</option><option value="NONE" ${d.brandPolicy==="NONE"?"selected":""}>Без ограничений</option><option value="EXCLUDE" ${d.brandPolicy==="EXCLUDE"?"selected":""}>Есть ограничения (выбрать 1–5)</option></select>${d.brandPolicy==="EXCLUDE"?`<div class="row" style="align-items:center;gap:8px">${rsoChipsView("_lkDraft","renderLkOfferModal","restrictions",d.restrictions,"Не выбрано")}<button type="button" class="off-btn" onclick="syncLkDraft();openDraftDictPicker('_lkDraft','renderLkOfferModal','restrictions','Исключаемые категории',window._rsoRestrGroups,5)">Выбрать</button></div>`:""}</div>`) : "";
      body = `<div class="stack" style="gap:10px">${d.kind==="expert_offer" ? specBox : catBox + specBox}${dirBox}${audBox}${geoBox}${sportBox}${restrBox}</div>`;
    } else if (curTab === "price") {
      const wfs = Array.isArray(d.workFormats) ? d.workFormats : [];
      const en = !!(d.rsoBenefit && d.rsoBenefit.enabled);
      body = `<div class="stack">
        <div class="grid-2">
          <div class="field">
            <div class="row" style="gap:8px;align-items:center"><label for="lko-price">Стоимость / условия</label><label class="rso-chk-inline"><input type="checkbox" id="lko-no-price" ${d.noPrice?"checked":""} onchange="toggleLkOfferNoPrice(this.checked)"><span>Без цены</span></label></div>
            <input type="text" id="lko-price" value="${esc(d.noPrice?"Без цены":d.price)}" placeholder="от 100 000 ₽ / бартер / по договорённости" ${d.noPrice?"disabled style='background:#f1f5f9;color:#64748b'":""}>
          </div>
          <div class="field"><label for="lko-dl">Срок действия предложения</label><input type="date" id="lko-dl" value="${esc(d.deadline||"")}"><div class="small">Оставьте пустым, если предложение бессрочное (на списке показывается как «до ДД.ММ.ГГГГ»).</div></div>
        </div>
        <div class="grid-2">
          <div class="field"><label>Формат работы <span class="small" style="font-weight:400;color:#64748b">(можно выбрать оба)</span></label>
            <div class="flex" style="gap:6px;flex-wrap:wrap;min-height:38px;align-items:center">${["Онлайн","На месте"].map(x => `<button type="button" class="rso-cond-chip ${wfs.includes(x)?"active":""}" onclick="toggleLkOfferWorkFormat('${x}')">${wfs.includes(x)?"✓ ":""}${x}</button>`).join("")}</div>
          </div>
          <div class="field"><label for="lko-breq">Условия сделки (по желанию)</label><input type="text" id="lko-breq" value="${esc(d.buyerReq || "")}" placeholder="Например: предоплата 30%, договор с юрлицом, мин. заказ от 50 шт."></div>
        </div>
        <div class="stack-sm" style="padding:14px 16px;border:1.5px solid ${en?"#f59e0b":"var(--line)"};border-radius:12px;background:${en?"#fffbeb":"#f8fafc"};gap:10px">
          <label style="display:flex;align-items:center;gap:10px;cursor:pointer;margin:0">
            <input type="checkbox" id="lko-rb-en" ${en?"checked":""} style="width:16px;height:16px;min-width:16px;accent-color:#d97706;margin:0;cursor:pointer;flex:0 0 16px" onchange="syncLkDraft();renderLkOfferModal()">
            <div><b style="font-size:14px;color:#0f172a">★ Спецусловия для всех пользователей РСО</b><div class="small" style="color:#64748b">Выделяет карточку в каталоге и поднимает её в сортировке «Рекомендованные». Гости видят только бейдж без спеццены и деталей.</div></div>
          </label>
          ${en ? `<div class="stack-sm" style="gap:10px;padding-top:8px;border-top:1px solid #fde68a">
            <div class="grid-3">
              <div class="field"><label>Кому доступно</label><select id="lko-rb-scope" onchange="syncLkDraft()"><option value="AUTH" selected>Для всех пользователей РСО</option></select></div>
              <div class="field"><label>Короткий бейдж (до 28 зн.)</label><input type="text" id="lko-rb-badge" maxlength="28" value="${esc(d.rsoBenefit.badge||"")}" placeholder="−15% для всех в РСО"></div>
              <div class="field"><label>Спеццена (необязательно)</label><input type="text" id="lko-rb-price" value="${esc(d.rsoBenefit.specialPrice||"")}" placeholder="от 127 500 ₽"></div>
            </div>
            <div class="field"><label>Описание преимущества (до 240 зн.)</label><textarea id="lko-rb-text" rows="2" maxlength="240" placeholder="Скидка, бесплатный пилот, приоритетный слот, бонусные опции…">${esc(d.rsoBenefit.text||"")}</textarea></div>
          </div>` : ""}
        </div>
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
        <div class="notice notice-info">${isLive ? "Так карточка будет выглядеть в каталоге. Изменения сохраняются сразу и фиксируются в журнале правок." : "Так карточка будет выглядеть в каталоге. После отправки предложение уйдёт <b>на проверку</b>."}</div>
        <div class="off-row" style="border:1px solid var(--line);border-radius:12px;border-left:4px solid ${km.color}">${thumbHtml(d, km, "")}<div class="off-body"><div class="off-top"><div class="flex" style="gap:5px"><span class="off-tag">${d.ownerType==="ORG"?esc(orgObj?orgObj.name:""):"Личное"}</span><span class="badge ${km.badge}">${esc(km.lbl)}</span>${d.rsoBenefit&&d.rsoBenefit.enabled?`<span class="badge b-warn">★ ${esc(d.rsoBenefit.badge||"Условия для РСО")}</span>`:""}</div><span class="off-price">${esc((d.price&&String(d.price).trim())||"Без цены")}</span></div><div style="font-weight:700;font-size:16px">${esc(d.title||"Без заголовка")}</div><div class="off-desc">${esc(d.shortDesc||d.desc||"Описание не заполнено")}</div><div class="off-meta">${[...(showCat?(d.segments||[]):[]),...(RSO_D04.hasSpecs(d.kind)?(d.specs||[]):[])].slice(0,4).map(x=>`<span class="off-tag seg">${esc(x)}</span>`).join("")}</div></div></div>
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
            <div class="muted">${isLive ? "Опубликованное предложение: правки сохраняются и публикуются сразу и фиксируются в журнале правок." : "Заполните разделы по шагам и посмотрите предпросмотр перед отправкой на проверку."}</div>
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
            ${isLive
              ? `<button type="button" class="btn btn-sm" onclick="closeLkOfferEditPage()">Отмена</button><button type="button" class="btn btn-primary btn-sm" onclick="saveLkOffer('APPROVED')">Сохранить изменения</button>`
              : `<button type="button" class="btn btn-sm" onclick="saveLkOffer('DRAFT')">Сохранить черновик</button><button type="button" class="btn btn-primary btn-sm" onclick="saveLkOffer('PENDING_REVIEW')">Отправить на проверку</button>`}
          </div>
        </div>
      </div>
    </div>`;
  };

  function getOfferFilledTypes(d) {
    d.byType = d.byType || {};
    d.byType[d.kind] = {
      offerFormatCode: d.offerFormatCode || "",
      offerFormatCodes: [...(d.offerFormatCodes || [])],
      format: d.format || "",
      segments: [...(d.segments || [])],
      specs: [...(d.specs || [])],
      brandPolicy: d.brandPolicy || "UNSPECIFIED",
      restrictions: [...(d.restrictions || [])]
    };
    const allowed = d.ownerType === "ORG" ? C.ORG_KINDS : C.USER_KINDS;
    return Object.entries(d.byType).filter(([kind, t]) => {
      if (!allowed.includes(kind)) return false;
      const hasCond = (Array.isArray(t.offerFormatCodes) && t.offerFormatCodes.length) || !!t.offerFormatCode;
      return hasCond || t.segments?.length || (t.specs && t.specs.length) || (t.brandPolicy && t.brandPolicy !== "UNSPECIFIED") || (t.restrictions && t.restrictions.length);
    }).map(([kind, data]) => ({ kind, data }));
  }
  window.openOfferMultiSubmitModal = function () {
    const d = window._lkDraft; if (!d) return;
    const filled = getOfferFilledTypes(d);
    if (filled.length <= 1) { closeModal(); saveLkOffer("PENDING_REVIEW", { mode: "single" }); return; }
    const n = filled.length;
    openM(`Заполнено: ${n} ${rsoPluralType(n)}`, `<div class="stack-sm">
      <div class="notice notice-info" style="font-size:13px">У вас заполнены <b>${n} ${rsoPluralType(n)}</b>. Отправить все на проверку или только текущую? Лишние можно удалить прямо здесь.</div>
      <div class="stack-sm" style="gap:6px">${filled.map(({ kind, data }) => {
        const pt = RSO_D04.getItem("PublicationType", kind);
        const conds = (data.offerFormatCodes || []).map(c => RSO_D04.conditionName(c)).filter(Boolean);
        const info = [conds.length ? conds.join(", ") : "", (data.specs||[]).length ? `спец.: ${data.specs.length}` : ""].filter(Boolean).join(" · ") || "заполнено";
        const isCur = kind === d.kind;
        return `<div class="card-soft row" style="padding:9px 12px;align-items:center;gap:8px;${isCur?"border-color:var(--navy);background:#eef3fc":""}">
          <div style="min-width:0;flex:1"><b>${rsoPubTypeEmoji(kind)} ${esc(pt?pt.name:kind)}</b> ${isCur?`<span class="badge b-navy" style="font-size:10px">Текущая</span>`:""}<div class="small" style="color:#475569">${esc(info)}</div></div>
          <div class="flex" style="gap:5px;flex-shrink:0">
            ${!isCur ? `<button type="button" class="off-btn" onclick="closeModal();pickLkOfferType('${kind}')">Перейти</button>` : ""}
            <button type="button" class="off-btn dang" onclick="removeOfferFilledType('${kind}')">Удалить</button>
          </div>
        </div>`;
      }).join("")}</div>
      <div class="row" style="padding-top:10px;border-top:1px solid var(--line);gap:6px">
        <button type="button" class="btn btn-sm" onclick="closeModal()">Отмена</button>
        <div class="flex" style="gap:6px">
          <button type="button" class="btn btn-sm" onclick="closeModal();saveLkOffer('PENDING_REVIEW',{mode:'single'})">Только текущую</button>
          <button type="button" class="btn btn-primary btn-sm" onclick="closeModal();saveLkOffer('PENDING_REVIEW',{mode:'all'})">Отправить все (${n})</button>
        </div>
      </div>
    </div>`);
  };
  window.removeOfferFilledType = function (kind) {
    const d = window._lkDraft; if (!d) return;
    if (d.byType) delete d.byType[kind];
    if (d.kind === kind) {
      d.offerFormatCodes = []; d.offerFormatCode = ""; d.format = "";
      d.specs = []; d.brandPolicy = "UNSPECIFIED"; d.restrictions = [];
      const left = Object.keys(d.byType || {}).filter(k => k !== kind && ((d.byType[k].offerFormatCodes||[]).length || (d.byType[k].specs||[]).length));
      if (left[0]) pickLkOfferType(left[0]);
    }
    renderLkOfferModal();
    openOfferMultiSubmitModal();
  };
  window.saveLkOffer = function (st, opts) {
    syncLkDraft(); const d = window._lkDraft;
    const curEx = (d && d.id) ? getOffers().find(x => x.id === d.id) : null;
    if (d.id && (!curEx || ["DELETED","COMPLETED"].includes(curEx.status))) return toast("Запись недоступна");
    if (curEx?.ownerType==="ORG" && !getUserOrgs().some(c=>c.id===curEx.ownerOrgId)) return toast("Нет прав действовать от имени компании");
    if (d.locked && (curEx.ownerType!==d.ownerType || (d.ownerType==="ORG" && d.ownerOrgId!==curEx.ownerOrgId))) return toast("Автор опубликованной записи не меняется");
    if (curEx && curEx.status === "PENDING_REVIEW") return toast("Предложение на модерации — редактирование заблокировано");
    if (st === "APPROVED" && !(curEx && curEx.status === "APPROVED")) st = "PENDING_REVIEW";
    const mode = (opts && opts.mode) || "";
    if (st === "PENDING_REVIEW" && !mode) {
      const filled = getOfferFilledTypes(d);
      if (filled.length > 1) return openOfferMultiSubmitModal();
    }
    const wfObj = rsoWorkFormatToFields(Array.isArray(d.workFormats) ? d.workFormats : []);
    d.workFormat = wfObj.workFormat; d.workFormatCode = wfObj.workFormatCode;
    const targets = (st === "PENDING_REVIEW" && mode === "all")
      ? getOfferFilledTypes(d)
      : [{ kind: d.kind, data: { offerFormatCodes: d.offerFormatCodes || [], offerFormatCode: d.offerFormatCode || "", format: d.format || "", specs: d.specs || [], brandPolicy: d.brandPolicy || "UNSPECIFIED", restrictions: d.restrictions || [] } }];
    if (!targets.every(t => (d.ownerType === "ORG" ? C.ORG_KINDS : C.USER_KINDS).includes(t.kind))) return toast("Тип недоступен для выбранного автора");
    if (st !== "DRAFT") {
      for (const t of targets) {
        const codes = Array.isArray(t.data.offerFormatCodes) && t.data.offerFormatCodes.length ? t.data.offerFormatCodes : [t.data.offerFormatCode].filter(Boolean);
        if (!codes.length || !codes.every(c => RSO_D04.condition(c)?.group === t.kind)) { pickLkOfferType(t.kind); return toast("Уточните условия предложения для «" + (RSO_D04.getItem("PublicationType", t.kind)?.name || t.kind) + "»"); }
      }
    }
    if (st!=="DRAFT" && (!d.title.trim() || !d.desc.trim())) { d.tab = "main"; renderLkOfferModal(); return toast("Заполните заголовок и описание"); }
    const orgs = getUserOrgs(), orgObj = d.ownerType === "ORG" ? (orgs.find(o => o.id === d.ownerOrgId)) : null;
    if(d.ownerType==="ORG" && !orgObj) return toast("Выберите доступную компанию");
    if((st==="PENDING_REVIEW"||st==="APPROVED") && d.deadline && d.deadline<"2026-12-24") return toast("Укажите актуальную дату");
    const modeCombined = [d.workFormat, d.geo].filter(Boolean).join(" · ");
    const cleanPrice = d.noPrice ? "" : d.price.trim();
    const priceNum = !d.noPrice && window.RSO_RULES ? RSO_RULES.parseStructuredPrice(cleanPrice) : null;
    const vid = window.RSO_RULES ? RSO_RULES.validateVideoUrl(d.media.videoUrl || "") : { ok: true, url: d.media.videoUrl || "" };
    if (!vid.ok) { d.tab="media"; renderLkOfferModal(); return toast(vid.msg); }
    const sArr = Array.isArray(d.sports) ? d.sports : [];
    const sportScope = sArr.includes("Все виды спорта") ? "ALL" : (sArr.length ? "SELECTED" : "UNSPECIFIED");
    const sportCodes = sportScope === "SELECTED" ? sArr.map(n => window.RSO_D04 ? RSO_D04.codeOf("Sport", n) : "").filter(Boolean) : [];
    const directionCodes = (d.directions||[]).map(n => window.RSO_D04 ? RSO_D04.codeOf("SportDirection", n) : "").filter(Boolean);
    const rbClean = (d.rsoBenefit && d.rsoBenefit.enabled) ? { enabled: true, scope: "AUTH", badge: (d.rsoBenefit.badge || "Условия для РСО").trim(), specialPrice: (d.rsoBenefit.specialPrice || "").trim(), text: (d.rsoBenefit.text || "").trim() } : { enabled: false, scope: "AUTH", badge: "", specialPrice: "", text: "" };
    const kpisClean = (d.kpis || []).map(k => [String(k[0] || "").trim(), String(k[1] || "").trim()]).filter(k => k[0] || k[1]).slice(0, 4);
    const whatIncluded = (d.whatIncludedText || "").split(/\r?\n/).map(s => s.trim()).filter(Boolean);
    const whatExcluded = (d.whatExcludedText || "").split(/\r?\n/).map(s => s.trim()).filter(Boolean);
    const buyerReq = (d.buyerReq || "").trim();
    if (!targets.length) return toast("Выберите тип публикации");
    targets.sort((a,b) => Number(b.kind === d.kind) - Number(a.kind === d.kind));
    const payloads = [];
    for (const t of targets) {
      const bp = window.RSO_RULES && RSO_RULES.validateBrandPolicy ? RSO_RULES.validateBrandPolicy(t.kind, t.data.brandPolicy, (t.data.restrictions||[]).map(n=>RSO_D04.codeOf("BrandRestriction",n)||n)) : { ok: true, policy: t.data.brandPolicy || "UNSPECIFIED", codes: [] };
      if (!bp.ok) { pickLkOfferType(t.kind); d.tab = "cat"; renderLkOfferModal(); return toast(bp.msg); }
      const codes = Array.isArray(t.data.offerFormatCodes) && t.data.offerFormatCodes.length ? t.data.offerFormatCodes : [t.data.offerFormatCode].filter(Boolean);
      const fmtStr = codes.map(c => RSO_D04.conditionName(c)).filter(Boolean).join(", ");
      const hasSp = RSO_D04.hasSpecs(t.kind);
      const hasCat = RSO_D04.hasCategory ? RSO_D04.hasCategory(t.kind) : ["goods","service_product"].includes(t.kind);
      const hasAud = RSO_D04.hasAudience ? RSO_D04.hasAudience(t.kind) : t.kind !== "expert_offer";
      const hasRestr = RSO_D04.hasBrandRestrictions ? RSO_D04.hasBrandRestrictions(t.kind) : t.kind === "sponsor_inventory";
      const rawSegs = hasCat ? (Array.isArray(t.data.segments) ? t.data.segments : d.segments) : [];
      const allowedNames = hasCat && RSO_D04.categoriesForType ? new Set(RSO_D04.categoriesForType(t.kind).map(x => x.name)) : null;
      const cleanSegs = allowedNames ? rawSegs.filter(n => allowedNames.has(n)) : rawSegs;
      payloads.push({
        kind: t.kind,
        needsTypeReview: !!(d.needsTypeReview && !codes.every(c => RSO_D04.validSubject(t.kind, c))),
        offerFormatCode: codes[0] || "", offerFormatCodes: codes, format: fmtStr,
        sportScope, sportCodes, sports: sportScope==="ALL"?["Все виды спорта"]:sArr, directionCodes, directions: [...(d.directions||[])],
        brandPolicy: bp.policy, brandRestrictionCodes: bp.codes, rsoBenefit: rbClean,
        ownerType: d.ownerType, ownerUserId: 4082, ownerOrgId: orgObj ? orgObj.id : null, ownerOrgName: orgObj ? orgObj.name : "",
        title: d.title.trim(), shortDesc: (d.shortDesc || "").trim(), desc: d.desc.trim(), price: cleanPrice, noPrice: !!d.noPrice, priceMin: priceNum,
        workFormatCode: d.workFormatCode, workFormat: d.workFormat, geo: d.geo, deadline: d.deadline, mode: modeCombined,
        kpiText: d.kpiText.trim(), kpis: kpisClean, whatIncluded, whatExcluded, buyerReq,
        segments: hasCat ? [...cleanSegs] : [], categoryCodes: hasCat ? cleanSegs.map(n=>RSO_D04.codeOf("Category",n)).filter(Boolean) : [],
        specs: hasSp ? [...(t.data.specs||[])] : [], specializationCodes: hasSp ? (t.data.specs||[]).map(n=>RSO_D04.codeOf("Specialization",n)).filter(Boolean) : [],
        audience: hasAud ? [...d.audience] : [], audienceCodes: hasAud ? RSO_D04.recipientCodes(d.audience) : [],
        restrictions: hasRestr ? [...(t.data.restrictions||[])] : [],
        media: { ...d.media, videoUrl: vid.url }, status: st, rejectReason: "", deletedAt: ""
      });
    }
    if (!updateOffers(arr => {
      payloads.forEach((payload, idx) => {
        if (idx === 0 && d.id) { const i = arr.findIndex(x => x.id === d.id); if (i >= 0) arr[i] = { ...arr[i], ...payload, version: (arr[i].version || 1) + 1 }; }
        else arr.unshift({ id: "o" + Date.now() + (idx ? "_" + idx : ""), version: 1, createdAt: "2026-12-26", publishedAt: "", ...payload });
      });
    }, st === "APPROVED" ? "Правка опубликованного предложения (журнал правок)" : (d.id ? "Изменение предложения" : "Создание предложения"), `${d.title.trim()} (${payloads.length} шт.) → ${window.RSO_RULES ? RSO_RULES.STATUS_LABELS[st] : st}`)) return;
    closeLkOfferEditPage();
    toast(st === "APPROVED" ? "Изменения сохранены и опубликованы" : (st === "PENDING_REVIEW" ? (payloads.length > 1 ? `Отправлено на проверку: ${payloads.length} шт.` : "Отправлено на проверку") : "Черновик сохранён"));
  };
  window.setLkOfferStatus = function (id, st) { let t = ""; updateOffers(arr => { const o = arr.find(x => x.id === id); if (o) { o.status = st; if (st === "PENDING_REVIEW" || st === "APPROVED") o.rejectReason = ""; t = o.title; } }, "OFFER_STATUS", `${t} → ${st}`); render(); toast(st === "HIDDEN" ? "Скрыто" : st === "APPROVED" ? "Опубликовано" : st === "PENDING_REVIEW" ? "Отправлено на проверку" : "В черновиках"); };
  window.deleteLkOffer = function (id) { let t = ""; updateOffers(arr => { const o = arr.find(x => x.id === id); if (o) { o.status = "DELETED"; o.deletedAt = "24.12.2026"; t = o.title; } }, "OFFER_SOFT_DELETE", t); render(); toast("Перенесено в «Удалённые»"); };
  window.restoreLkOffer = function (id) { let t = ""; updateOffers(arr => { const o = arr.find(x => x.id === id); if (o) { o.status = "DRAFT"; o.deletedAt = ""; t = o.title; } }, "OFFER_RESTORE", t); render(); toast("Восстановлено в черновики"); };
  window._origUpdateSb = updateSbCnt; updateSbCnt();
  const _oParams = new URLSearchParams(location.search);
  if (_oParams.get("tab") === "offers") { S.page = "profile"; S.profileTab = "offers"; render(); }
  else if (_oParams.get("tab") === "offer_edit") {
    const _reqId = _oParams.get("id") || null;
    const _all = getOffers();
    const target = _all.find(x => x.id === _reqId);
    if (_reqId && (!target || target.status === "DELETED")) {
      goProfileTab("offers");
      toast("Запись недоступна");
    } else {
      window.openLkOfferModal(_reqId);
    }
  }
})();
