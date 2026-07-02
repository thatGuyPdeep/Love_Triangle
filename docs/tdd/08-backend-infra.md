# TDD Chapter 8: Backend & Infrastructure

## 8.1 Supabase Services Used

| Service | Purpose |
|---------|---------|
| **Auth** | Anonymous + email login |
| **PostgreSQL** | Cloud saves, analytics aggregates |
| **Edge Functions** | LLM proxy, moderation, drama summary |
| **Storage** | Share card images (optional) |
| **Realtime** | Future spectator mode |

## 8.2 Database Schema (Initial)

```sql
-- saves
create table saves (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null,
  scenario_id text not null,
  slot int not null default 0,
  schema_version text not null,
  world_state jsonb not null,
  drama_score float,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique(user_id, scenario_id, slot)
);

-- session_analytics (privacy-minimal)
create table session_analytics (
  id uuid primary key default gen_random_uuid(),
  user_id uuid,
  scenario_id text,
  duration_sec int,
  days_completed int,
  major_event_count int,
  shared boolean default false,
  created_at timestamptz default now()
);

-- llm_usage_log
create table llm_usage_log (
  id uuid primary key default gen_random_uuid(),
  user_id uuid,
  call_site text,
  tokens_in int,
  tokens_out int,
  model text,
  created_at timestamptz default now()
);
```

Row Level Security: users access own rows only.

## 8.3 Edge Functions

| Function | Route | Auth |
|----------|-------|------|
| `llm-complete` | POST | JWT required |
| `moderate-text` | POST | JWT |
| `generate-story-card` | POST | JWT |
| `save-sync` | POST | JWT |

Rate limit: 60 LLM calls/min/user via Redis or Supabase counter.

## 8.4 Client-Only Mode

Full simulation runnable offline/local without auth for dev and demo.

Cloud features degrade gracefully.

## 8.5 Environment Variables

```
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY= (edge only)
OPENAI_API_KEY= (edge only)
ANTHROPIC_API_KEY= (edge only)
```

## 8.6 Deployment

| Target | Platform |
|--------|----------|
| Frontend | Vercel |
| Edge Functions | Supabase |
| DB | Supabase hosted Postgres |

Preview deployments per PR.

## 8.7 CI Pipeline (GitHub Actions)

```yaml
# on pull_request
- lint (eslint)
- typecheck (tsc)
- unit tests (vitest)
- build (vite)
# optional nightly
- e2e (playwright)
- llm integration
```

## 8.8 Monitoring

- Sentry for client errors
- Supabase logs for edge functions
- Custom dashboard: LLM cost per DAU

## 8.9 Backup

Supabase automated backups + weekly export of scenario configs to repo.

## 8.10 Future: Dedicated Server

If multiplayer spectator or authoritative server needed:

- Migrate simulation to Node worker
- Client becomes thin viewer

Not in vertical slice scope.
