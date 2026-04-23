---
globs: app/**/*.tsx, app/**/*.ts, components/**/*.tsx
---

# Next.js App Router Rules

Используется Next.js App Router (не Pages Router).

- Файловая структура: `app/` директория, `layout.tsx` + `page.tsx`
- Server Components по умолчанию, `"use client"` только при необходимости (state, effects, браузерные API)
- Не использовать `getServerSideProps`, `getStaticProps`, `useRouter` из `next/router` — это Pages Router
- `redirect()` и `notFound()` из `next/navigation`
- Metadata через `export const metadata` или `export async function generateMetadata()`
- Перед написанием кода прочитай актуальную документацию: `node_modules/next/dist/docs/`
- `revalidatePath()` или `revalidateTag()` после каждой мутации данных
- Suspense boundaries для async компонентов с тяжёлыми данными
- `loading.tsx` и `error.tsx` для каждого роута с async данными
