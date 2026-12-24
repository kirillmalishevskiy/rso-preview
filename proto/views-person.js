// Public person page (/people/:handle) with clean 2/3 + 1/3 layout
function allowComm(rule, role) {
  if (role === "OWNER") return true;
  if (rule === "NONE") return false;
  return role === "AUTH" || role === "MEMBER";
}

function renderPersonPage(embedded = false) {
  const u = S.user, role = S.pvRole, isOwner = role === "OWNER";
  const allOffers = u.offers.filter(o => o.status === "APPROVED" && (o.ownerType || "USER") === "USER");
  const shownOffers = S.offerFilter === "ALL" ? allOffers : allOffers.filter(o => o.kind === S.offerFilter);
  const userReqs = (Array.isArray(u.requests) ? u.requests : []).filter(r => r.status === "APPROVED" && (r.ownerType || "USER") === "USER");
  const avg = u.reviews.length ? (u.reviews.reduce((s, r) => s + r.score, 0) / u.reviews.length).toFixed(1) : "—";
  const canMsg = allowComm(u.privacy.messages, role);
  const cMeta = [["telegram","Telegram"],["whatsapp","WhatsApp"],["email","Email"],["phone","Телефон"],["vk","ВКонтакте"],["max","MAX"],["site","Сайт"]];
  const visContacts = cMeta.filter(([k]) => u.contacts[k] && (isOwner || u.visContacts[k] === "PUBLIC"));

  return `
  <div class="stack">
    ${!embedded ? `
    <div class="row">
      <div class="small"><code>rusport.org/people/${esc(u.handle)}</code> · публичная страница человека</div>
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
              ${u.isMember ? `<span class="badge" style="background:#fde68a;color:#78350f">Член РСО</span>` : ""}
              ${u.openToOffers ? `<span class="badge" style="background:#a7f3d0;color:#065f46">Открыт к предложениям</span>` : ""}
            </div>
            <div class="p-sub">${esc(u.occupation)}</div>
            <div class="p-sub" style="font-size:12.5px">
              ${geoInlineHtml(u.country, u.city, u.region, {sm:true})}
              ${u.companies[0] ? ` · ${esc(u.companies[0].role)}, <a href="#/companies/${u.companies[0].id}" style="color:#fff;text-decoration:underline">${esc(u.companies[0].name)}</a>` : ""}
            </div>
          </div>
        </div>
        <div class="flex">
          ${isOwner
            ? `<button class="btn btn-red" onclick="location.href='lk/index.html'">Редактировать в ЛК</button>`
            : `<button class="btn btn-red" onclick="${canMsg ? "toast('Открыт чат')" : "toast('Войдите, чтобы написать')"}" ${!canMsg && role!=="GUEST" ? "disabled" : ""}>${canMsg ? "Связаться" : role==="GUEST" ? "Войдите, чтобы написать" : "Сообщения закрыты"}</button>`}
        </div>
      </div>
    </section>

    <div class="grid-thirds">
      <div class="col-2 stack">
        <section class="card stack-sm">
          <div class="row"><h2>О себе</h2>${isOwner ? `<button class="btn btn-sm" onclick="location.href='lk/index.html'">Править</button>` : ""}</div>
          <p style="margin:0;font-size:14px;color:#1e293b;line-height:1.55">${esc(u.about)}</p>
          <div class="fact-row"><span class="muted">Специализации</span><div class="chips" style="justify-content:flex-end">${u.specs.map(x => `<span class="badge b-info">${esc(x)}</span>`).join("")}</div></div>
          <div class="fact-row"><span class="muted">Отрасли</span><div class="chips" style="justify-content:flex-end">${u.niches.map(x => `<span class="badge">${esc(x)}</span>`).join("")}</div></div>
          <div class="fact-row"><span class="muted">Виды спорта</span><div class="chips" style="justify-content:flex-end">${u.sports.map(x => `<span class="badge b-ok">${esc(x)}</span>`).join("")}</div></div>
        </section>

        <section class="card stack-sm">
          <div class="row">
            <h2>Предложения (${shownOffers.length})</h2>
            <div class="flex">
              <div class="chips">${[["ALL","Все"],["expert_offer","Экспертиза"],["sponsor_inventory","Спонсорство"],["project_initiative","Проекты"]].map(([k,l]) => `<button type="button" class="chip chip-btn ${S.offerFilter===k?"active":""}" onclick="S.offerFilter='${k}';saveState();render()">${l}</button>`).join("")}</div>
              ${isOwner ? `<button class="btn btn-sm btn-primary" onclick="location.href='lk/index.html?tab=offers'">+ Добавить</button>` : ""}
            </div>
          </div>
          ${shownOffers.length ? `<div class="case-grid">${shownOffers.map(o => {
            const km = (typeof CAT_OFFER_META !== "undefined" && CAT_OFFER_META[o.kind]) || { lbl: o.kind, badge: "b-info", grad: "linear-gradient(135deg,#12367c,#3b82f6)", svg: "" };
            const m = o.media || {};
            return `<article class="cat-card">
              <div class="cat-cover" style="height:108px;background:${m.photo?"#0f172a":km.grad}">
                ${m.photo ? `<img src="${esc(m.photo)}" alt="">` : `<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,.92)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${km.svg}</svg>`}
                <span class="cat-cover-kind badge" style="background:rgba(255,255,255,.94);color:#0f172a">${esc(km.lbl)}</span>
                <span class="cat-cover-price">${esc(o.price)}</span>
              </div>
              <div class="cat-body">
                <div class="cat-title">${esc(o.title)}</div>
                <div class="cat-desc">${esc(o.desc)}</div>
              </div>
              <div class="cat-foot"><span class="small">${esc(o.format)}</span><button class="btn btn-sm btn-primary" onclick="openOfferInquiryModal('${esc(o.id)}')">Запросить</button></div>
            </article>`;
          }).join("")}</div>` : `<div class="notice">Опубликованных предложений пока нет.</div>`}
        </section>

        ${userReqs.length ? `<section class="card stack-sm">
          <div class="row"><h2>Запросы (${userReqs.length})</h2>${isOwner ? `<a class="btn btn-sm" href="lk/index.html?tab=requests">Управлять</a>` : ""}</div>
          ${userReqs.map(r => `<div class="comp-mini"><div><b>${esc(r.title)}</b><div class="small">${esc(r.budget)} · ${esc(r.deadline||"")}</div></div><button class="btn btn-sm btn-primary" onclick="toast('Отклик отправлен')">Откликнуться</button></div>`).join("")}
        </section>` : ""}

        <section class="card stack-sm">
          <div class="row"><h2>Репутация · ★ ${avg}</h2><span class="small">Отзывов: ${u.reviews.length}</span></div>
          <div class="case-grid">${u.reviews.map(r => `<div class="case-card"><div class="row"><b>${esc(r.author)}</b><span class="small">★ ${r.score} · ${esc(r.date)}</span></div><div class="small">${esc(r.org)}</div><div style="font-size:13px">${esc(r.text)}</div></div>`).join("")}</div>
        </section>
      </div>

      <aside class="col-1 stack">
        <section class="card stack-sm">
          <h3>Контакты и соцсети</h3>
          ${visContacts.length ? visContacts.map(([k,l]) => `<div class="fact-row"><span class="muted">${l}</span><b style="font-size:12.5px">${esc(u.contacts[k])}</b></div>`).join("") : `<div class="small">Контакты скрыты.</div>`}
        </section>

        <section class="card stack-sm">
          <h3>Компании (${u.companies.length})</h3>
          ${u.companies.map(c => `<a href="#/companies/${c.id}" class="comp-mini" style="color:var(--ink)"><div><b>${esc(c.name)}</b><div class="small">${esc(c.role)} · ${esc(c.city)}</div></div><span class="badge">${esc(c.orgType)}</span></a>`).join("")}
        </section>

        <section class="card stack-sm">
          <h3>Сводка</h3>
          <div class="fact-row"><span class="muted">Предложений</span><b class="num">${allOffers.length}</b></div>
          <div class="fact-row"><span class="muted">Компаний</span><b class="num">${u.companies.length}</b></div>
          <div class="fact-row"><span class="muted">Отзывов</span><b class="num">${u.reviews.length}</b></div>
          <div class="fact-row"><span class="muted">На платформе с</span><span>${esc(u.joinedAt)}</span></div>
        </section>
      </aside>
    </div>
  </div>`;
}
