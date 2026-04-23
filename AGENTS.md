# Agent Rules

## Next.js

Используется Next.js App Router. `app/` директория, layout.tsx + page.tsx структура.
Server Actions через `"use server"` директиву.

## TypeScript

Strict mode включён. Типы в `types/index.ts`. Не использовать `any`.

## Supabase

- Клиент на сервере: `createClient()` из `lib/supabase/server.ts`
- Клиент в браузере: `createBrowserClient()` из `lib/supabase/client.ts`
- RLS политики обязательны
- VK sync использует `SUPABASE_SERVICE_ROLE_KEY` для обхода RLS

## Tailwind CSS

Mobile-first (sm: → md: → lg:). Shadcn/ui компоненты из `components/ui/`.

## Структура компонентов

```typescript
// Server Component (по умолчанию)
export default async function Page() {
  const data = await fetchData()
  return <Component data={data} />
}

// Client Component (только когда нужен state/effects)
'use client'
export function InteractiveComponent() { ... }
```

## Server Actions

```typescript
'use server'
export async function actionName(id: string, data: Partial<Lead>) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }
  // логика
}
```

## Деплой

**Только Vercel.** Никакого `npm run dev`.
