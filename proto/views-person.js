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
    .filter(c => !c.deleted && !(S.deletedOrgIds || []).includes(c.id))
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
  const shownOffers = S.offerFilter === "ALL" ? allOffers : allOffers.filter(o => o.kind === S.offerFilter);
  const userReqs = (S.user.requests || []).filter(r => r.ownerType === "USER" && Number(r.ownerUserId || 4082) === Number(rawU.id) && r.status === "APPROVED" && !profileHiddenSuspend);
  const reviews = Array.isArray(rawU.reviews) ? rawU.reviews : [];
  const avg = reviews.length ? (reviews.reduce((s, r) => s + r.score, 0) / reviews.length).toFixed(1) : null;
  const canMsg = allowComm(priv.messages, role);
  const cMeta = [["telegram","Telegram"],["whatsapp","WhatsApp"],["email","Почта"],["phone","Телефон"],["vk","ВКонтакте"],["max","MAX"],["site","Сайт"]];
  const visContacts = cMeta.filter(([k]) => (rawU.contacts || {})[k] && (isOwner || (rawU.visContacts || {})[k] === "PUBLIC"));

  return `<div class="stack">
    ${!embedded ? `<div class="row">
      <div class="small"><a href="#/offers">← Каталог</a> · <code>rusport.org/people/${esc(rawU.handle)}</code></div>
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
        <img src="${esc(rawU.coverImg || "img/cover-person.jpg")}" alt="">
      </div>
      <div class="profile-hero-body">
        <div class="profile-hero-left">
          <div class="profile-avatar-wrap">
            ${rawU.avatarData
              ? `<img class="profile-avatar-photo" src="${esc(rawU.avatarData)}" alt="${esc(fullName(rawU))}">`
              : `<div class="profile-avatar-photo" style="display:grid;place-items:center;background:#16337f;color:#fff;font-size:32px;font-weight:800">${esc(((rawU.firstName||"")[0]||"")+((rawU.lastName||"")[0]||""))}</div>`}
          </div>
          <div class="profile-hero-info">
            <div class="flex" style="gap:6px">
              <h1>${esc(fullName(rawU))}</h1>
              ${(() => { const rvs = rawU.reviews || []; const avg = rvs.length ? (rvs.reduce((s,r)=>s+Number(r.score||0),0)/rvs.length).toFixed(1) : ""; return `<span class="pill-soft gold" title="Репутация по отзывам">${avg ? `★ ${avg} (${rvs.length})` : "★ Пока без отзывов"}</span>`; })()}
              ${rawU.isMember ? `<span class="pill-soft gold">Член РСО</span>` : ""}
              ${rawU.isVerifiedExpert ? `<span class="pill-soft blue">Подтверждённый эксперт</span>` : ""}
              ${rawU.openToOffers ? `<span class="pill-soft ok">Открыт к предложениям</span>` : ""}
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
          ${(rawU.specs||[]).length ? `<div class="fact-row"><span class="muted">Специализации</span><div class="chips" style="justify-content:flex-end">${rawU.specs.map(x => `<a href="#/offers" class="tag-soft" onclick="S.catOfferSpec=['${esc(x)}'];S.catOfferKind='ALL';S.catOfferSubj=''">${esc(x)}</a>`).join("")}</div></div>` : ""}
          ${((rawU.sports||[]).length || (rawU.directionCodes||[]).length || (rawU.publicInterests||[]).length) ? `<details class="rso-more"><summary class="small" style="cursor:pointer;font-weight:600;color:var(--navy)">Показать ещё (виды спорта, направления, интересы)</summary><div class="stack-sm" style="margin-top:8px">
            ${(rawU.sports||[]).length ? `<div class="fact-row"><span class="muted">Виды спорта</span><div class="chips" style="justify-content:flex-end">${rawU.sports.map(x => `<a href="#/offers" class="tag-soft" onclick="S.catOfferSport=['${esc(x)}'];S.catOfferKind='ALL'">${esc(x)}</a>`).join("")}</div></div>` : ""}
            ${(rawU.directionCodes||[]).length ? `<div class="fact-row"><span class="muted">Направления спорта</span><div class="chips" style="justify-content:flex-end">${rawU.directionCodes.map(c => {const n=window.RSO_D04?RSO_D04.nameOf("SportDirection",c):c;return `<a href="#/offers" class="tag-soft" onclick="S.catOfferDir=['${esc(n)}'];S.catOfferKind='ALL'">${esc(n)}</a>`;}).join("")}</div></div>` : ""}
            ${(rawU.publicInterests||[]).length ? `<div class="fact-row"><span class="muted">Сфера интересов</span><div class="chips" style="justify-content:flex-end">${rawU.publicInterests.map(x => `<a href="#/offers" class="tag-soft" onclick="S.catOfferInd=['${esc(x)}'];S.catOfferKind='ALL'">${esc(x)}</a>`).join("")}</div></div>` : ""}
          </div></details>` : ""}
        </section>

        ${allOffers.length ? `<section class="card stack-sm">
          <div class="row">
            <h2>Личные предложения (${shownOffers.length})</h2>
            <div class="flex">
              <div class="chips">${[["ALL","Все"], ...[...new Set(allOffers.map(o=>o.kind))].map(k=>[k,(RSO_RULES.OFFER_KIND_COPY[k]||{}).short||k])].map(([k,l]) => `<button type="button" class="chip chip-btn ${S.offerFilter===k?"active":""}" onclick="S.offerFilter='${k}';saveState();render()">${esc(l)}</button>`).join("")}</div>
              ${isOwner ? `<a class="btn btn-sm btn-primary" href="lk/index.html?tab=offers">+ Добавить</a>` : ""}
            </div>
          </div>
          ${shownOffers.length ? (() => { const lim = S.personOffersLimit || 4; const vis = shownOffers.slice(0, lim); return `<div class="offer-grid-2">${vis.map(o => {
            const km = RSO_RULES.OFFER_KIND_COPY[o.kind] || RSO_RULES.OFFER_KIND_COPY.expert_offer;
            const csvg = (typeof CAT_OFFER_META !== "undefined" && CAT_OFFER_META[o.kind]) ? CAT_OFFER_META[o.kind].svg : "";
            const m = o.media || {};
            return `<div class="card-soft" style="display:flex;gap:10px;align-items:center;padding:10px">
              <a href="#/offers/${esc(o.id)}" style="width:72px;height:56px;border-radius:10px;overflow:hidden;flex:0 0 72px;display:grid;place-items:center;background:${m.photo?"#0f172a":km.grad}">
                ${m.photo ? `<img src="${esc(m.photo)}" alt="" style="width:100%;height:100%;object-fit:cover">` : `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8">${csvg}</svg>`}
              </a>
              <div style="min-width:0;flex:1;display:grid;gap:3px">
                <div class="row"><span class="badge ${km.badge}" style="font-size:10.5px">${esc(km.short)}</span><b class="num" style="font-size:13px">${esc(o.price)}</b></div>
                <a href="#/offers/${esc(o.id)}" style="font-weight:700;font-size:13.5px;color:var(--ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(o.title)}</a>
                <div class="row"><span class="small" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(o.format)}</span><button type="button" class="btn btn-sm btn-primary" onclick="openOfferInquiryModal('${esc(o.id)}')">${esc(km.cta)}</button></div>
              </div>
            </div>`;
          }).join("")}</div>${shownOffers.length > vis.length ? `<button type="button" class="btn btn-sm" onclick="S.personOffersLimit=(S.personOffersLimit||4)+6;render()">Показать ещё (${shownOffers.length - vis.length})</button>` : ""}`; })() : `<div class="notice">По выбранному фильтру предложений нет.</div>`}
        </section>` : ""}

        ${(() => {
          const compIds = pubCompanies.map(c => Number(c.id));
          const linkedOffers = (S.user.offers || [])
            .filter(o => o.ownerType === "ORG" && compIds.includes(Number(o.ownerOrgId)) && o.status === "APPROVED" && !RSO_RULES.isDateExpired(o.deadline) && !o.suspended)
            .slice(0, 4);
          if (!linkedOffers.length) return "";
          return `<section class="card stack-sm">
            <div class="row"><h2>Услуги и предложения связанных компаний (${linkedOffers.length})</h2><a class="btn btn-sm" href="#/offers">Весь каталог →</a></div>
            <div class="offer-grid-2">${linkedOffers.map(o => {
              const km = RSO_RULES.OFFER_KIND_COPY[o.kind] || RSO_RULES.OFFER_KIND_COPY.service_product;
              const csvg = (typeof CAT_OFFER_META !== "undefined" && CAT_OFFER_META[o.kind]) ? CAT_OFFER_META[o.kind].svg : "";
              const m = o.media || {};
              return `<div class="card-soft" style="display:flex;gap:10px;align-items:center;padding:10px">
                <a href="#/offers/${esc(o.id)}" style="width:72px;height:56px;border-radius:10px;overflow:hidden;flex:0 0 72px;display:grid;place-items:center;background:${m.photo?"#0f172a":km.grad}">
                  ${m.photo ? `<img src="${esc(m.photo)}" alt="" style="width:100%;height:100%;object-fit:cover">` : `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8">${csvg}</svg>`}
                </a>
                <div style="min-width:0;flex:1;display:grid;gap:3px">
                  <div class="row"><span class="badge ${km.badge}" style="font-size:10.5px">${esc(o.ownerOrgName)}</span><b class="num" style="font-size:13px">${esc(o.price)}</b></div>
                  <a href="#/offers/${esc(o.id)}" style="font-weight:700;font-size:13.5px;color:var(--ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(o.title)}</a>
                  <div class="row"><span class="small">${esc(km.short)}</span><a href="#/offers/${esc(o.id)}" class="btn btn-sm btn-primary">Подробнее →</a></div>
                </div>
              </div>`;
            }).join("")}</div>
          </section>`;
        })()}

        ${userReqs.length ? `<section class="card stack-sm">
          <div class="row"><h2>Открытые личные запросы (${userReqs.length})</h2>${isOwner ? `<a class="btn btn-sm" href="lk/index.html?tab=requests">Управлять</a>` : ""}</div>
          ${userReqs.map(r => `<a href="#/requests/${esc(r.id)}" class="comp-mini" style="color:var(--ink)"><div><b>${esc(r.title)}</b><div class="small">${esc(r.budget)} · ${esc(RSO_RULES.fmtDeadline(r.deadline))}</div></div><span class="btn btn-sm btn-primary">Открыть</span></a>`).join("")}
        </section>` : ""}

        ${reviews.length ? `<section class="card stack-sm">
          <div class="row">
            <h2>${avg ? `Репутация · ★ ${avg}` : "Отзывы"}</h2>
            ${!isOwner && allowComm(priv.reviews, role) ? `<button type="button" class="btn btn-sm" onclick="openPersonReviewModal('${esc(rawU.handle)}')">Оставить отзыв</button>` : `<span class="small">Отзывов: ${reviews.length}</span>`}
          </div>
          <div class="case-grid">${reviews.map(r => `<div class="case-card"><div class="row"><b>${esc(r.author)}</b><span class="small">★ ${r.score} · ${esc(r.date)}</span></div><div class="small">${esc(r.org||"")}</div><div style="font-size:13px">${esc(r.text)}</div></div>`).join("")}</div>
        </section>` : ""}
      </div>

      <aside class="col-1 stack">
        <section class="card stack-sm">
          <h3>Контакты и каналы</h3>
          ${role === "GUEST"
            ? `<div class="card-soft stack-sm" style="gap:6px"><b>Контакты скрыты для гостей</b><div class="small">Войдите в аккаунт РСО, чтобы увидеть открытые контакты специалиста и написать ему.</div><button type="button" class="btn btn-sm btn-primary" onclick="S.pvRole='AUTH';saveState();render()">Войти</button></div>`
            : (visContacts.length ? visContacts.map(([k,l]) => `<div class="fact-row"><span class="muted flex" style="gap:6px">${socBrandSvg(l)}<span>${l}</span></span><span style="font-size:12.5px;text-align:right;word-break:break-word">${contactLinkHtml(k, rawU.contacts[k])}</span></div>`).join("") : `<div class="small">Пользователь скрыл контакты.</div>`)}
          <button type="button" class="btn btn-sm" style="width:100%" onclick="openReportIssueModal('Профиль ${esc(fullName(rawU))}','rusport.org/people/${esc(rawU.handle)}')">Сообщить об ошибке</button>
        </section>

        ${pubCompanies.length ? `<section class="card stack-sm">
          <h3>Компании (${pubCompanies.length})</h3>
          ${pubCompanies.map(c => `<a href="#/companies/${c.id}" class="comp-mini" style="color:var(--ink)">
            <div class="flex" style="gap:10px;align-items:center;min-width:0">
              ${typeof companyLogoHtml === "function" ? companyLogoHtml(c, 38) : `<div class="avatar-xs" style="border-radius:10px">${esc(c.name.slice(0,2).toUpperCase())}</div>`}
              <div style="min-width:0"><b>${esc(c.name)}</b><div class="small">${esc(c.role)} · ${esc(c.city)}</div></div>
            </div>
            <span class="small" style="color:var(--navy)">→</span>
          </a>`).join("")}
        </section>` : ""}
      </aside>
    </div>

    ${(() => {
      const mode = S.personRelMode || "spec";
      const pool = [S.user, ...(S.otherUsers || [])].filter(p => {
        if (!p || p.handle === rawU.handle || p.blocked) return false;
        const pv = (p.privacy && p.privacy.profile) || "PUBLIC";
        if (pv === "HIDDEN" || (pv === "AUTH" && role === "GUEST")) return false;
        return true;
      });
      const mySpecs = rawU.specs || [], mySports = rawU.sports || [];
      const scored = pool.map(p => {
        const commonSpecs = (p.specs || []).filter(x => mySpecs.includes(x));
        const commonSports = (p.sports || []).filter(x => mySports.includes(x));
        const score = mode === "sport"
          ? (commonSports.length * 10 + commonSpecs.length)
          : (commonSpecs.length * 10 + commonSports.length);
        const reason = mode === "sport"
          ? (commonSports[0] ? `Общий спорт: ${commonSports[0]}` : commonSpecs[0] ? `Специализация: ${commonSpecs[0]}` : p.city || "Участник РСО")
          : (commonSpecs[0] ? `Специализация: ${commonSpecs[0]}` : commonSports[0] ? `Общий спорт: ${commonSports[0]}` : p.city || "Участник РСО");
        return { p, score, reason };
      }).sort((a, b) => b.score - a.score).slice(0, 3);
      if (!scored.length) return "";
      return `<section class="card stack-sm">
        <div class="row">
          <h2>Другие эксперты платформы</h2>
          <div class="chips">
            <button type="button" class="chip chip-btn ${mode==="spec"?"active":""}" onclick="S.personRelMode='spec';render()">По специализации</button>
            <button type="button" class="chip chip-btn ${mode==="sport"?"active":""}" onclick="S.personRelMode='sport';render()">По виду спорта</button>
          </div>
        </div>
        <div class="rec-grid-3">
          ${scored.map(({ p, reason }) => `<a href="#/people/${esc(p.handle)}" class="rec-person-card">
            <div class="rec-person-head">
              ${p.avatarData ? `<img class="rec-person-photo" src="${esc(p.avatarData)}" alt="${esc(fullName(p))}">` : `<div class="rec-person-photo">${esc(((p.firstName||"")[0]||"")+((p.lastName||"")[0]||""))}</div>`}
              <div style="min-width:0">
                <div style="font-weight:700;font-size:14.5px;line-height:1.25">${esc(fullName(p))}</div>
                <div class="small" style="margin-top:2px">${esc(p.city || "")}</div>
              </div>
            </div>
            <div class="small" style="color:#334155;line-height:1.4">${esc(p.occupation)}</div>
            <div class="row" style="margin-top:auto"><span class="rel-reason">${esc(reason)}</span><span class="small" style="color:var(--navy);font-weight:600">Профиль →</span></div>
          </a>`).join("")}
        </div>
      </section>`;
    })()}
  </div>`;
}
