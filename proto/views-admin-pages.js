// Admin panel sections: Overview, unified Moderation queue (Offers + Requests + Companies), Directory, Content, Settings & Feature flags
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
  const pendReqs = (S.user.requests || []).filter(r => r.status === "PENDING_REVIEW").length;
  const pubOffers = S.user.offers.filter(o => o.status === "APPROVED").length;
  const pubReqs = (S.user.requests || []).filter(r => r.status === "APPROVED").length;
  const activeCompanies = (S.companies || []).filter(c => !c.deleted && !(S.deletedOrgIds || []).includes(c.id)).length;
  return `<div class="stack">
    ${adminSubnav("overview")}
    <div class="grid-3">
      <div class="kpi-card" onclick="go('#/admin/moderation')"><span class="small">Ждут проверки (предложения, запросы, компании)</span><div class="kpi-v num">${pendOffers + pendReqs + S.demoModQueueOrgs.length}</div><span class="small">Открыть очередь →</span></div>
      <div class="kpi-card" onclick="go('#/offers')"><span class="small">Опубликовано предложений / запросов</span><div class="kpi-v num">${pubOffers} / ${pubReqs}</div><span class="small">Перейти в каталог →</span></div>
      <div class="kpi-card" onclick="go('#/admin/directory')"><span class="small">В базе (демо / ориентир прод)</span><div class="kpi-v num">${1 + (S.otherUsers||[]).length} / ${activeCompanies}</div><span class="small">Пользователи / компании</span></div>
    </div>
    <div class="card stack-sm">
      <div class="row"><h3>Базовый прототип единой админки (ТЗ 01 v04)</h3><a class="btn btn-primary btn-sm" href="admin/index.html">Открыть ТЗ 01 v04 →</a></div>
      <div class="small">В этой части собрана живая сквозная связка с личным кабинетом, карточками пользователей и компаний, каталогами и очередью модерации. Флаг запуска витрины запросов: <b>${S.featureFlags?.requestsPublic ? "включён" : "выключен"}</b>.</div>
    </div>
  </div>`;
}

function setReqModerationStatus(id, st, reason) {
  const r = (S.user.requests || []).find(x => x.id === id); if (!r) return;
  r.status = st;
  if (st === "APPROVED") { r.rejectReason = ""; r.publishedAt = "2026-12-24"; }
  if (reason) r.rejectReason = reason;
  S.moderationDecisions.unshift({ type: "REQUEST", id: r.id, version: r.version || 1, decision: st, reason: reason || "", actor: "Модератор", ts: nowStamp() });
  logAudit("Модерация запроса", `${r.title} → ${RSO_RULES.STATUS_LABELS[st] || st}`, "Модератор");
  pushNotification(`Решение по запросу «${r.title}»`, `Статус: ${RSO_RULES.STATUS_LABELS[st] || st}${reason ? `. Причина: ${reason}` : ""}`, `#/requests/${r.id}`, "MODERATION");
  saveState(); render(); toast(`Статус запроса обновлён: ${RSO_RULES.STATUS_LABELS[st] || st}`);
}
function openRejectRequestModal(id) {
  const r = (S.user.requests || []).find(x => x.id === id); if (!r) return;
  openM("Отклонить запрос", `<div class="stack-sm">
    <div class="card-soft"><b>${esc(r.title)}</b></div>
    <div class="field"><label>Причина отклонения (увидит автор в ЛК) *</label><textarea id="rejr-reason" placeholder="Уточните бюджет, требования или срок приёма откликов…"></textarea></div>
    <div class="flex"><button type="button" class="btn btn-red" onclick="const rs=$('rejr-reason').value.trim();if(!rs)return toast('Укажите причину');closeM();setReqModerationStatus('${esc(id)}','REJECTED',rs)">Отклонить</button><button type="button" class="btn" onclick="closeM()">Отмена</button></div>
  </div>`);
}

function renderAdminModeration() {
  const pendOffers = S.user.offers.filter(o => o.status === "PENDING_REVIEW");
  const pendReqs = (S.user.requests || []).filter(r => r.status === "PENDING_REVIEW");
  const allOtherOff = S.user.offers.filter(o => o.status !== "PENDING_REVIEW");
  const allOtherReq = (S.user.requests || []).filter(r => r.status !== "PENDING_REVIEW");
  return `<div class="stack">
    ${adminSubnav("moderation")}
    <div class="card stack">
      <div class="row">
        <div><h2>Единая очередь модерации (${pendOffers.length + pendReqs.length + S.demoModQueueOrgs.length})</h2>
        <div class="small">Все новые и изменённые предложения и запросы (личные и от компаний) попадают сюда автоматически.</div></div>
        <div class="flex"><a class="btn btn-sm" href="lk/index.html?tab=offers">+ Предложение в ЛК</a><a class="btn btn-sm" href="lk/index.html?tab=requests">+ Запрос в ЛК</a></div>
      </div>

      ${pendOffers.length ? `<div class="stack-sm"><h3>Предложения (${pendOffers.length})</h3>${pendOffers.map(o => {
        const km = RSO_RULES.OFFER_KIND_COPY[o.kind] || RSO_RULES.OFFER_KIND_COPY.expert_offer;
        return `<div class="offer-card is-pending" style="border-left-color:${km.color}">
          <div class="row">
            <div class="flex"><span class="badge ${o.ownerType==="ORG"?"b-navy":""}">${o.ownerType==="ORG"?esc(o.ownerOrgName):"Личное"}</span><span class="badge ${km.badge}">${esc(km.lbl)}</span>${offerStatusBadge(o.status)}<span class="small">версия ${o.version||1} · ${esc(o.createdAt||"")}</span></div>
            <div class="flex">
              <button type="button" class="btn btn-sm btn-ok" onclick="setOfferStatus('${esc(o.id)}','APPROVED')">Одобрить</button>
              <button type="button" class="btn btn-sm btn-outline-danger" onclick="openRejectOfferModal('${esc(o.id)}')">Отклонить</button>
            </div>
          </div>
          <div><b>${esc(o.title)}</b><div class="small">${esc(o.desc)}</div></div>
        </div>`;
      }).join("")}</div>` : `<div class="notice notice-ok">Очередь предложений пуста.</div>`}

      ${pendReqs.length ? `<div class="stack-sm"><h3>Запросы и тендеры (${pendReqs.length})</h3>${pendReqs.map(r => {
        const rm = RSO_RULES.REQ_TYPE_COPY[r.reqType] || RSO_RULES.REQ_TYPE_COPY.procurement_rfq;
        return `<div class="offer-card is-pending" style="border-left-color:${rm.color}">
          <div class="row">
            <div class="flex"><span class="badge ${r.ownerType==="ORG"?"b-navy":""}">${r.ownerType==="ORG"?esc(r.ownerOrgName):"Личное"}</span><span class="badge ${rm.badge}">${esc(rm.lbl)}</span>${offerStatusBadge(r.status)}<span class="small">версия ${r.version||1} · приём ${esc(RSO_RULES.fmtDeadline(r.deadline))}</span></div>
            <div class="flex">
              <button type="button" class="btn btn-sm btn-ok" onclick="setReqModerationStatus('${esc(r.id)}','APPROVED')">Одобрить</button>
              <button type="button" class="btn btn-sm btn-outline-danger" onclick="openRejectRequestModal('${esc(r.id)}')">Отклонить</button>
            </div>
          </div>
          <div><b>${esc(r.title)}</b><div class="small">${esc(r.desc)}</div></div>
        </div>`;
      }).join("")}</div>` : `<div class="notice notice-ok">Очередь запросов пуста.</div>`}
    </div>

    <div class="card stack-sm">
      <h3>Заявки компаний (${S.demoModQueueOrgs.length})</h3>
      ${S.demoModQueueOrgs.map(c => `<div class="comp-mini"><div><b>${esc(c.name)}</b><div class="small">${esc(c.detail)} · ${esc(c.ts)}</div></div><span class="badge b-warn">На проверке</span></div>`).join("")}
    </div>

    <div class="card stack-sm">
      <h3>Обработанные публикации (${allOtherOff.length + allOtherReq.length})</h3>
      ${allOtherOff.map(o => `<div class="contact-row"><span><b>${esc(o.title)}</b> <span class="small">· предложение</span></span><span class="flex">${offerStatusBadge(o.status)}<a class="btn btn-sm" href="#/offers/${esc(o.id)}">Открыть</a></span></div>`).join("")}
      ${allOtherReq.map(r => `<div class="contact-row"><span><b>${esc(r.title)}</b> <span class="small">· запрос</span></span><span class="flex">${offerStatusBadge(r.status)}<a class="btn btn-sm" href="#/requests/${esc(r.id)}">Открыть</a></span></div>`).join("")}
    </div>
  </div>`;
}

function renderAdminDirectory() {
  const companies = (S.companies || []).filter(c => !c.deleted && !(S.deletedOrgIds || []).includes(c.id));
  const users = [
    { id: S.user.id, name: fullName(S.user), handle: S.user.handle, geo: geoInlineHtml(S.user.country, S.user.city, S.user.region, { sm: true }), offers: S.user.offers.filter(o=>o.ownerType==="USER" && o.status!=="DELETED").length, member: S.user.isMember },
    ...(S.otherUsers || []).map(x => ({ id: x.id, name: fullName(x), handle: x.handle, geo: esc(x.city), offers: S.user.offers.filter(o=>o.ownerType==="USER" && Number(o.ownerUserId)===Number(x.id) && o.status!=="DELETED").length, member: x.isMember }))
  ];
  return `<div class="stack">
    ${adminSubnav("directory")}
    <div class="card stack-sm">
      <div class="row">
        <h2>База данных</h2>
        <div class="chips">
          <button type="button" class="chip chip-btn ${S.adminDirTab==="users"?"active":""}" onclick="S.adminDirTab='users';render()">Пользователи (${users.length} демо)</button>
          <button type="button" class="chip chip-btn ${S.adminDirTab==="companies"?"active":""}" onclick="S.adminDirTab='companies';render()">Компании (${companies.length} демо)</button>
        </div>
      </div>
      ${S.adminDirTab === "users" ? `<div class="table-wrap"><table class="tbl"><thead><tr><th>Пользователь</th><th>Город</th><th>Предложений</th><th>Статус</th><th></th></tr></thead><tbody>
        ${users.map(u => `<tr><td><b>${esc(u.name)}</b><div class="small">@${esc(u.handle)} · ID ${u.id}</div></td><td>${u.geo}</td><td class="num">${u.offers}</td><td>${u.member?`<span class="badge b-warn">Член РСО</span>`:`<span class="badge">Участник</span>`}</td><td><a class="btn btn-sm btn-primary" href="#/admin/users/${u.id}">Открыть →</a></td></tr>`).join("")}
      </tbody></table></div>` : `<div class="table-wrap"><table class="tbl"><thead><tr><th>Компания</th><th>Тип</th><th>Город</th><th>ИНН</th><th>Статус</th><th></th></tr></thead><tbody>
        ${companies.map(c => `<tr><td><b>${esc(c.name)}</b><div class="small">${esc(c.legalName)}</div></td><td>${esc(c.orgType)}</td><td>${esc(c.city)}</td><td class="num">${esc(c.inn)}</td><td>${c.fnsChecked?`<span class="badge b-ok">ФНС ✓</span>`:`<span class="badge">Без проверки</span>`}</td><td><a class="btn btn-sm btn-primary" href="#/companies/${c.id}">Открыть →</a></td></tr>`).join("")}
      </tbody></table></div>`}
    </div>
  </div>`;
}

function renderAdminContent() {
  return `<div class="stack">${adminSubnav("content")}<div class="card stack-sm"><h2>04 · Контент</h2><div class="notice">Новости, мероприятия, аукцион и баннеры сохраняют логику базового макета <a href="admin/index.html">ТЗ 01 v04</a>.</div></div></div>`;
}

function renderAdminSettings() {
  const cityCnt = (typeof DICTS !== "undefined" && Array.isArray(DICTS.cities)) ? DICTS.cities.length : 0;
  return `<div class="stack">
    ${adminSubnav("settings")}
    <div class="card stack-sm">
      <h2>Флаг запуска разделов</h2>
      <div class="switch-row">
        <div><b>Публичная витрина «Запросы и тендеры» (/requests)</b><div class="small">Позволяет открывать каталог запросов после приёмки допуска и модерации.</div></div>
        <label class="chip chip-btn"><input type="checkbox" ${S.featureFlags?.requestsPublic?"checked":""} onchange="S.featureFlags.requestsPublic=this.checked;logAudit('Флаг запуска','requestsPublic='+this.checked);render()"> ${S.featureFlags?.requestsPublic?"Включён":"Выключен"}</label>
      </div>
    </div>
    <div class="card stack-sm">
      <h2>Утверждённые справочники (D04 · 300 значений в 20 справочниках)</h2>
      <div class="table-wrap"><table class="tbl"><thead><tr><th>Справочник</th><th>Состав</th><th>Статус в ТЗ</th></tr></thead><tbody>
        <tr><td>Типы организаций</td><td>28 значений в 5 группах (банк отдельно; фонд ≠ УК; без partnerType)</td><td><span class="badge b-ok">D04</span></td></tr>
        <tr><td>Отрасли</td><td>28 плоских значений в 5 блоках (повсюду необязательны, 0–5 равноправных)</td><td><span class="badge b-ok">D04</span></td></tr>
        <tr><td>Специализации</td><td>42 роли (человек 0–5, expert_offer 0–3, job_vacancy 0–3; у компании запрещены)</td><td><span class="badge b-ok">D04</span></td></tr>
        <tr><td>Виды спорта</td><td>72 дисциплины + отдельный режим <code>sportScope</code> (ALL / SELECTED / UNSPECIFIED)</td><td><span class="badge b-ok">D04</span></td></tr>
        <tr><td>Направления спорта</td><td>9 значений (бывш. contextCodes → directionCodes)</td><td><span class="badge b-ok">D04</span></td></tr>
        <tr><td>География</td><td>16 стран · ${cityCnt} городов в демо (целевой импорт ФИАС ~1 126 + 14 столиц) · SVG-флаги</td><td><span class="badge b-ok">D04</span></td></tr>
        <tr><td>Параметры и площадки</td><td>Возраст (3), размер (5), формат работы (3), охват (5), тип площадки (8), оснащение (3)</td><td><span class="badge b-ok">D04</span></td></tr>
        <tr><td>Предложения и запросы</td><td>6 типов предложений (35 форматов, вкл. 7 плоских <code>service_product</code>), 5 типов запросов, ЦА (7), ограничения брендов (5), допуск (3)</td><td><span class="badge b-ok">D04</span></td></tr>
        <tr><td>Внутренние теги (админ)</td><td>UserTag (9) и OrgTag (8) — не публикуются</td><td><span class="badge b-ok">D04</span></td></tr>
      </tbody></table></div>
    </div>
  </div>`;
}

function renderAdminMore() {
  return `<div class="stack">${adminSubnav("more")}<div class="card stack-sm"><h2>Смежные разделы живой админки</h2><ul style="margin:0;padding-left:18px;font-size:13.2px;display:grid;gap:6px"><li><b>Общество</b> — членство и взносы РСО (не смешивать с рейтингом)</li><li><b>Запросы и тендеры</b> — контроль хода сделок, отдельно от очереди проверки публикации</li><li><b>Радар</b> — мониторинг и сигналы</li></ul></div></div>`;
}
