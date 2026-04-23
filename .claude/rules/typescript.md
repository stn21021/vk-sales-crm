---
globs: **/*.ts, **/*.tsx
---

# TypeScript Rules

- Strict mode включён — не отключать
- Типы из Supabase: `import type { Database } from '@/types/supabase'`
- Использовать `import type` для типов (не смешивать с runtime импортами)
- Запрещено: `any`, `as unknown as`, `@ts-ignore` — найди правильный тип
- Функции с явными return types для экспортируемых функций
- Называть типы интерфейсов без префикса `I`: `User`, не `IUser`
- `type` vs `interface`: `type` для union/intersection, `interface` для объектов
- Null safety: всегда обрабатывать `null | undefined` из Supabase ответов
- Не использовать `!` (non-null assertion) без явного комментария почему безопасно
