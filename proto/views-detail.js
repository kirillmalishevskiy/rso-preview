// Full 2/3 + 1/3 public detail cards for #/offers/:id and #/requests/:id
function fmtRuDateDetail(d) {
  if (!d) return "Без срока";
  const m = String(d).match(/^(\d{4})-(\d{2})-(\d{2})$/);
  return m ? `до ${m[3]}.${m[2]}.${m[1]}` : String(d);
}
function daysLeftLabel(d) {
  if (!d) return "";
  const dt = new Date(d + "T23:59:59Z");
  if (isNaN(dt.getTime())) return "";
  const diff = Math.ceil((dt - new Date("2026-12-24T12:00:00Z")) / 86400000);
  if (diff < 0) return "Срок истёк";
  if (diff === 0) return "Сегодня последний день";
  return `Осталось ${diff} дн.`;
}
function authorBlockHtml(ownerType, ownerOrgId, ownerOrgName) {
  const isOrg = ownerType === "ORG";
  if (isOrg) {
    const cid = ownerOrgId || 101;
    const org = (typeof DEMO_COMPANIES_PUB !== "undefined" && DEMO_COMPANIES_PUB[cid]) || null;
    return `<a class="author-card" href="#/companies/${cid}">
      <div class="avatar-sm" style="background:var(--navy)">${esc((ownerOrgName||"К").slice(0,2).toUpperCase())}</div>
      <div style="min-width:0;flex:1">
        <div class="flex" style="gap:5px"><b style="font-size:14px">${esc(ownerOrgName || (org&&org.name) || "Компания")}</b>${org&&org.fnsChecked?`<span class="badge b-ok" style="padding:1px 6px;font-size:10.5px">ФНС ✓</span>`:""}</div>
        <div class="small">${esc((org&&org.orgType)||"Компания")} · ${esc((org&&org.city)||"Россия")}</div>
      </div>
    </a>`;
  }
  const u = S.user;
  return `<a class="author-card" href="#/people/${esc(u.handle)}">
    ${avatarHtml(u, "avatar-sm")}
    <div style="min-width:0;flex:1">
      <div class="flex" style="gap:5px"><b style="font-size:14px">${esc(fullName(u))}</b>${u.isMember?`<span class="badge b-warn" style="padding:1px 6px;font-size:10.5px">Член РСО</span>`:""}</div>
      <div class="small">${esc(u.city)} · ${esc(u.occupation)}</div>
    </div>
  </a>`;
}

function renderOfferDetail(id) {
  const o = S.user.offers.find(x => x.id === id) || S.user.offers.find(x => x.status === "APPROVED") || S.user.offers[0];
  if (!o) return `<div class="notice">Предложение не найдено. <a href="#/offers">← В каталог</a></div>`;
  const km = (typeof CAT_OFFER_META !== "undefined" && CAT_OFFER_META[o.kind]) || { lbl: o.kind, badge: "b-info", color: "#12367c", grad: "linear-gradient(135deg,#12367c,#3b82f6)", svg: "" };
  const m = o.media || {}, isOrg = o.ownerType === "ORG";
  const showRestr = o.kind === "sponsor_inventory" || o.kind === "expert_offer";
  const related = S.user.offers.filter(x => x.id !== o.id && x.status === "APPROVED").slice(0, 2);
  const kpis = Array.isArray(o.kpis) && o.kpis.length ? o.kpis : (o.kpiText ? [[o.kpiText, "ключевой показатель"]] : []);

  return `<div class="stack">
    <div class="row">
      <div class="small"><a href="#/offers">← Каталог предложений</a> · <code>b2b.rusport.org/offers/${esc(o.id)}</code></div>
      <div class="flex">
        <button class="btn btn-sm" onclick="toast('Ссылка скопирована')">Поделиться</button>
        <button class="btn btn-sm" onclick="location.href='lk/index.html?tab=offers'">Править в ЛК</button>
      </div>
    </div>
    ${o.status !== "APPROVED" ? `<div class="notice"><b>Предложение не опубликовано в общем каталоге</b> (статус: ${esc(o.status)}). Карточка видна только автору и администратору.</div>` : ""}

    <div class="grid-thirds">
      <div class="col-2 stack">
        <div class="det-cover" style="background:${m.photo?"#0f172a":km.grad}">
          ${m.photo ? `<img src="${esc(m.photo)}" alt="">` : `<svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,.9)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${km.svg}</svg>`}
          <div style="position:absolute;left:16px;top:16px;display:flex;gap:6px;flex-wrap:wrap">
            <span class="badge" style="background:rgba(255,255,255,.95);color:#0f172a">${esc(km.lbl)}</span>
            <span class="badge" style="background:rgba(15,23,42,.72);color:#fff">${esc(o.format)}</span>
            ${offerStatusBadge(o.status)}
          </div>
          ${o.deadline ? `<span class="badge" style="position:absolute;right:16px;bottom:16px;background:rgba(15,23,42,.82);color:#fff">${esc(fmtRuDateDetail(o.deadline))}</span>` : ""}
        </div>

        <section class="card stack-sm">
          <h1 style="margin:0;font-size:23px;line-height:1.25">${esc(o.title)}</h1>
          <p style="margin:0;font-size:14.2px;color:#1e293b;line-height:1.6">${esc(o.desc)}</p>
          ${kpis.length ? `<div class="grid-3" style="margin-top:4px">${kpis.map(([v,l])=>`<div class="card-soft" style="text-align:center"><b class="num" style="font-size:19px;color:var(--navy)">${esc(v)}</b><div class="small">${esc(l)}</div></div>`).join("")}</div>` : ""}
        </section>

        <section class="card stack-sm">
          <h2>Классификация и аудитория</h2>
          <div class="fact-row"><span class="muted">Отрасли</span><div class="chips" style="justify-content:flex-end">${(o.segments||[]).map(x=>`<span class="badge b-info">${esc(x)}</span>`).join("")||"—"}</div></div>
          <div class="fact-row"><span class="muted">Специализации</span><div class="chips" style="justify-content:flex-end">${(o.specs||[]).map(x=>`<span class="badge">${esc(x)}</span>`).join("")||"—"}</div></div>
          <div class="fact-row"><span class="muted">Для кого</span><div class="chips" style="justify-content:flex-end">${(o.audience||[]).map(x=>`<span class="badge b-ok">${esc(x)}</span>`).join("")||"—"}</div></div>
          ${showRestr ? `<div class="fact-row"><span class="muted">Ограничения по брендам</span><div class="chips" style="justify-content:flex-end">${(o.restrictions||["Без ограничений"]).map(x=>`<span class="badge ${x==="Без ограничений"?"":"b-warn"}">${esc(x)}</span>`).join("")}</div></div>` : ""}
        </section>

        ${(m.videoUrl || m.docName) ? `<section class="card stack-sm">
          <h2>Медиа и документы</h2>
          ${m.docName ? `<div class="file-row"><div class="flex"><span class="badge b-info">PDF</span><b>${esc(m.docName)}</b><span class="small">${esc(m.docSize||"")}</span></div><button class="btn btn-sm" onclick="toast('Скачивание файла (демо)')">Скачать</button></div>` : ""}
          ${m.videoUrl ? `<div class="file-row"><div class="flex"><span class="badge b-err">Видео</span><a href="${esc(m.videoUrl)}" target="_blank" rel="noopener" style="text-decoration:underline">${esc(m.videoUrl)}</a></div><a class="btn btn-sm" href="${esc(m.videoUrl)}" target="_blank" rel="noopener">Открыть ↗</a></div>` : ""}
        </section>` : ""}

        ${related.length ? `<section class="card stack-sm">
          <div class="row"><h2>Похожие предложения</h2><a class="btn btn-sm" href="#/offers">Весь каталог →</a></div>
          <div class="case-grid">${related.map(r => `<a href="#/offers/${esc(r.id)}" class="case-card" style="color:var(--ink)"><div class="row"><span class="badge">${esc((CAT_OFFER_META[r.kind]||{}).lbl||r.kind)}</span><b class="offer-price num">${esc(r.price)}</b></div><b style="font-size:14px">${esc(r.title)}</b><span class="small">${esc(r.mode||r.format)}</span></a>`).join("")}</div>
        </section>` : ""}
      </div>

      <aside class="col-1 stack">
        <section class="card stack-sm" style="position:sticky;top:64px">
          <div class="det-price">${esc(o.price || "По договорённости")}</div>
          <div class="small">${o.deadline ? `${esc(fmtRuDateDetail(o.deadline))} · ${esc(daysLeftLabel(o.deadline))}` : "Актуально бессрочно"}</div>
          <button class="btn btn-red" style="width:100%;padding:11px;font-size:14px" onclick="openOfferInquiryModal('${esc(o.id)}')">${esc((OFFER_DICTS.offerKindMeta[o.kind]||{}).cta || "Запросить")}</button>
          <button class="btn" style="width:100%" onclick="toast('Добавлено в избранное')">☆ В избранное</button>
          <div style="border-top:1px solid var(--line);padding-top:10px">
            <div class="small" style="font-weight:700;margin-bottom:6px">${isOrg ? "Компания" : "Автор предложения"}</div>
            ${authorBlockHtml(o.ownerType, o.ownerOrgId, o.ownerOrgName)}
          </div>
          <div style="border-top:1px solid var(--line);padding-top:8px">
            <div class="fact-row"><span class="muted">Формат работы</span><b>${esc(o.workFormat || "Онлайн и офлайн")}</b></div>
            <div class="fact-row"><span class="muted">География</span><b>${esc(o.geo || o.mode || "Вся Россия")}</b></div>
            <div class="fact-row"><span class="muted">Тип</span><span>${esc(km.lbl)}</span></div>
            <div class="fact-row"><span class="muted">Формат</span><span>${esc(o.format)}</span></div>
            <div class="fact-row"><span class="muted">Опубликовано</span><span>${esc(o.createdAt || "—")}</span></div>
          </div>
        </section>
      </aside>
    </div>
  </div>`;
}

function renderRequestDetail(id) {
  const reqs = Array.isArray(S.user.requests) ? S.user.requests : [];
  const r = reqs.find(x => x.id === id) || reqs.find(x => x.status === "APPROVED") || reqs[0];
  if (!r) return `<div class="notice">Запрос не найден. <a href="#/requests">← К списку запросов</a></div>`;
  const rm = (typeof CAT_REQ_META !== "undefined" && CAT_REQ_META[r.reqType]) || { lbl: "Закупка", badge: "b-navy", color: "#12367c", grad: "linear-gradient(135deg,#12367c,#3b82f6)", svg: "" };
  const m = r.media || {}, files = Array.isArray(m.files) ? m.files : (m.docName ? [{ name: m.docName, size: m.docSize||"PDF" }] : []);
  const photos = Array.isArray(m.photos) ? m.photos : [];
  const isClosed = r.status === "COMPLETED";
  const hasResp = (r.responsesCnt || 0) > 0;

  return `<div class="stack">
    <div class="row">
      <div class="small"><a href="#/requests">← Тендеры и запросы</a> · <code>b2b.rusport.org/requests/${esc(r.id)}</code></div>
      <div class="flex">
        <button class="btn btn-sm" onclick="toast('Ссылка скопирована')">Поделиться</button>
        <button class="btn btn-sm" onclick="location.href='lk/index.html?tab=requests'">Править в ЛК</button>
      </div>
    </div>
    ${r.status !== "APPROVED" && r.status !== "COMPLETED" ? `<div class="notice"><b>Запрос не опубликован в общем каталоге</b> (статус: ${esc(r.status)}). Карточка видна только автору и администратору.</div>` : ""}

    <div class="grid-thirds">
      <div class="col-2 stack">
        <section class="card stack-sm" style="border-top:4px solid ${rm.color}">
          <div class="flex">
            <span class="badge ${rm.badge}">${esc(rm.lbl)}</span>
            ${reqStatusBadge(r.status)}
            ${r.deadline ? `<span class="badge ${isClosed?"":"b-warn"}">${esc(fmtRuDateDetail(r.deadline))}${!isClosed && daysLeftLabel(r.deadline) ? ` · ${esc(daysLeftLabel(r.deadline))}` : ""}</span>` : ""}
          </div>
          <h1 style="margin:0;font-size:23px;line-height:1.25">${esc(r.title)}</h1>
          <p style="margin:0;font-size:14.2px;color:#1e293b;line-height:1.6">${esc(r.desc || "")}</p>
        </section>

        <section class="card stack-sm">
          <h3>Этап сделки (воронка платформы)</h3>
          <div class="funnel-steps">
            <div class="f-step done">1. Опубликовано</div>
            <div class="f-step ${hasResp?"done":"cur"}">2. С ответом (${r.responsesCnt||0})</div>
            <div class="f-step ${isClosed?"done":""}">3. Выбран исполнитель</div>
            <div class="f-step ${isClosed?"done":""}">4. Итог подтверждён</div>
          </div>
        </section>

        <section class="card stack-sm">
          <h2>Параметры и требования</h2>
          <div class="fact-row"><span class="muted">Кто может откликаться</span><b>${esc(r.respondentType || "Любой пользователь")}</b></div>
          <div class="small" style="color:#64748b">Входит всегда пользователь — он откликается от себя либо от имени своей компании.</div>
          <div class="fact-row"><span class="muted">Отрасли</span><div class="chips" style="justify-content:flex-end">${(r.segments||[]).map(x=>`<span class="badge b-info">${esc(x)}</span>`).join("")||"—"}</div></div>
          <div class="fact-row"><span class="muted">Специализации</span><div class="chips" style="justify-content:flex-end">${(r.specs||[]).map(x=>`<span class="badge">${esc(x)}</span>`).join("")||"—"}</div></div>
          <div class="fact-row"><span class="muted">Для кого</span><div class="chips" style="justify-content:flex-end">${(r.audience||[]).map(x=>`<span class="badge b-ok">${esc(x)}</span>`).join("")||"—"}</div></div>
        </section>

        ${(files.length || photos.length || m.refUrl) ? `<section class="card stack-sm">
          <h2>Спецификации, ТЗ и материалы</h2>
          ${files.map(f=>`<div class="file-row"><div class="flex"><span class="badge b-info">ТЗ</span><b>${esc(f.name)}</b><span class="small">${esc(f.size||"")}</span></div><button class="btn btn-sm" onclick="toast('Скачивание файла (демо)')">Скачать</button></div>`).join("")}
          ${m.refUrl ? `<div class="file-row"><a href="${esc(m.refUrl)}" target="_blank" rel="noopener" style="text-decoration:underline">${esc(m.refUrl)}</a><span class="small">Внешние материалы</span></div>` : ""}
          ${photos.length ? `<div class="gallery-grid">${photos.map(p=>`<div class="gallery-tile"><img src="${esc(p.data)}" alt=""></div>`).join("")}</div>` : ""}
        </section>` : ""}
      </div>

      <aside class="col-1 stack">
        <section class="card stack-sm" style="position:sticky;top:64px">
          <div class="small" style="font-weight:700;text-transform:uppercase">Бюджет задачи</div>
          <div class="det-price">${esc(r.budget || "По договорённости")}</div>
          <div class="small">Откликов получено: <b class="num">${r.responsesCnt || 0}</b></div>
          ${isClosed
            ? `<div class="notice">Приём откликов по этому запросу завершён.</div>`
            : `<button class="btn btn-red" style="width:100%;padding:11px;font-size:14px" onclick="openReqRespondModal('${esc(r.id)}')">Откликнуться</button>`}
          <div style="border-top:1px solid var(--line);padding-top:10px">
            <div class="small" style="font-weight:700;margin-bottom:6px">Инициатор запроса</div>
            ${authorBlockHtml(r.ownerType, r.ownerOrgId, r.ownerOrgName)}
          </div>
          <div style="border-top:1px solid var(--line);padding-top:8px">
            <div class="fact-row"><span class="muted">Срок</span><b>${esc(fmtRuDateDetail(r.deadline))}</b></div>
            <div class="fact-row"><span class="muted">Формат</span><b>${esc(r.workFormat || "Онлайн и офлайн")}</b></div>
            <div class="fact-row"><span class="muted">География</span><b>${esc(r.geo || "Вся Россия")}</b></div>
            <div class="fact-row"><span class="muted">Создан</span><span>${esc(r.createdAt || "—")}</span></div>
          </div>
        </section>
      </aside>
    </div>
  </div>`;
}

function openReqRespondModal(id) {
  const r = (S.user.requests || []).find(x => x.id === id); if (!r) return;
  openM(`<h3>Откликнуться на запрос</h3>
    <div class="card-soft"><b>${esc(r.title)}</b><div class="small">${esc(r.budget)} · ${esc(fmtRuDateDetail(r.deadline))}</div></div>
    <div class="field"><label>От чьего имени откликаетесь</label>
      <select id="rr-as"><option value="USER">От себя (${esc(fullName(S.user))})</option>${S.user.companies.map(c=>`<option value="ORG:${c.id}">От компании: ${esc(c.name)}</option>`).join("")}</select>
      <div class="small">Фиксируются и ваш аккаунт, и выбранная компания.</div>
    </div>
    <div class="grid-2"><div class="field"><label>Предложенная цена</label><input type="text" id="rr-price" placeholder="Например: 5 900 000 ₽"></div><div class="field"><label>Срок выполнения</label><input type="text" id="rr-days" placeholder="Например: 30 дней"></div></div>
    <div class="field"><label>Комментарий / КП *</label><textarea id="rr-msg" placeholder="Коротко опишите опыт и подход…"></textarea></div>
    <div class="flex"><button class="btn btn-primary" onclick="if(!$('rr-msg').value.trim())return toast('Напишите комментарий');const x=S.user.requests.find(q=>q.id==='${esc(id)}');if(x){x.responsesCnt=(x.responsesCnt||0)+1;}saveState();closeM();render();toast('Отклик отправлен (+1 к счётчику)')">Отправить отклик</button><button class="btn" onclick="closeM()">Отмена</button></div>`);
}
