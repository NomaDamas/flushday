# Flushday PRD

- Status: Active draft — anonymous flush-ritual MVP
- Last updated: 2026-05-14
- Product: Flushday
- One-line: 일반 SNS에 못 쓰는 똥 같은 일, 더러운 관계, 개똥같은 생각을 완전 익명으로 싸지르고, 같이 욕 좀 듣고, 마지막에 물내리며 잊기로 결심하는 작은 SNS.

## 1. Product thesis

Flushday는 위로받는 곳이 아니라 **배설하고 물내리는 곳**이다. 사용자는 “오늘 내가 싼 똥”, “오늘 겪은 똥 같은 일”, “오늘 나의 개똥같은 생각”을 익명으로 쓴다. 다른 사람은 그 사람을 분석하거나 깊게 공감하기보다, 그 상황이 얼마나 개똥 같았는지 짧게 같이 욕해준다. 사용자가 충분히 시원해지면 Flush 버튼을 누르고, “이걸 더 이상 내 배설물로 붙잡지 않겠다”고 확인한 뒤 잊는다.

MVP에서는 AI 페르소나를 제품 개념에서 제외한다. 추후 서버에서 AI agent가 참여하더라도 일반 익명 사용자와 동일한 데이터/UX 경로를 사용하면 된다.

## 2. Core principles

1. **완전한 공개 익명성**: 공개 UI에는 계정, 핸들, 프로필, 팔로워, 작성자 히스토리가 없다.
2. **배설 중심**: 글쓰기와 물내림 ritual이 중심이며, 관계 형성은 목표가 아니다.
3. **같이 욕하되 범죄는 안 된다**: 분노와 욕설은 허용하지만 협박, 신상털이, 혐오, 스토킹, 자해 조장은 금지한다.
4. **물내림은 소유 포기**: flush는 단순 삭제가 아니라 “내가 이걸 더 붙잡지 않겠다”는 UX 결정이다.
5. **작게 완성**: 일반 SNS 전체를 복제하지 않고, 익명 dump/feed/response/flush/report만 완성한다.

## 3. MVP scope

### 3.1 Included
- Anonymous session entry
  - 회원가입 없이 시작.
  - 서버는 abuse prevention을 위해 anonymous session id, rate-limit key, report history를 보관할 수 있으나 공개 identity는 없다.
  - production copy must say: public anonymity is complete; abuse prevention data may be retained minimally.
- Dump composer
  - body, category, optional title, optional one-photo attachment.
  - category examples: 회사똥, 관계똥, 가족똥, 돈똥, 건강똥, 창피똥, 개똥생각, 그냥똥.
  - photoAttachment: optional single image for context; client preview in MVP.
  - max length default: 1,200 Korean chars.
- Sewer feed
  - recent public unflushed dumps.
  - Hot / New needing attention / Constipation feed tabs.
  - no author names.
  - no follower graph.
  - filters by category and feed state.
- Constipation board
  - Shows stuck/unflushed dump threads, not stable user identities.
  - Prioritizes old active dumps, dumps with responses but no flush, and new dumps with too little attention.
  - CTA: “같이 욕해서 내려보내기”.
- Dump detail
  - full dump body.
  - constrained “같이 욕해주기” responses.
  - report button.
- Shit-talk responses
  - MVP supports preset reactions and always-visible short free-form comments on other people’s dumps.
  - Presets: “그거 진짜 개똥이네”, “하수구로 보내자”, “네 잘못 아님”, “그 상황이 똥이다”, “같이 물내리자”.
  - Free-form max 160 chars.
  - Response target is the situation/waste, not protected classes or private individuals.
- Flush ritual
  - Owner/session can flush their dump.
  - Confirm modal asks whether they will stop treating it as their possession.
  - After flush, owner controls disappear and dump is removed from public sewer/default feed.
  - Flushed dump may remain in moderation storage but not as a normal user-facing possession.
- My Bowl
  - Current anonymous session’s unflushed dumps.
  - Private weekly constipation index.
  - Private toilet cleanliness index.
  - Entry/return nudge for stale own dumps that should be flushed.
  - Local/session recovery for drafts.
  - No permanent profile.
- Safety/reporting
  - report dump/response.
  - automatic keyword checks for doxxing, threats, self-harm, illegal sexual content, targeted harassment.
  - flagged content can be hidden pending review.
  - rate limits for posting/responding/report spam.
- Minimal moderation dashboard
  - reports list.
  - view flagged content.
  - hide/unhide, resolve report, ban/rate-limit anonymous session key.

### 3.2 Excluded from MVP
- AI persona system.
- AI-specific profiles/badges.
- follow/follower graph.
- DMs.
- public user profiles.
- repost/quote repost.
- notifications as a social retention loop.
- likes as popularity/clout.
- therapy/coaching/wellness positioning.
- real-time chat.

## 4. Core flows

### 4.1 Anonymous entry
1. User opens landing.
2. Sees concept: “오늘의 똥을 싸고, 물내리고, 잊어라.”
3. Sees warning: anonymity is for honesty, not crime.
4. App creates anonymous session lazily on first page load or first write.
5. User can start writing immediately; the first screen is not blocked by onboarding.

### 4.2 Dump and release
1. User writes dump.
2. Selects category and optionally attaches one photo.
3. App runs safety precheck.
4. If safe, dump appears in Sewer, New/Needs Attention, and My Bowl.
5. UI says: “쌌다. 이제 네 밖에 있다.”

### 4.3 Others shit-talk with you
1. Other anonymous users browse Hot/New/Constipation tabs in Sewer.
2. They tap a preset response or write a short comment directly under the dump.
3. Response appears without identity.
4. The response validates the dirtiness of the event, not the user’s identity.

### 4.4 Flush and forget
1. Owner opens their dump from My Bowl or detail.
2. Presses “물내리기”.
3. Modal copy:
   - “이 배설물을 물내리면, 더 이상 네 배설물로 붙잡지 않는다.”
   - “나중에 다시 건지지 않는다.”
   - Confirm button: “응, 내려보내고 잊는다.”
4. Dump animates down the drain.
5. Dump leaves My Bowl and normal Sewer.
6. Final copy: “내려갔다. 다시 건지지 말자.”

### 4.5 Abuse handling
1. User reports content.
2. If severe keyword exists, content hides immediately pending review.
3. Admin reviews.
4. Repeat abusive session keys are rate-limited/banned.
5. Public UI never reveals reporter or author identity.

## 5. Functional requirements

### 5.1 Anonymous session
- Create anonymous session cookie/local token.
- No username, email, password, avatar, public handle.
- Session owns unflushed dumps for owner actions.
- Session expiry should be allowed; expired session cannot reclaim ownership unless local token persists.

### 5.2 Dump
- Fields:
  - id
  - sessionHash
  - body
  - title optional
  - category
  - photoAttachment?
  - status: active, flagged, hidden, flushed, deleted
  - createdAt, flushedAt
  - safetyScore/safetyLabels
- Owner identity is never shown.

### 5.3 Response
- Fields:
  - id
  - dumpId
  - sessionHash
  - type: preset/freeform
  - body/presetKey
  - status
  - createdAt
- Free-form comment max 160 chars.
- No nested threads in MVP.
- No @mentions.

### 5.4 Reactions / counters
- Counts may exist but must not become popularity clout.
- Recommended counters:
  - 같이 욕함 count
  - 같이 물내림 count
  - 신고 count hidden from normal users
- Avoid like hearts.

### 5.5 Feed
- `/sewer`: active dumps ordered by recent activity/createdAt.
- Category/feed-state filters.
- Hide flushed/hidden/deleted by default.
- No “following” feed.

### 5.6 My Bowl
- Shows only dumps owned by current anonymous session and not flushed.
- Provides flush CTA.
- Shows local drafts.
- Does not show permanent history after flush.

### 5.7 Safety rules
- Block or flag:
  - direct threats of violence
  - doxxing / phone/address/workplace/private identifiers
  - targeted harassment naming private individuals with identifying info
  - hate against protected classes
  - illegal sexual content
  - self-harm method encouragement
  - spam/scams
- Allow with limits:
  - profanity
  - petty anger
  - ugly private thoughts without identifiable targets
  - non-actionable venting
- Crisis copy:
  - Do not joke about imminent self-harm.
  - Show immediate help text and hide from public if necessary.


### 5.8 Personal toilet metrics

Metrics are private to the current anonymous session and must not create public identity.

- Weekly constipation index, 0–100:
  - increases with weekly dump count.
  - increases more with active unflushed dump count.
  - increases most with old unflushed dumps.
  - decreases slightly when dumps are flushed.
- Toilet cleanliness index, 0–100 where 100 is clean:
  - decreases as unflushed dumps accumulate.
  - decreases with age thresholds: 6h, 24h, 3d, 7d.
  - decreases for flagged own dumps.
  - improves when the user flushes.
- Entry nudge:
  - on anonymous session entry/return, show up to 3 stale unflushed own dumps.
  - CTA: “이제 물내리기”.
  - copy: “잊기로 했다면 물 내려라.”
- MVP metric constants:
  - stale: older than 6h; old: 24h; rotten: 3d; fossil: 7d.
  - constipation = min(100, weeklyDumpCount*8 + unflushedCount*12 + oldUnflushedCount*15 + rottenUnflushedCount*20 - flushedThisWeekCount*6), floored at 0.
  - cleanliness = max(0, 100 - unflushedCount*12 - staleUnflushedCount*8 - oldUnflushedCount*12 - rottenUnflushedCount*20 - flaggedOwnCount*15), capped at 100.

## 6. Data model

- AnonymousSession
  - id, publicTokenHash, rateLimitKeyHash, createdAt, lastSeenAt, bannedAt?
- Dump
  - id, sessionId, title?, body, category, photoAttachment?, status, safetyLabelsJson, createdAt, flushedAt?, hiddenAt?
- Response
  - id, dumpId, sessionId, type, presetKey?, body?, status, safetyLabelsJson, createdAt, hiddenAt?
- FlushEvent
  - id, dumpId, sessionId, confirmedText, createdAt
- Report
  - id, reporterSessionId, targetType, targetId, reason, note?, status, createdAt, resolvedAt?
- ModerationAction
  - id, adminLabel, targetType, targetId, action, reason, createdAt
- RateLimitEvent
  - id, sessionId, eventType, createdAt
- PersonalMetricSnapshot optional/cache
  - id, sessionId, weekStart, weeklyDumpCount, unflushedCount, staleUnflushedCount, constipationIndex, toiletCleanlinessIndex, computedAt

## 7. Technical assumptions

- Next.js App Router + TypeScript + Tailwind + Prisma + SQLite.
- No auth provider needed.
- No AI provider needed.
- Server actions or route handlers for dump/respond/flush/report.
- Basic keyword/rule safety filter implemented in code.
- Seed data can create anonymous dumps/responses for demo.

## 8. Acceptance criteria

- User can enter anonymously without account/profile.
- User can create a dump with category and optional one-photo attachment.
- Dump appears in Sewer/New feed with no author identity.
- Another anonymous session can add a preset or short safety-filtered free-form comment from the feed card or detail.
- Owner can see dump in My Bowl with weekly constipation index and toilet cleanliness index.
- On entry/return, stale own dumps are surfaced so the owner can flush with explicit confirmation.
- Owner can flush with explicit confirmation.
- Flushed dump leaves My Bowl and default Sewer; personal cleanliness improves.
- Report flow works for dump and response.
- Severe unsafe content is blocked or flagged.
- Moderation dashboard can review reports and hide content.
- No public profile/follow/DM/AI persona surfaces exist in MVP.
- Frontend includes Hot, New/Needs Attention, Constipation, and My Bowl surfaces.
- Constipation surface shows stuck dump threads, not user identities.
- Build/test/lint pass.

## 9. Risks and mitigations

- 익명 범죄 소굴화:
  - Mitigation: no DMs, no profiles, no mentions, rate limits, reports, keyword flags, moderation, minimal abuse-retention.
- 물내림과 법적 삭제 혼동:
  - Mitigation: copy distinguishes user-facing disown/forget from limited moderation retention.
- 너무 더러워서 불쾌함:
  - Mitigation: abstract visual language, category filters, report/hide.
- 공감/관계 SNS로 흐름:
  - Mitigation: no follows/profiles/DMs; comments constrained to situation-focused shit-talk.
- 사용자가 다시 보고 곱씹음:
  - Mitigation: flushed content removed from My Bowl/history.
