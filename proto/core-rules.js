// Shared RSO domain rules: MSK dates, structured prices, file validation, RBAC, visibility, response eligibility, safe links
(function (root) {
  const RSO_TODAY_MSK = "2026-12-24";

  const FILE_LIMITS = {
    avatar: { maxBytes: 5 * 1024 * 1024, exts: ["jpg", "jpeg", "png", "webp"], maxCount: 1, label: "JPG, PNG или WebP до 5 МБ" },
    offerPhoto: { maxBytes: 5 * 1024 * 1024, exts: ["jpg", "jpeg", "png", "webp"], maxCount: 1, label: "JPG, PNG или WebP до 5 МБ" },
    offerDoc: { maxBytes: 20 * 1024 * 1024, exts: ["pdf", "ppt", "pptx", "doc", "docx"], maxCount: 1, label: "PDF, PPT/PPTX или DOC/DOCX до 20 МБ" },
    orgCover: { maxBytes: 8 * 1024 * 1024, exts: ["jpg", "jpeg", "png", "webp"], maxCount: 1, label: "JPG, PNG или WebP до 8 МБ" },
    orgGallery: { maxBytes: 8 * 1024 * 1024, exts: ["jpg", "jpeg", "png", "webp"], maxCount: 10, label: "до 10 фото, каждое до 8 МБ" },
    orgDoc: { maxBytes: 20 * 1024 * 1024, exts: ["pdf", "ppt", "pptx", "doc", "docx", "xls", "xlsx"], maxCount: 10, label: "PDF, Office до 20 МБ" },
    reqDoc: { maxBytes: 20 * 1024 * 1024, exts: ["pdf", "doc", "docx", "xls", "xlsx", "ppt", "pptx", "dwg", "zip"], maxCount: 10, totalMaxBytes: 100 * 1024 * 1024, label: "до 10 документов (до 20 МБ каждый, суммарно до 100 МБ)" },
    reqPhoto: { maxBytes: 8 * 1024 * 1024, exts: ["jpg", "jpeg", "png", "webp"], maxCount: 10, totalMaxBytes: 100 * 1024 * 1024, label: "до 10 изображений (до 8 МБ каждое, суммарно до 100 МБ)" }
  };

  const STATUS_LABELS = {
    DRAFT: "Черновик",
    PENDING_REVIEW: "На проверке",
    APPROVED: "Опубликовано",
    REJECTED: "Нужны правки",
    HIDDEN: "Скрыто",
    SUSPENDED: "Приостановлено",
    COMPLETED: "Приём завершён",
    DELETED: "В архиве"
  };

  const OUTCOME_LABELS = {
    NONE: "Исполнитель не выбран",
    WINNER_SELECTED: "Выбран исполнитель",
    CLOSED_NO_WINNER: "Закрыто без победителя",
    OUTCOME_CONFIRMED: "Итог сделки подтверждён",
    OUTCOME_UNKNOWN: "Итог неизвестен"
  };

  const ROLE_LABELS = { OWNER: "Владелец", ADMIN: "Администратор", MANAGER: "Сотрудник" };

  // D04 + RSO-09 tailored CTA and semantic emphasis for all 6 Offer kinds
  const OFFER_KIND_COPY = {
    service_product: {
      lbl: "Товары и услуги", short: "Товары и услуги", cta: "Запросить расчёт",
      highlights: ["Состав и объём работ", "Сроки и доставка", "Стоимость за единицу"],
      badge: "b-navy", color: "#16337f", grad: "linear-gradient(135deg,#0d2158,#2b59c3)"
    },
    sponsor_inventory: {
      lbl: "Реклама и спонсорство", short: "Реклама и спонсорство", cta: "Запросить медиакит",
      highlights: ["Права и инвентарь", "Подтверждение охватов", "Ограничения по брендам"],
      badge: "b-err", color: "#d52b1e", grad: "linear-gradient(135deg,#991b1b,#ef4444)"
    },
    project_initiative: {
      lbl: "Помощь и партнёрство", short: "Помощь и партнёрство", cta: "Обсудить участие",
      highlights: ["Цель и ожидаемый результат", "Вклад сторон", "Сроки и этапы"],
      badge: "b-ok", color: "#047857", grad: "linear-gradient(135deg,#065f46,#10b981)"
    },
    expert_offer: {
      lbl: "Специалисты", short: "Специалисты", cta: "Обсудить формат работы",
      highlights: ["Тема и результат работы", "Длительность и формат", "Подтверждение опыта"],
      badge: "b-info", color: "#1d4ed8", grad: "linear-gradient(135deg,#1e3a8a,#3b82f6)"
    },
    investment_deal: {
      lbl: "Финансирование и инвестиции", short: "Финансирование и инвестиции", cta: "Запросить материалы",
      highlights: ["Стадия проекта", "Объём и форма участия", "Доступ к презентации"],
      badge: "b-warn", color: "#b45309", grad: "linear-gradient(135deg,#78350f,#d97706)"
    },
    franchise: {
      lbl: "Франшиза", short: "Франшиза", cta: "Запросить условия",
      highlights: ["Территория и эксклюзив", "Стартовые и регулярные платежи", "Поддержка запуска"],
      badge: "b-info", color: "#6d28d9", grad: "linear-gradient(135deg,#4c1d95,#8b5cf6)"
    }
  };

  const REQ_TYPE_COPY = {
    procurement_rfq: { lbl: "Товары и услуги", fieldsHint: "Количество, сроки и условия поставки или выполнения работ", badge: "b-navy", color: "#16337f", grad: "linear-gradient(135deg,#0d2158,#2b59c3)" },
    sponsorship_brief: { lbl: "Реклама и спонсорство", fieldsHint: "Аудитория, права, период размещения и ожидаемый охват", badge: "b-err", color: "#d52b1e", grad: "linear-gradient(135deg,#991b1b,#ef4444)" },
    grant_call: { lbl: "Помощь и партнёрство", fieldsHint: "Кому нужна помощь, какой вклад требуется и в какие сроки", badge: "b-ok", color: "#047857", grad: "linear-gradient(135deg,#065f46,#10b981)" },
    job_vacancy: { lbl: "Специалисты", fieldsHint: "Задачи, квалификация, занятость и вознаграждение", badge: "b-warn", color: "#b45309", grad: "linear-gradient(135deg,#78350f,#d97706)" },
    investor_mandate: { lbl: "Финансирование и инвестиции", fieldsHint: "Сумма, срок, условия возврата или участия в капитале", badge: "b-info", color: "#6d28d9", grad: "linear-gradient(135deg,#4c1d95,#8b5cf6)" },
    franchise_search: { lbl: "Франшиза", fieldsHint: "Город, число точек, стартовый бюджет и необходимая поддержка", badge: "b-info", color: "#6d28d9", grad: "linear-gradient(135deg,#4c1d95,#8b5cf6)" }
};

  function getTodayMskIso() { return RSO_TODAY_MSK; }
  function parseIsoDateMskEnd(d) {
    if (!d || !/^\d{4}-\d{2}-\d{2}$/.test(String(d))) return null;
    return new Date(`${d}T23:59:59+03:00`);
  }
  function isDateExpired(d) {
    if (!d) return false;
    const end = parseIsoDateMskEnd(d);
    if (!end || isNaN(end.getTime())) return false;
    const now = new Date(`${RSO_TODAY_MSK}T12:00:00+03:00`);
    return now.getTime() > end.getTime();
  }
  function isPastDateInput(d) { return !!d && isDateExpired(d); }
  function fmtRuDate(d) {
    if (!d) return "Без срока";
    const m = String(d).match(/^(\d{4})-(\d{2})-(\d{2})$/);
    return m ? `${m[3]}.${m[2]}.${m[1]}` : String(d);
  }
  function fmtDeadline(d) {
    if (!d) return "Без срока";
    const m = String(d).match(/^(\d{4})-(\d{2})-(\d{2})$/);
    return m ? `до ${m[3]}.${m[2]}.${m[1]} (МСК)` : String(d);
  }
  function daysLeftLabel(d) {
    if (!d) return "Бессрочно";
    const m = String(d).match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!m) return "";
    const diff = Math.round((new Date(`${d}T12:00:00+03:00`) - new Date(`${RSO_TODAY_MSK}T12:00:00+03:00`)) / 86400000);
    if (diff < 0) return "Срок истёк";
    if (diff === 0) return "Сегодня последний день (до 23:59 МСК)";
    if (diff === 1) return "Завтра последний день";
    return `Осталось ${diff} дн.`;
  }

  function parseStructuredPrice(raw) {
    const s = String(raw || "").trim().toLowerCase().replace(/\s+/g, " ");
    if (!s || /договор|бартер|не указан/.test(s)) return null;
    const m = s.match(/(\d+(?:[.,]\d+)?)\s*(млн|тыс|k|m)?/);
    if (!m) return null;
    const digitsOnly = s.replace(/[^\d.,]/g, "").replace(/,(?=\d{1,2}(?!\d))/, ".");
    let val = Number(m[1].replace(",", "."));
    const mult = m[2];
    if (mult === "млн" || mult === "m") val *= 1e6;
    else if (mult === "тыс" || mult === "k") val *= 1e3;
    else {
      const joined = s.match(/\d[\d\s]*/);
      if (joined) { const n = Number(joined[0].replace(/\s+/g, "")); if (Number.isFinite(n) && n > 0) val = n; }
      else if (Number.isFinite(Number(digitsOnly))) val = Number(digitsOnly);
    }
    return Number.isFinite(val) && val > 0 ? Math.round(val) : null;
  }

  function fileExtBadge(name) {
    const parts = String(name || "").split(".");
    const ext = parts.length > 1 ? parts.pop().toUpperCase().slice(0, 6) : "ФАЙЛ";
    return ext || "ФАЙЛ";
  }

  function fmtBytes(bytes) {
    const b = Number(bytes) || 0;
    if (b >= 1048576) return `${(b / 1048576).toFixed(1)} МБ`;
    return `${Math.max(1, Math.round(b / 1024))} КБ`;
  }

  function validateUpload(file, ruleKey, currentCount = 0, currentTotalBytes = 0) {
    const rule = FILE_LIMITS[ruleKey];
    if (!rule) return { ok: false, msg: "Неизвестный тип загрузки." };
    if (!file || !file.name) return { ok: false, msg: "Файл не выбран." };
    const size = Number(file.size || 0);
    if (size <= 0) return { ok: false, msg: `Файл «${file.name}» пуст (0 байт).` };
    if (currentCount >= rule.maxCount) return { ok: false, msg: `Превышен лимит: максимум ${rule.maxCount} файлов.` };
    const ext = (file.name.split(".").pop() || "").toLowerCase();
    if (!rule.exts.includes(ext)) return { ok: false, msg: `Неподдерживаемый формат «.${ext || "?"}». Допустимо: ${rule.exts.join(", ").toUpperCase()}.` };
    if (size > rule.maxBytes) return { ok: false, msg: `Файл «${file.name}» (${fmtBytes(size)}) превышает лимит ${fmtBytes(rule.maxBytes)}.` };
    if (rule.totalMaxBytes && currentTotalBytes + size > rule.totalMaxBytes) {
      return { ok: false, msg: `Превышена суммарная квота ${fmtBytes(rule.totalMaxBytes)} на запрос.` };
    }
    return { ok: true, sizeLabel: fmtBytes(size), ext: ext.toUpperCase() };
  }

  function validateVideoUrl(raw) {
    const u = String(raw || "").trim();
    if (!u) return { ok: true, url: "" };
    if (!/^https:\/\/(www\.)?(rutube\.ru|vkvideo\.ru|vk\.com\/video|youtube\.com|youtu\.be)\//i.test(u)) {
      return { ok: false, msg: "Укажите ссылку HTTPS на Rutube, VK Видео или YouTube." };
    }
    return { ok: true, url: u };
  }

  function safeHref(raw) {
    const s = String(raw || "").trim();
    if (!s) return "";
    if (/^(https?:\/\/|mailto:|tel:)/i.test(s)) return s;
    if (/^[\w.-]+\.[a-z]{2,}(\/|$)/i.test(s)) return `https://${s}`;
    return "";
  }

  function socialHref(platform, raw) {
    const s = String(raw || "").trim();
    if (!s) return "";
    if (/^https?:\/\//i.test(s)) return s;
    const p = String(platform || "").toLowerCase();
    if (p.includes("telegram")) return `https://t.me/${s.replace(/^@/, "")}`;
    if (p.includes("whatsapp")) return `https://wa.me/${s.replace(/[^\d]/g, "")}`;
    if (p.includes("вконтакте") || p === "vk") return `https://vk.com/${s.replace(/^@/, "")}`;
    return safeHref(s);
  }

  // Strict RBAC matrix for company actions (4.3 of approved decisions)
  const ORG_PERMS = {
    editProfile: ["OWNER", "ADMIN"],
    editDicts: ["OWNER", "ADMIN"],
    editMedia: ["OWNER", "ADMIN"],
    editContacts: ["OWNER", "ADMIN"],
    editRequisites: ["OWNER"],
    deleteOrg: ["OWNER"],
    transferOwner: ["OWNER"],
    manageTeamManager: ["OWNER", "ADMIN"],
    manageTeamAdmin: ["OWNER"],
    manageOffers: ["OWNER", "ADMIN", "MANAGER"],
    manageRequests: ["OWNER", "ADMIN", "MANAGER"],
    managePortfolio: ["OWNER", "ADMIN", "MANAGER"],
    manageEvents: ["OWNER", "ADMIN", "MANAGER"],
    manageMessages: ["OWNER", "ADMIN", "MANAGER"],
    selectWinner: ["OWNER", "ADMIN"],
    confirmOutcome: ["OWNER", "ADMIN"]
  };
  function canOrgAction(role, action) {
    const allowed = ORG_PERMS[action];
    return !!(role && allowed && allowed.includes(role));
  }

  function canViewOffer(o, role, userId, orgRolesMap) {
    if (!o || o.status === "DELETED") return false;
    if (o.status === "APPROVED" && !isDateExpired(o.deadline) && !o.suspended) return true;
    if (role === "ADMIN_MOD" || role === "SUPERADMIN") return true;
    if (role === "GUEST" || !role) return false;
    if (o.ownerType === "USER" && role === "OWNER" && Number(o.ownerUserId || 4082) === Number(userId)) return true;
    if (o.ownerType === "ORG" && role === "OWNER" && orgRolesMap && orgRolesMap[o.ownerOrgId]) return true;
    return false;
  }

  function canViewRequest(r, role, userId, orgRolesMap) {
    if (!r || r.status === "DELETED") return false;
    if (r.status === "APPROVED" || r.status === "COMPLETED") return true;
    if (role === "ADMIN_MOD" || role === "SUPERADMIN") return true;
    if (role === "GUEST" || !role) return false;
    if (r.ownerType === "USER" && role === "OWNER" && Number(r.ownerUserId || 4082) === Number(userId)) return true;
    if (r.ownerType === "ORG" && role === "OWNER" && orgRolesMap && orgRolesMap[r.ownerOrgId]) return true;
    return false;
  }

  function getEligibleSenderOptions(req, currentUser, companies, existingResponses) {
    if (!req || !currentUser) return { options: [], blockedReason: "Войдите в аккаунт, чтобы откликнуться." };
    const isSelfReq = req.ownerType === "USER" && Number(req.ownerUserId || 4082) === Number(currentUser.id);
    const activeMyOrgs = (companies || []).filter(c => !c.deleted && !c.suspended && (!c.modStatus || c.modStatus==="APPROVED") && ["OWNER","ADMIN","MANAGER"].includes(c.myRole));
    const isCustomerEmployee = req.ownerType === "ORG" && activeMyOrgs.some(c => Number(c.id) === Number(req.ownerOrgId));
    if (isSelfReq) return { options: [], blockedReason: "Нельзя откликнуться на собственный запрос." };
    if (isCustomerEmployee) return { options: [], blockedReason: "Сотрудник компании-заказчика не может участвовать в её запросе — ни от себя, ни от имени этой компании." };

    const activeRespKeys = new Set((existingResponses || [])
      .filter(x => x.requestId === req.id && x.status !== "WITHDRAWN" && Number(x.authorUserId) === Number(currentUser.id))
      .map(x => x.ownerType === "ORG" ? `ORG:${x.orgId}` : "USER"));

    const opts = [];
    const rawRule = String(req.respondentTypeCode || req.respondentType || "any");
    const legacyRules = {"Любой авторизованный пользователь":"any","Только представитель компании":"org","Представитель компании или подтверждённый эксперт":"verified"};
    const rCode = Object.hasOwn(legacyRules,rawRule) ? legacyRules[rawRule] : rawRule;
    if (!["any","org","verified"].includes(rCode)) return {options:[],blockedReason:"Уточните правило доступа к запросу."};
    const allowPersonal = rCode === "any" || (rCode === "verified" && currentUser.isVerifiedExpert);
    if (allowPersonal) {
      opts.push({ value: "USER", label: `От себя — ${currentUser.firstName} ${currentUser.lastName}`, alreadySent: activeRespKeys.has("USER") });
    }
    activeMyOrgs.forEach(c => {
      if (req.ownerType === "ORG" && Number(c.id) === Number(req.ownerOrgId)) return;
      opts.push({ value: `ORG:${c.id}`, label: `От компании — ${c.name}`, alreadySent: activeRespKeys.has(`ORG:${c.id}`) });
    });
    if (!opts.length) {
      const msg = rCode === "org"
        ? "Для отклика нужна активная компания в вашем профиле."
        : rCode === "verified"
        ? "Участвовать могут представители компаний или подтверждённые платформой эксперты."
        : "Нет доступного профиля для отправки отклика.";
      return { options: [], blockedReason: msg };
    }
    return { options: opts, blockedReason: "" };
  }

  function validateBrandPolicy(kind, policy, codes) {
    const allowed = kind === "sponsor_inventory" || kind === "expert_offer";
    if (!allowed) return { ok: true, policy: "UNSPECIFIED", codes: [] };
    const p = policy || "UNSPECIFIED";
    const list = [...new Set(Array.isArray(codes) ? codes.filter(Boolean) : [])];
    if (p === "UNSPECIFIED") return list.length ? { ok: false, msg: "При статусе «Не указано» список исключений должен быть пустым." } : { ok: true, policy: p, codes: [] };
    if (p === "NONE") return list.length ? { ok: false, msg: "При выборе «Без ограничений» нельзя выбирать исключаемые категории." } : { ok: true, policy: p, codes: [] };
    if (p === "EXCLUDE") {
      if (list.length < 1 || list.length > 5) return { ok: false, msg: "При режиме «Есть ограничения» выберите от 1 до 5 категорий." };
      return { ok: true, policy: p, codes: list };
    }
    return { ok: false, msg: "Недопустимый режим ограничений по брендам." };
  }

  function validateLimitedCodes(codes, max, label) {
    const arr = Array.isArray(codes) ? codes.filter(Boolean) : [];
    const uniq = [...new Set(arr)];
    if (uniq.length > max) return { ok: false, msg: `${label}: можно выбрать не более ${max} значений.` };
    return { ok: true, codes: uniq };
  }

  function matchesSportFilter(entity, selectedSportCodes) {
    const wanted = Array.isArray(selectedSportCodes) ? selectedSportCodes.filter(Boolean) : [];
    if (!wanted.length) return true;
    if (entity.sportScope === "ALL") return true;
    if (entity.sportScope === "UNSPECIFIED") return false;
    const have = Array.isArray(entity.sportCodes) ? entity.sportCodes : [];
    return wanted.some(c => have.includes(c));
  }

  function sanitizePublicUser(u) {
    if (!u) return null;
    const out = { ...u };
    // D04 §1.1: NEVER expose private professional interests or admin internal tags in public projections
    delete out.interestCategoryCodes;
    delete out.interestOrgTypeCodes;
    delete out.interestOfferKindCodes;
    delete out.interestOfferFormatCodes;
    delete out.adminTags;
    delete out.internalNotes;
    delete out.email;
    delete out.regPhone;
    delete out.phone;
    return out;
  }

  function copyToClipboard(text, cb) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => cb(true)).catch(() => cb(false));
    } else {
      try {
        const ta = document.createElement("textarea"); ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
        document.body.appendChild(ta); ta.select(); const ok = document.execCommand("copy"); document.body.removeChild(ta); cb(ok);
      } catch (e) { cb(false); }
    }
  }

  root.RSO_RULES = {
    RSO_TODAY_MSK, FILE_LIMITS, STATUS_LABELS, OUTCOME_LABELS, ROLE_LABELS,
    OFFER_KIND_COPY, REQ_TYPE_COPY,
    getTodayMskIso, isDateExpired, isPastDateInput, fmtRuDate, fmtDeadline, daysLeftLabel,
    parseStructuredPrice, fileExtBadge, fmtBytes, validateUpload, validateVideoUrl,
    safeHref, socialHref, canOrgAction, canViewOffer, canViewRequest,
    getEligibleSenderOptions, validateBrandPolicy, validateLimitedCodes, matchesSportFilter,
    sanitizePublicUser, copyToClipboard
  };
})(typeof window !== "undefined" ? window : globalThis);
