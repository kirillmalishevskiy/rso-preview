// Redesigned public Offer (#/offers/:id) and Request (#/requests/:id) detail cards grounded in RSO-09
function fmtRuDateDetail(d) { return RSO_RULES.fmtDeadline(d); }
function daysLeftLabel(d) { return RSO_RULES.daysLeftLabel(d); }

function authorBlockHtml(ownerType, ownerOrgId, ownerOrgName, ownerUserId) {
  if (ownerType === "ORG") {
    const cid = Number(ownerOrgId);
    const org = getCompanyById(cid);
    if (!org) return `<div class="author-card"><div class="avatar-sm" style="background:#94a3b8">—</div><div><b>Компания недоступна</b><div class="small">Организация была удалена или скрыта</div></div></div>`;
    return `<a class="author-card" href="#/companies/${org.id}">
      ${typeof companyLogoHtml === "function" ? companyLogoHtml(org, 40) : `<div class="avatar-sm" style="background:var(--navy)">${esc(org.name.slice(0,2).toUpperCase())}</div>`}
      <div style="min-width:0;flex:1">
        <div class="flex" style="gap:5px"><b style="font-size:14px">${esc(org.name)}</b>${org.fnsChecked?`<span class="badge b-ok" style="padding:1px 6px;font-size:10.5px">ФНС ✓</span>`:""}</div>
        <div class="small">${esc(org.orgType)} · ${esc(org.city)}</div>
      </div>
    </a>`;
  }
  const u = typeof offerOwnerUser === "function" ? offerOwnerUser({ ownerUserId }) : S.user;
  const canSpeak = ((typeof S !== "undefined" && S.user && Array.isArray(S.user.offers)) ? S.user.offers : []).some(o => o.ownerType === "USER" && Number(o.ownerUserId) === Number(u.id) && o.kind === "expert_speaking" && o.status === "APPROVED" && !o.suspended && !RSO_RULES.isDateExpired(o.deadline));
  return `<a class="author-card" href="#/people/${esc(u.handle)}">
    ${avatarHtml(u, "avatar-sm")}
    <div style="min-width:0;flex:1">
      <div class="flex" style="gap:5px"><b style="font-size:14px">${esc(fullName(u))}</b>${u.isMember?`<span class="badge b-warn" style="padding:1px 6px;font-size:10.5px">Член РСО</span>`:""}${canSpeak?`<span class="badge b-info" style="padding:1px 6px;font-size:10.5px">Спикер</span>`:""}</div>
      <div class="small">${esc(u.city)} · ${esc(u.occupation)}</div>
    </div>
  </a>`;
}

function shareCurrentUrl(label) {
  RSO_RULES.copyToClipboard(location.href, ok => {
    toast(ok ? `Ссылка на «${label}» скопирована` : "Скопируйте ссылку из адресной строки браузера");
  });
}

function renderOfferDetail(id) {
  let o = (S.user.offers || []).find(x => x.id === id);
  if (!o && typeof defaultOffers === "function") {
    const seed = defaultOffers().find(x => x.id === id);
    if (seed) {
      if (!Array.isArray(S.user.offers)) S.user.offers = [];
      S.user.offers.push(seed);
      o = seed;
      if (typeof saveState === "function") saveState();
    }
  }
  const roleMap = getUserOrgRolesMap();
  if (!o || !RSO_RULES.canViewOffer(o, S.pvRole, S.user.id, roleMap)) {
    return `<div class="card stack-sm"><h2>Предложение недоступно</h2><div class="small">Запись скрыта, на модерации, срок её действия истёк, либо она была удалена.${o && o.status==="PENDING_REVIEW" ? " Если вы автор или модератор, переключите режим просмотра выше на «Владелец»." : ""}</div><div class="flex" style="gap:8px;flex-wrap:wrap"><a class="btn btn-primary btn-sm" href="#/offers">← В каталог предложений</a><button type="button" class="btn btn-sm" onclick="try{localStorage.removeItem('rso_unified_proto_d04_v11');}catch(e){}location.hash='#/offers/o7';location.reload()">Сбросить демо и открыть пример</button></div></div>`;
  }
  document.title = `${o.title} — предложение · РСО`;
  const kc = RSO_RULES.OFFER_KIND_COPY[o.kind] || RSO_RULES.OFFER_KIND_COPY.service_product;
  const csvg = (typeof CAT_OFFER_META !== "undefined" && CAT_OFFER_META[o.kind]) ? CAT_OFFER_META[o.kind].svg : "";
  const m = o.media || {}, isOrg = o.ownerType === "ORG";
  const showRestr = window.RSO_D04 && RSO_D04.hasBrandRestrictions ? RSO_D04.hasBrandRestrictions(o.kind) : o.kind === "sponsor_inventory";
  const showCat = window.RSO_D04 && RSO_D04.hasCategory ? RSO_D04.hasCategory(o.kind) : ["goods","service_product"].includes(o.kind);
  const showAud = window.RSO_D04 && RSO_D04.hasAudience ? RSO_D04.hasAudience(o.kind) : o.kind !== "expert_offer";
  const isOwnerSide = (S.pvRole === "OWNER") && ((isOrg && !!roleMap[o.ownerOrgId]) || !isOrg);
  const kpis = Array.isArray(o.kpis) && o.kpis.length ? o.kpis : (o.kpiText ? [[o.kpiText, "ориентир", "по данным автора"]] : []);
  const related = (S.user.offers || [])
    .filter(x => x.id !== o.id && RSO_RULES.canViewOffer(x, "GUEST", 0, {}))
    .sort((a, b) => Number(b.kind === o.kind) - Number(a.kind === o.kind) || Number(b.ownerOrgId === o.ownerOrgId && !!o.ownerOrgId) - Number(a.ownerOrgId === o.ownerOrgId && !!o.ownerOrgId))
    .slice(0, 3);
  const relatedReqs = (S.user.requests || [])
    .filter(x => x.status === "APPROVED" && !RSO_RULES.isDateExpired(x.deadline) && OFFER_TO_REQ_PAIR[o.kind]===x.reqType && (!o.offerFormatCode || !x.subjectCode || x.subjectCode===o.offerFormatCode))
    .sort((a, b) => {
      const aMatch = (a.segments || []).some(s => (o.segments || []).includes(s)) ? 1 : 0;
      const bMatch = (b.segments || []).some(s => (o.segments || []).includes(s)) ? 1 : 0;
      return bMatch - aMatch;
    })
    .slice(0, 3);

  return `<div class="stack">
    <div class="row">
      <div class="small"><a href="#/offers">← Каталог предложений</a> · <code>rusport.org/offers/${esc(o.id)}</code></div>
      <div class="flex">
        <div class="role-bar" style="background:#e2e8f0" aria-label="Демо-роль просмотра">
          ${[["GUEST","Гость"],["AUTH","Участник"],["OWNER","Владелец"]].map(([k,l]) =>
            `<button type="button" style="color:${S.pvRole===k?"var(--navy)":"#334155"};${S.pvRole===k?"background:#fff":""}" class="${S.pvRole===k?"active":""}" onclick="S.pvRole='${k}';saveState();render()">${l}</button>`
          ).join("")}
        </div>
        <button type="button" class="btn btn-sm" onclick="shareCurrentUrl('${esc(o.title)}')">Поделиться</button>
        ${isOwnerSide ? `<a class="btn btn-sm" href="lk/index.html?tab=offers">${o.status==="PENDING_REVIEW"?"🔒 На модерации (ЛК)":"Редактировать в ЛК"}</a>` : ""}
      </div>
    </div>
    ${o.status !== "APPROVED" ? `<div class="notice"><b>Предложение не опубликовано в общем каталоге</b> (${esc(RSO_RULES.STATUS_LABELS[o.status] || o.status)}). Видно только автору и администратору.</div>` : ""}

    <div class="grid-thirds">
      <div class="col-2 stack">
        <div class="det-cover" style="background:${m.photo?"#0f172a":kc.grad}">
          ${m.photo ? `<img src="${esc(String(m.photo).replace(/^\.\.\/img\//,"img/"))}" alt="${esc(o.title)}">` : `<svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,.92)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${csvg}</svg>`}
          <div style="position:absolute;left:16px;top:16px;z-index:3;display:flex;gap:6px;flex-wrap:wrap">
            <span class="badge" style="background:rgba(255,255,255,.95);color:#0f172a">${esc(kc.lbl)}</span>
            <span class="badge" style="background:rgba(15,23,42,.72);color:#fff">${esc(o.format)}</span>
            ${o.status !== "APPROVED" ? offerStatusBadge(o.status) : ""}
          </div>
          <div class="det-cover-plate">
            <h1>${esc(o.title)}</h1>
            ${(o.shortDesc || o.desc) ? `<p>${esc(o.shortDesc || o.desc)}</p>` : ""}
          </div>
        </div>

        <section class="card stack-sm">
          <p style="margin:0;font-size:14.2px;color:#1e293b;line-height:1.6">${esc(o.desc)}</p>
          ${kpis.length ? `<div style="display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(145px,1fr))">${kpis.map(k => `<div class="card-soft" style="text-align:center"><b class="num" style="font-size:19px;color:var(--navy)">${esc(k[0])}</b><div style="font-size:12.5px;color:#1e293b;font-weight:600">${esc(k[1]||"")}</div>${k[2]?`<div class="small">${esc(k[2])}</div>`:""}</div>`).join("")}</div>` : ""}
        </section>

        ${((o.whatIncluded||[]).length || (o.whatExcluded||[]).length || o.buyerReq) ? `<section class="card stack-sm">
          <h2>Условия и состав</h2>
          <div class="${((o.whatIncluded||[]).length && (o.whatExcluded||[]).length) ? "grid-2" : ""}" style="${((o.whatIncluded||[]).length && (o.whatExcluded||[]).length) ? "align-items:start" : "display:grid;gap:10px"}">
            ${(o.whatIncluded||[]).length ? `<div><h3 style="margin-bottom:6px;color:var(--ok)">✓ Что входит</h3><ul style="margin:0;padding-left:18px;font-size:13.5px;display:grid;gap:4px">${o.whatIncluded.map(x=>`<li>${esc(x)}</li>`).join("")}</ul></div>` : ""}
            ${(o.whatExcluded||[]).length ? `<div><h3 style="margin-bottom:6px;color:var(--muted)">— Что не входит</h3><ul style="margin:0;padding-left:18px;font-size:13.5px;color:#475569;display:grid;gap:4px">${o.whatExcluded.map(x=>`<li>${esc(x)}</li>`).join("")}</ul></div>` : ""}
          </div>
          ${o.buyerReq ? `<div class="card-soft" style="margin-top:4px"><span class="small" style="font-weight:700">Условия сделки:</span> <span style="font-size:13.5px">${esc(o.buyerReq)}</span></div>` : ""}
        </section>` : ""}

        ${((showCat && (o.segments||[]).length) || (RSO_D04.hasSpecs(o.kind) && (o.specs||[]).length) || (o.directionCodes||[]).length || (showAud && (o.audience||[]).length) || (showRestr && o.brandPolicy && o.brandPolicy!=="UNSPECIFIED")) ? `<section class="card stack-sm">
          <h2>${showCat?(o.kind==="goods"?"Товары и аудитория":"Услуги и аудитория"):(o.kind==="expert_offer"||o.kind==="expert_speaking"?"Специализация и направления":"Параметры и аудитория")}</h2>
          ${showCat && (o.segments||[]).length ? `<div class="fact-row-inline"><span class="muted">${o.kind==="goods"?"Товары":"Услуги"}</span><div class="chips">${o.segments.map(x=>`<a href="#/offers" class="tag-soft" onclick="S.catOfferInd=['${esc(x)}'];S.catOfferKind='ALL'">${esc(x)}</a>`).join("")}</div></div>` : ""}
          ${RSO_D04.hasSpecs(o.kind) && (o.specs||[]).length ? `<div class="fact-row-inline"><span class="muted">Специализации</span><div class="chips">${o.specs.map(x=>`<a href="#/offers" class="tag-soft" onclick="S.catOfferSpec=['${esc(x)}'];S.catOfferKind='${esc(o.kind)}';S.catOfferSubj=''">${esc(x)}</a>`).join("")}</div></div>` : ""}
          ${(o.directionCodes||[]).length ? `<div class="fact-row-inline"><span class="muted">Направления спорта</span><div class="chips">${o.directionCodes.map(c=>{const n=window.RSO_D04?RSO_D04.nameOf("SportDirection",c):c;return `<a href="#/offers" class="tag-soft" onclick="S.catOfferDir=['${esc(n)}'];S.catOfferKind='ALL'">${esc(n)}</a>`;}).join("")}</div></div>` : ""}
          ${showAud && (o.audience||[]).length ? `<div class="fact-row-inline"><span class="muted">Для кого</span><div class="chips">${o.audience.map(x=>`<a href="#/offers" class="tag-soft" onclick="S.catOfferAud=['${esc(x)}'];S.catOfferKind='ALL'">${esc(x)}</a>`).join("")}</div></div>` : ""}
          ${showRestr && o.brandPolicy && o.brandPolicy!=="UNSPECIFIED" ? `<div class="fact-row-inline"><span class="muted">Ограничения по брендам</span><div class="chips">${(()=>{
            const bp = o.brandPolicy || "UNSPECIFIED";
            if (bp === "UNSPECIFIED") return `<span class="badge">Не указано</span>`;
            if (bp === "NONE") return `<span class="badge b-ok">Без ограничений</span>`;
            const codes = o.brandRestrictionCodes || [];
            return codes.map(c=>`<span class="badge b-warn">${esc(window.RSO_D04?RSO_D04.nameOf("BrandRestriction",c):c)}</span>`).join("") || (o.restrictions||[]).map(x=>`<span class="badge b-warn">${esc(x)}</span>`).join("");
          })()}</div></div>` : ""}
        </section>` : ""}

        ${(m.videoUrl || m.docName) ? `<section class="card stack-sm">
          <h2>Медиа и документы</h2>
          ${m.docName ? `<div class="file-row"><div class="flex" style="min-width:0"><span class="badge b-info">${esc(RSO_RULES.fileExtBadge(m.docName))}</span><b style="word-break:break-word">${esc(m.docName)}</b><span class="small">${esc(m.docSize||"")}</span></div><button type="button" class="btn btn-sm" onclick="toast('Демо-режим: на стенде файл выдаётся по защищённой временной ссылке')">Скачать</button></div>` : ""}
          ${m.videoUrl ? `<div class="file-row"><div class="flex" style="min-width:0">${socBrandSvg(m.videoUrl)}<a href="${esc(RSO_RULES.safeHref(m.videoUrl))}" target="_blank" rel="noopener" style="text-decoration:underline;word-break:break-all">${esc(m.videoUrl)}</a></div><a class="btn btn-sm" href="${esc(RSO_RULES.safeHref(m.videoUrl))}" target="_blank" rel="noopener">Открыть ↗</a></div>` : ""}
        </section>` : ""}

        ${(() => {
          const isOrgOff = o.ownerType === "ORG" && o.ownerOrgId;
          const coOffers = (S.user.offers || []).filter(x => {
            if (x.id === o.id || x.status !== "APPROVED" || RSO_RULES.isDateExpired(x.deadline) || x.suspended) return false;
            return isOrgOff
              ? (x.ownerType === "ORG" && Number(x.ownerOrgId) === Number(o.ownerOrgId))
              : (x.ownerType === "USER" && Number(x.ownerUserId || 4082) === Number(o.ownerUserId || 4082));
          }).slice(0, 4);
          if (!coOffers.length) return "";
          const blkTitle = isOrgOff ? `Другие предложения компании (${coOffers.length})` : `Другие предложения автора (${coOffers.length})`;
          const allHref = isOrgOff ? `#/companies/${o.ownerOrgId}` : `#/people/${esc(((S.user.id === Number(o.ownerUserId || 4082) ? S.user : (S.otherUsers||[]).find(u=>Number(u.id)===Number(o.ownerUserId)))||S.user).handle)}`;
          const allLbl = isOrgOff ? "Все в профиле компании →" : "Все в профиле →";
          return `<section class="card stack-sm">
            <div class="row"><h2>${blkTitle}</h2><a class="btn btn-sm" href="${allHref}">${allLbl}</a></div>
            <div class="offer-grid-2">${coOffers.map(x => {
              const km = RSO_RULES.OFFER_KIND_COPY[x.kind] || RSO_RULES.OFFER_KIND_COPY.service_product;
              const csvg = (typeof CAT_OFFER_META !== "undefined" && CAT_OFFER_META[x.kind]) ? CAT_OFFER_META[x.kind].svg : "";
              const xm = x.media || {};
              return `<a href="#/offers/${esc(x.id)}" class="card-soft" style="display:flex;gap:10px;align-items:flex-start;padding:10px;color:inherit;text-decoration:none">
                <div style="width:76px;height:64px;border-radius:10px;overflow:hidden;flex:0 0 76px;display:grid;place-items:center;background:${xm.photo?"#0f172a":km.grad}">
                  ${xm.photo ? `<img src="${esc(xm.photo)}" alt="" style="width:100%;height:100%;object-fit:cover">` : `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8">${csvg}</svg>`}
                </div>
                <div style="min-width:0;flex:1;display:grid;gap:3px">
                  <div class="row"><span class="badge ${km.badge}" style="font-size:10.5px">${esc(km.short)}</span><b class="num" style="font-size:13px;white-space:nowrap">${esc(x.price)}</b></div>
                  <div style="font-weight:700;font-size:13.5px;color:var(--ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(x.title)}</div>
                  <div class="small" style="color:#475569;line-height:1.35;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">${esc(x.desc || x.format || "")}</div>
                </div>
              </a>`;
            }).join("")}</div>
          </section>`;
        })()}

      </div>

      <aside class="col-1 stack">
        <section class="card stack-sm">
          ${(() => {
            const rb = (o.rsoBenefit && o.rsoBenefit.enabled) ? o.rsoBenefit : null;
            const role = S.pvRole || "OWNER";
            const canUnlock = !!(rb && role !== "GUEST");
            if (rb && canUnlock && rb.specialPrice) {
              return `<div class="flex" style="align-items:baseline;gap:8px"><span class="rso-benefit-price-new">${esc(rb.specialPrice)}</span><span class="rso-benefit-price-old">${esc(o.price)}</span></div>`;
            }
            if (rb && !canUnlock) {
              return `<div class="det-price-row">
                <div class="det-price">${esc((o.price&&String(o.price).trim())||"Без цены")}</div>
                <button type="button" class="rso-guest-price-badge" onclick="S.pvRole='AUTH';saveState();render()" title="Войдите в аккаунт РСО, чтобы увидеть специальную цену и условия">★ Другая цена для пользователей платформы</button>
              </div>`;
            }
            return `<div class="det-price">${esc((o.price&&String(o.price).trim())||"Без цены")}</div>`;
          })()}
          ${o.priceUnit ? `<div class="small" style="margin-top:-6px">условие расчёта: ${esc(o.priceUnit)}</div>` : ""}
          <div class="small">${o.deadline ? `${esc(fmtRuDateDetail(o.deadline))} · <b>${esc(daysLeftLabel(o.deadline))}</b>` : "Актуально бессрочно"}</div>
          ${(() => {
            const rb = (o.rsoBenefit && o.rsoBenefit.enabled) ? o.rsoBenefit : null;
            if (!rb) return "";
            const role = S.pvRole || "OWNER";
            const canUnlock = role !== "GUEST";
            if (!canUnlock) return "";
            return `<div class="rso-benefit-box">
              <h4><span>★ Условия для РСО</span><span class="badge" style="background:#fff;color:#78350f">Для всех пользователей РСО</span></h4>
              <div style="font-size:12.5px;color:#451a03;line-height:1.45">${esc(rb.text || rb.badge)}</div>
            </div>`;
          })()}
          <button type="button" ${o.status!=="APPROVED"?"disabled":""} class="btn btn-red" style="width:100%;height:42px;font-size:14px" onclick="openOfferInquiryModal('${esc(o.id)}')">${esc(o.offerFormatCode==="sponsor_inventory_funding"?"Обсудить спонсорство":kc.cta)}</button>
          <div class="small" style="text-align:center">Создаёт личное обращение автору, без публикации в каталоге запросов.</div>
          <div style="border-top:1px solid var(--line);padding-top:10px">
            <div class="small" style="font-weight:700;margin-bottom:6px">${isOrg ? "Компания-поставщик" : "Автор предложения"}</div>
            ${authorBlockHtml(o.ownerType, o.ownerOrgId, o.ownerOrgName, o.ownerUserId)}
          </div>
          <div style="border-top:1px solid var(--line);padding-top:8px">
            <div class="fact-row"><span class="muted">Формат работы</span><b>${esc(o.workFormat || "Онлайн и на месте")}</b></div>
            <div class="fact-row"><span class="muted">География</span><b>${esc(o.geo || "Не указана")}</b></div>
            <div class="fact-row"><span class="muted">Тип</span><span>${esc(kc.lbl)}</span></div>
            <div class="fact-row"><span class="muted">${esc(RSO_D04.conditionLabel(o.kind))}</span><span>${esc(o.format)}</span></div>
            <div class="fact-row"><span class="muted">Опубликовано</span><span>${esc(RSO_RULES.fmtRuDate(o.publishedAt || o.createdAt))}</span></div>
          </div>
          <button type="button" class="btn btn-sm" style="width:100%" onclick="openReportIssueModal('Предложение «${esc(o.title)}»','rusport.org/offers/${esc(o.id)}')">Сообщить об ошибке</button>
        </section>

        ${related.length ? `<section class="card stack-sm">
          <div class="row"><h3>Другие предложения по теме</h3><a class="small" href="#/offers" onclick="S.catOfferKind='${esc(o.kind)}'">Все →</a></div>
          <div style="display:grid;gap:8px">${related.map(r => {
            const rm = r.media || {};
            const rkc = RSO_RULES.OFFER_KIND_COPY[r.kind] || {};
            const rRb = (r.rsoBenefit && r.rsoBenefit.enabled && S.pvRole !== "GUEST" && r.rsoBenefit.specialPrice) ? r.rsoBenefit.specialPrice : "";
            const pTxt = rRb || ((r.price && String(r.price).trim()) || "Без цены");
            return `<a href="#/offers/${esc(r.id)}" class="rel-item" style="display:flex;gap:10px;align-items:flex-start;padding:8px">
              <div style="width:92px;height:62px;flex:0 0 92px;border-radius:8px;overflow:hidden;position:relative;background:${rm.photo?"#0f172a":(rkc.grad||"#16337f")}">
                ${rm.photo ? `<img src="${esc(String(rm.photo).replace(/^\.\.\/img\//,"img/"))}" alt="${esc(r.title)}" style="width:100%;height:100%;object-fit:cover;display:block">` : ""}
              </div>
              <div style="min-width:0;flex:1;display:grid;gap:2px">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:6px"><span class="small" style="color:#64748b;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(rkc.short||r.kind)}</span>${r.rsoBenefit&&r.rsoBenefit.enabled?`<span style="font-size:10.5px;color:#b45309;font-weight:700;white-space:nowrap">★ РСО</span>`:""}</div>
                <b style="font-size:12.5px;line-height:1.28;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">${esc(r.title)}</b>
                <div style="display:flex;align-items:baseline;justify-content:space-between;gap:6px;margin-top:1px"><span style="font-size:12px;font-weight:800;color:${rRb?"#047857":"var(--navy)"};white-space:nowrap">${esc(pTxt)}</span><span class="small" style="font-size:11px;color:#64748b;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(r.geo||"Не указана")}</span></div>
              </div>
            </a>`;
          }).join("")}</div>
        </section>` : ""}
      </aside>
    </div>
  </div>`;
}

function renderRequestDetail(id) {
  const r = (S.user.requests || []).find(x => x.id === id);
  const roleMap = getUserOrgRolesMap();
  if (!r || !RSO_RULES.canViewRequest(r, S.pvRole, S.user.id, roleMap)) {
    return `<div class="card stack-sm"><h2>Запрос недоступен</h2><div class="small">Запрос скрыт, удалён или адрес указан неверно.</div><div><a class="btn btn-primary btn-sm" href="#/requests">← К списку запросов</a></div></div>`;
  }
  document.title = `${r.title} — запрос · РСО`;
  const rc = RSO_RULES.REQ_TYPE_COPY[r.reqType] || RSO_RULES.REQ_TYPE_COPY.service_product;
  const m = r.media || {}, files = Array.isArray(m.files) ? m.files : (m.docName ? [{ name: m.docName, size: m.docSize || "PDF" }] : []);
  const photos = Array.isArray(m.photos) ? m.photos : [];
  const expired = RSO_RULES.isDateExpired(r.deadline);
  const isClosed = r.status !== "APPROVED" || r.intakeStatus === "CLOSED" || expired;
  const isGuest = S.pvRole === "GUEST";
  const canSeeCustomer = !isGuest || !!r.showCustomerToGuests;
  const isAdmin = S.pvRole === "ADMIN_MOD" || S.pvRole === "SUPERADMIN";
  const isCustomerOwner = S.pvRole === "OWNER";
  const isCustomerViewer = isCustomerOwner;

  const reqResponses = (S.responses || []).filter(x => x.requestId === r.id && x.status !== "WITHDRAWN");
  const myResponses = reqResponses.filter(x => Number(x.authorUserId) === Number(S.user.id));
  const elig = RSO_RULES.getEligibleSenderOptions(r, S.user, getMyCompaniesList(), S.responses);
  const outcome = r.outcome || "NONE";
  const selectedResp = r.selectedResponseId ? reqResponses.find(x => x.id === r.selectedResponseId) : null;

  return `<div class="stack">
    <div class="row">
      <div class="small"><a href="#/requests">← Тендеры и запросы</a> · <code>rusport.org/requests/${esc(r.id)}</code></div>
      <div class="flex">
        <div class="role-bar" style="background:#e2e8f0" aria-label="Демо-роль просмотра">
          ${[["GUEST","Гость"],["AUTH","Участник"],["OWNER","Владелец"]].map(([k,l]) =>
            `<button type="button" style="color:${S.pvRole===k?"var(--navy)":"#334155"};${S.pvRole===k?"background:#fff":""}" class="${S.pvRole===k?"active":""}" onclick="S.pvRole='${k}';saveState();render()">${l}</button>`
          ).join("")}
        </div>
        <button type="button" class="btn btn-sm" onclick="shareCurrentUrl('${esc(r.title)}')">Поделиться</button>
      </div>
    </div>
    ${r.status !== "APPROVED" && r.status !== "COMPLETED" ? `<div class="notice"><b>Запрос не опубликован в общем каталоге</b> (${esc(RSO_RULES.STATUS_LABELS[r.status] || r.status)}). Видно только автору и администратору.</div>` : ""}

    <div class="grid-thirds">
      <div class="col-2 stack">
        ${(() => {
          const hasPhoto = !isGuest && !!(photos[0] && photos[0].data);
          const shortTxt = r.shortDesc || r.desc || "";
          const funnelHtml = !isGuest ? `<div class="det-cover-funnel" aria-label="Ход сделки">
            <div class="df-step ${r.status==="APPROVED"||r.status==="COMPLETED"?"done":"cur"}">1. Опубликовано</div>
            <div class="df-step ${reqResponses.length?"done":(isClosed?"":"cur")}">2. Отклики (${reqResponses.length})</div>
            <div class="df-step ${r.selectedResponseId?"done":""}">3. ${outcome==="CLOSED_NO_WINNER"?"Без победителя":"Выбран исполнитель"}</div>
            <div class="df-step ${r.resultConfirmedAt?"done":""}">4. Итог подтверждён</div>
          </div>
          ${outcome === "CLOSED_NO_WINNER" ? `<div class="det-cover-outcome is-muted">Приём откликов завершён без выбора победителя.</div>` : ""}
          ${selectedResp && (isCustomerViewer || isAdmin) ? `<div class="det-cover-outcome"><b>Выбран исполнитель:</b> ${esc(selectedResp.orgName || selectedResp.authorName)} (${esc(selectedResp.price)}).${r.resultConfirmedAt ? ` Итог подтверждён ${esc(r.resultConfirmedAt)}.` : ""}</div>` : ""}` : "";
          return `<div class="det-cover ${hasPhoto?"":"is-grad"} ${!isGuest?"has-funnel":""}" style="${hasPhoto?"background:#0f172a":""}">
            ${hasPhoto ? `<img src="${esc(String(photos[0].data).replace(/^\.\.\/img\//,"img/"))}" alt="${esc(r.title)}">` : ""}
            <div style="position:absolute;left:16px;top:16px;z-index:3;display:flex;gap:6px;flex-wrap:wrap">
              <span class="badge" style="background:rgba(255,255,255,.95);color:#0f172a">${esc(rc.lbl)}</span>
              ${isClosed ? `<span class="badge" style="background:rgba(15,23,42,.78);color:#fff">Приём завершён</span>` : (r.status !== "APPROVED" ? reqStatusBadge(r.status) : "")}
              ${r.deadline ? `<span class="badge" style="background:${isClosed?"rgba(15,23,42,.72)":"rgba(254,243,199,.95)"};color:${isClosed?"#fff":"#92400e"}">${esc(fmtRuDateDetail(r.deadline))}${!isClosed ? ` · ${esc(daysLeftLabel(r.deadline))}` : ""}</span>` : ""}
            </div>
            <div class="det-cover-plate">
              <h1>${esc(r.title)}</h1>
              ${shortTxt ? `<p>${esc(shortTxt)}</p>` : ""}
              ${funnelHtml}
            </div>
          </div>`;
        })()}
        <section class="card stack-sm">
          <p style="margin:0;font-size:14.2px;color:#1e293b;line-height:1.6">${esc(r.desc || "")}</p>
          ${!isGuest && r.criteria ? `<div class="card-soft"><span class="small" style="font-weight:700">Критерии выбора:</span> <span style="font-size:13.5px">${esc(r.criteria)}</span></div>` : ""}
        </section>

        <section class="card stack-sm">
          <h2>Условия отклика</h2>
          <div class="fact-row-inline"><span class="muted">Кто может откликаться</span><div class="chips"><span class="tag-soft">${esc(r.respondentType || "Любой пользователь")}</span></div></div>
          ${r.subjectCode ? `<div class="fact-row-inline"><span class="muted">${esc(RSO_D04.conditionLabel(r.reqType))}</span><div class="chips"><span class="tag-soft">${esc(window.RSO_D04?RSO_D04.conditionName(r.subjectCode):r.subjectCode)}</span></div></div>` : ""}
          ${(window.RSO_D04&&RSO_D04.hasCategory?RSO_D04.hasCategory(r.reqType,"Request"):["goods","service_product"].includes(r.reqType)) && (r.segments||[]).length ? `<div class="fact-row-inline"><span class="muted">${r.reqType==="goods"?"Товары":"Услуги"}</span><div class="chips">${r.segments.map(x=>`<a href="#/requests" class="tag-soft" onclick="S.catReqInd=['${esc(x)}'];S.catReqKind='ALL'">${esc(x)}</a>`).join("")}</div></div>` : ""}
          ${RSO_D04.hasSpecs(r.reqType,"Request") && (r.specs||[]).length ? `<div class="fact-row-inline"><span class="muted">Специализации</span><div class="chips">${r.specs.map(x=>`<a href="#/requests" class="tag-soft" onclick="S.catReqSpec=['${esc(x)}'];S.catReqKind='${esc(r.reqType)}';S.catReqSubj=''">${esc(x)}</a>`).join("")}</div></div>` : ""}
          ${(r.directionCodes||[]).length ? `<div class="fact-row-inline"><span class="muted">Направления спорта</span><div class="chips">${r.directionCodes.map(c=>{const n=window.RSO_D04?RSO_D04.nameOf("SportDirection",c):c;return `<a href="#/requests" class="tag-soft" onclick="S.catReqDir=['${esc(n)}'];S.catReqKind='ALL'">${esc(n)}</a>`;}).join("")}</div></div>` : ""}
        </section>

        ${(files.length || photos.length > 1 || m.refUrl) ? (isGuest ? `<section class="card stack-sm">
          <h2>Материалы и ТЗ</h2>
          <div class="card-soft row" style="gap:10px">
            <div><b>Материалы и ТЗ скрыты для гостей</b><div class="small">Прикреплено файлов: ${files.length}${m.refUrl?" · есть ссылка на папку":""}. Авторизуйтесь, чтобы скачать ТЗ и изучить требования.</div></div>
            <button type="button" class="btn btn-sm btn-primary" onclick="S.pvRole='AUTH';saveState();render()">Войти</button>
          </div>
        </section>` : `<section class="card stack-sm">
          <h2>Материалы и ТЗ</h2>
          ${files.map(f=>`<div class="file-row"><div class="flex" style="min-width:0"><span class="badge b-info">${esc(RSO_RULES.fileExtBadge(f.name))}</span><b style="word-break:break-word">${esc(f.name)}</b><span class="small">${esc(f.size||"")}</span></div><button type="button" class="btn btn-sm" onclick="toast('Демо-режим: файл выдаётся по защищённой временной ссылке')">Скачать</button></div>`).join("")}
          ${m.refUrl ? `<div class="file-row"><a href="${esc(RSO_RULES.safeHref(m.refUrl))}" target="_blank" rel="noopener" style="text-decoration:underline;word-break:break-all">${esc(m.refUrl)}</a><span class="small">Внешняя папка</span></div>` : ""}
          ${photos.length > 1 ? `<div class="gallery-grid">${photos.slice(1).map(p=>`<div class="gallery-tile"><img src="${esc(p.data)}" alt=""></div>`).join("")}</div>` : ""}
        </section>`) : ""}

        ${canSeeCustomer && r.ownerType === "ORG" && r.ownerOrgId ? (() => {
          const coReqs = (S.user.requests || []).filter(x => x.id !== r.id && x.ownerType === "ORG" && Number(x.ownerOrgId) === Number(r.ownerOrgId) && x.status === "APPROVED" && !RSO_RULES.isDateExpired(x.deadline) && !x.suspended).slice(0, 3);
          if (!coReqs.length) return "";
          return `<section class="card stack-sm">
            <div class="row"><h2>Другие запросы компании (${coReqs.length})</h2><a class="btn btn-sm" href="#/companies/${r.ownerOrgId}">Все в профиле компании →</a></div>
            ${coReqs.map(x => {
              const rm = RSO_RULES.REQ_TYPE_COPY[x.reqType] || RSO_RULES.REQ_TYPE_COPY.service_product;
              return `<a href="#/requests/${esc(x.id)}" class="req-item" style="border-left-color:${rm.color};box-shadow:none;color:var(--ink)"><div style="flex:1;min-width:0;display:grid;gap:4px"><div class="row"><span class="badge ${rm.badge}">${esc(rm.lbl)}</span><b class="offer-price num">${esc(x.budget)}</b></div><div style="font-weight:700;font-size:15px">${esc(x.title)}</div><div class="row"><span class="small">Приём ${esc(RSO_RULES.fmtDeadline(x.deadline))}</span><span class="small" style="color:var(--navy);font-weight:600">Подробнее →</span></div></div></a>`;
            }).join("")}
          </section>`;
        })() : ""}

        ${(isCustomerViewer || isAdmin) ? `<section class="card stack-sm">
          <div class="row">
            <h2>Входящие отклики (${reqResponses.length})</h2>
            <div class="flex">
              ${isCustomerOwner && !isClosed ? `<button type="button" class="btn btn-sm" onclick="closeRequestNoWinner('${esc(r.id)}')">Закрыть без победителя</button>` : ""}
              ${isCustomerOwner && r.selectedResponseId && !r.resultConfirmedAt ? `<button type="button" class="btn btn-ok btn-sm" onclick="confirmRequestOutcome('${esc(r.id)}')">Подтвердить итог сделки</button>` : ""}
            </div>
          </div>
          ${reqResponses.length ? `<div class="table-wrap"><table class="tbl"><thead><tr><th>Исполнитель</th><th>Цена</th><th>Срок</th><th>Комментарий</th><th>Действие</th></tr></thead><tbody>
            ${reqResponses.map(resp => `<tr>
              <td><b>${esc(resp.orgName || resp.authorName)}</b><div class="small">${esc(resp.createdAt)}</div></td>
              <td class="num"><b>${esc(resp.price||"—")}</b></td>
              <td>${esc(resp.days||"—")}</td>
              <td style="max-width:260px">${esc(resp.message||"")}${(resp.files||[]).length?`<div class="small">Файлов: ${resp.files.length}</div>`:""}</td>
              <td>${r.selectedResponseId===resp.id ? `<span class="badge b-ok">Выбран</span>` : (isCustomerOwner && !r.selectedResponseId ? `<button type="button" class="btn btn-sm btn-primary" onclick="selectRequestWinner('${esc(r.id)}','${esc(resp.id)}')">Выбрать</button>` : `<span class="small">${isCustomerViewer?"Только просмотр":"—"}</span>`)}</td>
            </tr>`).join("")}
          </tbody></table></div>` : `<div class="notice">Откликов пока нет. Участники видят только общее количество — условия и файлы кандидатов приватны.</div>`}
        </section>` : (myResponses.length ? `<section class="card stack-sm">
          <h2>Ваш отклик</h2>
          ${myResponses.map(resp => `<div class="card-soft stack-sm">
            <div class="row"><b>${esc(resp.orgName || resp.authorName)}</b><span class="badge b-ok">Принят · ${esc(resp.createdAt)}</span></div>
            <div class="small">Цена: <b>${esc(resp.price)}</b> · Срок: <b>${esc(resp.days||"—")}</b></div>
            <div style="font-size:13.5px">${esc(resp.message)}</div>
            <div class="flex"><button type="button" class="btn btn-sm btn-outline-danger" onclick="withdrawResponse('${esc(resp.id)}','${esc(r.id)}')">Отозвать отклик</button></div>
          </div>`).join("")}
        </section>` : "")}
      </div>

      <aside class="col-1 stack">
        <section class="card stack-sm">
          <div class="small" style="font-weight:700;text-transform:uppercase">${RSO_D04.requestTerms(r)}</div>
          <div class="det-price">${esc(r.budget || "По договорённости")}</div>
          ${r.budgetUnit ? `<div class="small" style="margin-top:-6px">${esc(r.budgetUnit)}</div>` : ""}
          ${!isGuest ? `<div class="small">Подано откликов: <b class="num">${reqResponses.length}</b> (условия кандидатов скрыты)</div>` : `<div class="small">Отклики и детали доступны после входа</div>`}
          ${isCustomerOwner ? `<div class="card-soft stack-sm" style="gap:8px;border:1px solid #bfdbfe;background:#f8fbff">
            <div class="small" style="font-weight:700;color:var(--navy)">Управление запросом (Заказчик)</div>
            <a class="btn btn-primary btn-sm" style="width:100%" href="lk/index.html?tab=requests">✏️ Редактировать в ЛК</a>
            ${!isClosed ? `<button type="button" class="btn btn-sm" style="width:100%" onclick="extendRequestDeadline('${esc(r.id)}')">🗓️ Продлить срок (+7 дн.)</button>` : ""}
            <button type="button" class="btn btn-sm" style="width:100%" onclick="toggleRequestHidden('${esc(r.id)}')">${r.status==="HIDDEN"?"🚀 Вернуть на витрину":"👁️ Скрыть с витрины"}</button>
            ${!isClosed ? `<button type="button" class="btn btn-sm" style="width:100%" onclick="closeRequestNoWinner('${esc(r.id)}')">✅ Завершить приём откликов</button>` : ""}
            <label style="display:flex;align-items:center;gap:7px;font-size:12px;cursor:pointer;padding-top:4px;border-top:1px solid #e2e8f0">
              <input type="checkbox" ${r.showCustomerToGuests?"checked":""} onchange="toggleRequestGuestVisibility('${esc(r.id)}',this.checked)">
              <span>Показывать заказчика гостям</span>
            </label>
          </div>`
            : isClosed
            ? `<div class="notice">Приём откликов по этому запросу завершён${expired && r.status==="APPROVED"?" (срок истёк)":""}.</div>`
            : S.pvRole === "GUEST"
            ? `<button type="button" class="btn btn-red" style="width:100%;height:42px" onclick="S.pvRole='AUTH';saveState();render()">Войти, чтобы откликнуться</button>`
            : `<button type="button" class="btn btn-red" style="width:100%;height:42px;font-size:14px" onclick="openReqRespondModal('${esc(r.id)}')">Откликнуться</button>`}
          <div style="border-top:1px solid var(--line);padding-top:10px">
            <div class="small" style="font-weight:700;margin-bottom:6px">Заказчик</div>
            ${canSeeCustomer
              ? authorBlockHtml(r.ownerType, r.ownerOrgId, r.ownerOrgName, r.ownerUserId)
              : `<div class="card-soft" style="display:grid;gap:4px"><b>Наименование скрыто</b><div class="small">Войдите в РСО, чтобы увидеть организацию-заказчика и подать отклик.</div></div>`}
          </div>
          <div style="border-top:1px solid var(--line);padding-top:8px">
            <div class="fact-row"><span class="muted">Приём до</span><b>${esc(fmtRuDateDetail(r.deadline))}</b></div>
            <div class="fact-row"><span class="muted">Исполнение</span><b>${r.executionDeadline ? esc(RSO_RULES.fmtRuDate(r.executionDeadline)) : "Не указано"}</b></div>
            <div class="fact-row"><span class="muted">Формат</span><b>${esc(r.workFormat || "Не указан")}</b></div>
            <div class="fact-row"><span class="muted">География</span><b>${esc(r.geo || "Не указана")}</b></div>
            <div class="fact-row"><span class="muted">Опубликован</span><span>${esc(RSO_RULES.fmtRuDate(r.publishedAt || r.createdAt))}</span></div>
          </div>
          <button type="button" class="btn btn-sm" style="width:100%" onclick="openReportIssueModal('Запрос «${esc(r.title)}»','rusport.org/requests/${esc(r.id)}')">Сообщить об ошибке</button>
        </section>
        ${(() => {
          const otherReqs = (S.user.requests || [])
            .filter(x => x.id !== r.id && x.status === "APPROVED" && !RSO_RULES.isDateExpired(x.deadline))
            .sort((a, b) => Number(b.reqType === r.reqType) - Number(a.reqType === r.reqType))
            .slice(0, 3);
          if (!otherReqs.length) return "";
          return `<section class="card stack-sm">
            <div class="row"><h3>Другие запросы по теме</h3><a class="small" href="#/requests">Все →</a></div>
            ${otherReqs.map(x => `<a href="#/requests/${esc(x.id)}" class="rel-item">
              <b>${esc(x.title)}</b>
              <div class="small" style="color:#475569">${esc(x.ownerOrgName || "Участник РСО")}</div>
              <div class="rel-meta"><span>${esc((RSO_RULES.REQ_TYPE_COPY[x.reqType]||{}).lbl||x.reqType)}</span><b style="color:var(--navy)">${esc(x.budget)}</b></div>
            </a>`).join("")}
          </section>`;
        })()}
      </aside>
    </div>
  </div>`;
}

function selectRequestWinner(reqId, respId) {
  const r = (S.user.requests || []).find(x => x.id === reqId); if (!r) return;
  if (!confirm("Выбрать этого исполнителя и закрыть приём новых откликов?")) return;
  r.selectedResponseId = respId; r.outcome = "WINNER_SELECTED"; r.intakeStatus = "CLOSED"; r.status = "COMPLETED";
  logAudit("Выбор исполнителя", `${r.title} → отклик ${respId}`, fullName(S.user));
  pushNotification("Выбран исполнитель по запросу", `По «${r.title}» выбран исполнитель.`, `#/requests/${r.id}`, "DEAL");
  saveState(); render(); toast("Исполнитель выбран, приём откликов закрыт");
}
function closeRequestNoWinner(reqId) {
  const r = (S.user.requests || []).find(x => x.id === reqId); if (!r) return;
  if (!confirm("Закрыть приём откликов без выбора победителя?")) return;
  r.intakeStatus = "CLOSED"; r.outcome = "CLOSED_NO_WINNER"; r.status = "COMPLETED";
  logAudit("Закрытие без победителя", r.title, fullName(S.user));
  saveState(); render(); toast("Приём закрыт без выбора победителя");
}
function extendRequestDeadline(reqId) {
  const r = (S.user.requests || []).find(x => x.id === reqId); if (!r) return;
  const base = r.deadline && /^\d{4}-\d{2}-\d{2}$/.test(r.deadline) ? new Date(r.deadline + "T00:00:00Z") : new Date("2027-01-20T00:00:00Z");
  base.setUTCDate(base.getUTCDate() + 7);
  r.deadline = base.toISOString().slice(0, 10);
  logAudit("Продление срока запроса", `${r.title} → до ${r.deadline}`, fullName(S.user));
  saveState(); render(); toast(`Срок приёма продлён до ${RSO_RULES.fmtRuDate(r.deadline)}`);
}
function toggleRequestHidden(reqId) {
  const r = (S.user.requests || []).find(x => x.id === reqId); if (!r) return;
  r.status = r.status === "HIDDEN" ? "APPROVED" : "HIDDEN";
  logAudit("Видимость запроса", `${r.title} → ${r.status}`, fullName(S.user));
  saveState(); render(); toast(r.status === "HIDDEN" ? "Запрос скрыт с витрины" : "Запрос снова на витрине");
}
function toggleRequestGuestVisibility(reqId, checked) {
  const r = (S.user.requests || []).find(x => x.id === reqId); if (!r) return;
  r.showCustomerToGuests = !!checked;
  saveState(); render(); toast(checked ? "Заказчик виден гостям" : "Заказчик скрыт для гостей");
}
function confirmRequestOutcome(reqId) {
  const r = (S.user.requests || []).find(x => x.id === reqId); if (!r) return;
  r.outcome = "OUTCOME_CONFIRMED"; r.resultConfirmedAt = "24.12.2026"; r.confirmedBy = fullName(S.user);
  logAudit("Подтверждение итога сделки", r.title, fullName(S.user));
  saveState(); render(); toast("Итог сделки подтверждён");
}
function withdrawResponse(respId, reqId) {
  const resp = (S.responses || []).find(x => x.id === respId); if (!resp) return;
  if (!confirm("Отозвать ваш отклик?")) return;
  resp.status = "WITHDRAWN"; recomputeRequestCount(reqId);
  logAudit("Отзыв отклика", `Запрос ${reqId}`, fullName(S.user));
  saveState(); render(); toast("Отклик отозван");
}

function openReqRespondModal(id) {
  const r = (S.user.requests || []).find(x => x.id === id);
  if (!r || r.status !== "APPROVED" || r.intakeStatus === "CLOSED" || RSO_RULES.isDateExpired(r.deadline)) {
    return toast("Приём откликов недоступен");
  }
  if (S.pvRole === "GUEST") {
    return openM(`<h3>Откликнуться на запрос</h3><div class="notice notice-warn">Войдите в аккаунт, чтобы подать отклик на «${esc(r.title)}».</div><div class="flex"><button type="button" class="btn btn-primary" onclick="S.pvRole='AUTH';closeM();render()">Войти (демо)</button><button type="button" class="btn" onclick="closeM()">Закрыть</button></div>`);
  }
  const activeRespKeys = new Set((S.responses || [])
    .filter(x => x.requestId === r.id && x.status !== "WITHDRAWN" && Number(x.authorUserId) === Number(S.user.id))
    .map(x => x.ownerType === "ORG" ? `ORG:${x.orgId}` : "USER"));
  const opts = [
    { value: "USER", label: `От себя — ${fullName(S.user)}`, alreadySent: activeRespKeys.has("USER") }
  ];
  getMyCompaniesList()
    .filter(c => !c.deleted && !c.suspended && (!c.modStatus || c.modStatus === "APPROVED"))
    .forEach(c => {
      opts.push({ value: `ORG:${c.id}`, label: `От компании — ${c.name}`, alreadySent: activeRespKeys.has(`ORG:${c.id}`) });
    });
  if (opts.length === 1) {
    opts.push({ value: "DEMO_EXT_ORG", label: "От компании — ООО «СпортСтрой Плюс»", alreadySent: false });
  }
  openM(`<h3>Откликнуться на запрос</h3>
    <div class="card-soft"><b>${esc(r.title)}</b><div class="small">${esc(r.budget)} · приём ${esc(fmtRuDateDetail(r.deadline))}</div></div>
    <div class="field"><label>От чьего имени откликаетесь</label>
      <select id="rr-as">${opts.map(o => `<option value="${esc(o.value)}">${esc(o.label)}${o.alreadySent?" (уже отправлен — будет обновлён)":""}</option>`).join("")}</select>
      <div class="small">Один активный отклик от одного субъекта. Запись остаётся приватной — её видит только заказчик.</div>
    </div>
    <div class="grid-2">
      <div class="field"><label>Предложенная цена</label><input type="text" id="rr-price" placeholder="Например: 5 900 000 ₽"></div>
      <div class="field"><label>Срок выполнения</label><input type="text" id="rr-days" placeholder="Например: 30 дней"></div>
    </div>
    <div class="field"><label>Комментарий / КП *</label><textarea id="rr-msg" placeholder="Коротко опишите опыт, подход и условия…"></textarea></div>
    <div class="field"><label>Прикрепить файл (КП, презентация, смета)</label><input type="file" id="rr-file" accept=".pdf,.doc,.docx,.xls,.xlsx,.png,.jpg"></div>
    <div class="modal-actions"><button type="button" class="btn" onclick="closeM()">Отмена</button><button type="button" class="btn btn-primary" onclick="submitReqResponse('${esc(id)}')">Отправить отклик</button></div>`);
}

function submitReqResponse(reqId) {
  const r = (S.user.requests || []).find(x => x.id === reqId);
  if (!r || r.status !== "APPROVED" || RSO_RULES.isDateExpired(r.deadline)) return toast("Приём откликов уже закрыт");
  const msg = ($("rr-msg").value || "").trim();
  if (!msg) return toast("Напишите комментарий или предложение");
  const asVal = $("rr-as").value;
  const isDemoExt = asVal === "DEMO_EXT_ORG";
  const isOrg = isDemoExt || asVal.startsWith("ORG:");
  const orgId = isDemoExt ? null : (isOrg ? Number(asVal.split(":")[1]) : null);
  const orgObj = orgId ? getCompanyById(orgId) : null;
  const senderOrgName = isDemoExt ? "ООО «СпортСтрой Плюс»" : (orgObj ? orgObj.name : "");
  const price = ($("rr-price").value || "").trim() || "по договорённости";
  const days = ($("rr-days").value || "").trim();
  const fEl = $("rr-file");
  const files = (fEl && fEl.files && fEl.files[0]) ? [{ name: fEl.files[0].name, size: "" }] : [];

  const existing = (S.responses || []).find(x => x.requestId === reqId && x.status !== "WITHDRAWN" && Number(x.authorUserId) === Number(S.user.id) && (isOrg ? (x.ownerType === "ORG" && (isDemoExt ? x.orgName === senderOrgName : Number(x.orgId) === orgId)) : x.ownerType === "USER"));
  if (existing) {
    existing.price = price; existing.priceNum = RSO_RULES.parseStructuredPrice(price); existing.days = days; existing.message = msg; if (files.length) existing.files = files; existing.updatedAt = nowStamp();
  } else {
    S.responses.unshift({
      id: "resp-" + Date.now(), requestId: reqId, requestVersion: r.version || 1,
      authorUserId: S.user.id, authorName: fullName(S.user),
      ownerType: isOrg ? "ORG" : "USER", orgId, orgName: senderOrgName,
      price, priceNum: RSO_RULES.parseStructuredPrice(price), days, message: msg, files, status: "ACTIVE", createdAt: nowStamp()
    });
  }
  recomputeRequestCount(reqId);
  pushNotification("Новый отклик на запрос", `«${r.title}» — от ${senderOrgName || fullName(S.user)}`, `#/requests/${reqId}`, "RESPONSE");
  const res = saveState();
  if (!res.ok) return;
  closeM(); render();
  toast(existing ? "Ваш отклик обновлён" : "Отклик принят и сохранён в «Мои отклики»");
}

function submitInlineReqResponse(reqId) {
  const r = (S.user.requests || []).find(x => x.id === reqId); if (!r) return;
  const msg = ($("rd-inline-msg")?.value || "").trim();
  if (!msg) { toast("Напишите текст отклика"); return; }
  const fileEl = $("rd-inline-file");
  const files = fileEl && fileEl.files && fileEl.files[0] ? [{ name: fileEl.files[0].name }] : [];
  S.user.responses = S.user.responses || [];
  S.user.responses.unshift({ id: "resp-" + Date.now(), requestId: r.id, authorUserId: S.user.id, authorName: fullName(S.user), orgName: "", message: msg, files, createdAt: nowStamp() });
  r.responsesCnt = (r.responsesCnt || 0) + 1;
  saveState(); render(); toast("Отклик отправлен");
}
