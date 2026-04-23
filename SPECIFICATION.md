# SPECIFICATION: VK Sales CRM

**Приоритет:** MVP
**Стек:** Next.js 15 + TypeScript + Tailwind + Shadcn/ui + Supabase + Recharts
**Деплой:** Vercel (не npm run dev)

---

## 1. База данных

### Таблица `managers`

```sql
CREATE TABLE managers (
  id uuid REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  name text NOT NULL,
  role text NOT NULL DEFAULT 'manager' CHECK (role IN ('manager', 'rop')),
  created_at timestamptz DEFAULT now() NOT NULL
);
```

RLS: authenticated users can SELECT all managers. Only own row for INSERT/UPDATE.

### Таблица `leads`

```sql
CREATE TABLE leads (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  vk_peer_id bigint UNIQUE NOT NULL,
  vk_name text NOT NULL,
  vk_link text NOT NULL,
  first_seen_at timestamptz DEFAULT now() NOT NULL,
  last_message_at timestamptz,
  manager_id uuid REFERENCES managers(id) ON DELETE SET NULL,
  status text NOT NULL DEFAULT 'new'
    CHECK (status IN ('new','in_work','ignore','later','bought')),
  product text,
  source text CHECK (source IN ('ad','post','referral','other')),
  rejection_reason text,
  last_contact_at timestamptz,
  next_contact_at timestamptz,
  notes text,
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL
);
```

RLS: all authenticated users can SELECT/INSERT/UPDATE. No DELETE in MVP.

Index на `vk_peer_id`, `status`, `manager_id`, `first_seen_at`.

### Таблица `weekly_reports`

```sql
CREATE TABLE weekly_reports (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  week_start date NOT NULL,
  week_end date NOT NULL,
  total_new_leads int NOT NULL DEFAULT 0,
  conversion_pct numeric(5,2) NOT NULL DEFAULT 0,
  status_breakdown jsonb NOT NULL DEFAULT '{}',
  manager_breakdown jsonb NOT NULL DEFAULT '[]',
  created_at timestamptz DEFAULT now() NOT NULL,
  UNIQUE(week_start)
);
```

RLS: all authenticated users can SELECT. INSERT/UPDATE only via service role (API route).

---

## 2. VK API синхронизация

### API Route: `POST /api/vk-sync`

**Защита:** Bearer token из `SYNC_SECRET` env var (не Supabase Auth — вызывается cron'ом).

**Алгоритм:**
1. Вызвать `messages.getConversations?group_id=VK_GROUP_ID&count=200&v=5.131`
2. Отфильтровать только `peer.type === 'user'`
3. Для новых peer_id (не в таблице leads): вызвать `users.get?user_ids=...` batch
4. Вставить новые лиды со статусом `new`
5. Для существующих: обновить `last_message_at`
6. Вернуть `{ added: N, updated: M }`

**Env vars:**
- `VK_TOKEN` — долгоживущий токен группы с правами messages
- `VK_GROUP_ID` — ID группы (без минуса)
- `SYNC_SECRET` — секрет для защиты endpoint
- `SUPABASE_SERVICE_ROLE_KEY` — для обхода RLS при записи

**Vercel Cron (vercel.json):** `{ "crons": [{ "path": "/api/vk-sync", "schedule": "0 * * * *" }] }`

---

## 3. Server Actions

### `updateLead(id, fields)`
- Поля: `manager_id`, `status`, `product`, `source`, `rejection_reason`, `last_contact_at`, `next_contact_at`, `notes`
- Проверяет auth через Supabase
- revalidatePath('/leads'), revalidatePath('/dashboard')

### `generateWeeklyReport(weekStart)`
- Агрегирует данные из `leads` за указанную неделю
- Upsert в `weekly_reports`
- Возвращает данные отчёта
- Доступно только для role='rop'

---

## 4. Страницы

### `/login` — Страница входа
- Email + password форм (Supabase Auth)
- После входа → /dashboard
- Нет layout с навигацией

### `/dashboard` — Главная (защищённая)
**Метрики текущей недели (Mon–Sun):**
- Карточки: Новых лидов / Конверсия % / В работе / Просроченных касаний
- Воронка (BarChart горизонтальный): New → In Work → Bought
- Таблица: последние 10 лидов без статуса менеджера (Новый лид)

**Компоненты:**
- `StatsCard` — число + подпись + цветной акцент
- `FunnelChart` — recharts BarChart
- `RecentLeadsTable` — 10 строк, без пагинации

### `/leads` — Управление лидами
**Фильтры:** по статусу, по менеджеру, поиск по имени/VK
**Таблица:**
| VK | Имя | Дата | Последнее сообщение | Менеджер | Статус | Действия |

- Статус меняется inline через Select (optimistic update)
- Клик на строку → открывает Sheet (Shadcn) с деталями лида
- В Sheet: полная форма редактирования (продукт, источник, причина, заметки, даты)
- Пагинация: 50 строк на страницу

**Флаг просрочки:** если `last_contact_at` < 3 дня назад И статус не `ignore`/`bought` → оранжевый индикатор

### `/leaderboard` — Рейтинг менеджеров
**Переключатель:** текущая неделя / всё время
**Таблица:**
| # | Менеджер | Новых | В работе | Куплено | Конверсия% | Просрочено |
- Строки 1–3: золото/серебро/бронза фон
- BarChart под таблицей: менеджеры vs куплено за неделю

### `/reports` — История отчётов
- Список недельных отчётов (карточки)
- Кнопка "Сформировать отчёт за прошлую неделю" (только для role='rop')
- Каждая карточка: период + метрики + разбивка по статусам + по менеджерам

---

## 5. Layout и навигация

### `app/(dashboard)/layout.tsx`
- Sidebar (десктоп) / bottom nav (мобайл)
- Ссылки: Dashboard / Лиды / Лидерборд / Отчёты
- Имя пользователя + кнопка выхода
- Middleware: если не авторизован → /login

### Middleware (`middleware.ts`)
- Проверяет Supabase сессию
- Защищает всё кроме /login и /api/vk-sync

---

## 6. Компоненты

### `StatusBadge` (`components/status-badge.tsx`)
```tsx
props: { status: 'new'|'in_work'|'ignore'|'later'|'bought' }
// Цвета:
// new → slate
// in_work → blue
// ignore → red
// later → yellow
// bought → green
```

### `StatsCard` (`components/stats-card.tsx`)
```tsx
props: { title: string; value: string|number; subtitle?: string; accent?: 'blue'|'green'|'red'|'orange' }
```

### `LeadsTable` (`components/leads-table.tsx`)
- Client component (интерактивность)
- Props: `{ leads: Lead[]; managers: Manager[] }`
- Inline статус через `updateLead` action
- Открывает `LeadSheet` при клике

### `LeadSheet` (`components/lead-sheet.tsx`)
- Shadcn Sheet (справа)
- Полная форма лида: Manager Select, Status Select, Product input, Source Select, Rejection reason, Last contact date, Next contact date, Notes textarea
- Submit → `updateLead` action

### `FunnelChart` (`components/funnel-chart.tsx`)
- Recharts BarChart горизонтальный
- Данные: new, in_work, bought (ignore/later не отображаем в воронке)

### `WeeklyReportCard` (`components/weekly-report-card.tsx`)
- Карточка с периодом, метриками, breakdown по статусам и менеджерам

---

## 7. Env Variables

```
# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# VK
VK_TOKEN=
VK_GROUP_ID=

# Cron protection
SYNC_SECRET=
```

---

## 8. Файловая структура

```
vk-sales-crm/
├── app/
│   ├── (auth)/login/page.tsx
│   ├── (dashboard)/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   ├── leads/page.tsx
│   │   ├── leaderboard/page.tsx
│   │   └── reports/page.tsx
│   ├── api/
│   │   ├── vk-sync/route.ts
│   │   └── weekly-report/route.ts
│   ├── globals.css
│   └── layout.tsx
├── components/
│   ├── ui/         (shadcn: button, card, badge, select, sheet, input, textarea, table, skeleton)
│   ├── status-badge.tsx
│   ├── stats-card.tsx
│   ├── leads-table.tsx
│   ├── lead-sheet.tsx
│   ├── funnel-chart.tsx
│   ├── leaderboard-table.tsx
│   └── weekly-report-card.tsx
├── lib/
│   ├── supabase/server.ts
│   ├── supabase/client.ts
│   ├── vk-api.ts
│   ├── actions.ts
│   └── utils.ts
├── types/
│   └── index.ts
├── supabase/migrations/
│   └── 20260422000000_initial.sql
├── middleware.ts
├── package.json
├── next.config.ts
├── tailwind.config.ts
├── tsconfig.json
├── vercel.json
└── .env.local.example
```

---

## 9. Крайние случаи

- VK API вернул ошибку → логировать в console, вернуть 500 с деталями
- `peer.type !== 'user'` (боты, чаты) → пропустить
- Лид без менеджера → отображается в таблице как "Не назначен"
- Пустая неделя (нет лидов) → FunnelChart не рендерится, показать заглушку "Нет данных за неделю"
- Просроченное касание без даты `last_contact_at` → флаг не показывается
- generateWeeklyReport для не-ROP → вернуть { error: 'Forbidden' }

---

## 10. Верификация

1. `/api/vk-sync` с правильным SYNC_SECRET → 200 + `{ added, updated }`
2. `/api/vk-sync` без токена → 401
3. Новый лид появляется в `/leads` после sync
4. Смена статуса inline → статус меняется без перезагрузки страницы
5. `/dashboard` показывает правильные метрики за текущую неделю
6. `/leaderboard` сортирует по `bought` за неделю
7. Генерация отчёта за прошлую неделю → карточка появляется в `/reports`
8. Неавторизованный пользователь → redirect на /login
