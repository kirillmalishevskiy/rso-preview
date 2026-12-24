// Full editable "Мои запросы" (Request) tab — 1:1 parity with "Мои предложения"
(function () {
  const C = window.RSO_OFFER_CFG;
  const REQ_KIND_LIST = Object.keys(C.REQ_TYPES);

  function loadShared() {
    try {
      const raw = localStorage.getItem(C.KEY);
      if (raw) { const p = JSON.parse(raw); if (p && p.user && Array.isArray(p.user.requests)) return p; }
    } catch (e) {}
    return { user: { id: 4082, offers: JSON.parse(JSON.stringify(C.DEFAULT_OFFERS)), requests: JSON.parse(JSON.stringify(C.DEFAULT_REQUESTS)), audit: [] } };
  }
  function saveShared(data) { try { localStorage.setItem(C.KEY, JSON.stringify(data)); } catch (e) {} }
  function getReqs() { return loadShared().user.requests; }
  function getUserOrgs() {
    return (typeof S !== "undefined" && Array.isArray(S.orgs) && S.orgs.length)
      ? S.orgs.filter(o => o.role).map(o => ({ id: o.id, name: String(o.name || "").replace(/\s*\(Компания [А-Я]\)\s*/g, "").trim() || o.name }))
      : [{ id: 101, name: "Арена Про" }, { id: 102, name: "СпортТех Сенсор" }];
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
  function thumbHtml(r, rm, clickAttr) {
    const m = r.media || {};
    const inner = m.photo ? `<img src="${esc(m.photo)}" alt="">` : `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="${rm.color}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${rm.svg}</svg>`;
    return `<button type="button" class="off-thumb" ${clickAttr||""} title="Открыть подробности" style="background:${m.photo?"#fff":rm.tint};border-color:${m.photo?"var(--line)":rm.color+"30"}">${inner}</button>`;
  }
  function mediaTags(r) {
    const m = r.media || {}, out = [];
    if (m.photo) out.push(`<span class="off-tag">Фото</span>`);
    if (m.videoUrl) out.push(`<span class="off-tag">Видео</span>`);
    if (m.docName) out.push(`<span class="off-tag">${esc(m.docSize || "Файл")}</span>`);
    return out.join("");
  }
  function actionButtons(r, closeFirst) {
    const cf = closeFirst ? "closeModal();" : "", id = esc(r.id);
    if (r.status === "DELETED") return `<button type="button" class="off-btn prim" onclick="${cf}restoreLkReq('${id}')">Восстановить</button>`;
    const statusAct = r.status === "APPROVED"
      ? `<button type="button" class="off-btn" onclick="${cf}setLkReqStatus('${id}','HIDDEN')">Скрыть</button>`
      : r.status === "HIDDEN"
      ? `<button type="button" class="off-btn prim" onclick="${cf}setLkReqStatus('${id}','APPROVED')">Показать</button>`
      : r.status === "PENDING_REVIEW"
      ? `<button type="button" class="off-btn" onclick="${cf}setLkReqStatus('${id}','DRAFT')">Отозвать</button>`
      : `<button type="button" class="off-btn prim" onclick="${cf}setLkReqStatus('${id}','PENDING_REVIEW')">На проверку</button>`;
    return `${statusAct}<button type="button" class="off-btn" onclick="${cf}openLkReqModal('${id}')">Править</button><button type="button" class="off-btn dang" onclick="${cf}deleteLkReq('${id}')">Удалить</button>`;
  }

  window._lkReqFilter = "ALL";
  window._lkReqOwner = "ALL";

  window.renderProfileRequests = function () {
    const all = getReqs(), of = window._lkReqOwner;
    const byOwner = of === "ALL" ? all : all.filter(r => (r.ownerType || "USER") === of);
    const cnt = fn => byOwner.filter(fn).length, f = window._lkReqFilter;
    const list = f === "ALL" ? byOwner.filter(r => r.status !== "DELETED") : f === "DRAFTS" ? byOwner.filter(r => r.status === "DRAFT" || r.status === "REJECTED") : byOwner.filter(r => r.status === f);

    return `<div class="card stack">
      <div class="row">
        <div><h2 style="margin:0">Мои запросы</h2><div class="small" style="margin-top:2px">Что нужно вам или вашим компаниям (тендеры, брифы, гранты, вакансии, инвест-запросы).</div></div>
        <button type="button" class="btn btn-primary" onclick="openLkReqModal(null)">+ Создать запрос</button>
      </div>
      <div class="row" style="gap:8px;padding:8px 10px;background:var(--fill);border:1px solid var(--line);border-radius:12px">
        <div class="flex" style="gap:5px">${[["ALL", `Все (${cnt(r=>r.status!=="DELETED")})`], ["APPROVED", `Опубликовано (${cnt(r=>r.status==="APPROVED")})`], ["PENDING_REVIEW", `На проверке (${cnt(r=>r.status==="PENDING_REVIEW")})`], ["DRAFTS", `Черновики (${cnt(r=>r.status==="DRAFT"||r.status==="REJECTED")})`], ["HIDDEN", `Скрытые (${cnt(r=>r.status==="HIDDEN")})`]].map(([k, l]) => `<button type="button" class="chip ${f===k?"sel":""}" onclick="window._lkReqFilter='${k}';render()">${l}</button>`).join("")}</div>
        <div class="flex" style="gap:5px">${[["ALL", "Все"], ["USER", "Личное"], ["ORG", "Компании"]].map(([k, l]) => `<button type="button" class="chip ${of===k?"sel":""}" onclick="window._lkReqOwner='${k}';render()">${l}</button>`).join("")}<button type="button" class="chip ${f==="DELETED"?"sel":""}" onclick="window._lkReqFilter='${f==="DELETED"?"ALL":"DELETED"}';render()">Удалённые (${cnt(r=>r.status==="DELETED")})</button></div>
      </div>
      ${list.length ? `<div class="off-list">${list.map(r => {
        const rm = C.REQ_TYPES[r.reqType] || C.REQ_TYPES.procurement_rfq;
        const isOrg = r.ownerType === "ORG", isDel = r.status === "DELETED", isHid = r.status === "HIDDEN";
        const seg1 = [...(r.segments || []).slice(0, 1), ...(r.specs || []).slice(0, 1)].map(x => `<span class="off-tag seg">${esc(x)}</span>`).join("");
        const extra = Math.max(0, (r.segments||[]).length + (r.specs||[]).length - 2);
        return `<div class="off-row ${isDel||isHid?"is-muted":""}" style="border-left-color:${isDel?"#cbd5e1":rm.color}">
          ${thumbHtml(r, rm, `onclick="openLkReqViewModal('${esc(r.id)}')"`)}
          <div class="off-body">
            <div class="off-top">
              <div class="flex" style="gap:6px"><span class="off-tag" style="${isOrg?"background:#e8eefc;color:var(--navy);border-color:#c7d7fb":""}">${isOrg ? esc(r.ownerOrgName) : "Личное"}</span><span class="badge ${rm.badge}" style="padding:1px 7px;font-size:11px">${esc(rm.lbl)}</span>${r.deadline?`<span class="small">${esc(r.deadline)}</span>`:""}</div>
              <div class="flex" style="gap:8px"><span class="off-price">${esc(r.budget)}</span>${stBadge(r.status)}</div>
            </div>
            <button type="button" class="off-title-btn" title="Открыть информацию о запросе" onclick="openLkReqViewModal('${esc(r.id)}')">${esc(r.title)}</button>
            <div class="off-desc">${esc(r.desc || "")}</div>
            ${r.rejectReason ? `<div class="notice notice-err" style="padding:5px 9px;font-size:12px"><b>Правки:</b> ${esc(r.rejectReason)}</div>` : ""}
            <div class="off-foot"><div class="off-meta">${seg1}${extra?`<span class="small">+${extra}</span>`:""}${mediaTags(r)}${r.mode?`<span class="small">${esc(r.mode)}</span>`:""}</div><div class="off-acts">${actionButtons(r, false)}</div></div>
          </div>
        </div>`;
      }).join("")}</div>` : `<div class="notice notice-info">В этом разделе запросов пока нет.</div>`}
    </div>`;
  };

  window.openLkReqViewModal = function (id) {
    const r = getReqs().find(x => x.id === id); if (!r) return;
    const rm = C.REQ_TYPES[r.reqType] || C.REQ_TYPES.procurement_rfq, isOrg = r.ownerType === "ORG", m = r.media || {};
    openM(r.title, `<div class="stack">
      <div class="flex" style="gap:8px"><span class="off-tag" style="${isOrg?"background:#e8eefc;color:var(--navy);border-color:#c7d7fb":""}">${isOrg ? `Компания · ${esc(r.ownerOrgName)}` : "Личный запрос"}</span><span class="badge ${rm.badge}">${esc(rm.lbl)}</span>${stBadge(r.status)}</div>
      ${m.photo ? `<img src="${esc(m.photo)}" alt="" style="width:100%;max-height:240px;object-fit:cover;border-radius:12px;border:1px solid var(--line)">` : ""}
      <div style="font-size:14px;line-height:1.5;color:#1e293b">${esc(r.desc || "")}</div>
      ${r.rejectReason ? `<div class="notice notice-err"><b>Нужны правки:</b> ${esc(r.rejectReason)}</div>` : ""}
      <div class="off-info-kv">
        <span class="small">Бюджет</span><b>${esc(r.budget || "по договорённости")}</b>
        <span class="small">Срок приёма откликов</span><span>${esc(r.deadline || "Не указан")}</span>
        <span class="small">Формат / география</span><span>${esc(r.mode || "Не указано")}</span>
        ${r.kpiText ? `<span class="small">Объём / параметры</span><span>${esc(r.kpiText)}</span>` : ""}
        <span class="small">Сегменты (Category)</span><span>${(r.segments||[]).length ? r.segments.map(x=>`<span class="off-tag seg">${esc(x)}</span>`).join(" ") : "—"}</span>
        <span class="small">Специализации</span><span>${(r.specs||[]).length ? r.specs.map(x=>`<span class="off-tag">${esc(x)}</span>`).join(" ") : "—"}</span>
        <span class="small">Кого ищем / ЦА</span><span>${(r.audience||[]).length ? esc(r.audience.join(", ")) : "—"}</span>
        ${m.videoUrl ? `<span class="small">Видео</span><a href="${esc(m.videoUrl)}" target="_blank" rel="noopener" style="color:var(--navy);text-decoration:underline">${esc(m.videoUrl)}</a>` : ""}
        ${m.docName ? `<span class="small">ТЗ / документ</span><span class="badge b-info">${esc(m.docName)} · ${esc(m.docSize||"")}</span>` : ""}
        <span class="small">Дата создания</span><span>${esc(r.createdAt || "—")}${r.deletedAt ? ` · Удалено ${esc(r.deletedAt)}` : ""}</span>
      </div>
      <div class="row" style="padding-top:10px;border-top:1px solid var(--line)"><div class="off-acts">${actionButtons(r, true)}</div><button type="button" class="off-btn" onclick="closeModal()">Закрыть</button></div>
    </div>`);
  };

  window.openLkReqModal = function (id) {
    const ex = id ? getReqs().find(x => x.id === id) : null, orgs = getUserOrgs();
    window._lkReqDraft = {
      id: id || null, tab: "main",
      ownerType: ex ? (ex.ownerType || "USER") : "USER",
      ownerOrgId: ex && ex.ownerOrgId ? ex.ownerOrgId : (orgs[0] ? orgs[0].id : null),
      reqType: ex ? ex.reqType : "procurement_rfq",
      title: ex ? ex.title : "", desc: ex ? (ex.desc || "") : "",
      budget: ex ? (ex.budget || "") : "", deadline: ex ? (ex.deadline || "") : "", mode: ex ? (ex.mode || "") : "", kpiText: ex ? (ex.kpiText || "") : "",
      segments: ex ? [...(ex.segments || [])] : [], specs: ex ? [...(ex.specs || [])] : [],
      audience: ex ? [...(ex.audience || [])] : ["Бизнес / бренды / спонсоры"],
      media: ex && ex.media ? { ...ex.media } : { photo: "", videoUrl: "", docName: "", docSize: "" }
    };
    renderLkReqModal();
  };
  window.syncLkReqDraft = function () {
    const d = window._lkReqDraft; if (!d) return; const g = id => document.getElementById(id);
    if (g("lkr-title")) d.title = g("lkr-title").value; if (g("lkr-desc")) d.desc = g("lkr-desc").value;
    if (g("lkr-budget")) d.budget = g("lkr-budget").value; if (g("lkr-deadline")) d.deadline = g("lkr-deadline").value;
    if (g("lkr-mode")) d.mode = g("lkr-mode").value; if (g("lkr-kpi")) d.kpiText = g("lkr-kpi").value;
    if (g("lkr-video")) d.media.videoUrl = g("lkr-video").value;
    if (g("lkr-org")) d.ownerOrgId = Number(g("lkr-org").value); if (g("lkr-type")) d.reqType = g("lkr-type").value;
  };
  window.setLkReqTab = function (t) { syncLkReqDraft(); window._lkReqDraft.tab = t; renderLkReqModal(); };
  window.setLkReqOwner = function (ot) { syncLkReqDraft(); window._lkReqDraft.ownerType = ot; renderLkReqModal(); };
  window.toggleLkReqChip = function (field, val, max) { syncLkReqDraft(); const arr = window._lkReqDraft[field]; const i = arr.indexOf(val); if (i >= 0) arr.splice(i, 1); else if (max && arr.length >= max) return toast(`Максимум: ${max}`); else arr.push(val); renderLkReqModal(); };
  window.pickLkReqPhoto = function (inp) { const f = inp.files && inp.files[0]; if (!f) return; syncLkReqDraft(); const r = new FileReader(); r.onload = () => { window._lkReqDraft.media.photo = r.result; renderLkReqModal(); }; r.readAsDataURL(f); };
  window.pickLkReqDoc = function (inp) { const f = inp.files && inp.files[0]; if (!f) return; syncLkReqDraft(); window._lkReqDraft.media.docName = f.name; window._lkReqDraft.media.docSize = f.size > 1048576 ? (f.size / 1048576).toFixed(1) + " МБ" : Math.max(1, Math.round(f.size / 1024)) + " КБ"; renderLkReqModal(); };

  window.renderLkReqModal = function () {
    const d = window._lkReqDraft, orgs = getUserOrgs(), rm = C.REQ_TYPES[d.reqType] || C.REQ_TYPES.procurement_rfq;
    const orgObj = orgs.find(o => o.id === d.ownerOrgId) || orgs[0];
    const catList = (typeof DICTS !== "undefined" && DICTS.categoryGroups) ? DICTS.categoryGroups : [];
    const specList = (typeof DICTS !== "undefined" && DICTS.specGroups) ? DICTS.specGroups : [];
    const tabs = [["main", "1. Основное"], ["seg", "2. Сегменты и ЦА"], ["media", "3. Медиа и ТЗ"], ["pub", "4. Превью"]];

    let body = "";
    if (d.tab === "main") {
      body = `<div class="stack">
        <div class="row" style="gap:10px"><div class="flex" style="gap:6px"><button type="button" class="chip ${d.ownerType==="USER"?"sel":""}" onclick="setLkReqOwner('USER')">Личное</button><button type="button" class="chip ${d.ownerType==="ORG"?"sel":""}" onclick="setLkReqOwner('ORG')">От компании</button></div>${d.ownerType === "ORG" ? `<select id="lkr-org" style="flex:1;min-width:180px;border:1px solid #cbd5e1;border-radius:10px;padding:7px 10px" onchange="syncLkReqDraft()">${orgs.map(o => `<option value="${o.id}" ${o.id===d.ownerOrgId?"selected":""}>${esc(o.name)}</option>`).join("")}</select>` : ""}</div>
        <div class="grid-2"><div class="field"><label>Тип запроса (Request, 5 типов)</label><select id="lkr-type" onchange="syncLkReqDraft()">${REQ_KIND_LIST.map(k => `<option value="${k}" ${d.reqType===k?"selected":""}>${esc(C.REQ_TYPES[k].lbl)}</option>`).join("")}</select></div><div class="field"><label>Срок приёма откликов</label><input type="text" id="lkr-deadline" value="${esc(d.deadline)}" placeholder="до 20.01.2027"></div></div>
        <div class="field"><label>Заголовок запроса *</label><input type="text" id="lkr-title" value="${esc(d.title)}" placeholder="Например: Подрядчик на модернизацию LED-бортов"></div>
        <div class="field"><label>Описание задачи *</label><textarea id="lkr-desc" rows="3" placeholder="Требования, объём, ожидаемый результат…">${esc(d.desc)}</textarea></div>
        <div class="grid-2"><div class="field"><label>Бюджет</label><input type="text" id="lkr-budget" value="${esc(d.budget)}" placeholder="до 1 000 000 ₽ / бартер"></div><div class="field"><label>Формат / география</label><input type="text" id="lkr-mode" value="${esc(d.mode)}" placeholder="Москва / удалённо"></div></div>
      </div>`;
    } else if (d.tab === "seg") {
      body = `<div class="stack" style="max-height:54vh;overflow:auto;padding-right:4px">
        <div class="field"><label>Сегмент / отрасль (<code>Category</code>, 26 · до 3) <span class="badge b-info">${d.segments.length}/3</span></label><div style="display:grid;gap:8px;max-height:130px;overflow:auto;padding:8px;border:1px solid var(--line);border-radius:10px;background:#fafcff">${catList.map(g => `<div><div class="small" style="font-weight:700;margin-bottom:3px">${esc(g.group)}</div><div class="flex" style="gap:5px">${g.items.map(it => `<button type="button" class="chip ${d.segments.includes(it)?"sel":""}" style="padding:2px 8px;font-size:11.5px" onclick="toggleLkReqChip('segments','${esc(it)}',3)">${esc(it)}</button>`).join("")}</div></div>`).join("")}</div></div>
        <div class="field"><label>Специализация (<code>Specialization</code>, 36 · до 3) <span class="badge b-info">${d.specs.length}/3</span></label><div style="display:grid;gap:8px;max-height:130px;overflow:auto;padding:8px;border:1px solid var(--line);border-radius:10px;background:#fafcff">${specList.map(g => `<div><div class="small" style="font-weight:700;margin-bottom:3px">${esc(g.group)}</div><div class="flex" style="gap:5px">${g.items.map(it => `<button type="button" class="chip ${d.specs.includes(it)?"sel":""}" style="padding:2px 8px;font-size:11.5px" onclick="toggleLkReqChip('specs','${esc(it)}',3)">${esc(it)}</button>`).join("")}</div></div>`).join("")}</div></div>
        <div class="field"><label>Кого ищем / ЦА (<code>TargetAudience</code>, 7)</label><div class="flex" style="gap:5px">${C.AUDIENCES.map(a => `<button type="button" class="chip ${d.audience.includes(a)?"sel":""}" onclick="toggleLkReqChip('audience','${esc(a)}')">${esc(a)}</button>`).join("")}</div></div>
      </div>`;
    } else if (d.tab === "media") {
      body = `<div class="stack">
        <div class="field"><label>Фото / схема / референс</label><div class="flex" style="gap:12px;align-items:center">${thumbHtml(d, rm, "")}<input type="file" accept="image/*" onchange="pickLkReqPhoto(this)">${d.media.photo ? `<button type="button" class="off-btn" onclick="syncLkReqDraft();window._lkReqDraft.media.photo='';renderLkReqModal()">Убрать</button>` : ""}</div></div>
        <div class="field"><label>Ссылка на видео (RuTube / VK Видео / YouTube)</label><input type="url" id="lkr-video" value="${esc(d.media.videoUrl || "")}" placeholder="https://rutube.ru/video/..."></div>
        <div class="field"><label>Техзадание / бриф (PDF, DOCX, XLSX)</label><div class="flex" style="gap:10px;align-items:center"><input type="file" accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx" onchange="pickLkReqDoc(this)">${d.media.docName ? `<span class="badge b-info">${esc(d.media.docName)} · ${esc(d.media.docSize)}</span><button type="button" class="off-btn" onclick="syncLkReqDraft();window._lkReqDraft.media.docName='';window._lkReqDraft.media.docSize='';renderLkReqModal()">Убрать</button>` : ""}</div></div>
        <div class="field"><label>Объём / параметры (опц.)</label><input type="text" id="lkr-kpi" value="${esc(d.kpiText)}" placeholder="240 пог. м · IP65"></div>
      </div>`;
    } else {
      body = `<div class="stack"><div class="notice notice-info">После отправки запрос уйдёт <b>на проверку</b>.</div><div class="off-row" style="border:1px solid var(--line);border-radius:12px;border-left:4px solid ${rm.color}">${thumbHtml(d, rm, "")}<div class="off-body"><div class="off-top"><div class="flex" style="gap:5px"><span class="off-tag">${d.ownerType==="ORG"?esc(orgObj?orgObj.name:""):"Личное"}</span><span class="badge ${rm.badge}">${esc(rm.lbl)}</span></div><span class="off-price">${esc(d.budget||"по договорённости")}</span></div><div style="font-weight:700">${esc(d.title||"Без заголовка")}</div><div class="off-desc">${esc(d.desc||"Описание не заполнено")}</div><div class="off-meta">${[...d.segments,...d.specs].slice(0,2).map(x=>`<span class="off-tag seg">${esc(x)}</span>`).join("")}${mediaTags(d)}${d.deadline?`<span class="small">${esc(d.deadline)}</span>`:""}</div></div></div></div>`;
    }
    const idx = tabs.findIndex(x => x[0] === d.tab);
    openM(d.id ? "Редактировать запрос" : "Новый запрос", `<div class="stack"><div class="tabs">${tabs.map(([k, l]) => `<button type="button" class="tab ${d.tab===k?"active":""}" onclick="setLkReqTab('${k}')">${l}</button>`).join("")}</div>${body}<div class="row" style="padding-top:10px;border-top:1px solid var(--line)"><div class="off-acts">${idx>0?`<button type="button" class="off-btn" onclick="setLkReqTab('${tabs[idx-1][0]}')">← Назад</button>`:""}${idx<tabs.length-1?`<button type="button" class="off-btn" onclick="setLkReqTab('${tabs[idx+1][0]}')">Далее →</button>`:""}</div><div class="off-acts"><button type="button" class="off-btn" onclick="saveLkReq('DRAFT')">Черновик</button><button type="button" class="off-btn prim" onclick="saveLkReq('PENDING_REVIEW')">На проверку</button></div></div></div>`);
  };

  window.saveLkReq = function (st) {
    syncLkReqDraft(); const d = window._lkReqDraft;
    if (!d.title.trim() || !d.desc.trim()) { d.tab = "main"; renderLkReqModal(); return toast("Заполните заголовок и описание"); }
    const orgs = getUserOrgs(), orgObj = d.ownerType === "ORG" ? (orgs.find(o => o.id === d.ownerOrgId) || orgs[0]) : null;
    const payload = { ownerType: d.ownerType, ownerOrgId: orgObj ? orgObj.id : null, ownerOrgName: orgObj ? orgObj.name : "", reqType: d.reqType, title: d.title.trim(), desc: d.desc.trim(), budget: d.budget.trim() || "по договорённости", deadline: d.deadline.trim(), mode: d.mode.trim(), kpiText: d.kpiText.trim(), segments: [...d.segments], specs: [...d.specs], audience: [...d.audience], media: { ...d.media }, status: st, rejectReason: "", deletedAt: "" };
    updateReqs(arr => { if (d.id) { const i = arr.findIndex(x => x.id === d.id); if (i >= 0) arr[i] = { ...arr[i], ...payload }; } else arr.unshift({ id: "r" + Date.now(), createdAt: "24.12.2026", ...payload }); }, d.id ? "REQ_EDIT" : "REQ_CREATE", `${payload.title} (${payload.ownerType}) → ${st}`);
    closeModal(); render(); toast(st === "PENDING_REVIEW" ? "Запрос отправлен на проверку" : "Черновик запроса сохранён");
  };
  window.setLkReqStatus = function (id, st) { let t = ""; updateReqs(arr => { const r = arr.find(x => x.id === id); if (r) { r.status = st; if (st === "PENDING_REVIEW" || st === "APPROVED") r.rejectReason = ""; t = r.title; } }, "REQ_STATUS", `${t} → ${st}`); render(); toast(st === "HIDDEN" ? "Запрос скрыт" : st === "APPROVED" ? "Запрос опубликован" : st === "PENDING_REVIEW" ? "Отправлено на проверку" : "В черновиках"); };
  window.deleteLkReq = function (id) { let t = ""; updateReqs(arr => { const r = arr.find(x => x.id === id); if (r) { r.status = "DELETED"; r.deletedAt = "24.12.2026"; t = r.title; } }, "REQ_SOFT_DELETE", t); render(); toast("Перенесено в «Удалённые»"); };
  window.restoreLkReq = function (id) { let t = ""; updateReqs(arr => { const r = arr.find(x => x.id === id); if (r) { r.status = "DRAFT"; r.deletedAt = ""; t = r.title; } }, "REQ_RESTORE", t); render(); toast("Восстановлено в черновики"); };
  window._origUpdateSbReq = updateSbReq; updateSbReq();
  if (new URLSearchParams(location.search).get("tab") === "requests") { S.page = "profile"; S.profileTab = "requests"; render(); }
})();
