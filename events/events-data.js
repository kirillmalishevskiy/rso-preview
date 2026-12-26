// RSO Events Module — Dictionaries, Series, Demo Dataset & State (TZ 11, aligned with RSO-D04 v11)
const EV_STORE_KEY = "rso_events_proto_v11";
const ev$ = id => document.getElementById(id);
const evEsc = s => String(s ?? "").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");
const evFmtRub = n => Number(n) === 0 ? "Бесплатно" : Number(n).toLocaleString("ru-RU") + " ₽";

const EV_FAMILIES = [
  { code: "business", name: "Деловые и отраслевые", short: "Деловое", badge: "b-navy", color: "#16337f", isCalendarCore: true },
  { code: "sport", name: "Спортивные и массовые старты", short: "Спорт / Старт", badge: "b-ok", color: "#047857", isCalendarCore: false },
  { code: "education", name: "Образовательные и кемпы", short: "Обучение / Кемп", badge: "b-info", color: "#1d4ed8", isCalendarCore: false },
  { code: "festival", name: "Фестивали и зрительские", short: "Фестиваль", badge: "b-err", color: "#d52b1e", isCalendarCore: false },
  { code: "club_b2b", name: "Клубные встречи и бизнес-миссии", short: "Клуб / Миссия", badge: "b-warn", color: "#b45309", isCalendarCore: true }
];

const EV_TYPES = [
  { code: "forum_congress", family: "business", name: "Форум или конгресс" },
  { code: "conference", family: "business", name: "Конференция или симпозиум" },
  { code: "expo", family: "business", name: "Выставка или экспо-шоурум" },
  { code: "award_pitch", family: "business", name: "Премия, конкурс или Demo Day" },
  { code: "meetup_roundtable", family: "business", name: "Деловой завтрак, митап или круглый стол" },
  { code: "mass_race", family: "sport", name: "Массовый старт (забег, велогонка, лыжи, триатлон)" },
  { code: "tournament_cup", family: "sport", name: "Турнир, кубок или чемпионат" },
  { code: "corporate_games", family: "sport", name: "Корпоративная спартакиада или кубок компаний" },
  { code: "match_show", family: "sport", name: "Матч-шоу или вечер единоборств" },
  { code: "workshop_course", family: "education", name: "Практикум, мастер-класс или интенсив" },
  { code: "webinar_online", family: "education", name: "Вебинар или онлайн-эфир" },
  { code: "sport_camp", family: "education", name: "Спортивный кемп или УТС" },
  { code: "sport_festival", family: "festival", name: "Спортивно-городской фестиваль" },
  { code: "fan_fest", family: "festival", name: "Фан-зона или открытая тренировка" },
  { code: "business_mission", family: "club_b2b", name: "Бизнес-миссия / тур на спортобъект" },
  { code: "club_networking", family: "club_b2b", name: "Закрытая встреча индустрии" }
];

const EV_RECURRENCE = [
  { code: "ONCE", name: "Разовое", badge: "Разовое" },
  { code: "ANNUAL", name: "Ежегодное (серия)", badge: "Ежегодное" },
  { code: "SEASONAL", name: "Сезонное / этапы кубка", badge: "Серия этапов" },
  { code: "REGULAR", name: "Регулярное (ежемесячно)", badge: "Регулярное" }
];

const EV_VISITOR_ROLES = [
  "Руководители и менеджмент", "Спортсмены-любители", "Профессионалы и тренеры",
  "Корпоративные команды", "Болельщики и семьи", "Спонсоры и экспоненты"
];

const EV_MONTHS_2027 = [
  { key: "2027-01", name: "Январь 2027" }, { key: "2027-02", name: "Февраль 2027" },
  { key: "2027-03", name: "Март 2027" }, { key: "2027-04", name: "Апрель 2027" },
  { key: "2027-05", name: "Май 2027" }, { key: "2027-06", name: "Июнь 2027" },
  { key: "2027-07", name: "Июль 2027" }, { key: "2027-09", name: "Сентябрь 2027" },
  { key: "2027-10", name: "Октябрь 2027" }, { key: "2027-11", name: "Ноябрь 2027" }
];

function evGetForWhomList() {
  const orgs = (window.RSO_D04 && window.RSO_D04.byDict)
    ? window.RSO_D04.byDict("OrgType").filter(x => x.code !== "other").map(x => ({ code: x.code, name: x.name }))
    : [];
  return [...orgs, { code: "individuals", name: "Частные лица (спортсмены, зрители)" }];
}
function evGetSportsList() {
  if (window.RSO_D04 && window.RSO_D04.byDict) return window.RSO_D04.byDict("Sport");
  return [
    { code: "football", name: "Футбол" }, { code: "hockey", name: "Хоккей" },
    { code: "athletics", name: "Лёгкая атлетика и бег" }, { code: "triathlon", name: "Триатлон" },
    { code: "basketball", name: "Баскетбол" }, { code: "padel", name: "Падел" }
  ];
}

const EV_ORGS = {
  101: { id: 101, slug: "arena-pro", name: "Арена Про", orgType: "Оператор спортивного объекта", city: "Москва", inn: "7704123456", kpp: "770401001", legal: "ООО «Арена Про Менеджмент»", fns: true, color: "#16337f", myRole: "OWNER", cover: "proto/img/cover-arena.jpg" },
  102: { id: 102, slug: "sporttech-sensor", name: "СпортТех Сенсор", orgType: "ИТ и цифровые платформы", city: "Казань", inn: "1655098765", kpp: "165501001", legal: "ООО «СпортТех Сенсор»", fns: true, color: "#0284c7", myRole: "ADMIN", cover: "proto/img/cover-sporttech.jpg" },
  103: { id: 103, slug: "sportmedia-plus", name: "СпортМедиа Плюс", orgType: "СМИ или медиаплатформа", city: "Москва", inn: "7709456123", kpp: "770901001", legal: "АО «СпортМедиа Плюс»", fns: true, color: "#d52b1e", myRole: "OWNER", cover: "proto/img/offer-forum.jpg" },
  104: { id: 104, slug: "arenastroy-group", name: "АренаСтрой Групп", orgType: "Строительство и оснащение", city: "Екатеринбург", inn: "6671234890", kpp: "667101001", legal: "ООО «АренаСтрой Групп»", fns: true, color: "#047857", myRole: null, cover: "proto/img/offer-venue.jpg" }
};

const EV_PEOPLE = {
  a_sokolov: { handle: "a_sokolov", name: "Александр Соколов", title: "Коммерческий директор «Арена Про», эксперт по монетизации спортобъектов", city: "Москва", avatar: "proto/img/avatar-sokolov.jpg", verified: true, npdInn: "771589012345" },
  d_krylova: { handle: "d_krylova", name: "Дарья Крылова", title: "Директор по спонсорским интеграциям и спортивному маркетингу", city: "Москва", avatar: "proto/img/avatar-darya.jpg", verified: true },
  i_petrov: { handle: "i_petrov", name: "Игорь Петров", title: "Технический директор «СпортТех Сенсор»", city: "Казань", avatar: "proto/img/avatar-igor.jpg", verified: true },
  d_orlov: { handle: "d_orlov", name: "Дмитрий Орлов", title: "Руководитель дирекции массовых стартов и хронометража", city: "Санкт-Петербург", avatar: "proto/img/avatar-dmitry.jpg", verified: true },
  m_ivanova: { handle: "m_ivanova", name: "Мария Иванова", title: "Директор по корпоративному спорту и HR-бренду", city: "Москва", avatar: "proto/img/avatar-maria.jpg", verified: true }
};

const EV_SERIES = {
  "ser-sportbiz": {
    id: "ser-sportbiz", slug: "sport-i-biznes", title: "Ежегодный форум «Спорт и Бизнес»", recurrence: "ANNUAL",
    editions: [
      { year: 2025, label: "XII выпуск · 2025", status: "ARCHIVE", stats: "1 120 делегатов · 64 спикера · 28 стендов", recap: "Опубликованы 42 видеозаписи сессий, презентации спикеров и итоговый аналитический отчёт рынка спонсорства 2025." },
      { year: 2026, label: "XIII выпуск · 2026", status: "ARCHIVE", stats: "1 480 делегатов · 78 спикеров · 36 стендов", recap: "Заключено 19 партнёрских меморандумов через витрину РСО. Доступны видеозаписи всех 4 залов и фотоархив." },
      { year: 2027, label: "XIV выпуск · 2027", status: "ACTIVE", eventId: "ev-sportbiz-2027" }
    ]
  },
  "ser-capitals-run": {
    id: "ser-capitals-run", slug: "kubok-stolic-run", title: "Беговая серия «Кубок Столиц 2027» (3 этапа)", recurrence: "SEASONAL",
    editions: [
      { year: "Этап 1 · Апр", label: "Этап 1 · Казань 10К (18.04)", status: "ARCHIVE", stats: "2 400 финишёров · протокол закрыт", recap: "Протоколы хронометража и дипломы финишёров доступны в карточке этапа." },
      { year: "Этап 2 · Май", label: "Этап 2 · Лужники Run (16.05)", status: "ACTIVE", eventId: "ev-trail-run-2027" },
      { year: "Этап 3 · Сен", label: "Этап 3 · Нева Марафон (12.09)", status: "UPCOMING", stats: "Предрегистрация и слоты серии открыты", recap: "Входит в единый сезонный абонемент серии «Кубок Столиц 2027»." }
    ]
  },
  "ser-industry-cup": {
    id: "ser-industry-cup", slug: "kubok-industrii", title: "Ежегодный корпоративный «Кубок Индустрии»", recurrence: "ANNUAL",
    editions: [
      { year: 2026, label: "Сезон 2026", status: "ARCHIVE", stats: "24 корпоративные команды · Победитель: Арена Про", recap: "Фотоотчёт, турнирная сетка и хайлайты финального матча на льду." },
      { year: 2027, label: "Сезон 2027", status: "ACTIVE", eventId: "ev-ice-cup-2027" }
    ]
  }
};

function evQrSvg(seedStr) {
  let h = 2166136261;
  for (let i = 0; i < seedStr.length; i++) { h ^= seedStr.charCodeAt(i); h = Math.imul(h, 16777619); }
  const N = 15, cells = [];
  const inFinder = (r, c) => (r < 4 && c < 4) || (r < 4 && c >= N - 4) || (r >= N - 4 && c < 4);
  for (let r = 0; r < N; r++) {
    for (let c = 0; c < N; c++) {
      if (inFinder(r, c)) continue;
      h ^= (h << 13); h ^= (h >>> 17); h ^= (h << 5);
      if ((h & 3) !== 0) cells.push(`<rect x="${c*7+4}" y="${r*7+4}" width="6" height="6" rx="1" fill="#0f172a"/>`);
    }
  }
  const fnd = (x, y) => `<rect x="${x}" y="${y}" width="26" height="26" rx="4" fill="none" stroke="#16337f" stroke-width="4"/><rect x="${x+7}" y="${y+7}" width="12" height="12" rx="2" fill="#d52b1e"/>`;
  return `<svg width="113" height="113" viewBox="0 0 113 113" aria-label="QR-код билета">${fnd(4,4)}${fnd(83,4)}${fnd(4,83)}${cells.join("")}</svg>`;
}

function evDownloadIcs(evId) {
  const e = evById(evId); if (!e) return;
  const d1 = (e.dateFrom || "2027-06-24").replace(/-/g, "") + "T070000Z";
  const d2 = (e.dateTo || e.dateFrom || "2027-06-24").replace(/-/g, "") + "T160000Z";
  const ics = ["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//RSO Platform//Events//RU","BEGIN:VEVENT",
    `UID:${e.id}@rusport.org`,`DTSTART:${d1}`,`DTEND:${d2}`,`SUMMARY:${e.title}`,
    `LOCATION:${e.city || "Онлайн"}${e.address ? ", " + e.address : ""}`,
    `DESCRIPTION:${(e.summary || "").replace(/\n/g, " ")} — https://rusport.org/events/${e.slug}`,
    "END:VEVENT","END:VCALENDAR"].join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));
  a.download = `${e.slug || e.id}.ics`;
  a.click();
  evToast("Файл календаря (.ics) скачан");
}

const DEFAULT_EVENTS = [
  {
    id: "ev-sportbiz-2027", slug: "xiv-forum-sport-i-biznes-2027", seriesId: "ser-sportbiz", editionLabel: "XIV выпуск · 2027",
    title: "XIV Форум «Спорт и Бизнес» — 2027",
    family: "business", typeCode: "forum_congress", recurrence: "ANNUAL",
    audienceMode: "B2B", forWhom: ["federation", "league", "club", "venue", "fitness", "media_org"],
    visitorRoles: ["Руководители и менеджмент", "Спонсоры и экспоненты"], ageRating: "16+",
    sportScope: "ALL", sports: [], workFormat: "Онлайн и на месте",
    datePrecision: "EXACT", dateFrom: "2027-06-24", dateTo: "2027-06-25", monthKey: "2027-06", dateLabel: "24–25 июня 2027 · 10:00 МСК",
    city: "Москва", address: "Многофункциональный комплекс «Арена Про», Конгресс-холл А", venueOrgId: 101,
    organizerType: "ORG", organizerOrgId: 103, coOrganizerOrgId: 101,
    cover: "proto/img/offer-forum.jpg", status: "APPROVED", featured: true,
    summary: "Главный ежегодный деловой форум спортивной индустрии: коммерциализация лиг и арен, спонсорские бюджеты 2027–2028, цифровизация билетных продаж и экспо-зона из 40 технологических стендов.",
    refundPolicy: "100% возврат за 10+ дней до старта, 50% за 5–9 дней, бесплатная замена делегата от компании в любой день.",
    rsoBenefitBadge: "Скидка −20% пользователям РСО",
    tiers: [
      { id: "t-sb-onl", name: "Онлайн-делегат + видеозаписи всех 4 залов", price: 4900, rsoPrice: 2900, quota: 500, sold: 312, desc: "Прямой эфир, чат нетворкинга и презентации спикеров" },
      { id: "t-sb-std", name: "Делегат Стандарт (2 дня + Экспо)", price: 24000, rsoPrice: 19200, quota: 450, sold: 386, desc: "Все залы форума, экспо-зона, обеды, кофе-брейки и приложение B2B-встреч" },
      { id: "t-sb-vip", name: "VIP + закрытый ужин руководителей клубов и федераций", price: 55000, rsoPrice: 46000, quota: 60, sold: 52, requiresApproval: true, desc: "Первые ряды пленарной сессии, VIP-лаунж спикеров, гала-ужин (премодерация организатора)" },
      { id: "t-sb-spk", name: "Аккредитация Спикер / СМИ (по промокоду)", price: 0, rsoPrice: 0, quota: 80, sold: 44, hiddenPromo: "SPEAKER2027", desc: "Бесплатный бейдж спикера или аккредитованной прессы" }
    ],
    promoCodes: [
      { code: "RSO2027", type: "PERCENT", value: 15, maxUses: 100, used: 27, note: "Дополнительная скидка 15% партнёрам экосистемы" },
      { code: "SPEAKER2027", type: "UNLOCK", value: 100, unlockTierId: "t-sb-spk", maxUses: 80, used: 44, note: "Открывает скрытый тариф Спикер / СМИ" }
    ],
    customFields: [
      { key: "goal", label: "Главная цель участия", type: "select", required: true, options: ["Поиск спонсоров и партнёров", "Закупка решений для объекта / клуба", "Выступление и PR", "Нетворкинг с федерациями и лигами"] },
      { key: "parking", label: "Нужен автомобильный пропуск на парковку «Арены Про»", type: "checkbox", required: false }
    ],
    packages: [
      { id: "pkg-sb-1", offerId: "o2", kind: "sponsor_inventory", title: "Генеральный партнёр сессии и брендинг главной сцены", price: 1800000, rsoPrice: 1550000, slots: "Остался 1 из 3 пакетов", deliverables: "Доклад в пленарной сессии, логотип на всех экранах, база лидов секции, 10 VIP-билетов" },
      { id: "pkg-sb-2", offerId: "o7", kind: "service_product", title: "Оборудованный экспо-стенд 12 м² в зоне SportTech", price: 240000, rsoPrice: 216000, slots: "Свободно 6 из 40 стендов", deliverables: "Застройка, LED-панель 55″, сканер бейджей посетителей, 4 билета экспонента" },
      { id: "pkg-sb-3", offerId: "o4", kind: "sponsor_inventory", title: "Партнёр закрытого делового завтрака директоров арен", price: 450000, rsoPrice: 400000, slots: "Эксклюзив (1 слот)", deliverables: "Модерация завтрака на 45 директоров спортобъектов, welcome-стойка и раздаточные материалы" }
    ],
    linkedRequests: [
      { reqId: "r1", title: "Застройка светодиодных экранов и синхронный перевод на 4 зала форума", budget: "до 1 400 000 ₽", deadline: "15.05.2027" }
    ],
    program: [
      { day: "День 1 · 24 июня", time: "10:00–11:30", track: "Главный зал", title: "Пленарная дискуссия: Экономика российского спорта 2027 — билеты, спонсоры, права", speakers: ["a_sokolov", "d_krylova"] },
      { day: "День 1 · 24 июня", time: "12:00–13:30", track: "Зал SportTech", title: "Цифровой контур арены: телеметрия, CRM болельщика и динамическое билетное ценообразование", speakers: ["i_petrov", "a_sokolov"] },
      { day: "День 2 · 25 июня", time: "11:00–12:30", track: "Зал B2B & HR", title: "Корпоративный спорт как инвестиция в удержание команд: кейсы спартакиад и клубов", speakers: ["m_ivanova", "d_orlov"] }
    ],
    attendeeHandles: ["a_sokolov", "d_krylova", "i_petrov", "m_ivanova", "d_orlov"],
    partnerOrgIds: [101, 102, 104],
    docs: [{ name: "Архитектура деловой программы и схема застройки Экспо 2027.pdf", size: "3.4 МБ" }, { name: "Медиакит спонсорских пакетов XIV Форума.pdf", size: "5.1 МБ" }]
  },
  {
    id: "ev-trail-run-2027", slug: "luzhniki-night-run-2027", seriesId: "ser-capitals-run", editionLabel: "Этап 2 · Сезон 2027",
    title: "Ночной полумарафон и корпоративная эстафета «Лужники Run 2027»",
    family: "sport", typeCode: "mass_race", recurrence: "SEASONAL",
    audienceMode: "B2B_B2C", forWhom: ["individuals", "club", "school_academy", "fitness"],
    visitorRoles: ["Спортсмены-любители", "Корпоративные команды", "Болельщики и семьи"], ageRating: "6+",
    sportScope: "SELECTED", sports: ["Лёгкая атлетика"], workFormat: "На месте",
    datePrecision: "EXACT", dateFrom: "2027-05-16", dateTo: "2027-05-16", monthKey: "2027-05", dateLabel: "16 мая 2027 · Старт 21:00 МСК",
    city: "Москва", address: "Лужнецкая набережная, Стартовый городок у Большой арены", venueOrgId: 101,
    organizerType: "ORG", organizerOrgId: 101,
    cover: "proto/img/cover-arena.jpg", status: "APPROVED", featured: true,
    summary: "Массовый ночной забег на 5 и 21.1 км с сертифицированным чиповым хронометражем, корпоративным кубком компаний и двухдневным беговым ЭКСПО.",
    refundPolicy: "Перерегистрация слота до 10 мая включительно; возврат 70% за 14+ дней.",
    rsoBenefitBadge: "Скидка на слоты и шатры РСО",
    tiers: [
      { id: "t-run-5k", name: "Личный слот 5 км (чип + медаль)", price: 2800, rsoPrice: 2400, quota: 2000, sold: 1640, desc: "Стартовый номер с чипом, камера хранения, медаль финишёра" },
      { id: "t-run-21k", name: "Личный слот 21.1 км (полумарафон + футболка)", price: 4200, rsoPrice: 3500, quota: 2500, sold: 2180, desc: "Фирменная футболка, питание на трассе, фото с дистанции" },
      { id: "t-run-corp", name: "Корпоративная эстафета (5 чел. + шатёр)", price: 65000, rsoPrice: 55000, quota: 45, sold: 34, desc: "Корпоративный зачёт, кубок и зона сбора команды (счёт юрлицу)" },
      { id: "t-run-pass", name: "Абонемент на 3 этапа серии «Кубок Столиц 2027»", price: 9900, rsoPrice: 8400, quota: 400, sold: 295, desc: "Казань + Москва + Санкт-Петербург, единая сборная медаль" }
    ],
    promoCodes: [{ code: "RUNCLUB10", type: "PERCENT", value: 10, maxUses: 300, used: 112, note: "Скидка 10% беговым клубам" }],
    customFields: [
      { key: "pace", label: "Целевой кластер / темп", type: "select", required: true, options: ["Кластер A (< 4:15/км)", "Кластер B (4:15–5:00/км)", "Кластер C (5:00–6:00/км)", "Кластер D (комфортный темп)"] },
      { key: "tshirt", label: "Размер футболки", type: "select", required: true, options: ["XS", "S", "M", "L", "XL", "XXL"] },
      { key: "med", label: "Подтверждаю наличие медсправки-допуска при получении номера", type: "checkbox", required: true }
    ],
    packages: [
      { id: "pkg-run-1", offerId: "o4", kind: "sponsor_inventory", title: "Брендинг стартовой арки и лент 4 500 медалей", price: 950000, rsoPrice: 850000, slots: "1 титульный слот", deliverables: "Логотип на арке, номерах, лентах медалей и в эфире" },
      { id: "pkg-run-2", offerId: "o2", kind: "sponsor_inventory", title: "Вложение (sampling) в 4 500 стартовых пакетов", price: 180000, rsoPrice: 150000, slots: "Свободно 3 слота", deliverables: "Вложение образца/купона на ЭКСПО + пуш участникам" },
      { id: "pkg-run-3", offerId: "o7", kind: "service_product", title: "Промо-шатёр 9 м² в стартовом городке", price: 75000, rsoPrice: 65000, slots: "Свободно 5 шатров", deliverables: "Шатёр 3×3 м, 3 кВт электричества на 2 дня" }
    ],
    linkedRequests: [{ reqId: "r2", title: "Поставка 4 800 литых медалей финишёра с гравировкой", budget: "960 000 ₽", deadline: "01.04.2027" }],
    program: [
      { day: "15 мая · ЭКСПО", time: "11:00–20:00", track: "Павильон ЭКСПО", title: "Выдача стартовых пакетов, проверка справок и лекторий тренеров", speakers: ["d_orlov", "m_ivanova"] },
      { day: "16 мая · Старт", time: "21:00–00:30", track: "Лужнецкая наб.", title: "Старт 5 км, полумарафона 21.1 км и корпоративной эстафеты", speakers: ["d_orlov"] }
    ],
    attendeeHandles: ["d_orlov", "m_ivanova", "a_sokolov"], partnerOrgIds: [101, 103],
    docs: [{ name: "Положение о соревновании и схема трассы Лужники Run 2027.pdf", size: "2.8 МБ" }]
  },
  {
    id: "ev-telemetry-workshop", slug: "praktikum-monetizaciya-areny-telemetriya", seriesId: null, editionLabel: "",
    title: "Практикум: Коммерциализация арены и спортивная телеметрия",
    family: "education", typeCode: "workshop_course", recurrence: "ONCE",
    audienceMode: "B2B", forWhom: ["venue", "club", "school_academy", "league"],
    visitorRoles: ["Руководители и менеджмент", "Профессионалы и тренеры"], ageRating: "16+",
    sportScope: "SELECTED", sports: ["Хоккей", "Футбол", "Баскетбол"], workFormat: "Онлайн и на месте",
    datePrecision: "EXACT", dateFrom: "2027-02-18", dateTo: "2027-02-18", monthKey: "2027-02", dateLabel: "18 февраля 2027 · 11:00–18:00 МСК",
    city: "Казань", address: "ИТ-парк им. Б. Рамеева, зал «СпортТех» + Онлайн", venueOrgId: 102,
    organizerType: "PERSON", organizerHandle: "a_sokolov", coOrganizerOrgId: 102,
    cover: "proto/img/offer-tech.jpg", status: "APPROVED", featured: false,
    summary: "Авторский интенсив Александра Соколова и инженеров «СпортТех Сенсор»: экономика загрузки спортобъекта и живой тест датчиков нагрузки для академий и клубов.",
    refundPolicy: "100% возврат за 3+ дня; видеозапись и шаблон финмодели остаются у участников.",
    rsoBenefitBadge: "Спеццена эксперта для РСО",
    tiers: [
      { id: "t-ws-onl", name: "Онлайн + шаблон финмодели арены", price: 3900, rsoPrice: 2900, quota: 150, sold: 94, desc: "Эфир, Q&A и таблицы расчёта" },
      { id: "t-ws-off", name: "Очный практикум в Казани", price: 14500, rsoPrice: 11500, quota: 35, sold: 29, desc: "Личный разбор P&L вашего объекта + демо датчиков" },
      { id: "t-ws-fed", name: "Квота для госспортшкол и федераций", price: 0, rsoPrice: 0, quota: 15, sold: 11, requiresApproval: true, desc: "По подтверждению статуса организации" }
    ],
    promoCodes: [{ code: "SOKOLOV20", type: "PERCENT", value: 20, maxUses: 30, used: 9, note: "Личный промокод автора" }],
    customFields: [{ key: "obj", label: "Ваш объект / клуб для разбора", type: "text", required: false }],
    packages: [
      { id: "pkg-ws-1", offerId: "o1", kind: "expert_offer", title: "Индивидуальный аудит коммерциализации спортобъекта", price: 180000, rsoPrice: 153000, slots: "2 слота на март", deliverables: "Выездной или онлайн-аудит загрузки, прайса и спонсорского инвентаря" },
      { id: "pkg-ws-2", offerId: "o8", kind: "service_product", title: "Пилот телеметрии «СпортТех Сенсор» на 30 дней", price: 95000, rsoPrice: 79000, slots: "5 комплектов", deliverables: "20 датчиков + облачная аналитика для тренерского штаба" }
    ],
    linkedRequests: [],
    program: [
      { day: "18 февраля", time: "11:00–14:00", track: "Блок 1 · Экономика", title: "Небилетная выручка арены: спонсорские пакеты и динамическая аренда", speakers: ["a_sokolov"] },
      { day: "18 февраля", time: "15:00–18:00", track: "Блок 2 · Телеметрия", title: "Практика на льду: как датчики нагрузки помогают удерживать игроков", speakers: ["i_petrov", "a_sokolov"] }
    ],
    attendeeHandles: ["a_sokolov", "i_petrov"], partnerOrgIds: [102, 101], docs: []
  },
  {
    id: "ev-ice-cup-2027", slug: "korporativnyy-kubok-industrii-2027", seriesId: "ser-industry-cup", editionLabel: "Сезон 2027",
    title: "Корпоративный хоккейный «Кубок Индустрии 2027»",
    family: "sport", typeCode: "corporate_games", recurrence: "ANNUAL",
    audienceMode: "B2B_B2C", forWhom: ["club", "league", "venue", "media_org"],
    visitorRoles: ["Корпоративные команды", "Болельщики и семьи", "Спонсоры и экспоненты"], ageRating: "0+",
    sportScope: "SELECTED", sports: ["Хоккей"], workFormat: "На месте",
    datePrecision: "EXACT", dateFrom: "2027-04-10", dateTo: "2027-04-11", monthKey: "2027-04", dateLabel: "10–11 апреля 2027 · 09:00 МСК",
    city: "Москва", address: "Ледовая арена «Арена Про», главная и тренировочная чаши", venueOrgId: 101,
    organizerType: "ORG", organizerOrgId: 101,
    cover: "proto/img/offer-venue.jpg", status: "APPROVED", featured: false,
    summary: "Ежегодный турнир среди команд спортивных организаций, брендов-партнёров и медиа: 24 команды, семейный фан-городок и закрытая бизнес-ложа.",
    refundPolicy: "100% возврат взноса до жеребьёвки (за 14 дней до старта).",
    rsoBenefitBadge: "VIP-ложа со скидкой для РСО",
    tiers: [
      { id: "t-ic-fan", name: "Билет болельщика на 2 дня + автограф-сессия", price: 0, rsoPrice: 0, quota: 1200, sold: 618, desc: "Вход на трибуны, детская зона и розыгрыш призов" },
      { id: "t-ic-team", name: "Заявка корпоративной команды (до 18 игроков)", price: 140000, rsoPrice: 120000, quota: 24, sold: 19, desc: "Минимум 4 матча, судейство, трансляция, фото/видео (счёт юрлицу)" },
      { id: "t-ic-box", name: "Семейная/деловая VIP-ложа на 8 гостей", price: 48000, rsoPrice: 39000, quota: 10, sold: 7, desc: "Кейтеринг и лучший обзор площадки" }
    ],
    promoCodes: [{ code: "HOCKEYRSO", type: "FIXED", value: 15000, maxUses: 10, used: 3, note: "Скидка 15 000 ₽ на командный взнос" }],
    customFields: [{ key: "div", label: "Дивизион команды", type: "select", required: false, options: ["Лидеры (Любитель)", "Дебютант (Старт)", "Зритель / VIP-ложа"] }],
    packages: [
      { id: "pkg-ic-1", offerId: "o4", kind: "sponsor_inventory", title: "Брендинг бортов главной ледовой арены и кубков", price: 650000, rsoPrice: 570000, slots: "2 пакета", deliverables: "Наклейки на борта 2 чаш, интеграция в 4К-трансляцию и награждение" }
    ],
    linkedRequests: [],
    program: [
      { day: "10 апреля", time: "09:00–20:00", track: "Групповой этап", title: "Открытие турнира и матчи группового раунда в 4 дивизионах", speakers: ["a_sokolov", "m_ivanova"] },
      { day: "11 апреля", time: "12:00–18:00", track: "Плей-офф", title: "Финалы, гала-матч руководителей лиг и церемония награждения", speakers: ["a_sokolov"] }
    ],
    attendeeHandles: ["a_sokolov", "m_ivanova"], partnerOrgIds: [101, 102, 104], docs: []
  },
  {
    id: "ev-sponsor-summit-tba", slug: "sponsorship-summit-autumn-2027", seriesId: null, editionLabel: "",
    title: "Саммит «Бренды и Спонсорство 2027» (дата уточняется)",
    family: "business", typeCode: "conference", recurrence: "ONCE",
    audienceMode: "B2B", forWhom: ["federation", "league", "club", "media_org"],
    visitorRoles: ["Руководители и менеджмент", "Спонсоры и экспоненты"], ageRating: "18+",
    sportScope: "ALL", sports: [], workFormat: "На месте",
    datePrecision: "MONTH_TBA", dateFrom: "2027-10-01", dateTo: "2027-10-01", monthKey: "2027-10", dateLabel: "Октябрь 2027 (точная дата уточняется)",
    city: "Санкт-Петербург", address: "Конгресс-центр (площадка согласовывается)", venueOrgId: null,
    organizerType: "ORG", organizerOrgId: 103,
    cover: "proto/img/offer-sponsor.jpg", status: "APPROVED", featured: false,
    summary: "Осенняя конференция для брендов, букмекеров, агентств и коммерческих директоров лиг. Открыт лист ожидания для участников и раннее бронирование спонсорских слотов.",
    refundPolicy: "До утверждения даты действует бесплатная предрегистрация без списания.",
    rsoBenefitBadge: "Ранний доступ к прайсу РСО",
    tiers: [
      { id: "t-ss-wait", name: "Предрегистрация (лист ожидания + Early Bird)", price: 0, rsoPrice: 0, quota: 400, sold: 147, desc: "Фиксирует скидку 25% после объявления точных дат и программы" }
    ],
    promoCodes: [], customFields: [{ key: "role", label: "Интересующий формат участия", type: "select", required: true, options: ["Делегат", "Спикер / кейс", "Спонсор / стенд"] }],
    packages: [
      { id: "pkg-ss-1", offerId: "o2", kind: "sponsor_inventory", title: "Раннее бронирование титульного партнёрства саммита", price: 1100000, rsoPrice: 950000, slots: "1 эксклюзивный слот", deliverables: "Фиксация цены 2026 года, участие в формировании повестки сессии" }
    ],
    linkedRequests: [], program: [], attendeeHandles: ["d_krylova"], partnerOrgIds: [103], docs: []
  },
  {
    id: "ev-mod-webinar", slug: "vebinar-grant-dlya-sportshkol-2027", seriesId: null, editionLabel: "",
    title: "Вебинар: Гранты и субсидии для спортшкол и федераций в 2027",
    family: "education", typeCode: "webinar_online", recurrence: "REGULAR",
    audienceMode: "B2B", forWhom: ["school_academy", "federation", "club"],
    visitorRoles: ["Руководители и менеджмент", "Профессионалы и тренеры"], ageRating: "16+",
    sportScope: "ALL", sports: [], workFormat: "Онлайн",
    datePrecision: "EXACT", dateFrom: "2027-03-11", dateTo: "2027-03-11", monthKey: "2027-03", dateLabel: "11 марта 2027 · 15:00 МСК",
    city: "Онлайн", address: "Трансляция в плеере РСО", venueOrgId: null,
    organizerType: "ORG", organizerOrgId: 102,
    cover: "proto/img/req-grant.jpg", status: "PENDING_REVIEW", featured: false,
    summary: "Ежемесячный разбор грантовых конкурсов, подготовки смет и отчётности для детских спортшкол и региональных федераций.",
    refundPolicy: "Бесплатная регистрация с напоминанием за 1 час до эфира.",
    rsoBenefitBadge: "",
    tiers: [{ id: "t-wb-free", name: "Бесплатный онлайн-доступ + чек-лист заявки", price: 0, rsoPrice: 0, quota: 300, sold: 0, desc: "Ссылка придёт на email и в Telegram РСО" }],
    promoCodes: [], customFields: [], packages: [], linkedRequests: [],
    program: [{ day: "11 марта", time: "15:00–16:30", track: "Эфир", title: "Критерии оценки грантовых заявок и частые ошибки смет", speakers: ["d_krylova"] }],
    attendeeHandles: [], partnerOrgIds: [102], docs: []
  },
  {
    id: "ev-summer-fest", slug: "letniy-sport-fest-kazan-2027", seriesId: null, editionLabel: "",
    title: "Городской фестиваль уличного спорта и падела «СпортЛето Казань»",
    family: "festival", typeCode: "sport_festival", recurrence: "ANNUAL",
    audienceMode: "B2C", forWhom: ["individuals", "club", "fitness"],
    visitorRoles: ["Болельщики и семьи", "Спортсмены-любители", "Спонсоры и экспоненты"], ageRating: "0+",
    sportScope: "SELECTED", sports: ["Падел", "Баскетбол"], workFormat: "На месте",
    datePrecision: "EXACT", dateFrom: "2027-07-17", dateTo: "2027-07-18", monthKey: "2027-07", dateLabel: "17–18 июля 2027 · 10:00–22:00 МСК",
    city: "Казань", address: "Экстрим-парк и набережная Казанки", venueOrgId: null,
    organizerType: "ORG", organizerOrgId: 104,
    cover: "proto/img/offer-franchise.jpg", status: "APPROVED", featured: false,
    summary: "Двухдневный открытый фестиваль с турнирами по паделу и баскетболу 3×3, зоной тест-драйва экипировки, лекторием и концертом.",
    refundPolicy: "Вход свободный по билету; турнирные слоты возвращаются за 5+ дней.",
    rsoBenefitBadge: "Скидка на бренд-зону партнёра",
    tiers: [
      { id: "t-sf-free", name: "Входной билет зрителя", price: 0, rsoPrice: 0, quota: 5000, sold: 1920, desc: "Доступ на все открытые площадки, фуд-корт и мастер-классы" },
      { id: "t-sf-3x3", name: "Турнирный слот команды (Баскетбол 3×3)", price: 6000, rsoPrice: 4800, quota: 64, sold: 41, desc: "Участие команды до 4 человек, форма и судейство" }
    ],
    promoCodes: [], customFields: [],
    packages: [{ id: "pkg-sf-1", offerId: "o7", kind: "service_product", title: "Бренд-зона активации 25 м² на главной аллее фестиваля", price: 320000, rsoPrice: 280000, slots: "Свободно 4 зоны", deliverables: "Проходимость 15 000+ гостей за выходные, электричество и анонсы" }],
    linkedRequests: [], program: [{ day: "17 июля", time: "12:00–20:00", track: "Корт А", title: "Квалификация падела и 3×3, открытые тренировки со звёздами", speakers: ["d_orlov"] }],
    attendeeHandles: ["d_orlov", "i_petrov"], partnerOrgIds: [104, 102], docs: []
  }
];

const DEFAULT_ORDERS = [
  {
    id: "ord-2027-101", ticketCode: "RSO-SB27-0412", eventId: "ev-sportbiz-2027", tierId: "t-sb-std",
    tierName: "Делегат Стандарт (2 дня + Экспо)", qty: 2, unitPrice: 19200, discountRub: 0, totalRub: 38400,
    payerType: "ORG_INVOICE", payerOrgId: 101, payerName: "ООО «Арена Про Менеджмент» (ИНН 7704123456)",
    attendeeName: "Александр Соколов", attendeeEmail: "a.sokolov@arenapro.ru", attendeePhone: "+7 999 123-45-67",
    status: "PAID", checkedInAt: "", answers: { goal: "Нетворкинг с федерациями и лигами" },
    publicNetworking: true, createdAt: "22.12.2026 14:15"
  },
  {
    id: "ord-2027-102", ticketCode: "RSO-RUN27-1890", eventId: "ev-trail-run-2027", tierId: "t-run-21k",
    tierName: "Личный слот 21.1 км (полумарафон + футболка)", qty: 1, unitPrice: 3500, discountRub: 0, totalRub: 3500,
    payerType: "PERSON", payerOrgId: null, payerName: "Александр Соколов",
    attendeeName: "Александр Соколов", attendeeEmail: "a.sokolov@arenapro.ru", attendeePhone: "+7 999 123-45-67",
    status: "PAID", checkedInAt: "", answers: { pace: "Кластер B (4:15–5:00/км)", tshirt: "L", med: true },
    publicNetworking: true, createdAt: "23.12.2026 09:40"
  },
  {
    id: "ord-2027-103", ticketCode: "RSO-SB27-0499", eventId: "ev-sportbiz-2027", tierId: "t-sb-vip",
    tierName: "VIP + закрытый ужин руководителей клубов и федераций", qty: 1, unitPrice: 46000, discountRub: 0, totalRub: 46000,
    payerType: "ORG_INVOICE", payerOrgId: 102, payerName: "ООО «СпортТех Сенсор» (ИНН 1655098765)",
    attendeeName: "Игорь Петров", attendeeEmail: "i.petrov@sporttech.ru", attendeePhone: "+7 917 555-22-11",
    status: "APPROVAL_WAIT", checkedInAt: "", answers: { goal: "Закупка решений для объекта / клуба" },
    publicNetworking: true, createdAt: "24.12.2026 16:08"
  },
  {
    id: "ord-2027-104", ticketCode: "RSO-SB27-0488", eventId: "ev-sportbiz-2027", tierId: "t-sb-std",
    tierName: "Делегат Стандарт (2 дня + Экспо)", qty: 1, unitPrice: 19200, discountRub: 0, totalRub: 19200,
    payerType: "PERSON", payerOrgId: null, payerName: "Дарья Крылова",
    attendeeName: "Дарья Крылова", attendeeEmail: "d.krylova@sportmedia.ru", attendeePhone: "+7 926 111-33-44",
    status: "PAID", checkedInAt: "24.06.2027 09:32", answers: { goal: "Поиск спонсоров и партнёров" },
    publicNetworking: true, createdAt: "24.12.2026 11:20"
  }
];

function evDefaultState() {
  return {
    role: "AUTH",       // GUEST | AUTH | OWNER
    shell: "platform",  // platform | lk
    events: JSON.parse(JSON.stringify(DEFAULT_EVENTS)),
    orders: JSON.parse(JSON.stringify(DEFAULT_ORDERS)),
    pkgInquiries: [],
    series: JSON.parse(JSON.stringify(EV_SERIES)),
    filters: { q: "", family: "ALL", type: "ALL", audience: "ALL", month: "ALL", format: "ALL", rec: "ALL", onlyPkg: false, onlyRso: false, forWhom: "ALL", sort: "date" },
    orgTab: "list",     // list | create | orders | checkin | finance
    orgEventId: "ev-sportbiz-2027",
    adminTab: "moderation", // moderation | series | types | finance
    auditLog: [
      { ts: "25.12.2026 18:10", actor: "Модератор РСО", action: "Получена заявка на публикацию: Вебинар «Гранты и субсидии 2027»" },
      { ts: "24.12.2026 16:08", actor: "СпортТех Сенсор", action: "Заявка на VIP-участие (премодерация) — XIV Форум «Спорт и Бизнес»" }
    ]
  };
}

let EV = (() => {
  try {
    const raw = localStorage.getItem(EV_STORE_KEY);
    if (raw) {
      const p = JSON.parse(raw);
      if (p && Array.isArray(p.events) && p.events.length) return Object.assign(evDefaultState(), p);
    }
  } catch (e) {}
  return evDefaultState();
})();

function evSave() { try { localStorage.setItem(EV_STORE_KEY, JSON.stringify(EV)); } catch (e) {} }
function evResetDemo() {
  try { localStorage.removeItem(EV_STORE_KEY); } catch (e) {}
  EV = evDefaultState();
  evToast("Демо-данные мероприятий сброшены");
  evRender();
}

const evById = id => EV.events.find(e => e.id === id || e.slug === id);
const evFam = code => EV_FAMILIES.find(f => f.code === code) || EV_FAMILIES[0];
const evType = code => EV_TYPES.find(t => t.code === code) || { code, name: code, family: "business" };
const evRec = code => EV_RECURRENCE.find(r => r.code === code) || EV_RECURRENCE[0];
const evOrganizerInfo = e => {
  if (e.organizerType === "PERSON") {
    const p = EV_PEOPLE[e.organizerHandle] || EV_PEOPLE.a_sokolov;
    return { kind: "PERSON", name: p.name, sub: "Частный организатор / эксперт", href: `proto/?v=rso57#/people/${p.handle}`, color: "#1d4ed8", avatar: p.avatar };
  }
  const o = EV_ORGS[e.organizerOrgId] || EV_ORGS[101];
  return { kind: "ORG", name: o.name, sub: o.orgType, href: `proto/?v=rso57#/companies/${o.id}`, color: o.color, inn: o.inn, fns: o.fns };
};
const evMinPrice = (e, useRso) => {
  const pub = (e.tiers || []).filter(t => !t.hiddenPromo);
  if (!pub.length) return 0;
  const general = pub.filter(t => !t.requiresApproval);
  const pool = general.length ? general : pub;
  return Math.min(...pool.map(t => (useRso && t.rsoPrice != null) ? t.rsoPrice : t.price));
};
const evTotalQuotaLeft = e => (e.tiers || []).filter(t => !t.hiddenPromo).reduce((s, t) => s + Math.max(0, t.quota - t.sold), 0);
const evForWhomName = code => {
  const item = evGetForWhomList().find(x => x.code === code);
  return item ? item.name : code;
};
const evOrderStatusMeta = st => ({
  PAID: { lbl: "Оплачен · Билет активен", cls: "b-ok" },
  RESERVED_INVOICE: { lbl: "Счёт выставлен (резерв 3 дня)", cls: "b-info" },
  APPROVAL_WAIT: { lbl: "На одобрении организатора", cls: "b-warn" },
  REFUNDED: { lbl: "Возврат оформлен", cls: "b-err" }
}[st] || { lbl: st, cls: "" });
