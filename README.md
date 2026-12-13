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

## Запуск в Docker

В корне лежит `Dockerfile`: один контейнер отдаёт и фронтенд, и API на одном порту. Внешняя база данных не нужна. Нужен только [Docker](https://docs.docker.com/get-docker/); Node.js и mise на машине не требуются.

```bash
docker build -t call-calendar .
docker run --rm -p 8080:8080 -e PORT=8080 call-calendar
```

- Приложение: http://localhost:8080 (главная, `/booking`, `/owner`).
- API: http://localhost:8080/api (например, `/api/health`; `/health` без префикса тоже работает).
- Порт контейнер берёт из переменной `PORT`; без неё слушает `3000`. Порт в `-p` должен совпадать с `PORT`.

При сборке образа цепочка TypeSpec → OpenAPI → SDK выполняется заново (`pnpm run build`), в образ попадают только собранные API и фронтенд. Сервер в контейнере раздаёт собранный фронтенд из каталога из переменной `WEB_DIST` (в образе она уже задана) и принимает API по префиксу `/api`, как прокси Vite в режиме разработки.

**Данные хранятся в памяти процесса и сбрасываются при каждом перезапуске контейнера.** Типы встреч и записи не переживают `docker restart` и новый `docker run`.

В образ не попадают секреты: приложению они не нужны, `.env` исключён через `.dockerignore`.

## Render и Render MCP

### Публичная ссылка

Приложение опубликовано на Render: **https://call-calendar-3bdi.onrender.com** (главная, `/booking` для гостя, `/owner` для владельца; API — `/api`, проверка — `/health`).

Сервис — Web Service с Docker-рантаймом из ветки `main`, бесплатный тариф, регион Frankfurt, Health Check Path `/health`, автодеплой при push в `main`. Это учебный проект без авторизации, поэтому `/owner` открыта всем.

- **Данные хранятся в памяти и сбрасываются** при каждом перезапуске и деплое сервиса. Это же происходит после «засыпания»: на бесплатном тарифе Render останавливает сервис после простоя, и первый запрос после паузы выполняется медленно, а созданные типы встреч и записи пропадают.
- Не оставляйте в приложении реальные данные гостей: любой посетитель `/owner` видит имена и контакты.

### Как это устроено на Render

[Render](https://render.com/) собирает сервис из `Dockerfile` в корне. Render сам передаёт `PORT` (по умолчанию `10000`), приложение слушает его на `0.0.0.0`, внешняя база не нужна. Health Check Path `/health` Render MCP задать не умеет, его указывают вручную: **Settings → Health Check Path** в Dashboard.

### Подключение Render MCP в OpenCode

[Render MCP](https://render.com/docs/mcp-server) — это адрес `https://mcp.render.com/mcp`, через который агент OpenCode может смотреть сервисы, логи и деплои Render. Он может менять переменные окружения и запускать деплой, поэтому подключайте его осознанно.

В проекте уже есть `opencode.jsonc` с сервером `render`. В нём **нет ключей**: заголовок берёт значение из переменной окружения `RENDER_API_KEY`, а сервер по умолчанию выключен (`disabled`). Для OpenCode используется вход по API-ключу: сервер авторизации Render не поддерживает самостоятельную регистрацию клиентов, а готовые OAuth-клиенты Render выдаёт только своим плагинам.

1. Войдите в [Render Dashboard](https://dashboard.render.com/) (или зарегистрируйтесь через [Sign up](https://dashboard.render.com/register)).
2. Откройте [Account Settings → API Keys](https://dashboard.render.com/u/settings?add-api-key) и нажмите **Create API key**. Дайте ключу имя, выберите **один workspace** и минимально нужные права. Для просмотра сервисов и логов хватит **Read only**; для создания сервиса и деплоя нужны права на запись. Ключ показывается один раз, скопируйте его.
3. Сохраните ключ в переменной окружения, а не в файле проекта. Например, добавьте в `~/.zshrc`:

   ```bash
   export RENDER_API_KEY="<ваш ключ>"
   ```

   Откройте новый терминал и полностью перезапустите OpenCode, чтобы он увидел переменную.
4. В проекте выполните `opencode mcp list`: сервер `render` должен быть в списке. Откройте в OpenCode `/mcps`, выберите `render` и подключите его. Если сервер не включается из-за `disabled`, временно поставьте в `opencode.jsonc` `"disabled": false` и **не коммитьте** это изменение.
5. Попросите агента выбрать workspace, например: «Покажи мои workspace в Render и выбери нужный».

Ограничения Render MCP: он умеет создавать web-сервисы (в том числе с Docker-рантаймом из Git-репозитория, но не из готового образа в реестре), смотреть логи и деплои и менять переменные окружения. Остальные настройки сервиса и удаление делаются в Dashboard. Чтобы Render мог собрать сервис из репозитория, подключите GitHub-аккаунт в Dashboard (**Account Settings → Git providers**).

Для создания сервиса через MCP ключу нужны права **Read & write** на Services (только просмотр даёт ошибку `forbidden`).

Не записывайте ключ в `opencode.jsonc`, `.env`, README и историю Git. Если ключ утёк, отзовите его на странице API Keys в Dashboard и создайте новый.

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

## Автотриаж GitHub Issues

Новые обращения автоматически разбирает OpenCode — workflow `.github/workflows/opencode-triage.yml`. Он запускается на событие `issues` типа `opened`, поэтому комментарии и правки уже открытого обращения новый разбор не запускают.

### Кого пропускает

Workflow не запускается, если:

- автор — бот (`type: Bot` или логин заканчивается на `[bot]`);
- автор не доверенный: `author_association` не `OWNER`, `MEMBER` или `COLLABORATOR`;
- на обращении уже есть метка `ready-for-agent`, `ready-for-human` или `wontfix` — такие задачи подготовили скиллы или они уже не требуют работы.

Пропущенный запуск виден в Actions как skipped job, а сами условия записаны в `if` job в файле workflow.

### Что делает агент

Агент читает обращение, `AGENTS.md`, `docs/agents/`, глоссарий и код приложения, проверяет, не реализовано ли уже запрошенное, и:

- при нехватке информации задаёт конкретные вопросы и ставит `needs-info`;
- при достаточной информации предлагает следующий шаг, ставит одну метку состояния и, если категория очевидна, `bug` или `enhancement`;
- не меняет код, не создаёт ветки, коммиты и pull request, не закрывает issue.

Комментарии агента начинаются с пометки, что это результат AI-триажа.

### Модель, доступы и ограничения

- **Модель:** `opencode/deepseek-v4.1-flash` (OpenCode Zen). Нужен секрет репозитория `OPENCODE_API_KEY`: **Settings → Secrets and variables → Actions → New repository secret** (или `gh secret set OPENCODE_API_KEY`). `GITHUB_TOKEN` встроенный, отдельный секрет для него не нужен.
- **Права:** только `contents: read` и `issues: write`. Токен передаётся агенту как `GITHUB_TOKEN` и `GH_TOKEN`; прав на запись в код, создание PR и деплой у него нет.
- **Тайм-аут:** `timeout-minutes: 15`. Если разбор не уложился, запуск прерывается.
- **Параллельность:** `concurrency` с группой на репозиторий и `cancel-in-progress: false` — одновременно выполняется не больше одного разбора; запуски, пришедшие во время разбора, ждут, а GitHub хранит только один ожидающий запуск на группу.

### Где смотреть результат

- **Issues → нужное обращение:** комментарий агента и выставленные метки.
- **Actions → OpenCode Triage:** логи запуска, пропуски и ошибки; пропущенный запуск отображается как skipped job.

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
