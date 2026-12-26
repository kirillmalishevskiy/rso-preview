// Redesigned public Company page (/companies/:idOrSlug) grounded in RSO-09 and live b2b.rusport.org
function companyLogoMeta(id) {
  const n = Number(id);
  if (n === 101) return { bg: "linear-gradient(135deg,#0f2c66,#2563eb)", svg: "<path d='M3 10.5C3 7.5 7 5 12 5s9 2.5 9 5.5v5c0 2-4 3.5-9 3.5s-9-1.5-9-3.5v-5Z'/><ellipse cx='12' cy='10.5' rx='9' ry='3.5'/>" };
  if (n === 102) return { bg: "linear-gradient(135deg,#0f172a,#0284c7)", svg: "<path d='M2 12h4l3-7 4 14 3-7h6'/>" };
  if (n === 103) return { bg: "linear-gradient(135deg,#991b1b,#ef4444)", svg: "<path d='M3 11v2a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1Z'/><path d='M15 9a5 5 0 0 1 0 6M18 6a9 9 0 0 1 0 12'/>" };
  if (n === 104) return { bg: "linear-gradient(135deg,#065f46,#10b981)", svg: "<path d='M3 20h18M5 20V8l7-4 7 4v12M9 20v-5h6v5M9 11h.01M15 11h.01'/>" };
  return { bg: "linear-gradient(135deg,#1e3a8a,#3b82f6)", svg: "<rect x='4' y='4' width='16' height='16' rx='3'/><path d='M9 9h6M9 13h6M9 17h4'/>" };
}
function companyLogoHtml(org, size, cls) {
  const m = companyLogoMeta(org && org.id);
  const sz = size || 40;
  const ico = Math.round(sz * 0.48);
  const rad = Math.round(sz * 0.24);
  return `<div class="${cls||""}" style="width:${sz}px;height:${sz}px;border-radius:${rad}px;background:${m.bg};color:#fff;display:grid;place-items:center;flex:0 0 ${sz}px" aria-hidden="true"><svg width="${ico}" height="${ico}" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${m.svg}</svg></div>`;
}

function findCompanyPub(idOrSlug) {
  const key = String(idOrSlug || "").trim().toLowerCase();
  const list = S.companies || [];
  const c = list.find(x => String(x.id) === key || String(x.slug || "").toLowerCase() === key);
  if (!c || c.deleted || (S.deletedOrgIds || []).includes(c.id)) return null;
  if (c.suspended && S.pvRole !== "OWNER" && S.pvRole !== "ADMIN_MOD" && S.pvRole !== "SUPERADMIN") return null;
  return c;
}
function scrollToSec(id) {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
}
function openCompanyCompareModal(baseId) {
  const list = (S.companies || []).filter(c => !c.deleted && !(S.deletedOrgIds || []).includes(c.id));
  if (list.length < 2) return toast("Для сравнения нужно минимум две доступные компании.");
  const rows = [
    ["Тип организации", c => c.orgType],
    ["Город / география", c => `${c.city || "—"} · ${c.geoScope || "Не указана"}`],
    ["Год основания", c => c.foundedYear ? `${c.foundedYear} г.` : "—"],
    ["Размер команды", c => c.size || "—"],
    ["Проверка ФНС", c => c.fnsChecked ? `Подтверждена (${c.fnsCheckedAt || "дата уточняется"})` : "Не проверялась"],
    ["Опубликовано предложений", c => String((S.user.offers || []).filter(o => o.ownerType === "ORG" && Number(o.ownerOrgId) === Number(c.id) && o.status === "APPROVED" && !RSO_RULES.isDateExpired(o.deadline) && !o.suspended).length)],
    ["Открытых запросов", c => String((S.user.requests || []).filter(r => r.ownerType === "ORG" && Number(r.ownerOrgId) === Number(c.id) && r.status === "APPROVED" && !r.suspended).length)],
    ["Кейсов в портфолио", c => String((c.cases || []).length)],
    ["Отзывы", c => (c.reviews || []).length ? `${(c.reviews.reduce((s, r) => s + r.score, 0) / c.reviews.length).toFixed(1)} (${c.reviews.length})` : "Пока нет"]
  ];
  openM("Сравнение компаний", `<div class="stack-sm">
    <div class="table-wrap"><table class="tbl"><thead><tr><th>Параметр</th>${list.map(c => `<th>${c.id === baseId ? "★ " : ""}${esc(c.name)}</th>`).join("")}</tr></thead>
      <tbody>${rows.map(([lbl, fn]) => `<tr><td class="muted">${lbl}</td>${list.map(c => `<td>${esc(fn(c))}</td>`).join("")}</tr>`).join("")}</tbody>
    </table></div>
    <div class="row"><span class="small">Сравнение строится только по публичным подтверждённым сведениям.</span><button type="button" class="btn btn-sm" onclick="closeM()">Закрыть</button></div>
  </div>`);
}
function openCompanyEventModal(orgId, evId) {
  const o = getCompanyById(orgId); if (!o) return;
  const e = (o.events || []).find(x => String(x.id) === String(evId)); if (!e) return;
  openM(e.title, `<div class="stack-sm">
    <div class="flex"><span class="badge b-navy">${esc(e.date || `${e.day} ${e.mon} ${e.year}`)}</span><span class="badge">${esc(e.city)}</span><span class="badge b-ok">${esc(e.role)}</span></div>
    <p style="margin:0;line-height:1.55">${esc(e.desc || "Подробная программа уточняется у организатора.")}</p>
    <div class="row">
      ${e.url ? `<a class="btn btn-primary btn-sm" href="${esc(RSO_RULES.safeHref(e.url))}" target="_blank" rel="noopener">Страница события ↗</a>` : `<span></span>`}
      <button type="button" class="btn btn-sm" onclick="closeM()">Закрыть</button>
    </div>
  </div>`);
}
function openReportIssueModal(entityLabel, entityUrl) {
  openM("Сообщить об ошибке или неточности", `<div class="stack-sm">
    <div class="card-soft"><b>${esc(entityLabel)}</b><div class="small">${esc(entityUrl)}</div></div>
    <div class="field"><label>Что нужно уточнить или исправить *</label><textarea id="rep-msg" placeholder="Опишите неточность в реквизитах, контактах или описании…"></textarea></div>
    <div class="flex"><button type="button" class="btn btn-primary" onclick="const m=$('rep-msg').value.trim();if(!m)return toast('Опишите проблему');logAudit('Жалоба на данные','${esc(entityLabel)}: '+m,'Участник');closeM();toast('Сообщение передано модераторам (в демо сохранено в журнале)')">Отправить</button><button type="button" class="btn" onclick="closeM()">Отмена</button></div>
  </div>`);
}
function openWriteCompanyInquiry(orgId, preselectTo) {
  const o = getCompanyById(orgId); if (!o) return;
  if (S.pvRole === "GUEST") {
    return openM("Написать компании", `<div class="stack-sm"><div class="notice notice-warn">Чтобы отправить обращение в компанию «${esc(o.name)}», войдите в аккаунт.</div><div class="flex"><button type="button" class="btn btn-primary" onclick="S.pvRole='AUTH';closeM();render();openWriteCompanyInquiry(${orgId})">Войти (демо)</button><button type="button" class="btn" onclick="closeM()">Закрыть</button></div></div>`);
  }
  const staffOpts = (o.team || []).filter(t => t && t.active !== false).map(t => {
    const nm = t.name || fullName([S.user, ...(S.otherUsers||[])].find(u => Number(u.id) === Number(t.userId)) || {}) || `Сотрудник #${t.userId||""}`;
    const pos = t.jobTitle || t.role || "Сотрудник";
    const val = `${nm} (${pos})`;
    const sel = preselectTo && val === preselectTo ? "selected" : "";
    return `<option value="${esc(val)}" ${sel}>${esc(nm)} — ${esc(pos)}</option>`;
  }).join("");
  openM(`Напишите свои вопросы к компании «${o.name}»`, `<div class="stack-sm">
    <div class="field"><label>Кому</label><select id="ci-to"><option value="${esc(o.name)}" ${!preselectTo?"selected":""}>В компанию «${esc(o.name)}» (общий вопрос)</option>${staffOpts}</select></div>
    <div class="field"><label>Напишите свои вопросы к компании *</label><textarea id="ci-msg" placeholder="Напишите свои вопросы к компании или выбранному сотруднику…"></textarea></div>
    <div class="small">Обращение сохраняется в переписке компании и не публикуется в общем каталоге запросов.</div>
    <div class="flex"><button type="button" class="btn btn-primary" onclick="const m=$('ci-msg').value.trim();const to=$('ci-to')?.value||'${esc(o.name)}';if(!m)return toast('Напишите сообщение');S.inquiries.unshift({id:'inq-'+Date.now(),targetType:'COMPANY',targetId:${o.id},targetTitle:'${esc(o.name)}',fromType:'USER',fromUserId:${S.user.id},fromName:'${esc(fullName(S.user))}',toType:'ORG',toOrgId:${o.id},toName:to,message:m,status:'OPEN',createdAt:nowStamp()});pushNotification('Новое обращение: '+to,m.slice(0,90),'#/companies/${o.id}','INQUIRY');saveState();closeM();toast('Сообщение отправлено: '+to)">Отправить сообщение</button><button type="button" class="btn" onclick="closeM()">Отмена</button></div>
  </div>`);
}
function openCompanyRateModal(orgId, initialScore = 0) {
  const o = getCompanyById(orgId); if (!o) return;
  const init = Number(initialScore) || 0;
  if (S.pvRole === "GUEST") {
    return openM("Оценить компанию", `<div class="stack-sm"><div class="notice notice-warn">Войдите в аккаунт, чтобы оценить компанию «${esc(o.name)}».</div><div class="flex"><button type="button" class="btn btn-primary" onclick="S.pvRole='AUTH';closeM();render();openCompanyRateModal(${orgId},${init})">Войти (демо)</button><button type="button" class="btn" onclick="closeM()">Закрыть</button></div></div>`);
  }
  const isOwn = S.pvRole === "OWNER" && !!getUserOrgRolesMap()[o.id];
  window._coRateScore = init;
  openM(`Оценить компанию · ${o.name}`, `<div class="stack-sm">
    ${isOwn ? `<div class="small" style="padding:7px 10px;border-radius:8px;background:#fffbeb;border:1px solid #fde68a;color:#92400e">В проде нельзя оценить собственную компанию; в демо-прототипе форма открыта для проверки.</div>` : ""}
    <div class="field"><label>Ваша оценка</label>
      ${renderStarPickerHtml({ id: "cr-stars", score: init, lg: true, labelId: "cr-star-lbl", varName: "_coRateScore" })}
      <div class="small" id="cr-star-lbl" style="font-weight:600;color:var(--navy)">${esc(RSO_RATE_LABELS[init] || RSO_RATE_LABELS[0])}</div>
    </div>
    <div class="field"><label>Отзыв (необязательно — можно просто поставить звёзды)</label><textarea id="crv-text" rows="3" placeholder="Коротко о сотрудничестве, сроках и результате…"></textarea></div>
    <div class="small">Оценка отражает личный опыт участника и не маркируется как подтверждённая сделка без сверки платформой.</div>
    <div class="flex"><button type="button" class="btn btn-primary" onclick="saveCompanyRate(${o.id})">Сохранить оценку</button><button type="button" class="btn" onclick="closeM()">Отмена</button></div>
  </div>`);
}
function saveCompanyRate(orgId) {
  const c = (S.companies || []).find(x => Number(x.id) === Number(orgId));
  if (!c) return closeM();
  if (!window._coRateScore) return toast("Сначала выберите оценку от 1 до 5 звёзд");
  if (!Array.isArray(c.reviews)) c.reviews = [];
  const t = ($("crv-text")?.value || "").trim();
  c.reviews.unshift({ id: "rv-" + Date.now(), author: S.user ? fullName(S.user) : "Участник РСО", org: "", date: new Date().toLocaleDateString("ru-RU"), score: window._coRateScore, text: t });
  saveState(); closeM(); render(); toast(t ? "Оценка и отзыв сохранены" : "Оценка сохранена");
}
function openCompanyReviewModal(orgId) { return openCompanyRateModal(orgId); }

function renderCompanyPage(idRaw) {
  const o = findCompanyPub(idRaw);
  if (!o) return `<div class="card stack-sm"><h2>Компания недоступна</h2><div class="small">Страница была удалена, приостановлена или адрес указан неверно.</div><div><a class="btn btn-primary btn-sm" href="#/offers">Перейти в каталог предложений</a></div></div>`;
  document.title = `${o.name} — компания · РСО`;

  const role = S.pvRole || "OWNER";
  const isGuest = role === "GUEST";
  const roleMap = getUserOrgRolesMap();
  const canManage = (role === "OWNER" || role === "ADMIN_MOD" || role === "SUPERADMIN") && !!roleMap[o.id];
  const orgOffers = (S.user.offers || []).filter(x => x.ownerType === "ORG" && Number(x.ownerOrgId) === Number(o.id) && x.status === "APPROVED" && !RSO_RULES.isDateExpired(x.deadline) && !x.suspended);
  const orgReqs = (S.user.requests || []).filter(r => r.ownerType === "ORG" && Number(r.ownerOrgId) === Number(o.id) && (r.status === "APPROVED" || r.status === "COMPLETED") && !r.suspended);
  const pubTeam = (o.team || []).filter(t => t.active !== false && t.showPublicly !== false);
  const reviews = Array.isArray(o.reviews) ? o.reviews : [];
  const avgScore = reviews.length ? (reviews.reduce((s, r) => s + r.score, 0) / reviews.length).toFixed(1) : null;
  const recipient = pubTeam.find(t => t.role === "OWNER") || pubTeam[0] || null;
  const allDemos = (S.companies || []).filter(c => !c.deleted && !(S.deletedOrgIds || []).includes(c.id));

  const anchors = [
    ["sec-co-about", "О компании", ""],
    (orgOffers.length || canManage) ? ["sec-co-offers", `Предложения (${orgOffers.length})`, ""] : null,
    orgReqs.length ? ["sec-co-reqs", `Запросы (${orgReqs.length})`, ""] : null,
    (o.cases || []).length ? ["sec-co-cases", `Кейсы (${o.cases.length})`, ""] : null,
    ((o.gallery || []).length || (o.presentations || []).length || (o.videos || []).length) ? ["sec-co-media", "Документы и медиа", ""] : null,
    reviews.length ? ["sec-co-reviews", `Отзывы (${reviews.length})`, ""] : null,
    (o.events || []).length ? ["sec-co-events", `Мероприятия (${o.events.length})`, ""] : null,
    (o.news || []).length ? ["sec-co-news", `Новости (${o.news.length})`, ""] : null,
    ["sec-co-legal", "Об организации", ""]
  ].filter(Boolean);

  return `<div class="stack">
    <div class="row">
      <div class="small"><a href="#/offers">← Каталог</a> · <code>rusport.org/companies/${esc(o.slug || o.id)}</code></div>
      <div class="flex">
        <div class="role-bar" style="background:#e2e8f0" aria-label="Демо-роль просмотра">
          ${[["GUEST","Гость"],["AUTH","Участник"],["OWNER","Владелец"]].map(([k,l]) =>
            `<button type="button" style="color:${role===k?"var(--navy)":"#334155"};${role===k?"background:#fff":""}" class="${role===k?"active":""}" onclick="S.pvRole='${k}';saveState();render()">${l}</button>`
          ).join("")}
        </div>
        <div class="chips">${allDemos.slice(0,2).map(c => `<a class="chip chip-btn ${c.id===o.id?"active":""}" href="#/companies/${c.id}">${esc(c.name)}</a>`).join("")}</div>
        <button type="button" class="btn btn-sm" onclick="openCompanyCompareModal(${o.id})">Сравнить</button>
        ${canManage ? `<a class="btn btn-sm" href="lk/index.html?tab=company-${o.id}">Управлять компанией</a>` : ""}
      </div>
    </div>

    <section class="profile-hero-card">
      <div class="profile-cover">
        <img src="${esc(o.coverImg || (o.id === 102 ? "img/cover-sporttech.jpg" : "img/cover-arena.jpg"))}" alt="${esc(o.name)}">
      </div>
      <div class="profile-hero-body">
        <div class="profile-hero-left">
          <div class="profile-avatar-wrap">
            <div class="profile-logo-box" style="background:${companyLogoMeta(o.id).bg};color:#fff">
              <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${companyLogoMeta(o.id).svg}</svg>
            </div>
          </div>
          <div class="profile-hero-info">
            <div class="flex" style="gap:6px">
              <h1>${esc(o.name)}</h1>
              <span class="pill-soft">${esc(o.orgType)}</span>
              <button type="button" class="pill-soft gold" style="border:0;cursor:pointer" onclick="openCompanyRateModal(${o.id})" title="Нажмите, чтобы оценить компанию">${avgScore ? `★ ${avgScore} (${reviews.length})` : "★ Оценить"}</button>
              ${o.fnsChecked ? `<span class="pill-soft ok" title="Подтверждение регистрации по данным ФНС от ${esc(o.fnsCheckedAt||"—")}. Не является оценкой качества услуг.">Реквиты проверены ✓</span>` : ""}
              ${o.rsoMember ? `<span class="pill-soft gold">Член РСО</span>` : ""}
            </div>
            <div class="profile-hero-sub">${esc(o.shortSummary)}</div>
            <div class="profile-hero-meta">${geoInlineHtml(o.country, o.city, o.region, {sm:true})}<span>·</span><span>География работы: <b>${esc(o.geoScope || "Не указана")}</b></span></div>
          </div>
        </div>
        <div class="profile-hero-actions">
          <button type="button" class="btn btn-primary" onclick="openCompanyRequestOfferModal(${o.id})">Запросить предложение</button>
          <button type="button" class="btn btn-red" onclick="openWriteCompanyInquiry(${o.id})">${isGuest ? "Войдите, чтобы написать" : "Написать компании"}</button>
        </div>
      </div>
    </section>

    <div class="tabs" style="background:#fff;border:1px solid var(--line);border-radius:12px;padding:4px 8px">
      ${anchors.map(([id, lbl]) => `<button type="button" class="tab" onclick="scrollToSec('${id}')">${lbl}</button>`).join("")}
    </div>

    <div class="grid-thirds">
      <div class="col-2 stack">
        <section id="sec-co-about" class="card stack-sm">
          <h2>Чем занимается компания</h2>
          <p style="margin:0;font-size:14.2px;color:#1e293b;line-height:1.6">${esc(o.desc)}</p>
          ${(o.niches||[]).length ? `<div class="fact-row-inline"><span class="muted">Товары и услуги</span><div class="chips">${o.niches.map(x=>`<a href="#/offers" class="tag-soft" onclick="S.catOfferInd=['${esc(x)}'];S.catOfferKind='ALL'">${esc(x)}</a>`).join("")}</div></div>` : ""}
          ${((o.orgTypeCode==="venue" && (o.venueTypes||[]).length) || (o.audience||[]).length || (o.sports||[]).length || (o.directionCodes||[]).length) ? `<details class="rso-more"><summary class="small" style="cursor:pointer;font-weight:600;color:var(--navy)">Показать ещё (типы объектов, аудитория, виды и направления спорта)</summary><div class="stack-sm" style="margin-top:8px">
            ${o.orgTypeCode==="venue" && (o.venueTypes||[]).length ? `<div class="fact-row-inline"><span class="muted">Типы спортивных объектов</span><div class="chips">${o.venueTypes.map(x=>`<span class="tag-soft">${esc(x)}</span>`).join("")}</div></div>` : ""}
            ${(o.audience||[]).length ? `<div class="fact-row-inline"><span class="muted">Для кого</span><div class="chips">${o.audience.map(x=>`<a href="#/offers" class="tag-soft" onclick="S.catOfferAud=['${esc(x)}'];S.catOfferKind='ALL'">${esc(x)}</a>`).join("")}</div></div>` : ""}
            ${(o.sports||[]).length ? `<div class="fact-row-inline"><span class="muted">Виды спорта</span><div class="chips">${o.sports.map(x=>`<a href="#/offers" class="tag-soft" onclick="S.catOfferSport=['${esc(x)}'];S.catOfferKind='ALL'">${esc(x)}</a>`).join("")}</div></div>` : ""}
            ${(()=>{const dirs=(o.directionCodes||[]).map(c=>window.RSO_D04?window.RSO_D04.nameOf("SportDirection",c):c);return dirs.length?`<div class="fact-row-inline"><span class="muted">Направления спорта</span><div class="chips">${dirs.map(x=>`<a href="#/offers" class="tag-soft" onclick="S.catOfferDir=['${esc(x)}'];S.catOfferKind='ALL'">${esc(x)}</a>`).join("")}</div></div>`:"";})()}
          </div></details>` : ""}
        </section>

        ${(orgOffers.length || canManage) ? `<section id="sec-co-offers" class="cat-cross co-offers-blue">
          <div class="cat-cross-head">
            <div>
              <div class="cat-cross-kicker">Витрина компании</div>
              <h2 class="cat-cross-title" style="margin:0;color:#fff">Предложения компании (${orgOffers.length})</h2>
            </div>
            <div class="flex">
              <button type="button" class="btn btn-sm" onclick="S.catOfferOrgId=${o.id};S.catOfferOwner='ORG';go('#/offers')">Все предложения компании</button>
              <a class="btn btn-sm" href="#/offers" onclick="S.catOfferOrgId=null;S.catOfferOwner='ALL'">Весь рынок ↗</a>
            </div>
          </div>
          ${orgOffers.length ? (() => {
            const coFlt = S.coOfferFilter || "ALL";
            const filtered = coFlt === "ALL" ? orgOffers : orgOffers.filter(x => x.kind === coFlt);
            const lim = S.coOffersLimit || 4;
            const vis = filtered.slice(0, lim);
            const kinds = [...new Set(orgOffers.map(x => x.kind))];
            return `${kinds.length > 1 ? `<div class="chips">${[["ALL","Все"],...kinds.map(k=>[k,(RSO_RULES.OFFER_KIND_COPY[k]||{}).short||k])].map(([k,l])=>`<button type="button" class="chip chip-btn ${coFlt===k?"active":""}" onclick="S.coOfferFilter='${k}';render()">${esc(l)}</button>`).join("")}</div>` : ""}<div class="offer-grid-2">${vis.map(x => {
              const km = RSO_RULES.OFFER_KIND_COPY[x.kind] || RSO_RULES.OFFER_KIND_COPY.service_product;
              const csvg = (typeof CAT_OFFER_META !== "undefined" && CAT_OFFER_META[x.kind]) ? CAT_OFFER_META[x.kind].svg : "";
              const xm = x.media || {};
              const xPhoto = xm.photo ? String(xm.photo).replace(/^\.\.\/img\//, "img/") : "";
              const rb = (x.rsoBenefit && x.rsoBenefit.enabled) ? x.rsoBenefit : null;
              const showRb = rb && !isGuest;
              const priceHtml = showRb && rb.specialPrice
                ? `<div class="mini-offer-price is-rso">${esc(rb.specialPrice)}</div>`
                : `<div class="mini-offer-price">${esc((x.price&&String(x.price).trim())||"Без цены")}</div>`;
              return `<a href="#/offers/${esc(x.id)}" class="co-offer-card">
                <div style="width:84px;height:64px;border-radius:10px;overflow:hidden;flex:0 0 84px;display:grid;place-items:center;background:${xPhoto?"#0f172a":km.grad}">
                  ${xPhoto ? `<img src="${esc(xPhoto)}" alt="" style="width:100%;height:100%;object-fit:cover">` : `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8">${csvg}</svg>`}
                </div>
                <div style="min-width:0;flex:1;display:grid;gap:4px">
                  <div class="flex" style="gap:4px;flex-wrap:wrap;align-items:center"><span class="badge ${km.badge}" style="font-size:10px;padding:2px 6px">${esc(km.short)}</span>${rb?`<span class="rso-benefit-pill" style="font-size:10px;padding:1px 6px">★ ${showRb?esc(rb.badge||"Условия РСО"):"Условия РСО"}</span>`:""}</div>
                  <div style="font-weight:700;font-size:13.2px;line-height:1.25;color:var(--ink);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">${esc(x.title)}</div>
                  <div class="small" style="color:#475569;line-height:1.3;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">${esc(x.shortDesc || x.desc || x.format || "")}</div>
                  ${priceHtml}
                </div>
              </a>`;
            }).join("")}</div>${filtered.length > vis.length ? `<button type="button" class="btn btn-sm" style="align-self:flex-start;background:rgba(255,255,255,.14);border-color:rgba(255,255,255,.32);color:#fff" onclick="S.coOffersLimit=(S.coOffersLimit||4)+6;render()">Показать ещё (${filtered.length - vis.length})</button>` : ""}`;
          })() : `<div class="notice">Опубликованных предложений пока нет. ${canManage?`<a href="lk/index.html?tab=offers"><b>Добавить первое предложение →</b></a>`:""}</div>`}
        </section>` : ""}

        ${orgReqs.length ? (() => {
          const lim = S.coReqsLimit || 3;
          const visReqs = orgReqs.slice(0, lim);
          return `<section id="sec-co-reqs" class="card stack-sm">
          <div class="row"><h2>Открытые запросы и задачи (${orgReqs.length})</h2><a class="btn btn-sm" href="#/requests">Все запросы рынка ↗</a></div>
          ${visReqs.map(r => {
            const rm = RSO_RULES.REQ_TYPE_COPY[r.reqType] || RSO_RULES.REQ_TYPE_COPY.service_product;
            return `<a href="#/requests/${esc(r.id)}" class="req-item" style="border-left-color:${rm.color};box-shadow:none;color:var(--ink)">
              <div style="flex:1;min-width:0;display:grid;gap:4px">
                <div class="row"><div class="flex"><span class="badge ${rm.badge}">${esc(rm.lbl)}</span>${reqStatusBadge(r.status)}</div><b class="offer-price num">${esc(r.budget)}</b></div>
                <div style="font-weight:700;font-size:15px">${esc(r.title)}</div>
                <div class="row"><span class="small">${isGuest ? `Приём ${esc(RSO_RULES.fmtDeadline(r.deadline))}` : `Допуск: ${esc(r.respondentType)} · Приём ${esc(RSO_RULES.fmtDeadline(r.deadline))} · Откликов: ${r.responsesCnt||0}`}</span><span class="btn btn-sm btn-primary">Подробнее →</span></div>
              </div>
            </a>`;
          }).join("")}
          ${orgReqs.length > visReqs.length ? `<button type="button" class="btn btn-sm" onclick="S.coReqsLimit=(S.coReqsLimit||3)+4;render()">Показать ещё (${orgReqs.length - visReqs.length})</button>` : ""}
        </section>`;
        })() : ""}

        ${(o.cases || []).length ? (() => {
          const cases = o.cases || [];
          const dirs = [...new Set(cases.map(c => c.direction).filter(Boolean))];
          const cf = S.coCaseFilter || "ALL";
          const filteredCases = cf === "ALL" ? cases : cases.filter(c => c.direction === cf);
          const lim = S.coCasesLimit || 4;
          const visCases = filteredCases.slice(0, lim);
          return `<section id="sec-co-cases" class="card stack-sm">
            <div class="row">
              <h2>Кейсы и портфолио (${filteredCases.length})</h2>
              ${dirs.length > 1 ? `<div class="chips">${[["ALL","Все"], ...dirs.map(d=>[d,d])].map(([k,l])=>`<button type="button" class="chip chip-btn ${cf===k?"active":""}" onclick="S.coCaseFilter='${esc(k)}';render()">${esc(l)}</button>`).join("")}</div>` : ""}
            </div>
            <div class="case-grid">${visCases.map((c) => {
              const idx = cases.indexOf(c);
              return `<div class="case-card" style="cursor:pointer" onclick="openCompanyCaseModal(${o.id},${idx})"><div class="row" style="align-items:flex-start"><b style="font-size:14px;flex:1;min-width:0">${esc(c.title)}</b><span class="small" style="white-space:nowrap">${esc(c.year)}</span></div><div class="small">${esc(c.client)}${c.confirmedPartner ? ` · <span style="color:#15803d">✓ Подтверждён</span>` : ""}</div><div style="font-size:13px;color:#334155;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">${esc(c.desc)}</div><div class="row"><span class="case-res">${esc(c.result)}</span><span class="small" style="color:var(--navy);font-weight:600">Подробнее →</span></div></div>`;
            }).join("")}</div>
            ${filteredCases.length > visCases.length ? `<button type="button" class="btn btn-sm" onclick="S.coCasesLimit=(S.coCasesLimit||4)+4;render()">Показать ещё (${filteredCases.length - visCases.length})</button>` : ""}
          </section>`;
        })() : ""}

        ${((o.gallery || []).length || (o.presentations || []).length || (o.videos || []).length) ? `<section id="sec-co-media" class="card stack-sm">
          <div class="row"><h2>Документы и медиа</h2>${(o.gallery || []).length ? `<button type="button" class="btn btn-sm" onclick="openCompanyGalleryModal(${o.id})">Смотреть все фото (${o.gallery.length})</button>` : ""}</div>
          ${(o.gallery || []).length ? `<div class="gallery-grid">${o.gallery.slice(0, 4).map(g => g.img
            ? `<div class="gallery-tile" style="position:relative;padding:0;overflow:hidden;background:#0f172a;cursor:pointer" onclick="openCompanyGalleryModal(${o.id})"><img src="${esc(g.img)}" alt="${esc(g.title)}" style="width:100%;height:100%;object-fit:cover;display:block"><span style="position:absolute;left:0;right:0;bottom:0;padding:8px 10px;background:linear-gradient(180deg,transparent,rgba(15,23,42,.82));color:#fff;font-size:12px;font-weight:600;text-align:left">${esc(g.title)}</span></div>`
            : `<div class="gallery-tile" style="background:${g.palette};cursor:pointer" onclick="openCompanyGalleryModal(${o.id})">${esc(g.title)}</div>`).join("")}</div>` : ""}
          ${(o.presentations || []).map(p => `<div class="file-row"><div class="flex" style="min-width:0"><span class="badge b-info">${esc(RSO_RULES.fileExtBadge(p.name))}</span><b style="word-break:break-word">${esc(p.name)}</b><span class="small">${esc(p.size)}</span></div><button type="button" class="btn btn-sm" onclick="toast('Демо-режим: на стенде файл выдаётся по защищённой временной ссылке')">Скачать</button></div>`).join("")}
          ${(o.videos || []).map(v => `<div class="file-row"><div class="flex" style="min-width:0">${socBrandSvg(v.url)}<b style="word-break:break-word">${esc(v.title)}</b></div><a class="btn btn-sm" href="${esc(RSO_RULES.safeHref(v.url))}" target="_blank" rel="noopener">Смотреть ↗</a></div>`).join("")}
        </section>` : ""}

        ${(o.events || []).length ? `<section id="sec-co-events" class="card stack-sm">
          <h2>Мероприятия (${o.events.length})</h2>
          ${o.events.map(e => `<div class="ev-card" style="cursor:pointer" onclick="openCompanyEventModal(${o.id},'${esc(e.id)}')"><div class="ev-date">${esc(e.day)}<span>${esc(e.mon)}</span></div><div style="flex:1;min-width:0"><b>${esc(e.title)}</b><div class="small">${esc(e.city)} · ${esc(e.year)} · ${esc(e.role)}</div></div><span class="btn btn-sm">Подробнее</span></div>`).join("")}
        </section>` : ""}

        ${(o.news || []).length ? (() => {
          const lim = S.coNewsLimit || 3;
          const visNews = o.news.slice(0, lim);
          return `<section id="sec-co-news" class="card stack-sm">
          <h2>Новости компании (${o.news.length})</h2>
          ${visNews.map(n => `<article class="card-soft" style="display:flex;gap:14px;align-items:flex-start;flex-wrap:wrap">
            ${n.img ? `<img src="${esc(n.img)}" alt="${esc(n.title)}" style="width:168px;aspect-ratio:16/9;object-fit:cover;border-radius:10px;flex:0 0 168px;border:1px solid var(--line)">` : ""}
            <div style="flex:1;min-width:200px;display:grid;gap:4px">
              <div class="row"><b>${esc(n.title)}</b><span class="small">${esc(n.date)}</span></div>
              <div style="font-size:13.2px;color:#334155;line-height:1.45">${esc(n.text)}</div>
            </div>
          </article>`).join("")}
          ${o.news.length > visNews.length ? `<button type="button" class="btn btn-sm" onclick="S.coNewsLimit=(S.coNewsLimit||3)+4;render()">Показать ещё (${o.news.length - visNews.length})</button>` : ""}
        </section>`;
        })() : ""}

        <section id="sec-co-legal" class="card stack-sm">
          <h2>Об организации</h2>
          <div class="grid-2 legal-grid">
            <div>
              <div class="legal-row"><span class="muted">Юридическое название</span><b>${esc(o.legalName)}</b></div>
              <div class="legal-row"><span class="muted">ИНН</span><b class="num">${esc(o.inn)}</b></div>
              <div class="legal-row"><span class="muted">КПП / ОГРН</span><span class="num">${esc(o.kpp||"—")} / ${esc(o.ogrn||"—")}</span></div>
              <div class="legal-row"><span class="muted">Основана</span><span>${esc(o.foundedYear)} г.</span></div>
              <div class="legal-row"><span class="muted">Размер</span><span>${esc(o.size)}</span></div>
            </div>
            <div>
              <div class="legal-row"><span class="muted">Основной ОКВЭД</span><span>${esc(o.okved||"—")}</span></div>
              <div class="legal-row"><span class="muted">Юридический адрес</span><span>${esc(o.legalAddr||"—")}</span></div>
              <div class="legal-row"><span class="muted">Проверка данных ФНС</span><span>${o.fnsChecked ? `Подтверждена ${esc(o.fnsCheckedAt||"")}` : "Не проводилась"}</span></div>
              <div class="legal-row"><span class="muted">Возраст</span><span>${esc(o.age)}</span></div>
            </div>
          </div>
          <div class="small">Банковские реквизиты и служебный адрес уведомлений скрыты из публичного доступа.</div>
        </section>

        <section id="sec-co-reviews" class="card stack-sm">
          <div class="row">
            <h2>${avgScore ? `Отзывы · ★ ${avgScore}` : "Отзывы"}</h2>
            <span class="small">Отзывов: ${reviews.length}</span>
          </div>
          <div class="rate-inline">
            <span class="rate-inline-lbl">Ваша оценка</span>
            ${renderStarPickerHtml({ id: `co-inline-stars-${o.id}`, score: 0, onClickFn: `openCompanyRateModal(${o.id},__N__)` })}
          </div>
          ${reviews.length ? `<div class="grid-2">${reviews.map(r => `<div class="card-soft stack-sm" style="gap:4px"><div class="row"><b style="font-size:13px">${esc(r.author)}</b><span class="small">★ ${r.score} · ${esc(r.date)}</span></div>${r.org?`<div class="small">${esc(r.org)}</div>`:""}${r.text?`<div style="font-size:13px;color:#334155;line-height:1.45">${esc(r.text)}</div>`:`<div class="small" style="font-style:italic">Оценка без комментария</div>`}</div>`).join("")}</div>` : `<div class="small">Оценок пока нет — поставьте первую.</div>`}
        </section>
      </div>

      <aside class="col-1 stack">
        <section class="card stack-sm">
          <h3>Связаться с компанией</h3>
          ${!isGuest && pubTeam.length ? (() => {
            const expanded = !!S.coContactsTeamExpanded;
            const visTeam = expanded ? pubTeam : pubTeam.slice(0, 3);
            return `<div class="co-contact-list">${visTeam.map(t => {
              const tu = [S.user, ...(S.otherUsers||[])].find(p => p && (p.handle === t.handle || Number(p.id) === Number(t.userId)));
              const av = tu && tu.avatarData ? `<img class="avatar-xs" src="${esc(String(tu.avatarData).replace(/^\.\.\/img\//, "img/"))}" alt="${esc(t.name)}">` : `<div class="avatar-xs">${esc(t.name.slice(0,2).toUpperCase())}</div>`;
              const pos = t.jobTitle || t.role || "Сотрудник";
              const toVal = `${t.name} (${pos})`.replace(/'/g, "\\'");
              const personInner = `${av}<div style="min-width:0"><b>${esc(t.name)}</b><div class="small">${esc(pos)}</div></div>`;
              return `<div class="co-contact-person">${t.handle ? `<a href="#/people/${esc(t.handle)}" class="co-contact-main">${personInner}</a>` : `<div class="co-contact-main">${personInner}</div>`}<button type="button" class="btn btn-sm btn-primary" style="flex-shrink:0;padding:0 11px;height:30px;font-size:12px" onclick="openWriteCompanyInquiry(${o.id},'${toVal}')">Написать</button></div>`;
            }).join("")}</div>${pubTeam.length > 3 ? `<button type="button" class="btn btn-sm" style="width:100%" onclick="S.coContactsTeamExpanded=!S.coContactsTeamExpanded;render()">${expanded ? "Свернуть" : `Показать ещё (${pubTeam.length - 3})`}</button>` : ""}`;
          })() : isGuest ? `<div class="card-soft stack-sm" style="gap:6px"><div class="small">Прямые контакты сотрудников и отправка сообщений доступны после входа.</div><button type="button" class="btn btn-sm btn-primary" style="width:100%" onclick="S.pvRole='AUTH';saveState();render()">Войти (демо)</button></div>` : ""}
          <div style="border-top:1px solid var(--line);padding-top:8px">
            ${(o.phones||[]).map(p=>`<div class="fact-row"><span class="muted">${esc(p.label)}</span><a href="tel:${esc(p.val.replace(/[^+\d]/g,''))}"><b>${esc(p.val)}</b></a></div>`).join("")}
            ${o.pubEmail?`<div class="fact-row"><span class="muted">Почта</span><a href="mailto:${esc(o.pubEmail)}"><b>${esc(o.pubEmail)}</b></a></div>`:""}
            ${o.site?`<div class="fact-row"><span class="muted">Сайт</span><a href="${esc(RSO_RULES.safeHref(o.site))}" target="_blank" rel="noopener"><b>${esc(o.site.replace(/^https?:\/\//,""))} ↗</b></a></div>`:""}
            ${(o.addresses||[]).map(a=>`<div class="fact-row" style="flex-direction:column;gap:2px"><span class="muted">${esc(a.label)}</span><span>${esc(a.val)}</span></div>`).join("")}
          </div>
          ${(o.socials||[]).length ? `<div class="chips">${o.socials.map(s=>`<a class="soc-pill" href="${esc(RSO_RULES.socialHref(s.platform, s.url))}" target="_blank" rel="noopener" aria-label="${esc(s.label)}">${socBrandSvg(s.platform)}<span>${esc(s.label)}</span></a>`).join("")}</div>` : ""}
          <button type="button" class="btn btn-sm" style="width:100%" onclick="openReportIssueModal('Компания «${esc(o.name)}»','rusport.org/companies/${esc(o.slug||o.id)}')">Сообщить об ошибке</button>
          ${!canManage ? `<button type="button" class="btn btn-sm" style="width:100%" onclick="openCompanyAccessReqModal(${o.id})">Это моя компания · Запросить доступ</button>` : ""}
        </section>
        ${typeof renderProfilePromoWidgets === "function" ? renderProfilePromoWidgets(o.sportCodes || []) : ""}
      </aside>
    </div>

    ${(() => {
      const others = (S.companies || []).filter(c => c.id !== o.id && !c.deleted && !(S.deletedOrgIds||[]).includes(c.id));
      const myInd = o.niches || [], mySports = o.sports || [];
      const scored = others.map(c => {
        const commonInd = (c.niches || []).filter(x => myInd.includes(x));
        const commonSp = (c.sports || []).filter(x => mySports.includes(x));
        const reason = commonInd[0] ? commonInd[0] : commonSp[0] ? `Общий спорт: ${commonSp[0]}` : c.orgType;
        return { c, score: commonInd.length * 10 + commonSp.length, reason };
      }).sort((a, b) => b.score - a.score).slice(0, 3);
      if (!scored.length) return "";
      return `<section class="card stack-sm">
        <div class="row"><h2>Другие компании рынка</h2><a class="btn btn-sm" href="#/offers">Все предложения рынка →</a></div>
        <div class="rec-grid-3">
          ${scored.map(({ c, reason }) => {
            const lm = companyLogoMeta(c.id);
            return `<a href="#/companies/${c.id}" class="rec-company-card">
              <div class="rec-company-cover"><img src="${esc(c.coverImg || "img/cover-arena.jpg")}" alt="${esc(c.name)}"></div>
              <div class="rec-company-body">
                <div class="rec-company-logo" style="background:${lm.bg}"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${lm.svg}</svg></div>
                <div style="font-weight:700;font-size:15px;line-height:1.25">${esc(c.name)}</div>
                <div class="small">${esc(c.orgType)} · ${esc(c.city)}</div>
                <div class="small" style="color:#475569;line-height:1.35">${esc(c.shortSummary || "")}</div>
                <div class="row" style="margin-top:auto;padding-top:4px"><span class="rel-reason">${esc(reason)}</span><span class="small" style="color:var(--navy);font-weight:600">Открыть →</span></div>
              </div>
            </a>`;
          }).join("")}
        </div>
      </section>`;
    })()}

    ${(() => {
      const myInd = o.niches || [];
      const marketOffers = (S.user.offers || [])
        .filter(x => RSO_RULES.canViewOffer(x, "GUEST", 0, {}) && !(x.ownerType === "ORG" && Number(x.ownerOrgId) === Number(o.id)))
        .sort((a, b) => {
          const aHit = (a.segments || []).some(s => myInd.includes(s)) ? 1 : 0;
          const bHit = (b.segments || []).some(s => myInd.includes(s)) ? 1 : 0;
          return bHit - aHit || Number(!!(b.rsoBenefit && b.rsoBenefit.enabled)) - Number(!!(a.rsoBenefit && a.rsoBenefit.enabled));
        })
        .slice(0, 3);
      if (!marketOffers.length) return "";
      return `<section class="card stack-sm">
        <div class="row"><h2>Вам может быть интересно</h2><a class="btn btn-sm" href="#/offers">Все предложения →</a></div>
        <div class="rec-grid-3">
          ${marketOffers.map(x => {
            const km = RSO_RULES.OFFER_KIND_COPY[x.kind] || RSO_RULES.OFFER_KIND_COPY.service_product;
            const xm = x.media || {}, rb = (x.rsoBenefit && x.rsoBenefit.enabled) ? x.rsoBenefit : null;
            const showRb = rb && !isGuest;
            return `<a href="#/offers/${esc(x.id)}" class="cat-cross-card" style="${showRb?"border-color:#f59e0b":""}">
              <div class="cat-cross-thumb" style="background:${xm.photo?"#0f172a":km.grad}">
                ${xm.photo ? `<img src="${esc(xm.photo)}" alt="${esc(x.title)}">` : ""}
                <span class="badge" style="left:8px;top:8px;background:rgba(255,255,255,.94);color:#0f172a;font-size:10.5px">${esc(km.short)}</span>
                <span class="cat-cover-price" style="right:8px;bottom:8px;font-size:11.5px;padding:2px 8px">${esc(x.price)}</span>
              </div>
              <div class="cat-cross-card-body">
                <div class="small" style="font-weight:600;color:var(--navy)">${esc(x.ownerType==="ORG"?x.ownerOrgName:fullName(offerOwnerUser(x)))}</div>
                <div style="font-weight:700;font-size:14px;line-height:1.3;color:var(--ink)">${esc(x.title)}</div>
                <div class="small" style="margin-top:auto">${rb?`<span style="color:#b45309;font-weight:700">★ ${showRb?esc(rb.badge):"Условия РСО"}</span> · `:""}${esc(x.geo||"РФ")}</div>
              </div>
            </a>`;
          }).join("")}
        </div>
      </section>`;
    })()}
  </div>`;
}

const DEMO_COMPANIES_PUB = new Proxy({}, { get: (_, prop) => getCompanyById(prop), ownKeys: () => (S.companies||[]).map(c=>String(c.id)), getOwnPropertyDescriptor: () => ({ enumerable: true, configurable: true }) });
function renderCompanyPlaceholder() { return renderCompanyPage(101); }

function openCompanyCaseModal(orgId, idx) {
  const o = (S.companies || []).find(c => Number(c.id) === Number(orgId));
  const c = o && (o.cases || [])[idx];
  if (!c) return;
  const partner = c.partnerOrgId ? (S.companies || []).find(x => Number(x.id) === Number(c.partnerOrgId)) : null;
  openM(c.title || "Кейс", `
    <div class="stack-sm">
      <div class="row">
        <span class="badge b-navy">${partner ? `<a href="#/companies/${partner.id}" style="color:#fff" onclick="closeM()">${esc(partner.name)}</a>` : esc(c.client || o.name)}</span>
        <span class="small">${esc(c.year || "")}${c.confirmedPartner ? " · ✓ Подтверждён партнёром" : ""}</span>
      </div>
      <div style="font-size:14px;color:#1e293b;line-height:1.55">${esc(c.desc || "")}</div>
      ${c.result ? `<div class="card-soft" style="padding:10px 12px"><div class="small muted">Результат</div><b style="color:var(--navy)">${esc(c.result)}</b></div>` : ""}
    </div>
    <div class="flex"><button type="button" class="btn" onclick="closeM()">Закрыть</button></div>
  `);
}

function openCompanyGalleryModal(orgId) {
  const o = (S.companies || []).find(c => Number(c.id) === Number(orgId));
  const gal = (o && o.gallery) || [];
  if (!gal.length) return;
  openM(`Фотографии: ${o.name} (${gal.length})`, `
    <div class="gallery-grid" style="max-height:65vh;overflow:auto">${gal.map(g => g.img
      ? `<div class="gallery-tile" style="position:relative;padding:0;overflow:hidden;background:#0f172a"><img src="${esc(g.img)}" alt="${esc(g.title)}" style="width:100%;height:100%;object-fit:cover;display:block"><span style="position:absolute;left:0;right:0;bottom:0;padding:8px 10px;background:linear-gradient(180deg,transparent,rgba(15,23,42,.82));color:#fff;font-size:12px;font-weight:600;text-align:left">${esc(g.title)}</span></div>`
      : `<div class="gallery-tile" style="background:${g.palette}">${esc(g.title)}</div>`).join("")}</div>
    <div class="flex"><button type="button" class="btn" onclick="closeM()">Закрыть</button></div>
  `);
}

function openCompanyRequestOfferModal(orgId) {
  if (S.coRole === "GUEST") { toast("Войдите в аккаунт, чтобы запросить предложение"); return; }
  const o = (S.companies || []).find(c => Number(c.id) === Number(orgId));
  if (!o) return;
  const pts = window.RSO_D04 ? RSO_D04.byDict("PublicationType") : [];
  const allCities = [...(S.customCities||[]), ...((window.DICTS&&DICTS.cities)||[])];
  openM(`Запросить предложение: ${o.name}`, `
    <div class="stack-sm">
      <div class="field"><label>Что нужно от компании *</label><textarea id="cro-text" rows="3" placeholder="Опишите задачу, объём или вопрос…"></textarea></div>
      <div class="field"><label>Прикрепить файл / спецификацию</label><input id="cro-file" type="file" accept=".pdf,.doc,.docx,.xls,.xlsx,.png,.jpg"></div>
      <details class="rso-more"><summary class="small" style="cursor:pointer;font-weight:600;color:var(--navy)">Указать детали (тип, бюджет, срок, город)</summary>
        <div class="stack-sm" style="margin-top:8px">
          <div class="field"><label>Тип задачи</label><select id="cro-kind"><option value="">Не указывать</option>${pts.map(p=>`<option value="${esc(p.code)}">${esc(p.name)}</option>`).join("")}</select></div>
          <div class="grid-2">
            <div class="field"><label>Бюджет / ориентир</label><input id="cro-budget" placeholder="Например, до 300 000 ₽"></div>
            <div class="field"><label>Срок</label><input id="cro-deadline" type="date"></div>
          </div>
          <div class="field"><label>Город</label><input id="cro-city" list="cro-cities" placeholder="Начните вводить город…"><datalist id="cro-cities">${allCities.map(c=>`<option value="${esc(c.city)}">${esc(c.region)}</option>`).join("")}</datalist></div>
        </div>
      </details>
    </div>
    <div class="flex"><button type="button" class="btn btn-primary" onclick="submitCompanyRequestOffer(${o.id})">Отправить запрос</button><button type="button" class="btn" onclick="closeM()">Отмена</button></div>
  `);
  setTimeout(() => { const el = $("cro-text"); if (el) el.focus(); }, 20);
}
function submitCompanyRequestOffer(orgId) {
  const txt = ($("cro-text")?.value || "").trim();
  if (!txt) { toast("Опишите, что нужно от компании"); return; }
  const o = (S.companies || []).find(c => Number(c.id) === Number(orgId));
  closeM();
  toast(`Запрос на предложение отправлен в «${o ? o.name : "компанию"}»`);
}
function openCompanyAccessReqModal(orgId) {
  const o = (S.companies || []).find(c => Number(c.id) === Number(orgId)); if (!o) return;
  if ((S.pvRole || "AUTH") === "GUEST") {
    return openM("Войдите, чтобы запросить доступ", `<div class="stack-sm"><div class="notice notice-warn">Чтобы отправить запрос на присоединение к команде компании, войдите в аккаунт РСО.</div><div class="flex"><button type="button" class="btn btn-primary btn-sm" onclick="S.pvRole='AUTH';saveState();closeM();render()">Войти (демо)</button><button type="button" class="btn btn-sm" onclick="closeM()">Закрыть</button></div></div>`);
  }
  openM(`Запрос доступа: ${esc(o.name)}`, `<div class="stack-sm">
    <div class="notice notice-info" style="font-size:12.5px">Заявка отправится владельцу компании <b>${esc(o.name)}</b> (ИНН ${esc(o.inn||"—")}). После одобрения вы появитесь в команде и сможете управлять страницей.</div>
    <div class="field"><label for="car-jt">Ваша должность в компании *</label><input type="text" id="car-jt" maxlength="100" placeholder="Например: Коммерческий директор"></div>
    <div class="field"><label for="car-msg">Комментарий</label><textarea id="car-msg" rows="3" placeholder="Коротко поясните вашу роль и полномочия…"></textarea></div>
    <div class="flex"><button type="button" class="btn btn-primary btn-sm" onclick="submitCompanyAccessReq(${o.id})">Отправить заявку</button><button type="button" class="btn btn-sm" onclick="closeM()">Отмена</button></div>
  </div>`);
  setTimeout(() => { const el = $("car-jt"); if (el) el.focus(); }, 20);
}
function submitCompanyAccessReq(orgId) {
  const jt = ($("car-jt")?.value || "").trim();
  if (!jt) { toast("Укажите вашу должность в компании"); return; }
  const msg = ($("car-msg")?.value || "").trim() || "Прошу предоставить доступ к компании.";
  const o = (S.companies || []).find(c => Number(c.id) === Number(orgId)); if (!o) return;
  S.accessRequests = Array.isArray(S.accessRequests) ? S.accessRequests : [];
  S.accessRequests.unshift({ id: "ar" + Date.now(), orgId: o.id, orgName: o.name, inn: o.inn || "", jobTitle: jt, msg, date: "26.12.2026", status: "PENDING" });
  saveState(); closeM();
  toast(`Запрос доступа в «${o.name}» отправлен`);
}
