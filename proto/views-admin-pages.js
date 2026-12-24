// Admin panel sections: Overview, live Moderation queue, Directory, Content, Settings, More
function adminSubnav(active) {
  const items = [
    ["overview", "01 · Обзор"],
    ["moderation", "02 · Модерация"],
    ["directory", "03 · База данных"],
    ["content", "04 · Контент"],
    ["settings", "05 · Настройки и справочники"],
    ["more", "Общество / Закупки / Радар"]
  ];
  return `<div class="tabs">${items.map(([k,l]) => `<button type="button" class="tab ${active===k?"active":""}" onclick="go('#/admin/${k}')">${l}</button>`).join("")}</div>`;
}

function renderAdminOverview() {
  const pendOffers = S.user.offers.filter(o => o.status === "PENDING_REVIEW").length;
  const pubOffers = S.user.offers.filter(o => o.status === "APPROVED").length;
  return `
  <div class="stack">
    ${adminSubnav("overview")}
    <div class="grid-3">
      <div class="kpi-card" onclick="go('#/admin/moderation')"><span class="small">Ждут модерации (Offer + компании)</span><div class="kpi-v num">${pendOffers + S.demoModQueueOrgs.length}</div><span class="small">Перейти в очередь →</span></div>
      <div class="kpi-card" onclick="go('#/admin/users/4082')"><span class="small">Опубликованных Offer (демо)</span><div class="kpi-v num">${pubOffers}</div><span class="small">Открыть карточку Алексея →</span></div>
      <div class="kpi-card" onclick="go('#/admin/directory')"><span class="small">Пользователи / компании (живая БД)</span><div class="kpi-v num">104 / 149</div><span class="small">Сверка b2b.rusport.org 24.12</span></div>
    </div>
    <div class="card stack-sm">
      <div class="row"><h3>Полный прототип единой админки (ТЗ 01 v04)</h3><div class="flex"><a class="btn btn-primary btn-sm" href="admin/index.html">Открыть ТЗ 01 v04 →</a><a class="btn btn-sm" href="dir/index.html">Реестр dir-v01 →</a></div></div>
      <div class="small">Здесь оставлена только живая связка с ЛК (карточка пользователя и очередь модерации <code>Offer</code>). Полные разделы 01–05 находятся в оригинальном прототипе <code>ТЗ 01 v04</code>.</div>
    </div>
  </div>`;
}

function renderAdminModeration() {
  const pend = S.user.offers.filter(o => o.status === "PENDING_REVIEW");
  const allOther = S.user.offers.filter(o => o.status !== "PENDING_REVIEW");
  return `
  <div class="stack">
    ${adminSubnav("moderation")}
    <div class="card stack">
      <div class="row">
        <div><h2>Очередь модерации · Предложения пользователей (<code>${pend.length}</code>)</h2>
        <div class="small">Любой новый <code>Offer</code> из ЛК попадает сюда автоматически.</div></div>
        <button class="btn btn-sm" onclick="location.href='lk/index.html?tab=offers'">Создать тестовый Offer в ЛК →</button>
      </div>
      ${pend.length ? pend.map(o => {
        const km = OFFER_DICTS.offerKindMeta[o.kind];
        return `<div class="offer-card ${km.cls} is-pending">
          <div class="row">
            <div class="flex"><span class="badge ${km.badge}">${esc(km.lbl)}</span><span class="badge">${esc(o.format)}</span>${offerStatusBadge(o.status)}<span class="small">Автор: <a href="#/admin/users/4082"><b>${esc(fullName(S.user))}</b></a></span></div>
            <div class="flex">
              <button class="btn btn-sm btn-ok" onclick="setOfferStatus('${esc(o.id)}','APPROVED')">Одобрить</button>
              <button class="btn btn-sm btn-outline-danger" onclick="openRejectOfferModal('${esc(o.id)}')">Отклонить</button>
            </div>
          </div>
          <div><b>${esc(o.title)}</b><div class="small">${esc(o.desc)}</div></div>
        </div>`;
      }).join("") : `<div class="notice notice-ok">Очередь Offer пуста — все предложения пользователей разобраны.</div>`}
    </div>
    <div class="card stack-sm">
      <h3>Заявки компаний (черновик следующего этапа)</h3>
      ${S.demoModQueueOrgs.map(c => `<div class="comp-mini"><div><b>${esc(c.name)}</b><div class="small">${esc(c.detail)} · ${esc(c.ts)}</div></div><span class="badge b-warn">На модерации</span></div>`).join("")}
    </div>
    <div class="card stack-sm">
      <h3>Остальные Offer пользователя (${allOther.length})</h3>
      ${allOther.map(o => `<div class="contact-row"><span><b>${esc(o.title)}</b> <span class="small">(${esc(o.format)})</span></span><span class="flex">${offerStatusBadge(o.status)}<button class="btn btn-sm" onclick="go('#/admin/users/4082')">Открыть карточку</button></span></div>`).join("")}
    </div>
  </div>`;
}

function renderAdminDirectory() {
  return `
  <div class="stack">
    ${adminSubnav("directory")}
    <div class="card stack-sm">
      <div class="row"><h2>База данных (из живой админки + dir-v01)</h2><div class="chips"><button class="chip chip-btn ${S.adminDirTab==="users"?"active":""}" onclick="S.adminDirTab='users';render()">Пользователи (4 демо / 104 прод)</button><button class="chip chip-btn ${S.adminDirTab==="companies"?"active":""}" onclick="S.adminDirTab='companies';render()">Компании (черновик / 149 прод)</button></div></div>
      ${S.adminDirTab === "users" ? `
      <table class="tbl"><thead><tr><th>Пользователь</th><th>Город</th><th>Offer</th><th>Статус</th><th></th></tr></thead><tbody>
        <tr><td><b>${esc(fullName(S.user))}</b><div class="small">@${esc(S.user.handle)}</div></td><td>${geoInlineHtml(S.user.country,S.user.city,S.user.region,{sm:true})}</td><td class="num">${S.user.offers.length}</td><td>${S.user.isMember?`<span class="badge b-warn">Член РСО</span>`:`<span class="badge">Участник</span>`}</td><td><button class="btn btn-sm btn-primary" onclick="go('#/admin/users/4082')">Открыть →</button></td></tr>
        ${S.demoOtherUsers.map(x => `<tr><td><b>${esc(x.name)}</b><div class="small">@${esc(x.handle)}</div></td><td>${esc(x.city)}</td><td class="num">${x.offers}</td><td>${x.member?`<span class="badge b-warn">Член РСО</span>`:`<span class="badge">Участник</span>`}</td><td><span class="small">Демо-строка</span></td></tr>`).join("")}
      </tbody></table>` : renderCompanyPlaceholder("public")}
    </div>
  </div>`;
}

function renderAdminContent() {
  return `<div class="stack">${adminSubnav("content")}<div class="card stack-sm"><h2>04 · Контент</h2><div class="notice">Раздел (новости, мероприятия, аукцион, баннеры, контент участников) пока не пересобран под новые справочники. Референс старого макета — в <a href="../_archive/tz01-8f4a2c/" target="_blank"><code>_archive/tz01-8f4a2c</code></a>.</div></div></div>`;
}

function renderAdminSettings() {
  return `
  <div class="stack">
    ${adminSubnav("settings")}
    <div class="card stack-sm">
      <h2>05 · Утверждённые справочники (v02)</h2>
      <table class="tbl"><thead><tr><th>Справочник</th><th>Объём</th><th>Статус</th></tr></thead><tbody>
        <tr><td><code>OrgType</code></td><td>20 типов в 5 группах (без partnerType)</td><td><span class="badge b-ok">Утверждено</span></td></tr>
        <tr><td><code>Category</code></td><td>26 плоских отраслей в 5 блоках</td><td><span class="badge b-ok">Утверждено</span></td></tr>
        <tr><td><code>Specialization</code></td><td>36 атомарных ролей в 6 блоках</td><td><span class="badge b-ok">Утверждено</span></td></tr>
        <tr><td><code>Sport</code></td><td>72 + «Все виды спорта»</td><td><span class="badge b-ok">Утверждено</span></td></tr>
        <tr><td><code>Country / City / Region</code></td><td>16 стран · ~1 126 городов РФ + 14 столиц · 89 регионов (SVG-флаги)</td><td><span class="badge b-ok">Утверждено</span></td></tr>
        <tr><td><code>OfferKind / OfferFormat</code></td><td>6 типов (3 у человека, 6 у компании) · <code>TargetAudience</code> · <code>BrandRestriction</code></td><td><span class="badge b-warn">В работе</span></td></tr>
      </tbody></table>
    </div>
  </div>`;
}

function renderAdminMore() {
  return `<div class="stack">${adminSubnav("more")}<div class="card stack-sm"><h2>Разделы из живой админки b2b.rusport.org/admin</h2><ul style="margin:0;padding-left:18px;font-size:13.2px"><li><b>Общество</b> (<code>/admin/society</code>) — членство и взносы РСО</li><li><b>Запросы и тендеры</b> (<code>/admin/procurements</code>) — связываем со слоем <code>Request</code></li><li><b>Радар</b> (<code>/admin/radar</code>) — мониторинг и сигналы</li></ul><div class="small">Эти 3 модуля переносятся в прототип после закрытия пользователя и компании.</div></div></div>`;
}
