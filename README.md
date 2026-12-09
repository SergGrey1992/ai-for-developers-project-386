# Календарь звонков

[![hexlet-check](https://github.com/SergGrey1992/ai-for-developers-project-386/actions/workflows/hexlet-check.yml/badge.svg)](https://github.com/SergGrey1992/ai-for-developers-project-386/actions)

Разработайте совместно с ИИ сервис для бронирования календаря

Учебный проект Хекслета: https://ru.hexlet.io/programs/ai-for-developers
Как это должно работать: https://files.hexlet.app/a/2ipc5m

## Сценарий использования

1. **Владелец создаёт тип встречи.** В интерфейсе владельца он указывает название, описание и длительность встречи. Тип сразу появляется в каталоге, который видит гость.
2. **Гость выбирает тип встречи и время.** Без регистрации гость открывает каталог, выбирает подходящий тип и видит календарь на ближайшие 14 дней. В рабочие часы владельца отображаются только свободные слоты; длительность слота равна длительности выбранного типа встречи.
3. **Гость записывается.** Он выбирает свободный слот и подтверждает запись. Занятое время исчезает из календаря, а пересечься с уже существующей встречей нельзя — в том числе при одновременных запросах.
4. **Владелец видит запись.** Новая встреча сразу появляется в списке предстоящих встреч владельца вместе с типом, датой и временем. Запись отображается среди встреч всех типов.

Сейчас реализован весь сценарий: API с каталогом типов встреч, слотами на 14 дней и записью без пересечений; web-интерфейс владельца и гостя; браузерный сценарий Playwright. Данные хранятся в памяти процесса и сбрасываются при каждом перезапуске API — база данных не используется.

## Стек

- **Монорепозиторий:** pnpm workspaces.
- **Контракт:** TypeSpec → OpenAPI 3.0.
- **SDK:** TypeScript-клиент, сгенерированный [Hey API](https://heyapi.dev/) из OpenAPI.
- **Бэкенд:** Node.js, Fastify, `@platformatic/fastify-openapi-glue` (маршруты и валидация по контракту).
- **Фронтенд:** React, Vite.
- **Проверки:** Vitest, Playwright (Chromium), oxlint, oxfmt, `tsc`.
- **Инструменты:** mise (версии Node.js и pnpm, задачи), hk (Git-хуки).

## Структура

```text
apps/
  api/                 Fastify API
  web/                 React-приложение
  e2e/                 Браузерный сценарий Playwright
packages/
  contract/            TypeSpec-контракт и сгенерированный OpenAPI
  sdk/                 Сгенерированный TypeScript SDK для web
```

Генерация идёт по цепочке:

```text
packages/contract/main.tsp
  → packages/contract/openapi/openapi.yaml
  → packages/sdk/src/generated      (fetch-клиент для web)
  → apps/api/src/generated          (типы и RouteHandlers для Fastify)
```

Сгенерированные файлы не хранятся в репозитории: их создаёт `mise run gen`. Эта же команда выполняется перед `dev`, `build` и `check`.

## Установка

Понадобятся [mise](https://mise.jdx.dev/) и Git. Версии Node.js и pnpm зафиксированы в `mise.toml`, отдельно устанавливать их не нужно.

```bash
git clone https://github.com/SergGrey1992/ai-for-developers-project-386.git
cd ai-for-developers-project-386

# Один раз: подтвердить конфигурацию проекта
mise trust

# Установить Node.js, pnpm и hk нужных версий
mise install

# Установить зависимости и Chromium для Playwright
mise run install
```

На Linux Chromium может потребовать системные библиотеки: `mise exec -- pnpm --filter @call-calendar/e2e exec playwright install-deps chromium` (в CI это отдельный шаг).

## Запуск

```bash
mise run dev
```

- Web: http://localhost:5173
- API: http://127.0.0.1:3000
- Проверка API: http://127.0.0.1:3000/health

Vite проксирует запросы с `/api` на API — это понадобится странице записи. При необходимости адрес API можно переопределить переменной окружения `VITE_API_URL`.

Перед запуском автоматически генерируются OpenAPI и TypeScript SDK.

### Сборка

```bash
mise run build
```

Собирает API в `apps/api/dist` и web в `apps/web/dist`.

Запуск собранного API:

```bash
mise exec -- pnpm --filter @call-calendar/api start
```

Предпросмотр собранного web:

```bash
mise exec -- pnpm --filter @call-calendar/web preview
```

## Проверки

Одна команда выполняет по порядку: генерацию кода, линтер, проверку форматирования, проверку типов, тесты и браузерный сценарий:

```bash
mise run check
```

Скрытых отдельных команд нет: то, что запускает `check`, запускают и CI, и pre-push.

Отдельные задачи:

```bash
mise run gen        # TypeSpec → OpenAPI → SDK
mise run lint       # oxlint + oxfmt --check
mise run typecheck  # tsc --noEmit во всех пакетах
mise run test       # Vitest: домен, API, прямые HTTP-запросы, UI
mise run test:e2e   # Playwright: настоящие API и web в Chromium
```

### Браузерный сценарий (Playwright)

Сценарий `apps/e2e` запускает настоящие API (порт 3100) и web (порт 5180) и проходит в Chromium путь «владелец создаёт тип → гость записывается → владелец видит встречу». Порты отличаются от `mise run dev` (3000 и 5173), поэтому сценарий не мешает запущенной разработке и pre-push. Chromium ставит `mise run install` (отдельно: `pnpm --filter @call-calendar/e2e run install:browser`). Сценарий входит в `mise run check`.

## Git-хуки и CI

- `hk` устанавливает `pre-commit` (линтер и форматтер для изменённых файлов) и `pre-push` (`mise run check`). Установить хуки: `mise exec -- hk install`.
- GitHub Actions запускает `mise run install` и `mise run check` (включая e2e; перед ними ставятся системные зависимости Chromium) на каждый push и pull request — см. `.github/workflows/ci.yml`.

## Релизы

Релизы автоматизирует [release-please](https://github.com/googleapis/release-please) — см. `.github/workflows/release-please.yml`. Workflow запускается на push в `main` и:

1. разбирает Conventional Commits после первого функционального среза (#8; коммит перед ним зафиксирован в `release-please-config.json` через `bootstrap-sha`);
2. открывает или обновляет release PR с новой версией, `CHANGELOG.md` и `.release-please-manifest.json`;
3. после merge release PR создаёт тег `vX.Y.Z` и GitHub Release.

Деплоя и публикации пакетов в процессе нет. Первая версия — `0.1.0`; до появления функционального среза release PR не создаётся. Пока версия ниже `1.0.0`, ломающие изменения повышают минорную версию, а не мажорную.

В changelog попадают коммиты Conventional Commits:

- `feat:` — новый функционал, повышает минорную версию;
- `fix:` — исправление, повышает патч-версию;
- `perf:` и `revert:` — соответствующие разделы changelog;
- `!` в типе (`feat!:`, `fix!:`) или футер `BREAKING CHANGE:` — ломающее изменение, повышает мажорную версию (до `1.0.0` — минорную).

Служебные типы (`chore:`, `docs:`, `test:`, `ci:`, `refactor:`, `style:`, `build:`) в changelog не попадают, если не помечены как ломающие.

Release PR создаётся от имени `GITHUB_TOKEN`, поэтому другие workflow на нём не запускаются. Чтобы release-please мог открывать PR и навешивать метки, в настройках репозитория должно быть включено **Settings → Actions → General → Allow GitHub Actions to create and approve pull requests**. Если нужно, чтобы на release PR запускались проверки, используйте отдельный Personal Access Token вместо `GITHUB_TOKEN`.

---

<details>
<summary>Автоматические тесты Хекслета</summary>

Тесты запускаются на каждый коммит. За запуск отвечает файл `.github/workflows/hexlet-check.yml` — не удаляйте и не переименовывайте ни его, ни репозиторий.

</details>

## О Хекслете

[Хекслет](https://ru.hexlet.io/) — школа программирования: авторские программы обучения с практикой, поддержкой наставников и реальными проектами, которые остаются в резюме. Этот репозиторий — один из таких проектов.
