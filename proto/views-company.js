// Placeholder view for unapproved Company & Request stage
function renderCompanyPlaceholder(mode) {
  const isOrg = mode === "companies";
  return `
  <div class="stack">
    <div class="card stack-sm" style="border-left:4px solid #64748b">
      <div class="row">
        <div>
          <h2>${isOrg ? "Мои компании и кабинет /org" : "Публичная страница /companies/:slug и админка /admin/orgs/:id"}</h2>
          <div class="small">Этот блок <b>пока не утверждён</b> и намеренно не пересобирается, пока мы не закроем пользователя и механику <code>Offer</code>.</div>
        </div>
        <span class="badge">Следующий этап</span>
      </div>
      <div class="notice">Чтобы не было хаоса, старый черновик компаний из <code>lk-v01</code> и <code>dir-v01</code> убран в <code>_archive/</code>.</div>
    </div>

    <div class="grid-2">
      <div class="card stack-sm">
        <h3>Что уже привязано к пользователю</h3>
        ${S.user.companies.map(c => `
          <div class="comp-mini">
            <div><b>${esc(c.name)}</b><div class="small">${esc(c.orgType)} · ${esc(c.role)} · ${esc(c.city)}</div></div>
            <span class="badge b-ok">Одобрена</span>
          </div>`).join("")}
        <div class="small">На живой платформе <code>b2b.rusport.org/org</code> сейчас 6 вкладок: Профиль · Услуги · Команда · Реквизиты · События · Членство в РСО.</div>
      </div>

      <div class="card stack-sm">
        <h3>План пересборки следующего этапа</h3>
        <ul style="margin:0;padding-left:18px;font-size:13px;color:#334155">
          <li>Справочники v02: <code>OrgType 20</code>, <code>Category 26</code>, <code>Sport 72+1</code>, <code>City → Region</code> + SVG-флаги, <code>ОКВЭД</code>, без <code>partnerType</code>.</li>
          <li>Полный раздел <code>Offer</code> — все 6 типов включая <code>franchise</code> и аренду площадки (атрибуты объекта).</li>
          <li>Отдельный блок <code>Request</code> (закупки, брифы, гранты, вакансии, мандаты).</li>
          <li>Админка <code>/admin/orgs/:id</code>: теги <code>ORG (8)</code>, модерация, реквизиты, <code>AuditLog</code>.</li>
        </ul>
      </div>
    </div>
    <div class="flex">
      <button class="btn btn-primary" onclick="location.href='lk/index.html?tab=offers'">← Вернуться к Offer пользователя</button>
      <a class="btn" href="../_archive/lk-v01-7a3d9f/" target="_blank">Старый черновик в архиве ↗</a>
    </div>
  </div>`;
}
