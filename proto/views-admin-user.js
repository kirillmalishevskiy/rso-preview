// Admin User Card (/admin/users/:id) aligned with live b2b.rusport.org/admin & LK structure (2/3 + 1/3)
function renderAdminUserPage(idRaw) {
  const found = idRaw ? getPersonById(idRaw) : { data: S.user, isMainDemo: true };
  if (!found) return `<div class="card stack-sm"><h2>Пользователь не найден</h2><div class="small">Запись с указанным идентификатором отсутствует.</div><div><a class="btn btn-primary btn-sm" href="#/admin/directory">← Вернуться в базу данных</a></div></div>`;
  const u = found.data;
  if (!found.isMainDemo) {
    document.title = `${fullName(u)} — админка · РСО`;
    return `<div class="stack">
      <div class="card stack-sm">
        <div class="row">
          <div class="flex" style="gap:14px">${avatarHtml(u, "avatar-sm")}<div><div class="flex"><h2>${esc(fullName(u))}</h2><span class="badge">ID #${u.id}</span>${u.isMember?`<span class="badge b-warn">Член РСО</span>`:""}</div><div class="small">${esc(u.occupation||"")} · ${esc(u.city||"")}</div></div></div>
          <div class="flex"><a class="btn btn-sm" href="#/admin/directory">← База данных</a><a class="btn btn-sm btn-primary" href="#/people/${esc(u.handle)}">Публичная страница ↗</a></div>
        </div>
        <div class="fact-row"><span class="muted">О себе</span><span>${esc(u.about||"—")}</span></div>

        <div class="fact-row"><span class="muted">Специализации</span><span>${(u.specs||[]).join(", ")||"—"}</span></div>
        <div class="fact-row"><span class="muted">Дата регистрации</span><span>${esc(u.joinedAt||"—")}</span></div>
      </div>
    </div>`;
  }
  const { pct } = calcUserProfile(u);
  const reqs = Array.isArray(u.requests) ? u.requests : [];
  const tabs = [
    ["profile", "Основное"],
    ["privacy", "Контакты и видимость"],
    ["companies", `Компании (${(S.companies||[]).filter(c=>!c.deleted && !(S.deletedOrgIds||[]).includes(c.id)).length})`],
    ["offers", `Предложения (${u.offers.filter(o=>o.status!=="DELETED").length})`],
    ["requests", `Запросы (${reqs.filter(r=>r.status!=="DELETED").length})`],
    ["inbox", `Обращения (${(S.inquiries||[]).length})`],
    ["security", "История и безопасность"]
  ];
  const valid = tabs.map(t => t[0]);
  if (!valid.includes(S.adminUserTab)) S.adminUserTab = "profile";
  document.title = `${fullName(u)} — карточка в админке · РСО`;

  let main = "";
  if (S.adminUserTab === "privacy") main = adminTabPrivacy(u);
  else if (S.adminUserTab === "companies") main = adminTabCompanies(u);
  else if (S.adminUserTab === "offers") main = adminTabOffers(u);
  else if (S.adminUserTab === "requests") main = adminTabRequests(reqs);
  else if (S.adminUserTab === "inbox") main = adminTabInbox();
  else if (S.adminUserTab === "security") main = adminTabSecurity(u);
  else main = adminTabProfile(u);

  return `
  <div class="stack">
    <div class="card stack-sm">
      <div class="row">
        <div class="flex" style="gap:14px">
          ${avatarHtml(u, "avatar-sm")}
          <div>
            <div class="flex"><h2 style="font-size:20px">${esc(fullName(u))}</h2><span class="badge">ID #${u.id}</span>${u.isMember?`<span class="badge b-warn">Член РСО</span>`:""}${u.blocked?`<span class="badge b-err">Заблокирован</span>`:""}</div>
            <div class="small">${esc(u.occupation)} · ${geoInlineHtml(u.country, u.city, u.region, {sm:true})} · Заполнение ${pct}%</div>
          </div>
        </div>
        <div class="flex">
          <button class="btn btn-sm" onclick="location.href='admin/index.html'">← Единая админка</button>
          <button class="btn btn-sm" onclick="location.href='lk/index.html'">Открыть ЛК</button>
          <button class="btn btn-sm btn-primary" onclick="go('#/people/${esc(u.handle)}')">Публичная страница ↗</button>
        </div>
      </div>
      <div class="flex">
        <span class="badge ${u.emailVerified?"b-ok":"b-warn"}">${u.emailVerified?"Email подтв.":"Email не подтв."}</span>
        <span class="badge ${u.channels.telegramBot?"b-ok":""}">${u.channels.telegramBot?"Telegram-бот привязан":"Telegram не привязан"}</span>
        <label class="chip chip-btn"><input type="checkbox" ${u.inCatalog?"checked":""} onchange="S.user.inCatalog=this.checked;logAudit('CATALOG',String(this.checked));render()"> В каталоге «Люди»</label>
        <label class="chip chip-btn"><input type="checkbox" ${u.isMember?"checked":""} onchange="S.user.isMember=this.checked;logAudit('MEMBER',String(this.checked));render()"> Член РСО</label>
        <label class="chip chip-btn"><input type="checkbox" ${u.isTest?"checked":""} onchange="S.user.isTest=this.checked;logAudit('TEST_FLAG',String(this.checked));render()"> Тестовый</label>
        <button class="btn btn-sm" onclick="toast('Выгрузка Excel сформирована (демо)')">Excel</button>
        <button class="btn btn-sm btn-outline-danger" onclick="S.user.blocked=!S.user.blocked;logAudit('BLOCK',String(S.user.blocked));render()">${u.blocked?"Разблокировать":"Заблокировать"}</button>
      </div>
    </div>

    <div class="tabs">${tabs.map(([k,l]) => `<button type="button" class="tab ${S.adminUserTab===k?"active":""}" onclick="S.adminUserTab='${k}';saveState();render()">${l}</button>`).join("")}</div>

    <div class="grid-thirds">
      <div class="col-2 stack">${main}</div>
      <aside class="col-1 stack">
        <div class="card stack-sm">
          <h3>Внутренние теги <span class="badge b-warn">Админ</span></h3>
          <div class="chips">${OFFER_DICTS.userTags.map(t => {
            const on = u.tags.includes(t);
            return `<button type="button" class="tag-btn ${on?"on":""}" onclick="toggleUserTag('${esc(t)}')">${on?"✓ ":""}${esc(t)}</button>`;
          }).join("")}</div>
        </div>
        <div class="card stack-sm">
          <h3>Заметки команды</h3>
          <textarea style="width:100%;min-height:84px;padding:8px;border:1px solid #cbd5e1;border-radius:9px" onchange="S.user.teamNotes=this.value;logAudit('TEAM_NOTE','Обновлена заметка');toast('Заметка сохранена')">${esc(u.teamNotes)}</textarea>
        </div>
        <div class="card stack-sm">
          <h3>Сводка</h3>
          <div class="fact-row"><span class="muted">Источник</span><b>Форум РСО 2026</b></div>
          <div class="fact-row"><span class="muted">Регистрация</span><span>${esc(u.joinedAt)}</span></div>
          <div class="fact-row"><span class="muted">Последний вход</span><span>${esc(u.lastLogin)}</span></div>
          <div class="fact-row"><span class="muted">Отзывы / ставки</span><b>${u.activityCounts.reviewsWritten} / ${u.activityCounts.auctionBids}</b></div>
        </div>
      </aside>
    </div>
  </div>`;
}

function adminTabProfile(u) {
  return `<div class="card stack-sm">
    <h3>Основные данные</h3>
    <div class="grid-2">
      <div class="field"><label>Имя *</label><input type="text" value="${esc(u.firstName)}" onchange="S.user.firstName=this.value.trim()||S.user.firstName;logAudit('PROFILE','Имя');saveState()"></div>
      <div class="field"><label>Фамилия *</label><input type="text" value="${esc(u.lastName)}" onchange="S.user.lastName=this.value.trim()||S.user.lastName;logAudit('PROFILE','Фамилия');saveState()"></div>
    </div>
    <div class="field"><label>Публичная ссылка (handle)</label>${renderHandleLockedField(u.handle, u.handleChangedAt, "admin")}</div>
    <div class="field"><label>Чем занимается</label><input type="text" value="${esc(u.occupation)}" onchange="S.user.occupation=this.value;logAudit('PROFILE','Должность');saveState()"></div>
    <div class="field"><label>О себе</label><textarea rows="3" onchange="S.user.about=this.value;logAudit('PROFILE','О себе');saveState()">${esc(u.about)}</textarea></div>
    <div class="fact-row"><span class="muted">Город</span><span>${geoInlineHtml(u.country, u.city, u.region, {sm:true})} <button class="btn btn-sm" style="margin-left:8px" onclick="openCityPicker()">Изменить</button></span></div>
    <div class="fact-row"><span class="muted">Специализации (${u.specs.length})</span><span>${u.specs.map(x=>`<span class="badge b-info">${esc(x)}</span>`).join(" ")||"—"}</span></div>
    <div class="fact-row"><span class="muted">Виды спорта (${u.sports.length})</span><span>${u.sports.map(x=>`<span class="badge b-ok">${esc(x)}</span>`).join(" ")||"—"}</span></div>
    <div class="fact-row"><span class="muted">Направления спорта (${(u.directionCodes||[]).length})</span><span>${(u.directionCodes||[]).map(c=>`<span class="badge">${esc(window.RSO_D04?RSO_D04.nameOf("SportDirection",c):c)}</span>`).join(" ")||"—"}</span></div>
    <div class="fact-row"><span class="muted">Товары и услуги компаний (из связей)</span><span>${(()=>{const coInds=[...new Set((S.companies||[]).filter(c=>!c.deleted&&(c.team||[]).some(t=>Number(t.userId)===Number(u.id)&&t.active!==false&&t.showPublicly!==false)).flatMap(c=>c.niches||[]))];return coInds.map(x=>`<span class="badge">${esc(x)}</span>`).join(" ")||"—";})()}</span></div>
  </div>`;
}

function adminTabOffers(u) {
  const f = S.adminOfferFilter || "ACTIVE";
  const list = f === "ACTIVE" ? u.offers.filter(o => o.status !== "DELETED")
    : f === "PENDING_REVIEW" ? u.offers.filter(o => o.status === "PENDING_REVIEW")
    : u.offers.filter(o => o.status === "DELETED");
  return `<div class="card stack-sm">
    <div class="row"><h3>Предложения пользователя и его компаний</h3><button class="btn btn-primary btn-sm" onclick="openOfferModal(null, true)">+ Добавить</button></div>
    <div class="chips">${[["ACTIVE","Активные"],["PENDING_REVIEW","На проверке"],["DELETED","Удалённые"]].map(([k,l])=>`<button type="button" class="chip chip-btn ${f===k?"active":""}" onclick="S.adminOfferFilter='${k}';render()">${l}</button>`).join("")}</div>
    ${list.length ? list.map(o => {
      const km = OFFER_DICTS.offerKindMeta[o.kind] || OFFER_DICTS.offerKindMeta.expert_offer;
      const isOrg = o.ownerType === "ORG", isDel = o.status === "DELETED";
      return `<div class="offer-card ${km.cls}" style="${isDel?"opacity:.72;background:#f8fafc":""}">
        <div class="row">
          <div class="flex"><span class="badge ${isOrg?"b-navy":""}">${isOrg?esc(o.ownerOrgName):"Личное"}</span><span class="badge ${km.badge}">${esc(km.lbl)}</span>${offerStatusBadge(o.status)}</div>
          <b class="offer-price num">${esc((o.price&&String(o.price).trim())||"Без цены")}</b>
        </div>
        <div><b>${esc(o.title)}</b><div class="small">${esc(o.desc)}</div></div>
        <div class="flex">
          ${isDel ? `<button class="btn btn-sm btn-primary" onclick="setOfferStatus('${esc(o.id)}','DRAFT')">Восстановить</button>` : `
            ${o.status!=="APPROVED"?`<button class="btn btn-sm btn-ok" onclick="setOfferStatus('${esc(o.id)}','APPROVED')">Одобрить</button>`:`<button class="btn btn-sm" onclick="setOfferStatus('${esc(o.id)}','DRAFT')">Снять</button>`}
            ${o.status!=="REJECTED"?`<button class="btn btn-sm btn-outline-danger" onclick="openRejectOfferModal('${esc(o.id)}')">Отклонить</button>`:""}
            <button class="btn btn-sm" onclick="openOfferModal('${esc(o.id)}', true)">Править</button>`}
        </div>
      </div>`;
    }).join("") : `<div class="notice">Нет записей.</div>`}
  </div>`;
}

function setReqStatusAdmin(id, st) {
  const r = (S.user.requests || []).find(x => x.id === id); if (!r) return;
  r.status = st; if (st === "APPROVED") r.rejectReason = "";
  logAudit("REQ_STATUS", `${r.title} → ${st}`, "Админ");
  saveState(); render(); toast(st === "APPROVED" ? "Запрос опубликован" : st === "COMPLETED" ? "Запрос завершён" : "Статус обновлён");
}

function adminTabRequests(reqs) {
  const f = S.adminReqFilter || "ACTIVE";
  const list = f === "ACTIVE" ? reqs.filter(r => r.status !== "DELETED")
    : f === "PENDING_REVIEW" ? reqs.filter(r => r.status === "PENDING_REVIEW")
    : f === "COMPLETED" ? reqs.filter(r => r.status === "COMPLETED")
    : reqs.filter(r => r.status === "DELETED");
  return `<div class="card stack-sm">
    <div class="row"><h3>Запросы пользователя и его компаний (${reqs.filter(r=>r.status!=="DELETED").length})</h3><a class="btn btn-sm" href="#/requests">Открыть каталог запросов ↗</a></div>
    <div class="chips">${[["ACTIVE","Активные"],["PENDING_REVIEW","На проверке"],["COMPLETED","Завершённые"],["DELETED","Удалённые"]].map(([k,l])=>`<button type="button" class="chip chip-btn ${f===k?"active":""}" onclick="S.adminReqFilter='${k}';render()">${l}</button>`).join("")}</div>
    ${list.length ? list.map(r => {
      const rm = (typeof CAT_REQ_META !== "undefined" && CAT_REQ_META[r.reqType]) || { lbl: "Запрос", badge: "b-navy", color: "#16337f" };
      const isOrg = r.ownerType === "ORG", isDel = r.status === "DELETED";
      return `<div class="offer-card" style="border-left-color:${isDel?"#cbd5e1":rm.color};${isDel?"opacity:.72;background:#f8fafc":""}">
        <div class="row">
          <div class="flex"><span class="badge ${isOrg?"b-navy":""}">${isOrg?esc(r.ownerOrgName):"Личное"}</span><span class="badge ${rm.badge}">${esc(rm.lbl)}</span>${offerStatusBadge(r.status)}</div>
          <b class="offer-price num">${esc(r.budget||"по договорённости")}</b>
        </div>
        <div><b>${esc(r.title)}</b><div class="small">${esc(r.desc||"")}</div></div>
        <div class="row">
          <span class="small">Откликов: <b>${r.responsesCnt||0}</b>${r.deadline?` · до ${esc(r.deadline)}`:""}</span>
          <div class="flex">
            ${isDel ? `<button class="btn btn-sm btn-primary" onclick="setReqStatusAdmin('${esc(r.id)}','DRAFT')">Восстановить</button>` : `
              ${r.status!=="APPROVED"&&r.status!=="COMPLETED"?`<button class="btn btn-sm btn-ok" onclick="setReqStatusAdmin('${esc(r.id)}','APPROVED')">Одобрить</button>`:""}
              ${r.status==="APPROVED"?`<button class="btn btn-sm" onclick="setReqStatusAdmin('${esc(r.id)}','COMPLETED')">Завершить</button>`:""}
              <button class="btn btn-sm" onclick="openRequestAdminModal('${esc(r.id)}')">Править</button>
              <button class="btn btn-sm" onclick="go('#/requests/${esc(r.id)}')">Открыть →</button>`}
          </div>
        </div>
      </div>`;
    }).join("") : `<div class="notice">Нет записей.</div>`}
  </div>`;
}

function toggleUserTag(t) {
  const i = S.user.tags.indexOf(t);
  if (i >= 0) S.user.tags.splice(i, 1); else S.user.tags.push(t);
  logAudit("USER_TAG", t); render();
}

function adminTabPrivacy(u) {
  const cMeta = [["phone","Публичный телефон"],["email","Публичная почта"],["telegram","Telegram"],["whatsapp","WhatsApp"],["vk","ВКонтакте"],["max","MAX"],["site","Сайт"]];
  return `<div class="card stack-sm">
    <h3>Закрытые данные входа</h3>
    <div class="handle-locked"><span>🔒 Email: <code>${esc(u.loginEmail)}</code></span><button class="btn btn-sm" onclick="openSupportModal('email')">Заявка</button></div>
    <div class="handle-locked"><span>🔒 Телефон: <code>${esc(u.regPhone)}</code></span><button class="btn btn-sm" onclick="openSupportModal('phone')">Заявка</button></div>
    <h3 style="margin-top:8px">Публичные контакты и видимость</h3>
    ${cMeta.map(([k,l]) => `<div class="switch-row"><span>${l}: <b>${esc(u.contacts[k]||"—")}</b></span><span class="badge">${esc(OFFER_DICTS.visContact[u.visContacts[k]||"NONE"])}</span></div>`).join("")}
  </div>`;
}

function adminTabCompanies(u) {
  return `<div class="card stack-sm"><h3>Привязанные компании (${u.companies.length})</h3>${u.companies.map(c => `<div class="comp-mini"><div><b>${esc(c.name)}</b><div class="small">${esc(c.orgType)} · ${esc(c.role)} · ${esc(c.city)}</div></div><button class="btn btn-sm" onclick="go('#/companies/${c.id}')">Открыть страницу →</button></div>`).join("")}</div>`;
}

function adminTabInbox() {
  const inqs = Array.isArray(S.inquiries) ? S.inquiries : [];
  const notifs = Array.isArray(S.notifications) ? S.notifications : [];
  return `<div class="stack">
    <div class="card stack-sm">
      <h3>Обращения и сообщения (${inqs.length})</h3>
      ${inqs.length ? inqs.map(x => `<div class="card-soft stack-sm" style="gap:4px">
        <div class="row"><b>${esc(x.targetTitle)}</b><span class="small">${esc(x.createdAt)}</span></div>
        <div class="small">От: <b>${esc(x.fromName)}</b> → Кому: <b>${esc(x.toName)}</b></div>
        <div style="font-size:13.2px">${esc(x.message)}</div>
      </div>`).join("") : `<div class="notice">Обращений пока нет.</div>`}
    </div>
    <div class="card stack-sm">
      <h3>Системные уведомления (${notifs.length})</h3>
      ${notifs.length ? notifs.slice(0,10).map(n => `<div class="contact-row"><div><b>${esc(n.title)}</b><div class="small">${esc(n.body)}</div></div><span class="small">${esc(n.ts)}</span></div>`).join("") : `<div class="notice">Уведомлений пока нет.</div>`}
    </div>
  </div>`;
}

function adminTabSecurity(u) {
  return `<div class="card stack-sm">
    <h3>История действий</h3>
    <div class="table-wrap"><table class="tbl"><thead><tr><th>Время</th><th>Кто</th><th>Событие</th><th>Детали</th></tr></thead>
      <tbody>${u.audit.slice(0, 20).map(a => `<tr><td class="num small">${esc(a.ts)}</td><td>${esc(a.actor)}</td><td>${esc(a.action)}</td><td>${esc(a.detail)}</td></tr>`).join("")}</tbody>
    </table></div>
  </div>`;
}
