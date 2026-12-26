// Shared UI helpers, pickers, and Offer create/edit modal
const $ = id => document.getElementById(id);
const esc = s => String(s ?? "").replace(/[&<>"']/g, m => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]));
const fullName = u => `${u.firstName || ""} ${u.lastName || ""}`.trim();
const offerOwnerUser = o => {
  const uid = Number((o && o.ownerUserId) || (S.user && S.user.id) || 0);
  if (S.user && Number(S.user.id) === uid) return S.user;
  return (S.otherUsers || []).find(p => Number(p.id) === uid) || S.user;
};
const initials = u => (((u.firstName||"")[0]||"") + ((u.lastName||"")[0]||"")).toUpperCase() || "У";
const avatarHtml = (u, cls="avatar-sm") => {
  const s = u && u.avatarData ? String(u.avatarData).replace(/^\.\.\/img\//, "img/") : "";
  return `<div class="${cls}">${s ? `<img src="${esc(s)}" alt="">` : esc(initials(u))}</div>`;
};

function toast(msg) {
  const t = $("toast"); t.textContent = msg; t.classList.add("show");
  clearTimeout(window._tt); window._tt = setTimeout(() => t.classList.remove("show"), 2600);
}
function openM(titleOrHtml, maybeBody) {
  $("modal").innerHTML = maybeBody !== undefined ? `<h3>${esc(titleOrHtml)}</h3>${maybeBody}` : titleOrHtml;
  $("modal-bg").classList.add("open");
}
function closeM() { $("modal-bg").classList.remove("open"); }
function closeModal() { closeM(); }

function openHandleModal() {
  rsoOpenHandleModal({
    isAdmin: location.hash.startsWith("#/admin"),
    getUser: () => S.user,
    openFn: (title, body) => openM(title, body),
    closeName: "closeM",
    closeCall: () => closeM(),
    onSaved: (oldH, newH) => logAudit("HANDLE_CHANGE", `${oldH} → ${newH}`, location.hash.startsWith("#/admin") ? "Админ" : fullName(S.user))
  });
}

function calcUserProfile(u) {
  if (window.RSO_D04 && RSO_D04.calcUserProfileD04) {
    return RSO_D04.calcUserProfileD04(u);
  }
  return { pct: 0, missing: [] };
}

function openCityPicker() {
  window._cityQ = "";
  openM("Выбор города (регион подставится сам)", `
    <div class="field"><label>Поиск города (демо ${DICTS.cities.length} / ~1 126 РФ + 14 столиц в проде)</label>
    <input id="cp-q" placeholder="Москва, Сочи, Казань, Минск…" oninput="window._cityQ=this.value;renderCityList()"></div>
    <div id="cp-list" style="max-height:280px;overflow:auto;display:grid;gap:4px"></div>
    <div class="flex"><button class="btn" onclick="closeM()">Закрыть</button></div>`);
  renderCityList();
  setTimeout(() => { const el = $("cp-q"); if (el) el.focus(); }, 20);
}
function renderCityList() {
  const q = (window._cityQ || "").trim().toLowerCase();
  const list = DICTS.cities.filter(c => !q || c.city.toLowerCase().includes(q) || c.region.toLowerCase().includes(q)).slice(0, 40);
  const customBtn = `<button type="button" class="btn" style="justify-content:space-between;border-style:dashed" onclick="openCustomCityForm()"><span>Другое · указать свой город и регион</span><span class="small">Вручную</span></button>`;
  $("cp-list").innerHTML = (list.map(c => `
    <button type="button" class="btn" style="justify-content:space-between" onclick="pickCityUnified('${esc(c.city)}','${esc(c.region)}','${esc(c.country)}')">
      <span>${geoInlineHtml(c.country, c.city, c.region, {sm:true})}</span><span class="small">${esc(c.country)}</span>
    </button>`).join("") || `<div class="notice">Город не найден в списке.</div>`) + customBtn;
}
function openCustomCityForm() {
  const q = (window._cityQ || "").trim();
  const curCountry = S.user.country || "Россия";
  openM("Указать город и регион", `
    <div class="field"><label>Город *</label><input id="cc-city" value="${esc(q)}" placeholder="Например, Альметьевск"></div>
    <div class="field"><label>Регион / область *</label><input id="cc-region" value="${esc(S.user.region||"")}" placeholder="Например, Республика Татарстан"></div>
    <div class="flex"><button type="button" class="btn btn-primary" onclick="saveCustomCity()">Сохранить</button><button type="button" class="btn" onclick="openCityPicker()">Назад</button></div>
  `);
  setTimeout(() => { const el = $("cc-city"); if (el) el.focus(); }, 20);
}
function saveCustomCity() {
  const city = ($("cc-city")?.value || "").trim();
  const region = ($("cc-region")?.value || "").trim();
  if (!city || !region) { toast("Укажите город и регион"); return; }
  pickCityUnified(city, region, S.user.country || "Россия");
}
function pickCityUnified(city, region, country) {
  S.user.city = city; S.user.region = region; S.user.country = country || "Россия";
  logAudit("UPDATE_GEO", `${city}, ${region}`); closeM(); render(); toast(`Город: ${city}`);
}

function openMultiPicker(field, title, groups, maxCount) {
  window._mp = { field, title, groups, maxCount, sel: [...(S.user[field] || [])], q: "" };
  openM(title, `
    <div class="row"><input id="mp-q" style="flex:1;padding:7px 10px;border:1px solid #cbd5e1;border-radius:8px" placeholder="Поиск…" oninput="window._mp.q=this.value;renderMpList()">
      <span class="badge b-navy num" id="mp-cnt">${window._mp.sel.length} / ${maxCount}</span></div>
    <div id="mp-list" style="max-height:320px;overflow:auto;display:grid;gap:10px"></div>${refOther(field)}
    <div class="flex"><button class="btn btn-primary" onclick="applyMpUnified()">Сохранить</button><button class="btn" onclick="closeM()">Отмена</button></div>`);
  renderMpList();
  setTimeout(() => { const el = $("mp-q"); if (el) el.focus(); }, 20);
}
function renderMpList() {
  const p = window._mp, q = p.q.trim().toLowerCase();
  $("mp-cnt").textContent = `${p.sel.length} / ${p.maxCount}`;
  $("mp-list").innerHTML = p.groups.map(({ group: g, items }) => {
    const vis = items.filter(x => !q || x.toLowerCase().includes(q) || RSO_D04.byDict("Specialization").some(i=>i.name===x && RSO_D04.matchesSearch(i,q)));
    if (!vis.length) return "";
    return `<div><div class="small" style="font-weight:700;margin-bottom:5px" ${window._mp.field==="directions"?"hidden":""}>${esc(g)}</div><div class="chips">${vis.map(it => {
      const on = p.sel.includes(it);
      return `<button type="button" class="chip chip-btn ${on ? "sel" : ""}" onclick="toggleMpUnified('${esc(it)}')">${on ? "✓ " : ""}${esc(it)}</button>`;
    }).join("")}</div></div>`;
  }).join("") || `<div class="notice">Ничего не найдено</div>`;
}
function toggleMpUnified(it) {
  const p = window._mp, i = p.sel.indexOf(it);
  if (i >= 0) p.sel.splice(i, 1);
  else if (p.sel.length >= p.maxCount) return toast(`Максимум: ${p.maxCount}`);
  else p.sel.push(it);
  renderMpList();
}
function applyMpUnified() {
  const p = window._mp; S.user[p.field] = [...p.sel];
  logAudit("UPDATE_DICT", `${p.field}: ${p.sel.length} шт.`); closeM(); render(); toast("Сохранено");
}

function openSupportModal(kind) {
  const isE = kind === "email", cur = isE ? S.user.loginEmail : S.user.regPhone;
  openM(`Заявка на смену ${isE ? "Email" : "телефона"}`, `
    <div class="small">Текущее значение: <code>${esc(cur)}</code>. Смена выполняется только через проверку поддержки.</div>
    <div class="field"><label>Новое значение*</label><input id="sup-new" placeholder="${isE ? "new@domain.ru" : "+7 9XX XXX-XX-XX"}"></div>
    <div class="field"><label>Комментарий</label><textarea id="sup-note" placeholder="Причина смены…"></textarea></div>
    <div class="flex"><button class="btn btn-primary" onclick="if(!$('sup-new').value.trim())return toast('Укажите новое значение');logAudit('SUPPORT_TICKET','Заявка на смену ${kind}');closeM();toast('Заявка отправлена в поддержку')">Отправить заявку</button><button class="btn" onclick="closeM()">Отмена</button></div>`);
}

function openAvatarModal() {
  openM("Фото профиля (аватар)", `
    <div class="small">JPG / PNG / WebP до 5 МБ · при сохранении обрезается в квадрат 256×256 WebP без метаданных.</div>
    <input type="file" accept="image/*" onchange="handleAvatarFile(this)">
    <div class="flex">${S.user.avatarData ? `<button class="btn btn-outline-danger" onclick="S.user.avatarData='';saveState();closeM();render();toast('Аватар удалён')">Удалить фото</button>` : ""}<button class="btn" onclick="closeM()">Закрыть</button></div>`);
}
function handleAvatarFile(inp) {
  const f = inp.files && inp.files[0]; if (!f) return;
  const r = new FileReader();
  r.onload = () => { S.user.avatarData = r.result; logAudit("AVATAR_UPDATE", f.name); closeM(); render(); toast("Фото обновлено"); };
  r.readAsDataURL(f);
}

function offerStatusBadge(st) {
  if (st === "APPROVED") return `<span class="badge b-ok">Опубликовано</span>`;
  if (st === "COMPLETED") return `<span class="badge">Завершено</span>`;
  if (st === "PENDING_REVIEW") return `<span class="badge b-warn">На проверке</span>`;
  if (st === "REJECTED") return `<span class="badge b-err">Отклонено</span>`;
  if (st === "HIDDEN") return `<span class="badge">Скрыто</span>`;
  if (st === "DELETED") return `<span class="badge">Удалено</span>`;
  return `<span class="badge b-info">Черновик</span>`;
}

function openAnalyticsBannerModal(title) {
  openM("Аналитика РСО · " + title, `<div class="stack-sm">
    <img src="img/banner-fitness.jpg" alt="${esc(title)}" style="width:100%;aspect-ratio:16/10;object-fit:cover;border-radius:12px;border:1px solid var(--line)">
    <div class="notice"><b>${esc(title)}</b> — действующий раздел отраслевой фитнес-аналитики на платформе РСО (ключевые показатели, клубы, студии, тренды). Все баннеры (изображение, заголовок, ссылка перехода, порядок показа и привязка к виду спорта) управляются в разделе <b>«Админка → 04 · Контент → Баннеры»</b>.</div>
    <div class="flex" style="gap:8px;flex-wrap:wrap">
      <a class="btn btn-primary btn-sm" href="https://rusport.org/analytics/fitness" target="_blank" rel="noopener">Открыть страницу фитнес-аналитики ↗</a>
      <a class="btn btn-sm" href="admin/index.html?v=rso59">Управление в «Баннеры»</a>
      <button type="button" class="btn btn-sm" onclick="closeM()">Закрыть</button>
    </div>
  </div>`);
}

function openPlatformFeedbackModal() {
  openM("Обратная связь", `<div class="stack-sm">
    <div class="field"><label>Тема обращения</label>
      <select id="pfb-kind">
        <option value="idea">Идея по развитию</option>
        <option value="ux">Замечание по интерфейсу</option>
        <option value="feature">Предложение по функционалу</option>
        <option value="other">Другое</option>
      </select>
    </div>
    <div class="field"><label>Сообщение *</label><textarea id="pfb-txt" rows="4" placeholder="Опишите идею, замечание или предложение по платформе…"></textarea></div>
    <div class="small">Обращение попадает в очередь команды РСО (та же очередь, что и из ЛК; в демо — локально в этом браузере).</div>
    <div class="flex"><button type="button" class="btn btn-primary" onclick="submitPlatformFeedback()">Отправить</button><button type="button" class="btn" onclick="closeM()">Отмена</button></div>
  </div>`);
}

function submitPlatformFeedback() {
  const txt = ($("pfb-txt")?.value || "").trim();
  if (txt.length < 5) return toast("Напишите минимум 5 символов");
  const kind = $("pfb-kind")?.value || "idea";
  try {
    const key = "rso_lk_feedback_v1";
    const list = JSON.parse(localStorage.getItem(key) || "[]");
    list.unshift({ id: "fb-" + Date.now(), kind, text: txt, user: (window.S && S.user) ? fullName(S.user) : "Гость", createdAt: new Date().toISOString(), status: "NEW" });
    localStorage.setItem(key, JSON.stringify(list));
  } catch (e) {}
  closeM();
  toast("Спасибо! Обратная связь отправлена команде РСО");
}

const RSO_RATE_LABELS = ["Выберите оценку от 1 до 5", "1 из 5 — не рекомендую", "2 из 5 — есть замечания", "3 из 5 — удовлетворительно", "4 из 5 — хорошо", "5 из 5 — отлично"];
const RSO_STAR_SVG = '<svg class="star-svg" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.4l2.92 5.92 6.53.95-4.72 4.6 1.11 6.5L12 17.3l-5.84 3.07 1.11-6.5-4.72-4.6 6.53-.95L12 2.4z"/></svg>';

function rsoStarHover(id, n, labelId) {
  const el = $(id); if (!el) return;
  el.classList.add("is-hovering");
  el.querySelectorAll(".star-btn").forEach((b, i) => b.classList.toggle("is-hover", i < n));
  if (labelId) { const lb = $(labelId); if (lb) lb.textContent = RSO_RATE_LABELS[n] || ""; }
}
function rsoStarLeave(id, labelId) {
  const el = $(id); if (!el) return;
  el.classList.remove("is-hovering");
  el.querySelectorAll(".star-btn").forEach(b => b.classList.remove("is-hover"));
  if (labelId) {
    const lb = $(labelId);
    const cur = Number(el.dataset.score || 0);
    if (lb) lb.textContent = RSO_RATE_LABELS[cur] || RSO_RATE_LABELS[0];
  }
}
function rsoStarSelect(id, n, labelId, varName) {
  const el = $(id); if (!el) return;
  el.dataset.score = String(n);
  if (varName) window[varName] = n;
  el.classList.remove("is-hovering");
  el.querySelectorAll(".star-btn").forEach((b, i) => {
    b.classList.toggle("is-active", i < n);
    b.classList.remove("is-hover");
  });
  if (labelId) { const lb = $(labelId); if (lb) lb.textContent = RSO_RATE_LABELS[n] || ""; }
}
function renderStarPickerHtml(opts) {
  const { id, score = 0, lg = false, labelId = "", varName = "", onClickFn = "" } = opts || {};
  const sc = Number(score) || 0;
  return `<div class="star-picker${lg ? " lg" : ""}" id="${esc(id)}" data-score="${sc}">${[1,2,3,4,5].map(n => {
    const click = onClickFn ? onClickFn.replace(/__N__/g, n) : `rsoStarSelect('${id}',${n},'${labelId}','${varName}')`;
    return `<button type="button" class="star-btn${sc >= n ? " is-active" : ""}" aria-label="${n} из 5" onmouseenter="rsoStarHover('${id}',${n},'${labelId}')" onmouseleave="rsoStarLeave('${id}','${labelId}')" onclick="${click}">${RSO_STAR_SVG}</button>`;
  }).join("")}</div>`;
}

function renderProfilePromoWidgets(sportCodes) {
  const an = {
    title: "Рынок фитнеса в России",
    sub: "Ключевые показатели, клубы и тренды отрасли",
    img: "img/banner-fitness.jpg",
    url: "https://rusport.org/analytics/fitness"
  };
  let aucLot = {
    id: "1",
    supplier: "ХК «Северные Волки»",
    title: "Индивидуальная тренировка с капитаном клуба на льду",
    desc: "60 минут на арене · разбор катания, фото и автограф. Персональная тренировка с двукратным чемпионом лиги.",
    price: 90000,
    photo: "img/auc-lot-01.jpg"
  };
  try {
    const rawAuc = JSON.parse(localStorage.getItem("rso_auction_v2_demo") || "null");
    const l1 = rawAuc && Array.isArray(rawAuc.lots) ? rawAuc.lots.find(x => String(x.id) === "1") : null;
    if (l1) {
      const ab = (l1.bids || []).filter(b => !b.removed);
      const top = ab.length ? Math.max(...ab.map(b => Number(b.sum) || 0)) : (Number(l1.s) || 90000);
      const dsc = [l1.subtitle, l1.desc].filter(Boolean).join(". ") || aucLot.desc;
      aucLot = {
        id: String(l1.id),
        supplier: l1.supplier || aucLot.supplier,
        title: l1.name || aucLot.title,
        desc: dsc,
        price: top,
        photo: String(l1.photo || "img/auc-lot-01.jpg").replace(/^proto\//, "")
      };
    }
  } catch (e) {}
  const aucPriceFmt = Math.round(aucLot.price).toLocaleString("ru-RU") + " ₽";
  return `
  <section class="card stack-sm promo-auc-card">
    <div class="row" style="gap:6px"><h3>Благотворительный аукцион</h3><a href="../auction.html#/lots" class="small" style="font-weight:600;color:var(--navy)">Все →</a></div>
    <a href="../auction.html#/lot/${esc(aucLot.id)}" class="promo-auc-media">
      <img src="${esc(aucLot.photo)}" alt="Лот благотворительного аукциона">
      <div class="promo-auc-plate">
        <div class="promo-auc-plate-top">
          <span class="promo-auc-plate-org">${esc(aucLot.supplier)}</span>
          <span class="promo-auc-plate-price num">${esc(aucPriceFmt)}</span>
        </div>
        <div class="promo-auc-plate-title">${esc(aucLot.title)}</div>
        <div class="promo-auc-plate-desc">${esc(aucLot.desc)}</div>
      </div>
    </a>
    <a href="../auction.html#/lot/${esc(aucLot.id)}" class="btn btn-primary btn-sm" style="width:100%">Сделать ставку →</a>
  </section>

  <section class="card stack-sm">
    <div class="row"><h3>Календарь месяца</h3><a href="../events.html#/calendar" class="small" style="font-weight:600;color:var(--navy)">Весь →</a></div>
    <div class="small" style="margin-top:-4px">Ключевые события РСО и по виду спорта на текущий месяц</div>
    <a href="../events.html#/calendar" class="promo-cal-item"><div class="promo-cal-date"><b>16</b><span>янв</span></div><div style="min-width:0"><div class="promo-cal-title">Форум «СпортБизнес 2027»</div><div class="small">Москва · деловой форум</div></div></a>
    <a href="../events.html#/calendar" class="promo-cal-item"><div class="promo-cal-date"><b>22</b><span>янв</span></div><div style="min-width:0"><div class="promo-cal-title">Выставка спортивной индустрии</div><div class="small">Санкт-Петербург · выставка</div></div></a>
    <a href="../events.html#/calendar" class="promo-cal-item"><div class="promo-cal-date"><b>29</b><span>янв</span></div><div style="min-width:0"><div class="promo-cal-title">Конференция по аренам и ФОКам</div><div class="small">Казань · конференция</div></div></a>
  </section>

  <a class="promo-an-banner" href="${esc(an.url)}" target="_blank" rel="noopener" onclick="event.preventDefault();openAnalyticsBannerModal('${esc(an.title)}')">
    <img src="${esc(an.img)}" alt="${esc(an.title)}">
    <div class="promo-an-overlay">
      <span class="badge" style="background:rgba(255,255,255,.22);color:#fff;border:1px solid rgba(255,255,255,.35);font-size:10px;width:fit-content">Аналитика РСО</span>
      <b>${esc(an.title)}</b>
      <span>${esc(an.sub)} · Смотреть →</span>
    </div>
  </a>

  <section class="promo-fb-card">
    <div style="font-size:13.5px;font-weight:700;color:var(--navy)">💡 Обратная связь</div>
    <div class="small" style="color:#334155;line-height:1.4">Есть идея, замечание или предложение по платформе? Напишите команде РСО.</div>
    <button type="button" class="btn btn-sm btn-primary" style="width:100%" onclick="openPlatformFeedbackModal()">Написать команде</button>
  </section>`;
}
