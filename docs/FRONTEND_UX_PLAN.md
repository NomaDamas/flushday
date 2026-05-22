# Flushday Frontend UX Plan

- Status: Active frontend contract for Ralph
- Last updated: 2026-05-14
- Product frame: **짧게 싸지르고, 남의 똥을 같이 욕하고, 변비 걸린 똥이 내려가게 더 욕해주고, 마지막엔 물내리는 익명 SNS**

## 1. Frontend thesis

Flushday의 첫인상은 “트위터처럼 짧고 빠르게 쓰는 곳”이어야 하지만, 일반 SNS처럼 나를 전시하는 곳이 아니다. 사용자는 타임라인 상단에서 바로 오늘의 개똥같은 생각/경험을 싸지르고, 아래에서는 남들이 “내 똥 같이 욕해줘”라고 올린 배설물을 본다.

핵심 화면은 세 가지다.

1. **싸기 / Dump** — 첫 접속 즉시 보이는 짧은 포스팅 UI.
2. **하수구 / Sewer** — 지금 핫한 똥과 관심이 필요한 신규 똥을 적절히 섞어 보여주는 피드.
3. **변비 / Constipation** — 물이 잘 안 내려가고 오래 머무는 똥들, 즉 충분히 욕을 못 먹었거나 아직 작성자가 flush하지 못한 똥을 보여주고 더 욕해주게 하는 화면.

## 2. Information architecture

Primary nav labels:

- **싸기** (`/` top composer or `/dump`)
- **하수구** (`/sewer`)
- **변비** (`/constipation`, also exposed as feed tab)
- **내 변기** (`/my-bowl`, also exposed as feed tab)
- **규칙** (`/rules`)

Recommended default route:

- `/` renders the main “Sewer Home”: top quick dump composer + feed tabs.
- Anonymous session is created lazily on first page load or first write; do not block the first impression behind a separate onboarding screen.
- The first viewport should already contain:
  - brand line: “오늘의 변기”
  - quick dump composer
  - private `내 변기 상태` strip when the anonymous session has history
  - tabs: `지금 핫한 똥`, `누군가 방금싼 똥`, `오래 쌓인 똥`, `내 변기`

## 3. Home / Twitter-like dump UI

### 3.1 Layout

Mobile-first vertical layout:

1. Sticky top brand/header
   - Flushday wordmark
   - short rule link: “범죄 말고 배설만”
2. Quick Dump Composer
   - Placeholder: “오늘 어떤 개똥같은 일이 있었냐?”
   - Secondary placeholder rotation:
     - “오늘 내가 싼 똥…”
     - “오늘 겪은 똥 같은 일…”
     - “내 개똥같은 생각…”
   - Category chips: 회사똥, 관계똥, 가족똥, 돈똥, 건강똥, 창피똥, 개똥생각, 그냥똥
   - Optional photo attachment: one Instagram-like square preview with remove action
   - Submit CTA: “싸지르기”
3. Feed tab bar
4. Feed cards

Desktop layout:

- Center column 640–720px.
- Right rail:
  - “오늘의 막힌 변기” top 3
  - rules reminder
  - category filter chips
- No left profile sidebar.

### 3.2 Composer states

- Empty: CTA disabled, helper text “짧아도 된다. 털어놓기만 하면 된다.”
- Typing: character count, category optional prompt.
- Unsafe precheck: inline warning, not moralizing.
  - “이건 배설이 아니라 신상털이에 가까워. 이름/주소/연락처를 빼라.”
- Submit success:
  - “쌌다. 이제 네 밖에 있다.”
  - card enters feed with owner-only Flush CTA.
- Rate limited:
  - “변기가 과부하야. 잠깐 기다렸다 싸라.”

## 4. Feed tabs and ranking

### 4.1 지금 핫한 똥

Purpose: 가장 많은 사람들이 같이 욕해주고 있는 똥.

Signals, implemented as simple derived query only:
- recent shit-talk response count
- 같이 물내림 preset count
- age decay
- report/hidden penalty

Card badge examples:
- “🔥 귀여운 똥구름 인기중”
- “🚽 다 같이 물내리는 중”

### 4.2 누군가 방금싼 똥 / 관심 필요한 신규 똥

Purpose: 막 올라와서 아직 아무도 욕 안 해준 똥을 보여준다.

Signals:
- created recently
- low response count
- not unsafe/hidden
- not flushed

Card badge examples:
- “🧻 방금 싼 똥”
- “👀 아직 아무도 안 욕함”

Empty copy:
- “누군가 방금싼 똥이 없다. 네가 하나 싸도 된다.”

### 4.3 오래 쌓인 똥

Purpose: 오래 남아 있고, 반응이 조금 있지만 아직 flush되지 않은 똥. 사용자가 못 내려보내고 있는 배설물처럼 보이게 한다.

Important safety/product decision:
- MVP should show **constipated dumps**, not stable “constipated users,” because stable user lists undermine anonymity.
- UI language can say “물이 안 내려가는 사람들” metaphorically, but actual items are dump threads with anonymous/session-hidden owners.

Signals:
- active dump age exceeds threshold, e.g. 6h/24h
- owner has not flushed
- response count insufficient OR high response count but still unflushed
- repeated owner visits optional future signal, not MVP requirement
- hidden/report penalty

Card badge examples:
- “💩 변비 8시간째”
- “🚱 아직 물이 안 내려감”
- “🪠 더 욕해주면 내려갈지도”

Primary CTA:
- “같이 욕해서 내려보내기”

### 4.4 내 변기

Purpose: current anonymous session’s unflushed dumps.

Cards show:
- 내가 싼 시간
- 받은 욕/같이 물내림 count
- Flush CTA
- copy: “아직 네 변기에 남아 있음”

After flush:
- removed from My Bowl.
- final toast: “내려갔다. 다시 건지지 말자.”

## 5. Dump card anatomy

Each card:

1. Category/photo row
   - e.g. `회사똥 · 진짜 개똥 · 12분 전`
2. Body text
   - 2–5 lines preview, expand on detail.
3. Status badge
   - hot/new/constipated/owner/flagged.
4. Response summary
   - “12명이 같이 욕함”
   - “5명이 같이 물내림”
5. Actions
   - “같이 욕하기”
   - preset quick buttons plus always-visible comment composer
   - “같이 물내리자”
   - report icon
   - owner-only: “물내리기”

No author block. No avatar. No handle.

## 6. 같이 욕해주기 UI

### 6.1 Preset-first interaction

Fast buttons:
- “그거 진짜 개똥이네”
- “하수구로 보내자”
- “네 잘못 아님”
- “그 상황이 똥이다”
- “같이 물내리자”

### 6.2 Short free-form comments

MVP decision: free-form comments are always visible on other people’s dumps, max 160 chars, and safety-filtered. Preset buttons remain as shortcuts, not the only way to participate.

- Max 160 chars.
- Placeholder: “그 똥에 한마디 욕해줘…”
- Helper: “사람 말고 상황을 욕해라. 신상털이/협박은 바로 막힌다.”
- Submit CTA: “욕 얹기”

### 6.3 Tone rules in UI

Good:
- “그 회의는 진짜 하수구 감이다.”
- “그 말 들은 네 하루가 똥 된 거 인정.”
- “같이 내려보내자.”

Blocked/flagged:
- direct threats
- identifying private people
- protected-class hate
- self-harm encouragement

## 7. Flush UX

### 7.1 Owner-only persistent CTA

On owned dump cards:
- Secondary CTA while active: “아직 못 내림”
- Primary CTA: “물내리기”

### 7.2 Confirmation modal

Title:
- “진짜 물내릴까?”

Body:
- “이 배설물을 물내리면, 더 이상 네 배설물로 붙잡지 않는다.”
- “받은 욕도, 찝찝함도, 억울함도 같이 하수구로 보낸다.”
- “나중에 다시 건지지 않는다.”

Confirm button:
- “응, 내려보내고 잊는다”

Cancel:
- “아직 변기에 둔다”

### 7.3 Animation

Normal motion:
- Card compresses into drain/swirl.
- Blue flush wave passes.
- “내려갔다.” toast.

Reduced motion:
- No swirl; card fades out with text confirmation.

## 8. Personal toilet metrics / 내 변기 상태

These metrics are private to the current anonymous session. They must never become public rankings, profiles, or follower-like identity.

### 8.1 Weekly constipation index

Purpose: show how much psychological waste the user has produced and failed to fully release this week.

Display labels:
- “이번 주 변비 지수”
- “이번 주 배설량”
- “아직 변기에 남은 똥”

Simple MVP formula, 0–100:
- weekly dump count adds pressure.
- unflushed dump count adds more pressure.
- old unflushed dumps add the most pressure.
- flushed dumps reduce pressure slightly because the user decided to let go.

Example bands:
- 0–20: “장 상태 쾌적”
- 21–50: “속에 좀 쌓임”
- 51–80: “변비 조짐”
- 81–100: “하수구 막히기 직전”

### 8.2 Toilet cleanliness index

Purpose: represent whether the user's anonymous bowl is clean or clogged with old unflushed waste.

Display labels:
- “변기 청결 지수”
- “내 변기 상태”

Simple MVP formula, 0–100 where 100 is clean:
- starts at 100.
- subtract for each active unflushed dump.
- subtract extra for age thresholds: 6h, 24h, 3d, 7d.
- subtract for flagged/unsafe own dumps.
- add back when the user flushes.

Example bands:
- 90–100: “반짝반짝”
- 70–89: “조금 어질러짐”
- 40–69: “청소 필요”
- 0–39: “변기 폭발 직전”

### 8.3 Entry nudge: 물 내려야 할 내 똥

On first entry / return with an anonymous session, if the session owns stale unflushed dumps, show a private panel above the feed:

Title:
- “아직 네 변기에 남아 있는 똥”

Body:
- “잊기로 했다면 물 내려라. 오래 둘수록 변기 청결 지수가 떨어진다.”

Items:
- max 3 stale unflushed dumps.
- show age, category, received shit-talk count.
- CTA: “이제 물내리기”.
- Secondary: “아직 못 내림”.

This panel must be private to the current anonymous session and not visible to other users.

### 8.4 MVP metric constants

Use these constants for first implementation and tests:

- Stale thresholds:
  - stale: older than 6 hours.
  - old: older than 24 hours.
  - rotten: older than 3 days.
  - fossil: older than 7 days.
- Weekly constipation index:
  - `min(100, weeklyDumpCount * 8 + unflushedCount * 12 + oldUnflushedCount * 15 + rottenUnflushedCount * 20 - flushedThisWeekCount * 6)`
  - floor at 0.
- Toilet cleanliness index:
  - `max(0, 100 - unflushedCount * 12 - staleUnflushedCount * 8 - oldUnflushedCount * 12 - rottenUnflushedCount * 20 - flaggedOwnCount * 15)`
  - cap at 100.
- Entry nudge selection:
  - show up to 3 own active unflushed dumps sorted by oldest first, then highest response count.
  - only show panel if at least one own active unflushed dump is older than 6 hours, or if cleanliness index is below 70.

## 9. Constipation screen 상세

Route: `/constipation`

Screen title:
- “변비 걸린 똥들”

Subtitle:
- “아직 물이 안 내려간 배설물들. 한마디 더 얹으면 내려갈지도.”

Sections:
1. **오래 막힌 똥**
   - oldest active, safe dumps.
2. **욕은 먹었는데 아직 못 내린 똥**
   - high response count, still unflushed.
3. **관심 필요한 똥**
   - new-ish, low response, not flushed.

Card treatment:
- show age as constipation duration.
- no user identity.
- do not expose “user list” or stable ranking of people.

CTA:
- “뚫어주러 가기” → dump detail.
- Always-visible “댓글로 같이 욕하기” composer under other people’s dumps.

## 10. Abuse-safe anonymity UI

Must show this copy in Rules or footer:

- “여긴 익명 배설장이지 범죄 은닉장이 아니다.”
- “공개 화면에는 네 이름이 없다. 하지만 협박, 신상털이, 혐오, 스팸은 막고 기록할 수 있다.”
- “사람을 사냥하지 말고, 똥 같은 일을 하수구로 보내라.”

Report menu reasons:
- 신상털이
- 협박/폭력
- 혐오/괴롭힘
- 자해/위기
- 불법/성착취
- 스팸
- 기타

## 11. Empty/error/loading copy

- Loading feed: “하수구 확인 중…”
- Feed error: “배수관이 막혔다. 다시 뚫어보자.”
- No hot dumps: “아직 인기 똥이 없다.”
- No constipation: “오늘은 물이 잘 내려간다.”
- No My Bowl: “네 변기는 비어 있다.”
- Unsafe block: “이건 똥이 아니라 위험물이다. 내용을 덜어내라.”

## 12. Component contract for implementation

Required frontend components:

- `HomeSewerPage`
- `QuickDumpComposer`
- `FeedTabs`
- `DumpCard`
- `DumpStatusBadge`
- `ShitTalkQuickActions`
- `ShitTalkComposer`
- `FlushConfirmModal`
- `ConstipationBoard`
- `MyBowlPanel`
- `ToiletStatusStrip`
- `FlushNudgePanel`
- `SafetyNudge`
- `ReportDialog`
- `RulesSnippet`

## 13. Acceptance criteria for frontend

- First viewport includes composer, feed tabs, and private toilet-status/nudge strip when session history exists.
- No profile/avatar/handle appears on dump cards.
- Feed tabs include Hot, New/Needs Attention, Constipation, My Bowl.
- Hot/New/Constipation rankings are simple derived queries; no view tracking required in MVP.
- Constipation surface shows dump threads, not user identities.
- Private weekly constipation index and toilet cleanliness index render from session-owned dump data.
- Entry nudge shows stale unflushed own dumps and links to flush flow.
- Users can add preset shit-talk in one tap or write a visible short comment directly.
- Free-form comment has length and safety hints.
- Owner can flush from card/detail with confirmation.
- Flush removes item from My Bowl and default feed.
- Report is accessible from every dump and response.
- Mobile 360px layout is usable.
