# Отчёт о сухом прогоне переноса · редакция 11

Проверено без изменения реальных данных (по `data/reference.json`, `data/migration.json`, `data/transition.json`).

- Действующий реестр: **15** справочников, **260** значений, **34** условия внутри `PublicationType`.
- `data/migration.json`: **248** записей (авто-сопоставление `map` — **174**, ручная проверка `review` — **66**, прочие — **8**).
- `data/transition.json`: **752** записей (дельта `D04-v11` — **30**).
- Активных ссылок на удалённый `OfferFormat.*` в `target`: **0**.
- Неоднозначные старые записи (`expert_offer_advisory`, `expert_offer_mentoring`, «Табло и системы хронометража», «Курсы и обучение специалистов») сохраняются в `legacyCondition` / `legacyConditionCode` / `legacyCategories` с флагами `needsTypeReview` / `needsCategoryReview` и требуют ручного уточнения.
