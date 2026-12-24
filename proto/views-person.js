// Public person page (/people/:handle) with clean 2/3 + 1/3 layout
function allowComm(rule, role) {
  if (role === "OWNER") return true;
  if (rule === "NONE") return false;
  return role === "AUTH" || role === "MEMBER";
}

function socBrandSvg(label) {
  const k = String(label || "").toLowerCase();
  if (k.includes("rutube")) return `<span class="soc-ico" style="background:#00a8e8"><svg width="11" height="11" viewBox="0 0 24 24" fill="#fff"><path d="M5 4h9.5c3 0 5 1.8 5 4.7 0 2.1-1.1 3.7-3.1 4.4L20 20h-4.4l-3.1-6.2H9V20H5V4Zm4 3.4v3.4h4.8c1.1 0 1.8-.6 1.8-1.7s-.7-1.7-1.8-1.7H9Z"/></svg></span>`;
  if (k.includes("vk видео") || k.includes("вк видео") || k.includes("vkvideo")) return `<span class="soc-ico" style="background:#0077ff"><svg width="11" height="11" viewBox="0 0 24 24" fill="#fff"><polygon points="8,5 19,12 8,19"/></svg></span>`;
  if (k.includes("вконтакте") || k === "vk") return `<span class="soc-ico" style="background:#0077ff"><svg width="11" height="11" viewBox="0 0 24 24" fill="#fff"><path d="M3 7h3.2c.2 3.8 1.8 5.5 3.2 5.9V7h3v3.3c1.3-.1 2.7-1.7 3.2-3.3h3c-.4 2-1.9 3.6-3 4.3 1.1.5 2.7 1.8 3.4 4.7h-3.3c-.7-2.2-2.4-3.8-4.3-4v4h-.4C5.7 16 3.2 12.2 3 7Z"/></svg></span>`;
  if (k.includes("telegram")) return `<span class="soc-ico" style="background:#26a5e4"><svg width="11" height="11" viewBox="0 0 24 24" fill="#fff"><path d="m20.5 4.6-16 6.2c-1.1.4-1.1 1.1-.2 1.3l4.1 1.3 9.5-6c.5-.3.9-.1.5.2l-7.7 7-.3 4.2c.4 0 .6-.2.9-.4l2.1-2 4.3 3.2c.8.4 1.4.2 1.6-.8l2.8-13.2c.3-1.1-.4-1.6-1.6-1Z"/></svg></span>`;
  if (k.includes("whatsapp")) return `<span class="soc-ico" style="background:#25d366"><svg width="11" height="11" viewBox="0 0 24 24" fill="#fff"><path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.7-1.2A9 9 0 1 0 12 3Zm4.8 12.7c-.2.6-1.2 1.1-1.7 1.2-.5 0-1 .1-3.3-.8-2.8-1.1-4.5-3.9-4.7-4.1-.1-.2-1.1-1.5-1.1-2.8s.7-2 1-2.2c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.4l.8 2c.1.2.1.4 0 .5l-.4.5-.3.4c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.7-.1l.6-.7c.2-.2.4-.2.6-.1l1.9.9c.3.1.4.2.5.4 0 .2 0 .7-.2 1.3Z"/></svg></span>`;
  if (k.includes("max")) return `<span class="soc-ico" style="background:#5b21b6;font-size:8px;font-weight:800">M</span>`;
  return `<span class="soc-ico" style="background:#334155"><svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4"><path d="M10 13a5 5 0 0 0 7.1 0l2.8-2.8a5 5 0 0 0-7.1-7.1L11.3 4.6"/><path d="M14 11a5 5 0 0 0-7.1 0l-2.8 2.8a5 5 0 0 0 7.1 7.1l1.5-1.5"/></svg></span>`;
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
            return `<article class="cat-card cat-card-link" onclick="go('#/offers/${esc(o.id)}')">
              <div class="cat-cover" style="height:108px;background:${m.photo?"#0f172a":km.grad}">
                ${m.photo ? `<img src="${esc(m.photo)}" alt="">` : `<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,.92)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${km.svg}</svg>`}
                <span class="cat-cover-kind badge" style="background:rgba(255,255,255,.94);color:#0f172a">${esc(km.lbl)}</span>
                <span class="cat-cover-price">${esc(o.price)}</span>
              </div>
              <div class="cat-body">
                <div class="cat-title">${esc(o.title)}</div>
                <div class="cat-desc">${esc(o.desc)}</div>
              </div>
              <div class="cat-foot"><span class="small">${esc(o.format)}</span><button class="btn btn-sm btn-primary" onclick="event.stopPropagation();openOfferInquiryModal('${esc(o.id)}')">Запросить</button></div>
            </article>`;
          }).join("")}</div>` : `<div class="notice">Опубликованных предложений пока нет.</div>`}
        </section>

        ${userReqs.length ? `<section class="card stack-sm">
          <div class="row"><h2>Запросы (${userReqs.length})</h2>${isOwner ? `<a class="btn btn-sm" href="lk/index.html?tab=requests">Управлять</a>` : ""}</div>
          ${userReqs.map(r => `<div class="comp-mini" style="cursor:pointer" onclick="go('#/requests/${esc(r.id)}')"><div><b>${esc(r.title)}</b><div class="small">${esc(r.budget)} · ${esc(r.deadline||"")}</div></div><button class="btn btn-sm btn-primary" onclick="event.stopPropagation();go('#/requests/${esc(r.id)}')">Открыть</button></div>`).join("")}
        </section>` : ""}

        <section class="card stack-sm">
          <div class="row"><h2>Репутация · ★ ${avg}</h2><span class="small">Отзывов: ${u.reviews.length}</span></div>
          <div class="case-grid">${u.reviews.map(r => `<div class="case-card"><div class="row"><b>${esc(r.author)}</b><span class="small">★ ${r.score} · ${esc(r.date)}</span></div><div class="small">${esc(r.org)}</div><div style="font-size:13px">${esc(r.text)}</div></div>`).join("")}</div>
        </section>
      </div>

      <aside class="col-1 stack">
        <section class="card stack-sm">
          <h3>Контакты и соцсети</h3>
          ${visContacts.length ? visContacts.map(([k,l]) => `<div class="fact-row"><span class="muted flex" style="gap:6px">${socBrandSvg(l)}<span>${l}</span></span><b style="font-size:12.5px">${esc(u.contacts[k])}</b></div>`).join("") : `<div class="small">Контакты скрыты.</div>`}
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
