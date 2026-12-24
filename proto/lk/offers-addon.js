// Standalone Offer addon for the original approved lk-v01 UI (shared localStorage with proto/)
(function () {
  const KEY = "rso_unified_proto_v1";
  const KIND_META = {
    expert_offer: { lbl: "Экспертиза и услуги", badge: "b-info", color: "#2563eb" },
    sponsor_inventory: { lbl: "Рекламный инвентарь", badge: "b-err", color: "#e31e24" },
    project_initiative: { lbl: "Проект / инициатива", badge: "b-ok", color: "#059669" }
  };
  const FORMATS = {
    expert_offer: ["Выступление / спикер", "Консалтинг / аудит", "Мастер-класс / тренинг", "Менторство / наставничество", "Комментарий для СМИ", "Проектная работа"],
    sponsor_inventory: ["Амбассадор / участие звезды", "Цифровой / соцсети / медиа", "Спецпроект / активация", "Интеграция на мероприятии"],
    project_initiative: ["Грант / финансирование", "КСО / спонсорство", "Товарная / бартерная помощь", "Инфоподдержка", "Волонтёрство / участие людей"]
  };
  const AUDIENCES = ["Клубы и лиги", "Федерации и ассоциации", "Госорганы и учреждения", "Объекты и фитнес", "Бизнес / бренды / спонсоры", "Детско-юношеский спорт и школы", "Частные лица / болельщики (B2C)"];
  const RESTRICTIONS = ["Без ограничений", "Алкоголь", "Табак / вейпы", "Беттинг / букмекеры", "Крипта / 18+"];
  const DEFAULT_OFFERS = [
    { id: "o1", kind: "expert_offer", format: "Консалтинг / аудит", title: "Аудит коммерциализации спортивного объекта или лиги", desc: "Разбор билетной воронки, спонсорских пакетов, загрузки площадок и план роста выручки на 12 месяцев.", price: "от 150 000 ₽", mode: "Офлайн / онлайн · РФ и СНГ", kpis: [["12 лет", "опыт на аренах"], ["+28%", "ср. рост выручки"]], audience: ["Клубы и лиги", "Объекты и фитнес"], restrictions: ["Без ограничений"], status: "APPROVED", createdAt: "10.12.2026", rejectReason: "" },
    { id: "o2", kind: "sponsor_inventory", format: "Интеграция на мероприятии", title: "Партнёрские слоты и выступления на серии форумов «СпортБизнес 2027»", desc: "Брендирование деловой зоны, доступ к ЛПР клубов и арен, нативные кейсы и упоминания в каналах.", price: "от 250 000 ₽", mode: "Москва / регионы", kpis: [["1 200+", "участников B2B"], ["45 000", "охват Telegram"]], audience: ["Бизнес / бренды / спонсоры"], restrictions: ["Алкоголь", "Табак / вейпы"], status: "APPROVED", createdAt: "12.12.2026", rejectReason: "" },
    { id: "o3", kind: "project_initiative", format: "КСО / спонсорство", title: "Школьная программа «Открытый лёд» — поиск партнёров на экипировку", desc: "Инициатива для 6 региональных спортшкол: ищем бренды и фонды на форму и мастер-классы с тренерами.", price: "по договорённости / бартер", mode: "РФ · 6 регионов", kpis: [["320", "детей"], ["6", "регионов"]], audience: ["Детско-юношеский спорт и школы", "Бизнес / бренды / спонсоры"], restrictions: ["Без ограничений"], status: "PENDING_REVIEW", createdAt: "23.12.2026", rejectReason: "" }
  ];

  function loadShared() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.user && Array.isArray(parsed.user.offers)) return parsed;
      }
    } catch (e) {}
    return { user: { id: 4082, offers: JSON.parse(JSON.stringify(DEFAULT_OFFERS)), audit: [] } };
  }
  function saveShared(data) {
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) {}
  }
  function getOffers() { return loadShared().user.offers; }
  function updateOffers(mutator, auditAction, auditDetail) {
    const data = loadShared();
    mutator(data.user.offers);
    if (auditAction && Array.isArray(data.user.audit)) {
      const d = new Date(), p = n => String(n).padStart(2, "0");
      data.user.audit.unshift({ ts: `${p(d.getDate())}.${p(d.getMonth()+1)}.${d.getFullYear()} ${p(d.getHours())}:${p(d.getMinutes())}`, actor: `${S.user.firstName} ${S.user.lastName}`.trim(), action: auditAction, detail: auditDetail });
    }
    saveShared(data);
    updateSbCnt();
  }
  function updateSbCnt() {
    const el = document.getElementById("sb-offers");
    if (el) el.textContent = String(getOffers().length);
  }
  function stBadge(st) {
    if (st === "APPROVED") return `<span class="badge b-ok">Опубликовано</span>`;
    if (st === "PENDING_REVIEW") return `<span class="badge b-warn">На модерации</span>`;
    if (st === "REJECTED") return `<span class="badge b-err">Отклонено</span>`;
    return `<span class="badge">Черновик</span>`;
  }

  window._lkOfferFilter = "ALL";
  window.renderProfileOffers = function () {
    const offers = getOffers();
    const f = window._lkOfferFilter;
    const list = f === "ALL" ? offers : offers.filter(o => o.status === f);
    const pend = offers.filter(o => o.status === "PENDING_REVIEW").length;
    return `
    <div class="card stack">
      <div class="row">
        <div>
          <h2 style="margin:0">Мои предложения (<code>Offer</code>)</h2>
          <div class="small" style="margin-top:3px">Создавать может любой зарегистрированный пользователь. После отправки статус становится <b>«На модерации»</b> — после одобрения админом предложение появляется на <code>/people/${esc(S.user.handle)}</code>.</div>
        </div>
        <div class="flex">
          <a class="btn btn-sm" href="../#/admin/moderation">Очередь модерации (${pend}) ↗</a>
          <button type="button" class="btn btn-primary btn-sm" onclick="openLkOfferModal(null)">+ Создать предложение</button>
        </div>
      </div>

      <div class="flex" style="gap:6px">
        ${[["ALL", `Все (${offers.length})`], ["APPROVED", "Опубликовано"], ["PENDING_REVIEW", `На модерации (${pend})`], ["REJECTED", "Отклонено"], ["DRAFT", "Черновики"]].map(([k, l]) =>
          `<button type="button" class="btn btn-sm ${f===k ? "btn-primary" : ""}" onclick="window._lkOfferFilter='${k}';render()">${l}</button>`
        ).join("")}
      </div>

      ${list.length ? list.map(o => {
        const km = KIND_META[o.kind] || KIND_META.expert_offer;
        return `<div class="card stack-sm" style="border-left:4px solid ${o.status==="PENDING_REVIEW"?"#d97706":o.status==="REJECTED"?"#dc2626":km.color};background:${o.status==="PENDING_REVIEW"?"#fffdf5":o.status==="REJECTED"?"#fefafa":"#fff"}">
          <div class="row">
            <div class="flex" style="gap:6px"><span class="badge ${km.badge}">${esc(km.lbl)}</span><span class="badge">${esc(o.format)}</span>${stBadge(o.status)}</div>
            <div class="flex" style="gap:6px">
              <b class="num">${esc(o.price)}</b>
              <button type="button" class="btn btn-sm" onclick="openLkOfferModal('${esc(o.id)}')">Править</button>
              ${(o.status==="DRAFT"||o.status==="REJECTED") ? `<button type="button" class="btn btn-sm btn-primary" onclick="submitLkOffer('${esc(o.id)}')">На модерацию</button>` : ""}
              <button type="button" class="btn btn-sm" style="color:var(--red)" onclick="deleteLkOffer('${esc(o.id)}')">Удалить</button>
            </div>
          </div>
          <div><b>${esc(o.title)}</b><div class="small" style="margin-top:3px">${esc(o.desc)}</div></div>
          <div class="flex" style="gap:6px">
            <span class="badge">📍 ${esc(o.mode || "По договорённости")}</span>
            ${(o.audience || []).slice(0,2).map(a => `<span class="badge">Для: ${esc(a)}</span>`).join("")}
            ${o.restrictions && !o.restrictions.includes("Без ограничений") ? `<span class="badge b-warn">Ограничения: ${esc(o.restrictions.join(", "))}</span>` : ""}
          </div>
          ${o.rejectReason ? `<div class="notice notice-err"><b>Причина отклонения от модератора:</b> ${esc(o.rejectReason)} — исправьте и отправьте снова.</div>` : ""}
        </div>`;
      }).join("") : `<div class="notice">В этом статусе предложений пока нет.</div>`}
    </div>`;
  };

  window.openLkOfferModal = function (id) {
    const ex = id ? getOffers().find(x => x.id === id) : null;
    const k = ex ? ex.kind : "expert_offer";
    const aud = ex ? (ex.audience || []) : ["Бизнес / бренды / спонсоры"];
    const res = ex ? (ex.restrictions || []) : ["Без ограничений"];
    window._lkOffId = id || null;
    openM(ex ? "Редактировать предложение (Offer)" : "Новое предложение (Offer)", `
      <div class="notice" style="background:#fffbeb;border:1px solid #fde68a;color:#92400e">После отправки предложение попадает в админку на <b>модерацию</b>. На <code>/people/${esc(S.user.handle)}</code> оно появится сразу после одобрения.</div>
      <div class="grid-2">
        <div class="field"><label>Тип предложения</label><select id="lko-kind" onchange="updateLkOffFmts()">
          <option value="expert_offer" ${k==="expert_offer"?"selected":""}>Экспертиза и услуги</option>
          <option value="sponsor_inventory" ${k==="sponsor_inventory"?"selected":""}>Рекламный / спонсорский инвентарь</option>
          <option value="project_initiative" ${k==="project_initiative"?"selected":""}>Проект / инициатива</option>
        </select></div>
        <div class="field"><label>Формат (OfferFormat)</label><select id="lko-fmt">${FORMATS[k].map(x => `<option ${ex && ex.format===x?"selected":""}>${esc(x)}</option>`).join("")}</select></div>
      </div>
      <div class="field"><label>Название *</label><input id="lko-title" value="${esc(ex?ex.title:"")}" placeholder="Например: Аудит спонсорских пакетов клуба"></div>
      <div class="field"><label>Описание *</label><textarea id="lko-desc" placeholder="Что получит заказчик / партнёр…">${esc(ex?ex.desc:"")}</textarea></div>
      <div class="grid-2">
        <div class="field"><label>Стоимость / условия</label><input id="lko-price" value="${esc(ex?ex.price:"")}" placeholder="от 100 000 ₽ / бартер"></div>
        <div class="field"><label>Формат / география</label><input id="lko-mode" value="${esc(ex?ex.mode:"")}" placeholder="Офлайн РФ / онлайн"></div>
      </div>
      <div class="field"><label>Целевая аудитория</label><div class="flex" style="gap:6px;flex-wrap:wrap">${AUDIENCES.map(a => `<label class="badge" style="cursor:pointer"><input type="checkbox" name="lko-aud" value="${esc(a)}" ${aud.includes(a)?"checked":""}> ${esc(a)}</label>`).join("")}</div></div>
      <div class="field"><label>Ограничения брендов</label><div class="flex" style="gap:6px;flex-wrap:wrap">${RESTRICTIONS.map(b => `<label class="badge" style="cursor:pointer"><input type="checkbox" name="lko-res" value="${esc(b)}" ${res.includes(b)?"checked":""}> ${esc(b)}</label>`).join("")}</div></div>
      <div class="flex" style="padding-top:6px">
        <button type="button" class="btn btn-primary" onclick="saveLkOffer('PENDING_REVIEW')">Отправить на модерацию</button>
        <button type="button" class="btn" onclick="saveLkOffer('DRAFT')">Сохранить черновик</button>
        <button type="button" class="btn" onclick="closeModal()">Отмена</button>
      </div>`);
  };
  window.updateLkOffFmts = function () {
    const k = document.getElementById("lko-kind").value;
    document.getElementById("lko-fmt").innerHTML = FORMATS[k].map(x => `<option>${esc(x)}</option>`).join("");
  };
  window.saveLkOffer = function (st) {
    const title = document.getElementById("lko-title").value.trim();
    const desc = document.getElementById("lko-desc").value.trim();
    if (!title || !desc) return toast("Заполните название и описание");
    const payload = {
      kind: document.getElementById("lko-kind").value,
      format: document.getElementById("lko-fmt").value,
      title, desc,
      price: document.getElementById("lko-price").value.trim() || "по договорённости",
      mode: document.getElementById("lko-mode").value.trim() || "Онлайн / по договорённости",
      audience: [...document.querySelectorAll('input[name="lko-aud"]:checked')].map(el => el.value),
      restrictions: [...document.querySelectorAll('input[name="lko-res"]:checked')].map(el => el.value),
      status: st, rejectReason: ""
    };
    const id = window._lkOffId;
    updateOffers(arr => {
      if (id) { const i = arr.findIndex(x => x.id === id); if (i >= 0) arr[i] = { ...arr[i], ...payload }; }
      else arr.unshift({ id: "o" + Date.now(), createdAt: "24.12.2026", kpis: [], ...payload });
    }, id ? "OFFER_EDIT" : "OFFER_CREATE", `${title} → ${st}`);
    closeModal(); render();
    toast(st === "PENDING_REVIEW" ? "Отправлено на модерацию (видно в админке)" : "Черновик сохранён");
  };
  window.submitLkOffer = function (id) {
    let title = "";
    updateOffers(arr => { const o = arr.find(x => x.id === id); if (o) { o.status = "PENDING_REVIEW"; o.rejectReason = ""; title = o.title; } }, "OFFER_SUBMIT", title);
    render(); toast("Отправлено на модерацию");
  };
  window.deleteLkOffer = function (id) {
    let title = "";
    updateOffers(arr => { const i = arr.findIndex(x => x.id === id); if (i >= 0) { title = arr[i].title; arr.splice(i, 1); } }, "OFFER_DELETE", title);
    render(); toast("Предложение удалено");
  };

  window._origUpdateSb = updateSbCnt;
  updateSbCnt();
  const qp = new URLSearchParams(location.search);
  if (qp.get("tab") === "offers") { S.page = "profile"; S.profileTab = "offers"; render(); }
})();
