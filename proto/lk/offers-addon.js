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
      .off-thumb{width:68px;height:52px;border-radius:10px;flex:0 0 68px;overflow:hidden;display:grid;place-items:center;cursor:pointer;border:1px solid var(--line)}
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
      .pick-box{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:9px 12px;border:1px solid var(--line);border-radius:10px;background:#f8fafc}
      .pick-list-box{max-height:300px;overflow:auto;display:grid;gap:10px;padding:10px;border:1px solid var(--line);border-radius:10px;background:#fff}
      .aud-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}
      .aud-chk{display:flex;align-items:center;gap:7px;padding:7px 10px;border:1px solid var(--line);border-radius:9px;background:#fff;font-size:12.5px;cursor:pointer}
      .aud-chk.on{background:#eef3fc;border-color:var(--navy);color:var(--navy);font-weight:600}
      @media(max-width:720px){.off-row{flex-direction:column}.off-acts{flex-wrap:wrap}.off-info-kv,.aud-grid{grid-template-columns:1fr}}
    `;
    document.head.appendChild(st);
  }

  function loadShared() {
    try {
      const raw = localStorage.getItem(C.KEY);
      if (raw) { const p = JSON.parse(raw); if (p && p.user && Array.isArray(p.user.offers)) return p; }
    } catch (e) {}
    return { user: { id: 4082, offers: JSON.parse(JSON.stringify(C.DEFAULT_OFFERS)), requests: JSON.parse(JSON.stringify(C.DEFAULT_REQUESTS)), audit: [] } };
  }
  function saveShared(data) { try { localStorage.setItem(C.KEY, JSON.stringify(data)); } catch (e) {} }
  function getOffers() { return loadShared().user.offers; }
  function getRequests() { const d = loadShared(); return Array.isArray(d.user.requests) ? d.user.requests : C.DEFAULT_REQUESTS; }
  function getUserOrgs() {
    return (typeof S !== "undefined" && Array.isArray(S.orgs) && S.orgs.length)
      ? S.orgs.filter(o => o.role).map(o => ({ id: o.id, name: String(o.name || "").replace(/\s*\(Компания [А-Я]\)\s*/g, "").trim() || o.name }))
      : [{ id: 101, name: "Арена Про" }, { id: 102, name: "СпортТех Сенсор" }];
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
    const inner = m.photo
      ? `<img src="${esc(m.photo)}" alt="">`
      : `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="${km.color}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${km.svg}</svg>`;
    return `<button type="button" class="off-thumb" ${clickAttr||""} title="Открыть подробности" style="background:${m.photo?"#fff":km.tint};border-color:${m.photo?"var(--line)":km.color+"30"}">${inner}</button>`;
  }
  function actionButtons(o, closeFirst) {
    const cf = closeFirst ? "closeModal();" : "";
    const id = esc(o.id);
    if (o.status === "DELETED") {
      return `<button type="button" class="off-btn prim" onclick="${cf}restoreLkOffer('${id}')">Восстановить</button>`;
    }
    const statusAct = o.status === "APPROVED"
      ? `<button type="button" class="off-btn" onclick="${cf}setLkOfferStatus('${id}','HIDDEN')">Скрыть</button>`
      : o.status === "HIDDEN"
      ? `<button type="button" class="off-btn prim" onclick="${cf}setLkOfferStatus('${id}','APPROVED')">Показать</button>`
      : o.status === "PENDING_REVIEW"
      ? `<button type="button" class="off-btn" onclick="${cf}setLkOfferStatus('${id}','DRAFT')">Отозвать</button>`
      : `<button type="button" class="off-btn prim" onclick="${cf}setLkOfferStatus('${id}','PENDING_REVIEW')">На проверку</button>`;
    return `${statusAct}<button type="button" class="off-btn" onclick="${cf}openLkOfferModal('${id}')">Править</button><button type="button" class="off-btn dang" onclick="${cf}deleteLkOffer('${id}')">Удалить</button>`;
  }
  function mediaTags(o) {
    const m = o.media || {}, out = [];
    if (m.photo) out.push(`<span class="off-tag">Фото</span>`);
    if (m.videoUrl) out.push(`<span class="off-tag">Видео</span>`);
    if (m.docName) out.push(`<span class="off-tag">${esc(m.docSize || "Файл")}</span>`);
    return out.join("");
  }

  window._lkOfferFilter = "ALL";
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
          <div class="small" style="margin-top:2px">Личные и от ваших компаний — что вы предлагаете партнёрам.</div>
        </div>
        <button type="button" class="btn btn-primary" onclick="openLkOfferModal(null)">+ Создать предложение</button>
      </div>

      <div class="row" style="gap:8px;padding:8px 10px;background:var(--fill);border:1px solid var(--line);border-radius:12px">
        <div class="flex" style="gap:5px">${[["ALL", `Все (${cnt(o=>o.status!=="DELETED")})`], ["APPROVED", `Опубликовано (${cnt(o=>o.status==="APPROVED")})`], ["PENDING_REVIEW", `На проверке (${cnt(o=>o.status==="PENDING_REVIEW")})`], ["DRAFTS", `Черновики (${cnt(o=>o.status==="DRAFT"||o.status==="REJECTED")})`], ["HIDDEN", `Скрытые (${cnt(o=>o.status==="HIDDEN")})`]].map(([k, l]) => `<button type="button" class="chip ${f===k?"sel":""}" onclick="window._lkOfferFilter='${k}';render()">${l}</button>`).join("")}</div>
        <div class="flex" style="gap:5px">${[["ALL", "Все"], ["USER", "Личное"], ["ORG", "Компании"]].map(([k, l]) => `<button type="button" class="chip ${of===k?"sel":""}" onclick="window._lkOfferOwner='${k}';render()">${l}</button>`).join("")}<button type="button" class="chip ${f==="DELETED"?"sel":""}" onclick="window._lkOfferFilter='${f==="DELETED"?"ALL":"DELETED"}';render()">Удалённые (${cnt(o=>o.status==="DELETED")})</button></div>
      </div>

      ${list.length ? `<div class="off-list">${list.map(o => {
        const km = C.KIND_META[o.kind] || C.KIND_META.expert_offer;
        const isOrg = o.ownerType === "ORG", isDel = o.status === "DELETED", isHid = o.status === "HIDDEN";
        const seg1 = [...(o.segments || []).slice(0, 1), ...(o.specs || []).slice(0, 1)].map(x => `<span class="off-tag seg">${esc(x)}</span>`).join("");
        const extra = Math.max(0, (o.segments||[]).length + (o.specs||[]).length - 2);
        return `<div class="off-row ${isDel||isHid?"is-muted":""}" style="border-left-color:${isDel?"#cbd5e1":km.color}">
          ${thumbHtml(o, km, `onclick="openLkOfferViewModal('${esc(o.id)}')"`)}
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
            <button type="button" class="off-title-btn" title="Открыть информацию о предложении" onclick="openLkOfferViewModal('${esc(o.id)}')">${esc(o.title)}</button>
            <div class="off-desc">${esc(o.desc)}</div>
            ${o.rejectReason ? `<div class="notice notice-err" style="padding:5px 9px;font-size:12px"><b>Правки:</b> ${esc(o.rejectReason)}</div>` : ""}
            <div class="off-foot">
              <div class="off-meta">${seg1}${extra?`<span class="small">+${extra}</span>`:""}${mediaTags(o)}${o.mode?`<span class="small">${esc(o.mode)}</span>`:""}</div>
              <div class="off-acts">${actionButtons(o, false)}</div>
            </div>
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
        <span class="small">Сегменты (Category)</span><span>${(o.segments||[]).length ? o.segments.map(x=>`<span class="off-tag seg">${esc(x)}</span>`).join(" ") : "—"}</span>
        <span class="small">Специализации</span><span>${(o.specs||[]).length ? o.specs.map(x=>`<span class="off-tag">${esc(x)}</span>`).join(" ") : "—"}</span>
        <span class="small">Целевая аудитория</span><span>${(o.audience||[]).length ? esc(o.audience.join(", ")) : "—"}</span>
        ${(o.kind==="sponsor_inventory"||o.kind==="expert_offer") ? `<span class="small">Ограничения брендов</span><span>${(o.restrictions||[]).length ? esc(o.restrictions.join(", ")) : "Без ограничений"}</span>` : ""}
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

  window.openLkOfferModal = function (id) {
    const ex = id ? getOffers().find(x => x.id === id) : null, orgs = getUserOrgs();
    window._lkDraft = {
      id: id || null, tab: "main",
      ownerType: ex ? (ex.ownerType || "USER") : "USER",
      ownerOrgId: ex && ex.ownerOrgId ? ex.ownerOrgId : (orgs[0] ? orgs[0].id : null),
      kind: ex ? ex.kind : "expert_offer", format: ex ? ex.format : C.FORMATS.expert_offer[0],
      title: ex ? ex.title : "", desc: ex ? ex.desc : "", price: ex ? ex.price : "", mode: ex ? ex.mode : "", kpiText: ex ? (ex.kpiText || "") : "",
      segments: ex ? [...(ex.segments || [])] : [], specs: ex ? [...(ex.specs || [])] : [],
      audience: ex ? [...(ex.audience || [])] : ["Бизнес / бренды / спонсоры"],
      restrictions: ex ? [...(ex.restrictions || [])] : ["Без ограничений"],
      media: ex && ex.media ? { ...ex.media } : { photo: "", videoUrl: "", docName: "", docSize: "" }
    };
    renderLkOfferModal();
  };
  window.syncLkDraft = function () {
    const d = window._lkDraft; if (!d) return; const g = id => document.getElementById(id);
    if (g("lko-title")) d.title = g("lko-title").value; if (g("lko-desc")) d.desc = g("lko-desc").value;
    if (g("lko-price")) d.price = g("lko-price").value; if (g("lko-mode")) d.mode = g("lko-mode").value;
    if (g("lko-kpi")) d.kpiText = g("lko-kpi").value; if (g("lko-video")) d.media.videoUrl = g("lko-video").value;
    if (g("lko-org")) d.ownerOrgId = Number(g("lko-org").value); if (g("lko-fmt")) d.format = g("lko-fmt").value;
  };
  window.setLkOfferTab = function (t) { syncLkDraft(); window._lkDraft.tab = t; renderLkOfferModal(); };
  window.setLkDraftOwner = function (ot) { syncLkDraft(); const d = window._lkDraft; d.ownerType = ot; const al = ot === "ORG" ? C.ORG_KINDS : C.USER_KINDS; if (!al.includes(d.kind)) { d.kind = al[0]; d.format = C.FORMATS[d.kind][0]; } renderLkOfferModal(); };
  window.setLkDraftKind = function (k) { syncLkDraft(); const d = window._lkDraft; d.kind = k; d.format = C.FORMATS[k][0]; renderLkOfferModal(); };
  window.toggleLkDraftChip = function (field, val, max) { syncLkDraft(); const arr = window._lkDraft[field]; const i = arr.indexOf(val); if (i >= 0) arr.splice(i, 1); else if (max && arr.length >= max) return toast(`Максимум: ${max}`); else arr.push(val); renderLkOfferModal(); };
  window.pickLkOfferPhoto = function (inp) { const f = inp.files && inp.files[0]; if (!f) return; syncLkDraft(); const r = new FileReader(); r.onload = () => { window._lkDraft.media.photo = r.result; renderLkOfferModal(); }; r.readAsDataURL(f); };
  window.pickLkOfferDoc = function (inp) { const f = inp.files && inp.files[0]; if (!f) return; syncLkDraft(); window._lkDraft.media.docName = f.name; window._lkDraft.media.docSize = f.size > 1048576 ? (f.size / 1048576).toFixed(1) + " МБ" : Math.max(1, Math.round(f.size / 1024)) + " КБ"; renderLkOfferModal(); };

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
      <div class="row" style="padding-top:8px;border-top:1px solid var(--line)"><button type="button" class="off-btn" onclick="window[window._ddp.rerenderFnName]()">← Назад без сохранения</button><button type="button" class="off-btn prim" onclick="applyDraftDictPicker()">Применить (${p.sel.length})</button></div>
    </div>`);
    setTimeout(() => { const el = document.getElementById("ddp-q"); if (el) { el.focus(); const l = el.value.length; el.setSelectionRange(l, l); } }, 15);
  };
  window.toggleDraftDictItem = function (it) {
    const p = window._ddp, i = p.sel.indexOf(it);
    if (i >= 0) p.sel.splice(i, 1); else if (p.sel.length >= p.maxCount) return toast(`Максимум: ${p.maxCount}`); else p.sel.push(it);
    renderDraftDictPicker();
  };
  window.applyDraftDictPicker = function () {
    const p = window._ddp; window[p.targetObjName][p.field] = [...p.sel];
    window[p.rerenderFnName]();
  };

  window.renderLkOfferModal = function () {
    const d = window._lkDraft, orgs = getUserOrgs(), al = d.ownerType === "ORG" ? C.ORG_KINDS : C.USER_KINDS;
    const km = C.KIND_META[d.kind] || C.KIND_META.expert_offer, orgObj = orgs.find(o => o.id === d.ownerOrgId) || orgs[0];
    const showRestr = d.kind === "sponsor_inventory" || d.kind === "expert_offer";
    const catList = (typeof DICTS !== "undefined" && DICTS.categoryGroups) ? DICTS.categoryGroups : [];
    const specList = (typeof DICTS !== "undefined" && DICTS.specGroups) ? DICTS.specGroups : [];
    const tabs = [["main", "1. Основное"], ["seg", "2. Сегменты и ЦА"], ["media", "3. Медиа и файлы"], ["pub", "4. Превью"]];

    let body = "";
    if (d.tab === "main") {
      body = `<div class="stack">
        <div class="row" style="gap:10px"><div class="flex" style="gap:6px"><button type="button" class="chip ${d.ownerType==="USER"?"sel":""}" onclick="setLkDraftOwner('USER')">Личное</button><button type="button" class="chip ${d.ownerType==="ORG"?"sel":""}" onclick="setLkDraftOwner('ORG')">От компании</button></div>${d.ownerType === "ORG" ? `<select id="lko-org" style="flex:1;min-width:180px;border:1px solid #cbd5e1;border-radius:10px;padding:7px 10px" onchange="syncLkDraft()">${orgs.map(o => `<option value="${o.id}" ${o.id===d.ownerOrgId?"selected":""}>${esc(o.name)}</option>`).join("")}</select>` : ""}</div>
        <div class="grid-2"><div class="field"><label>Тип предложения (${al.length})</label><select id="lko-kind" onchange="setLkDraftKind(this.value)">${al.map(k => `<option value="${k}" ${d.kind===k?"selected":""}>${esc(C.KIND_META[k].lbl)}</option>`).join("")}</select></div><div class="field"><label>Формат (OfferFormat)</label><select id="lko-fmt" onchange="syncLkDraft()">${C.FORMATS[d.kind].map(x => `<option ${d.format===x?"selected":""}>${esc(x)}</option>`).join("")}</select></div></div>
        <div class="field"><label>Заголовок *</label><input type="text" id="lko-title" value="${esc(d.title)}" placeholder="Короткое понятное название"></div>
        <div class="field"><label>Короткий текст *</label><textarea id="lko-desc" rows="3" placeholder="Что получит заказчик или партнёр…">${esc(d.desc)}</textarea></div>
        <div class="grid-2"><div class="field"><label>Стоимость / условия</label><input type="text" id="lko-price" value="${esc(d.price)}" placeholder="от 100 000 ₽ / бартер"></div><div class="field"><label>Формат / география</label><input type="text" id="lko-mode" value="${esc(d.mode)}" placeholder="Офлайн РФ / онлайн"></div></div>
      </div>`;
    } else if (d.tab === "seg") {
      body = `<div class="stack">
        <div class="field"><label>Сегмент / отрасль (<code>Category</code>, до 3)</label>
          <div class="pick-box"><div class="flex" style="gap:5px">${d.segments.length ? d.segments.map(x=>`<span class="off-tag seg">${esc(x)}</span>`).join("") : `<span class="small">Не выбрано</span>`}</div><button type="button" class="off-btn" onclick="syncLkDraft();openDraftDictPicker('_lkDraft','renderLkOfferModal','segments','Сегменты / отрасли (26)',DICTS.categoryGroups,3)">Выбрать…</button></div>
        </div>
        <div class="field"><label>Специализация / деятельность (<code>Specialization</code>, до 3)</label>
          <div class="pick-box"><div class="flex" style="gap:5px">${d.specs.length ? d.specs.map(x=>`<span class="off-tag">${esc(x)}</span>`).join("") : `<span class="small">Не выбрано</span>`}</div><button type="button" class="off-btn" onclick="syncLkDraft();openDraftDictPicker('_lkDraft','renderLkOfferModal','specs','Специализации (36)',DICTS.specGroups,3)">Выбрать…</button></div>
        </div>
        <div class="field"><label>Целевая аудитория (<code>TargetAudience</code>, 7 значений)</label>
          <div class="aud-grid">${C.AUDIENCES.map(a => { const on = d.audience.includes(a); return `<label class="aud-chk ${on?"on":""}"><input type="checkbox" ${on?"checked":""} onchange="toggleLkDraftChip('audience','${esc(a)}')"><span>${esc(a)}</span></label>`; }).join("")}</div>
        </div>
        ${showRestr ? `<div class="field"><label>Ограничения по брендам (<code>BrandRestriction</code>)</label>
          <div class="flex" style="gap:6px">${C.RESTRICTIONS.map(b => { const on = d.restrictions.includes(b); return `<button type="button" class="off-btn ${on?"prim":""}" style="height:26px;font-size:11.5px" onclick="toggleLkDraftChip('restrictions','${esc(b)}')">${on?"✓ ":""}${esc(b)}</button>`; }).join("")}</div>
        </div>` : ""}
      </div>`;
    } else if (d.tab === "media") {
      body = `<div class="stack">
        <div class="field"><label>Обложка / фото</label><div class="flex" style="gap:12px;align-items:center">${thumbHtml(d, km, "")}<input type="file" accept="image/*" onchange="pickLkOfferPhoto(this)">${d.media.photo ? `<button type="button" class="off-btn" onclick="syncLkDraft();window._lkDraft.media.photo='';renderLkOfferModal()">Убрать</button>` : ""}</div></div>
        <div class="field"><label>Ссылка на видео (RuTube / VK Видео / YouTube)</label><input type="url" id="lko-video" value="${esc(d.media.videoUrl || "")}" placeholder="https://rutube.ru/video/..."></div>
        <div class="field"><label>Документ / презентация (PDF, PPTX, DOCX)</label><div class="flex" style="gap:10px;align-items:center"><input type="file" accept=".pdf,.ppt,.pptx,.doc,.docx" onchange="pickLkOfferDoc(this)">${d.media.docName ? `<span class="badge b-info">${esc(d.media.docName)} · ${esc(d.media.docSize)}</span><button type="button" class="off-btn" onclick="syncLkDraft();window._lkDraft.media.docName='';window._lkDraft.media.docSize='';renderLkOfferModal()">Убрать</button>` : ""}</div></div>
        <div class="field"><label>Короткий KPI (опц.)</label><input type="text" id="lko-kpi" value="${esc(d.kpiText)}" placeholder="+28% выручка · 45 тыс. TG"></div>
      </div>`;
    } else {
      body = `<div class="stack"><div class="notice notice-info">После отправки предложение уйдёт <b>на проверку</b>.</div><div class="off-row" style="border:1px solid var(--line);border-radius:12px;border-left:4px solid ${km.color}">${thumbHtml(d, km, "")}<div class="off-body"><div class="off-top"><div class="flex" style="gap:5px"><span class="off-tag">${d.ownerType==="ORG"?esc(orgObj?orgObj.name:""):"Личное"}</span><span class="badge ${km.badge}">${esc(km.lbl)}</span></div><span class="off-price">${esc(d.price||"по договорённости")}</span></div><div style="font-weight:700">${esc(d.title||"Без заголовка")}</div><div class="off-desc">${esc(d.desc||"Описание не заполнено")}</div><div class="off-meta">${[...d.segments,...d.specs].slice(0,2).map(x=>`<span class="off-tag seg">${esc(x)}</span>`).join("")}${mediaTags(d)}</div></div></div></div>`;
    }

    const idx = tabs.findIndex(x => x[0] === d.tab);
    openM(d.id ? "Редактировать предложение" : "Новое предложение", `<div class="stack">
      <div class="tabs">${tabs.map(([k, l]) => `<button type="button" class="tab ${d.tab===k?"active":""}" onclick="setLkOfferTab('${k}')">${l}</button>`).join("")}</div>
      ${body}
      <div class="row" style="padding-top:10px;border-top:1px solid var(--line)">
        <div class="off-acts">${idx>0?`<button type="button" class="off-btn" onclick="setLkOfferTab('${tabs[idx-1][0]}')">← Назад</button>`:""}${idx<tabs.length-1?`<button type="button" class="off-btn" onclick="setLkOfferTab('${tabs[idx+1][0]}')">Далее →</button>`:""}</div>
        <div class="off-acts"><button type="button" class="off-btn" onclick="saveLkOffer('DRAFT')">Черновик</button><button type="button" class="off-btn prim" onclick="saveLkOffer('PENDING_REVIEW')">На проверку</button></div>
      </div>
    </div>`);
  };

  window.saveLkOffer = function (st) {
    syncLkDraft(); const d = window._lkDraft;
    if (!d.title.trim() || !d.desc.trim()) { d.tab = "main"; renderLkOfferModal(); return toast("Заполните заголовок и описание"); }
    const orgs = getUserOrgs(), orgObj = d.ownerType === "ORG" ? (orgs.find(o => o.id === d.ownerOrgId) || orgs[0]) : null;
    const payload = { ownerType: d.ownerType, ownerOrgId: orgObj ? orgObj.id : null, ownerOrgName: orgObj ? orgObj.name : "", kind: d.kind, format: d.format, title: d.title.trim(), desc: d.desc.trim(), price: d.price.trim() || "по договорённости", mode: d.mode.trim() || "", kpiText: d.kpiText.trim(), segments: [...d.segments], specs: [...d.specs], audience: [...d.audience], restrictions: [...d.restrictions], media: { ...d.media }, status: st, rejectReason: "", deletedAt: "" };
    updateOffers(arr => { if (d.id) { const i = arr.findIndex(x => x.id === d.id); if (i >= 0) arr[i] = { ...arr[i], ...payload }; } else arr.unshift({ id: "o" + Date.now(), createdAt: "24.12.2026", ...payload }); }, d.id ? "OFFER_EDIT" : "OFFER_CREATE", `${payload.title} (${payload.ownerType}) → ${st}`);
    closeModal(); render(); toast(st === "PENDING_REVIEW" ? "Отправлено на проверку" : "Черновик сохранён");
  };
  window.setLkOfferStatus = function (id, st) { let t = ""; updateOffers(arr => { const o = arr.find(x => x.id === id); if (o) { o.status = st; if (st === "PENDING_REVIEW" || st === "APPROVED") o.rejectReason = ""; t = o.title; } }, "OFFER_STATUS", `${t} → ${st}`); render(); toast(st === "HIDDEN" ? "Скрыто" : st === "APPROVED" ? "Опубликовано" : st === "PENDING_REVIEW" ? "Отправлено на проверку" : "В черновиках"); };
  window.deleteLkOffer = function (id) { let t = ""; updateOffers(arr => { const o = arr.find(x => x.id === id); if (o) { o.status = "DELETED"; o.deletedAt = "24.12.2026"; t = o.title; } }, "OFFER_SOFT_DELETE", t); render(); toast("Перенесено в «Удалённые»"); };
  window.restoreLkOffer = function (id) { let t = ""; updateOffers(arr => { const o = arr.find(x => x.id === id); if (o) { o.status = "DRAFT"; o.deletedAt = ""; t = o.title; } }, "OFFER_RESTORE", t); render(); toast("Восстановлено в черновики"); };
  window._origUpdateSb = updateSbCnt; updateSbCnt();
  if (new URLSearchParams(location.search).get("tab") === "offers") { S.page = "profile"; S.profileTab = "offers"; render(); }
})();
