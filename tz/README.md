# РСО · пакет разработки пяти модулей

В работу передаются пять модулей. В каждой строке собраны экраны и ТЗ одного модуля. В начале каждого ТЗ кратко описаны назначение и порядок работы.

**В разработке, в пакет не входят** — благотворительные аукционы (ТЗ 10) и мероприятия (ТЗ 11). В общем хабе их можно посмотреть отдельно.

[Открыть хаб](https://kirillmalishevskiy.github.io/rso-preview/?v=rso61) · [Канон](RSO-CANON.md) · [Приёмка](acceptance.md) · [Как проверяли](QA.md)

| Модуль | Прототип | Основные ТЗ |
|---|---|---|
| **Справочники** | [Настройки](https://kirillmalishevskiy.github.io/rso-preview/proto/?v=rso61#/admin/settings) · [Админка](https://kirillmalishevskiy.github.io/rso-preview/proto/admin/index.html?v=rso61) | [RSO-D04](specs/RSO-D04.md) · [RSO-01-delta](specs/RSO-01-delta.md) |
| **Пользователь** | [Мои данные](https://kirillmalishevskiy.github.io/rso-preview/proto/lk/index.html?v=rso61) · [Каталог](https://kirillmalishevskiy.github.io/rso-preview/proto/?v=rso61#/people) · [Профиль](https://kirillmalishevskiy.github.io/rso-preview/proto/?v=rso61#/people/a_sokolov) | [RSO-02](specs/RSO-02.md) · [RSO-03](specs/RSO-03.md) · [RSO-07](specs/RSO-07.md) |
| **Компания** | [Мои компании](https://kirillmalishevskiy.github.io/rso-preview/proto/lk/index.html?v=rso61&tab=companies) · [Кабинет](https://kirillmalishevskiy.github.io/rso-preview/proto/lk/index.html?v=rso61&tab=company-101) · [Каталог](https://kirillmalishevskiy.github.io/rso-preview/proto/?v=rso61#/companies) · [Профиль](https://kirillmalishevskiy.github.io/rso-preview/proto/?v=rso61#/companies/101) | [RSO-04](specs/RSO-04.md) · [RSO-07](specs/RSO-07.md) |
| **Предложение** | [Список](https://kirillmalishevskiy.github.io/rso-preview/proto/lk/index.html?v=rso61&tab=offers) · [Редактор](https://kirillmalishevskiy.github.io/rso-preview/proto/lk/index.html?v=rso61&tab=offer_edit&id=o1) · [Каталог](https://kirillmalishevskiy.github.io/rso-preview/proto/?v=rso61#/offers) · [Карточка](https://kirillmalishevskiy.github.io/rso-preview/proto/?v=rso61#/offers/o7) | [RSO-05](specs/RSO-05.md) |
| **Запрос (заказ)** | [Список](https://kirillmalishevskiy.github.io/rso-preview/proto/lk/index.html?v=rso61&tab=requests) · [Редактор](https://kirillmalishevskiy.github.io/rso-preview/proto/lk/index.html?v=rso61&tab=req_edit&id=r1) · [Каталог](https://kirillmalishevskiy.github.io/rso-preview/proto/?v=rso61#/requests) · [Карточка](https://kirillmalishevskiy.github.io/rso-preview/proto/?v=rso61#/requests/r1) | [RSO-06](specs/RSO-06.md) |

## Как читать пакет

1. Сначала сверить [права, статусы и идентификаторы](specs/RSO-ROLES.md). Затем пройти редактор и публичную страницу одной и той же записи. В публичной шапке переключить «Гость», «Участник», «Владелец». Кнопка сброса в хабе удаляет локальные демоданные.
2. [ТЗ 08](specs/RSO-08.md) определяет, какие поля видны в каталоге и карточке. [ТЗ 09](specs/RSO-09.md) описывает обработку действий, ошибки и уведомления. Открытые страницы описаны в ТЗ 07–09. ТЗ 02 задаёт поля пользователя, ТЗ 03 — перенос, навигацию, удаление и вложенные окна. RSO-01-delta описывает изменения существующей админки по этому пакету.
3. «Заказ» — запрос Request, включая отклики, выбор исполнителя и результат. Обращение Inquiry из предложения не является заказом. Оплата, отдельная корзина интернет-магазина, аукционы (10), мероприятия (11) и общий раздел «Мои заявки» в эту поставку не входят. Ссылки на них сохраняются как точки интеграции.
4. Образец взаимодействия — прототип. Серверные проверки, права, журнал и транзакции определяет ТЗ. Демонстрационные переключатели не выдают прав. При расхождении укажи ссылку, роль, исходный статус, шаги и ожидаемое поведение.
5. Перед сдачей пройти [сценарии](acceptance.md), включая прямые URL, повторы, отзыв прав и перезагрузку. [Индекс снимков](screenshots/SCREENSHOTS_INDEX.md) относится к первому экрану, интерактивные состояния проверяются в браузере.

## Данные D04 v12

[JSON](data/reference.json) · [Реестр кодов](RSO-audit.md) · [Правила миграции](data/migration.json) · [Соответствия](data/transition.json) · [Покрытие старых значений](coverage.md)

15 словарей и 260 значений. Внутри девяти типов 42 условия. В предложениях восемь типов, шесть из них доступны от себя. В запросах девять типов. Не выводить исторические коды в новых формах. Состав полей и ограничения см. в [D04 §7](specs/RSO-D04.md).

Прототип и текстовая документация находятся в [репозитории](https://github.com/kirillmalishevskiy/rso-preview). Для локального просмотра открыть index.html через HTTP из корня распакованных исходников. Полная автоматическая проверка выполняется из репозитория, поскольку она сверяет в том числе две копии ТЗ 11, исключённые из архивов. Команды и границы проверки — в [QA](QA.md).
