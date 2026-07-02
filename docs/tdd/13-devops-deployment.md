# TDD Chapter 13: DevOps & Deployment

## 13.1 Branch Strategy

```
main          → production
develop       → integration
feature/*     → PR to develop
release/*     → staging
```

## 13.2 Environments

| Env | URL | Purpose |
|-----|-----|---------|
| Local | localhost:5173 | Dev |
| Preview | vercel preview | PR review |
| Staging | staging.projectchimera.app | QA |
| Production | app.projectchimera.app | Live |

## 13.3 Release Process

1. Feature complete on `develop`
2. Cut `release/x.y.z`
3. QA on staging
4. Merge to `main` → auto deploy
5. Tag semver

## 13.4 Feature Flags

```typescript
interface FeatureFlags {
  dramaSummaryVideo: boolean;
  innerMonologue: boolean;
  cloudSaves: boolean;
}
```

Loaded from env or remote config.

## 13.5 Database Migrations

Supabase CLI:

```bash
supabase migration new add_saves_table
supabase db push
```

Migrations reviewed in PR.

## 13.6 Rollback

Vercel instant rollback to previous deployment.

DB migrations require forward-fix — no destructive migrations without backup.

## 13.7 Logging Standards

```typescript
logger.info('tick_complete', { tick, durationMs, systemCount });
logger.error('llm_parse_failed', { callSite, error, retryCount });
```

Structured JSON logs — no PII.

## 13.8 Documentation in Repo

- `docs/` preproduction
- `README.md` setup instructions (created M0)
- ADRs in `docs/adr/` for major decisions (optional)

## 13.9 Local Dev Setup (M0 Deliverable)

```bash
pnpm install
cp .env.example .env.local
pnpm dev
pnpm test
```

## 13.10 Production Checklist

- [ ] Env vars set on Vercel/Supabase
- [ ] RLS policies enabled
- [ ] Sentry DSN configured
- [ ] Rate limits active
- [ ] Error boundary in React root

---

**End of Technical Design Document v1.0**
