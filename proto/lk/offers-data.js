// Shared Offer & Request constants, TZ v01 dicts, SVG media placeholders, and demo data
window.RSO_OFFER_CFG = {
  KEY: "rso_unified_proto_v4",
  USER_KINDS: ["expert_offer", "sponsor_inventory", "project_initiative"],
  ORG_KINDS: ["service_product", "sponsor_inventory", "project_initiative", "expert_offer", "investment_deal", "franchise"],
  KIND_META: {
    expert_offer: { lbl: "Экспертиза", badge: "b-info", color: "#2563eb", tint: "#eff6ff", svg: "<path d='M12 14a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v5a3 3 0 0 0 3 3Z'/><path d='M19 11a7 7 0 0 1-14 0M12 18v3'/>" },
    sponsor_inventory: { lbl: "Спонсорство", badge: "b-err", color: "#e31e24", tint: "#fef2f2", svg: "<path d='M3 11v2a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1Z'/><path d='M15 9a5 5 0 0 1 0 6M18 6a9 9 0 0 1 0 12'/>" },
    project_initiative: { lbl: "Проект / НКО", badge: "b-ok", color: "#059669", tint: "#ecfdf5", svg: "<path d='M12 21s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.5-7 10-7 10Z'/>" },
    service_product: { lbl: "Услуга / IT", badge: "b-info", color: "#12367c", tint: "#eef2ff", svg: "<rect x='3' y='4' width='18' height='14' rx='2'/><path d='M8 21h8M12 18v3'/>" },
    investment_deal: { lbl: "Инвестиции", badge: "b-warn", color: "#b45309", tint: "#fffbeb", svg: "<path d='M4 19h16M7 15l4-4 3 3 5-6'/>" },
    franchise: { lbl: "Франшиза", badge: "b-info", color: "#7c3aed", tint: "#f5f3ff", svg: "<rect x='3' y='3' width='7' height='7' rx='1'/><rect x='14' y='3' width='7' height='7' rx='1'/><rect x='14' y='14' width='7' height='7' rx='1'/><path d='M10 6.5h4M17.5 10v4'/>" }
  },
  FORMATS: {
    service_product: ["Услуга", "Товар / оборудование", "ПО / SaaS", "Аренда (площадка / техника)", "Обучение / курс", "Комплексное решение"],
    sponsor_inventory: ["Титульное / генеральное партнёрство", "Интеграция на мероприятии", "Форма и экипировка", "LED / баннеры / поверхности", "Нейминг", "Цифровой / соцсети / медиа", "Амбассадор / участие звезды", "Спецпроект / активация"],
    project_initiative: ["Грант / финансирование", "КСО / спонсорство", "Товарная / бартерная помощь", "Инфоподдержка", "Волонтёрство / участие людей"],
    expert_offer: ["Выступление / спикер", "Консалтинг / аудит", "Мастер-класс / тренинг", "Менторство / наставничество", "Комментарий для СМИ", "Проектная работа"],
    investment_deal: ["Долевое участие (Equity)", "Займ / финансирование", "ГЧП / концессия", "Совместное предприятие (JV)", "Продажа бизнеса / актива"],
    franchise: ["Мастер-франшиза", "Региональная / моно-точка", "Сублицензия / партнёрский филиал", "Спортшкола / секция под брендом"]
  },
  AUDIENCES: ["Клубы и лиги", "Федерации и ассоциации", "Госорганы и учреждения", "Объекты и фитнес", "Бизнес / бренды / спонсоры", "Детско-юношеский спорт и школы", "Частные лица / болельщики (B2C)"],
  RESTRICTIONS: ["Без ограничений", "Алкоголь", "Табак / вейпы", "Беттинг / букмекеры", "Крипта / 18+"],
  REQ_TYPES: {
    procurement_rfq: { lbl: "Закупка / тендер", badge: "b-info" },
    sponsorship_brief: { lbl: "Бриф бренда", badge: "b-err" },
    grant_call: { lbl: "Грант / конкурс", badge: "b-ok" },
    job_vacancy: { lbl: "Вакансия / поиск эксперта", badge: "b-warn" },
    investor_mandate: { lbl: "Инвест-запрос", badge: "b-info" }
  },
  DEFAULT_OFFERS: [
    { id: "o1", ownerType: "USER", ownerOrgId: null, ownerOrgName: "", kind: "expert_offer", format: "Консалтинг / аудит", title: "Аудит коммерциализации спортивного объекта или лиги", desc: "Разбор билетной воронки, спонсорских пакетов, загрузки площадок и план роста выручки на 12 месяцев.", price: "от 150 000 ₽", mode: "РФ и СНГ", kpiText: "+28% выручка", segments: ["Управление и эксплуатация объектов", "Консалтинг и аудит"], specs: ["Спонсорство и фандрайзинг", "Консалтинг и стратегия"], audience: ["Клубы и лиги", "Объекты и фитнес"], restrictions: ["Без ограничений"], media: { photo: "", videoUrl: "https://rutube.ru/video/demo-audit", docName: "Кейс_коммерциализация_арен.pdf", docSize: "2.4 МБ" }, status: "APPROVED", createdAt: "10.12.2026", rejectReason: "", deletedAt: "" },
    { id: "o2", ownerType: "USER", ownerOrgId: null, ownerOrgName: "", kind: "sponsor_inventory", format: "Интеграция на мероприятии", title: "Партнёрские слоты на форумах «СпортБизнес 2027»", desc: "Брендирование деловой зоны, доступ к ЛПР клубов и арен, нативные кейсы и упоминания в каналах.", price: "от 250 000 ₽", mode: "Москва / регионы", kpiText: "1 200+ B2B · 45 тыс. TG", segments: ["Маркетинг, реклама и спонсорство", "Мероприятия и соревнования"], specs: ["Организация мероприятий (Event)"], audience: ["Бизнес / бренды / спонсоры"], restrictions: ["Алкоголь", "Табак / вейпы"], media: { photo: "", videoUrl: "", docName: "Медиакит_СпортБизнес_2027.pdf", docSize: "4.1 МБ" }, status: "APPROVED", createdAt: "12.12.2026", rejectReason: "", deletedAt: "" },
    { id: "o3", ownerType: "USER", ownerOrgId: null, ownerOrgName: "", kind: "project_initiative", format: "КСО / спонсорство", title: "Школьная программа «Открытый лёд» — поиск партнёров", desc: "Инициатива для 6 региональных спортшкол: ищем бренды и фонды на форму и мастер-классы с тренерами.", price: "бартер / КСО", mode: "6 регионов РФ", kpiText: "320 детей", segments: ["Образование и обучение"], specs: ["Спонсорство и фандрайзинг"], audience: ["Детско-юношеский спорт и школы", "Бизнес / бренды / спонсоры"], restrictions: ["Без ограничений"], media: { photo: "", videoUrl: "https://vk.com/video-demo-ice", docName: "", docSize: "" }, status: "PENDING_REVIEW", createdAt: "23.12.2026", rejectReason: "", deletedAt: "" },
    { id: "o4", ownerType: "ORG", ownerOrgId: 101, ownerOrgName: "Арена Про", kind: "sponsor_inventory", format: "LED / баннеры / поверхности", title: "Годовой спонсорский пакет ледовой арены «Арена Про»", desc: "Размещение на бортах, LED-кубе, билетной системе и совместные B2C-активации на 48 матчах сезона.", price: "от 1 200 000 ₽", mode: "Москва", kpiText: "180 тыс. зрителей", segments: ["Управление и эксплуатация объектов", "Маркетинг, реклама и спонсорство"], specs: ["Развитие бизнеса и партнёрств"], audience: ["Бизнес / бренды / спонсоры"], restrictions: ["Табак / вейпы"], media: { photo: "", videoUrl: "", docName: "Пакет_АренаПро_2027.pptx", docSize: "8.7 МБ" }, status: "APPROVED", createdAt: "14.12.2026", rejectReason: "", deletedAt: "" },
    { id: "o5", ownerType: "ORG", ownerOrgId: 102, ownerOrgName: "СпортТех Сенсор", kind: "service_product", format: "ПО / SaaS", title: "Пилот системы трекинга и телеметрии для клубов", desc: "Подключение датчиков нагрузки, аналитика травматизма и дашборды для тренерского штаба под ключ.", price: "от 90 000 ₽/мес", mode: "РФ и СНГ", kpiText: "Запуск 14 дней", segments: ["Спортивные технологии и IT"], specs: ["IT, разработка и продукт", "Спортивная аналитика"], audience: ["Клубы и лиги", "Федерации и ассоциации", "Детско-юношеский спорт и школы"], restrictions: ["Без ограничений"], media: { photo: "", videoUrl: "", docName: "Техспецификация_SaaS.pdf", docSize: "1.9 МБ" }, status: "HIDDEN", createdAt: "20.12.2026", rejectReason: "", deletedAt: "" },
    { id: "o6", ownerType: "USER", ownerOrgId: null, ownerOrgName: "", kind: "expert_offer", format: "Мастер-класс / тренинг", title: "Закрытый воркшоп по продажам абонементов (архив)", desc: "Программа прошлого сезона — удалена пользователем.", price: "от 60 000 ₽", mode: "Онлайн", kpiText: "", segments: ["Образование и обучение"], specs: ["Продажи и работа с клиентами"], audience: ["Объекты и фитнес"], restrictions: ["Без ограничений"], media: { photo: "", videoUrl: "", docName: "", docSize: "" }, status: "DELETED", createdAt: "01.11.2026", rejectReason: "", deletedAt: "18.12.2026" }
  ],
  DEFAULT_REQUESTS: [
    { id: "r1", ownerType: "ORG", ownerOrgName: "Арена Про", reqType: "procurement_rfq", title: "Подрядчик на модернизацию LED-бортов (240 пог. м)", budget: "до 6 500 000 ₽", deadline: "до 20.01.2027", status: "OPEN", note: "Существует на платформе в разделе «Запросы и тендеры» (/admin/procurements)" },
    { id: "r2", ownerType: "USER", ownerOrgName: "", reqType: "job_vacancy", title: "Ищу PR-директора / спикера по спонсорству на проект", budget: "по договорённости", deadline: "до 15.01.2027", status: "OPEN", note: "Зеркальный тип Request к expert_offer" }
  ]
};
