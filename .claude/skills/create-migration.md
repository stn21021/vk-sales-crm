# Skill: create-migration

Используй этот skill для создания новой миграции базы данных Supabase.

## Workflow

1. Определи имя файла: `supabase/migrations/$(date +%Y%m%d%H%M%S)_[описание].sql`
2. Напиши SQL по шаблону ниже
3. Проверь: идемпотентность, RLS, индексы
4. Обнови типы: `supabase gen types typescript --local > types/supabase.ts`

## Шаблон миграции

```sql
-- [Описание что делает миграция]
-- Создано: [дата]

-- 1. Новые таблицы
CREATE TABLE IF NOT EXISTS table_name (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  -- поля
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL
);

-- 2. Индексы
CREATE INDEX IF NOT EXISTS idx_table_user_id ON table_name(user_id);

-- 3. RLS
ALTER TABLE table_name ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own [records]"
  ON table_name FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- 4. Триггер updated_at (если нужен)
-- Функция create_updated_at() должна существовать в БД
CREATE TRIGGER set_updated_at
  BEFORE UPDATE ON table_name
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
```

## Правила

- `CREATE TABLE IF NOT EXISTS` — идемпотентность
- `CREATE INDEX IF NOT EXISTS` — идемпотентность
- `CREATE POLICY IF NOT EXISTS` — начиная с Postgres 16, иначе `DO $$ BEGIN ... EXCEPTION WHEN duplicate_object THEN null; END $$`
- Только `uuid` PK с `gen_random_uuid()` — никакого `serial` или `bigserial`
- Всегда `timestamptz`, никогда `timestamp`
- RLS обязателен для таблиц с `user_id`
