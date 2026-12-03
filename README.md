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

Сейчас в проекте есть только каркас: API с `GET /health` и страница, которая проверяет доступность API. Каталог типов встреч, календарь и бронирование появятся на следующих шагах.

## Стек

- **Монорепозиторий:** pnpm workspaces.
- **Контракт:** TypeSpec → OpenAPI 3.0.
- **SDK:** TypeScript-клиент, сгенерированный [Hey API](https://heyapi.dev/) из OpenAPI.
- **Бэкенд:** Node.js, Fastify, `@platformatic/fastify-openapi-glue` (маршруты и валидация по контракту).
- **Фронтенд:** React, Vite.
- **Проверки:** Vitest, oxlint, oxfmt, `tsc`.
- **Инструменты:** mise (версии Node.js и pnpm, задачи), hk (Git-хуки).

## Структура

```text
apps/
  api/                 Fastify API
  web/                 React-приложение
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

# Установить зависимости
mise run install
```

## Запуск

```bash
mise run dev
```

- Web: http://localhost:5173
- API: http://127.0.0.1:3000
- Проверка API: http://127.0.0.1:3000/health

Vite проксирует запросы с `/api` на API, поэтому страница обращается к `/api/health`. При необходимости адрес API можно переопределить переменной окружения `VITE_API_URL`.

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

Одна команда запускает линтер, проверку форматирования, проверку типов и тесты:

```bash
mise run check
```

Отдельные задачи:

```bash
mise run lint       # oxlint + oxfmt --check
mise run typecheck  # tsc --noEmit во всех пакетах
mise run test       # Vitest
mise run gen        # TypeSpec → OpenAPI → SDK
```

## Git-хуки и CI

- `hk` устанавливает `pre-commit` (линтер и форматтер для изменённых файлов) и `pre-push` (`mise run check`). Установить хуки: `mise exec -- hk install`.
- GitHub Actions запускает `mise run check` на каждый push и pull request — см. `.github/workflows/ci.yml`.

---

<details>
<summary>Автоматические тесты Хекслета</summary>

Тесты запускаются на каждый коммит. За запуск отвечает файл `.github/workflows/hexlet-check.yml` — не удаляйте и не переименовывайте ни его, ни репозиторий.

</details>

## О Хекслете

[Хекслет](https://ru.hexlet.io/) — школа программирования: авторские программы обучения с практикой, поддержкой наставников и реальными проектами, которые остаются в резюме. Этот репозиторий — один из таких проектов.
