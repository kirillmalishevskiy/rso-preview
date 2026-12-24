// Hash router & top-level shell for the unified RSO prototype
function go(hash) {
  if (hash === "#/lk/profile" || hash === "#/lk/contacts" || hash === "#/lk/security") { location.href = "lk/index.html"; return; }
  if (hash === "#/lk/offers") { location.href = "lk/index.html?tab=offers"; return; }
  if (location.hash === hash) render();
  else location.hash = hash;
}

function parseRoute() {
  const h = (location.hash || "#/people/a_sokolov").replace(/^#\/?/, "");
  const parts = h.split("/").filter(Boolean);
  if (!parts.length) return { area: "lk", sub: "profile" };
  if (parts[0] === "lk") return { area: "lk", sub: parts[1] || "profile" };
  if (parts[0] === "people") return { area: "person", sub: parts[1] || S.user.handle };
  if (parts[0] === "offers") return parts[1] ? { area: "offer_detail", sub: parts[1] } : { area: "offers", sub: "" };
  if (parts[0] === "requests") return parts[1] ? { area: "req_detail", sub: parts[1] } : { area: "requests", sub: "" };
  if (parts[0] === "companies" || parts[0] === "company") return { area: "company", sub: parts[1] || "101" };
  if (parts[0] === "admin") {
    if (parts[1] === "users") return { area: "admin_user", sub: parts[2] || "4082" };
    return { area: "admin", sub: parts[1] || "overview" };
  }
  return { area: "lk", sub: "profile" };
}

function updateHeaderBadges() {
  const pend = S.user.offers.filter(o => o.status === "PENDING_REVIEW").length;
  const lkCnt = $("cnt-lk-off"), modCnt = $("cnt-mod");
  if (lkCnt) lkCnt.textContent = String(S.user.offers.length);
  if (modCnt) modCnt.textContent = String(pend + S.demoModQueueOrgs.length);
}

function setActiveNav(key) {
  document.querySelectorAll("#pb-nav button").forEach(b => b.classList.toggle("active", b.dataset.nav === key));
}

function renderStatusStrip(route) {
  const el = $("status-strip");
  let cls = "status-strip", txt = "", right = "";
  if (route.area === "lk" && route.sub !== "offers" && route.sub !== "companies") {
    cls += " st-ok";
    txt = "<b>Утверждено · «Мои данные»</b> — перенесено из lk-v01 (единый state с /people и админкой)";
    right = `<a href="#/lk/offers">Перейти к Offer →</a>`;
  } else if (route.area === "lk" && route.sub === "offers") {
    cls += " st-warn";
    txt = "<b>В работе · Offer пользователя</b> — любой зарегистрированный создаёт 3 типа, публикация идёт <b>на модерацию</b>";
    right = `<a href="#/admin/moderation">Проверить очередь модерации →</a>`;
  } else if (route.area === "person") {
    cls += " st-info";
    txt = "<b>На ревью · Публичная страница пользователя (/people/:handle)</b> — предложения, о себе, контакты с брендовыми иконками, компании";
    right = `<a href="lk/index.html?tab=offers">Править Offer в ЛК →</a>`;
  } else if (route.area === "admin_user" || (route.area === "admin" && route.sub === "moderation")) {
    cls += " st-info";
    txt = "<b>На ревью · Админка и модерация</b> — изменения синхронны с ЛК и публичными карточками";
    right = `<a href="#/people/${esc(S.user.handle)}">Открыть /people →</a>`;
  } else if (route.area === "offers") {
    cls += " st-info";
    txt = "<b>На ревью · Каталог предложений (/offers)</b> — сайдбар фильтров, переключение «Плитка / Список», чипсы условий";
    right = `<a href="lk/index.html?tab=offers">Мои предложения в ЛК →</a>`;
  } else if (route.area === "offer_detail") {
    cls += " st-info";
    txt = "<b>На ревью · Карточка предложения (/offers/:id)</b> — 2/3 описание, KPI, классификация, файлы · 1/3 цена, автор и CTA";
    right = `<a href="#/offers">← В каталог предложений</a>`;
  } else if (route.area === "requests") {
    cls += " st-info";
    txt = "<b>На ревью · Запросы и тендеры (/requests)</b> — единый стиль с /offers, статусы «Опубликовано / Завершено»";
    right = `<a href="lk/index.html?tab=requests">Мои запросы в ЛК →</a>`;
  } else if (route.area === "req_detail") {
    cls += " st-info";
    txt = "<b>На ревью · Карточка запроса (/requests/:id)</b> — 2/3 ТЗ, воронка сделки, файлы · 1/3 бюджет, срок и отклик";
    right = `<a href="#/requests">← К списку запросов</a>`;
  } else if (route.area === "company" || (route.area === "lk" && route.sub === "companies")) {
    cls += " st-info";
    txt = "<b>На ревью · Страница компании (/companies/:id)</b> — вёрстка 2/3 + 1/3: предложения, запросы, медиа, портфолио, мероприятия";
    right = `<a href="lk/index.html?tab=company-101">Править компанию в ЛК →</a>`;
  } else {
    cls += " st-draft";
    txt = "<b>Черновик навигации админки</b> — структура сведена из живой b2b.rusport.org/admin и ТЗ 01";
    right = `<a href="../index.html">← Хаб прототипов</a>`;
  }
  el.className = cls;
  el.innerHTML = `<span>${txt}</span><span>${right}</span>`;
}

function render() {
  const r = parseRoute();
  updateHeaderBadges();
  renderStatusStrip(r);
  const app = $("app");

  if (r.area === "lk") {
    if (r.sub === "companies") { setActiveNav("company"); app.innerHTML = renderCompanyPlaceholder("companies"); }
    else if (r.sub === "offers") { location.replace("lk/index.html?tab=offers"); }
    else { location.replace("lk/index.html"); }
  } else if (r.area === "person") {
    setActiveNav("person");
    app.innerHTML = renderPersonPage(false);
  } else if (r.area === "admin_user") {
    setActiveNav("admin_user");
    app.innerHTML = renderAdminUserPage();
  } else if (r.area === "admin") {
    setActiveNav(r.sub === "moderation" ? "admin_mod" : "admin_more");
    if (r.sub === "moderation") app.innerHTML = renderAdminModeration();
    else if (r.sub === "directory") app.innerHTML = renderAdminDirectory();
    else if (r.sub === "content") app.innerHTML = renderAdminContent();
    else if (r.sub === "settings") app.innerHTML = renderAdminSettings();
    else if (r.sub === "more") app.innerHTML = renderAdminMore();
    else app.innerHTML = renderAdminOverview();
  } else if (r.area === "offers") {
    setActiveNav("offers");
    app.innerHTML = renderOffersCatalog();
  } else if (r.area === "offer_detail") {
    setActiveNav("offers");
    app.innerHTML = renderOfferDetail(r.sub);
  } else if (r.area === "requests") {
    setActiveNav("requests");
    app.innerHTML = renderRequestsCatalog();
  } else if (r.area === "req_detail") {
    setActiveNav("requests");
    app.innerHTML = renderRequestDetail(r.sub);
  } else if (r.area === "company") {
    setActiveNav("company");
    app.innerHTML = renderCompanyPage(r.sub);
  }
}

window.addEventListener("hashchange", () => { render(); window.scrollTo({ top: 0 }); });
document.addEventListener("DOMContentLoaded", render);
