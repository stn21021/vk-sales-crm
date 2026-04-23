@AGENTS.md

---

# VK Sales CRM — Project Context

**Что это:** Веб-дашборд для РОПа фитнес-проекта — автосинхронизация VK-диалогов + статусы лидов + еженедельные отчёты
**Аудитория:** РОП + менеджеры по продажам
**Статус:** MVP

---

## Stack

- Next.js 15 (App Router) + TypeScript + Tailwind CSS
- Supabase: PostgreSQL, Auth, RLS
- Vercel: деплой (только продакшн — не `npm run dev`)
- Shadcn/ui: компоненты
- Recharts: графики (FunnelChart, BarChart)
- VK API v5.131: синхронизация входящих диалогов группы

## Структура проекта

```
app/              → страницы (App Router)
app/api/          → API Routes (vk-sync, weekly-report)
components/       → React компоненты
lib/              → утилиты, Supabase client, VK API helper
types/            → TypeScript типы
supabase/         → миграции, схема БД
.claude/agents/   → субагенты
```

## Ключевые правила

1. **Деплой:** только Vercel. Не запускать `npm run dev`, не тестировать локально.
2. **БД:** все изменения схемы — через миграции в `supabase/migrations/`.
3. **Auth:** Supabase Auth + middleware защищает все роуты кроме /login и /api/vk-sync.
4. **VK Sync:** защищён Bearer токеном из `SYNC_SECRET` env. Вызывается Vercel Cron каждый час.
5. **Типы:** TypeScript strict. Типы в `types/index.ts`.
6. **Компоненты:** Server Components по умолчанию. Client только при необходимости (`'use client'`).
7. **Стиль:** Tailwind классы, mobile-first.
8. **Env:** секреты только в `.env.local`, в коде — `process.env.VAR_NAME`.

## Суть модулей

- **Auth:** email/password через Supabase Auth, middleware на все защищённые роуты
- **VK Sync:** `lib/vk-api.ts` + `/api/vk-sync/route.ts` — hourly cron, добавляет новые лиды из VK
- **Leads:** CRUD в `lib/actions.ts`, отображение в `components/leads-table.tsx`
- **Dashboard:** агрегация за текущую неделю, воронка продаж, новые лиды
- **Leaderboard:** сравнение менеджеров по конверсии
- **Reports:** история недельных отчётов с детализацией

## Контекст данных

Ключевые таблицы: `managers`, `leads`, `weekly_reports`
RLS: включён. `leads` и `managers` читают все аутентифицированные. VK sync пишет через service role key.

## Статусы лидов (enum)

- `new` → Новый лид (badge: slate)
- `in_work` → В работе (badge: blue)
- `ignore` → Игнор (badge: red)
- `later` → Купит позже (badge: yellow)
- `bought` → Куплено (badge: green)

---

*Детали по агентам и правилам кода — в AGENTS.md*
