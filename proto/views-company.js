// Full public Company page (/companies/:id) in clean 2/3 + 1/3 layout
const DEMO_COMPANIES_PUB = {
  101: {
    id: 101, name: "Арена Про", legalName: "ООО «Арена Про»", orgType: "Стадион / арена / объект",
    inn: "7701234567", foundedYear: "2018", age: "Давно в бизнесе (5+ лет)", size: "51–200 сотрудников",
    country: "Россия", city: "Москва", region: "г. Москва", fnsChecked: true,
    shortSummary: "Современный многофункциональный ледовый комплекс для матчей, форумов и коммерческих активаций",
    desc: "Управляем ледовой ареной вместимостью 7 500 зрителей: принимаем матчи профессиональных и любительских лиг, отраслевые форумы, концерты и B2B-мероприятия. Помогаем брендам запускать спонсорские интеграции под ключ.",
    niches: ["Управление и эксплуатация объектов", "Маркетинг, реклама и спонсорство"],
    specs: ["Спонсорство и фандрайзинг", "Развитие бизнеса и партнёрств"],
    sports: ["Хоккей", "Фигурное катание", "Все виды спорта"],
    phones: [{ label: "Приёмная", val: "+7 495 111-22-33" }, { label: "Спонсорство", val: "+7 495 111-22-44" }],
    pubEmail: "info@arena-pro.demo", site: "https://arena-pro.demo",
    addresses: [{ label: "Главная арена", val: "Москва, ул. Спортивная, д. 1" }, { label: "Офис продаж", val: "Москва, Пресненская наб., д. 8" }],
    socials: [["Telegram", "t.me/arenapro"], ["ВКонтакте", "vk.com/arenapro"], ["VK Видео", "vkvideo.ru/@arenapro"], ["Rutube", "rutube.ru/arenapro"]],
    cases: [
      { title: "Годовое спонсорское партнёрство с банком", client: "ПАО «СпортБанк»", year: "2026", desc: "Полный пакет на бортах, LED-кубе и в билетной системе на 48 матчах сезона.", result: "+34% к спонсорской выручке" },
      { title: "Зимний бизнес-форум на ледовой площадке", client: "Лига Регион", year: "2026", desc: "Трансформация арены в деловую площадку на 1 200 участников за 18 часов.", result: "1 200+ гостей · 96% NPS" }
    ],
    presentations: [{ name: "Презентация_АренаПро_2027.pdf", size: "4.2 МБ" }, { name: "Медиакит_борта_LED.pptx", size: "8.7 МБ" }],
    videos: [{ title: "Обзор ледовой арены и VIP-лож", url: "https://rutube.ru/video/demo-company" }, { title: "Кейс трансформации под форум", url: "https://vkvideo.ru/video-demo" }],
    events: [
      { day: "18", mon: "мар", year: "2027", title: "Отраслевой форум «СпортБизнес 2027»", city: "Москва", role: "Площадка и партнёр" },
      { day: "05", mon: "апр", year: "2027", title: "Финал корпоративного кубка по хоккею", city: "Москва", role: "Организатор" }
    ],
    team: [
      { name: "Алексей Соколов", handle: "a_sokolov", jobTitle: "Директор по развитию", role: "Владелец" },
      { name: "Дарья Крылова", handle: "d_krylova", jobTitle: "Руководитель спонсорства", role: "Администратор" }
    ]
  },
  102: {
    id: 102, name: "СпортТех Сенсор", legalName: "ООО «СпортТех Сенсор»", orgType: "IT-компания / платформа",
    inn: "7804567890", foundedYear: "2021", age: "Молодая компания (3–5 лет)", size: "11–50 сотрудников",
    country: "Россия", city: "Санкт-Петербург", region: "г. Санкт-Петербург", fnsChecked: true,
    shortSummary: "Телеметрия, трекинг нагрузки и аналитика травматизма для клубов и академий",
    desc: "Разрабатываем носимые датчики и облачную платформу для тренерских штабов: контроль интенсивности, восстановление игроков и единый кабинет команды.",
    niches: ["Спортивные технологии и IT"], specs: ["IT, разработка и продукт", "Спортивная аналитика"], sports: ["Футбол", "Хоккей", "Баскетбол"],
    phones: [{ label: "Продажи", val: "+7 812 333-44-55" }], pubEmail: "hello@sporttech.demo", site: "https://sporttech.demo",
    addresses: [{ label: "Офис R&D", val: "Санкт-Петербург, Лиговский пр., д. 50" }],
    socials: [["Telegram", "t.me/sporttech_sensor"], ["Rutube", "rutube.ru/sporttech"]],
    cases: [{ title: "Внедрение в 4 хоккейных академиях", client: "Академия Северо-Запад", year: "2026", desc: "Подключили 140 спортсменов и тренеров к дашборду нагрузки.", result: "-22% мышечных травм" }],
    presentations: [{ name: "Техспецификация_SaaS.pdf", size: "1.9 МБ" }],
    videos: [{ title: "Демо платформы за 3 минуты", url: "https://rutube.ru/video/demo-saas" }],
    events: [{ day: "24", mon: "мая", year: "2027", title: "Демо-день SportTech Lab", city: "Санкт-Петербург", role: "Организатор" }],
    team: [{ name: "Алексей Соколов", handle: "a_sokolov", jobTitle: "Советник", role: "Администратор" }]
  }
};

function renderCompanyPage(idRaw) {
  const cid = Number(idRaw) || 101;
  const o = DEMO_COMPANIES_PUB[cid] || DEMO_COMPANIES_PUB[101];
  const orgOffers = S.user.offers.filter(x => x.ownerType === "ORG" && x.status === "APPROVED" && (x.ownerOrgId === o.id || x.ownerOrgName === o.name));
  const orgReqs = (Array.isArray(S.user.requests) ? S.user.requests : []).filter(r => r.ownerType === "ORG" && r.status === "APPROVED" && (r.ownerOrgId === o.id || r.ownerOrgName === o.name));

  return `<div class="stack">
    <div class="row">
      <div class="small"><code>b2b.rusport.org/companies/${o.id}</code> · публичная страница компании</div>
      <div class="flex">
        <div class="chips">${Object.values(DEMO_COMPANIES_PUB).map(c=>`<button class="chip chip-btn ${c.id===o.id?"active":""}" onclick="go('#/companies/${c.id}')">${esc(c.name)}</button>`).join("")}</div>
        <button class="btn btn-sm" onclick="location.href='lk/index.html?tab=companies'">Править в ЛК</button>
      </div>
    </div>

    <section class="p-hero">
      <div class="p-hero-top">
        <div class="flex" style="align-items:center;gap:16px">
          <div class="p-avatar" style="background:rgba(255,255,255,.16)">${esc(o.name.slice(0,2).toUpperCase())}</div>
          <div style="display:grid;gap:5px">
            <div class="flex"><h1>${esc(o.name)}</h1><span class="badge" style="background:rgba(255,255,255,.2);color:#fff">${esc(o.orgType)}</span>${o.fnsChecked?`<span class="badge" style="background:#a7f3d0;color:#065f46">ФНС ✓</span>`:""}</div>
            <div class="p-sub">${esc(o.shortSummary)}</div>
            <div class="p-sub" style="font-size:12.5px">${geoInlineHtml(o.country, o.city, o.region, {sm:true})} · ${esc(o.legalName)}</div>
          </div>
        </div>
        <div class="flex"><button class="btn btn-red" onclick="toast('Открыт диалог с представителем компании')">Связаться</button></div>
      </div>
    </section>

    <div class="grid-thirds">
      <div class="col-2 stack">
        <section class="card stack-sm">
          <div class="row"><h2>Предложения компании (${orgOffers.length})</h2><a class="btn btn-sm" href="#/offers">Все предложения ↗</a></div>
          ${orgOffers.length ? `<div class="case-grid">${orgOffers.map(x => {
            const km = (typeof CAT_OFFER_META !== "undefined" && CAT_OFFER_META[x.kind]) || { lbl: x.kind, grad: "linear-gradient(135deg,#12367c,#3b82f6)", svg: "" };
            return `<article class="cat-card cat-card-link" onclick="go('#/offers/${esc(x.id)}')">
              <div class="cat-cover" style="height:108px;background:${km.grad}"><svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,.92)" stroke-width="1.8">${km.svg}</svg><span class="cat-cover-kind badge" style="background:#fff;color:#0f172a">${esc(km.lbl)}</span><span class="cat-cover-price">${esc(x.price)}</span></div>
              <div class="cat-body"><div class="cat-title">${esc(x.title)}</div><div class="cat-desc">${esc(x.desc)}</div></div>
              <div class="cat-foot"><span class="small">${esc(x.format)}</span><button class="btn btn-sm btn-primary" onclick="event.stopPropagation();openOfferInquiryModal('${esc(x.id)}')">Запросить КП</button></div>
            </article>`;
          }).join("")}</div>` : `<div class="small">Опубликованных предложений пока нет.</div>`}
        </section>

        <section class="card stack-sm">
          <div class="row"><h2>Запросы и тендеры (${orgReqs.length})</h2><a class="btn btn-sm" href="#/requests">Все запросы ↗</a></div>
          ${orgReqs.length ? orgReqs.map(r => {
            const rm = (typeof CAT_REQ_META !== "undefined" && CAT_REQ_META[r.reqType]) || { lbl: "Закупка", badge: "b-navy", color: "#12367c", grad: "linear-gradient(135deg,#12367c,#3b82f6)", svg: "" };
            return `<article class="req-item cat-card-link" style="border-left-color:${rm.color};box-shadow:none" onclick="go('#/requests/${esc(r.id)}')">
              <div class="req-cover" style="width:86px;height:66px;flex:0 0 86px;background:${rm.grad}"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,.94)" stroke-width="1.8">${rm.svg}</svg></div>
              <div style="flex:1;min-width:0;display:grid;gap:4px">
                <div class="row"><span class="badge ${rm.badge}">${esc(rm.lbl)}</span><b class="offer-price num">${esc(r.budget)}</b></div>
                <div style="font-weight:700">${esc(r.title)}</div>
                <div class="row"><span class="small">Откликов: ${r.responsesCnt||0} · ${esc(r.deadline||"")}</span><button class="btn btn-sm btn-primary" onclick="event.stopPropagation();go('#/requests/${esc(r.id)}')">Открыть →</button></div>
              </div>
            </article>`;
          }).join("") : `<div class="small">Активных запросов сейчас нет.</div>`}
        </section>

        <section class="card stack-sm">
          <h2>О компании и деятельность</h2>
          <p style="margin:0;font-size:14px;color:#1e293b;line-height:1.55">${esc(o.desc)}</p>
          <div class="fact-row"><span class="muted">Отрасли</span><div class="chips" style="justify-content:flex-end">${o.niches.map(x=>`<span class="badge">${esc(x)}</span>`).join("")}</div></div>
          <div class="fact-row"><span class="muted">Специализации</span><div class="chips" style="justify-content:flex-end">${o.specs.map(x=>`<span class="badge b-info">${esc(x)}</span>`).join("")}</div></div>
          <div class="fact-row"><span class="muted">Виды спорта</span><div class="chips" style="justify-content:flex-end">${o.sports.map(x=>`<span class="badge b-ok">${esc(x)}</span>`).join("")}</div></div>
        </section>

        <section class="card stack-sm">
          <h2>Медиа и документы</h2>
          <div class="gallery-grid">
            ${["Ледовая чаша и трибуны", "VIP-ложа и медиазона", "Конференц-зал форума"].map((lbl,i)=>`<div class="gallery-tile" style="background:linear-gradient(135deg,${["#12367c","#1e3a8a","#0f766e"][i]},${["#3b82f6","#6366f1","#34d399"][i]});color:#fff;display:flex;align-items:end;padding:9px 11px;font-size:12px;font-weight:700">${lbl}</div>`).join("")}
          </div>
          ${o.presentations.map(p=>{const ext=(p.name.split(".").pop()||"DOC").toUpperCase();return `<div class="file-row"><div class="flex"><span class="badge b-info">${esc(ext)}</span><b>${esc(p.name)}</b><span class="small">${esc(p.size)}</span></div><button class="btn btn-sm" onclick="toast('Скачивание презентации (демо)')">Скачать</button></div>`;}).join("")}
          ${o.videos.map(v=>`<div class="file-row"><div class="flex">${socBrandSvg(v.url)}<b>${esc(v.title)}</b></div><a class="btn btn-sm" href="${esc(v.url)}" target="_blank" rel="noopener">Смотреть ↗</a></div>`).join("")}
        </section>

        <section class="card stack-sm">
          <h2>Портфолио</h2>
          <div class="case-grid">${o.cases.map(c=>`<div class="case-card"><div class="row" style="align-items:flex-start"><b style="font-size:14px">${esc(c.title)}</b><span class="small" style="white-space:nowrap">${esc(c.year)}</span></div><div class="small">${esc(c.client)}</div><div style="font-size:13px;color:#334155">${esc(c.desc)}</div><span class="case-res">${esc(c.result)}</span></div>`).join("")}</div>
        </section>

        <section class="card stack-sm">
          <h2>Мероприятия (${o.events.length})</h2>
          ${o.events.map(e=>`<div class="ev-card"><div class="ev-date">${esc(e.day)}<span>${esc(e.mon)}</span></div><div style="flex:1"><b>${esc(e.title)}</b><div class="small">${esc(e.city)} · ${esc(e.year)} · ${esc(e.role)}</div></div><span class="badge b-ok">Участие</span></div>`).join("")}
        </section>
      </div>

      <aside class="col-1 stack">
        <section class="card stack-sm">
          <h3>Контакты</h3>
          ${o.phones.map(p=>`<div class="fact-row"><span class="muted">${esc(p.label)}</span><b>${esc(p.val)}</b></div>`).join("")}
          <div class="fact-row"><span class="muted">Email</span><b>${esc(o.pubEmail)}</b></div>
          <div class="fact-row"><span class="muted">Сайт</span><b>${esc(o.site)}</b></div>
          ${o.addresses.map(a=>`<div class="fact-row" style="flex-direction:column;gap:2px"><span class="muted">${esc(a.label)}</span><span>${esc(a.val)}</span></div>`).join("")}
          <div class="chips" style="padding-top:4px">${o.socials.map(([l,u])=>`<span class="soc-pill">${socBrandSvg(l)}<span>${esc(l)}</span></span>`).join("")}</div>
        </section>

        <section class="card stack-sm">
          <h3>Команда (${o.team.length})</h3>
          ${o.team.map(t=>`<a href="#/people/${esc(t.handle)}" class="comp-mini" style="color:var(--ink)"><div><b>${esc(t.name)}</b><div class="small">${esc(t.jobTitle)}</div></div><span class="badge">${esc(t.role)}</span></a>`).join("")}
        </section>

        <section class="card stack-sm">
          <h3>Короткие факты</h3>
          <div class="fact-row"><span class="muted">ИНН</span><b class="num">${esc(o.inn)}</b></div>
          <div class="fact-row"><span class="muted">Основана</span><span>${esc(o.foundedYear)} г.</span></div>
          <div class="fact-row"><span class="muted">Размер</span><span>${esc(o.size)}</span></div>
          <div class="fact-row"><span class="muted">Возраст</span><span>${esc(o.age)}</span></div>
        </section>
      </aside>
    </div>
  </div>`;
}

function renderCompanyPlaceholder() { return renderCompanyPage(101); }
