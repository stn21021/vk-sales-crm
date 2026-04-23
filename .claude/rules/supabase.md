---
globs: supabase/**/*.sql, lib/supabase/**/*.ts
---

# Supabase Rules

- Клиент на сервере: `createServerClient()` из `@supabase/ssr` через `cookies()`
- Клиент в браузере: `createBrowserClient()` из `@supabase/ssr`
- Никогда не использовать `service_role` ключ в клиентском коде
- RLS включён для всех таблиц с пользовательскими данными — без исключений
- Миграции только в `supabase/migrations/` с именем `YYYYMMDDHHMMSS_description.sql`
- Никогда не редактировать существующие миграции — только добавлять новые
- Типы генерируются командой: `supabase gen types typescript --local > types/supabase.ts`
- Поля: `uuid` (не serial), `timestamptz` (не timestamp), `text` (не varchar)
- Индексы для всех полей в WHERE и JOIN условиях
- Триггер `updated_at` через функцию `update_updated_at()`
