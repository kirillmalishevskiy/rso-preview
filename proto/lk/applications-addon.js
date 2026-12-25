// Unified outgoing "Мои заявки" tab inside LK: Auction bids/wins + Request responses + Offer inquiries
(function () {
  window._lkAppTab = "active";
  window._lkAppKind = "all";
  window._lkAppScope = "all";

  function loadUnified() {
    try {
      const raw = localStorage.getItem("rso_unified_proto_d04_v11");
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return { responses: [], inquiries: [], user: { id: 4082, requests: [] } };
  }
  function loadAuctions() {
    try {
      const raw = localStorage.getItem("rso_auction_v2_demo");
      if (raw) { const p = JSON.parse(raw); if (p && Array.isArray(p.lots)) return p; }
    } catch (e) {}
    return null;
  }
  function fmtMoney(n) { return Math.round(Number(n) || 0).toLocaleString("ru-RU") + " ₽"; }

  function collectItems() {
    const uni = loadUnified();
    const auc = loadAuctions();
    const items = [];
    const uid = (typeof S !== "undefined" && S.user && Number(S.user.id)) || 4082;

    // 1. Outgoing Auction participations (from live demo store or fallback showcase rows)
    const aucLots = auc ? auc.lots.filter(x => (x.bids || []).some(b => !b.removed && b.uid === "me") || x.offer?.uid === "me") : null;
    if (aucLots && aucLots.length) {
      aucLots.forEach(x => {
        const myBids = (x.bids || []).filter(b => !b.removed && b.uid === "me");
        const top = (x.bids || []).filter(b => !b.removed).at(-1);
        const myMax = Math.max(0, ...myBids.map(b => b.sum));
        const isCo = myBids.some(b => b.mode === "company") || x.offer?.mode === "company";
        const isWinWait = x.state === "wait" && x.offer?.uid === "me";
        const isLead = x.state === "live" && top?.uid === "me";
        const isOut = x.state === "live" && !isLead && myBids.length > 0;
        const done = x.state === "paid" || x.state === "off";
        items.push({
          kind: "auction", kindLbl: "Аукцион", scope: isCo ? "company" : "personal", scopeLbl: isCo ? "Компания" : "Лично",
          active: !done, urgent: isWinWait || isOut, title: x.name,
          meta: `Организатор: РСО · Фонд: ${x.fund}`,
          statusLbl: isWinWait ? "Ожидает оплаты (72 ч)" : isLead ? "Вы лидируете" : isOut ? "Вашу ставку перебили" : x.state === "paid" ? "Оплачено · В архиве" : x.state,
          statusCls: isWinWait ? "b-warn" : isLead ? "b-ok" : isOut ? "b-err" : x.state === "paid" ? "b-ok" : "b-info",
          val: fmtMoney(top?.sum || x.paid || x.s), subVal: myMax ? `Моя ставка: ${fmtMoney(myMax)}` : "",
          href: `../../auction.html?v=rso11#/lot/${encodeURIComponent(x.id)}`, cta: isWinWait ? "Выбрать оплату →" : isOut ? "Повысить ставку →" : "Открыть лот ↗"
        });
      });
    } else {
      items.push(
        { kind: "auction", kindLbl: "Аукцион", scope: "personal", scopeLbl: "Лично", active: true, urgent: true, title: "Спарринг-сет с финалистом Кубка страны на центральном корте", meta: "Организатор: РСО · Фонд: БФ «Спорт для Жизни»", statusLbl: "Ожидает оплаты (72 ч)", statusCls: "b-warn", val: "110 000 ₽", subVal: "Победная ставка", href: "../../auction.html?v=rso11#/lot/7", cta: "Выбрать оплату →" },
        { kind: "auction", kindLbl: "Аукцион", scope: "company", scopeLbl: "ООО «СпортСтрой Плюс»", active: true, urgent: true, title: "Индивидуальная тренировка с капитаном клуба на льду", meta: "Организатор: РСО · Фонд: БФ «Дополнительное время»", statusLbl: "Вашу ставку перебили", statusCls: "b-err", val: "90 000 ₽", subVal: "Моя ставка: 80 000 ₽", href: "../../auction.html?v=rso11#/lot/1", cta: "Повысить ставку →" }
      );
    }

    // 2. Outgoing Responses to Requests/Tenders
    const myResps = (uni.responses || []).filter(r => Number(r.authorUserId) === uid);
    if (myResps.length) {
      myResps.forEach(r => {
        const req = (uni.user?.requests || []).find(q => q.id === r.requestId);
        const done = ["WITHDRAWN", "REJECTED", "WINNER_SELECTED", "CLOSED"].includes(r.status);
        items.push({
          kind: "response", kindLbl: "Отклик на запрос", scope: r.ownerType === "ORG" ? "company" : "personal", scopeLbl: r.orgName || "Лично",
          active: !done, urgent: false, title: req?.title || `Запрос #${r.requestId}`,
          meta: `Заказчик: ${req?.ownerOrgName || "Участник РСО"}${r.days ? " · Срок: " + r.days : ""}`,
          statusLbl: r.status === "ACTIVE" ? "На рассмотрении" : r.status === "WITHDRAWN" ? "Отозван" : r.status,
          statusCls: r.status === "WITHDRAWN" ? "" : "b-info",
          val: r.price || "По договорённости", subVal: r.createdAt || "",
          href: `../index.html?v=rso11#/requests/${encodeURIComponent(r.requestId)}`, cta: "Открыть запрос ↗"
        });
      });
    } else {
      items.push({ kind: "response", kindLbl: "Отклик на запрос", scope: "company", scopeLbl: "Арена Про", active: true, urgent: false, title: "Пилотный запуск системы аналитики для детской академии", meta: "Заказчик: Фонд «Спорт Будущего» · Срок: пилот 3 мес.", statusLbl: "На рассмотрении", statusCls: "b-info", val: "софинансирование", subVal: "23.12.2026 16:40", href: "../index.html?v=rso11#/requests/r3", cta: "Открыть запрос ↗" });
    }

    // 3. Outgoing Inquiries on Offers
    const myInqs = (uni.inquiries || []).filter(q => Number(q.fromUserId) === uid);
    myInqs.forEach(q => {
      items.push({
        kind: "inquiry", kindLbl: "Обращение", scope: q.fromType === "ORG" ? "company" : "personal", scopeLbl: q.fromOrgName || "Лично",
        active: q.status !== "CLOSED", urgent: false, title: q.targetTitle || "Предложение",
        meta: `Получатель: ${q.toName || "Участник РСО"} · ${q.message || ""}`,
        statusLbl: q.status === "OPEN" ? "Ожидает ответа" : "Закрыто", statusCls: q.status === "OPEN" ? "b-navy" : "",
        val: "Вопрос / КП", subVal: q.createdAt || "",
        href: `../index.html?v=rso11#/offers/${encodeURIComponent(q.targetId)}`, cta: "К предложению ↗"
      });
    });

    return items;
  }

  function updateSbApps() {
    const el = document.getElementById("sb-applications");
    if (el) el.textContent = String(collectItems().filter(x => x.active).length);
  }

  window.renderProfileApplications = function () {
    const all = collectItems();
    const sc = window._lkAppScope, kd = window._lkAppKind, tb = window._lkAppTab;
    const scoped = all.filter(x => sc === "all" || x.scope === sc);
    const list = scoped.filter(x => (kd === "all" || x.kind === kd) && (tb === "active" ? x.active : !x.active)).sort((a, b) => Number(b.urgent) - Number(a.urgent));
    const urg = scoped.filter(x => x.active && x.urgent).length;

    return `<div class="card stack">
      <div class="row">
        <div>
          <div class="flex" style="gap:8px;align-items:center"><h2 style="margin:0">Мои заявки и отклики</h2><span class="badge" style="background:#f1f5f9;color:#475569;border:1px solid #cbd5e1">В разработке</span></div>
          <div class="small" style="margin-top:2px">Единый раздел всего исходящего: ставки в аукционах, отклики на запросы предложений и обращения.</div>
        </div>
        <div class="flex" style="gap:5px">
          ${[["all","Все"],["personal","Лично"],["company","От компании"]].map(([k,l])=>`<button type="button" class="chip ${sc===k?"sel":""}" onclick="window._lkAppScope='${k}';render()">${l}</button>`).join("")}
        </div>
      </div>
      <div class="row" style="gap:8px;padding:8px 10px;background:var(--fill);border:1px solid var(--line);border-radius:12px">
        <div class="flex" style="gap:5px">
          <button type="button" class="chip ${tb==="active"?"sel":""}" onclick="window._lkAppTab='active';render()">Активные (${scoped.filter(x=>x.active).length})${urg?` · ${urg} сроч.`:""}</button>
          <button type="button" class="chip ${tb==="archive"?"sel":""}" onclick="window._lkAppTab='archive';render()">Завершённые (${scoped.filter(x=>!x.active).length})</button>
        </div>
        <div class="flex" style="gap:5px">
          ${[["all","Все типы"],["auction","Аукционы"],["response","Отклики"],["inquiry","Обращения"]].map(([k,l])=>`<button type="button" class="chip ${kd===k?"sel":""}" onclick="window._lkAppKind='${k}';render()">${l}</button>`).join("")}
        </div>
      </div>
      ${list.length ? `<div class="stack-sm">${list.map(x => `<div class="card-soft stack-sm" style="border-left:4px solid ${x.kind==="auction"?"var(--red)":x.kind==="response"?"var(--navy)":"#0f766e"};${x.urgent?"background:#fffafa;border-color:#fecaca":""}">
        <div class="row">
          <div style="min-width:0;flex:1">
            <div class="flex" style="gap:5px;margin-bottom:3px"><span class="badge ${x.kind==="auction"?"b-navy":x.kind==="response"?"b-info":""}">${esc(x.kindLbl)}</span><span class="badge ${x.statusCls}">${esc(x.statusLbl)}</span><span class="small">${esc(x.scopeLbl)}</span></div>
            <b style="font-size:14.5px">${esc(x.title)}</b>
            <div class="small" style="margin-top:2px">${esc(x.meta)}</div>
          </div>
          <div style="text-align:right"><div class="small">${esc(x.subVal)}</div><b class="num" style="font-size:16px">${esc(x.val)}</b></div>
        </div>
        <div class="row"><a class="btn btn-sm ${x.urgent?"btn-red":"btn-primary"}" href="${x.href}">${esc(x.cta)}</a></div>
      </div>`).join("")}</div>` : `<div class="notice">В этой вкладке пока нет исходящих заявок. <a href="../../auction.html?v=rso11#/lots" style="font-weight:700;text-decoration:underline">К аукционам →</a></div>`}
    </div>`;
  };

  window._origUpdateSbApps = updateSbApps;
  updateSbApps();
  if (new URLSearchParams(location.search).get("tab") === "applications") {
    S.page = "profile"; S.profileTab = "applications"; render();
  }
})();
