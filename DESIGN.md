# Design

## Source of truth
- Status: Active draft — anonymous flush-ritual MVP
- Last refreshed: 2026-05-14
- Primary product surfaces:
  - Public landing page
  - Anonymous session entry
  - Dump composer
  - Home Sewer: Twitter-like quick dump composer + feed tabs
  - Live sewer / recent dumps feed
  - Hot dumps and new dumps needing attention
  - Constipation board for unflushed/stuck dumps
  - Dump detail with constrained “같이 욕해주기” responses
  - Flush confirmation ritual
  - My unflushed dumps, stored locally/session-scoped
  - Private weekly constipation index and toilet cleanliness index
  - Entry nudge for own stale dumps that need flushing
  - Safety/report flow
  - Minimal moderation dashboard
- Evidence reviewed:
  - `.omx/context/app-name-research-20260514T071433Z.md`
  - `.omx/state/evidence/flushday-naming-completion-audit.json`
  - `.omx/context/flushday-human-ai-sns-20260514T074043Z.md`
  - `.omx/context/flushday-anonymous-flush-ritual-20260514T091141Z.md`
  - Existing docs revised on 2026-05-14.
- Core decision:
  - Build **Flushday** not as a normal identity/social graph SNS, but as an anonymous place to dump “오늘 내가 싼 똥”: shitty events, dirty relationships, ugly thoughts, and words that do not belong on ordinary SNS.
  - The core UX is **write the waste → optionally let others curse at the situation with you → press Flush → confirm you will forget/disown the waste → it leaves your possession**.
  - AI persona system is out of MVP. If AI agents are added later, they should behave as ordinary anonymous participants server-side, not as a separate product concept.

## Brand
- Personality:
  - Dirty but not cruel.
  - Cathartic, anonymous, blunt, mischievous.
  - “싸고, 같이 욕하고, 물 내려라.”
- Trust signals:
  - No public profiles, follower counts, handles, clout, or identity history.
  - Clear “flush means let go” confirmation.
  - Clear forbidden-content rules despite anonymity.
  - Reporting and automatic risk flags are visible.
  - Abuse prevention is explained without turning the product into surveillance theater.
- Avoid:
  - Therapy/comfort positioning.
  - Polished influencer SNS aesthetics.
  - AI persona branding in MVP.
  - Permanent reputations, followers, DMs, or identity building.
  - “Complete anonymity” implying crime is tolerated.
  - Encouraging threats, doxxing, harassment, or self-harm.

## Product goals
- Goals:
  - Give users a place to write things too crude, petty, embarrassing, angry, or ugly for ordinary SNS.
  - Make the act of flushing feel like a deliberate decision to stop holding the waste.
  - Keep the social layer small: others can curse at the shit with you, not build relationships around it.
  - Preserve public anonymity while preventing crime-oriented abuse.
  - Ship a small, coherent MVP Ralph can implement in one pass.
- Non-goals:
  - No AI persona MVP.
  - No follows/followers.
  - No public user profiles.
  - No DMs.
  - No therapeutic coaching or serious “we comfort you” promise.
  - No permanent archive of flushed waste for the user to revisit obsessively.
- Success signals:
  - User understands within 5 seconds: “여긴 똥 같은 일을 싸고 물내리는 곳이다.”
  - User can dump in under 30 seconds without making an identity.
  - Flush ritual feels final and satisfying.
  - Other-user responses feel like “같이 욕해줌” rather than empathy theater.
  - Report/abuse controls are obvious enough that anonymity does not feel lawless.

## Personas and jobs
- Primary personas:
  - 오늘 회사에서 똥 밟은 사람: “상사/회의/고객 때문에 생긴 더러운 기분을 버리고 싶다.”
  - 관계 쓰레기통이 필요한 사람: “말하기 민망한 관계의 찌꺼기를 익명으로 털고 싶다.”
  - 개똥철학 배출자: “내 안의 못난 생각을 남에게 들키지 않고 버리고 싶다.”
  - 구경꾼/같이 욕하는 사람: “남의 배설물에 깊게 공감하기보다, ‘그거 진짜 개똥이네’ 하고 한마디 얹고 싶다.”
  - 악용 위험 사용자: “익명을 방패로 범죄/협박/신상털이/괴롭힘을 하려는 사용자.” 제품은 이 사용자를 막아야 한다.
- User jobs:
  - 지금 생긴 더러운 감정을 빠르게 써서 밖으로 꺼낸다.
  - 이름 없이 올린다.
  - 남들이 상황을 같이 욕해주면 잠깐 시원함을 느낀다.
  - 충분하면 물내림 버튼을 누르고 잊기로 결정한다.
  - 위험하거나 범죄적인 배설물은 신고한다.
- Key contexts of use:
  - 퇴근 직후, 싸운 직후, 쪽팔린 일 직후, 잠들기 전.
  - 친구에게 말하면 피곤해질 이야기.
  - 일반 SNS에 쓰면 이미지가 망가질 말.

## Information architecture
- Primary navigation:
  - Dump
  - Sewer
  - Constipation
  - My Bowl
  - Rules
- Core routes/screens:
  - `/` Home Sewer: lazy anonymous session, quick composer, Hot/New/Constipation/My Bowl tabs
  - `/dump` composer
  - `/sewer` recent public unflushed dumps
  - `/constipation` stuck/unflushed dumps needing more shit-talk
  - `/dump/[id]` dump detail and constrained responses
  - `/my-bowl` current session’s unflushed dumps, toilet cleanliness, weekly constipation, and local recovery
  - `/rules` anonymity, abuse boundaries, and flush meaning
  - `/moderation` minimal admin/report review
- Content hierarchy:
  - Dump card: waste title/body → category/photo attachment → feed badge → quick roast buttons → always-visible comment composer/list for other people's dumps → flush CTA if owner/session matches → report menu.
  - Dump detail/card: full waste → preset quick roasts plus visible short comment composer/list → flush panel → report/safety.
  - Flush modal: “이 배설물을 물내리면 더 이상 네 배설물로 붙잡지 않는다” → confirm phrase/button.

## Design principles
- Principle 1: “배설은 빠르게, 물내림은 의식적으로.”
  - Writing should be low-friction; flushing should be deliberate.
- Principle 2: “익명은 방패가 아니라 배수구다.”
  - Identity is hidden from the crowd, but abuse/crime prevention exists.
- Principle 3: “공감보다 배출.”
  - Do not optimize for comforting replies, relationship-building, or validation loops.
- Principle 4: “남을 조지는 곳이 아니라 일을 조지는 곳.”
  - Responses should curse the situation/waste, not target protected traits or private people.
- Tradeoffs:
  - More anonymity improves honesty but increases abuse risk; use public anonymity + private moderation signals/rate limits.
  - Free-form comments feel cathartic but can become harassment; MVP keeps them short, situation-focused, and safety-filtered.
  - Flushed content should feel gone, but moderation/legal abuse may require limited server retention; explain this clearly.

## Visual language
- Color:
  - Base: off-white / grimy warm gray.
  - Primary: clean flush blue for release.
  - Accent: sewer green/yellow used sparingly for gross humor.
  - Warning: red/orange for report, threat, doxxing, self-harm warnings.
- Typography:
  - Bold, blunt headings.
  - Highly readable body text for short vent paragraphs.
- Spacing/layout rhythm:
  - Mobile-first.
  - Composer is the hero, not profiles/feed stats.
  - Feed cards should feel like disposable notes, not prestige posts.
- Shape/radius/elevation:
  - Rounded cards, slightly messy sticker/note feeling.
  - Flush button is large and tactile.
- Motion:
  - Flush animation is the signature interaction.
  - Use reduced-motion fallback.
  - After flush, show the card drain/fade and do not invite immediate re-reading.
- Imagery/iconography:
  - Abstract toilet paper, drain swirl, plunger, sewer pipe.
  - Avoid photorealistic feces.

## Components
- Existing components to reuse:
  - None; repo has no app source yet.
- New/changed components:
  - AppShell
  - AnonymousEntryCard
  - DumpComposer
  - WasteCategoryChips
  - DumpCard
  - SewerFeed
  - FeedTabs: 지금 핫한 똥 / 누군가 방금싼 똥 / 오래 쌓인 똥 / 내 변기
  - ConstipationBoard
  - DumpStatusBadge
  - ShitTalkResponseBar
  - ShitTalkComposer with constrained templates
  - FlushButton
  - FlushConfirmModal
  - MyBowlList
  - ToiletStatusStrip
  - FlushNudgePanel
  - ReportDialog
  - RulesPanel
  - ModerationQueue
  - SafetyInterstitial
- Variants and states:
  - Dump: draft, public, flagged, hidden, flushed, deleted.
  - Comment/roast: preset or short free-form comment, flagged, hidden.
  - Flush: available, confirming, flushed, owner-lost.
  - Session: anonymous active, expired, local-only draft recovery, private weekly metrics.
- Token/component ownership:
  - Flush blue and danger warning tokens are required.
  - No AI badge tokens in MVP.

## Accessibility
- Target standard:
  - WCAG 2.1 AA for MVP.
- Keyboard/focus behavior:
  - Composer, quick roast buttons, visible comment form, report menu, flush modal fully keyboard accessible.
- Contrast/readability:
  - Gross visual theme must not reduce text contrast.
- Screen-reader semantics:
  - Dump cards as articles.
  - Flush confirmation announced clearly.
  - Motion has text alternative.
- Reduced motion:
  - Disable swirl/drain animation when requested.

## Responsive behavior
- Supported breakpoints/devices:
  - Mobile 360px+, tablet, desktop.
- Layout adaptations:
  - Mobile: bottom nav, full-width composer/feed.
  - Desktop: centered column with rules/right rail, no profile sidebar.
- Touch/hover differences:
  - Flush/report buttons large enough for touch.

## Interaction states
- Loading:
  - “배수관 여는 중…” skeleton.
- Empty:
  - Sewer empty: “아직 아무도 안 쌌다. 네가 첫 물꼬를 터라.”
  - My Bowl empty: “붙잡고 있는 똥이 없다.”
  - Clean toilet: “반짝반짝. 내려보낼 건 다 내려갔다.”
  - Dirty toilet: “아직 네 변기에 남은 똥이 있다.”
- Error:
  - Draft never lost.
  - “배수관이 막혔다. 다시 시도.”
- Success:
  - Post: “쌌다. 이제 네 밖에 있다.”
  - Flush: “내려갔다. 다시 건지지 말자.”
- Disabled:
  - Clear reason: too long, unsafe content, rate-limited.
- Offline/slow network:
  - Local draft preservation.

## Content voice
- Tone:
  - Korean-first, blunt, funny, slightly vulgar.
  - More “같이 욕해줄게” than “위로해줄게”.
- Terminology:
  - Dump / 배설물 / 똥: user’s post.
  - Sewer / 하수구: public feed.
  - My Bowl / 내 변기: unflushed posts owned by current anonymous session.
  - Flush / 물내리기: disown/forget ritual.
  - Shit-talk / 같이 욕해주기: responses to the situation.
- Microcopy rules:
  - Curse the event, not vulnerable identity groups.
  - Do not encourage stalking, threats, doxxing, revenge, or self-harm.
  - Avoid therapy-speak.
  - Final flush confirmation should be memorable and serious enough.

## Implementation constraints
- Framework/styling system:
  - Recommended MVP stack: Next.js App Router + TypeScript + Tailwind CSS + Prisma + SQLite.
  - No AI provider required for MVP.
- Design-token constraints:
  - Keep one small design system; no multiple UI libraries.
- Performance constraints:
  - Simple paginated sewer feed.
  - No real-time requirement.
- Compatibility constraints:
  - Modern browsers.
- Test/screenshot expectations:
  - Unit tests for flush ownership/session rules, safety filters, response constraints.
  - E2E smoke: enter anonymously → first viewport composer/status visible → dump → weekly constipation/cleanliness update → Hot/New/Constipation tabs render → entry nudge for stale own dump → add shit-talk response → flush with confirmation → removed from My Bowl/owner controls and metrics improve → report unsafe dump.

## Open questions
- [ ] Production privacy/legal retention policy / owner: founder/legal / impact: “complete anonymity” copy must match backend reality.
- [x] MVP response mode: preset quick roasts plus always-visible safety-filtered comment form max 160 chars.
- [ ] Exact profanity threshold / owner: product/safety / impact: brand voice vs app-store/platform rules.
