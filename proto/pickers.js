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
