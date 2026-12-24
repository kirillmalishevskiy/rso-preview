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
  if (modCnt) modCnt.textContent = String(pend + S.demoModQueueOrgs.length + S.user.requests.filter(r=>r.status==="PENDING_REVIEW").length);
}

function setActiveNav(key) {
  document.querySelectorAll("#pb-nav button").forEach(b => b.classList.toggle("active", b.dataset.nav === key));
}

function renderStatusStrip(route) {
  const el = $("status-strip");
  let cls = "status-strip", txt = "", right = "";
  if (route.area === "person") {
    cls += " st-info";
    txt = "<b>На ревью · Профиль участника</b> — разделены личные и корпоративные публикации, проверена приватность";
    right = `<a href="lk/index.html">Личный кабинет →</a>`;
  } else if (route.area === "admin_user" || (route.area === "admin" && route.sub === "moderation")) {
    cls += " st-info";
    txt = "<b>На ревью · Администрирование и модерация</b> — единая очередь предложений, запросов и заявок компаний";
    right = `<a href="#/people/${esc(S.user.handle)}">Открыть профиль →</a>`;
  } else if (route.area === "offers") {
    cls += " st-info";
    txt = "<b>На ревью · Каталог предложений</b> — фильтры, чипсы условий, сортировка по реальной цене и дате";
    right = `<a href="lk/index.html?tab=offers">Мои предложения →</a>`;
  } else if (route.area === "offer_detail") {
    cls += " st-info";
    txt = "<b>На ревью · Карточка предложения</b> — структура под 6 типов, состав, показатели, личное обращение";
    right = `<a href="#/offers">← В каталог</a>`;
  } else if (route.area === "requests") {
    cls += " st-info";
    txt = "<b>На ревью · Запросы и тендеры</b> — единый стиль с каталогом предложений, статусы публикации и приёма";
    right = `<a href="lk/index.html?tab=requests">Мои запросы →</a>`;
  } else if (route.area === "req_detail") {
    cls += " st-info";
    txt = "<b>На ревью · Карточка запроса</b> — 6 ролей, допуск, входящие отклики, выбор исполнителя и итог";
    right = `<a href="#/requests">← К списку запросов</a>`;
  } else if (route.area === "company" || (route.area === "lk" && route.sub === "companies")) {
    cls += " st-info";
    const cObj = findCompanyPub(route.sub);
    txt = "<b>На ревью · Страница компании</b> — позиционирование, предложения, запросы, кейсы, документы, отзывы, новости";
    right = `<a href="lk/index.html?tab=company-${cObj ? cObj.id : 101}">Управлять в ЛК →</a>`;
  } else {
    cls += " st-draft";
    txt = route.sub==="settings" ? "<b>Состав утверждён</b> · Показан образец данных" : "<b>Черновик навигации админки</b> — структура сведена из живой b2b.rusport.org/admin и ТЗ 01";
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
    app.innerHTML = renderPersonPage(false, r.sub);
  } else if (r.area === "admin_user") {
    setActiveNav("admin_user");
    app.innerHTML = renderAdminUserPage(r.sub);
  } else if (r.area === "admin") {
    setActiveNav(r.sub === "settings" ? "admin_settings" : (r.sub === "moderation" ? "admin_mod" : "admin_more"));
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
