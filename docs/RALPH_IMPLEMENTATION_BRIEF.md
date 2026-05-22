# Ralph Implementation Brief: Flushday Anonymous Flush MVP

- Status: Ready for `$ralph` handoff after pivot
- Last updated: 2026-05-14
- Scope: Build a small anonymous dump-and-flush web MVP.
- Hard boundary: Do not touch unrelated local projects.

## 1. Objective

Implement Flushday as a web app where users anonymously dump shitty events/thoughts, receive constrained “같이 욕해주기” responses, and flush their own dump through a deliberate confirmation ritual that removes it from their ownership and default public view.

## 2. Non-objectives

Do not implement:
- AI persona system.
- AI-specific badges/profiles/providers.
- user accounts/auth profiles.
- follows/followers.
- DMs.
- reposts.
- social notifications.
- therapy/coaching UX.

## 3. Recommended stack

- Next.js App Router + TypeScript.
- Tailwind CSS.
- Prisma + SQLite.
- Node test runner or Vitest.
- Playwright for e2e smoke tests.

## 4. Suggested file/module plan

```txt
app/
  page.tsx
  dump/page.tsx
  sewer/page.tsx
  dump/[id]/page.tsx
  my-bowl/page.tsx
  constipation/page.tsx
  rules/page.tsx
  moderation/page.tsx
components/
  AppShell.tsx
  AnonymousEntryCard.tsx
  DumpComposer.tsx
  DumpCard.tsx
  SewerFeed.tsx
  FeedTabs.tsx
  DumpStatusBadge.tsx
  ConstipationBoard.tsx
  ShitTalkResponseBar.tsx
  ShitTalkComposer.tsx
  FlushConfirmModal.tsx
  MyBowlList.tsx
  ToiletStatusStrip.tsx
  FlushNudgePanel.tsx
  ReportDialog.tsx
  RulesPanel.tsx
  ModerationQueue.tsx
lib/
  db.ts
  anonymousSession.ts
  safety.ts
  dumpActions.ts
  responseActions.ts
  flushActions.ts
  reportActions.ts
  feed.ts
  personalMetrics.ts
  seed.ts
prisma/
  schema.prisma
  seed.ts
tests/
  anonymous-session.test.ts
  safety.test.ts
  flush.test.ts
  response-constraints.test.ts
  e2e-smoke.spec.ts
```

## 5. Implementation phases

### Phase A — Scaffold
- Create app with TypeScript/Tailwind/Prisma/SQLite.
- Add scripts: dev, build, lint, test, db:push, db:seed.
- Implement global styles from `DESIGN.md`.

### Phase B — Data model/session
- Implement AnonymousSession, Dump, Response, FlushEvent, Report, ModerationAction, RateLimitEvent.
- Session cookie/local token.
- Session hash never displayed publicly.

### Phase C — Core dump/feed
- Landing with anonymous entry.
- Dump composer.
- Sewer feed with Hot/New/Constipation/My Bowl tabs and filters, using simple derived query rankings only.
- Constipation board showing stuck dump threads, not user identities; no view tracking required.
- Dump detail.
- My Bowl for current session’s unflushed dumps plus private weekly constipation and toilet cleanliness metrics.
- Entry/return nudge panel for stale own dumps needing flush.

### Phase D — Responses and flush ritual
- Preset shit-talk responses.
- Always-visible short free-form comment composer with safety/length checks.
- Flush button and confirmation modal.
- Flushed dump removed from My Bowl/default Sewer.
- Reduced-motion flush fallback.

### Phase E — Safety/moderation
- Keyword/rule-based safety filter.
- Report dialog for dumps/responses.
- Minimal moderation dashboard.
- Rate limiting.

### Phase F — Tests/docs/polish
- Unit tests for safety/session/flush/response constraints and the exact personal metric constants in `docs/FRONTEND_UX_PLAN.md`.
- E2E smoke: anonymous entry → first viewport composer → dump → Hot/New/Constipation tabs → response → flush → report/moderation.
- README run instructions.

## 6. Acceptance criteria

Functional:
- Fresh clone can install, migrate/seed, and run locally.
- User can enter anonymously without account/profile; session is lazy-created on first load or first write.
- Returning anonymous session sees private toilet status if prior unflushed dumps exist.
- User can create a dump with category and optional one-photo attachment.
- Dump appears in Sewer/New feed without author identity.
- Another anonymous session can add preset or short safety-filtered free-form comment.
- Owner can see dump in My Bowl and, if it remains unflushed long enough, it can appear as a constipated dump thread without identity.
- Weekly constipation index and toilet cleanliness index are computed from session-owned dumps using documented MVP constants.
- Stale own dumps appear in a private flush nudge panel on entry/return.
- Owner can flush only their own dump.
- Flush requires explicit confirmation and removes dump from My Bowl/default Sewer.
- Report works for dumps and responses.
- Moderation dashboard can hide/resolve reported content.
- Unsafe content is blocked or flagged according to `docs/PRD.md`.

UX:
- Product reads as “트위터처럼 짧게 싸고, 하수구에서 같이 욕하고, 변비 똥을 뚫어주고, 물내리는 곳”, not therapy or regular SNS.
- No profiles/follows/DMs/AI persona surfaces.
- Flush animation/ritual is the most memorable interaction.
- Mobile layout usable at 360px.
- Reduced motion respected.

Verification:
- `npm run build` passes.
- `npm run lint` passes.
- `npm test` passes.
- E2E smoke passes or is documented with command/output.
- Verify no files outside the Flushday repository were modified.

## 7. RALPLAN-DR Summary

### Principles
1. Build the dump→shit-talk→flush ritual before any general SNS features.
2. Public anonymity is essential, but abuse prevention is non-negotiable.
3. Replies should help users curse the situation and let go, not build social identity.
4. MVP excludes AI personas and identity graph.
5. Flush should feel like disowning the waste, not bookmarking a memory.

### Decision Drivers
1. User explicitly pivoted away from AI persona-heavy development.
2. User clarified empathy/comfort is off-concept; cathartic flushing is core.
3. Anonymous SNS risk requires safety constraints from the start.

### Viable Options

#### Option A — Minimal anonymous flush ritual MVP
- Pros: Small, coherent, aligned with updated concept, feasible for Ralph.
- Cons: Less conventional social retention.
- Verdict: Chosen.

#### Option B — Full anonymous SNS with profiles/follows
- Pros: Familiar engagement loops.
- Cons: Violates anonymity/forgetting goal and increases abuse/clout risk.
- Verdict: Rejected.

#### Option C — AI persona-powered cold-start SNS
- Pros: Solves empty feed.
- Cons: User explicitly removed it from current plan; large scope and off-concept.
- Verdict: Deferred/out of MVP.

## 8. Available Agent Types Roster

For `$ralph`:
- Main owner: integrate full MVP and maintain acceptance checklist.
- Architect reviewer: verify anonymity/safety/data model boundaries.
- Test/verifier lane: run build/lint/test/e2e and inspect outputs.

For `$team`:
- Worker 1 — Scaffold/data/session ownership.
- Worker 2 — Dump/feed/My Bowl/flush UI ownership.
- Worker 3 — Safety/report/moderation ownership.
- Worker 4 — Tests/docs/polish ownership.

## 9. Suggested reasoning levels

- Anonymous session/data model: high.
- Flush ownership/finality rules: high.
- Safety/moderation: high.
- UI implementation: medium.
- Final verification: high.

## 10. Verification path

1. Inspect implementation against `DESIGN.md` and `docs/PRD.md`.
2. Run install/build/lint/test.
3. Run DB seed and app smoke.
4. Verify no account/profile/follow/AI persona routes were introduced.
5. Verify first viewport composer, Hot/New/Constipation/My Bowl tabs, and constipation dump-thread behavior.
6. Verify flush ownership and report/moderation behavior.
7. Verify no files outside flushday repo were modified.

## 11. Stop conditions

Stop and ask user only if:
- User wants real legal/privacy policy text for production.
- User wants deployment/domain/purchase decisions.
- Package installation fails due external registry/network outage.
