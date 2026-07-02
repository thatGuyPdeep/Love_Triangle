# Chapter 19: Success Metrics & KPIs

## 19.1 North Star Metric

**Shareable Session Rate (SSR):**  
Percentage of completed sessions where user clicks Share OR copies drama summary.

Target: **15%** at 90 days post-launch.

## 19.2 Engagement Metrics

| Metric | Definition | Target (Vertical Slice Beta) |
|--------|------------|------------------------------|
| Session length | Time in scenario | 35–55 min median |
| Completion rate | Reach day 5 | 60% |
| Return rate D7 | Second session within 7 days | 25% |
| Messages per session | Player NL actions | 8–20 |
| Major events per session | dramaScore peaks | ≥3 |

## 19.3 Simulation Quality Metrics

| Metric | Definition | Target |
|--------|------------|--------|
| Provenance violations | Facts without source | 0 per session |
| Relationship delta without event | Ghost changes | 0 |
| LLM state mutation attempts | Blocked writes | Logged, 0 successful |
| Dialogue rejection rate | Moderation/regeneration | <5% |

## 19.4 AI Cost Metrics

| Metric | Target |
|--------|--------|
| Cost per session | <$0.50 at launch |
| LLM calls per sim tick | Minimize via batching |
| Cache hit rate (memory summaries) | >70% |

## 19.5 UX Metrics

| Metric | Target |
|--------|--------|
| Time to first influence | <3 min |
| UI frame rate | 60fps desktop |
| Input parse success | >90% valid intents |
| Accessibility audit | WCAG 2.1 AA (UI chrome) |

## 19.6 Qualitative Playtest Signals

Ask playtesters:

1. Can you retell what happened as a story?
2. Did a character surprise you in a believable way?
3. Did you feel your actions mattered?
4. Would you share this session?

Require 4/4 "yes" from ≥50% of testers before public beta.

## 19.7 Analytics Events (Privacy-Respecting)

- `session_start`, `session_end`, `day_complete`
- `player_influence`, `influence_outcome`
- `major_event_fired` (type only, no dialogue text in analytics)
- `share_clicked`, `summary_generated`
- `error_llm`, `error_sim`

No raw dialogue in analytics without opt-in.

## 19.8 Funnel

```
Landing → Install/Play → Complete onboarding → First influence
  → Complete day 1 → Complete scenario → View summary → Share
```

Optimize drop-off at first influence and summary view.

## 19.9 Post-Launch Review Cadence

- Weekly: SSR, cost per session, crash rate
- Monthly: Scenario replay distribution, character popularity
- Quarterly: Content pack performance
