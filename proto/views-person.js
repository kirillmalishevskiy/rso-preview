// Public person page (/people/:handle): Offer + About visible together on the first screen
function allowComm(rule, role) {
  if (role === "OWNER") return true;
  if (rule === "NONE") return false;
  return role === "AUTH" || role === "MEMBER";
}

function renderPersonPage(embedded = false) {
  const u = S.user, role = S.pvRole, isOwner = role === "OWNER";
  const allOffers = u.offers.filter(o => o.status !== "DELETED" && (o.ownerType || "USER") === "USER" && (isOwner || o.status === "APPROVED"));
  const shownOffers = S.offerFilter === "ALL" ? allOffers : allOffers.filter(o => o.kind === S.offerFilter);
  const pubOffersCnt = u.offers.filter(o => o.status === "APPROVED" && (o.ownerType || "USER") === "USER").length;
  const pendCnt = u.offers.filter(o => o.status === "PENDING_REVIEW" && (o.ownerType || "USER") === "USER").length;
  const avg = u.reviews.length ? (u.reviews.reduce((s, r) => s + r.score, 0) / u.reviews.length).toFixed(1) : "—";
  const canMsg = allowComm(u.privacy.messages, role);
  const cMeta = [["telegram","Telegram"],["whatsapp","WhatsApp"],["email","Email"],["phone","Телефон"],["vk","ВКонтакте"],["max","MAX"],["site","Сайт"]];
  const visContacts = cMeta.filter(([k]) => u.contacts[k] && (isOwner || u.visContacts[k] === "PUBLIC"));

  return `
  <div class="stack">
    ${!embedded ? `
    <div class="row">
      <div class="small"><code>rusport.org/people/${esc(u.handle)}</code> · публичная страница человека · <a href="lk/index.html?tab=offers"><b>Перейти в ЛК</b></a></div>
      <div class="flex">
        <div class="role-bar" style="background:#e2e8f0">
          ${[["GUEST","Гость"],["AUTH","Участник"],["MEMBER","Член РСО"],["OWNER","Владелец"]].map(([k,l]) =>
            `<button type="button" style="color:${role===k?"var(--navy)":"#334155"};${role===k?"background:#fff":""}" class="${role===k?"active":""}" onclick="S.pvRole='${k}';saveState();render()">${l}</button>`
          ).join("")}
        </div>
        <button class="btn btn-sm" onclick="go('#/admin/users/4082')">В админку →</button>
      </div>
    </div>` : ""}

    <section class="p-hero">
      <div class="p-hero-top">
        <div class="flex" style="align-items:center;gap:16px">
          ${avatarHtml(u, "p-avatar")}
          <div style="display:grid;gap:5px">
            <div class="flex">
              <h1>${esc(fullName(u))}</h1>
              ${u.inCatalog ? `<span class="badge" style="background:rgba(255,255,255,.18);color:#fff">✓ В каталоге</span>` : `<span class="badge b-warn">Скрыт из каталога</span>`}
              ${u.isMember ? `<span class="badge" style="background:#fde68a;color:#78350f">Член РСО</span>` : ""}
              ${u.openToOffers ? `<span class="badge" style="background:#a7f3d0;color:#065f46">Открыт к предложениям</span>` : ""}
            </div>
            <div class="p-sub">${esc(u.occupation)}</div>
            <div class="p-sub" style="font-size:12.5px">
              ${geoInlineHtml(u.country, u.city, u.region, {sm:true})}
              ${u.companies[0] ? ` · ${esc(u.companies[0].role)}, <b>${esc(u.companies[0].name)}</b>` : ""}
            </div>
          </div>
        </div>
        <div class="flex">
          ${isOwner
            ? `<button class="btn btn-red" onclick="location.href='lk/index.html?tab=offers'">+ Добавить / править Offer</button>
               <button class="btn" onclick="location.href='lk/index.html'">Редактировать профиль</button>`
            : `<button class="btn btn-red" onclick="${canMsg ? "toast('Открыт чат с пользователем')" : "toast('Доступно после входа')"}" ${!canMsg && role!=="GUEST" ? "disabled" : ""}>${canMsg ? "Связаться" : role==="GUEST" ? "Войдите, чтобы написать" : "Сообщения закрыты"}</button>`}
        </div>
      </div>
      <div class="p-stats">
        <div class="p-stat"><b class="num">${pubOffersCnt}</b>предложений Offer${isOwner && pendCnt ? ` (+${pendCnt} на модерации)` : ""}</div>
        <div class="p-stat"><b class="num">${u.companies.length}</b>компаний</div>
        <div class="p-stat"><b class="num">★ ${avg}</b>отзывов: ${u.reviews.length}</div>
        <div class="p-stat">В РСО с ${esc(u.joinedAt)}</div>
      </div>
    </section>

    <div class="grid-person">
      <section class="card stack" id="sec-offers">
        <div class="row">
          <div>
            <h2>Что предлагаю / Чем могу помочь <span class="badge b-navy num">${shownOffers.length}</span></h2>
            <div class="small">Главный блок страницы — единая витрина <code>Offer</code> вместо старого «Таланта».</div>
          </div>
          ${isOwner ? `<button class="btn btn-sm btn-primary" onclick="location.href='lk/index.html?tab=offers'">Управлять в ЛК ↗</button>` : ""}
        </div>

        <div class="chips">
          ${[["ALL","Все"],["expert_offer","Экспертиза"],["sponsor_inventory","Спонсорство"],["project_initiative","Проекты"]].map(([k,l]) =>
            `<button type="button" class="chip chip-btn ${S.offerFilter===k?"active":""}" onclick="S.offerFilter='${k}';saveState();render()">${l}</button>`
          ).join("")}
        </div>

        ${shownOffers.length ? shownOffers.map(o => {
          const km = OFFER_DICTS.offerKindMeta[o.kind];
          return `<article class="offer-card ${km.cls} ${o.status==="PENDING_REVIEW"?"is-pending":o.status==="REJECTED"?"is-rejected":""}">
            <div class="row">
              <div class="flex">
                <span class="badge ${km.badge}">${esc(km.lbl)}</span>
                <span class="badge">${esc(o.format)}</span>
                ${o.status !== "APPROVED" ? offerStatusBadge(o.status) : ""}
              </div>
              <span class="offer-price num">${esc(o.price)}</span>
            </div>
            <div><b style="font-size:15px">${esc(o.title)}</b><div class="muted" style="font-size:13px;margin-top:3px">${esc(o.desc)}</div></div>
            ${o.rejectReason ? `<div class="notice notice-err">Причина отклонения: ${esc(o.rejectReason)}</div>` : ""}
            ${o.kpis && o.kpis.length ? `<div class="offer-kpis">${o.kpis.map(([v,l]) => `<span><b class="num">${esc(v)}</b>${esc(l)}</span>`).join("")}</div>` : ""}
            <div class="row">
              <div class="chips">
                <span class="badge">📍 ${esc(o.mode)}</span>
                ${(o.audience || []).slice(0,2).map(a => `<span class="badge">Для: ${esc(a)}</span>`).join("")}
                ${(o.media && o.media.videoUrl) ? `<span class="badge b-info">Видео</span>` : ""}
                ${(o.media && o.media.docName) ? `<span class="badge">Файл: ${esc(o.media.docName)}</span>` : ""}
                ${o.restrictions && !o.restrictions.includes("Без ограничений") ? `<span class="badge b-warn">Не беру: ${esc(o.restrictions.join(", "))}</span>` : ""}
              </div>
              <button class="btn btn-sm btn-primary" onclick="openOfferInquiryModal('${esc(o.id)}')">${esc(km.cta)}</button>
            </div>
          </article>`;
        }).join("") : `<div class="notice">Опубликованных предложений по выбранному фильтру пока нет.</div>`}
      </section>

      <aside class="stack">
        <section class="card stack-sm" id="sec-about">
          <div class="row"><h3>О себе и компетенции</h3>${isOwner ? `<button class="btn btn-sm" onclick="location.href='lk/index.html'">Править</button>` : ""}</div>
          <p style="margin:0;font-size:13.4px;color:#1e293b">${esc(u.about)}</p>
          <div><div class="small" style="font-weight:700;margin-bottom:4px">Специализации</div><div class="chips">${u.specs.map(x => `<span class="badge b-info">${esc(x)}</span>`).join("")}</div></div>
          <div><div class="small" style="font-weight:700;margin-bottom:4px">Отрасли и виды спорта</div><div class="chips">${u.niches.concat(u.sports).slice(0,6).map(x => `<span class="badge">${esc(x)}</span>`).join("")}</div></div>
        </section>

        <section class="card stack-sm">
          <h3>Контакты и соцсети</h3>
          ${visContacts.length ? visContacts.map(([k,l]) => `<div class="contact-row"><span class="small">${l}</span><b style="font-size:12.5px">${esc(u.contacts[k])}</b></div>`).join("") : `<div class="small">Контакты скрыты настройками приватности.</div>`}
          <div class="small">Email и телефон входа никогда не публикуются без явного согласия.</div>
        </section>

        <section class="card stack-sm">
          <h3>Компании (${u.companies.length})</h3>
          ${u.companies.map(c => `<div class="comp-mini"><div><b>${esc(c.name)}</b><div class="small">${esc(c.role)} · ${esc(c.city)}</div></div><span class="badge">${esc(c.orgType)}</span></div>`).join("")}
        </section>

        <section class="card stack-sm">
          <div class="row"><h3>Репутация · ★ ${avg}</h3><span class="small">Отзывов: ${u.reviews.length}</span></div>
          ${u.reviews.map(r => `<div class="card-soft"><div class="row"><b>${esc(r.author)}</b><span class="small">★ ${r.score} · ${esc(r.date)}</span></div><div class="small">${esc(r.org)}</div><div style="font-size:12.8px;margin-top:4px">${esc(r.text)}</div></div>`).join("")}
        </section>
      </aside>
    </div>
  </div>`;
}
