// Visual Offer table + Request mirror tab + 4-tab modal (Media, Segments, Specs, TargetAudience, BrandRestriction)
(function () {
  const C = window.RSO_OFFER_CFG;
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
  function thumbHtml(o, km) {
    const m = o.media || {};
    if (m.photo) return `<div style="width:68px;height:52px;border-radius:10px;overflow:hidden;flex:0 0 68px;border:1px solid var(--line)"><img src="${esc(m.photo)}" alt="" style="width:100%;height:100%;object-fit:cover;display:block"></div>`;
    return `<div style="width:68px;height:52px;border-radius:10px;flex:0 0 68px;background:${km.tint};border:1px solid ${km.color}28;display:grid;place-items:center;color:${km.color}"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${km.svg}</svg></div>`;
  }
  function mediaPills(o) {
    const m = o.media || {}, out = [];
    if (m.photo) out.push(`<span class="badge" style="padding:1px 6px;font-size:11px;background:#f8fafc">Фото</span>`);
    if (m.videoUrl) out.push(`<span class="badge" style="padding:1px 6px;font-size:11px;background:#f8fafc">Видео</span>`);
    if (m.docName) out.push(`<span class="badge" style="padding:1px 6px;font-size:11px;background:#f8fafc">Файл · ${esc(m.docSize || "PDF")}</span>`);
    return out.join("");
  }

  window._lkOffMode = "offers"; // offers | requests
  window._lkOfferFilter = "ALL";
  window._lkOfferOwner = "ALL";

  window.renderProfileOffers = function () {
    const all = getOffers(), reqs = getRequests();
    if (window._lkOffMode === "requests") {
      return `<div class="card stack">
        <div class="row">
          <div><h2 style="margin:0">Мои предложения и запросы</h2><div class="small">Зеркальный слой <code>Request</code> — в живой платформе уже есть раздел <b>«Запросы и тендеры»</b> (<code>/admin/procurements</code>).</div></div>
          <div class="flex"><button type="button" class="btn btn-sm" onclick="window._lkOffMode='offers';render()">← К предложениям (${all.filter(o=>o.status!=="DELETED").length})</button><button type="button" class="btn btn-primary btn-sm" onclick="toast('Создание Request — следующий этап (зеркало Offer)')">+ Новый запрос</button></div>
        </div>
        <div class="notice notice-info">5 типов <code>Request</code> по ТЗ: закупка/тендер (<code>procurement_rfq</code> — уже есть в платформе), бриф бренда, грант/конкурс, вакансия/поиск эксперта, инвест-запрос.</div>
        <table style="width:100%;border-collapse:collapse;font-size:13px">
          <thead><tr style="border-bottom:1px solid var(--line);color:#64748b;font-size:11px;text-transform:uppercase;text-align:left"><th style="padding:8px 10px">Запрос</th><th style="padding:8px 10px;width:130px">Бюджет</th><th style="padding:8px 10px;width:120px">Срок</th></tr></thead>
          <tbody>${reqs.map(r => { const rm = C.REQ_TYPES[r.reqType] || { lbl: r.reqType, badge: "b-info" }; return `<tr style="border-bottom:1px solid var(--line)"><td style="padding:12px 10px"><div class="flex" style="gap:6px;margin-bottom:4px"><span class="badge" style="background:${r.ownerType==="ORG"?"#e8eefc":"#f1f5f9"};color:${r.ownerType==="ORG"?"var(--navy)":"#334155"}">${r.ownerType==="ORG"?`Компания · ${esc(r.ownerOrgName)}`:"Личное"}</span><span class="badge ${rm.badge}">${esc(rm.lbl)}</span></div><div style="font-weight:700">${esc(r.title)}</div><div class="small">${esc(r.note)}</div></td><td style="padding:12px 10px;font-weight:600">${esc(r.budget)}</td><td style="padding:12px 10px" class="small">${esc(r.deadline)}</td></tr>`; }).join("")}</tbody>
        </table>
      </div>`;
    }

    const of = window._lkOfferOwner, byOwner = of === "ALL" ? all : all.filter(o => (o.ownerType || "USER") === of);
    const cnt = fn => byOwner.filter(fn).length;
    const f = window._lkOfferFilter;
    const list = f === "ALL" ? byOwner.filter(o => o.status !== "DELETED") : f === "DRAFTS" ? byOwner.filter(o => o.status === "DRAFT" || o.status === "REJECTED") : byOwner.filter(o => o.status === f);

    return `<div class="card stack">
      <div class="row">
        <div class="flex" style="gap:8px">
          <h2 style="margin:0">Мои предложения</h2>
          <button type="button" class="chip" onclick="window._lkOffMode='requests';render()">Запросы / что ищу (${reqs.length})</button>
        </div>
        <button type="button" class="btn btn-primary" onclick="openLkOfferModal(null)">+ Создать предложение</button>
      </div>

      <div class="row" style="gap:8px;padding:8px 10px;background:var(--fill);border:1px solid var(--line);border-radius:12px">
        <div class="flex" style="gap:5px">${[["ALL", `Все (${cnt(o=>o.status!=="DELETED")})`], ["APPROVED", `Опубликовано (${cnt(o=>o.status==="APPROVED")})`], ["PENDING_REVIEW", `На проверке (${cnt(o=>o.status==="PENDING_REVIEW")})`], ["DRAFTS", `Черновики (${cnt(o=>o.status==="DRAFT"||o.status==="REJECTED")})`], ["HIDDEN", `Скрытые (${cnt(o=>o.status==="HIDDEN")})`]].map(([k, l]) => `<button type="button" class="chip ${f===k?"sel":""}" onclick="window._lkOfferFilter='${k}';render()">${l}</button>`).join("")}</div>
        <div class="flex" style="gap:5px">${[["ALL", "Все"], ["USER", "Личное"], ["ORG", "Компании"]].map(([k, l]) => `<button type="button" class="chip ${of===k?"sel":""}" onclick="window._lkOfferOwner='${k}';render()">${l}</button>`).join("")}<button type="button" class="btn btn-sm ${f==="DELETED"?"btn-primary":""}" onclick="window._lkOfferFilter='${f==="DELETED"?"ALL":"DELETED"}';render()">Удалённые (${cnt(o=>o.status==="DELETED")})</button></div>
      </div>

      ${list.length ? `<div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse;font-size:13px;table-layout:fixed;min-width:680px">
        <thead><tr style="border-bottom:2px solid var(--line);text-align:left;color:#64748b;font-size:11px;text-transform:uppercase;letter-spacing:.3px">
          <th style="padding:7px 10px">Предложение</th>
          <th style="padding:7px 8px;width:116px">Статус</th>
          <th style="padding:7px 10px;width:148px;text-align:right">Действия</th>
        </tr></thead>
        <tbody>${list.map((o, idx) => {
          const km = C.KIND_META[o.kind] || C.KIND_META.expert_offer;
          const isOrg = o.ownerType === "ORG", isDel = o.status === "DELETED", isHid = o.status === "HIDDEN";
          const rowBg = isDel ? "#f8fafc" : isHid ? "#fafafa" : (idx % 2 === 1 ? "#fbfdff" : "#fff");
          const segChips = [...(o.segments || []).slice(0, 1), ...(o.specs || []).slice(0, 1)].map(x => `<span class="badge" style="padding:1px 6px;font-size:11px;background:#f4f7fd;color:var(--navy);border-color:#dbe4f5">${esc(x)}</span>`).join("");
          const extraCnt = Math.max(0, (o.segments||[]).length + (o.specs||[]).length - 2);
          return `<tr style="background:${rowBg};border-bottom:1px solid var(--line);vertical-align:top;${isDel||isHid?"opacity:.78":""}">
            <td style="padding:13px 12px 13px 10px;border-left:4px solid ${isDel?"#cbd5e1":km.color}">
              <div style="display:flex;gap:12px;align-items:flex-start">
                ${thumbHtml(o, km)}
                <div style="min-width:0;flex:1">
                  <div class="row" style="gap:6px;margin-bottom:4px;flex-wrap:nowrap">
                    <div class="flex" style="gap:5px;min-width:0">
                      <span class="badge" style="padding:1px 7px;font-size:11px;background:${isOrg?"#e8eefc":"#f1f5f9"};color:${isOrg?"var(--navy)":"#475569"};border-color:${isOrg?"#c7d7fb":"#e2e8f0"}">${isOrg ? esc(o.ownerOrgName) : "Личное"}</span>
                      <span class="badge ${km.badge}" style="padding:1px 7px;font-size:11px">${esc(km.lbl)}</span>
                      <span class="small" style="white-space:nowrap">${esc(o.format)}</span>
                    </div>
                    <b class="num" style="color:var(--navy);font-size:13.5px;white-space:nowrap">${esc(o.price)}</b>
                  </div>
                  <div style="font-weight:700;font-size:14.2px;color:var(--ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(o.title)}</div>
                  <div class="small" style="margin-top:2px;color:#475569;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(o.desc)}</div>
                  <div class="flex" style="gap:5px;margin-top:6px">${segChips}${extraCnt?`<span class="small">+${extraCnt}</span>`:""}${mediaPills(o)}${o.mode?`<span class="small">· ${esc(o.mode)}</span>`:""}</div>
                  ${o.rejectReason ? `<div class="notice notice-err" style="margin-top:6px;padding:5px 9px;font-size:12px"><b>Правки:</b> ${esc(o.rejectReason)}</div>` : ""}
                </div>
              </div>
            </td>
            <td style="padding:13px 8px">${stBadge(o.status)}<div class="small" style="margin-top:4px;font-size:11px">${isDel && o.deletedAt ? `Удал. ${esc(o.deletedAt)}` : esc(o.createdAt || "")}</div></td>
            <td style="padding:13px 10px;text-align:right">
              <div style="display:grid;gap:5px;justify-items:end">
                ${isDel
                  ? `<button type="button" class="btn btn-sm btn-primary" onclick="restoreLkOffer('${esc(o.id)}')">Восстановить</button>`
                  : `
                    ${o.status==="APPROVED" ? `<button type="button" class="btn btn-sm" style="width:100%" onclick="setLkOfferStatus('${esc(o.id)}','HIDDEN')">Скрыть</button>` : ""}
                    ${o.status==="HIDDEN" ? `<button type="button" class="btn btn-sm btn-primary" style="width:100%" onclick="setLkOfferStatus('${esc(o.id)}','APPROVED')">Показать</button>` : ""}
                    ${o.status==="PENDING_REVIEW" ? `<button type="button" class="btn btn-sm" style="width:100%" onclick="setLkOfferStatus('${esc(o.id)}','DRAFT')">Отозвать</button>` : ""}
                    ${(o.status==="DRAFT"||o.status==="REJECTED") ? `<button type="button" class="btn btn-sm btn-primary" style="width:100%" onclick="setLkOfferStatus('${esc(o.id)}','PENDING_REVIEW')">На проверку</button>` : ""}
                    <div class="flex" style="gap:8px"><button type="button" class="pick-link" style="font-size:12px" onclick="openLkOfferModal('${esc(o.id)}')">Править</button><button type="button" class="pick-link" style="font-size:12px;color:var(--red)" onclick="deleteLkOffer('${esc(o.id)}')">Удалить</button></div>
                  `}
              </div>
            </td>
          </tr>`;
        }).join("")}</tbody>
      </table></div>` : `<div class="notice notice-info">В этом разделе предложений пока нет.</div>`}
    </div>`;
  };

  window.openLkOfferModal = function (id) {
    const ex = id ? getOffers().find(x => x.id === id) : null, orgs = getUserOrgs();
    window._lkDraft = {
      id: id || null, tab: "main",
      ownerType: ex ? (ex.ownerType || "USER") : "USER",
      ownerOrgId: ex && ex.ownerOrgId ? ex.ownerOrgId : (orgs[0] ? orgs[0].id : null),
      kind: ex ? ex.kind : "expert_offer",
      format: ex ? ex.format : C.FORMATS.expert_offer[0],
      title: ex ? ex.title : "", desc: ex ? ex.desc : "",
      price: ex ? ex.price : "", mode: ex ? ex.mode : "", kpiText: ex ? (ex.kpiText || "") : "",
      segments: ex ? [...(ex.segments || [])] : [],
      specs: ex ? [...(ex.specs || [])] : [],
      audience: ex ? [...(ex.audience || [])] : ["Бизнес / бренды / спонсоры"],
      restrictions: ex ? [...(ex.restrictions || [])] : ["Без ограничений"],
      media: ex && ex.media ? { ...ex.media } : { photo: "", videoUrl: "", docName: "", docSize: "" }
    };
    renderLkOfferModal();
  };
  window.syncLkDraft = function () {
    const d = window._lkDraft; if (!d) return; const g = id => document.getElementById(id);
    if (g("lko-title")) d.title = g("lko-title").value;
    if (g("lko-desc")) d.desc = g("lko-desc").value;
    if (g("lko-price")) d.price = g("lko-price").value;
    if (g("lko-mode")) d.mode = g("lko-mode").value;
    if (g("lko-kpi")) d.kpiText = g("lko-kpi").value;
    if (g("lko-video")) d.media.videoUrl = g("lko-video").value;
    if (g("lko-org")) d.ownerOrgId = Number(g("lko-org").value);
    if (g("lko-fmt")) d.format = g("lko-fmt").value;
  };
  window.setLkOfferTab = function (t) { syncLkDraft(); window._lkDraft.tab = t; renderLkOfferModal(); };
  window.setLkDraftOwner = function (ot) { syncLkDraft(); const d = window._lkDraft; d.ownerType = ot; const al = ot === "ORG" ? C.ORG_KINDS : C.USER_KINDS; if (!al.includes(d.kind)) { d.kind = al[0]; d.format = C.FORMATS[d.kind][0]; } renderLkOfferModal(); };
  window.setLkDraftKind = function (k) { syncLkDraft(); const d = window._lkDraft; d.kind = k; d.format = C.FORMATS[k][0]; renderLkOfferModal(); };
  window.toggleLkDraftChip = function (field, val, max) {
    syncLkDraft(); const arr = window._lkDraft[field]; const i = arr.indexOf(val);
    if (i >= 0) arr.splice(i, 1); else if (max && arr.length >= max) return toast(`Максимум: ${max}`); else arr.push(val);
    renderLkOfferModal();
  };
  window.pickLkOfferPhoto = function (inp) {
    const f = inp.files && inp.files[0]; if (!f) return; syncLkDraft();
    const r = new FileReader(); r.onload = () => { window._lkDraft.media.photo = r.result; renderLkOfferModal(); }; r.readAsDataURL(f);
  };
  window.pickLkOfferDoc = function (inp) {
    const f = inp.files && inp.files[0]; if (!f) return; syncLkDraft();
    window._lkDraft.media.docName = f.name;
    window._lkDraft.media.docSize = f.size > 1048576 ? (f.size / 1048576).toFixed(1) + " МБ" : Math.max(1, Math.round(f.size / 1024)) + " КБ";
    renderLkOfferModal();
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
        <div class="row" style="gap:10px">
          <div class="flex" style="gap:6px"><button type="button" class="chip ${d.ownerType==="USER"?"sel":""}" onclick="setLkDraftOwner('USER')">Личное</button><button type="button" class="chip ${d.ownerType==="ORG"?"sel":""}" onclick="setLkDraftOwner('ORG')">От компании</button></div>
          ${d.ownerType === "ORG" ? `<select id="lko-org" style="flex:1;min-width:180px;border:1px solid #cbd5e1;border-radius:10px;padding:7px 10px" onchange="syncLkDraft()">${orgs.map(o => `<option value="${o.id}" ${o.id===d.ownerOrgId?"selected":""}>${esc(o.name)}</option>`).join("")}</select>` : ""}
        </div>
        <div class="grid-2">
          <div class="field"><label>Тип предложения (${al.length})</label><select id="lko-kind" onchange="setLkDraftKind(this.value)">${al.map(k => `<option value="${k}" ${d.kind===k?"selected":""}>${esc(C.KIND_META[k].lbl)}</option>`).join("")}</select></div>
          <div class="field"><label>Формат (OfferFormat)</label><select id="lko-fmt" onchange="syncLkDraft()">${C.FORMATS[d.kind].map(x => `<option ${d.format===x?"selected":""}>${esc(x)}</option>`).join("")}</select></div>
        </div>
        <div class="field"><label>Заголовок *</label><input type="text" id="lko-title" value="${esc(d.title)}" placeholder="Короткое понятное название предложения"></div>
        <div class="field"><label>Короткий текст *</label><textarea id="lko-desc" rows="3" placeholder="Что получит заказчик или партнёр…">${esc(d.desc)}</textarea></div>
        <div class="grid-2">
          <div class="field"><label>Стоимость / условия</label><input type="text" id="lko-price" value="${esc(d.price)}" placeholder="от 100 000 ₽ / бартер"></div>
          <div class="field"><label>Формат / география</label><input type="text" id="lko-mode" value="${esc(d.mode)}" placeholder="Офлайн РФ / онлайн"></div>
        </div>
      </div>`;
    } else if (d.tab === "seg") {
      body = `<div class="stack" style="max-height:54vh;overflow:auto;padding-right:4px">
        <div class="field"><label>Сегмент / отрасль (справочник <code>Category</code>, 26 · до 3 шт.) <span class="badge b-info">${d.segments.length}/3</span></label>
          <div style="display:grid;gap:8px;max-height:132px;overflow:auto;padding:8px;border:1px solid var(--line);border-radius:10px;background:#fafcff">${catList.map(g => `<div><div class="small" style="font-weight:700;margin-bottom:3px">${esc(g.group)}</div><div class="flex" style="gap:5px">${g.items.map(it => `<button type="button" class="chip ${d.segments.includes(it)?"sel":""}" style="padding:2px 8px;font-size:11.5px" onclick="toggleLkDraftChip('segments','${esc(it)}',3)">${esc(it)}</button>`).join("")}</div></div>`).join("")}</div>
        </div>
        <div class="field"><label>Специализация / деятельность (справочник <code>Specialization</code>, 36 · до 3 шт.) <span class="badge b-info">${d.specs.length}/3</span></label>
          <div style="display:grid;gap:8px;max-height:132px;overflow:auto;padding:8px;border:1px solid var(--line);border-radius:10px;background:#fafcff">${specList.map(g => `<div><div class="small" style="font-weight:700;margin-bottom:3px">${esc(g.group)}</div><div class="flex" style="gap:5px">${g.items.map(it => `<button type="button" class="chip ${d.specs.includes(it)?"sel":""}" style="padding:2px 8px;font-size:11.5px" onclick="toggleLkDraftChip('specs','${esc(it)}',3)">${esc(it)}</button>`).join("")}</div></div>`).join("")}</div>
        </div>
        <div class="field"><label>Целевая аудитория (справочник <code>TargetAudience</code>, 7 значений)</label><div class="flex" style="gap:5px">${C.AUDIENCES.map(a => `<button type="button" class="chip ${d.audience.includes(a)?"sel":""}" onclick="toggleLkDraftChip('audience','${esc(a)}')">${esc(a)}</button>`).join("")}</div></div>
        ${showRestr ? `<div class="field"><label>Ограничения по брендам (<code>BrandRestriction</code>, 5 значений)</label><div class="flex" style="gap:5px">${C.RESTRICTIONS.map(b => `<button type="button" class="chip ${d.restrictions.includes(b)?"sel":""}" onclick="toggleLkDraftChip('restrictions','${esc(b)}')">${esc(b)}</button>`).join("")}</div></div>` : ""}
      </div>`;
    } else if (d.tab === "media") {
      body = `<div class="stack">
        <div class="field"><label>Обложка / фото (JPG, PNG, WebP до 5 МБ)</label>
          <div class="flex" style="gap:12px;align-items:center">${thumbHtml(d, km)}<input type="file" accept="image/*" onchange="pickLkOfferPhoto(this)">${d.media.photo ? `<button type="button" class="btn btn-sm" onclick="syncLkDraft();window._lkDraft.media.photo='';renderLkOfferModal()">Убрать</button>` : ""}</div>
        </div>
        <div class="field"><label>Ссылка на видео (RuTube / VK Видео / YouTube)</label><input type="url" id="lko-video" value="${esc(d.media.videoUrl || "")}" placeholder="https://rutube.ru/video/..."></div>
        <div class="field"><label>Документ или презентация (PDF, PPTX, DOCX до 20 МБ)</label>
          <div class="flex" style="gap:10px;align-items:center"><input type="file" accept=".pdf,.ppt,.pptx,.doc,.docx" onchange="pickLkOfferDoc(this)">${d.media.docName ? `<span class="badge b-info">${esc(d.media.docName)} · ${esc(d.media.docSize)}</span><button type="button" class="btn btn-sm" onclick="syncLkDraft();window._lkDraft.media.docName='';window._lkDraft.media.docSize='';renderLkOfferModal()">Убрать</button>` : ""}</div>
        </div>
        <div class="field"><label>Короткий KPI / цифра для карточки (опц.)</label><input type="text" id="lko-kpi" value="${esc(d.kpiText)}" placeholder="Например: +28% выручка · 45 тыс. TG"></div>
      </div>`;
    } else {
      body = `<div class="stack">
        <div class="notice notice-info">После отправки предложение уйдёт <b>на проверку</b>. Одобренные личные предложения видны на <code>/people/${esc(S.user.handle)}</code>.</div>
        <div class="card" style="display:flex;gap:12px;align-items:flex-start;border-left:4px solid ${km.color}">
          ${thumbHtml(d, km)}
          <div style="min-width:0;flex:1">
            <div class="row"><div class="flex" style="gap:5px"><span class="badge">${d.ownerType==="ORG"?esc(orgObj?orgObj.name:""):"Личное"}</span><span class="badge ${km.badge}">${esc(km.lbl)}</span><span class="small">${esc(d.format)}</span></div><b class="num" style="color:var(--navy)">${esc(d.price || "по договорённости")}</b></div>
            <div style="font-weight:700;margin-top:4px">${esc(d.title || "Без заголовка")}</div>
            <div class="small" style="margin-top:2px">${esc(d.desc || "Описание не заполнено")}</div>
            <div class="flex" style="gap:5px;margin-top:6px">${[...d.segments,...d.specs].slice(0,3).map(x=>`<span class="badge b-info">${esc(x)}</span>`).join("")}${mediaPills(d)}</div>
          </div>
        </div>
      </div>`;
    }

    const idx = tabs.findIndex(x => x[0] === d.tab);
    openM(d.id ? "Редактировать предложение" : "Новое предложение", `<div class="stack">
      <div class="tabs">${tabs.map(([k, l]) => `<button type="button" class="tab ${d.tab===k?"active":""}" onclick="setLkOfferTab('${k}')">${l}</button>`).join("")}</div>
      ${body}
      <div class="row" style="padding-top:10px;border-top:1px solid var(--line)">
        <div class="flex" style="gap:6px">${idx>0?`<button type="button" class="btn btn-sm" onclick="setLkOfferTab('${tabs[idx-1][0]}')">← Назад</button>`:""}${idx<tabs.length-1?`<button type="button" class="btn btn-sm" onclick="setLkOfferTab('${tabs[idx+1][0]}')">Далее →</button>`:""}</div>
        <div class="flex" style="gap:6px"><button type="button" class="btn btn-sm" onclick="saveLkOffer('DRAFT')">Черновик</button><button type="button" class="btn btn-sm btn-primary" onclick="saveLkOffer('PENDING_REVIEW')">На проверку</button></div>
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
  window.setLkOfferStatus = function (id, st) {
    let t = ""; updateOffers(arr => { const o = arr.find(x => x.id === id); if (o) { o.status = st; if (st === "PENDING_REVIEW" || st === "APPROVED") o.rejectReason = ""; t = o.title; } }, "OFFER_STATUS", `${t} → ${st}`);
    render(); toast(st === "HIDDEN" ? "Скрыто" : st === "APPROVED" ? "Опубликовано" : st === "PENDING_REVIEW" ? "Отправлено на проверку" : "В черновиках");
  };
  window.deleteLkOffer = function (id) { let t = ""; updateOffers(arr => { const o = arr.find(x => x.id === id); if (o) { o.status = "DELETED"; o.deletedAt = "24.12.2026"; t = o.title; } }, "OFFER_SOFT_DELETE", t); render(); toast("Перенесено в «Удалённые»"); };
  window.restoreLkOffer = function (id) { let t = ""; updateOffers(arr => { const o = arr.find(x => x.id === id); if (o) { o.status = "DRAFT"; o.deletedAt = ""; t = o.title; } }, "OFFER_RESTORE", t); render(); toast("Восстановлено в черновики"); };
  window._origUpdateSb = updateSbCnt; updateSbCnt();
  if (new URLSearchParams(location.search).get("tab") === "offers") { S.page = "profile"; S.profileTab = "offers"; render(); }
})();
