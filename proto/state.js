// Single shared state for LK <-> /people/:handle <-> Admin <-> Moderation Queue
const STORAGE_KEY = "rso_unified_proto_v9";

function defaultState() {
  return {
    pvRole: "OWNER",         // GUEST | AUTH | MEMBER | OWNER
    offerFilter: "ALL",      // ALL | expert_offer | sponsor_inventory | project_initiative
    lkOfferFilter: "ALL",    // ALL | APPROVED | PENDING_REVIEW | REJECTED | DRAFT
    adminUserTab: "profile", // profile | privacy | companies | offers | requests | security
    adminDirTab: "users",    // users | companies
    user: {
      id: 4082,
      firstName: "Алексей",
      lastName: "Соколов",
      handle: "a_sokolov",
      handleChangedAt: "15.12.2026",
      birthDate: "1987-04-19",
      occupation: "Директор по развитию спортивной арены · Эксперт по коммерциализации и спонсорству",
      about: "12 лет вывожу спортивные объекты, лиги и федерации на самоокупаемость: упаковка спонсорских пакетов, билетные программы, партнёрства с брендами и запуск крупных форумов.",
      country: "Россия",
      city: "Москва",
      region: "г. Москва",
      avatarData: "",
      niches: ["Спортивные объекты и арены", "Спортивный маркетинг и спонсорство"],
      specs: ["Спонсорство и партнёрства", "Коммерциализация объектов", "Развитие бизнеса (BD)"],
      sports: ["Все виды спорта", "Футбол", "Хоккей с шайбой", "Баскетбол"],
      loginEmail: "alexey@arena-demo.ru",
      emailVerified: true,
      regPhone: "+7 999 000-11-22",
      phoneFilled: true,
      contacts: {
        email: "alexey@arena-demo.ru",
        phone: "+7 999 000-11-22",
        telegram: "@a_sokolov",
        whatsapp: "+7 999 000-11-22",
        vk: "https://vk.com/asokolov",
        max: "",
        site: "https://sokolov-demo.ru"
      },
      visContacts: { email: "PUBLIC", phone: "NONE", telegram: "PUBLIC", whatsapp: "PUBLIC", vk: "PUBLIC", max: "NONE", site: "PUBLIC" },
      privacy: { messages: "AUTH", invites: "AUTH", reviews: "AUTH" },
      channels: { telegramBot: true, tgNotify: true, maxSoon: true, emailDigest: true },
      inCatalog: true,
      openToOffers: true,
      isMember: true,
      isTest: false,
      blocked: false,
      source: "Регистрация по приглашению · Форум РСО 2026",
      joinedAt: "12.03.2026",
      lastLogin: "24.12.2026, 13:18",
      tags: ["VIP", "Спикер", "Эксперт / ментор"],
      teamNotes: "Подтвердил опыт на Арена Про. Кандидат в спикеры осенней сессии РСО.",
      activityCounts: { reviewsWritten: 2, auctionBids: 1, talentLegacy: "Перенесено в Offer" },
      companies: [
        { id: 101, name: "Арена Про", orgType: "Спортивный объект", role: "Директор по развитию", city: "Москва", status: "APPROVED" },
        { id: 102, name: "СпортТех Сенсор", orgType: "IT / SportTech", role: "Советник", city: "Санкт-Петербург", status: "APPROVED" }
      ],
      reviews: [
        { author: "Дарья Крылова", org: "Лига Регион", date: "14.11.2026", score: 5, text: "Помог пересобрать спонсорские пакеты за 3 недели — закрыли два новых контракта." },
        { author: "Игорь Петров", org: "Федерация Юг", date: "02.10.2026", score: 5, text: "Чёткий аудит арены без воды: понятная экономика билетной воронки и загрузка слотов." }
      ],
      offers: [
        {
          id: "o1", ownerType: "USER", ownerOrgId: null, ownerOrgName: "", kind: "expert_offer", format: "Консалтинг / аудит",
          title: "Аудит коммерциализации спортивного объекта или лиги",
          desc: "Комплексный разбор билетной воронки, спонсорских пакетов, загрузки площадок и план роста выручки на 12 месяцев. Включает интервью с командой, аудит прайсов, матрицу партнёрских активаций и защиту стратегии перед руководством.",
          price: "от 150 000 ₽", workFormat: "Онлайн и офлайн", geo: "РФ и СНГ", deadline: "2027-06-30", mode: "Онлайн и офлайн · РФ и СНГ",
          kpiText: "+28% выручка",
          kpis: [["12 лет", "опыт на аренах"], ["+28%", "ср. рост выручки"], ["14 дней", "срок аудита"]],
          segments: ["Управление и эксплуатация объектов", "Консалтинг и аудит"],
          specs: ["Спонсорство и фандрайзинг", "Консалтинг и стратегия"],
          audience: ["Клубы и лиги", "Объекты и фитнес"], restrictions: ["Без ограничений"],
          media: { photo: "", videoUrl: "https://rutube.ru/video/demo-audit", docName: "Кейс_коммерциализация_арен.pdf", docSize: "2.4 МБ" },
          status: "APPROVED", createdAt: "10.12.2026", rejectReason: "", deletedAt: ""
        },
        {
          id: "o2", ownerType: "USER", ownerOrgId: null, ownerOrgName: "", kind: "sponsor_inventory", format: "Интеграция на мероприятии",
          title: "Партнёрские слоты на форумах «СпортБизнес 2027»",
          desc: "Брендирование деловой зоны, доступ к ЛПР клубов и арен, нативные кейсы со сцены и упоминания в Telegram-каналах организаторов. Доступны пакеты «Официальный партнёр» и «Партнёр сессии».",
          price: "от 250 000 ₽", workFormat: "Офлайн", geo: "Москва", deadline: "2027-03-15", mode: "Офлайн · Москва",
          kpiText: "1 200+ B2B · 45 тыс. TG",
          kpis: [["1 200+", "участников B2B"], ["45 000", "охват Telegram"], ["4", "города серии"]],
          segments: ["Маркетинг, реклама и спонсорство", "Мероприятия и соревнования"],
          specs: ["Организация мероприятий (Event)"],
          audience: ["Бизнес / бренды / спонсоры"], restrictions: ["Алкоголь", "Табак / вейпы"],
          media: { photo: "", videoUrl: "", docName: "Медиакит_СпортБизнес_2027.pdf", docSize: "4.1 МБ" },
          status: "APPROVED", createdAt: "12.12.2026", rejectReason: "", deletedAt: ""
        },
        {
          id: "o3", ownerType: "USER", ownerOrgId: null, ownerOrgName: "", kind: "project_initiative", format: "КСО / спонсорство",
          title: "Школьная программа «Открытый лёд» — поиск партнёров",
          desc: "Инициатива для 6 региональных спортшкол: ищем бренды и фонды на форму и мастер-классы с тренерами.",
          price: "по договорённости / бартер", workFormat: "Офлайн", geo: "Вся Россия", deadline: "2027-05-01", mode: "Офлайн · Вся Россия",
          kpiText: "320 детей",
          kpis: [["320", "детей"], ["6", "регионов"]],
          segments: ["Образование и обучение"], specs: ["Спонсорство и фандрайзинг"],
          audience: ["Детско-юношеский спорт и школы", "Бизнес / бренды / спонсоры"], restrictions: ["Без ограничений"],
          media: { photo: "", videoUrl: "https://vkvideo.ru/video-demo-ice", docName: "", docSize: "" },
          status: "PENDING_REVIEW", createdAt: "23.12.2026", rejectReason: "", deletedAt: ""
        },
        {
          id: "o4", ownerType: "ORG", ownerOrgId: 101, ownerOrgName: "Арена Про", kind: "sponsor_inventory", format: "LED / баннеры / поверхности",
          title: "Годовой спонсорский пакет ледовой арены «Арена Про»",
          desc: "Размещение бренда на бортах, LED-кубе, билетной системе, в ТВ-трансляциях и совместных B2C-активациях на 48 матчах сезона. Индивидуальная отчётность по охватам после каждого игрового месяца.",
          price: "от 1 200 000 ₽", workFormat: "Офлайн", geo: "Москва", deadline: "2027-09-01", mode: "Офлайн · Москва",
          kpiText: "180 тыс. зрителей",
          kpis: [["180 тыс.", "зрителей/сезон"], ["48", "матчей"], ["12 мес.", "контракт"]],
          segments: ["Управление и эксплуатация объектов", "Маркетинг, реклама и спонсорство"],
          specs: ["Развитие бизнеса и партнёрств"],
          audience: ["Бизнес / бренды / спонсоры"], restrictions: ["Табак / вейпы"],
          media: { photo: "", videoUrl: "https://rutube.ru/video/demo-arena", docName: "Пакет_АренаПро_2027.pptx", docSize: "8.7 МБ" },
          status: "APPROVED", createdAt: "14.12.2026", rejectReason: "", deletedAt: ""
        },
        {
          id: "o7", ownerType: "ORG", ownerOrgId: 101, ownerOrgName: "Арена Про", kind: "service_product", format: "Аренда (площадка / техника)",
          title: "Аренда конференц-зала и ледовой чаши под форум или турнир",
          desc: "Трансформация основной площадки до 7 500 мест, 4 конференц-зала, кейтеринг, охрана, медиацентр и парковка на 600 машин.",
          price: "от 450 000 ₽", workFormat: "Офлайн", geo: "Москва", deadline: "2027-12-31", mode: "Офлайн · Москва",
          kpiText: "до 7 500 мест",
          kpis: [["7 500", "вместимость"], ["600", "паркомест"], ["4 зала", "конференц"]],
          segments: ["Управление и эксплуатация объектов", "Мероприятия и соревнования"],
          specs: ["Организация мероприятий (Event)"],
          audience: ["Федерации и ассоциации", "Клубы и лиги", "Бизнес / бренды / спонсоры"], restrictions: ["Без ограничений"],
          media: { photo: "", videoUrl: "https://vkvideo.ru/video-arena-hall", docName: "Планировки_АренаПро.pdf", docSize: "5.3 МБ" },
          status: "APPROVED", createdAt: "19.12.2026", rejectReason: "", deletedAt: ""
        },
        {
          id: "o8", ownerType: "ORG", ownerOrgId: 102, ownerOrgName: "СпортТех Сенсор", kind: "service_product", format: "ПО / SaaS",
          title: "Платформа телеметрии и контроля нагрузки для клубов",
          desc: "Внедрение носимых датчиков, контроль интенсивности тренировок, предупреждение травм и аналитические отчёты для тренерского штаба.",
          price: "от 90 000 ₽/мес", workFormat: "Онлайн и офлайн", geo: "РФ и СНГ", deadline: "2027-12-31", mode: "Онлайн и офлайн · РФ и СНГ",
          kpiText: "Запуск 14 дней",
          kpis: [["14 дней", "внедрение"], ["-22%", "травматизм"], ["4", "академии"]],
          segments: ["Спортивные технологии и IT"],
          specs: ["IT, разработка и продукт", "Спортивная аналитика"],
          audience: ["Клубы и лиги", "Федерации и ассоциации", "Детско-юношеский спорт и школы"], restrictions: ["Без ограничений"],
          media: { photo: "", videoUrl: "https://rutube.ru/video/demo-saas", docName: "Техспецификация_SaaS.pdf", docSize: "1.9 МБ" },
          status: "APPROVED", createdAt: "20.12.2026", rejectReason: "", deletedAt: ""
        },
        {
          id: "o9", ownerType: "ORG", ownerOrgId: 102, ownerOrgName: "СпортТех Сенсор", kind: "franchise", format: "Региональная / моно-точка",
          title: "Партнёрское представительство SportTech в регионе",
          desc: "Эксклюзивные условия на поставку и сопровождение систем телеметрии для спортшкол и клубов вашего региона.",
          price: "от 800 000 ₽", workFormat: "Онлайн и офлайн", geo: "Вся Россия", deadline: "2027-10-01", mode: "Онлайн и офлайн · Вся Россия",
          kpiText: "Окупаемость 9 мес.",
          kpis: [["9 мес.", "окупаемость"], ["15%", "маржа сервиса"]],
          segments: ["Спортивные технологии и IT", "Инвестиции и ГЧП"],
          specs: ["Развитие бизнеса и партнёрств"],
          audience: ["Бизнес / бренды / спонсоры"], restrictions: ["Без ограничений"],
          media: { photo: "", videoUrl: "", docName: "Финмодель_партнёр.pdf", docSize: "3.1 МБ" },
          status: "APPROVED", createdAt: "21.12.2026", rejectReason: "", deletedAt: ""
        },
        {
          id: "o6", ownerType: "USER", ownerOrgId: null, ownerOrgName: "", kind: "expert_offer", format: "Мастер-класс / тренинг",
          title: "Закрытый воркшоп по продажам абонементов (архивный)",
          desc: "Старая программа прошлого сезона — пользователь сам удалил предложение.",
          price: "от 60 000 ₽", workFormat: "Онлайн", geo: "Вся Россия", deadline: "2026-12-01", mode: "Онлайн",
          kpiText: "", kpis: [], segments: ["Образование и обучение"], specs: ["Продажи и работа с клиентами"],
          audience: ["Объекты и фитнес"], restrictions: ["Без ограничений"],
          status: "DELETED", createdAt: "01.11.2026", rejectReason: "", deletedAt: "18.12.2026"
        }
      ],
      requests: [
        { id: "r1", ownerType: "ORG", ownerOrgId: 101, ownerOrgName: "Арена Про", reqType: "procurement_rfq", title: "Подрядчик на модернизацию LED-бортов (240 пог. м)", desc: "Демонтаж старых модулей, поставка и пусконаладка влагозащищённых LED-экранов под хоккейный сезон 2027/28.", budget: "до 6 500 000 ₽", deadline: "2027-01-20", workFormat: "Офлайн", geo: "Москва", mode: "Офлайн · Москва", respondentType: "Только представитель компании", responsesCnt: 4, segments: ["Управление и эксплуатация объектов"], specs: ["Закупки и тендеры"], audience: ["Объекты и фитнес"], media: { files: [{ name: "ТЗ_LED_борта_АренаПро.pdf", size: "3.2 МБ" }], photos: [] }, status: "APPROVED", createdAt: "21.12.2026", rejectReason: "", deletedAt: "" },
        { id: "r2", ownerType: "USER", ownerOrgId: null, ownerOrgName: "", reqType: "job_vacancy", title: "Ищу PR-директора / спикера по спонсорству на проект", desc: "Нужен специалист с кейсами в спортивном спонсорстве на запуск серии региональных форумов в 2027 году.", budget: "по договорённости", deadline: "2027-01-15", workFormat: "Онлайн и офлайн", geo: "Москва", mode: "Онлайн и офлайн · Москва", respondentType: "Любой пользователь", responsesCnt: 0, segments: ["Маркетинг, реклама и спонсорство"], specs: ["PR и работа со СМИ"], audience: ["Бизнес / бренды / спонсоры"], media: { files: [], photos: [] }, status: "PENDING_REVIEW", createdAt: "23.12.2026", rejectReason: "", deletedAt: "" },
        { id: "r3", ownerType: "ORG", ownerOrgId: 102, ownerOrgName: "СпортТех Сенсор", reqType: "sponsorship_brief", title: "Ищем пилотные клубы для совместного спецпроекта с брендами", desc: "Открыты к коллаборациям с 3–5 профессиональными клубами и академиями для кейсов телеметрии.", budget: "софинансирование до 500 000 ₽", deadline: "2027-02-01", workFormat: "Онлайн и офлайн", geo: "РФ и СНГ", mode: "Онлайн и офлайн · РФ и СНГ", respondentType: "Только представитель компании", responsesCnt: 2, segments: ["Спортивные технологии и IT"], specs: ["Спортивная аналитика"], audience: ["Клубы и лиги"], media: { files: [{ name: "Бриф_пилот_СпортТех.pdf", size: "1.4 МБ" }], photos: [] }, status: "APPROVED", createdAt: "22.12.2026", rejectReason: "", deletedAt: "" },
        { id: "r4", ownerType: "USER", ownerOrgId: null, ownerOrgName: "", reqType: "grant_call", title: "Волонтёрский корпус на зимний кубок (закрыт)", desc: "Набор успешно завершён, выбраны 40 координаторов.", budget: "бартер", deadline: "2026-11-01", workFormat: "Офлайн", geo: "Москва", mode: "Офлайн · Москва", respondentType: "Любой пользователь", responsesCnt: 11, segments: ["Мероприятия и соревнования"], specs: ["Организация мероприятий (Event)"], audience: ["Частные лица / болельщики (B2C)"], media: { files: [], photos: [] }, status: "COMPLETED", createdAt: "10.10.2026", rejectReason: "", deletedAt: "" }
      ],
      audit: [
        { ts: "24.12.2026 13:18", actor: "Алексей Соколов", action: "LOGIN", detail: "Вход через email + 2FA-код" },
        { ts: "23.12.2026 18:04", actor: "Алексей Соколов", action: "OFFER_SUBMIT", detail: "Отправлено на модерацию: «Открытый лёд»" },
        { ts: "15.12.2026 11:22", actor: "Алексей Соколов", action: "HANDLE_CHANGE", detail: "alexey → a_sokolov (кулдаун 3 дня)" }
      ]
    },
    demoOtherUsers: [
      { id: 4083, name: "Дарья Крылова", handle: "d_krylova", city: "Санкт-Петербург", role: "Участник", offers: 2, member: true },
      { id: 4084, name: "Игорь Петров", handle: "i_petrov", city: "Казань", role: "Участник", offers: 1, member: false },
      { id: 4085, name: "Мария Иванова", handle: "m_ivanova", city: "Сочи", role: "Участник", offers: 0, member: false }
    ],
    demoModQueueOrgs: [
      { id: "co1", type: "Компания", name: "ООО «АренаСвет»", detail: "Запрос на публикацию в каталоге", status: "PENDING_REVIEW", ts: "24.12.2026" }
    ]
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {}
  return defaultState();
}

let S = loadState();
function saveState() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(S)); } catch (e) {}
  updateHeaderBadges();
}
function resetDemo() {
  if (!confirm("Сбросить все изменения демо к исходному состоянию?")) return;
  localStorage.removeItem(STORAGE_KEY);
  S = defaultState();
  render();
  toast("Демо сброшено");
}
function nowStamp() {
  const d = new Date();
  const p = n => String(n).padStart(2, "0");
  return `${p(d.getDate())}.${p(d.getMonth()+1)}.${d.getFullYear()} ${p(d.getHours())}:${p(d.getMinutes())}`;
}
function logAudit(action, detail, actor = "Админ / прототип") {
  S.user.audit.unshift({ ts: nowStamp(), actor, action, detail });
  saveState();
}
