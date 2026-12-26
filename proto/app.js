// Hash router & dual-stage shell (Stage 1: inside LK with sidebar | Stage 2: open platform without sidebar)
const MARKET_AREAS = new Set(["offers", "offer_detail", "requests", "req_detail", "company", "person", "people", "companies"]);

(function initShellModeFromQuery() {
  try {
    const q = new URLSearchParams(location.search).get("shell");
    if (q === "lk" || q === "platform") S.shellMode = q;
    else if (!S.shellMode) S.shellMode = "platform";
  } catch (e) {
    if (!S.shellMode) S.shellMode = "platform";
  }
})();

function setShellMode(mode) {
  S.shellMode = mode === "platform" ? "platform" : "lk";
  if (S.shellMode === "lk" && S.pvRole === "GUEST") {
    S.pvRole = "AUTH";
    toast("В личном кабинете пользователь авторизован (переключено на роль «Участник»)");
  }
  saveState();
  render();
}

function go(hash) {
  if (hash === "#/lk/profile" || hash === "#/lk/contacts" || hash === "#/lk/security") { location.href = "lk/index.html"; return; }
  if (hash === "#/lk/offers") { location.href = "lk/index.html?tab=offers"; return; }
  if (location.hash === hash) render();
  else location.hash = hash;
}

function parseRoute() {
  const rawH = (location.hash || "#/people/a_sokolov").replace(/^#\/?/, "");
  const [pathPart, queryPart] = rawH.split("?");
  const params = new URLSearchParams(queryPart || "");
  const parts = pathPart.split("/").filter(Boolean);
  if (!parts.length) return { area: "lk", sub: "profile", params };
  if (parts[0] === "lk") return { area: "lk", sub: parts[1] || "profile", params };
  if (!parts[1] && ["people","companies"].includes(parts[0])) return {area:parts[0],params};
  if (parts[0] === "people") return { area: "person", sub: parts[1] || S.user.handle, params };
  if (parts[0] === "offers") return parts[1] ? { area: "offer_detail", sub: parts[1], params } : { area: "offers", sub: "", params };
  if (parts[0] === "requests") return parts[1] ? { area: "req_detail", sub: parts[1], params } : { area: "requests", sub: "", params };
  if (parts[0] === "companies" || parts[0] === "company") return { area: "company", sub: parts[1] || "101", params };
  if (parts[0] === "admin") {
    if (parts[1] === "users") return { area: "admin_user", sub: parts[2] || "4082", params };
    return { area: "admin", sub: parts[1] || "overview", params };
  }
  return { area: "lk", sub: "profile", params };
}

function updateHeaderBadges() {
  const pend = S.user.offers.filter(o => o.status === "PENDING_REVIEW").length;
  const lkCnt = $("cnt-lk-off"), modCnt = $("cnt-mod");
  if (lkCnt) lkCnt.textContent = String(S.user.offers.length);
  if (modCnt) modCnt.textContent = String(pend + S.demoModQueueOrgs.length + S.user.requests.filter(r => r.status === "PENDING_REVIEW").length);
}

function setActiveNav(key) {
  document.querySelectorAll("#pb-nav button").forEach(b => b.classList.toggle("active", b.dataset.nav === key));
}

function renderLkSidebar(route) {
  const pubOffCnt = (S.user.offers || []).filter(o => RSO_RULES.canViewOffer(o, "GUEST", 0, {})).length;
  const pubReqCnt = (S.user.requests || []).filter(r => r.status === "APPROVED" || r.status === "COMPLETED").length;
  const myOffCnt = (S.user.offers || []).filter(o => o.status !== "DELETED").length;
  const myReqCnt = (S.user.requests || []).filter(r => r.status !== "DELETED").length;
  const myCoCnt = (S.user.companies || []).length;
  const u = S.user || {};
  const isAct = a => Array.isArray(a) ? a.includes(route.area) : route.area === a;

  return `<aside class="lk-sb" aria-label="Меню личного кабинета РСО">
    <a class="lk-sb-user" href="lk/index.html">
      ${u.avatarData ? `<img class="lk-sb-av" src="${esc(String(u.avatarData).replace(/^\.\.\/img\//, "img/"))}" alt="${esc(fullName(u))}">` : `<div class="lk-sb-av" style="display:grid;place-items:center;background:var(--navy);color:#fff;font-weight:800;font-size:13px">${esc(((u.firstName||"")[0]||"")+((u.lastName||"")[0]||""))}</div>`}
      <div style="min-width:0">
        <div style="font-weight:700;font-size:13px;line-height:1.2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(fullName(u))}</div>
        <div class="small" style="font-size:11px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(u.city || "Личный кабинет")}</div>
      </div>
    </a>

    <div class="lk-sb-grp">Платформа РСО</div>
    <nav class="lk-sb-nav">
      <a class="lk-sb-link ${isAct(["offers","offer_detail"])?"active":""}" href="#/offers"><span>📦 Предложения</span><span class="lk-sb-cnt">${pubOffCnt}</span></a>
      <a class="lk-sb-link ${isAct(["requests","req_detail"])?"active":""}" href="#/requests"><span>📋 Запросы и тендеры</span><span class="lk-sb-cnt">${pubReqCnt}</span></a>
      <a class="lk-sb-link ${isAct("company")?"active":""}" href="#/companies/101"><span>🏢 Компании</span><span class="lk-sb-cnt">${(S.companies||[]).length}</span></a>
      <a class="lk-sb-link ${isAct("person")?"active":""}" href="#/people/a_sokolov"><span>👤 Люди и эксперты</span><span class="lk-sb-cnt">${(S.otherUsers||[]).length + 1}</span></a>
    </nav>

    <div class="lk-sb-grp">Мой кабинет</div>
    <nav class="lk-sb-nav">
      <a class="lk-sb-link" href="lk/index.html"><span>⚙️ Личные данные</span></a>
      <a class="lk-sb-link" href="lk/index.html?tab=companies"><span>🏛️ Мои компании</span><span class="lk-sb-cnt">${myCoCnt}</span></a>
      <a class="lk-sb-link" href="lk/index.html?tab=offers"><span>⭐ Мои предложения</span><span class="lk-sb-cnt">${myOffCnt}</span></a>
      <a class="lk-sb-link" href="lk/index.html?tab=requests"><span>📨 Мои запросы</span><span class="lk-sb-cnt">${myReqCnt}</span></a>
      <a class="lk-sb-link" href="lk/index.html?tab=applications"><span>📤 Мои заявки</span></a>
    </nav>

    <div class="lk-sb-grp">Управление</div>
    <nav class="lk-sb-nav">
      <a class="lk-sb-link" href="admin/index.html"><span>🛡️ Единая админка</span></a>
      <a class="lk-sb-link" href="#/admin/settings"><span>📚 Справочники</span></a>
    </nav>
  </aside>`;
}

function renderStatusStrip(route) {
  const el = $("status-strip");
  if (MARKET_AREAS.has(route.area)) {
    const mode = S.shellMode === "platform" ? "platform" : "lk";
    const cls = mode === "lk" ? "status-strip st-info" : "status-strip st-warn";
    const txt = mode === "lk"
      ? `<b>🏢 В личном кабинете · Режим <code>b2b.rusport.org</code></b> — рыночные страницы внутри закрытого кабинета с левым меню.`
      : `<b>🌐 На открытой платформе (вид по умолчанию)</b> — полноширинный макет открытого сайта <code>rusport.org</code>; при необходимости можно переключить в вид личного кабинета.`;
    const switcher = `<div class="shell-tog" role="group" aria-label="Режим отображения страницы">
      <button type="button" class="${mode==="lk"?"active":""}" onclick="setShellMode('lk')">🏢 В личном кабинете</button>
      <button type="button" class="${mode==="platform"?"active":""}" onclick="setShellMode('platform')">🌐 На открытой платформе</button>
    </div>`;
    el.className = cls;
    el.innerHTML = `<span>${txt}</span>${switcher}`;
    return;
  }

  let cls = "status-strip", txt = "", right = "";
  if (route.area === "admin_user" || (route.area === "admin" && route.sub === "moderation")) {
    cls += " st-info";
    txt = "<b>Утверждено · Администрирование и модерация</b> — единая очередь предложений, запросов и заявок компаний";
    right = `<a href="#/people/${esc(S.user.handle)}">Открыть профиль →</a>`;
  } else {
    cls += " st-draft";
    txt = route.sub === "settings" ? "<b>Утверждено</b> · 05 · Настройки · Справочники (15 уникальных справочников в 3 группах)" : "<b>Утверждено · Админка</b> — структура сведена из живой b2b.rusport.org/admin и ТЗ 01";
    right = `<a href="../index.html">← Хаб прототипов</a>`;
  }
  el.className = cls;
  el.innerHTML = `<span>${txt}</span><span>${right}</span>`;
}

function render() {
  const r = parseRoute();
  // Guest preview automatically switches to open platform shell (guests cannot be inside closed LK)
  if (MARKET_AREAS.has(r.area) && S.pvRole === "GUEST" && S.shellMode !== "platform") {
    S.shellMode = "platform";
  }
  updateHeaderBadges();
  renderStatusStrip(r);
  const app = $("app");
  let html = "";

  const hashChanged = window._lastAppliedHash !== location.hash;
  window._lastAppliedHash = location.hash;
  if (r.area === "lk") {
    if (r.sub === "companies") { setActiveNav("company"); html = renderCompanyPlaceholder("companies"); }
    else if (r.sub === "offers") { location.replace("lk/index.html?tab=offers"); return; }
    else { location.replace("lk/index.html"); return; }
  } else if (r.area === "people" || r.area === "companies") {
    setActiveNav(r.area==="people"?"person":"company");
    html = renderDirectory(r.area,r.params);
  } else if (r.area === "person") {
    setActiveNav("person");
    html = renderPersonPage(false, r.sub);
  } else if (r.area === "admin_user") {
    setActiveNav("admin_user");
    html = renderAdminUserPage(r.sub);
  } else if (r.area === "admin") {
    setActiveNav(r.sub === "settings" ? "admin_settings" : (r.sub === "moderation" ? "admin_mod" : "admin_more"));
    if (r.sub === "moderation") html = renderAdminModeration();
    else if (r.sub === "directory") html = renderAdminDirectory();
    else if (r.sub === "content") html = renderAdminContent();
    else if (r.sub === "settings") html = renderAdminSettings();
    else if (r.sub === "more") html = renderAdminMore();
    else html = renderAdminOverview();
  } else if (r.area === "offers") {
    setActiveNav("offers");
    S.catOfferAuthor = (r.params && r.params.has("author")) ? (r.params.get("author") || null) : null;
    if (hashChanged && r.params) {
      if (r.params.has("kind")) { S.catOfferKind = r.params.get("kind") || "ALL"; S.catOfferSubj = r.params.get("subj") || ""; }
      else if (r.params.has("subj")) { S.catOfferSubj = r.params.get("subj") || ""; }
    }
    html = renderOffersCatalog();
  } else if (r.area === "offer_detail") {
    setActiveNav("offers");
    html = renderOfferDetail(r.sub);
  } else if (r.area === "requests") {
    setActiveNav("requests");
    S.catReqAuthor = (r.params && r.params.has("author")) ? (r.params.get("author") || null) : null;
    if (hashChanged && r.params) {
      if (r.params.has("kind")) { S.catReqKind = r.params.get("kind") || "ALL"; S.catReqSubj = r.params.get("subj") || ""; }
      else if (r.params.has("subj")) { S.catReqSubj = r.params.get("subj") || ""; }
      if (r.params.has("status")) { S.catReqStatus = r.params.get("status") || "APPROVED"; }
    }
    html = renderRequestsCatalog();
  } else if (r.area === "req_detail") {
    setActiveNav("requests");
    html = renderRequestDetail(r.sub);
  } else if (r.area === "company") {
    setActiveNav("company");
    html = renderCompanyPage(r.sub);
  }

  const useLkShell = MARKET_AREAS.has(r.area) && S.shellMode !== "platform";
  app.classList.toggle("in-lk-shell", useLkShell);
  app.innerHTML = useLkShell
    ? `<div class="lk-shell">${renderLkSidebar(r)}<div class="lk-shell-main">${html}</div></div>`
    : html;
}

window.addEventListener("hashchange", () => { render(); window.scrollTo({ top: 0 }); });
document.addEventListener("DOMContentLoaded", render);
