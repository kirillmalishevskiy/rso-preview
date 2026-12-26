// Unified RSO v10 client store (LK <-> People <-> Companies <-> Offers <-> Requests <-> Responses <-> Inquiries <-> Admin)
// NOTE: Demo persistence uses localStorage; production must enforce auth, RBAC, transactions, files and audit server-side.
const STORAGE_KEY = "rso_unified_proto_d04_v11";
const LEGACY_KEYS = ["rso_unified_proto_v10", "rso_unified_proto_v9"];
const SCHEMA_VERSION = 11;

function defaultCompanies() {
  return [
    {
      id: 101, slug: "arena-pro", name: "Арена Про", legalName: "ООО «Арена Про»", venueTypeCodes:["ice"], venueTypes:["Ледовая арена"], form: "LEGAL",
      orgTypeCode: "venue", orgType: "Оператор спортивного объекта", inn: "7701234567", kpp: "770101001", ogrn: "1187746001234",
      okved: "93.11", okvedName: "Деятельность спортивных объектов",
      foundedYear: "2018", regDate: "2018-04-12", headcount: 112, ageCode: "mature", age: "5 лет и более", sizeCode: "s3", size: "51–200",
      country: "Россия", city: "Москва", region: "г. Москва", geoScope: "Москва и ЦФО",
      fnsChecked: true, fnsCheckedAt: "20.12.2026", rsoMember: true, modStatus: "APPROVED", suspended: false, deleted: false,
      activeDealsCount: 1, hasDisputes: false,
      shortSummary: "Многофункциональная ледовая арена для матчей, форумов и коммерческих активаций брендов",
      coverImg: "img/cover-arena.jpg",
      audience: ["Спортивный клуб или команда", "Лига или организатор соревнований", "Орган власти"],
      desc: "Управляем ледовой ареной вместимостью 7 500 зрителей: принимаем матчи профессиональных и любительских лиг, отраслевые форумы, концерты и деловые мероприятия. Помогаем брендам запускать спонсорские интеграции под ключ с подтверждённой отчётностью.",
      categoryCodes: ["venues", "marketing"], niches: ["Аренда спортивных площадок и залов", "Реклама и продвижение"],
      directionCodes: ["professional", "mass"],
      sportScope: "ALL", sportCodes: [], sports: ["Все виды спорта"],
      leadsEmail: "leads@arena-pro.demo", pubEmail: "info@arena-pro.demo", site: "https://arena-pro.demo",
      phones: [{ label: "Приёмная", val: "+7 495 111-22-33" }, { label: "Спонсорство", val: "+7 495 111-22-44" }],
      addresses: [{ label: "Главная арена", val: "Москва, ул. Спортивная, д. 1" }, { label: "Офис продаж", val: "Москва, Пресненская наб., д. 8" }],
      legalAddr: "123022, г. Москва, ул. Спортивная, д. 1", signer: "Соколов Алексей", signerRole: "Директор по развитию",
      bank: "ПАО Демо-Банк", bankInn: "7707000000", bankAddr: "Москва, ул. Вавилова, д. 19", bik: "044525225", rs: "40702810900000012345", ks: "30101810400000000225",
      socials: [
        { platform: "Telegram", label: "Telegram", url: "https://t.me/arenapro_demo" },
        { platform: "ВКонтакте", label: "ВКонтакте", url: "https://vk.com/arenapro_demo" },
        { platform: "VK Видео", label: "VK Видео", url: "https://vkvideo.ru/@arenapro_demo" },
        { platform: "Rutube", label: "Rutube", url: "https://rutube.ru/channel/arenapro_demo" }
      ],
      gallery: [
        { title: "Ледовая чаша и трибуны", img: "img/cover-arena.jpg", palette: "linear-gradient(135deg,#0d2158,#2b59c3)" },
        { title: "VIP-ложа и медиазона", img: "img/offer-sponsor.jpg", palette: "linear-gradient(135deg,#1e3a8a,#4f46e5)" },
        { title: "Конференц-зал форума", img: "img/offer-venue.jpg", palette: "linear-gradient(135deg,#065f46,#10b981)" }
      ],
      presentations: [
        { name: "Презентация_АренаПро_2027.pdf", size: "4.2 МБ", kind: "Презентация", verified: true, access: "PUBLIC" },
        { name: "Медиакит_борта_LED.pptx", size: "8.7 МБ", kind: "Медиакит", verified: true, access: "PUBLIC" }
      ],
      videos: [
        { title: "Обзор ледовой арены и VIP-лож", url: "https://rutube.ru/video/demo-company" },
        { title: "Кейс трансформации под форум", url: "https://vkvideo.ru/video-demo" }
      ],
      cases: [
        { id: "c101-1", title: "Годовое спонсорское партнёрство с банком", client: "ПАО «СпортБанк»", year: "2026", desc: "Полный пакет на бортах, LED-кубе и в билетной системе на 48 матчах сезона.", result: "+34% к спонсорской выручке" },
        { id: "c101-2", title: "Зимний бизнес-форум на ледовой площадке", client: "Лига Регион", year: "2026", desc: "Трансформация арены в деловую площадку на 1 200 участников за 18 часов.", result: "1 200+ гостей · 96% NPS" }
      ],
      events: [
        { id: "ev1", eventType: "Деловой форум", day: "18", mon: "мар", year: "2027", date: "18.03.2027", title: "Отраслевой форум «СпортБизнес 2027»", city: "Москва", role: "Площадка и партнёр", desc: "Ключевая деловая конференция по коммерциализации спортивных объектов и спонсорским активациям.", url: "https://rusport.org/events/sportbusiness-2027" },
        { id: "ev2", eventType: "Корпоративный турнир", day: "05", mon: "апр", year: "2027", date: "05.04.2027", title: "Финал корпоративного кубка по хоккею", city: "Москва", role: "Организатор", desc: "Итоговый турнир среди 16 корпоративных команд со зрительской программой и трансляцией.", url: "https://rusport.org/events/corp-cup-2027" }
      ],
      news: [
        { id: "nw1", date: "15.12.2026", img: "img/req-led.jpg", title: "Обновили медиацентр и систему билетной аналитики", text: "Открыли 2 новые переговорные зоны для спонсоров и внедрили сквозной отчёт по охватам после каждого матча." },
        { id: "nw2", date: "28.11.2026", img: "img/offer-forum.jpg", title: "Открыто бронирование слотов на деловой сезон 2027", text: "Доступны даты на март–ноябрь 2027 года для форумов, корпоративных турниров и презентаций брендов." }
      ],
      reviews: [
        { id: "rv-c1", author: "Мария Иванова", org: "Агентство Старт", date: "09.12.2026", score: 5, text: "Чёткая работа техслужбы: площадку перестроили за ночь, все договорённости по LED-роликам соблюдены." },
        { id: "rv-c2", author: "Игорь Петров", org: "Федерация Юг", date: "21.10.2026", score: 5, text: "Удобная логистика для команд и журналистов, прозрачная смета без скрытых доплат." }
      ],
      team: [
        { userId: 4082, name: "Алексей Соколов", handle: "a_sokolov", jobTitle: "Директор по развитию", role: "OWNER", showPublicly: true, isPrimary: true, active: true },
        { userId: 4083, name: "Дарья Крылова", handle: "d_krylova", jobTitle: "Руководитель спонсорства", role: "ADMIN", showPublicly: true, isPrimary: false, active: true }
      ]
    },
    {
      id: 102, slug: "sporttech-sensor", name: "СпортТех Сенсор", legalName: "ООО «СпортТех Сенсор»", form: "LEGAL",
      orgTypeCode: "agency", orgType: "Компания, оказывающая услуги", inn: "7804567890", kpp: "780401001", ogrn: "1217800099123",
      okved: "62.01", okvedName: "Разработка компьютерного программного обеспечения",
      foundedYear: "2021", regDate: "2021-12-24", headcount: 28, ageCode: "mature", age: "5 лет и более", sizeCode: "s2", size: "11–50",
      country: "Россия", city: "Санкт-Петербург", region: "г. Санкт-Петербург", geoScope: "Россия и СНГ",
      fnsChecked: true, fnsCheckedAt: "18.12.2026", rsoMember: false, modStatus: "APPROVED", suspended: false, deleted: false,
      activeDealsCount: 0, hasDisputes: false,
      shortSummary: "Телеметрия, трекинг нагрузки и аналитика травматизма для клубов и академий",
      coverImg: "img/cover-sporttech.jpg",
      audience: ["Спортивный клуб или команда", "Спортивная школа или секция", "Спортивная федерация"],
      desc: "Разрабатываем носимые датчики и облачную платформу для тренерских штабов: контроль интенсивности, восстановление игроков и единый кабинет команды с интеграцией в CRM и видеоанализ.",
      categoryCodes: ["tech"], niches: ["Программы и цифровые платформы"],
      directionCodes: ["professional", "youth"],
      sportScope: "SELECTED", sportCodes: ["football", "icehockey", "basketball"], sports: ["Футбол", "Хоккей с шайбой", "Баскетбол"],
      leadsEmail: "sales@sporttech.demo", pubEmail: "hello@sporttech.demo", site: "https://sporttech.demo",
      phones: [{ label: "Отдел продаж", val: "+7 812 333-44-55" }],
      addresses: [{ label: "Офис разработки", val: "Санкт-Петербург, Лиговский пр., д. 50" }],
      legalAddr: "191040, г. Санкт-Петербург, Лиговский пр., д. 50", signer: "Петров Игорь", signerRole: "Генеральный директор",
      bank: "АО ТехБанк", bankInn: "7800000000", bankAddr: "Санкт-Петербург, Невский пр., д. 1", bik: "044030111", rs: "40702810800000054321", ks: "30101810500000000111",
      socials: [
        { platform: "Telegram", label: "Telegram", url: "https://t.me/sporttech_sensor" },
        { platform: "Rutube", label: "Rutube", url: "https://rutube.ru/channel/sporttech" }
      ],
      gallery: [
        { title: "Дашборд телеметрии нагрузки", img: "img/offer-tech.jpg", palette: "linear-gradient(135deg,#0d2158,#2b59c3)" },
        { title: "Полевые тесты в академиях", img: "img/cover-sporttech.jpg", palette: "linear-gradient(135deg,#0f172a,#0284c7)" },
        { title: "Пилот с юношескими клубами", img: "img/req-brief.jpg", palette: "linear-gradient(135deg,#065f46,#10b981)" }
      ],
      presentations: [{ name: "Техспецификация_SaaS.pdf", size: "1.9 МБ", kind: "Документация", verified: true, access: "PUBLIC" }],
      videos: [{ title: "Демо платформы за 3 минуты", url: "https://rutube.ru/video/demo-saas" }],
      cases: [
        { id: "c102-1", title: "Внедрение в 4 хоккейных академиях", client: "Академия Северо-Запад", year: "2026", desc: "Подключили 140 спортсменов и тренеров к дашборду нагрузки.", result: "−22% мышечных травм за сезон" }
      ],
      events: [
        { id: "ev3", eventType: "Демо-день / конференция", day: "24", mon: "мая", year: "2027", date: "24.05.2027", title: "Демо-день спортивных технологий", city: "Санкт-Петербург", role: "Организатор", desc: "Презентация новых датчиков и разбор кейсов с тренерами клубов.", url: "https://rusport.org/events/sporttech-demo" }
      ],
      news: [
        { id: "nw3", date: "02.12.2026", img: "img/offer-tech.jpg", title: "Запустили модуль прогнозирования усталости для вратарей", text: "Новый алгоритм снижает риск перегрузки в плотном игровом календаре." },
        { id: "nw4", date: "14.11.2026", img: "img/offer-franchise.jpg", title: "Открыли региональную партнёрскую программу в 12 городах", text: "Клубы и академии теперь могут подключать телеметрию через локальных сертифицированных представителей." }
      ],
      reviews: [
        { id: "rv-c102-1", author: "Алексей Соколов", org: "Арена Про", date: "12.12.2026", score: 5, text: "Быстрое внедрение за 2 недели: тренеры сразу получили понятные отчёты по нагрузке игроков." }
      ],
      team: [
        { userId: 4084, name: "Игорь Петров", handle: "i_petrov", jobTitle: "Генеральный директор", role: "OWNER", showPublicly: true, isPrimary: true, active: true },
        { userId: 4082, name: "Алексей Соколов", handle: "a_sokolov", jobTitle: "Советник по развитию", role: "MANAGER", showPublicly: true, isPrimary: false, active: true }
      ]
    },
    {
      id: 103, slug: "sportmedia-plus", name: "СпортМедиа Плюс", legalName: "ООО «СпортМедиа Плюс»", form: "LEGAL",
      orgTypeCode: "agency", orgType: "Компания, оказывающая услуги", inn: "7709876543", kpp: "770901001", ogrn: "1197746005555",
      okved: "73.11", okvedName: "Деятельность рекламных агентств",
      foundedYear: "2019", regDate: "2019-03-10", headcount: 34, ageCode: "mature", age: "5 лет и более", sizeCode: "s2", size: "11–50",
      country: "Россия", city: "Москва", region: "г. Москва", geoScope: "Вся Россия",
      fnsChecked: true, fnsCheckedAt: "15.12.2026", rsoMember: true, modStatus: "APPROVED", suspended: false, deleted: false,
      activeDealsCount: 0, hasDisputes: false,
      shortSummary: "Спонсорские активации, брендинг арен и медиаподдержка спортивных лиг",
      coverImg: "img/cover-person.jpg",
      audience: ["Спортивный клуб или команда", "Компания, оказывающая услуги", "Спортивная федерация"],
      desc: "Разрабатываем и реализуем спонсорские интеграции для банков, букмекеров и FMCG-брендов в профессиональном и массовом спорте.",
      categoryCodes: ["marketing", "events"], niches: ["Реклама и продвижение", "Организация и оснащение мероприятий"],
      directionCodes: ["professional", "mass"],
      sportScope: "SELECTED", sportCodes: ["football", "icehockey", "basketball"], sports: ["Футбол", "Хоккей с шайбой", "Баскетбол"],
      leadsEmail: "newbiz@sportmedia.demo", pubEmail: "hello@sportmedia.demo", site: "https://sportmedia.demo",
      phones: [{ label: "Офис", val: "+7 495 222-33-44" }],
      addresses: [{ label: "Офис", val: "Москва, ул. Тверская, д. 12" }],
      legalAddr: "125009, г. Москва, ул. Тверская, д. 12", signer: "Крылова Дарья", signerRole: "Управляющий партнёр",
      socials: [{ platform: "Telegram", label: "Telegram", url: "https://t.me/sportmedia_demo" }],
      gallery: [
        { title: "Дашборд телеметрии нагрузки", img: "img/offer-tech.jpg", palette: "linear-gradient(135deg,#0d2158,#2b59c3)" },
        { title: "Полевые тесты в академиях", img: "img/cover-sporttech.jpg", palette: "linear-gradient(135deg,#0f172a,#0284c7)" },
        { title: "Пилот с юношескими клубами", img: "img/req-brief.jpg", palette: "linear-gradient(135deg,#065f46,#10b981)" }
      ], presentations: [], videos: [], cases: [], events: [], news: [], reviews: [],
      team: [{ userId: 4083, name: "Дарья Крылова", handle: "d_krylova", jobTitle: "Управляющий партнёр", role: "OWNER", showPublicly: true, isPrimary: false, active: true }]
    },
    {
      id: 104, slug: "arenastroy-group", name: "АренаСтрой Групп", legalName: "ООО «АренаСтрой Групп»", form: "LEGAL",
      orgTypeCode: "agency", orgType: "Компания, оказывающая услуги", inn: "1655123456", kpp: "165501001", ogrn: "1161690007777",
      okved: "41.20", okvedName: "Строительство жилых и нежилых зданий",
      foundedYear: "2016", regDate: "2016-06-01", headcount: 85, ageCode: "mature", age: "5 лет и более", sizeCode: "s3", size: "51–200",
      country: "Россия", city: "Казань", region: "Республика Татарстан", geoScope: "Вся Россия",
      fnsChecked: true, fnsCheckedAt: "12.12.2026", rsoMember: false, modStatus: "APPROVED", suspended: false, deleted: false,
      activeDealsCount: 0, hasDisputes: false,
      shortSummary: "Проектирование, оснащение LED-бортами и реконструкция ледовых арен и ФОКов",
      coverImg: "img/cover-arena.jpg",
      audience: ["Оператор спортивного объекта", "Фитнес-клуб или сеть", "Государственное или муниципальное учреждение"],
      desc: "Выполняем модернизацию спортивных объектов под ключ: ледовые поля, мультимедиа-борта, трибуны и инженерные системы.",
      categoryCodes: ["venues", "build"], niches: ["Аренда спортивных площадок и залов", "Строительство и ремонт спортобъектов"],
      directionCodes: ["professional", "youth"],
      sportScope: "SELECTED", sportCodes: ["icehockey", "football"], sports: ["Хоккей с шайбой", "Футбол"],
      leadsEmail: "tenders@arenastroy.demo", pubEmail: "info@arenastroy.demo", site: "https://arenastroy.demo",
      phones: [{ label: "Отдел тендеров", val: "+7 843 555-66-77" }],
      addresses: [{ label: "Офис", val: "Казань, ул. Баумана, д. 20" }],
      legalAddr: "420111, г. Казань, ул. Баумана, д. 20", signer: "Орлов Дмитрий", signerRole: "Директор проектов",
      socials: [], gallery: [], presentations: [], videos: [], cases: [], events: [], news: [], reviews: [],
      team: [{ userId: 4086, name: "Дмитрий Орлов", handle: "d_orlov", jobTitle: "Директор проектов", role: "OWNER", showPublicly: true, isPrimary: true, active: true }]
    }
  ];
}

function defaultOtherUsers() {
  return [
    {
      id: 4083, firstName: "Дарья", lastName: "Крылова", handle: "d_krylova",
      occupation: "Руководитель спонсорства и партнёрских программ",
      about: "Отвечаю за коммерческие пакеты ледовой арены «Арена Про», сопровождение банковских и розничных брендов на матчах и деловых форумах.",
      country: "Россия", city: "Москва", region: "г. Москва", avatarData: "img/avatar-darya.jpg", coverImg: "img/cover-arena.jpg",
      categoryCodes: ["marketing", "events"],
      niches: ["Реклама и продвижение", "Организация и оснащение мероприятий"],
      specializationCodes: ["fund", "bizdev"],
      specs: ["Привлечение спонсоров и средств", "Развитие партнёрств"],
      sportScope: "SELECTED",
      sportCodes: ["icehockey", "figureskating"],
      sports: ["Хоккей с шайбой", "Фигурное катание"],
      directionCodes: ["professional"],
      contacts: { telegram: "@d_krylova", email: "darya@arena-pro.demo", phone: "", whatsapp: "", vk: "https://vk.com/dkrylova", max: "", site: "" },
      visContacts: { telegram: "PUBLIC", email: "PUBLIC", phone: "NONE", whatsapp: "NONE", vk: "PUBLIC", max: "NONE", site: "NONE" },
      privacy: { profile: "PUBLIC", inCatalog: true, allowIndexing: true, messages: "AUTH", invites: "AUTH", reviews: "AUTH" },
      isMember: true, openToOffers: true, blocked: false, joinedAt: "18.04.2026",
      reviews: [{ id: "rv-d1", author: "Алексей Соколов", org: "Арена Про", date: "10.12.2026", score: 5, text: "Системно ведёт все переговоры со спонсорами и сдаёт отчётность в срок." }]
    },
    {
      id: 4084, firstName: "Игорь", lastName: "Петров", handle: "i_petrov",
      occupation: "Генеральный директор «СпортТех Сенсор»",
      about: "Строю решения телеметрии и спортивной аналитики для клубов и академий. Помогаю внедрять контроль нагрузки в тренерских штабах.",
      country: "Россия", city: "Санкт-Петербург", region: "г. Санкт-Петербург", avatarData: "img/avatar-igor.jpg", coverImg: "img/cover-sporttech.jpg",
      categoryCodes: ["tech"],
      niches: ["Программы и цифровые платформы"],
      specializationCodes: ["dev", "analysis"],
      specs: ["Разработка ПО", "Анализ спортивных результатов"],
      sportScope: "SELECTED",
      sportCodes: ["football", "icehockey"],
      sports: ["Футбол", "Хоккей с шайбой"],
      directionCodes: ["professional", "youth"],
      contacts: { telegram: "@i_petrov", email: "igor@sporttech.demo", phone: "", whatsapp: "", vk: "", max: "", site: "https://sporttech.demo" },
      visContacts: { telegram: "PUBLIC", email: "PUBLIC", phone: "NONE", whatsapp: "NONE", vk: "NONE", max: "NONE", site: "PUBLIC" },
      privacy: { profile: "PUBLIC", inCatalog: true, allowIndexing: true, messages: "AUTH", invites: "AUTH", reviews: "AUTH" },
      isMember: false, openToOffers: true, blocked: false, joinedAt: "02.06.2026",
      reviews: []
    },
    {
      id: 4085, firstName: "Мария", lastName: "Иванова", handle: "m_ivanova",
      occupation: "Продюсер спортивных мероприятий",
      about: "Организация корпоративных и городских спортивных событий под ключ в Сочи и Краснодарском крае.",
      country: "Россия", city: "Сочи", region: "Краснодарский край", avatarData: "img/avatar-maria.jpg", coverImg: "img/cover-person.jpg",
      categoryCodes: ["events"],
      niches: ["Организация и оснащение мероприятий"],
      specializationCodes: ["event"],
      specs: ["Организация мероприятий"],
      sportScope: "SELECTED",
      sportCodes: ["athletics", "football"],
      sports: ["Лёгкая атлетика", "Футбол"],
      directionCodes: ["mass", "corporate"],
      contacts: { telegram: "@m_ivanova", email: "", phone: "", whatsapp: "", vk: "", max: "", site: "" },
      visContacts: { telegram: "PUBLIC", email: "NONE", phone: "NONE", whatsapp: "NONE", vk: "NONE", max: "NONE", site: "NONE" },
      privacy: { profile: "PUBLIC", inCatalog: true, allowIndexing: true, messages: "AUTH", invites: "AUTH", reviews: "AUTH" },
      isMember: false, openToOffers: true, blocked: false, joinedAt: "15.08.2026",
      reviews: []
    },
    {
      id: 4086, firstName: "Дмитрий", lastName: "Орлов", handle: "d_orlov",
      occupation: "Директор проектов по развитию спортивных объектов",
      about: "Сопровождаю реконструкцию ледовых арен и коммерческое планирование спортивных комплексов в регионах РФ.",
      country: "Россия", city: "Казань", region: "Республика Татарстан", avatarData: "img/avatar-dmitry.jpg", coverImg: "img/cover-arena.jpg",
      categoryCodes: ["venues", "build"],
      niches: ["Аренда спортивных площадок и залов", "Строительство и ремонт спортобъектов"],
      specializationCodes: ["strategy", "pm", "fund"],
      specs: ["Стратегическое консультирование", "Управление проектами", "Привлечение спонсоров и средств"],
      sportScope: "SELECTED",
      sportCodes: ["icehockey", "football"],
      sports: ["Хоккей с шайбой", "Футбол"],
      directionCodes: ["professional", "youth"],
      contacts: { telegram: "@d_orlov", email: "orlov@arenastroy.demo", phone: "", whatsapp: "", vk: "", max: "", site: "" },
      visContacts: { telegram: "PUBLIC", email: "PUBLIC", phone: "NONE", whatsapp: "NONE", vk: "NONE", max: "NONE", site: "NONE" },
      privacy: { profile: "PUBLIC", inCatalog: true, allowIndexing: true, messages: "AUTH", invites: "AUTH", reviews: "AUTH" },
      isMember: true, openToOffers: true, blocked: false, joinedAt: "04.09.2026",
      reviews: []
    }
  ];
}

function defaultOffers() {
  return [
    {
      id: "o1", version: 1, ownerType: "USER", ownerUserId: 4082, ownerOrgId: null, ownerOrgName: "", kind: "service_product", format: "Работы или услуги",
      title: "Аудит коммерциализации спортивного объекта или лиги",
      shortDesc: "Разбор билетной воронки, спонсорских пакетов и загрузки площадки с планом роста выручки на 12 месяцев.",
      desc: "Комплексный разбор билетной воронки, спонсорских пакетов, загрузки площадок и план роста выручки на 12 месяцев. Включает интервью с командой, аудит прайсов, матрицу партнёрских активаций и защиту стратегии перед руководством.",
      whatIncluded: ["Интервью с руководством и коммерческим блоком", "Разбор билетной воронки и спонсорских пакетов", "План роста выручки и презентация для совета директоров"],
      whatExcluded: ["Прямые продажи спонсорских контрактов", "Разработка нового сайта"],
      buyerReq: "Доступ к статистике продаж за прошлый сезон и календарю мероприятий.",
      price: "от 150 000 ₽", priceMin: 150000, priceUnit: "за проект", workFormat: "Онлайн и на месте", geo: "Россия и СНГ", deadline: "2027-06-30",
      rsoBenefit: { enabled: true, scope: "AUTH", badge: "−15% для пользователей РСО", specialPrice: "от 127 500 ₽", text: "Скидка 15% на аудит и бесплатный экспресс-разбор спонсорского пакета (60 мин) для всех пользователей РСО." }, mode: "Онлайн и на месте · Россия и СНГ",
      kpiText: "+28% выручка",
      kpis: [["12 лет", "опыт работы с аренами", "2014–2026"], ["+28%", "ср. рост спонсорской выручки", "3 кейса 2025–2026"], ["14 дней", "срок проведения аудита", "по договору"]],
      offerFormatCode: "service_product_service", workFormatCode: "hybrid", geoScopeCode: "cis",
      categoryCodes: ["consult"], segments: ["Консультации и аудит"],
      specializationCodes: ["fund", "strategy"], specs: ["Привлечение спонсоров и средств", "Стратегическое консультирование"],
      sportScope: "ALL", sportCodes: [], directionCodes: ["professional", "mass"],
      audienceCodes: ["club", "venue"], audience: ["Спортивный клуб или команда", "Оператор спортивного объекта"],
      brandPolicy: "UNSPECIFIED", brandRestrictionCodes: [], restrictions: [],
      media: { photo: "img/offer-audit.jpg", videoUrl: "https://rutube.ru/video/demo-audit", docName: "Кейс_коммерциализация_арен.pdf", docSize: "2.4 МБ" },
      status: "APPROVED", suspended: false, createdAt: "2026-12-10", publishedAt: "2026-12-10", rejectReason: "", deletedAt: ""
    },
    {
      id: "o2", version: 1, ownerType: "USER", ownerUserId: 4082, ownerOrgId: null, ownerOrgName: "", kind: "sponsor_inventory", format: "Интеграция на мероприятии",
      title: "Партнёрские слоты на форумах «СпортБизнес 2027»",
      shortDesc: "Брендирование деловой зоны, доступ к ЛПР клубов и арен, нативные кейсы со сцены в 4 городах.",
      desc: "Брендирование деловой зоны, доступ к ЛПР клубов и арен, нативные кейсы со сцены и упоминания в каналах организаторов. Доступны пакеты «Официальный партнёр» и «Партнёр сессии».",
      whatIncluded: ["Стенд 6 м² и брендирование деловой зоны", "Выступление спикера в профильной сессии", "Публикации в Telegram-канале и рассылке участников"],
      whatExcluded: ["Печать промо-материалов и застройка нестандартного стенда"],
      buyerReq: "Согласование бренд-бука не позднее чем за 14 дней до форума.",
      price: "от 250 000 ₽", priceMin: 250000, priceUnit: "за пакет", workFormat: "На месте", geo: "Москва", deadline: "2027-03-15", mode: "На месте · Москва",
      kpiText: "1 200+ участников",
      kpis: [["1 200+", "участников B2B", "прогноз 2027"], ["45 000", "охват Telegram", "факт 2026"], ["4", "города серии", "календарь 2027"]],
      offerFormatCode: "sponsor_inventory_placement", workFormatCode: "offline", geoScopeCode: "city",
      categoryCodes: ["sponsorship"], segments: ["Спонсорские пакеты"],
      specializationCodes: [], specs: [],
      sportScope: "UNSPECIFIED", sportCodes: [], directionCodes: ["professional", "corporate"],
      audienceCodes: ["agency"], audience: ["Компания, оказывающая услуги"],
      brandPolicy: "EXCLUDE", brandRestrictionCodes: ["alcohol", "tobacco"], restrictions: ["Алкоголь", "Табак и вейпы"],
      media: { photo: "img/offer-forum.jpg", videoUrl: "", docName: "Медиакит_СпортБизнес_2027.pdf", docSize: "4.1 МБ" },
      status: "APPROVED", suspended: false, createdAt: "2026-12-12", publishedAt: "2026-12-12", rejectReason: "", deletedAt: ""
    },
    {
      id: "o3", version: 1, ownerType: "USER", ownerUserId: 4082, ownerOrgId: null, ownerOrgName: "", kind: "project_initiative", format: "Совместный проект",
      title: "Школьная программа «Открытый лёд» — поиск партнёров",
      shortDesc: "Социальный проект для 6 спортшкол: партнёрство по экипировке и мастер-классам.",
      desc: "Социальная инициатива для 6 региональных спортшкол: ищем бренды и фонды на экипировку и мастер-классы с тренерами. Обеспечиваем прозрачную отчётность, фото- и видеосопровождение и упоминания в релизах.",
      whatIncluded: ["Отчётность по расходованию средств", "Фото- и видеоотчёт из всех 6 школ", "Упоминание партнёра в релизах"],
      whatExcluded: [],
      buyerReq: "Готовность поддержать минимум одну школу или предоставить экипировку.",
      price: "по договорённости / бартер", priceMin: null, priceUnit: "", workFormat: "На месте", geo: "Вся Россия", deadline: "2027-05-01", mode: "На месте · Вся Россия",
      kpiText: "320 детей", kpis: [["320", "участников", "план сезона"], ["6", "регионов", "подтверждённые школы"]],
      offerFormatCode: "project_initiative_csr", workFormatCode: "offline", geoScopeCode: "country",
      categoryCodes: ["training"], segments: ["Тренировки и спортивные сборы"],
      specializationCodes: [], specs: [],
      sportScope: "SELECTED", sportCodes: ["icehockey", "figureskating"], directionCodes: ["youth"],
      audienceCodes: ["school_academy", "agency"], audience: ["Спортивная школа или секция", "Компания, оказывающая услуги"],
      brandPolicy: "UNSPECIFIED", brandRestrictionCodes: [], restrictions: [],
      media: { photo: "img/cover-arena.jpg", videoUrl: "https://vkvideo.ru/video-demo-ice", docName: "", docSize: "" },
      status: "PENDING_REVIEW", suspended: false, createdAt: "2026-12-23", publishedAt: "", rejectReason: "", deletedAt: ""
    },
    {
      id: "o4", version: 1, ownerType: "ORG", ownerUserId: 4082, ownerOrgId: 101, ownerOrgName: "Арена Про", kind: "sponsor_inventory", format: "Реклама на экранах и баннерах",
      title: "Годовой спонсорский пакет ледовой арены «Арена Про»",
      shortDesc: "Размещение на бортах, LED-кубе, в билетной системе и трансляциях на 48 матчах сезона.",
      desc: "Размещение бренда на бортах, LED-кубе, билетной системе, в трансляциях и совместных активациях на 48 матчах сезона с ежемесячной отчётностью по охватам.",
      whatIncluded: ["Размещение на 40 пог. м LED-бортов и медиакубе", "Логотип в билетной системе и соцсетях", "2 VIP-ложи на ключевые матчи"],
      whatExcluded: ["Изготовление креативных видеороликов"],
      buyerReq: "Соответствие требованиям закона о рекламе и ограничениям арены.",
      price: "от 1 200 000 ₽", priceMin: 1200000, priceUnit: "за сезон", workFormat: "На месте", geo: "Москва", deadline: "2027-09-01", mode: "На месте · Москва",
      kpiText: "180 тыс. зрителей",
      kpis: [["180 тыс.", "зрителей за сезон", "факт 2025/26"], ["48", "домашних матчей", "календарь"], ["12 мес.", "срок контракта", "фиксирован"]],
      offerFormatCode: "sponsor_inventory_outdoor", workFormatCode: "offline", geoScopeCode: "city",
      categoryCodes: ["sponsorship"], segments: ["Спонсорские пакеты"],
      specializationCodes: [], specs: [],
      sportScope: "SELECTED", sportCodes: ["icehockey"], directionCodes: ["professional"],
      audienceCodes: ["agency"], audience: ["Компания, оказывающая услуги"],
      brandPolicy: "EXCLUDE", brandRestrictionCodes: ["tobacco"], restrictions: ["Табак и вейпы"],
      media: { photo: "img/offer-sponsor.jpg", videoUrl: "https://rutube.ru/video/demo-arena", docName: "Пакет_АренаПро_2027.pptx", docSize: "8.7 МБ" },
      status: "APPROVED", suspended: false, createdAt: "2026-12-14", publishedAt: "2026-12-14", rejectReason: "", deletedAt: ""
    },
    {
      id: "o7", version: 1, ownerType: "ORG", ownerUserId: 4082, ownerOrgId: 101, ownerOrgName: "Арена Про", kind: "service_product", offerFormatCode: "service_product_venue", format: "Аренда площадки",
      title: "Аренда конференц-зала и ледовой чаши под форум или турнир",
      shortDesc: "Основная площадка до 7 500 мест, 4 конференц-зала, кейтеринг, охрана и парковка на 600 машин.",
      desc: "Трансформация основной площадки до 7 500 мест, 4 конференц-зала, кейтеринг, охрана, медиацентр и парковка на 600 машин. Помогаем с техническим райдером, навигацией, логистикой спикеров и подключением онлайн-трансляции.",
      whatIncluded: ["Аренда основной чаши и 4 конференц-залов", "Базовый свет, звук и служба охраны", "Парковка на 600 машино-мест"],
      whatExcluded: ["Индивидуальная застройка сцены", "Питание и трансфер участников"],
      buyerReq: "Техническое задание и схема застройки за 21 день до события.",
      price: "от 450 000 ₽", priceMin: 450000, priceUnit: "за день", workFormat: "На месте", geo: "Москва", deadline: "2027-12-31", mode: "На месте · Москва",
      rsoBenefit: { enabled: true, scope: "AUTH", badge: "−10% · приоритет дат", specialPrice: "от 405 000 ₽", text: "Скидка 10% на аренду конференц-зала и приоритетное бронирование дат для мероприятий всех пользователей РСО." },
      kpiText: "до 7 500 мест",
      kpis: [["7 500", "вместимость трибун", "паспорт объекта"], ["600", "паркомест", "охраняемая зона"], ["4 зала", "конференц-блок", "от 50 до 400 чел."]],
      workFormatCode: "offline", geoScopeCode: "city",
      categoryCodes: ["venues"], segments: ["Аренда спортивных площадок и залов"],
      specializationCodes: [], specs: [],
      sportScope: "SELECTED", sportCodes: ["icehockey", "figureskating"], directionCodes: ["professional", "mass"],
      audienceCodes: ["federation", "club", "agency"], audience: ["Спортивная федерация", "Спортивный клуб или команда", "Компания, оказывающая услуги"],
      brandPolicy: "UNSPECIFIED", brandRestrictionCodes: [], restrictions: [],
      media: { photo: "img/offer-venue.jpg", videoUrl: "https://vkvideo.ru/video-arena-hall", docName: "Планировки_АренаПро.pdf", docSize: "5.3 МБ" },
      status: "APPROVED", suspended: false, createdAt: "2026-12-19", publishedAt: "2026-12-19", rejectReason: "", deletedAt: ""
    },
    {
      id: "o8", version: 1, ownerType: "ORG", ownerUserId: 4084, ownerOrgId: 102, ownerOrgName: "СпортТех Сенсор", kind: "service_product", offerFormatCode: "service_product_software", format: "Лицензия или подписка на ПО",
      title: "Платформа телеметрии и контроля нагрузки для клубов",
      shortDesc: "Носимые датчики, контроль нагрузки и предупреждение травм с аналитикой для тренеров.",
      desc: "Внедрение носимых датчиков, контроль интенсивности тренировок, предупреждение травм и аналитические отчёты для тренерского штаба. Пилот запускается за 14 дней на 25 спортсменах с обучением персонала и техподдержкой.",
      whatIncluded: ["Комплект датчиков на 25 спортсменов", "Облачный кабинет тренера и врача", "Обучение персонала и техподдержка"],
      whatExcluded: ["Интеграция с кастомной 1С клуба"],
      buyerReq: "Стабильный Wi-Fi или LTE на тренировочной базе.",
      price: "от 90 000 ₽/мес", priceMin: 90000, priceUnit: "в месяц", workFormat: "Онлайн и на месте", geo: "Россия и СНГ", deadline: "2027-12-31",
      rsoBenefit: { enabled: true, scope: "AUTH", badge: "−20% + пилот 14 дней", specialPrice: "от 72 000 ₽/мес", text: "Скидка 20% на первый год лицензии и бесплатный 14-дневный пилот для всех пользователей РСО." }, mode: "Онлайн и на месте · Россия и СНГ",
      kpiText: "Запуск 14 дней",
      kpis: [["14 дней", "срок внедрения", "типовой пилот"], ["−22%", "снижение травм", "кейс академии 2026"], ["4", "академии", "действующие клиенты"]],
      workFormatCode: "hybrid", geoScopeCode: "cis",
      categoryCodes: ["tech","tracking"], segments: ["Программы и цифровые платформы","Датчики и системы мониторинга"],
      specializationCodes: [], specs: [],
      sportScope: "ALL", sportCodes: [], directionCodes: ["professional", "youth"],
      audienceCodes: ["club", "federation", "school_academy"], audience: ["Спортивный клуб или команда", "Спортивная федерация", "Спортивная школа или секция"],
      brandPolicy: "UNSPECIFIED", brandRestrictionCodes: [], restrictions: [],
      media: { photo: "img/offer-tech.jpg", videoUrl: "https://rutube.ru/video/demo-saas", docName: "Техспецификация_SaaS.pdf", docSize: "1.9 МБ" },
      status: "APPROVED", suspended: false, createdAt: "2026-12-20", publishedAt: "2026-12-20", rejectReason: "", deletedAt: ""
    },
    {
      id: "o9", version: 1, ownerType: "ORG", ownerUserId: 4084, ownerOrgId: 102, ownerOrgName: "СпортТех Сенсор", kind: "franchise", offerFormatCode: "franchise_regional", format: "Сеть точек на территории",
      title: "Партнёрское представительство технологий контроля нагрузки в регионе",
      shortDesc: "Эксклюзив на поставку и сопровождение систем телеметрии в вашем регионе с готовой моделью продаж.",
      desc: "Эксклюзивные права на поставку и сопровождение систем телеметрии для спортшкол и клубов вашего региона с готовой методикой продаж. Передаём демо-комплект, проводим обучение команды и помогаем с первыми сделками.",
      whatIncluded: ["Эксклюзив на закреплённый регион", "Обучение инженера и менеджера продаж", "Маркетинговые материалы и демо-комплект"],
      whatExcluded: ["Закупка складского запаса сверх стартового пакета"],
      buyerReq: "Опыт работы со спортивными организациями региона и команда от 2 человек.",
      price: "от 800 000 ₽", priceMin: 800000, priceUnit: "паушальный взнос", workFormat: "Онлайн и на месте", geo: "Вся Россия", deadline: "2027-10-01", mode: "Онлайн и на месте · Вся Россия",
      kpiText: "Окупаемость 9 мес.",
      kpis: [["9 мес.", "расчётная окупаемость", "финмодель 2026"], ["15%", "роялти", "от подписки"], ["1", "регион", "эксклюзив"]],
      workFormatCode: "hybrid", geoScopeCode: "country",
      categoryCodes: [], segments: [],
      specializationCodes: [], specs: [],
      sportScope: "UNSPECIFIED", sportCodes: [], directionCodes: [],
      audienceCodes: ["agency"], audience: ["Компания, оказывающая услуги"],
      brandPolicy: "UNSPECIFIED", brandRestrictionCodes: [], restrictions: [],
      media: { photo: "img/offer-franchise.jpg", videoUrl: "", docName: "Финмодель_партнёр.pdf", docSize: "3.1 МБ" },
      status: "APPROVED", suspended: false, createdAt: "2026-12-21", publishedAt: "2026-12-21", rejectReason: "", deletedAt: ""
    },
    {
      id: "o10", version: 1, ownerType: "ORG", ownerUserId: 4082, ownerOrgId: 101, ownerOrgName: "Арена Про", kind: "service_product", offerFormatCode: "service_product_service", format: "Работы или услуги",
      title: "Организация корпоративного хоккейного турнира под ключ",
      shortDesc: "Лёд, судейство, трансляция, брендирование арены и церемония награждения на 6–12 команд.",
      desc: "Полный цикл проведения корпоративного или любительского турнира на основной и тренировочной чашах: расписание, лицензированные судьи, комментатор, онлайн-трансляция, фото- и видеоотчёт, кубки и награждение.",
      whatIncluded: ["Аренда льда и раздевалок на 6–12 команд", "Судейская бригада и онлайн-протокол", "Фотоотчёт и церемония награждения"],
      whatExcluded: ["Индивидуальная экипировка команд", "Банкет и трансфер гостей"],
      buyerReq: "Список команд и желаемые даты минимум за 3 недели до турнира.",
      price: "от 320 000 ₽", priceMin: 320000, priceUnit: "за турнир", workFormat: "На месте", geo: "Москва", deadline: "2027-12-31", mode: "На месте · Москва",
      kpiText: "до 12 команд",
      kpis: [["6–12", "команд в сетке", "любой уровень"], ["1 день", "формат турнира", "под ключ"], ["20+", "проведённых игр", "за сезон"]],
      workFormatCode: "offline", geoScopeCode: "city",
      categoryCodes: ["events", "venues"], segments: ["Организация и оснащение мероприятий", "Аренда спортивных площадок и залов"],
      specializationCodes: [], specs: [],
      sportScope: "SELECTED", sportCodes: ["icehockey"], directionCodes: ["corporate", "mass"],
      audienceCodes: ["corporation", "club"], audience: ["Корпорация / бренд", "Спортивный клуб или команда"],
      brandPolicy: "UNSPECIFIED", brandRestrictionCodes: [], restrictions: [],
      media: { photo: "img/offer-forum.jpg", videoUrl: "", docName: "Смета_турнира_АренаПро.pdf", docSize: "2.1 МБ" },
      status: "APPROVED", suspended: false, createdAt: "2026-12-22", publishedAt: "2026-12-22", rejectReason: "", deletedAt: ""
    },
    {
      id: "o11", version: 1, ownerType: "USER", ownerUserId: 4082, ownerOrgId: null, ownerOrgName: "", kind: "expert_speaking", offerFormatCode: "expert_speaking_talk", format: "Выступление / лекция", quickRole: "speaking",
      title: "Экспертное выступление: коммерциализация спортивных арен и лиг",
      shortDesc: "Ключевой доклад, панельная дискуссия или практическая сессия для форумов, клубов и федераций.",
      desc: "Выступление с разбором реальных кейсов по билетной воронке, работе со спонсорами и выводу спортивных объектов на операционную прибыль. Подходит для деловых форумов, конференций и внутренних стратегических сессий.",
      whatIncluded: ["Выступление 60–90 минут с презентацией и кейсами", "Ответы на вопросы участников и разбор аудитории", "Адаптация материалов под профиль мероприятия"],
      whatExcluded: ["Индивидуальный аудит после сессии"],
      buyerReq: "Дата, площадка, состав аудитории и ключевой фокус дискуссии.",
      price: "по договорённости", priceMin: null, priceUnit: "", workFormat: "Онлайн и на месте", geo: "Россия и СНГ", deadline: "2027-12-31", mode: "Онлайн и на месте · Россия и СНГ",
      kpiText: "20+ выступлений",
      kpis: [["20+", "форумов и конференций", "2022–2026"], ["60–90", "минут формат", "доклад / панель"], ["4", "прикладных кейса", "арены и лиги"]],
      workFormatCode: "hybrid", geoScopeCode: "cis",
      categoryCodes: [], segments: [],
      specializationCodes: ["fund", "strategy"], specs: ["Привлечение спонсоров и средств", "Стратегическое консультирование"],
      sportScope: "ALL", sportCodes: [], directionCodes: ["professional", "mass"],
      audienceCodes: ["federation", "club", "venue"], audience: ["Спортивная федерация", "Спортивный клуб или команда", "Оператор спортивного объекта"],
      brandPolicy: "UNSPECIFIED", brandRestrictionCodes: [], restrictions: [],
      media: { photo: "img/offer-forum.jpg", videoUrl: "", docName: "", docSize: "" },
      status: "APPROVED", suspended: false, createdAt: "2026-12-25", publishedAt: "2026-12-25", rejectReason: "", deletedAt: ""
    },
    {
      id: "o12", version: 1, ownerType: "USER", ownerUserId: 4082, ownerOrgId: null, ownerOrgName: "", kind: "project_initiative", offerFormatCode: "project_initiative_volunteer", format: "Волонтёрское участие", quickRole: "volunteer",
      title: "Волонтёрское участие в спортивных и благотворительных проектах РСО",
      shortDesc: "Готов участвовать как волонтёр и координатор на стартах, благотворительных забегах и детских турнирах.",
      desc: "Открыт к участию в волонтёрских и благотворительных спортивных инициативах: помощь с организацией деловой программы, логистикой и координацией команд на площадке.",
      whatIncluded: ["Очное участие и координация волонтёрских зон", "Помощь в логистике и работе с партнёрами проекта"],
      whatExcluded: ["Финансовое спонсорство"],
      buyerReq: "Даты события, локация и зона ответственности.",
      price: "безвозмездно / волонтёрство", priceMin: null, priceUnit: "", workFormat: "На месте", geo: "Москва", deadline: "2027-12-31", mode: "На месте · Москва",
      kpiText: "готов к участию",
      kpis: [["pro bono", "формат участия", "волонтёрство"], ["до 2 дн.", "в месяц", "Москва и МО"]],
      workFormatCode: "offline", geoScopeCode: "city",
      categoryCodes: [], segments: [],
      specializationCodes: [], specs: [],
      sportScope: "ALL", sportCodes: [], directionCodes: ["mass", "adaptive", "youth"],
      audienceCodes: ["federation", "charity_nko", "school_academy"], audience: ["Спортивная федерация", "Благотворительный фонд / НКО", "Спортивная школа или секция"],
      brandPolicy: "UNSPECIFIED", brandRestrictionCodes: [], restrictions: [],
      media: { photo: "img/req-grant.jpg", videoUrl: "", docName: "", docSize: "" },
      status: "APPROVED", suspended: false, createdAt: "2026-12-25", publishedAt: "2026-12-25", rejectReason: "", deletedAt: ""
    },
    {
      id: "o6", version: 1, ownerType: "USER", ownerUserId: 4082, ownerOrgId: null, ownerOrgName: "", kind: "service_product", offerFormatCode: "service_product_training", format: "Организация обучения",
      title: "Закрытый воркшоп по продажам абонементов (архивный)",
      shortDesc: "Архивная программа прошлого сезона.",
      desc: "Программа прошлого сезона — снята автором.",
      whatIncluded: [], whatExcluded: [], buyerReq: "",
      price: "от 60 000 ₽", priceMin: 60000, priceUnit: "", workFormat: "Онлайн", geo: "Вся Россия", deadline: "2026-12-01", mode: "Онлайн",
      kpiText: "", kpis: [], segments: ["Курсы и семинары"], specs: ["Продажи и ведение клиентов"],
      audience: ["Оператор спортивного объекта", "Фитнес-клуб или сеть"], restrictions: ["Без ограничений"],
      status: "DELETED", suspended: false, createdAt: "2026-11-01", publishedAt: "", rejectReason: "", deletedAt: "2026-12-18"
    }
  ];
}

function defaultRequests() {
  return [
    {
      id: "r1", version: 1, ownerType: "ORG", ownerUserId: 4082, ownerOrgId: 101, ownerOrgName: "Арена Про",
      reqType: "service_product",
      title: "Подрядчик на модернизацию LED-бортов (240 пог. м)",
      shortDesc: "Демонтаж старых модулей, поставка и пусконаладка влагозащищённых LED-экранов под сезон 2027/28.",
      desc: "Демонтаж старых модулей, поставка и пусконаладка влагозащищённых LED-экранов под хоккейный сезон 2027/28. Требуется гарантия не менее 36 месяцев и выездное сервисное обслуживание в Москве.",
      criteria: "Цена (40%), подтверждённые кейсы на ледовых аренах (35%), срок поставки и гарантия (25%).",
      budget: "до 6 500 000 ₽", budgetMax: 6500000, budgetUnit: "с НДС, под ключ",
      deadline: "2027-01-20", executionDeadline: "2027-06-15",
      workFormat: "На месте", geo: "Москва", mode: "На месте · Москва",
      subjectCode: "service_product_service",
      respondentTypeCode: "org", respondentType: "Только представитель компании",
      workFormatCode: "offline", geoScopeCode: "city",
      intakeStatus: "OPEN", outcome: "NONE", selectedResponseId: null, resultConfirmedAt: "", confirmedBy: "",
      responsesCnt: 2,
      categoryCodes: ["scoreboards"], segments: ["Спортивные табло"],
      specializationCodes: [], specs: [],
      sportScope: "SELECTED", sportCodes: ["icehockey"], directionCodes: ["professional"],
      media: { files: [{ name: "ТЗ_LED_борта_АренаПро.pdf", size: "3.2 МБ", access: "PUBLIC" }], photos: [{ name: "Обложка", data: "img/req-led.jpg" }] },
      status: "APPROVED", createdAt: "2026-12-21", publishedAt: "2026-12-21", rejectReason: "", deletedAt: ""
    },
    {
      id: "r2", version: 1, ownerType: "USER", ownerUserId: 4082, ownerOrgId: null, ownerOrgName: "",
      reqType: "expert_offer", subjectCode: "expert_offer_project",
      title: "PR-директор / спикер по спонсорству на серию форумов",
      shortDesc: "Специалист с кейсами в спортивном спонсорстве на запуск серии форумов 2027 года.",
      desc: "Нужен специалист с кейсами в спортивном спонсорстве на запуск серии региональных форумов в 2027 году. Проектная занятость 4 месяца с возможностью продления.",
      criteria: "Опыт переговоров с федеральными брендами, портфолио публикаций.",
      budget: "по договорённости", budgetMax: null, budgetUnit: "в месяц",
      deadline: "2027-01-15", executionDeadline: "2027-05-30",
      workFormat: "Онлайн и на месте", geo: "Москва", mode: "Онлайн и на месте · Москва",
      respondentTypeCode: "any", respondentType: "Любой авторизованный пользователь",
      workFormatCode: "hybrid", geoScopeCode: "city",
      intakeStatus: "OPEN", outcome: "NONE", selectedResponseId: null, resultConfirmedAt: "", confirmedBy: "",
      responsesCnt: 0,
      categoryCodes: ["marketing"], segments: ["Реклама и продвижение"],
      specializationCodes: ["pr", "fund"], specs: ["Связи с общественностью", "Привлечение спонсоров и средств"],
      sportScope: "UNSPECIFIED", sportCodes: [], directionCodes: ["professional"],
      media: { files: [], photos: [] },
      status: "PENDING_REVIEW", createdAt: "2026-12-23", publishedAt: "", rejectReason: "", deletedAt: ""
    },
    {
      id: "r3", version: 1, ownerType: "ORG", ownerUserId: 4084, ownerOrgId: 102, ownerOrgName: "СпортТех Сенсор",
      reqType: "sponsor_inventory", subjectCode: "sponsor_inventory_activation",
      title: "Пилотные клубы для совместного спецпроекта с брендами",
      shortDesc: "Коллаборации с 3–5 клубами и академиями для кейсов телеметрии и освещения результатов.",
      desc: "Открыты к коллаборациям с 3–5 профессиональными клубами и академиями для кейсов телеметрии с последующим освещением результатов.",
      criteria: "Наличие молодёжной или основной команды, готовность публиковать обезличенную статистику.",
      budget: "софинансирование до 500 000 ₽", budgetMax: 500000, budgetUnit: "на клуб",
      deadline: "2027-02-01", executionDeadline: "2027-08-31",
      workFormatCode: "hybrid", workFormat: "Онлайн и на месте", geo: "Россия и СНГ", mode: "Онлайн и на месте · Россия и СНГ",
      respondentTypeCode: "org", respondentType: "Только представитель компании",
      intakeStatus: "OPEN", outcome: "NONE", selectedResponseId: null, resultConfirmedAt: "", confirmedBy: "",
      responsesCnt: 1,
      categoryCodes: ["marketing"], segments: ["Реклама и продвижение"],
      specializationCodes: [], specs: [],
      sportScope: "ALL", sportCodes: [], directionCodes: ["professional", "youth"],
      media: { files: [{ name: "Бриф_пилот_СпортТех.pdf", size: "1.4 МБ", access: "PUBLIC" }], photos: [{ name: "Обложка", data: "img/req-brief.jpg" }] },
      status: "APPROVED", createdAt: "2026-12-22", publishedAt: "2026-12-22", rejectReason: "", deletedAt: ""
    },
    {
      id: "r4", version: 1, ownerType: "USER", ownerUserId: 4085, ownerOrgId: null, ownerOrgName: "",
      reqType: "project_initiative", subjectCode: "project_initiative_volunteer",
      title: "Волонтёрский корпус на зимний кубок (приём закрыт)",
      shortDesc: "Набор координаторов площадок и пресс-зоны на зимний кубок в Сочи завершён.",
      desc: "Набор координаторов площадок и пресс-зоны на зимний кубок в Сочи завершён.",
      criteria: "Опыт работы на спортивных мероприятиях от 1 года.",
      budget: "бартер", budgetMax: null, budgetUnit: "экипировка и питание",
      deadline: "2026-11-01", executionDeadline: "2026-12-10",
      workFormatCode: "offline", workFormat: "На месте", geo: "Сочи", mode: "На месте · Сочи",
      respondentTypeCode: "any", respondentType: "Любой авторизованный пользователь",
      intakeStatus: "CLOSED", outcome: "CLOSED_NO_WINNER", selectedResponseId: null, resultConfirmedAt: "", confirmedBy: "",
      responsesCnt: 0,
      categoryCodes: ["staff"], segments: ["Подбор и предоставление персонала"],
      specializationCodes: [], specs: [],
      sportScope: "UNSPECIFIED", sportCodes: [], directionCodes: ["mass"],
      media: { files: [], photos: [{ name: "Обложка", data: "img/req-grant.jpg" }] },
      status: "COMPLETED", createdAt: "2026-10-10", publishedAt: "2026-10-10", rejectReason: "", deletedAt: ""
    },
    {
      id: "r5", version: 1, ownerType: "ORG", ownerUserId: 4083, ownerOrgId: 103, ownerOrgName: "СпортМедиа Плюс",
      reqType: "expert_offer", subjectCode: "expert_offer_project",
      title: "Консультант по упаковке спонсорских пакетов на сезон 2027/28",
      shortDesc: "Аудит коммерческого инвентаря региональной хоккейной лиги и защита стратегии перед брендами.",
      desc: "Ищем профильного эксперта для аудита коммерческого инвентаря региональной хоккейной лиги и защиты стратегии перед брендами.",
      criteria: "Подтверждённые сделки со спонсорами в спорте от 5 млн ₽, готовность к 2 очным сессиям.",
      budget: "от 220 000 ₽", budgetMax: 350000, budgetUnit: "за проект",
      deadline: "2027-02-15", executionDeadline: "2027-04-30",
      workFormatCode: "hybrid", workFormat: "Онлайн и на месте", geo: "Москва", mode: "Онлайн и на месте · Москва",
      respondentTypeCode: "any", respondentType: "Любой авторизованный пользователь",
      intakeStatus: "OPEN", outcome: "NONE", selectedResponseId: null, resultConfirmedAt: "", confirmedBy: "",
      responsesCnt: 1,
      categoryCodes: ["marketing", "consult"], segments: ["Реклама и продвижение", "Консультации и аудит"],
      specializationCodes: ["fund", "strategy"], specs: ["Привлечение спонсоров и средств", "Стратегическое консультирование"],
      sportScope: "SELECTED", sportCodes: ["icehockey"], directionCodes: ["professional"],
      media: { files: [{ name: "Описание_задачи_спонсорство.pdf", size: "0.9 МБ", access: "PUBLIC" }], photos: [] },
      status: "APPROVED", createdAt: "2026-12-23", publishedAt: "2026-12-23", rejectReason: "", deletedAt: ""
    },
    {
      id: "r6", version: 1, ownerType: "ORG", ownerUserId: 4086, ownerOrgId: 104, ownerOrgName: "АренаСтрой Групп",
      reqType: "goods", subjectCode: "service_product_goods",
      title: "Поставка и монтаж мультимедийного табло для ледового ФОКа",
      shortDesc: "Светодиодное табло 6×3 м с пультом судейства и интеграцией хронометража в Казани.",
      desc: "Требуется поставка светодиодного табло 6×3 м с пультом судейства и интеграцией в систему хронометража в Казани. В КП укажите сроки доставки, условия шеф-монтажа и обучения операторов.",
      criteria: "Наличие сертификатов безопасности, срок поставки не более 45 дней, гарантия от 24 мес.",
      budget: "до 3 800 000 ₽", budgetMax: 3800000, budgetUnit: "с НДС",
      deadline: "2027-03-01", executionDeadline: "2027-06-01",
      workFormatCode: "offline", workFormat: "На месте", geo: "Казань", mode: "На месте · Казань",
      respondentTypeCode: "org", respondentType: "Только представитель компании",
      intakeStatus: "OPEN", outcome: "NONE", selectedResponseId: null, resultConfirmedAt: "", confirmedBy: "",
      responsesCnt: 0,
      categoryCodes: ["scoreboards"], segments: ["Спортивные табло"],
      specializationCodes: [], specs: [],
      sportScope: "SELECTED", sportCodes: ["icehockey", "figureskating"], directionCodes: ["youth", "mass"],
      media: { files: [{ name: "Спецификация_табло_ФОК.pdf", size: "2.1 МБ", access: "PUBLIC" }], photos: [] },
      status: "APPROVED", createdAt: "2026-12-24", publishedAt: "2026-12-24", rejectReason: "", deletedAt: ""
    },
    {
      id: "r7", version: 1, ownerType: "ORG", ownerUserId: 4082, ownerOrgId: 101, ownerOrgName: "Арена Про",
      reqType: "goods", subjectCode: "service_product_goods",
      title: "Поставка комплекта хоккейных ворот и защитного остекления",
      shortDesc: "2 комплекта ворот и 12 секций закалённого стекла для основной и тренировочной чаш арены.",
      desc: "Закупка двух комплектов профессиональных хоккейных ворот и 12 секций закалённого защитного стекла для тренировочной и основной чаши арены.",
      criteria: "Соответствие регламенту КХЛ/ВХЛ, срок поставки до 30 дней, наличие сертификатов.",
      budget: "до 1 900 000 ₽", budgetMax: 1900000, budgetUnit: "с НДС, с доставкой",
      deadline: "2027-02-15", executionDeadline: "2027-04-01",
      workFormatCode: "offline", workFormat: "На месте", geo: "Москва", mode: "На месте · Москва",
      respondentTypeCode: "org", respondentType: "Только представитель компании",
      intakeStatus: "OPEN", outcome: "NONE", selectedResponseId: null, resultConfirmedAt: "", confirmedBy: "",
      responsesCnt: 0,
      categoryCodes: ["machines"], segments: ["Тренажёры и спортивное оборудование"],
      specializationCodes: [], specs: [],
      sportScope: "SELECTED", sportCodes: ["icehockey"], directionCodes: ["professional"],
      media: { files: [{ name: "Спецификация_ворота_стекло.pdf", size: "1.4 МБ", access: "PUBLIC" }], photos: [] },
      status: "APPROVED", createdAt: "2026-12-24", publishedAt: "2026-12-24", rejectReason: "", deletedAt: ""
    },
    {
      id: "r8", version: 1, ownerType: "ORG", ownerUserId: 4082, ownerOrgId: 101, ownerOrgName: "Арена Про",
      reqType: "service_product", subjectCode: "service_product_service",
      title: "Обслуживание систем вентиляции и осушения арены на сезон 2027",
      shortDesc: "Регламентное ТО и оперативный выезд инженера для ледовой арены на 7 500 зрителей.",
      desc: "Регламентное ТО, диагностика и оперативный выезд инженера для поддержания микроклимата ледовой арены вместимостью 7 500 зрителей.",
      criteria: "Опыт обслуживания ледовых арен от 3 лет, время реакции аварийной бригады до 4 часов.",
      budget: "до 1 200 000 ₽", budgetMax: 1200000, budgetUnit: "в год с НДС",
      deadline: "2027-02-28", executionDeadline: "2027-12-31",
      workFormatCode: "offline", workFormat: "На месте", geo: "Москва", mode: "На месте · Москва",
      respondentTypeCode: "org", respondentType: "Только представитель компании",
      intakeStatus: "OPEN", outcome: "NONE", selectedResponseId: null, resultConfirmedAt: "", confirmedBy: "",
      responsesCnt: 0,
      categoryCodes: ["maintenance"], segments: ["Обслуживание спортобъектов"],
      specializationCodes: [], specs: [],
      sportScope: "SELECTED", sportCodes: ["icehockey", "figureskating"], directionCodes: ["professional", "mass"],
      media: { files: [], photos: [] },
      status: "APPROVED", createdAt: "2026-12-25", publishedAt: "2026-12-25", rejectReason: "", deletedAt: ""
    },
    {
      id: "r9", version: 1, ownerType: "ORG", ownerUserId: 4083, ownerOrgId: 103, ownerOrgName: "СпортМедиа Плюс",
      reqType: "project_initiative", subjectCode: "project_initiative_volunteer",
      title: "Волонтёры и координаторы на благотворительный забег РСО",
      shortDesc: "Набираем 25 волонтёров на навигацию, выдачу стартовых пакетов и поддержку участников.",
      desc: "Приглашаем волонтёров и тим-лидеров на благотворительный городской забег в Москве. Обеспечиваем экипировку, питание, страхование на день старта и благодарственные письма.",
      criteria: "Возраст 18+, готовность провести на площадке 6 часов 15 мая 2027 г.",
      budget: "волонтёрство (pro bono)", budgetMax: null, budgetUnit: "экипировка и питание",
      deadline: "2027-04-20", executionDeadline: "2027-05-15",
      workFormatCode: "offline", workFormat: "На месте", geo: "Москва", mode: "На месте · Москва",
      respondentTypeCode: "any", respondentType: "Любой авторизованный пользователь",
      intakeStatus: "OPEN", outcome: "NONE", selectedResponseId: null, resultConfirmedAt: "", confirmedBy: "",
      responsesCnt: 3,
      categoryCodes: [], segments: [],
      specializationCodes: [], specs: [],
      sportScope: "SELECTED", sportCodes: ["athletics"], directionCodes: ["mass", "adaptive"],
      media: { files: [], photos: [{ name: "Обложка", data: "img/req-grant.jpg" }] },
      status: "APPROVED", createdAt: "2026-12-25", publishedAt: "2026-12-25", rejectReason: "", deletedAt: ""
    },
    {
      id: "r10", version: 1, ownerType: "ORG", ownerUserId: 4083, ownerOrgId: 103, ownerOrgName: "СпортМедиа Плюс",
      reqType: "expert_speaking", subjectCode: "expert_speaking_panel",
      title: "Спикер на дискуссию о коммерциализации спортивных объектов",
      shortDesc: "Ищем практика со стадионов или арен для панельной сессии 25 мая в Москве.",
      desc: "На отраслевой форум «СпортАрена 2027» приглашаем эксперта-спикера с живыми кейсами роста небилетной выручки и работы со спонсорами. Формат — панельная дискуссия 75 минут и ответы на вопросы аудитории.",
      criteria: "Управленческий опыт на арене или в лиге от 3 лет, публичные кейсы 2024–2026.",
      budget: "гонорар по договорённости", budgetMax: null, budgetUnit: "за выступление",
      deadline: "2027-05-01", executionDeadline: "2027-05-25",
      workFormatCode: "offline", workFormat: "На месте", geo: "Москва", mode: "На месте · Москва",
      respondentTypeCode: "any", respondentType: "Любой авторизованный пользователь",
      intakeStatus: "OPEN", outcome: "NONE", selectedResponseId: null, resultConfirmedAt: "", confirmedBy: "",
      responsesCnt: 1,
      categoryCodes: [], segments: [],
      specializationCodes: ["fund", "strategy"], specs: ["Привлечение спонсоров и средств", "Стратегическое консультирование"],
      sportScope: "ALL", sportCodes: [], directionCodes: ["professional"],
      media: { files: [], photos: [] },
      status: "APPROVED", createdAt: "2026-12-25", publishedAt: "2026-12-25", rejectReason: "", deletedAt: ""
    }
  ];
}

function defaultResponses() {
  return [
    { id: "resp-1", requestId: "r1", requestVersion: 1, authorUserId: 4084, authorName: "Игорь Петров", ownerType: "ORG", orgId: 102, orgName: "СпортТех Сенсор", price: "5 900 000 ₽", priceNum: 5900000, days: "45 дней", message: "Готовы поставить модули и интегрировать управление роликами со статистикой охватов.", files: [{ name: "КП_СпортТех_LED.pdf", size: "1.8 МБ" }], status: "ACTIVE", createdAt: "2026-12-22 14:10" },
    { id: "resp-2", requestId: "r1", requestVersion: 1, authorUserId: 4085, authorName: "Мария Иванова", ownerType: "ORG", orgId: null, orgName: "ИП Иванова (подрядчик)", price: "6 250 000 ₽", priceNum: 6250000, days: "38 дней", message: "Опыт монтажа бортов на двух аренах. Предоставим расширенную гарантию 42 месяца.", files: [], status: "ACTIVE", createdAt: "2026-12-23 11:25" },
    { id: "resp-3", requestId: "r3", requestVersion: 1, authorUserId: 4082, authorName: "Алексей Соколов", ownerType: "ORG", orgId: 101, orgName: "Арена Про", price: "софинансирование", priceNum: null, days: "пилот 3 мес.", message: "Предлагаем нашу домашнюю хоккейную академию на 60 юниоров для запуска пилота.", files: [], status: "ACTIVE", createdAt: "2026-12-23 16:40" }
  ];
}

function defaultState() {
  const companies = defaultCompanies();
  return {
    schemaVersion: SCHEMA_VERSION,
    version: 1,
    pvRole: "OWNER",         // GUEST | AUTH | OWNER
    offerFilter: "ALL",
    lkOfferFilter: "ALL",
    adminUserTab: "profile",
    adminDirTab: "users",
    adminReqFilter: "ACTIVE",
    adminOfferFilter: "ACTIVE",
    featureFlags: { requestsPublic: true },
    catalogMemo: { offers: {}, requests: {} },
    companies,
    deletedOrgIds: [],
    otherUsers: defaultOtherUsers(),
    responses: defaultResponses(),
    inquiries: [
      { id: "inq-1", targetType: "OFFER", targetId: "o1", targetTitle: "Аудит коммерциализации спортивного объекта или лиги", fromType: "USER", fromUserId: 4084, fromName: "Игорь Петров", toType: "USER", toUserId: 4082, toName: "Алексей Соколов", message: "Добрый день! Интересен аудит для партнёрского клуба в Петербурге на февраль.", status: "OPEN", createdAt: "2026-12-23 15:20" }
    ],
    notifications: [
      { id: "nt-1", kind: "SYSTEM", title: "Новый отклик на закупку «LED-борта»", body: "От компании «СпортТех Сенсор» — 5 900 000 ₽, срок 45 дней.", link: "#/requests/r1", read: false, ts: "22.12.2026 14:10" },
      { id: "nt-2", kind: "MODERATION", title: "Запрос ожидает проверки", body: "«PR-директор / спикер по спонсорству» передан модераторам.", link: "#/admin/moderation", read: false, ts: "23.12.2026 18:12" }
    ],
    moderationDecisions: [],
    deletionRequest: null,
    user: {
      id: 4082,
      firstName: "Алексей",
      lastName: "Соколов",
      handle: "a_sokolov",
      handleChangedAt: "15.12.2026",
      handleHistory: ["alexey"],
      birthDate: "1987-04-19",
      occupation: "Директор по развитию спортивной арены · Эксперт по коммерциализации и спонсорству",
      about: "12 лет вывожу спортивные объекты, лиги и федерации на самоокупаемость: упаковка спонсорских пакетов, билетные программы, партнёрства с брендами и запуск крупных форумов.",
      country: "Россия", city: "Москва", region: "г. Москва", avatarData: "img/avatar-sokolov.jpg", coverImg: "img/cover-person.jpg",
      // Strictly matched to RSO-D04 (Category 28 optional 0-5, Specialization 42, Sport 72 + sportScope, SportDirection 7)
      categoryCodes: ["venues", "marketing"],
      niches: ["Аренда спортивных площадок и залов", "Реклама и продвижение"],
      specializationCodes: ["fund", "bizdev", "strategy"],
      specs: ["Привлечение спонсоров и средств", "Развитие партнёрств", "Стратегическое консультирование"],
      sportScope: "SELECTED",
      sportCodes: ["football", "icehockey", "basketball"],
      sports: ["Футбол", "Хоккей с шайбой", "Баскетбол"],
      directionCodes: ["professional", "mass"],
      publicInterests: ["Аренда спортивных площадок и залов", "Программы и цифровые платформы", "Финансирование проектов"],
      interestCategoryCodes: [],
      interestOrgTypeCodes: [],
      interestOfferKindCodes: [],
      interestOfferFormatCodes: [],
      interestBlocks: {},
      interestIntents: [],
      openToWork: false,
      loginEmail: "alexey@arena-demo.ru", emailVerified: true,
      regPhone: "+7 999 000-11-22", phoneFilled: true,
      contacts: { email: "alexey@arena-demo.ru", phone: "+7 999 000-11-22", telegram: "@a_sokolov", whatsapp: "+7 999 000-11-22", vk: "https://vk.com/asokolov", max: "", site: "https://sokolov-demo.ru" },
      visContacts: { email: "PUBLIC", phone: "NONE", telegram: "PUBLIC", whatsapp: "PUBLIC", vk: "PUBLIC", max: "NONE", site: "PUBLIC" },
      privacy: { profile: "PUBLIC", inCatalog: true, allowIndexing: true, messages: "AUTH", invites: "AUTH", reviews: "AUTH" },
      channels: { telegramBot: true, tgNotify: true, maxSoon: true, emailDigest: true, emailSystem: true },
      inCatalog: true, openToOffers: true, isMember: true, isTest: false, blocked: false,
      source: "Регистрация по приглашению · Форум РСО 2026",
      joinedAt: "12.03.2026", lastLogin: "24.12.2026, 13:18",
      tags: ["VIP", "Спикер", "Эксперт / ментор"],
      teamNotes: "Подтвердил опыт на Арена Про. Кандидат в спикеры осенней сессии РСО.",
      activityCounts: { reviewsWritten: 2, auctionBids: 1 },
      companies: [
        { id: 101, name: "Арена Про", orgTypeCode: "venue", orgType: "Оператор спортивного объекта", role: "Директор по развитию", orgRole: "OWNER", city: "Москва", status: "APPROVED", showPublicly: true, isPrimary: true },
        { id: 102, name: "СпортТех Сенсор", orgTypeCode: "agency", orgType: "Компания, оказывающая услуги", role: "Советник по развитию", orgRole: "MANAGER", city: "Санкт-Петербург", status: "APPROVED", showPublicly: true, isPrimary: false }
      ],
      reviews: [
        { id: "rv-u1", author: "Дарья Крылова", org: "Лига Регион", date: "14.11.2026", score: 5, text: "Помог пересобрать спонсорские пакеты за 3 недели — закрыли два новых контракта." },
        { id: "rv-u2", author: "Игорь Петров", org: "Федерация Юг", date: "02.10.2026", score: 5, text: "Чёткий аудит арены без воды: понятная экономика билетной воронки и загрузка слотов." }
      ],
      offers: defaultOffers(),
      requests: defaultRequests(),
      audit: [
        { ts: "24.12.2026 13:18", actor: "Алексей Соколов", action: "Вход в систему", detail: "Подтверждение по электронной почте" },
        { ts: "23.12.2026 18:04", actor: "Алексей Соколов", action: "Подача предложения", detail: "Отправлено на проверку: «Открытый лёд»" },
        { ts: "15.12.2026 11:22", actor: "Алексей Соколов", action: "Смена адреса профиля", detail: "alexey → a_sokolov (следующая смена через 72 ч.)" }
      ]
    },
    demoOtherUsers: [
      { id: 4083, name: "Дарья Крылова", handle: "d_krylova", city: "Москва", role: "Участник", offers: 0, member: true },
      { id: 4084, name: "Игорь Петров", handle: "i_petrov", city: "Санкт-Петербург", role: "Участник", offers: 2, member: false },
      { id: 4085, name: "Мария Иванова", handle: "m_ivanova", city: "Сочи", role: "Участник", offers: 0, member: false }
    ],
    demoModQueueOrgs: [
      { id: "co1", type: "Компания", name: "ООО «АренаСвет»", detail: "Заявка на публикацию в каталоге", status: "PENDING_REVIEW", ts: "24.12.2026" }
    ]
  };
}

function hydrateState(saved) {
  if (window.RSO_D04) RSO_D04.normalizeRoles(saved);
  const base = defaultState();
  if (!saved || typeof saved !== "object" || !saved.user) return base;
  const out = { ...base, ...saved };
  const normImg = s => typeof s === "string" ? s.replace(/^\.\.\/img\//, "img/") : s;
  out.schemaVersion = SCHEMA_VERSION;
  if (out.pvRole === "MEMBER") out.pvRole = "AUTH";
  if (out.pvRole === "ADMIN_MOD" || out.pvRole === "SUPERADMIN") out.pvRole = "OWNER";
  out.user = { ...base.user, ...saved.user };
  if (out.user.handle === "a_sokolov" && Number(out.user.id) !== 4082) out.user.id = 4082;
  out.user.privacy = { ...base.user.privacy, ...(saved.user.privacy || {}) };
  out.user.contacts = { ...base.user.contacts, ...(saved.user.contacts || {}) };
  out.user.visContacts = { ...base.user.visContacts, ...(saved.user.visContacts || {}) };
  if (!Array.isArray(out.user.categoryCodes)) out.user.categoryCodes = [];
  if (!Array.isArray(out.user.specializationCodes)) out.user.specializationCodes = [];
  if (!Array.isArray(out.user.directionCodes)) out.user.directionCodes = [];
  if (!Array.isArray(out.user.sportCodes)) out.user.sportCodes = [];
  if (!out.user.sportScope) out.user.sportScope = out.user.sportCodes.length ? "SELECTED" : "UNSPECIFIED";
  if (!Array.isArray(out.user.interestCategoryCodes)) out.user.interestCategoryCodes = [];
  if (!Array.isArray(out.user.interestOrgTypeCodes)) out.user.interestOrgTypeCodes = [];
  if (!Array.isArray(out.user.interestOfferKindCodes)) out.user.interestOfferKindCodes = [];
  if (!Array.isArray(out.user.interestOfferFormatCodes)) out.user.interestOfferFormatCodes = [];
  if (!out.user.interestBlocks || typeof out.user.interestBlocks !== "object") out.user.interestBlocks = {};
  if (!Array.isArray(out.user.interestIntents)) out.user.interestIntents = [];
  if (!Array.isArray(out.user.offers)) out.user.offers = base.user.offers;
  else {
    const baseOffMap = new Map(base.user.offers.map(x => [x.id, x]));
    out.user.offers = out.user.offers.map(o => {
      const b = baseOffMap.get(o.id);
      if (!b) return o;
      const m = { ...(b.media || {}), ...(o.media || {}) };
      if (!m.photo && b.media && b.media.photo) m.photo = b.media.photo;
      if (m.photo) m.photo = normImg(m.photo);
      const rb = (o.rsoBenefit && o.rsoBenefit.enabled)
        ? { ...o.rsoBenefit, scope: "AUTH", badge: String(o.rsoBenefit.badge || "").replace(/членов РСО|участников РСО/gi, "пользователей РСО"), text: String(o.rsoBenefit.text || "").replace(/членов РСО|участников РСО/gi, "пользователей РСО") }
        : (b.rsoBenefit || o.rsoBenefit);
      const merged = { ...b, ...o, media: m, rsoBenefit: rb };
      if (merged.kind === "expert_offer") { merged.kind = "service_product"; merged.offerFormatCode = "service_product_service"; merged.format = "Работы или услуги"; }
      if (merged.id === "o7") {
        if (!merged.status || merged.status === "HIDDEN" || merged.status === "DELETED" || merged.status === "DRAFT") merged.status = "APPROVED";
        if (!merged.deadline || (window.RSO_RULES && RSO_RULES.isDateExpired(merged.deadline))) merged.deadline = b.deadline || "2027-12-31";
        merged.suspended = false;
      }
      return merged;
    });
    for (const bo of base.user.offers) {
      if (!out.user.offers.some(o => o.id === bo.id)) out.user.offers.push(bo);
    }
  }
  out.user.avatarData = normImg(out.user.avatarData) || base.user.avatarData;
  out.user.coverImg = normImg(out.user.coverImg) || base.user.coverImg;
  if (!Array.isArray(out.user.publicInterests) || !out.user.publicInterests.length) out.user.publicInterests = base.user.publicInterests;
  if (!Array.isArray(out.user.requests)) out.user.requests = base.user.requests;
  else {
    const baseReqMap = new Map(base.user.requests.map(x => [x.id, x]));
    out.user.requests = out.user.requests.map(r => {
      const b = baseReqMap.get(r.id);
      if (!b) return r;
      return { ...r, shortDesc: r.shortDesc != null ? r.shortDesc : (b.shortDesc || "") };
    });
    for (const br of base.user.requests) {
      if (!out.user.requests.some(r => r.id === br.id)) out.user.requests.push(br);
    }
  }
  if (!Array.isArray(out.user.companies)) out.user.companies = base.user.companies;
  if (!Array.isArray(out.user.reviews)) out.user.reviews = base.user.reviews;
  if (!Array.isArray(out.user.audit)) out.user.audit = base.user.audit;
  if (!Array.isArray(out.companies)) out.companies = base.companies;
  else {
    const baseCoMap = new Map(base.companies.map(c => [c.id, c]));
    out.companies = out.companies.map(c => {
      const b = baseCoMap.get(c.id);
      if (!b) return c;
      const gal = (Array.isArray(c.gallery) && c.gallery.length && c.gallery.some(g => g.img)) ? c.gallery.map(g => g.img ? { ...g, img: normImg(g.img) } : g) : b.gallery;
      const nws = (Array.isArray(c.news) && c.news.length && c.news.some(n => n.img)) ? c.news.map(n => n.img ? { ...n, img: normImg(n.img) } : n) : b.news;
      return { ...b, ...c, coverImg: normImg(c.coverImg) || b.coverImg, audience: (c.audience && c.audience.length) ? c.audience : b.audience, gallery: gal, news: nws, reviews: (c.reviews && c.reviews.length) ? c.reviews : b.reviews };
    });
    for (const bc of base.companies) {
      if (!out.companies.some(c => c.id === bc.id)) out.companies.push(bc);
    }
  }
  if (!Array.isArray(out.deletedOrgIds)) out.deletedOrgIds = [];
  if (!Array.isArray(out.otherUsers)) out.otherUsers = base.otherUsers;
  else {
    const baseUMap = new Map(base.otherUsers.map(u => [u.id, u]));
    out.otherUsers = out.otherUsers.map(u => {
      const b = baseUMap.get(u.id);
      return b ? { ...b, ...u, avatarData: normImg(u.avatarData) || b.avatarData, coverImg: normImg(u.coverImg) || b.coverImg } : { ...u, avatarData: normImg(u.avatarData), coverImg: normImg(u.coverImg) };
    });
    for (const bu of base.otherUsers) {
      if (!out.otherUsers.some(u => u.id === bu.id)) out.otherUsers.push(bu);
    }
  }
  if (!Array.isArray(out.responses)) out.responses = base.responses;
  if (!Array.isArray(out.inquiries)) out.inquiries = base.inquiries;
  if (!Array.isArray(out.notifications)) out.notifications = base.notifications;
  if (!Array.isArray(out.moderationDecisions)) out.moderationDecisions = [];
  out.featureFlags = { ...base.featureFlags, ...(saved.featureFlags || {}) };
  return out;
}



function mapLegacyListToD04(dict, list, report, ctxLabel) {

  const R = (typeof window !== "undefined" && window.RSO_D04) ? window.RSO_D04 : null;

  const out = [];

  const arr = Array.isArray(list) ? list : [];

  for (const raw of arr) {

    const val = String(raw || "").trim();

    if (!val) continue;

    if (val === "Все виды спорта" && dict === "Sport") { out.push("ALL"); continue; }

    const code = R ? R.codeOf(dict, val) : "";

    if (code) {

      if (!out.includes(code)) out.push(code);

      report.mapped.push({ ctx: ctxLabel, dict, from: val, to: code });

    } else {

      report.review.push({ ctx: ctxLabel, dict, from: val, reason: "Неоднозначное или устаревшее значение — сохранено на сверку без автоподмены" });

    }

  }

  return out;

}



function migrateLegacyToD04(saved, sourceKey) {

  const report = {

    sourceKey,

    migratedAt: nowStamp(),

    schemaFrom: saved.schemaVersion || 9,

    schemaTo: SCHEMA_VERSION,

    mapped: [],

    review: [],

    transferred: [],

    unrecognized: []

  };

  const copy = JSON.parse(JSON.stringify(saved));
  if (window.RSO_D04) RSO_D04.normalizeRoles(copy);

  copy.schemaVersion = SCHEMA_VERSION;

  if (copy.user) {

    // Industries optional 0-5 equal, never auto-assign primary or copy from employer

    if (!Array.isArray(copy.user.categoryCodes)) {

      copy.user.categoryCodes = mapLegacyListToD04("Category", copy.user.niches, report, "user.niches").slice(0, 5);

    }

    if (!Array.isArray(copy.user.specializationCodes)) {

      copy.user.specializationCodes = mapLegacyListToD04("Specialization", copy.user.specs, report, "user.specs").slice(0, 5);

    }

    // Map contextCodes -> directionCodes

    if (!Array.isArray(copy.user.directionCodes) && Array.isArray(copy.user.contextCodes)) {

      copy.user.directionCodes = [...new Set(copy.user.contextCodes)];

      report.transferred.push({ ctx: "user.contextCodes -> directionCodes", count: copy.user.directionCodes.length });

    }

    if (!Array.isArray(copy.user.directionCodes)) copy.user.directionCodes = [];

    // Sport scope mutual exclusion

    if (!copy.user.sportScope) {

      const sCodes = mapLegacyListToD04("Sport", copy.user.sports, report, "user.sports");

      if (sCodes.includes("ALL")) {

        copy.user.sportScope = "ALL";

        copy.user.sportCodes = [];

        if (sCodes.length > 1) report.review.push({ ctx: "user.sports", dict: "Sport", from: copy.user.sports.join(", "), reason: "Одновременно выбрано «Все виды спорта» и конкретные дисциплины — оставлен режим ALL" });

      } else {

        copy.user.sportScope = sCodes.length ? "SELECTED" : "UNSPECIFIED";

        copy.user.sportCodes = sCodes.slice(0, 15);

      }

    }

    // NEVER auto-fill private interests from legacy goals or categories!

    if (!Array.isArray(copy.user.interestCategoryCodes)) copy.user.interestCategoryCodes = [];

    if (!Array.isArray(copy.user.interestOrgTypeCodes)) copy.user.interestOrgTypeCodes = [];

  }

  if (Array.isArray(copy.companies)) {

    copy.companies.forEach(c => {
      if ((c.specializationCodes||[]).length || (c.specs||[]).length) {
        c.legacySpecializations = [...(c.specializationCodes||[]), ...(c.specs||[])];
        delete c.specializationCodes; delete c.specs;
      }
      if (!Array.isArray(c.categoryCodes)) {

        const rawCategories = [c.niche,...(c.niches||[]),...(c.segments||[])].filter(Boolean);
        const all = [...new Set(mapLegacyListToD04("Category",rawCategories,report,"company:"+c.id+".niches"))];
        c.legacyCategories ??= rawCategories;
        if (all.length>5) report.review.push({ctx:"company:"+c.id,from:rawCategories,reason:"Выберите до пяти позиций без автоматического усечения"});
        c.categoryCodes = all.length>5?[]:all;
        c.niches = c.categoryCodes.map(k=>RSO_D04.nameOf("Category",k));

      }

      if (!c.orgTypeCode && c.orgType) {

        const R = (typeof window !== "undefined" && window.RSO_D04) ? window.RSO_D04 : null;

        const mapped = R ? R.codeOf("OrgType", c.orgType) : "";

        if (mapped) { c.orgTypeCode = mapped; report.mapped.push({ ctx: "company:" + c.id + ".orgType", dict: "OrgType", from: c.orgType, to: mapped }); }

        else { report.review.push({ ctx: "company:" + c.id + ".orgType", dict: "OrgType", from: c.orgType, reason: "Тип организации требует уточнения (D04)" }); }

      }

    });

  }

  if (copy.user && Array.isArray(copy.user.requests)) {

    copy.user.requests.forEach(r => {

      if (Array.isArray(r.audience) && r.audience.length) {

        r.legacyAudienceArchived = [...r.audience];

        report.transferred.push({ ctx: "request:" + r.id + ".audience", count: r.audience.length, note: "Удалено из D04-формы запроса, сохранено в архиве" });

        delete r.audience;

      }

      delete r.audienceCodes;

    });

  }

  copy.migrationReport = report;

  return window.RSO_D04 ? RSO_D04.normalizeRoles(copy) : copy;

}



function rollbackLegacyDemo() {

  for (const k of LEGACY_KEYS) {

    try {

      if (localStorage.getItem(k)) {

        localStorage.removeItem(STORAGE_KEY);

        return { ok: true, restoredFrom: k };

      }

    } catch (e) {}

  }

  return { ok: false, msg: "Сохранённый legacy-ключ не найден." };

}


function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return hydrateState(JSON.parse(raw));
    // Non-destructive auto-migration from legacy v10/v9 WITHOUT deleting legacy keys!
    for (const k of LEGACY_KEYS) {
      const lRaw = localStorage.getItem(k);
      if (lRaw) {
        const migrated = migrateLegacyToD04(JSON.parse(lRaw), k);
        const h = hydrateState(migrated);
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(h)); } catch (e) {}
        return h;
      }
    }
  } catch (e) {}
  return defaultState();
}

const inPersonalCabinet = !!document.currentScript?.hasAttribute("data-cabinet");
let S = inPersonalCabinet ? null : loadState();

function saveState(opts) {
  const o = opts || {};
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw && o.checkVersion) {
      const disk = JSON.parse(raw);
      if (disk && typeof disk.version === "number" && disk.version > (S.version || 0)) {
        return { ok: false, conflict: true, error: "Данные обновлены в другой вкладке. Обновите страницу перед сохранением." };
      }
    }
    S.version = (S.version || 0) + 1;
    S.productServiceVersion=8; localStorage.setItem(STORAGE_KEY, JSON.stringify(S));
    if (typeof updateHeaderBadges === "function") updateHeaderBadges();
    return { ok: true };
  } catch (e) {
    const msg = "Не удалось сохранить изменения в браузере (возможно, превышен лимит хранилища).";
    if (typeof toast === "function") toast(msg);
    return { ok: false, error: msg };
  }
}

function resetDemo() {
  if (!confirm("Сбросить все изменения демо к исходному состоянию?")) return;
  try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
  S = defaultState();
  if (typeof render === "function") render();
  if (typeof toast === "function") toast("Демо сброшено к исходным данным");
}

function nowStamp() {
  const d = new Date();
  const p = n => String(n).padStart(2, "0");
  return `${p(d.getDate())}.${p(d.getMonth() + 1)}.${d.getFullYear()} ${p(d.getHours())}:${p(d.getMinutes())}`;
}
function logAudit(action, detail, actor = "Администратор") {
  S.user.audit.unshift({ ts: nowStamp(), actor, action, detail });
  saveState();
}
function pushNotification(title, body, link, kind = "SYSTEM") {
  if (!Array.isArray(S.notifications)) S.notifications = [];
  S.notifications.unshift({ id: "nt-" + Date.now() + "-" + Math.random().toString(36).slice(2, 5), kind, title, body, link, read: false, ts: nowStamp() });
  saveState();
}
function getCompanyById(id) {
  const cid = Number(id);
  if (S.deletedOrgIds && S.deletedOrgIds.includes(cid)) return null;
  const c = (S.companies || []).find(x => Number(x.id) === cid && !x.deleted);
  return c || null;
}
function getUserOrgRolesMap() {
  const map = {};
  (S.companies || []).forEach(c => {
    if (c.deleted || (S.deletedOrgIds || []).includes(c.id)) return;
    const m = (c.team || []).find(t => Number(t.userId) === Number(S.user.id) && t.active !== false);
    if (m) map[c.id] = m.role;
  });
  return map;
}
function getMyCompaniesList() {
  const roleMap = getUserOrgRolesMap();
  return (S.companies || []).filter(c => !c.deleted && !(S.deletedOrgIds || []).includes(c.id) && roleMap[c.id]).map(c => ({ ...c, myRole: roleMap[c.id] }));
}
function getPersonByHandle(handle) {
  const h = String(handle || "").trim().toLowerCase();
  if (h === String(S.user.handle || "").toLowerCase()) return { data: S.user, isMainDemo: true };
  const other = (S.otherUsers || []).find(u => String(u.handle || "").toLowerCase() === h);
  if (other) return { data: other, isMainDemo: false };
  return null;
}
function getPersonById(id) {
  const uid = Number(id);
  if (uid === Number(S.user.id)) return { data: S.user, isMainDemo: true };
  const other = (S.otherUsers || []).find(u => Number(u.id) === uid);
  if (other) return { data: other, isMainDemo: false };
  return null;
}
function recomputeRequestCount(reqId) {
  const r = (S.user.requests || []).find(x => x.id === reqId);
  if (!r) return;
  r.responsesCnt = (S.responses || []).filter(x => x.requestId === reqId && x.status !== "WITHDRAWN").length;
}

if (typeof window !== "undefined") {
  window.addEventListener("storage", ev => {
    if (ev.key === STORAGE_KEY && ev.newValue) {
      try { S = hydrateState(JSON.parse(ev.newValue)); if (typeof render === "function") render(); } catch (e) {}
    }
  });
}
