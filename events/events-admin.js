// RSO Events Admin Panel & TZ 11 Viewer
function evAdminSetTab(t) { EV.adminTab = t; evSave(); evRender(); }
function evModerateEvent(evId, status) {
  const e = evById(evId); if (!e) return;
  e.status = status;
  const lbl = status === "APPROVED" ? "Одобрено и опубликовано" : "Отклонено на доработку";
  EV.auditLog.unshift({ ts: "25.12.2026 23:20", actor: "Администратор РСО", action: `${lbl}: ${e.title}` });
  evSave(); evToast(`${lbl}: ${e.title}`); evRender();
}

function evRenderAdminPage() {
  const tab = EV.adminTab || "moderation";
  const pending = EV.events.filter(e => e.status === "PENDING_REVIEW");
  const approved = EV.events.filter(e => e.status === "APPROVED");
  const paidSum = EV.orders.filter(o => o.status === "PAID").reduce((s, o) => s + o.totalRub, 0);
  const invSum = EV.orders.filter(o => o.status === "RESERVED_INVOICE").reduce((s, o) => s + o.totalRub, 0);

  let body = "";
  if (tab === "moderation") {
    body = `<div class="stack-sm">
      <section class="card stack-sm">
        <div class="row"><h2>Очередь модерации мероприятий (${pending.length})</h2><span class="small">По правилам ТЗ 01: одобренные события не скрываются при правках</span></div>
        ${pending.length ? pending.map(e => `<div class="card-soft row" style="gap:12px;align-items:flex-start">
          <div style="flex:1;min-width:220px;display:grid;gap:4px">
            <div class="flex"><span class="badge b-warn">Ожидает проверки</span><span class="badge">${evEsc(evType(e.typeCode).name.split("(")[0].trim())}</span><span class="small">${evEsc(e.dateLabel)}</span></div>
            <b>${evEsc(e.title)}</b>
            <div class="small">Организатор: <b>${evEsc(evOrganizerInfo(e).name)}</b> · Формат: ${evEsc(e.workFormat)} · Тарифов: ${e.tiers.length} · Пакетов: ${(e.packages||[]).length}</div>
          </div>
          <div class="flex">
            <a class="btn btn-primary btn-sm" href="#/admin/manage/${evEsc(e.id)}" onclick="window._evMgmtSub='general'">✏️ Управлять</a>
            <a class="btn btn-sm" href="#/event/${evEsc(e.id)}">Просмотр</a>
            <button type="button" class="btn btn-sm btn-ok" onclick="evModerateEvent('${evEsc(e.id)}','APPROVED')">Одобрить</button>
            <button type="button" class="btn btn-sm btn-outline-danger" onclick="evModerateEvent('${evEsc(e.id)}','REJECTED')">Отклонить</button>
          </div>
        </div>`).join("") : `<div class="notice notice-ok">Очередь модерации пуста — все события проверены.</div>`}
      </section>
      <section class="card stack-sm">
        <h2>Все мероприятия реестра (${EV.events.length})</h2>
        <div class="table-wrap"><table class="tbl"><thead><tr><th>Событие</th><th>Тип / Серия</th><th>Организатор</th><th>Статус</th><th>Билеты / Пакеты</th><th>Действия</th></tr></thead><tbody>
          ${EV.events.map(e => {
            const stCls = e.status === "APPROVED" ? "b-ok" : (e.status === "PENDING_REVIEW" ? "b-warn" : "b-err");
            const stLbl = e.status === "APPROVED" ? "Опубликовано" : (e.status === "PENDING_REVIEW" ? "На модерации" : "Отклонено");
            return `<tr>
              <td><a href="#/event/${evEsc(e.id)}"><b>${evEsc(e.title)}</b></a><div class="small">${evEsc(e.dateLabel)} · ${evEsc(e.city)}</div></td>
              <td>${evEsc(evFam(e.family).short)}<div class="small">${evEsc(evRec(e.recurrence).badge)}</div></td>
              <td>${evEsc(evOrganizerInfo(e).name)}</td>
              <td><span class="badge ${stCls}">${stLbl}</span></td>
              <td class="num">${e.tiers.reduce((s,t)=>s+t.sold,0)} шт. / ${(e.packages||[]).length} пак.</td>
              <td class="flex" style="gap:4px">
                <a class="btn btn-primary btn-sm" href="#/admin/manage/${evEsc(e.id)}" onclick="window._evMgmtSub='general'">✏️ Управлять</a>
                ${e.status==="APPROVED" ? `<button type="button" class="btn btn-sm" onclick="evModerateEvent('${evEsc(e.id)}','PENDING_REVIEW')">На проверку</button>` : `<button type="button" class="btn btn-sm btn-ok" onclick="evModerateEvent('${evEsc(e.id)}','APPROVED')">Одобрить</button>`}
              </td>
            </tr>`;
          }).join("")}
        </tbody></table></div>
      </section>
    </div>`;
  } else if (tab === "series") {
    body = `<section class="card stack-sm">
      <h2>Серии мероприятий (SEO-хабы <code>/events/series/:slug</code>)</h2>
      <div class="stack-sm">${Object.values(EV.series).map(ser => `<div class="card-soft stack-sm">
        <div class="row"><div><b>${evEsc(ser.title)}</b><div class="small"><code>rusport.org/events/series/${evEsc(ser.slug)}</code> · ${evEsc(evRec(ser.recurrence).name)}</div></div><span class="badge b-navy">${ser.editions.length} выпусков</span></div>
        <div class="chips">${ser.editions.map(ed => `<span class="tag-soft">${evEsc(ed.label)} (${ed.status==="ACTIVE"?"текущий":ed.status==="ARCHIVE"?"архив":"скоро"})</span>`).join("")}</div>
      </div>`).join("")}</div>
    </section>`;
  } else if (tab === "types") {
    body = `<section class="card stack-sm">
      <div class="row"><h2>Справочник <code>EventType</code> (5 семейств / 16 типов)</h2><a class="btn btn-sm" href="proto/?v=rso11#/admin/settings">Все справочники D04 →</a></div>
      <div class="table-wrap"><table class="tbl"><thead><tr><th>Код</th><th>Название типа</th><th>Семейство</th><th>В деловом календаре</th></tr></thead><tbody>
        ${EV_TYPES.map(t => {
          const fam = evFam(t.family);
          return `<tr><td><code>${evEsc(t.code)}</code></td><td><b>${evEsc(t.name)}</b></td><td><span class="badge ${fam.badge}">${evEsc(fam.short)}</span></td><td>${fam.isCalendarCore?"✓ Да":"По фильтру"}</td></tr>`;
        }).join("")}
      </tbody></table></div>
    </section>`;
  } else {
    body = `<div class="stack-sm">
      <div class="grid-3">
        <div class="kpi-card"><span class="small">Оплачено билетов (демо)</span><div class="kpi-v num">${evFmtRub(paidSum)}</div></div>
        <div class="kpi-card"><span class="small">Резерв по B2B-счетам</span><div class="kpi-v num" style="color:var(--info)">${evFmtRub(invSum)}</div></div>
        <div class="kpi-card"><span class="small">Комиссия РСО (5%)</span><div class="kpi-v num" style="color:var(--ok)">${evFmtRub(Math.round(paidSum*0.05))}</div></div>
      </div>
      <section class="card stack-sm">
        <h2>Журнал событий и аудита</h2>
        ${EV.auditLog.slice(0, 12).map(a => `<div class="fact-row"><span><b>${evEsc(a.actor)}</b> — ${evEsc(a.action)}</span><span class="small">${evEsc(a.ts)}</span></div>`).join("")}
      </section>
    </div>`;
  }

  return `<div class="stack">
    <section class="cat-hero">
      <div><h1>Админка мероприятий РСО</h1><p>Модерация публикаций, управление сериями и SEO-хабами, справочник EventType, билетные транзакции и аудит.</p></div>
      <a class="btn btn-sm" style="background:rgba(255,255,255,.16);color:#fff;border-color:rgba(255,255,255,.35)" href="proto/admin/index.html?v=rso11">← Единая админка РСО</a>
    </section>
    <div class="grid-3">
      <div class="kpi-card" onclick="evAdminSetTab('moderation')"><span class="small">На модерации</span><div class="kpi-v" style="color:var(--warn)">${pending.length}</div></div>
      <div class="kpi-card" onclick="evAdminSetTab('moderation')"><span class="small">Опубликовано</span><div class="kpi-v" style="color:var(--ok)">${approved.length}</div></div>
      <div class="kpi-card" onclick="evAdminSetTab('finance')"><span class="small">Заказов в системе</span><div class="kpi-v">${EV.orders.length}</div></div>
    </div>
    <div class="tabs">
      <button type="button" class="tab ${tab==="moderation"?"active":""}" onclick="evAdminSetTab('moderation')">Модерация (${pending.length})</button>
      <button type="button" class="tab ${tab==="series"?"active":""}" onclick="evAdminSetTab('series')">Серии (${Object.keys(EV.series).length})</button>
      <button type="button" class="tab ${tab==="types"?"active":""}" onclick="evAdminSetTab('types')">Справочник EventType</button>
      <button type="button" class="tab ${tab==="finance"?"active":""}" onclick="evAdminSetTab('finance')">Финансы и аудит</button>
    </div>
    ${body}
  </div>`;
}

function evRenderTzPage() {
  return `<div class="stack">
    <section class="cat-hero">
      <div><h1>ТЗ 11 · Модуль «Мероприятия»</h1><p>Анализ рынка (in_Sport 365, Timepad, Sports.ru, RussiaRunning, Reg.place, Eventbrite, Luma, RunSignup, Cvent), модель данных, Timepad-ядро, пакеты и SEO-архитектура.</p></div>
      <a class="btn btn-sm" style="background:rgba(255,255,255,.16);color:#fff;border-color:rgba(255,255,255,.35)" href="events/RSO-11-Events-TZ.md" target="_blank">Открыть исходник .md ↗</a>
    </section>
    <article class="card tz-doc">
      <h2>1. Ключевая продуктовая идея</h2>
      <p><b>Календарь для деловых — коммерческая витрина для всех:</b> раздел объединяет <b>помесячный деловой календарь</b> (для форумов, конференций, выставок, в т.ч. с датой <code>MONTH_TBA</code>), <b>Timepad-ядро регистрации и билетов</b> (тарифы, квоты, скрытые тарифы по промокодам, анкета, B2B-счета от юрлица, возвраты, QR Check-in) и <b>продажу коммерческих пакетов/предложений</b> через прямую связку с каталогом <code>/offers</code> и тендерами <code>/requests</code>.</p>
      <h2>2. Трёхуровневая модель сущностей</h2>
      <p><code>Организатор (Компания или Человек)</code> → <code>Мероприятие (+ Серия EventSeries для ежегодных выпусков)</code> → <code>Билеты (Timepad) + Предложения/Пакеты (Offer) + Запросы подрядчикам (Request)</code>.</p>
      <h2>3. Четыре оси классификации</h2>
      <ul>
        <li><b>Тип (EventType):</b> 5 семейств / 16 значений (Деловые, Спортивные и массовые старты, Образовательные и кемпы, Фестивали, Клубные и бизнес-миссии) — замена 31 неструктурированной строки на <code>in_Sport 365</code>.</li>
        <li><b>Аудитория:</b> контур <code>B2B / B2C / B2B_B2C</code>, переиспользование словаря РСО «Для кого» (15 <code>OrgType</code> + Частные лица), роли посетителей и возрастной рейтинг (436-ФЗ).</li>
        <li><b>Период и формат:</b> точные даты (МСК), режим <code>MONTH_TBA</code> для планирования года, многоэтапные серии; формат по <code>WorkFormat</code> (Онлайн / На месте / Гибрид).</li>
        <li><b>Регулярность:</b> Разовое / Ежегодное (серия с переключателем выпусков 2025→2026→2027) / Сезонное (абонемент на этапы) / Регулярное.</li>
      </ul>
      <h2>4. SEO-архитектура и сохранность ссылок</h2>
      <p>Постоянный SEO-хаб серии <code>/events/series/:slug</code>, разметка Schema.org (<code>BusinessEvent</code> / <code>SportsEvent</code> / <code>AggregateOffer</code>), срезы 1-го уровня (<code>/events/business</code>, <code>/events/sport</code>, <code>/events/moscow</code>), и перевод завершённых событий в архив итогов с переходом на следующий год без <code>404</code>.</p>
      <div class="notice notice-warn">Полный текст технического задания со сравнительными таблицами конкурентов, SQL-схемой таблиц и критериями приёмки сохранён в файле <a href="events/RSO-11-Events-TZ.md" target="_blank" style="text-decoration:underline"><b>events/RSO-11-Events-TZ.md</b></a> (также продублирован в <code>v11/tz/specs/RSO-11.md</code>).</div>
    </article>
  </div>`;
}
