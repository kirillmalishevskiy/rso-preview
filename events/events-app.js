// RSO Events Module — Router, Role/Shell Switcher, Modal & Toast
function evToast(msg) {
  const t = ev$("ev-toast");
  if (!t) return;
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(window._evToastTm);
  window._evToastTm = setTimeout(() => t.classList.remove("show"), 3200);
}
function evOpenM(title, bodyHtml) {
  const bg = ev$("ev-modal-bg"), m = ev$("ev-modal");
  if (!bg || !m) return;
  m.innerHTML = `<div class="row"><h3>${evEsc(title)}</h3><button type="button" class="btn btn-sm" onclick="evCloseM()">✕</button></div>${bodyHtml}`;
  bg.classList.add("open");
}
function evCloseM() { const bg = ev$("ev-modal-bg"); if (bg) bg.classList.remove("open"); }

function evGo(hash) {
  if (location.hash === hash) evRender();
  else location.hash = hash;
}
function evSetRole(role) {
  EV.role = role;
  if (role === "GUEST") EV.shell = "platform";
  evSave(); evRender();
}
function evSetShell(shell) {
  EV.shell = shell;
  if (shell === "lk" && EV.role === "GUEST") {
    EV.role = "AUTH";
    evToast("В личном кабинете пользователь авторизован (переключено на «Участник»)");
  }
  evSave(); evRender();
}

function evParseRoute() {
  const h = (location.hash || "#/catalog").replace(/^#\/?/, "");
  const parts = h.split("/").filter(Boolean);
  if (!parts.length || parts[0] === "catalog") return { area: "catalog", sub: "" };
  if (parts[0] === "calendar") return { area: "calendar", sub: "" };
  if (parts[0] === "event" || parts[0] === "events") return { area: "detail", sub: parts[1] || "ev-sportbiz-2027" };
  if (parts[0] === "my-tickets") return { area: "my-tickets", sub: "" };
  if (parts[0] === "organizer") return parts[1] === "manage" ? { area: "org_manage", sub: parts[2] || EV.orgEventId } : { area: "organizer", sub: parts[1] || "" };
  if (parts[0] === "admin") return parts[1] === "manage" ? { area: "admin_manage", sub: parts[2] || EV.orgEventId } : { area: "admin", sub: parts[1] || "" };
  return { area: "catalog", sub: "" };
}

function evRenderStatusStrip(route) {
  const el = ev$("ev-status-strip");
  if (!el) return;
  const r = EV.role || "AUTH";
  const sh = EV.shell || "platform";
  el.className = "status-strip st-warn";
  el.innerHTML = `<div class="flex" style="gap:10px">
    <span style="font-size:12px"><span class="badge" style="background:#f1f5f9;color:#475569;border:1px solid #cbd5e1">В разработке</span> <b>Мероприятия</b> · демо</span>
    <div class="shell-tog" role="group" aria-label="Режим роли">
      <button type="button" class="${r==="GUEST"?"active":""}" onclick="evSetRole('GUEST')">Гость</button>
      <button type="button" class="${r==="AUTH"?"active":""}" onclick="evSetRole('AUTH')">Участник</button>
      <button type="button" class="${r==="OWNER"?"active":""}" onclick="evSetRole('OWNER')">Владелец</button>
    </div>
  </div>
  <div class="shell-tog" role="group" aria-label="Оболочка">
    <button type="button" class="${sh==="lk"?"active":""}" onclick="evSetShell('lk')">ЛК</button>
    <button type="button" class="${sh==="platform"?"active":""}" onclick="evSetShell('platform')">Платформа</button>
  </div>`;
}

function evRenderLkSidebar(route) {
  const pubCnt = EV.events.filter(e => e.status === "APPROVED").length;
  return `<aside class="lk-sb" aria-label="Меню личного кабинета РСО">
    <a class="lk-sb-user" href="proto/lk/index.html?v=rso57">
      <img class="lk-sb-av" src="proto/img/avatar-sokolov.jpg" alt="Александр Соколов">
      <div style="min-width:0"><div style="font-weight:700;font-size:13px">Александр Соколов</div><div class="small" style="font-size:11px">Москва · ЛК РСО</div></div>
    </a>
    <div class="lk-sb-grp">Мероприятия</div>
    <nav class="lk-sb-nav">
      <a class="lk-sb-link ${route.area==="catalog"?"active":""}" href="#/catalog"><span>🎟 Витрина и пакеты</span><span class="lk-sb-cnt">${pubCnt}</span></a>
      <a class="lk-sb-link ${route.area==="calendar"?"active":""}" href="#/calendar"><span>📅 Деловой календарь</span></a>
      <a class="lk-sb-link ${route.area==="my-tickets"?"active":""}" href="#/my-tickets"><span>🧾 Мои билеты</span><span class="lk-sb-cnt">${EV.orders.length}</span></a>
      <a class="lk-sb-link ${route.area==="organizer"?"active":""}" href="#/organizer"><span>🎛 Кабинет организатора</span></a>
    </nav>
    <div class="lk-sb-grp">Платформа РСО</div>
    <nav class="lk-sb-nav">
      <a class="lk-sb-link" href="proto/?v=rso57#/offers"><span>📦 Предложения</span></a>
      <a class="lk-sb-link" href="proto/?v=rso57#/requests"><span>📋 Запросы и тендеры</span></a>
      <a class="lk-sb-link" href="proto/?v=rso57#/companies/101"><span>🏢 Компании</span></a>
      <a class="lk-sb-link" href="proto/?v=rso57#/people/a_sokolov"><span>👤 Люди и эксперты</span></a>
    </nav>
    <div class="lk-sb-grp">Управление</div>
    <nav class="lk-sb-nav">
      <a class="lk-sb-link ${route.area==="admin"||route.area==="admin_manage"?"active":""}" href="#/admin"><span>🛡️ Админка мероприятий</span></a>
      <a class="lk-sb-link" href="proto/admin/index.html?v=rso57"><span>⚙️ Единая админка</span></a>
    </nav>
  </aside>`;
}

function evRender() {
  const route = evParseRoute();
  if (route.area === "organizer" && route.sub) EV.orgTab = route.sub;
  if (route.area === "admin" && route.sub) EV.adminTab = route.sub;
  document.querySelectorAll("#ev-pb-nav button").forEach(b => {
    const key = route.area === "org_manage" ? "organizer" : (route.area === "admin_manage" ? "admin" : route.area);
    b.classList.toggle("active", b.dataset.evnav === key);
  });
  const tktCnt = ev$("ev-cnt-tkt"), modCnt = ev$("ev-cnt-mod");
  if (tktCnt) tktCnt.textContent = String(EV.orders.filter(o => o.status !== "REFUNDED").length);
  if (modCnt) modCnt.textContent = String(EV.events.filter(e => e.status === "PENDING_REVIEW").length);

  evRenderStatusStrip(route);
  const app = ev$("ev-app");
  if (!app) return;

  let content = "";
  if (route.area === "catalog") content = evRenderCatalogPage(false);
  else if (route.area === "calendar") content = evRenderCatalogPage(true);
  else if (route.area === "detail") content = evRenderDetailPage(route.sub);
  else if (route.area === "my-tickets") content = evRenderMyTicketsPage();
  else if (route.area === "organizer") content = evRenderOrganizerPage();
  else if (route.area === "org_manage") content = evRenderManageEventPage(route.sub, "organizer");
  else if (route.area === "admin") content = evRenderAdminPage();
  else if (route.area === "admin_manage") content = evRenderManageEventPage(route.sub, "admin");
  else content = evRenderCatalogPage(false);

  const inLk = EV.shell === "lk" && EV.role !== "GUEST";
  app.className = inLk ? "app in-lk-shell" : "app";
  app.innerHTML = inLk ? `<div class="lk-shell">${evRenderLkSidebar(route)}<div class="lk-shell-main">${content}</div></div>` : content;
}

window.addEventListener("hashchange", () => { evRender(); window.scrollTo(0, 0); });
document.addEventListener("click", e => { document.querySelectorAll("details.ev-menu[open]").forEach(d => { if (!d.contains(e.target)) d.open = false; }); });
evRender();
