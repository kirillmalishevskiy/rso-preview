// Redesigned public Person page (/people/:handle) supporting all real demo users, privacy states, reviews & Inquiry
function allowComm(rule, role) {
  if (role === "OWNER") return true;
  if (rule === "NONE") return false;
  return role === "AUTH" || role === "OWNER";
}

function socBrandSvg(label) {
  const k = String(label || "").toLowerCase();
  if (k.includes("rutube")) return `<span class="soc-ico" aria-hidden="true" style="background:#00a8e8"><svg width="11" height="11" viewBox="0 0 24 24" fill="#fff"><path d="M5 4h9.5c3 0 5 1.8 5 4.7 0 2.1-1.1 3.7-3.1 4.4L20 20h-4.4l-3.1-6.2H9V20H5V4Zm4 3.4v3.4h4.8c1.1 0 1.8-.6 1.8-1.7s-.7-1.7-1.8-1.7H9Z"/></svg></span>`;
  if (k.includes("vk видео") || k.includes("вк видео") || k.includes("vkvideo")) return `<span class="soc-ico" aria-hidden="true" style="background:#0077ff"><svg width="11" height="11" viewBox="0 0 24 24" fill="#fff"><polygon points="8,5 19,12 8,19"/></svg></span>`;
  if (k.includes("вконтакте") || k === "vk") return `<span class="soc-ico" aria-hidden="true" style="background:#0077ff"><svg width="11" height="11" viewBox="0 0 24 24" fill="#fff"><path d="M3 7h3.2c.2 3.8 1.8 5.5 3.2 5.9V7h3v3.3c1.3-.1 2.7-1.7 3.2-3.3h3c-.4 2-1.9 3.6-3 4.3 1.1.5 2.7 1.8 3.4 4.7h-3.3c-.7-2.2-2.4-3.8-4.3-4v4h-.4C5.7 16 3.2 12.2 3 7Z"/></svg></span>`;
  if (k.includes("telegram") || k.includes("t.me")) return `<span class="soc-ico" aria-hidden="true" style="background:#26a5e4"><svg width="11" height="11" viewBox="0 0 24 24" fill="#fff"><path d="m20.5 4.6-16 6.2c-1.1.4-1.1 1.1-.2 1.3l4.1 1.3 9.5-6c.5-.3.9-.1.5.2l-7.7 7-.3 4.2c.4 0 .6-.2.9-.4l2.1-2 4.3 3.2c.8.4 1.4.2 1.6-.8l2.8-13.2c.3-1.1-.4-1.6-1.6-1Z"/></svg></span>`;
  if (k.includes("whatsapp") || k.includes("wa.me")) return `<span class="soc-ico" aria-hidden="true" style="background:#25d366"><svg width="11" height="11" viewBox="0 0 24 24" fill="#fff"><path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.7-1.2A9 9 0 1 0 12 3Zm4.8 12.7c-.2.6-1.2 1.1-1.7 1.2-.5 0-1 .1-3.3-.8-2.8-1.1-4.5-3.9-4.7-4.1-.1-.2-1.1-1.5-1.1-2.8s.7-2 1-2.2c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.4l.8 2c.1.2.1.4 0 .5l-.4.5-.3.4c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.7-.1l.6-.7c.2-.2.4-.2.6-.1l1.9.9c.3.1.4.2.5.4 0 .2 0 .7-.2 1.3Z"/></svg></span>`;
  if (k.includes("max")) return `<span class="soc-ico" aria-hidden="true" style="background:linear-gradient(135deg,#5b21b6,#2563eb)"><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 18V6l7 7 7-7v12"/></svg></span>`;
  if (k.includes("почта") || k.includes("email")) return `<span class="soc-ico" aria-hidden="true" style="background:#16337f"><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg></span>`;
  if (k.includes("телефон") || k.includes("phone")) return `<span class="soc-ico" aria-hidden="true" style="background:#047857"><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2"><path d="M22 16.9v3a2 2 0 0 1-2.2 2A19.8 19.8 0 0 1 3 5.2 2 2 0 0 1 5 3h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.4 2.1L9 11a16 16 0 0 0 4 4l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.9.6 2.9.7a2 2 0 0 1 1.7 2Z"/></svg></span>`;
  return `<span class="soc-ico" aria-hidden="true" style="background:#334155"><svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4"><path d="M10 13a5 5 0 0 0 7.1 0l2.8-2.8a5 5 0 0 0-7.1-7.1L11.3 4.6"/><path d="M14 11a5 5 0 0 0-7.1 0l-2.8 2.8a5 5 0 0 0 7.1 7.1l1.5-1.5"/></svg></span>`;
}

function contactLinkHtml(k, val) {
  const v = String(val || "").trim();
  if (!v) return "";
  if (k === "email") return `<a href="mailto:${esc(v)}"><b>${esc(v)}</b></a>`;
  if (k === "phone") return `<a href="tel:${esc(v.replace(/[^+\d]/g, ""))}"><b>${esc(v)}</b></a>`;
  const href = RSO_RULES.socialHref(k, v);
  return href ? `<a href="${esc(href)}" target="_blank" rel="noopener"><b>${esc(v)}</b></a>` : `<b>${esc(v)}</b>`;
}

function openWritePersonModal(handle) {
  const found = getPersonByHandle(handle); if (!found) return;
  const u = found.data;
  if (S.pvRole === "GUEST") {
    return openM("Войдите, чтобы написать", `<div class="stack-sm"><div class="notice notice-warn">Чтобы отправить личное сообщение пользователю <b>${esc(fullName(u))}</b>, войдите в аккаунт. После входа вы вернётесь на этот профиль.</div><div class="flex"><button type="button" class="btn btn-primary" onclick="S.pvRole='AUTH';closeM();render();openWritePersonModal('${esc(u.handle)}')">Войти (демо)</button><button type="button" class="btn" onclick="closeM()">Закрыть</button></div></div>`);
  }
  openM(`Сообщение · ${fullName(u)}`, `<div class="stack-sm">
    <div class="card-soft"><div class="small">Кому: <b>${esc(fullName(u))}</b></div></div>
    <div class="field"><label>Текст сообщения *</label><textarea id="pm-msg" placeholder="Коротко представьтесь и опишите задачу…"></textarea></div>
    <div class="flex"><button type="button" class="btn btn-primary" onclick="const m=$('pm-msg').value.trim();if(!m)return toast('Напишите сообщение');S.inquiries.unshift({id:'inq-'+Date.now(),targetType:'PERSON',targetId:${u.id},targetTitle:'${esc(fullName(u))}',fromType:'USER',fromUserId:${S.user.id},fromName:'${esc(fullName(S.user))}',toType:'USER',toUserId:${u.id},toName:'${esc(fullName(u))}',message:m,status:'OPEN',createdAt:nowStamp()});pushNotification('Новое сообщение от ${esc(fullName(S.user))}',m.slice(0,90),'#/people/${esc(u.handle)}','MESSAGE');saveState();closeM();toast('Сообщение отправлено в переписку')">Отправить</button><button type="button" class="btn" onclick="closeM()">Отмена</button></div>
  </div>`);
}

function openPersonReviewModal(handle) {
  const found = getPersonByHandle(handle); if (!found) return;
  const u = found.data;
  if (S.pvRole === "OWNER" && found.isMainDemo) return toast("Нельзя оставить отзыв о самом себе.");
  if (S.pvRole === "GUEST") return openM("Оставить отзыв", `<div class="notice notice-warn">Войдите в аккаунт, чтобы оставить отзыв.</div>`);
  openM(`Отзыв о специалисте · ${fullName(u)}`, `<div class="stack-sm">
    <div class="field"><label>Оценка</label><select id="prv-score"><option value="5">5 — отлично</option><option value="4">4 — хорошо</option><option value="3">3 — удовлетворительно</option><option value="2">2 — есть замечания</option><option value="1">1 — не рекомендую</option></select></div>
    <div class="field"><label>Текст отзыва *</label><textarea id="prv-text" placeholder="Опишите ваш опыт сотрудничества…"></textarea></div>
    <div class="small">Отзыв публикуется как личный опыт участника и не маркируется как подтверждённая сделка без сверки платформой.</div>
    <div class="flex"><button type="button" class="btn btn-primary" onclick="const t=$('prv-text').value.trim();if(t.length<10)return toast('Напишите минимум 10 символов');const tgt=getPersonByHandle('${esc(u.handle)}');if(tgt){if(!Array.isArray(tgt.data.reviews))tgt.data.reviews=[];tgt.data.reviews.unshift({id:'rv-'+Date.now(),author:fullName(S.user)||'Участник',org:'',date:'24.12.2026',score:Number($('prv-score').value),text:t});saveState();}closeM();render();toast('Отзыв опубликован')">Опубликовать отзыв</button><button type="button" class="btn" onclick="closeM()">Отмена</button></div>
  </div>`);
}

function renderPersonPage(embedded = false, handleOverride = "") {
  const targetHandle = handleOverride || (location.hash.match(/^#\/people\/([^/?#]+)/) || [])[1] || S.user.handle;
  const found = getPersonByHandle(targetHandle);
  if (!found) return `<div class="card stack-sm"><h2>Профиль недоступен</h2><div class="small">Пользователь не найден или адрес указан неверно.</div><div><a class="btn btn-primary btn-sm" href="#/people/${esc(S.user.handle)}">Перейти к профилю Алексея Соколова</a></div></div>`;

  const rawU = (window.RSO_RULES && RSO_RULES.sanitizePublicUser) ? RSO_RULES.sanitizePublicUser(found.data) : found.data;
  const role = S.pvRole;
  const isOwner = role === "OWNER" && found.isMainDemo;
  const isAdmin = role === "ADMIN_MOD" || role === "SUPERADMIN";
  const priv = rawU.privacy || { profile: "PUBLIC", messages: "AUTH", invites: "AUTH", reviews: "AUTH" };
  if (!isOwner && !isAdmin && (rawU.blocked || priv.profile === "HIDDEN" || (priv.profile === "AUTH" && role === "GUEST"))) {
    return `<div class="card stack-sm"><h2>Профиль недоступен</h2><div class="small">${priv.profile === "AUTH" && role === "GUEST" ? "Войдите в аккаунт, чтобы просмотреть профиль." : "Владелец ограничил видимость профиля. Личные публикации временно приостановлены; публикации компаний сохраняются за организациями."}</div><div><a class="btn btn-sm" href="#/offers">В каталог предложений</a></div></div>`;
  }
  document.title = `${fullName(rawU)} — профиль · РСО`;

  // Compute permitted companies strictly from live S.companies + showPublicly
  const pubCompanies = (S.companies || [])
    .filter(c => !c.deleted && !c.suspended && c.modStatus==="APPROVED" && !(S.deletedOrgIds || []).includes(c.id))
    .map(c => {
      const m = (c.team || []).find(t => Number(t.userId) === Number(rawU.id) && t.active !== false);
      if (!m) return null;
      const legacy = (found.isMainDemo && (S.user.companies || []).find(x => Number(x.id) === Number(c.id))) || {};
      const showPub = legacy.showPublicly !== undefined ? legacy.showPublicly : m.showPublicly !== false;
      const isPrim = legacy.isPrimary !== undefined ? legacy.isPrimary : !!m.isPrimary;
      if (!isOwner && !showPub) return null;
      return { id: c.id, name: c.name, orgType: c.orgType, role: m.jobTitle || c.role, city: c.city, isPrimary: isPrim };
    })
    .filter(Boolean)
    .sort((a, b) => Number(b.isPrimary) - Number(a.isPrimary));

  const profileHiddenSuspend = priv.profile === "HIDDEN";
  const allOffers = (S.user.offers || []).filter(o => o.ownerType === "USER" && Number(o.ownerUserId || 4082) === Number(rawU.id) && o.status === "APPROVED" && !RSO_RULES.isDateExpired(o.deadline) && !profileHiddenSuspend && !o.suspended);
  const volunteerOffer = allOffers.find(o => o.quickRole === "volunteer" || (o.kind === "project_initiative" && RSO_D04.publicationCodes(o).includes("project_initiative_volunteer")));
  const speakingOffer = allOffers.find(o => o.quickRole === "speaking" || o.kind === "expert_speaking");
  const shownOffers = S.offerFilter === "ALL" ? allOffers : allOffers.filter(o => o.kind === S.offerFilter);
  const userReqs = (S.user.requests || []).filter(r => r.ownerType === "USER" && Number(r.ownerUserId || 4082) === Number(rawU.id) && r.status === "APPROVED" && !profileHiddenSuspend);
  const reviews = Array.isArray(rawU.reviews) ? rawU.reviews : [];
  const avg = reviews.length ? (reviews.reduce((s, r) => s + r.score, 0) / reviews.length).toFixed(1) : null;
  const canMsg = allowComm(priv.messages, role);
  const cMeta = [["telegram","Telegram"],["whatsapp","WhatsApp"],["email","Почта"],["phone","Телефон"],["vk","ВКонтакте"],["max","MAX"],["site","Сайт"]];
  const visContacts = cMeta.filter(([k]) => {
    if (!(rawU.contacts || {})[k]) return false;
    const vc = (rawU.visContacts || {})[k] || "NONE";
    return isOwner || vc === "PUBLIC" || (vc === "AUTH" && role === "AUTH");
  });
  const hasAuthOnlyContacts = role === "GUEST" && cMeta.some(([k]) => (rawU.contacts || {})[k] && (rawU.visContacts || {})[k] === "AUTH");

  return `<div class="stack">
    ${!embedded ? `<div class="row">
      <div class="small"><a href="#/people">← Каталог</a> · <code>rusport.org/people/${esc(rawU.handle)}</code></div>
      <div class="flex">
        <div class="role-bar" style="background:#e2e8f0" aria-label="Демо-роль просмотра">
          ${[["GUEST","Гость"],["AUTH","Участник"],["OWNER","Владелец"]].map(([k,l]) =>
            `<button type="button" style="color:${role===k?"var(--navy)":"#334155"};${role===k?"background:#fff":""}" class="${role===k?"active":""}" onclick="S.pvRole='${k}';saveState();render()">${l}</button>`
          ).join("")}
        </div>
        ${(isOwner || isAdmin) ? `<a class="btn btn-sm" href="#/admin/users/${rawU.id}">В админку →</a>` : ""}
      </div>
    </div>` : ""}

    <section class="profile-hero-card">
      <div class="profile-cover">
        <img src="${esc(String(rawU.coverImg || "img/cover-person.jpg").replace(/^\.\.\/img\//, "img/"))}" alt="">
      </div>
      <div class="profile-hero-body">
        <div class="profile-hero-left">
          <div class="profile-avatar-wrap">
            ${rawU.avatarData
              ? `<img class="profile-avatar-photo" src="${esc(String(rawU.avatarData).replace(/^\.\.\/img\//, "img/"))}" alt="${esc(fullName(rawU))}">`
              : `<div class="profile-avatar-photo" style="display:grid;place-items:center;background:#16337f;color:#fff;font-size:32px;font-weight:800">${esc(((rawU.firstName||"")[0]||"")+((rawU.lastName||"")[0]||""))}</div>`}
          </div>
          <div class="profile-hero-info">
            <div class="flex" style="gap:6px">
              <h1>${esc(fullName(rawU))}</h1>
              ${(() => { const rvs = rawU.reviews || []; const avg = rvs.length ? (rvs.reduce((s,r)=>s+Number(r.score||0),0)/rvs.length).toFixed(1) : ""; return `<button type="button" class="pill-soft gold" style="cursor:pointer;border:0" title="Нажмите, чтобы оценить" onclick="openPersonRateModal('${esc(rawU.handle)}')">${avg ? `★ ${avg} (${rvs.length})` : "★ Оценить"}</button>`; })()}
              ${rawU.isMember ? `<span class="pill-soft gold">Член РСО</span>` : ""}
              ${volunteerOffer ? `<a href="#/offers/${esc(volunteerOffer.id)}" class="pill-soft ok" style="text-decoration:none" title="Открыть предложение волонтёрского участия">✓ Готов быть волонтёром</a>` : ""}
              ${speakingOffer ? `<a href="#/offers/${esc(speakingOffer.id)}" class="pill-soft blue" style="text-decoration:none" title="Открыть предложение экспертного выступления">✓ Готов к экспертным выступлениям</a>` : ""}
              ${rawU.openToWork ? `<span class="pill-soft" style="background:#ecfdf5;color:#047857;border:1px solid #a7f3d0">Открыт к работе · SportHunter</span>` : ""}
            </div>
            <div class="profile-hero-sub">${esc(rawU.occupation)}</div>
            <div class="profile-hero-meta">
              ${geoInlineHtml(rawU.country, rawU.city, rawU.region, {sm:true})}
              ${pubCompanies[0] ? `<span>·</span><span>${esc(pubCompanies[0].role)}, <a href="#/companies/${pubCompanies[0].id}">${esc(pubCompanies[0].name)}</a></span>` : ""}
              ${rawU.joinedAt ? `<span>·</span><span>На платформе с ${esc(rawU.joinedAt)}</span>` : ""}
            </div>
          </div>
        </div>
        <div class="profile-hero-actions">
          ${isOwner
            ? `<a class="btn btn-primary" href="lk/index.html">Редактировать в ЛК</a>`
            : `<button type="button" class="btn btn-red" onclick="openWritePersonModal('${esc(rawU.handle)}')" ${!canMsg && (role !== "GUEST" || priv.messages === "NONE") ? "disabled" : ""}>${canMsg ? "Написать" : role === "GUEST" && priv.messages !== "NONE" ? "Войдите, чтобы написать" : "Личные сообщения отключены"}</button>`}
        </div>
      </div>
    </section>

    <div class="grid-thirds">
      <div class="col-2 stack">
        <section class="card stack-sm">
          <div class="row"><h2>О себе</h2>${isOwner ? `<a class="btn btn-sm" href="lk/index.html">Править</a>` : ""}</div>
          <p style="margin:0;font-size:14.2px;color:#1e293b;line-height:1.6">${esc(rawU.about)}</p>
          ${(rawU.specs||[]).length ? `<div class="fact-row-inline"><span class="muted">Специализации</span><div class="chips">${rawU.specs.map(x => `<a href="#/offers" class="tag-soft" onclick="S.catOfferSpec=['${esc(x)}'];S.catOfferKind='ALL';S.catOfferSubj=''">${esc(x)}</a>`).join("")}</div></div>` : ""}
          ${((rawU.sports||[]).length || (rawU.directionCodes||[]).length || (rawU.publicInterests||[]).length) ? `<details class="rso-more"><summary class="small" style="cursor:pointer;font-weight:600;color:var(--navy)">Показать ещё (виды спорта, направления, интересы)</summary><div class="stack-sm" style="margin-top:8px">
            ${(rawU.sports||[]).length ? `<div class="fact-row-inline"><span class="muted">Виды спорта</span><div class="chips">${rawU.sports.map(x => `<a href="#/offers" class="tag-soft" onclick="S.catOfferSport=['${esc(x)}'];S.catOfferKind='ALL'">${esc(x)}</a>`).join("")}</div></div>` : ""}
            ${(rawU.directionCodes||[]).length ? `<div class="fact-row-inline"><span class="muted">Направления спорта</span><div class="chips">${rawU.directionCodes.map(c => {const n=window.RSO_D04?RSO_D04.nameOf("SportDirection",c):c;return `<a href="#/offers" class="tag-soft" onclick="S.catOfferDir=['${esc(n)}'];S.catOfferKind='ALL'">${esc(n)}</a>`;}).join("")}</div></div>` : ""}
            ${(rawU.publicInterests||[]).length ? `<div class="fact-row-inline"><span class="muted">Сфера интересов</span><div class="chips">${rawU.publicInterests.map(x => `<a href="#/offers" class="tag-soft" onclick="S.catOfferInd=['${esc(x)}'];S.catOfferKind='ALL'">${esc(x)}</a>`).join("")}</div></div>` : ""}
          </div></details>` : ""}
        </section>

        ${(volunteerOffer || speakingOffer) ? `<section class="card stack-sm" style="border-color:#93c5fd;background:linear-gradient(180deg,#f0f6ff 0%,#ffffff 100%)">
          <div class="row">
            <div>
              <h3 style="margin:0;color:var(--navy)">Готовность к проектам и выступлениям</h3>
              <div class="small">Управляется в личном кабинете через соответствующие карточки предложений</div>
            </div>
            ${isOwner ? `<a class="btn btn-sm" href="lk/index.html">Настроить в ЛК</a>` : ""}
          </div>
          <div class="grid-2">
            ${volunteerOffer ? `<div style="display:grid;gap:8px;padding:12px;border-radius:12px;background:#fff;border:1px solid #a7f3d0">
              <div class="row"><span class="pill-soft ok">✓ Готов быть волонтёром</span><a class="small" href="#/offers/${esc(volunteerOffer.id)}" style="font-weight:600;color:var(--navy)">Карточка →</a></div>
              <div class="small" style="color:#334155">${esc(volunteerOffer.shortDesc || volunteerOffer.title)}</div>
              <div><a class="btn btn-sm" href="#/requests?kind=project_initiative&subj=project_initiative_volunteer" style="border-color:#86efac;color:#065f46;background:#ecfdf5">Волонтёрские проекты в запросах →</a></div>
            </div>` : ""}
            ${speakingOffer ? `<div style="display:grid;gap:8px;padding:12px;border-radius:12px;background:#fff;border:1px solid #bfdbfe">
              <div class="row"><span class="pill-soft blue">✓ Готов к экспертным выступлениям</span><a class="small" href="#/offers/${esc(speakingOffer.id)}" style="font-weight:600;color:var(--navy)">Карточка →</a></div>
              <div class="small" style="color:#334155">${esc(speakingOffer.shortDesc || speakingOffer.title)}</div>
              <div><a class="btn btn-sm btn-primary" href="#/requests?kind=expert_speaking">Запросы на экспертов →</a></div>
            </div>` : ""}
          </div>
        </section>` : ""}

        ${pubCompanies.length ? `<section class="card stack-sm">
          <h3>Компании (${pubCompanies.length})</h3>
          <div class="grid-2">${pubCompanies.map(c => `<a href="#/companies/${c.id}" class="comp-mini" style="color:var(--ink)">
            <div class="flex" style="gap:10px;align-items:center;min-width:0">
              ${typeof companyLogoHtml === "function" ? companyLogoHtml(c, 38) : `<div class="avatar-xs" style="border-radius:10px">${esc(c.name.slice(0,2).toUpperCase())}</div>`}
              <div style="min-width:0"><b>${esc(c.name)}</b><div class="small">${esc(c.role)} · ${esc(c.city)}</div></div>
            </div>
            <span class="small" style="color:var(--navy)">→</span>
          </a>`).join("")}</div>
        </section>` : ""}

        ${(() => {
          const compIds = pubCompanies.map(c => Number(c.id));
          const linkedOffers = (S.user.offers || []).filter(o => o.ownerType === "ORG" && compIds.includes(Number(o.ownerOrgId)) && o.status === "APPROVED" && !RSO_RULES.isDateExpired(o.deadline) && !o.suspended);
          const combined = [...allOffers, ...linkedOffers];
          const filtered = S.offerFilter === "ALL" ? combined : combined.filter(o => o.kind === S.offerFilter);
          if (!combined.length && !isOwner) return "";
          const lim = S.personOffersLimit || 4;
          const vis = filtered.slice(0, lim);
          return `<section class="cat-cross co-offers-blue">
            <div class="cat-cross-head">
              <div>
                <div class="cat-cross-kicker">Витрина пользователя</div>
                <h2 class="cat-cross-title" style="margin:0;color:#fff">Предложения и услуги (${filtered.length})</h2>
              </div>
              <div class="flex">
                ${isOwner ? `<a class="btn btn-sm" href="lk/index.html?tab=offers">+ Добавить</a>` : ""}
                <a class="btn btn-sm" href="#/offers" onclick="S.catOfferOrgId=null;S.catOfferOwner='ALL'">Весь рынок ↗</a>
              </div>
            </div>
            ${combined.length ? `<div class="chips">${[["ALL","Все"], ...[...new Set(combined.map(o=>o.kind))].map(k=>[k,(RSO_RULES.OFFER_KIND_COPY[k]||{}).short||k])].map(([k,l]) => `<button type="button" class="chip chip-btn ${S.offerFilter===k?"active":""}" onclick="S.offerFilter='${k}';saveState();render()">${esc(l)}</button>`).join("")}</div>` : ""}
            ${vis.length ? `<div class="offer-grid-2">${vis.map(o => {
              const km = RSO_RULES.OFFER_KIND_COPY[o.kind] || RSO_RULES.OFFER_KIND_COPY.service_product;
              const csvg = (typeof CAT_OFFER_META !== "undefined" && CAT_OFFER_META[o.kind]) ? CAT_OFFER_META[o.kind].svg : "";
              const m = o.media || {};
              const oPhoto = m.photo ? String(m.photo).replace(/^\.\.\/img\//, "img/") : "";
              const ownerLbl = o.ownerType === "ORG" ? (o.ownerOrgName || "Компания") : "Личное";
              const rb = (o.rsoBenefit && o.rsoBenefit.enabled) ? o.rsoBenefit : null;
              const showRb = rb && role !== "GUEST";
              const priceText = (showRb && rb.specialPrice) ? rb.specialPrice : ((o.price && String(o.price).trim()) || "Без цены");
              return `<a href="#/offers/${esc(o.id)}" class="co-offer-card">
                <div style="width:84px;height:64px;border-radius:10px;overflow:hidden;flex:0 0 84px;display:grid;place-items:center;background:${oPhoto?"#0f172a":km.grad}">
                  ${oPhoto ? `<img src="${esc(oPhoto)}" alt="" style="width:100%;height:100%;object-fit:cover">` : `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8">${csvg}</svg>`}
                </div>
                <div style="min-width:0;flex:1;display:grid;gap:4px">
                  <div class="flex" style="gap:4px;flex-wrap:wrap;align-items:center"><span class="badge ${km.badge}" style="font-size:10px;padding:2px 6px">${esc(km.short)}</span><span class="mini-owner-tag">${esc(ownerLbl)}</span>${rb?`<span class="rso-benefit-pill" style="font-size:9.5px;padding:1px 5px">★</span>`:""}</div>
                  <div style="font-weight:700;font-size:13.2px;line-height:1.25;color:var(--ink);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">${esc(o.title)}</div>
                  <div class="small" style="color:#475569;line-height:1.3;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">${esc(o.shortDesc || o.desc || o.format || "")}</div>
                  <div class="mini-offer-price ${showRb && rb.specialPrice ? "is-rso" : ""}">${esc(priceText)}</div>
                </div>
              </a>`;
            }).join("")}</div>${filtered.length > vis.length ? `<button type="button" class="btn btn-sm" style="align-self:flex-start;background:rgba(255,255,255,.14);border-color:rgba(255,255,255,.32);color:#fff" onclick="S.personOffersLimit=(S.personOffersLimit||4)+6;render()">Показать ещё (${filtered.length - vis.length})</button>` : ""}` : `<div class="notice">По выбранному фильтру предложений нет.</div>`}
          </section>`;
        })()}

        ${(() => {
          const compIds = pubCompanies.map(c => Number(c.id));
          const linkedReqs = (S.user.requests || []).filter(r => r.ownerType === "ORG" && compIds.includes(Number(r.ownerOrgId)) && r.status === "APPROVED" && !RSO_RULES.isDateExpired(r.deadline) && !r.suspended);
          const allReqs = [...userReqs, ...linkedReqs].filter(r => (role !== "GUEST" || r.showCustomerToGuests) && !r.suspended && !RSO_RULES.isDateExpired(r.deadline));
          if (!allReqs.length) return "";
          return `<section class="card stack-sm">
            <div class="row"><h2>Открытые запросы (${allReqs.length})</h2>${isOwner ? `<a class="btn btn-sm" href="lk/index.html?tab=requests">Управлять</a>` : ""}</div>
            ${allReqs.map(r => {
              const rm = RSO_RULES.REQ_TYPE_COPY[r.reqType] || RSO_RULES.REQ_TYPE_COPY.service_product;
              return `<a href="#/requests/${esc(r.id)}" class="req-item" style="border-left-color:${rm.color};box-shadow:none;color:var(--ink)">
                <div style="flex:1;min-width:0;display:grid;gap:4px">
                  <div class="row"><div class="flex"><span class="badge ${rm.badge}">${esc(rm.lbl)}</span>${r.ownerType==="ORG"?`<span class="badge">${esc(r.ownerOrgName)}</span>`:""}</div><b class="offer-price num">${esc(r.budget)}</b></div>
                  <div style="font-weight:700;font-size:15px">${esc(r.title)}</div>
                  <div class="row"><span class="small">Приём ${esc(RSO_RULES.fmtDeadline(r.deadline))}</span><span class="small" style="color:var(--navy);font-weight:600">Подробнее →</span></div>
                </div>
              </a>`;
            }).join("")}
          </section>`;
        })()}

        <section class="card stack-sm">
          <div class="row">
            <h2>${avg ? `Репутация · ★ ${avg}` : "Репутация"}</h2>
            <span class="small">Отзывов: ${reviews.length}</span>
          </div>
          <div class="rate-inline">
            <span class="rate-inline-lbl">Ваша оценка</span>
            ${renderStarPickerHtml({ id: `pr-inline-stars-${rawU.handle}`, score: 0, onClickFn: `openPersonRateModal('${esc(rawU.handle)}',__N__)` })}
          </div>
          ${reviews.length ? `<div class="grid-2">${reviews.map(r => `<div class="card-soft" style="padding:11px"><div class="row"><b>${esc(r.author)}</b><span class="small">★ ${r.score}</span></div>${r.text?`<div style="font-size:13px;margin-top:4px;line-height:1.45">${esc(r.text)}</div>`:`<div class="small" style="margin-top:4px;font-style:italic">Оценка без комментария</div>`}</div>`).join("")}</div>` : `<div class="small">Оценок пока нет — поставьте первую.</div>`}
        </section>
      </div>

      <aside class="col-1 stack">
        <section class="card stack-sm">
          <h3>Контакты и каналы</h3>
          ${visContacts.length ? visContacts.map(([k,l]) => `<div class="fact-row"><span class="muted flex" style="gap:6px">${socBrandSvg(l)}<span>${l}</span></span><span style="font-size:12.5px;text-align:right;word-break:break-word">${contactLinkHtml(k, rawU.contacts[k])}</span></div>`).join("") : (role === "GUEST" && !hasAuthOnlyContacts ? `<div class="small">Пользователь скрыл открытые контакты.</div>` : (role !== "GUEST" ? `<div class="small">Пользователь скрыл контакты.</div>` : ""))}
          ${hasAuthOnlyContacts ? `<div class="card-soft stack-sm" style="gap:6px"><b>Часть контактов видна после входа</b><div class="small">Войдите в аккаунт РСО, чтобы увидеть контакты для зарегистрированных участников и написать специалисту.</div><button type="button" class="btn btn-sm btn-primary" onclick="S.pvRole='AUTH';saveState();render()">Войти</button></div>` : ""}
          <button type="button" class="btn btn-sm" style="width:100%" onclick="openReportIssueModal('Профиль ${esc(fullName(rawU))}','rusport.org/people/${esc(rawU.handle)}')">Сообщить об ошибке</button>
        </section>
        ${typeof renderProfilePromoWidgets === "function" ? renderProfilePromoWidgets(rawU.sportCodes || []) : ""}
      </aside>
    </div>

    ${(() => {
      const pool = [S.user, ...(S.otherUsers || [])].filter(p => {
        if (!p || p.handle === rawU.handle || p.blocked || p.privacy?.inCatalog===false) return false;
        const pv = (p.privacy && p.privacy.profile) || "PUBLIC";
        if (pv === "HIDDEN" || (pv === "AUTH" && role === "GUEST")) return false;
        return true;
      }).slice(0, 3);
      if (!pool.length) return "";
      return `<section class="card stack-sm">
        <h2>Другие эксперты платформы</h2>
        <div class="rec-grid-3">
          ${pool.map(p => {
            const pCo = (S.companies || []).find(c => !c.deleted && (c.team || []).some(t => Number(t.userId) === Number(p.id) && t.active !== false));
            return `<div class="rec-person-card">
              <div class="rec-person-head">
                <a href="#/people/${esc(p.handle)}">${p.avatarData ? `<img class="rec-person-photo" src="${esc(String(p.avatarData).replace(/^\.\.\/img\//, "img/"))}" alt="${esc(fullName(p))}">` : `<div class="rec-person-photo">${esc(((p.firstName||"")[0]||"")+((p.lastName||"")[0]||""))}</div>`}</a>
                <div style="min-width:0">
                  <a href="#/people/${esc(p.handle)}" style="font-weight:700;font-size:14.5px;line-height:1.25;color:var(--ink);display:block">${esc(fullName(p))}</a>
                  ${pCo ? `<a href="#/companies/${pCo.id}" class="small" style="margin-top:2px;display:block;color:var(--navy)">${esc(pCo.name)}</a>` : ""}
                </div>
              </div>
              <div class="small" style="color:#334155;line-height:1.4">${esc(p.occupation || p.city || "")}</div>
            </div>`;
          }).join("")}
        </div>
      </section>`;
    })()}
  </div>`;
}
function openPersonRateModal(handle, initialScore = 0) {
  const init = Number(initialScore) || 0;
  if (S.pvRole === "GUEST") {
    return openM("Оценить участника", `<div class="stack-sm"><div class="notice notice-warn">Войдите в аккаунт, чтобы поставить оценку.</div><div class="flex"><button type="button" class="btn btn-primary" onclick="S.pvRole='AUTH';closeM();render();openPersonRateModal('${esc(handle)}',${init})">Войти (демо)</button><button type="button" class="btn" onclick="closeM()">Закрыть</button></div></div>`);
  }
  const isOwn = S.pvRole === "OWNER" && S.user && S.user.handle === handle;
  window._rateScore = init;
  openM("Оценить участника", `<div class="stack-sm">
    ${isOwn ? `<div class="small" style="padding:7px 10px;border-radius:8px;background:#fffbeb;border:1px solid #fde68a;color:#92400e">В проде нельзя оценить собственный профиль; в демо-прототипе форма открыта для проверки.</div>` : ""}
    <div class="field"><label>Ваша оценка</label>
      ${renderStarPickerHtml({ id: "pr-stars", score: init, lg: true, labelId: "pr-star-lbl", varName: "_rateScore" })}
      <div class="small" id="pr-star-lbl" style="font-weight:600;color:var(--navy)">${esc(RSO_RATE_LABELS[init] || RSO_RATE_LABELS[0])}</div>
    </div>
    <div class="field"><label>Отзыв (необязательно — можно просто поставить звёзды)</label><textarea id="pr-text" rows="3" placeholder="Коротко о сотрудничестве…"></textarea></div>
    <div class="flex"><button type="button" class="btn btn-primary" onclick="savePersonRate('${esc(handle)}')">Сохранить оценку</button><button type="button" class="btn" onclick="closeM()">Отмена</button></div>
  </div>`);
}
function savePersonRate(handle) {
  const u = (S.user && S.user.handle === handle) ? S.user : (S.otherUsers || []).find(x => x.handle === handle);
  if (!u) return closeM();
  if (!window._rateScore) return toast("Сначала выберите оценку от 1 до 5 звёзд");
  u.reviews = u.reviews || [];
  const t = ($("pr-text")?.value || "").trim();
  u.reviews.unshift({ id: "rv_" + Date.now(), author: S.user ? fullName(S.user) : "Участник РСО", score: window._rateScore, text: t, date: new Date().toLocaleDateString("ru-RU") });
  saveState(); closeM(); render(); toast(t ? "Оценка и отзыв сохранены" : "Оценка сохранена");
}
