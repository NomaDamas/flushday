# Flushday Ralplan Consensus

- Status: Revised frontend metaphor plan — pending Architect/Critic review
- Last updated: 2026-05-14

## Decision

Revise Flushday from a human+AI persona SNS into a small anonymous dump-and-flush ritual product. The MVP is not about empathy, comfort, profiles, or AI characters. It is about writing things too dirty/petty/ugly for ordinary SNS, letting others briefly curse the situation with you, and flushing the waste so the user decides to stop holding it.

## Drivers

1. User explicitly removed AI persona-heavy scope from the current plan.
2. User clarified that “comfort/empathy” is not the right emotional model; cathartic disposal is.
3. Complete public anonymity is core, but anonymous abuse/crime prevention must be built in.
4. Ralph needs a smaller, sharper implementation target.

## Alternatives considered

- Minimal anonymous flush ritual MVP: chosen because it matches the updated concept and is feasible.
- Full social graph SNS: rejected because profiles/follows/DMs fight anonymity and forgetting.
- AI persona cold-start SNS: deferred because it is too large and off-concept for this iteration.

## Consequences

- The product becomes more distinctive and smaller.
- Feed/social features are intentionally constrained.
- Safety/moderation becomes more important because anonymity is stronger.
- AI can be revisited later as invisible/ordinary anonymous participation, not as a visible persona system.

## Follow-ups

- Decide production privacy/retention policy.
- Free-form responses are allowed in MVP only as preset-first, max-160-char, safety-filtered shit-talk.
- Tune profanity and abuse rules.
- Hot/New/Constipation rankings are simple derived queries; no view tracking in MVP.
- Anonymous session is lazy-created so the first screen can show the composer immediately.
- If execution starts, use `docs/RALPH_IMPLEMENTATION_BRIEF.md` as the handoff.

## Execution options

- `$ralph`: recommended next step for one-pass implementation of the revised MVP.
- `$team`: useful if parallelizing scaffold/UI/safety/tests.
- `$ultragoal`: useful if this becomes a multi-milestone product build.

## Frontend metaphor addendum

The first implementation should prioritize a Twitter-like short dump composer and a tabbed feed:

- Hot dumps: the fastest-moving dump pile, using response/preset counts plus age decay.
- New / needs attention: fresh dumps nobody has cursed at yet.
- Constipation: stuck, unflushed dump threads needing more shit-talk to help them go down. This must show dump threads, not stable user identities, and requires no view tracking in MVP.
- My Bowl: the current anonymous session's unflushed dumps.

This addendum is captured in `docs/FRONTEND_UX_PLAN.md` and should guide frontend implementation before adding any broader product features.

## Personal toilet metrics addendum

The frontend should make the user confront their own unflushed waste when they return:

- Weekly constipation index: private session metric based on weekly dump volume plus unflushed/stale backlog.
- Toilet cleanliness index: private session metric that drops when unflushed dumps accumulate and improves after flush.
- Entry nudge: show stale own dumps at the top of the first screen so the user is encouraged to flush and decide to forget.

These metrics are not public profiles, achievements, rankings, or identity history. They exist only to reinforce the ritual of letting go.
