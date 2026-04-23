# Database Schema

## managers
Профили команды (расширяет auth.users).

| Поле | Тип | Описание |
|------|-----|---------|
| id | uuid PK | = auth.users.id |
| name | text | Имя менеджера |
| role | text | `manager` или `rop` |
| created_at | timestamptz | |

RLS: SELECT — все аутентифицированные. INSERT/UPDATE — только своя строка.

## leads
VK диалоги с лидами.

| Поле | Тип | Описание |
|------|-----|---------|
| id | uuid PK | |
| vk_peer_id | bigint UNIQUE | ID пользователя VK |
| vk_name | text | Имя из VK API |
| vk_link | text | vk.com/idXXX |
| first_seen_at | timestamptz | Дата первого обнаружения скриптом |
| last_message_at | timestamptz | Обновляется при каждой синхронизации |
| manager_id | uuid FK → managers | Назначенный менеджер |
| status | text | new / in_work / ignore / later / bought |
| product | text | Название программы |
| source | text | ad / post / referral / other |
| rejection_reason | text | Свободный текст |
| last_contact_at | timestamptz | Дата последнего касания менеджера |
| next_contact_at | timestamptz | Дата следующего контакта |
| notes | text | Заметки |
| created_at / updated_at | timestamptz | |

Индексы: vk_peer_id, status, manager_id, first_seen_at DESC.
RLS: SELECT/INSERT/UPDATE — все аутентифицированные. VK sync пишет через service role.

## weekly_reports
Кэш недельных отчётов.

| Поле | Тип | Описание |
|------|-----|---------|
| id | uuid PK | |
| week_start | date UNIQUE | Начало недели (понедельник) |
| week_end | date | Конец недели (воскресенье) |
| total_new_leads | int | Новых лидов за неделю |
| conversion_pct | numeric(5,2) | % конверсии |
| status_breakdown | jsonb | `{new, in_work, ignore, later, bought}` |
| manager_breakdown | jsonb | Массив объектов по менеджерам |
| created_at | timestamptz | |

RLS: SELECT/INSERT/UPDATE — все аутентифицированные.
