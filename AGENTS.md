# Локальные инструкции репозитория `rso-preview`

Единый прототип и пакет ТЗ платформы РСО.
- **Онлайн-превью:** https://kirillmalishevskiy.github.io/rso-preview/ (`kirillmalishevskiy/rso-preview`, ветка `main`)
- **Постоянный локальный каталог (свой у каждого пользователя, без общих папок между A/B):**
  - Хост A (`DESKTOP-9KLFSO6\Kirill`): `C:\WORK\2. APPS\rso-preview`
  - Хост B (`kiril`): `C:\Users\kiril\rso-preview`
  - Хост B (`sv5-worker`): `C:\Users\sv5-worker\rso-preview`
  - Первичный клон/синхронизация на любом хосте: `powershell -ExecutionPolicy Bypass -File scripts\bootstrap-rso.ps1` (или `git fetch origin && git pull --rebase origin main`).
- **Адаптеры сред:** `AGENTS.md` (главный — Codex / Cursor / Antigravity), `GEMINI.md` и `CLAUDE.md` (тонкие ссылки на `AGENTS.md`).
- **Внешний регламент и словарь:** `00_PROJECT v0.7` (Google Doc `1ut36dOBedHRvorh3KGdiINJM_GX2TulqWMwBM-6Z08w`)
- **Инструкция управляющего:** `v0.6` (Google Doc `1dyfXRm8Hz7_BOtE7tTGg3Q1v0Ivk5bAQY0MEtxdSeE4`)

## 1. Карта репозитория и статусы
- `index.html` — главный хаб прототипов и ссылок (общая шапка `.proto-bar`, сброс демо `rso_unified_proto_d04_v11`).
- `proto/` — ядро платформы:
  - `proto/reference-data.js` — **SSOT справочников** (`window.RSO_D04`, синхронен с `tz/data/reference.json`: **D04-v12, 15 словарей, 260 значений, 38 условий** в `PublicationType`).
  - `proto/core-rules.js` — бизнес-правила и матрица прав (**не ослаблять ради демо**).
  - `proto/admin/index.html` (`/admin`) и `proto/#/admin/settings` — **Утверждено** (`.b-ok`).
  - `proto/lk/index.html` и публичные маршруты `proto/#/offers`, `#/requests`, `#/companies/:id`, `#/people/:handle` — **На утверждении** (`.b-warn`).
- `auction.html` (`RSO-10`) и `events.html` + `events/` (`RSO-11`), а также `?tab=applications` («Мои заявки») — **В разработке** (`.b-dev`).
- `tz/` — канонический текстовый пакет ТЗ (`RSO-CANON.md`, `RSO-audit.md`, `specs/RSO-01-delta.md .. RSO-11.md`, `specs/RSO-D04.md`, `data/*.json`, `acceptance.md`, `QA.md`, `screenshots/SCREENSHOTS_INDEX.md`). PNG-скриншоты в Git не коммитятся (`.gitignore`), хранятся в архиве на Drive.
- `scripts/verify-canon.js`, `scripts/sync-audit-md.js`, `scripts/smoke-browser.js`, `scripts/bootstrap-rso.ps1` — автопроверки канона, генерация `RSO-audit.md`, живой браузерный smoke-тест по 26 маршрутам (`1440/1024/390 px`) и мультихост-синхронизация.
- `_archive/` — исторические макеты (не изменять). Боевые домены `*.rusport.org` — строго read-only.

## 2. Правила изменений кода, UX и ТЗ
1. **Единый источник справочников (SSOT):** любые изменения словарей вносить одновременно в `proto/reference-data.js`, `tz/data/reference.json`, `tz/RSO-audit.md` и `tz/specs/RSO-D04.md`. Сразу запускать `node scripts/verify-canon.js`.
2. **Никаких «дописок в хвост» ТЗ:** при изменении логики, полей или словарей править основные разделы и таблицы `tz/specs/RSO-XX.md` и `tz/RSO-CANON.md`. Запрещено дописывать в конец файла секции «Уточнение…», противоречащие тексту выше. Файлы `tz/specs/RSO-11.md` и `events/RSO-11-Events-TZ.md` держать идентичными.
3. **Стандарты UX:**
   - *Постепенное раскрытие:* минимум элементов на первом экране; вторичные фильтры — под «Ещё фильтры / Фильтры ▾»; вторичные действия карточек — в меню `⋯`.
   - *Страницы вместо попапов для сложных форм:* формы из 4+ смысловых блоков (Offer 5 табов, Request 4 таба, Лот 5 табов, Мероприятие) — отдельные страницы с табами и переключателем `👁 Предпросмотр`.
   - *Без дублирующих страниц:* архивы и срезы (например, архив аукционов) — вкладка внутри раздела, а не отдельная страница.
   - *Защита значений `<select>` и миграции:* никогда молча не сбрасывать текущее/историческое значение записи, если его нет в активном справочнике; очистка при смене типа — только несовместимых полей после подтверждения.
   - *Границы демо vs прод:* демо-обходы делать только в UI (не ломая `core-rules.js`) и явно фиксировать в разделе «Границы демо vs продакшен» соответствующего ТЗ.
4. **Термины и роли БД (`02_TECH/04`):** роли сотрудника в компании — строго `OWNER / ADMIN / MANAGER` (`MEMBER` — роль только в `Project`); режимы просмотра публичных страниц — `Гость / Участник / Владелец`. В UI и API пишем «пользователь»; слово «человек» допустимо при пояснении сущности `User` в отличие от `Organization`.
5. **Среда и файлы:** сохранять существующие переводы строк файла (не конвертировать весь файл `CRLF ↔ LF`). В Windows PowerShell 5.1 не использовать `&&` и многострочный `node -e` со сложными кавычками — запускать скрипт из файла `_tmp_*.js` (удаляя временные файлы после работы).

## 3. Обязательный QA перед коммитом
1. Запустить `node scripts/verify-canon.js` — должен завершиться с `VERIFY_CANON_OK` (0 синтаксических ошибок JS, точное равенство `RSO_D04` и `reference.json`, все 260 кодов и 38 условий в `RSO-audit.md` и `RSO-D04.md`, 0 устаревших чисел и хвостов).
2. Запустить `node scripts/smoke-browser.js` — живой прогон в headless Chrome/Edge по всем 26 маршрутам на ширинах **`1440×900`, `1024×900`, `390×844`** + гидратация `localStorage` (`0` ошибок консоли, `scrollWidth <= innerWidth`, у всех видимых картинок `naturalWidth > 0`, живой `window.RSO_D04`).
3. **Визуальный осмотр глазами:** проверить изменённые экраны на отсутствие обрезки/полос (фото карточек строго `16:9`), наездов кнопок и нечитаемых бейджей. Генерацию новых ИИ-иллюстраций запускать строго **по 1 картинке за вызов** (против 429/503). При замене экранов обновить `?v=` против кэша и размеры в `tz/screenshots/SCREENSHOTS_INDEX.md`.

## 4. Git (параллельная работа и хосты A ↔ B) и публикация на Google Drive
- **Один writer на раздел** (`proto/lk/*`, `auction.html`, `events/*`, `tz/*`). Сетевая шара между хостами A и B — только для чтения; синхронизация кода и `tz/` — исключительно через Git.
- **Авторизация GitHub без ручного входа:**
  - Хост A (`Kirill`): `https://github.com/kirillmalishevskiy/rso-preview.git` (Credential Manager).
  - Хост B (`kiril` и `sv5-worker`): **строго через уже установленные SSH deploy-ключи на 443 порту** (`ssh://git@ssh.github.com:443/kirillmalishevskiy/rso-preview.git` + `%USERPROFILE%\.ssh\id_ed25519_rso_preview_kiril` для `kiril` или `id_ed25519_rso_preview` для `sv5-worker`). Скрипт `scripts/bootstrap-rso.ps1` настраивает `origin` и `core.sshCommand` автоматически — **никогда не проси Кирилла запускать `git push` вручную по HTTPS на Хосте B**.
- **Перед началом и перед push:** всегда `git fetch origin` и проверка `git log HEAD..origin/main --oneline`; перед пушем — `git rebase origin/main`.
- **Страховка черновиков от обрыва лимита (`wip/<тема>`):** если коммит готов локально, но публикация в `main` ждёт решения/ответов Кирилла — сразу пушить в черновую ветку `git push -u origin wip/<тема>` (GitHub Pages публикует только `main`, поэтому живой сайт не меняется, а любой другой чат на любом хосте сможет продолжить с того же коммита). После согласования — влить в `main` и удалить `wip/<тема>`.
- **Батчинг Drive (только после успешного `git push`!):** не перезаливать архивы после каждой мелкой правки. Если в текущей среде (Antigravity) подключён `gdrive`, обновлять файлы строго **in-place** (`gdrive mutate update <ID> <FILE>`) с паузой **5–10 сек** между вызовами `gdrive` (против `403 RATE_LIMIT_EXCEEDED`), не создавая дублей. Если в среде нет `gdrive` (например, Codex CLI), честно сообщить, что `git push` выполнен и требуется синхронизация Drive из среды с доступом к `gdrive`:
  - `1axE6jsoTBDIqkLgi9QNOqieIuB8HU21_` — Канон платформы (`tz/RSO-CANON.md`)
  - `1Z7JpLELqE2PiwCVj39bIhovRZiyU-DFK` — Пакет ТЗ (`RSO-specs.zip`)
  - `1ucpvquKN3KsEL2a3QUshHT6QafSBT2PE` — Исходники прототипа (`RSO-proto.zip`)
  - `1Q6-sPGfwOiS4OtQiJTGBethBUx-jW842` — Скриншоты (`RSO-screens.zip`)
  - `1NgoN7zEX2OVJT3dyVz9gVRi_GvTLts7j` — Журнал правок (`tz/FINAL_CHANGELOG_2026-12-24.md`)
  - `1wmU4-yZZyFI82n5Mav98uLXsc2MBRlK1` — `README` для разработчиков в папке `ТЗ 02`
