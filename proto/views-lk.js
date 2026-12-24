// User LK (id.rusport.org/profile): approved profile/contacts/security + new Offer tab (pending moderation)
function renderLkPage(sub) {
  const u = S.user;
  const active = ["profile", "offers", "contacts", "security"].includes(sub) ? sub : "profile";
  const { pct, missing } = calcUserProfile(u);
  const tabs = [
    ["profile", "Мои данные ✓"],
    ["offers", `Мои предложения · Offer (${u.offers.length})`],
    ["contacts", "Контакты и видимость ✓"],
    ["security", "Безопасность ✓"]
  ];
  let body = "";
  if (active === "offers") body = renderLkOffers(u);
  else if (active === "contacts") body = renderLkContacts(u);
  else if (active === "security") body = renderLkSecurity(u);
  else body = renderLkProfile(u, pct, missing);

  return `
  <div class="stack">
    <div class="row">
      <div>
        <h2 style="margin:0;font-size:21px">Личный кабинет · ${esc(fullName(u))}</h2>
        <div class="small"><code>id.rusport.org/profile</code> · изменения сразу отражаются на <code>/people/${esc(u.handle)}</code> и в админке</div>
      </div>
      <div class="flex">
        <button class="btn btn-sm btn-primary" onclick="go('#/people/${esc(u.handle)}')">Смотреть на платформе ↗</button>
        <button class="btn btn-sm" onclick="go('#/admin/users/4082')">Карточка в админке</button>
      </div>
    </div>
    <div class="tabs">${tabs.map(([k,l]) => `<button type="button" class="tab ${active===k?"active":""}" onclick="go('#/lk/${k}')">${l}</button>`).join("")}</div>
    ${body}
  </div>`;
}

function renderLkProfile(u, pct, missing) {
  return `
  <div class="grid-lk">
    <div class="card stack-sm">
      <div class="row">
        <div class="flex" style="gap:12px">
          ${avatarHtml(u, "avatar-sm")}
          <div>
            <b>${esc(fullName(u))}</b>
            <div class="small">${geoInlineHtml(u.country, u.city, u.region, {sm:true})}</div>
            <div class="chips" style="margin-top:4px">${u.companies.map(c => `<span class="badge">${esc(c.name)}</span>`).join("")}</div>
          </div>
        </div>
        <button class="btn btn-sm" onclick="openAvatarModal()">Изменить фото</button>
      </div>
      <div class="grid-2">
        <div class="field"><label>Имя*</label><input value="${esc(u.firstName)}" onchange="S.user.firstName=this.value.trim()||S.user.firstName;logAudit('PROFILE','Имя',fullName(S.user));saveState()"></div>
        <div class="field"><label>Фамилия*</label><input value="${esc(u.lastName)}" onchange="S.user.lastName=this.value.trim()||S.user.lastName;logAudit('PROFILE','Фамилия',fullName(S.user));saveState()"></div>
      </div>
      <div class="grid-2">
        <div class="field"><label>Чем занимаетесь*</label><input value="${esc(u.occupation)}" onchange="S.user.occupation=this.value;saveState()"></div>
        <div class="field"><label>Публичная ссылка (1 раз / 3 дня)</label>${renderHandleLockedField(u.handle, u.handleChangedAt, "lk")}</div>
      </div>
      <div class="field"><label>О себе*</label><textarea onchange="S.user.about=this.value;saveState()">${esc(u.about)}</textarea></div>
      <div class="grid-2">
        <div class="field"><label>Город (регион подставится сам)</label><button type="button" class="btn" style="justify-content:space-between" onclick="openCityPicker()"><span>${geoInlineHtml(u.country, u.city, u.region, {sm:true})}</span><span class="small">Изменить</span></button></div>
        <div class="field"><label>Дата рождения (приватно)</label><input type="date" value="${esc(u.birthDate)}" onchange="S.user.birthDate=this.value;saveState()"></div>
      </div>
      <div class="card-soft stack-sm">
        <div class="row"><b>Отрасли (Category 26 / до 5)</b><button class="btn btn-sm" onclick="openMultiPicker('niches','Отрасли (26 в 5 блоках)',DICTS.categoryGroups,5)">Выбрать</button></div>
        <div class="chips">${u.niches.map(x => `<span class="badge">${esc(x)}</span>`).join("") || `<span class="small">Не выбрано</span>`}</div>
        <div class="row"><b>Специализации (36 / до 5)</b><button class="btn btn-sm" onclick="openMultiPicker('specs','Специализации (36 в 6 блоках)',DICTS.specGroups,5)">Выбрать</button></div>
        <div class="chips">${u.specs.map(x => `<span class="badge b-info">${esc(x)}</span>`).join("") || `<span class="small">Не выбрано</span>`}</div>
        <div class="row"><b>Виды спорта (72 + Все / до 10)</b><button class="btn btn-sm" onclick="openMultiPicker('sports','Виды спорта (72 + Все)',DICTS.sportGroups,10)">Выбрать</button></div>
        <div class="chips">${u.sports.map(x => `<span class="badge b-ok">${esc(x)}</span>`).join("") || `<span class="small">Не выбрано</span>`}</div>
      </div>
    </div>
    <aside class="stack">
      <div class="card stack-sm">
        <div class="row"><h3>Заполнение профиля</h3><span class="badge b-navy num">${pct}%</span></div>
        <div class="bar"><i style="width:${pct}%"></i></div>
        ${missing.length ? `<div class="chips">${missing.map(m => `<button type="button" class="miss-btn" onclick="${m.act}">→ ${esc(m.lbl)} +${m.pts}%</button>`).join("")}</div>` : `<div class="notice notice-ok">Профиль полностью заполнен!</div>`}
      </div>
      <div class="card stack-sm">
        <h3>Мой статус</h3>
        <div class="switch-row"><span>Каталог /people</span><span class="badge ${u.inCatalog?"b-ok":"b-warn"}">${u.inCatalog?"В каталоге":"Скрыт"}</span></div>
        <div class="switch-row"><span>Членство РСО</span><span class="badge ${u.isMember?"b-warn":""}">${u.isMember?"Член РСО":"Участник"}</span></div>
        <div class="switch-row"><span>Email логина</span><span class="badge b-ok">Подтверждён</span></div>
        <div class="switch-row"><span>Открыт к предложениям</span><input type="checkbox" ${u.openToOffers?"checked":""} onchange="S.user.openToOffers=this.checked;saveState();render()"></div>
      </div>
    </aside>
  </div>`;
}

function renderLkOffers(u) {
  const f = S.lkOfferFilter;
  const list = f === "ALL" ? u.offers : u.offers.filter(o => o.status === f);
  return `
  <div class="card stack">
    <div class="row">
      <div><h2>Мои предложения (<code>Offer</code>)</h2>
      <div class="small">Создавать может любой зарегистрированный пользователь. После отправки Offer уходит <b>на модерацию</b> и появляется на <code>/people/${esc(u.handle)}</code> после одобрения.</div></div>
      <button class="btn btn-primary" onclick="openOfferModal(null, false)">+ Создать предложение</button>
    </div>
    <div class="chips">
      ${[["ALL",`Все (${u.offers.length})`],["APPROVED","Опубликовано"],["PENDING_REVIEW","На модерации"],["REJECTED","Отклонено"],["DRAFT","Черновики"]].map(([k,l]) =>
        `<button type="button" class="chip chip-btn ${f===k?"active":""}" onclick="S.lkOfferFilter='${k}';render()">${l}</button>`).join("")}
    </div>
    ${list.length ? list.map(o => {
      const km = OFFER_DICTS.offerKindMeta[o.kind];
      return `<article class="offer-card ${km.cls} ${o.status==="PENDING_REVIEW"?"is-pending":o.status==="REJECTED"?"is-rejected":""}">
        <div class="row">
          <div class="flex"><span class="badge ${km.badge}">${esc(km.lbl)}</span><span class="badge">${esc(o.format)}</span>${offerStatusBadge(o.status)}</div>
          <div class="flex">
            <b class="offer-price num">${esc(o.price)}</b>
            <button class="btn btn-sm" onclick="openOfferModal('${esc(o.id)}', false)">Править</button>
            ${o.status === "DRAFT" || o.status === "REJECTED" ? `<button class="btn btn-sm btn-primary" onclick="setOfferStatus('${esc(o.id)}','PENDING_REVIEW')">На модерацию</button>` : ""}
            <button class="btn btn-sm btn-outline-danger" onclick="deleteOffer('${esc(o.id)}', fullName(S.user))">Удалить</button>
          </div>
        </div>
        <div><b>${esc(o.title)}</b><div class="small">${esc(o.desc)}</div></div>
        ${o.rejectReason ? `<div class="notice notice-err"><b>Причина отклонения от модератора:</b> ${esc(o.rejectReason)} — исправьте и отправьте снова.</div>` : ""}
      </article>`;
    }).join("") : `<div class="notice">В этом статусе предложений нет.</div>`}
  </div>`;
}

function renderLkContacts(u) {
  const cMeta = [["telegram","Telegram"],["whatsapp","WhatsApp"],["email","Публичный Email"],["phone","Публичный телефон"],["vk","ВКонтакте"],["max","MAX"],["site","Сайт / портфолио"]];
  return `
  <div class="grid-2">
    <div class="card stack-sm">
      <h3>Закрытые данные входа (смена через поддержку)</h3>
      <div class="handle-locked"><span>🔒 Email: <code>${esc(u.loginEmail)}</code></span><button class="btn btn-sm" onclick="openSupportModal('email')">Изменить</button></div>
      <div class="handle-locked"><span>🔒 Телефон: <code>${esc(u.regPhone)}</code></span><button class="btn btn-sm" onclick="openSupportModal('phone')">Изменить</button></div>
      <h3>Права общения</h3>
      ${[["messages","Личные сообщения"],["invites","Приглашения в команду"],["reviews","Отзывы"]].map(([k,l]) =>
        `<div class="switch-row"><span>${l}</span><select style="padding:5px 8px;border:1px solid #cbd5e1;border-radius:8px" onchange="S.user.privacy.${k}=this.value;saveState()">${Object.entries(OFFER_DICTS.visComm).map(([vk,vl]) => `<option value="${vk}" ${u.privacy[k]===vk?"selected":""}>${vl}</option>`).join("")}</select></div>`).join("")}
    </div>
    <div class="card stack-sm">
      <h3>Публичные контакты и видимость</h3>
      ${cMeta.map(([k,l]) => `<div class="switch-row"><span>${l}</span><div class="flex"><input style="width:170px;padding:5px 8px;border:1px solid #cbd5e1;border-radius:8px" value="${esc(u.contacts[k]||"")}" onchange="S.user.contacts.${k}=this.value;saveState()"><select style="padding:5px;border:1px solid #cbd5e1;border-radius:8px" onchange="S.user.visContacts.${k}=this.value;saveState()"><option value="PUBLIC" ${u.visContacts[k]==="PUBLIC"?"selected":""}>Всем</option><option value="NONE" ${u.visContacts[k]!=="PUBLIC"?"selected":""}>Никому</option></select></div></div>`).join("")}
    </div>
  </div>`;
}

function renderLkSecurity(u) {
  return `
  <div class="card stack-sm" style="max-width:680px">
    <h3>Безопасность и уведомления (только работающие пункты)</h3>
    <div class="switch-row"><span><b>Код из почты при входе (2FA)</b></span><span class="badge b-ok">Всегда включён</span></div>
    <div class="switch-row"><span>Уведомления в Telegram-боте</span><input type="checkbox" ${u.channels.tgNotify?"checked":""} onchange="S.user.channels.tgNotify=this.checked;saveState()"></div>
    <div class="switch-row"><span>Дайджест платформы на Email</span><input type="checkbox" ${u.channels.emailDigest?"checked":""} onchange="S.user.channels.emailDigest=this.checked;saveState()"></div>
    <div class="switch-row"><span>ВКонтакте ID / Яндекс ID / MAX</span><span class="badge b-info">Этап интеграций</span></div>
    <div class="switch-row"><span>Смена пароля</span><button class="btn btn-sm" onclick="toast('Ссылка для смены пароля отправлена на email (демо)')">Сбросить пароль</button></div>
  </div>`;
}
