# Chapter 18: Risk Assessment & Mitigation

## 18.1 Technical Risks

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| LLM hallucinates game state | High | Critical | Simulation owns state; structured outputs only |
| LLM latency breaks pacing | Medium | High | Queue dialogue; skip/typeahead; cache templates |
| Non-deterministic replays | Medium | Medium | Seeded RNG; log all deltas |
| Token cost per session | Medium | Medium | Memory summarization; recall limits; model tiering |
| Save corruption | Low | High | Versioned schema; atomic saves |

## 18.2 Design Risks

| Risk | Mitigation |
|------|------------|
| Sessions feel boring | Scenario pressure curves; Mia-like chaos agents |
| Player feels powerless | Influence feedback; visible causality in event log |
| Characters feel inconsistent | Strong personality in prompts + decision scoring |
| Same story every run | Seed variance; autonomous randomness |
| Uncanny dialogue | Edit voice profiles; post-filter; human review samples |

## 18.3 AI Safety & Content Risks

| Risk | Mitigation |
|------|------------|
| Harmful player input | Input moderation API |
| AI generates slurs/harassment | Output moderation; block regenerate |
| Romantic content with minors | 18+ cast in v1; age gates |
| Real person harassment | ToS; no real name prompts |
| Mental health triggers | Content warnings; resource links |

## 18.4 Business Risks

| Risk | Mitigation |
|------|------------|
| Scope creep | Milestone gates; one system at a time |
| AI API price changes | Abstract provider; local model fallback research |
| Competitor clones | Engine depth + premium UX moat |
| Negative press ("AI replaces writers") | Position as simulation toy, not replacement |

## 18.5 Legal

- Privacy policy for cloud saves
- GDPR if EU players
- OpenAI/Anthropic ToS compliance
- Original character art IP ownership documented

## 18.6 Team Risks

| Risk | Mitigation |
|------|------------|
| Solo dev burnout | Strict milestones; stop points |
| Knowledge silos | TDD + modular docs |
| 100k LOC unmaintainable | 300-line file cap; ECS discipline |

## 18.7 Contingency Plans

**If LLM too slow for real-time:**  
Batch dialogue turns; show "thinking..." diegetic phone delay.

**If costs too high:**  
Smaller model for NPC-NPC talk; premium model for player-facing only.

**If emergence fails in playtest:**  
Tune formulas before adding scripted events (last resort).

## 18.8 Pre-Launch Checklist

- [ ] 100 session QA with provenance audit
- [ ] Load test save/load
- [ ] Moderation pipeline live
- [ ] Drama summary quality review
- [ ] Accessibility pass on UI
- [ ] Performance: 60fps on mid-tier laptop
