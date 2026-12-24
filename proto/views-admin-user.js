// Admin card (/admin/users/:id) synced live with LK and /people/:handle
function renderAdminUserPage() {
  const u = S.user;
  const { pct } = calcUserProfile(u);
  const tabs = [
    ["offers", `Предложения Offer (${u.offers.length})`],
    ["profile", "Основное и справочники"],
    ["privacy", "Контакты и видимость"],
    ["companies", `Компании (${u.companies.length})`],
    ["preview", "Предпросмотр /people"],
    ["security", "История, флаги и заметки"]
  ];
  let body = "";
  if (S.adminUserTab === "offers") body = adminTabOffers(u);
  else if (S.adminUserTab === "privacy") body = adminTabPrivacy(u);
  else if (S.adminUserTab === "companies") body = adminTabCompanies(u);
  else if (S.adminUserTab === "preview") body = renderPersonPage(true);
  else if (S.adminUserTab === "security") body = adminTabSecurity(u);
  else body = adminTabProfile(u);

  return `
  <div class="stack">
    <div class="card stack-sm">
      <div class="row">
        <div class="flex" style="gap:14px">
          ${avatarHtml(u, "avatar-sm")}
          <div>
            <div class="flex"><h2 style="font-size:20px">${esc(fullName(u))}</h2><span class="badge">ID #${u.id}</span>${u.isMember ? `<span class="badge b-warn">Член РСО</span>` : ""}${u.blocked ? `<span class="badge b-err">Заблокирован</span>` : ""}</div>
            <div class="small">${esc(u.occupation)} · ${geoInlineHtml(u.country, u.city, u.region, {sm:true})} · Заполнение ${pct}%</div>
          </div>
        </div>
        <div class="flex">
          <button class="btn btn-sm" onclick="go('#/admin/directory')">← База данных</button>
          <button class="btn btn-sm btn-primary" onclick="go('#/people/${esc(u.handle)}')">Публичный профиль ↗</button>
          <button class="btn btn-sm" onclick="location.href='lk/index.html'">Открыть ЛК</button>
          <button class="btn btn-sm" onclick="toast('Сформирован Excel профиля #${u.id} (демо)')">Выгрузить Excel</button>
        </div>
      </div>
      <div class="flex">
        <span class="badge ${u.emailVerified?"b-ok":"b-warn"}">${u.emailVerified?"Email подтв.":"Email не подтв."}</span>
        <span class="badge ${u.channels.telegramBot?"b-ok":""}">${u.channels.telegramBot?"Telegram-бот привязан":"Telegram не привязан"}</span>
        <label class="chip chip-btn"><input type="checkbox" ${u.inCatalog?"checked":""} onchange="S.user.inCatalog=this.checked;logAudit('CATALOG',String(this.checked));render()"> В каталоге «Люди»</label>
        <label class="chip chip-btn"><input type="checkbox" ${u.isMember?"checked":""} onchange="S.user.isMember=this.checked;logAudit('MEMBER',String(this.checked));render()"> Член РСО</label>
        <label class="chip chip-btn"><input type="checkbox" ${u.isTest?"checked":""} onchange="S.user.isTest=this.checked;logAudit('TEST_FLAG',String(this.checked));render()"> Тестовый пользователь</label>
        <button class="btn btn-sm btn-outline-danger" onclick="S.user.blocked=!S.user.blocked;logAudit('BLOCK',String(S.user.blocked));render()">${u.blocked?"Разблокировать":"Заблокировать"}</button>
      </div>
    </div>
    <div class="tabs">${tabs.map(([k,l]) => `<button type="button" class="tab ${S.adminUserTab===k?"active":""}" onclick="S.adminUserTab='${k}';saveState();render()">${l}</button>`).join("")}</div>
    ${body}
  </div>`;
}

function adminTabOffers(u) {
  const f = S.adminOfferFilter || "ACTIVE";
  const list = f === "ACTIVE" ? u.offers.filter(o => o.status !== "DELETED")
    : f === "USER" ? u.offers.filter(o => (o.ownerType || "USER") === "USER" && o.status !== "DELETED")
    : f === "ORG" ? u.offers.filter(o => o.ownerType === "ORG" && o.status !== "DELETED")
    : u.offers.filter(o => o.status === "DELETED");
  return `
  <div class="card stack">
    <div class="row">
      <div><h2>Предложения (<code>Offer</code>)</h2><div class="small">Единый список предложений от человека и от его компаний, включая удалённые пользователем.</div></div>
      <button class="btn btn-primary btn-sm" onclick="openOfferModal(null, true)">+ Добавить от админа</button>
    </div>
    <div class="chips">
      ${[["ACTIVE", `Активные (${u.offers.filter(o=>o.status!=="DELETED").length})`],["USER", "От человека"],["ORG", "От компаний"],["DELETED", `Удалённые (${u.offers.filter(o=>o.status==="DELETED").length})`]].map(([k,l]) =>
        `<button type="button" class="chip chip-btn ${f===k?"active":""}" onclick="S.adminOfferFilter='${k}';render()">${l}</button>`).join("")}
    </div>
    ${list.length ? list.map(o => {
      const km = OFFER_DICTS.offerKindMeta[o.kind] || OFFER_DICTS.offerKindMeta.expert_offer;
      const isOrg = o.ownerType === "ORG";
      const isDel = o.status === "DELETED";
      return `<div class="offer-card ${km.cls} ${o.status==="PENDING_REVIEW"?"is-pending":o.status==="REJECTED"?"is-rejected":""}" style="${isDel?"opacity:.78;border-left-color:#94a3b8;background:#f8fafc":""}">
        <div class="row">
          <div class="flex"><span class="badge ${isOrg?"b-navy":""}">${isOrg?`Компания: ${esc(o.ownerOrgName)}`:"От человека"}</span><span class="badge ${km.badge}">${esc(km.lbl)}</span><span class="badge">${esc(o.format)}</span>${offerStatusBadge(o.status)}<span class="small">${esc(o.createdAt || "")}</span></div>
          <div class="flex">
            <b class="offer-price num">${esc(o.price)}</b>
            ${isDel ? `<button class="btn btn-sm btn-primary" onclick="setOfferStatus('${esc(o.id)}','DRAFT')">Восстановить</button>` : `
              ${o.status !== "APPROVED" ? `<button class="btn btn-sm btn-ok" onclick="setOfferStatus('${esc(o.id)}','APPROVED')">Одобрить</button>` : `<button class="btn btn-sm" onclick="setOfferStatus('${esc(o.id)}','DRAFT')">Снять</button>`}
              ${o.status !== "REJECTED" ? `<button class="btn btn-sm btn-outline-danger" onclick="openRejectOfferModal('${esc(o.id)}')">Отклонить</button>` : ""}
              <button class="btn btn-sm" onclick="openOfferModal('${esc(o.id)}', true)">Править</button>
              <button class="btn btn-sm btn-outline-danger" onclick="deleteOffer('${esc(o.id)}','Админ')">В удалённые</button>`}
          </div>
        </div>
        <div><b>${esc(o.title)}</b><div class="small">${esc(o.desc)}</div></div>
        ${o.rejectReason ? `<div class="notice notice-err">Причина отклонения: ${esc(o.rejectReason)}</div>` : ""}
        ${isDel && o.deletedAt ? `<div class="small">Удалено пользователем: ${esc(o.deletedAt)}</div>` : ""}
      </div>`;
    }).join("") : `<div class="notice">В этом фильтре предложений нет.</div>`}
  </div>`;
}

function adminTabProfile(u) {
  return `
  <div class="grid-person">
    <div class="card stack-sm">
      <div class="grid-2">
        <div class="field"><label>Имя*</label><input value="${esc(u.firstName)}" onchange="S.user.firstName=this.value.trim()||S.user.firstName;logAudit('PROFILE','Имя');saveState()"></div>
        <div class="field"><label>Фамилия*</label><input value="${esc(u.lastName)}" onchange="S.user.lastName=this.value.trim()||S.user.lastName;logAudit('PROFILE','Фамилия');saveState()"></div>
      </div>
      <div class="field"><label>Публичная ссылка (handle)</label>${renderHandleLockedField(u.handle, u.handleChangedAt, "admin")}</div>
      <div class="field"><label>Чем занимается</label><input value="${esc(u.occupation)}" onchange="S.user.occupation=this.value;logAudit('PROFILE','Должность');saveState()"></div>
      <div class="field"><label>О себе</label><textarea onchange="S.user.about=this.value;logAudit('PROFILE','О себе');saveState()">${esc(u.about)}</textarea></div>
      <div class="row"><div class="small">Локация: ${geoInlineHtml(u.country, u.city, u.region, {sm:true})}</div><button class="btn btn-sm" onclick="openCityPicker()">Изменить город</button></div>
      <div class="row"><div class="small">Отрасли (${u.niches.length}) · Спец. (${u.specs.length}) · Спорт (${u.sports.length})</div><button class="btn btn-sm" onclick="location.href='lk/index.html'">Правка справочников</button></div>
    </div>
    <div class="stack">
      <div class="card stack-sm">
        <h3>Внутренние теги USER <span class="badge b-warn">Только админ</span></h3>
        <div class="chips">${OFFER_DICTS.userTags.map(t => {
          const on = u.tags.includes(t);
          return `<button type="button" class="tag-btn ${on?"on":""}" onclick="toggleUserTag('${esc(t)}')">${on?"✓ ":""}${esc(t)}</button>`;
        }).join("")}</div>
      </div>
      <div class="card stack-sm">
        <h3>Заметки команды (из живой админки)</h3>
        <textarea style="width:100%;min-height:80px;padding:8px;border:1px solid #cbd5e1;border-radius:9px" onchange="S.user.teamNotes=this.value;logAudit('TEAM_NOTE','Обновлена заметка');toast('Заметка сохранена')">${esc(u.teamNotes)}</textarea>
      </div>
      <div class="card stack-sm">
        <h3>Сводка активности (живая платформа)</h3>
        <div class="small">Источник: <b>${esc(u.source)}</b></div>
        <div class="small">Регистрация: ${esc(u.joinedAt)} · Последний вход: ${esc(u.lastLogin)}</div>
        <div class="small">Отзывы (написал): <b>${u.activityCounts.reviewsWritten}</b> · Ставки: <b>${u.activityCounts.auctionBids}</b> · Анкета таланта: <b>${esc(u.activityCounts.talentLegacy)}</b></div>
      </div>
    </div>
  </div>`;
}
function toggleUserTag(t) {
  const i = S.user.tags.indexOf(t);
  if (i >= 0) S.user.tags.splice(i, 1); else S.user.tags.push(t);
  logAudit("USER_TAG", t); render();
}

function adminTabPrivacy(u) {
  const cMeta = [["phone","Публичный телефон"],["email","Публичная почта"],["telegram","Telegram"],["whatsapp","WhatsApp"],["vk","ВКонтакте"],["max","MAX"],["site","Сайт"]];
  return `
  <div class="grid-2">
    <div class="card stack-sm">
      <h3>Закрытые данные входа</h3>
      <div class="handle-locked"><span>🔒 Email: <code>${esc(u.loginEmail)}</code></span><button class="btn btn-sm" onclick="openSupportModal('email')">Заявка</button></div>
      <div class="handle-locked"><span>🔒 Телефон: <code>${esc(u.regPhone)}</code></span><button class="btn btn-sm" onclick="openSupportModal('phone')">Заявка</button></div>
      <div class="notice">OAuth VK ID / Яндекс ID / MAX — в плане интеграций. Код 2FA из почты всегда включён.</div>
    </div>
    <div class="card stack-sm">
      <h3>Видимость контактов и общения</h3>
      ${cMeta.map(([k,l]) => `<div class="switch-row"><span>${l}: <b>${esc(u.contacts[k]||"—")}</b></span><span class="badge">${esc(OFFER_DICTS.visContact[u.visContacts[k]||"NONE"])}</span></div>`).join("")}
      <div class="small">Сообщения / приглашения / отзывы: <b>${esc(OFFER_DICTS.visComm[u.privacy.messages])}</b></div>
    </div>
  </div>`;
}

function adminTabCompanies(u) {
  return `<div class="card stack-sm"><h3>Привязанные компании (${u.companies.length})</h3>${u.companies.map(c => `<div class="comp-mini"><div><b>${esc(c.name)}</b><div class="small">${esc(c.orgType)} · ${esc(c.role)} · ${esc(c.city)}</div></div><button class="btn btn-sm" onclick="go('#/company/next')">План карточки →</button></div>`).join("")}</div>`;
}

function adminTabSecurity(u) {
  return `
  <div class="card stack-sm">
    <div class="row"><h3>История действий (AuditLog)</h3><button class="btn btn-sm" onclick="go('#/admin/moderation')">К очереди модерации →</button></div>
    <table class="tbl"><thead><tr><th>Время</th><th>Кто</th><th>Событие</th><th>Детали</th></tr></thead>
      <tbody>${u.audit.slice(0, 20).map(a => `<tr><td class="num small">${esc(a.ts)}</td><td>${esc(a.actor)}</td><td><code>${esc(a.action)}</code></td><td>${esc(a.detail)}</td></tr>`).join("")}</tbody>
    </table>
  </div>`;
}
