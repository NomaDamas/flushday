const crypto = require('node:crypto');
const { migrate, run, all, one, q, id, DB_PATH } = require('../db');

migrate();
const now = Date.now();
const DAY = 24 * 3600 * 1000;
const HOUR = 3600 * 1000;

function hashPassword(password, salt = 'flushday-sim-salt') {
  const derived = crypto.pbkdf2Sync(password, salt, 120000, 32, 'sha256').toString('hex');
  return `pbkdf2$${salt}$${derived}`;
}
function publicKeyFor(userId) { return crypto.createHash('sha256').update(userId).digest('hex').slice(0, 16); }
function svgPhoto(title, bg, fg, emoji) {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800"><defs><linearGradient id="g" x1="0" x2="1" y1="0" y2="1"><stop stop-color="${bg}"/><stop offset="1" stop-color="#fff4c7"/></linearGradient></defs><rect width="800" height="800" rx="92" fill="url(#g)"/><circle cx="650" cy="130" r="90" fill="#fff" opacity=".45"/><circle cx="140" cy="670" r="120" fill="#fff" opacity=".28"/><text x="400" y="350" text-anchor="middle" font-size="172">${emoji}</text><text x="400" y="500" text-anchor="middle" font-family="Arial,sans-serif" font-size="54" font-weight="900" fill="${fg}">${title}</text><text x="400" y="575" text-anchor="middle" font-family="Arial,sans-serif" font-size="32" font-weight="800" fill="${fg}" opacity=".72">Flushday simulation</text></svg>`)}`;
}
function pick(arr, i) { return arr[i % arr.length]; }

const users = [
  ['월요병 변기칸','ko'], ['회의지옥 탈출러','ko'], ['읽씹감별사','ko'], ['퇴근요정 실종자','ko'], ['카드값에 잠긴자','ko'],
  ['개똥철학자','ko'], ['눈치밥 장인','ko'], ['헬스장 유령회원','ko'], ['월급순삭러','ko'], ['단톡방 난민','ko'],
  ['Laundry Goblin','en'], ['Meeting Survivor','en'], ['Rent Is A Toilet','en'], ['Inbox Swamp','en'], ['Tiny Rage Bean','en'],
  ['배송지옥러','ko'], ['가족행사 생존자','ko'], ['알람10개실패','ko'], ['야근세탁기','ko'], ['커피없인못살아','ko'],
  ['Queue Goblin','en'], ['Spreadsheet Goblin','en'], ['Tiny Apartment Ghost','en'], ['Monday Gremlin','en']
].map(([alias, locale], idx) => ({
  id: `user-sim-${String(idx + 1).padStart(2, '0')}`,
  email: `sim${String(idx + 1).padStart(2, '0')}@flushday.sim`,
  alias,
  locale,
  role: 'user',
  publicKey: publicKeyFor(`user-sim-${String(idx + 1).padStart(2, '0')}`),
}));

const dumpTemplates = [
  ['work','회의가 2시간 늘어졌는데 결론이 “각자 생각해보고 내일 다시 얘기하죠”였다. 내 오후가 변기 물살에 말려들어감.','회의 똥','#ffd7a8','#6b3d18','📎'],
  ['work','퇴근 7분 전에 “간단한 수정”이 왔는데 열어보니 파일 18개짜리 대공사였다. 간단이라는 단어 금지했으면.','간단 수정','#ffe08c','#684600','🧯'],
  ['people','읽씹 4일 하더니 갑자기 “나 원래 연락 잘 안 봐”라고 한다. 그럼 폰은 왜 들고 다니냐.','읽씹 똥','#d8f3ff','#22536b','💬'],
  ['people','약속 시간 10분 전에 “나 지금 씻어”라고 온 사람. 내 시간은 이미 하수구 입구에서 대기 중.','지각 똥','#e6ddff','#4c3a8a','⏰'],
  ['money','월급 들어온 지 이틀 됐는데 카드값이 먼저 물내려갔다. 통장에 남은 건 물때뿐.','카드값','#dff7d8','#2e6332','💸'],
  ['money','배달비 아끼려고 포장 주문했는데 왕복 택시비가 더 나왔다. 경제관념이 변기 뒤로 숨음.','절약 실패','#fff0bd','#72520a','🧾'],
  ['family','가족 단톡방에서 “그냥 물어본 건데”로 시작한 질문이 인생 심문으로 진화했다.','가족 톡','#ffd2dc','#7a2940','📱'],
  ['family','명절 일정 얘기하다가 갑자기 작년 서운함까지 소환됐다. 냉동실보다 오래 보관된 똥이었다.','명절 똥','#f7d4b8','#6f3a1b','🥟'],
  ['body','헬스장 등록한 나와 실제로 가는 나는 서로 모르는 사람 같다. 카드만 운동 중.','헬스장','#d9f4ff','#24566b','🏋️'],
  ['body','잠깐 누웠는데 두 시간이 사라졌다. 내 알람은 변기 물 내려가는 소리였나.','낮잠 똥','#e9f6c8','#52690f','😴'],
  ['shame','엘리베이터에서 아는 척했는데 모르는 사람이었다. 12층까지 영혼이 따로 내림.','민망 똥','#ffd8c2','#743313','🫠'],
  ['shame','회의에서 마이크 켜진 줄 모르고 혼잣말로 “아 진짜…” 했다. 모두가 들었다. 나도 들었다.','마이크','#ffccd5','#762d41','🎙️'],
  ['brain','할 일은 많은데 뭐부터 해야 할지 몰라서 책상 정리만 40분 했다. 뇌가 변기 안에서 공회전.','뇌 공회전','#d9f2ff','#235772','🌀'],
  ['brain','아무것도 하기 싫은데 아무것도 안 하면 불안하다. 마음이 양변기 버튼을 계속 반쯤 누르고 있음.','개똥생각','#efe0ff','#4b347a','🧠'],
  ['random','비 오는 날 흰 신발 신고 나간 과거의 나를 지금의 내가 고소하고 싶다.','흰 신발','#e7ecff','#33447c','🌧️'],
  ['random','냉장고 열었는데 먹을 건 없고 유통기한 지난 양심만 있었다.','냉장고','#dcf7ef','#216452','🧊'],
  ['work','The meeting had a pre-meeting, then a recap meeting. My calendar became a haunted toilet.','Meeting Loop','#ffd7a8','#6b3d18','📅'],
  ['people','Someone said “quick favor” and handed me a whole side quest. Absolutely sewer behavior.','Side Quest','#e6ddff','#4c3a8a','🧌'],
  ['money','Rent left my account so fast I only saw a splash. The month started already clogged.','Rent Splash','#dff7d8','#2e6332','🏠'],
  ['brain','I opened one tab to be productive and ended with 37 tabs judging me. Brain soup.','Tab Soup','#d9f2ff','#235772','🧠'],
  ['random','The delivery app said 15 minutes for 45 minutes. Time got flushed in slow motion.','Delivery Lie','#fff0bd','#72520a','🛵'],
  ['shame','I waved back at someone waving behind me. My soul left the sidewalk.','Wrong Wave','#ffccd5','#762d41','👋'],
];

const comments = [
  '그건 진짜 변기 물도 아까운 상황이다.', '그 상황은 하수구 직행이 맞다.', '와 그건 같이 욕해줘야 내려간다.',
  '네 잘못 아님. 그 일이 그냥 똥임.', '오늘의 하수구 MVP 후보네.', '그건 물 두 번 내려야 함.',
  '그 정도면 변기 뚜껑 닫고 내려야 한다.', '상황이 너무 개똥이라 말문이 막힘.', '하수구도 잠깐 고민할 듯.',
  'That is premium sewer material.', 'Flush it twice.', 'Not your fault. The situation stinks.',
  'Absolute toilet goblin energy.', 'That deserves a ceremonial flush.', 'The sewer has been notified.'
];
const presets = ['crap','sewer','notyou','situation','flush','custom:개빡','custom:극혐','custom:하수구행','custom:두번내려'];

run('PRAGMA foreign_keys = ON; BEGIN;\n' +
  `DELETE FROM comment_reactions WHERE user_id LIKE 'user-sim-%' OR comment_id IN (SELECT id FROM comments WHERE user_id LIKE 'user-sim-%' OR dump_id LIKE 'dump-sim-%');\n` +
  `DELETE FROM reports WHERE reporter_user_id LIKE 'user-sim-%' OR target_id LIKE 'dump-sim-%';\n` +
  `DELETE FROM comments WHERE user_id LIKE 'user-sim-%' OR dump_id LIKE 'dump-sim-%';\n` +
  `DELETE FROM reactions WHERE user_id LIKE 'user-sim-%' OR dump_id LIKE 'dump-sim-%';\n` +
  `DELETE FROM follows WHERE follower_user_id LIKE 'user-sim-%' OR followed_user_id LIKE 'user-sim-%';\n` +
  `DELETE FROM dumps WHERE id LIKE 'dump-sim-%';\n` +
  `DELETE FROM sessions WHERE user_id LIKE 'user-sim-%';\n` +
  `DELETE FROM users WHERE id LIKE 'user-sim-%';\n` +
  'COMMIT;');

const password = hashPassword('sim1234!');
run('BEGIN;\n' + users.map(u =>
  `INSERT INTO users(id,email,password_hash,alias,locale,role,public_key,created_at,updated_at) VALUES(${q(u.id)},${q(u.email)},${q(password)},${q(u.alias)},${q(u.locale)},${q(u.role)},${q(u.publicKey)},${now - 45*DAY},${now - 2*DAY});`
).join('\n') + '\nCOMMIT;');

const dumps = [];
for (let i = 0; i < 72; i += 1) {
  const t = dumpTemplates[i % dumpTemplates.length];
  const user = users[(i * 7 + 3) % users.length];
  const age = (i % 10 === 0 ? 0.25*HOUR : i % 7 === 0 ? 70*HOUR : (i % 48) * HOUR + Math.floor(i / 9) * 6 * HOUR);
  const hasPhoto = i % 3 === 0 || i % 11 === 0;
  dumps.push({
    id: `dump-sim-${String(i + 1).padStart(3, '0')}`,
    userId: user.id,
    category: t[0],
    body: t[1] + (i % 5 === 0 ? `\n\n그래서 오늘은 그냥 여기다 내려놓기로 함. #${i + 1}` : ''),
    imageData: hasPhoto ? svgPhoto(t[2], t[3], t[4], t[5]) : null,
    imageName: hasPhoto ? `sim-${i + 1}.png` : null,
    status: i % 23 === 0 ? 'flushed' : 'active',
    createdAt: Math.round(now - age),
    flushedAt: i % 23 === 0 ? Math.round(now - age / 2) : null,
  });
}

run('BEGIN;\n' + dumps.map(d =>
  `INSERT INTO dumps(id,user_id,category,body,image_data,image_name,status,created_at,flushed_at) VALUES(${q(d.id)},${q(d.userId)},${q(d.category)},${q(d.body)},${q(d.imageData)},${q(d.imageName)},${q(d.status)},${d.createdAt},${q(d.flushedAt)});`
).join('\n') + '\nCOMMIT;');

const activeDumps = dumps.filter(d => d.status === 'active');
const reactionRows = [];
for (let i = 0; i < activeDumps.length; i += 1) {
  const d = activeDumps[i];
  const count = 1 + (i % 6);
  for (let j = 0; j < count; j += 1) {
    const u = users[(i + j * 5 + 2) % users.length];
    if (u.id === d.userId) continue;
    reactionRows.push(`INSERT OR IGNORE INTO reactions(id,dump_id,user_id,preset,created_at) VALUES(${q(id('r_'))},${q(d.id)},${q(u.id)},${q(pick(presets, i + j))},${d.createdAt + (j + 1) * 23 * 60 * 1000});`);
  }
}
run('BEGIN;\n' + reactionRows.join('\n') + '\nCOMMIT;');

const commentRows = [];
const commentIds = [];
for (let i = 0; i < activeDumps.length; i += 1) {
  const d = activeDumps[i];
  const count = i % 4 === 0 ? 3 : i % 3 === 0 ? 2 : i % 2 === 0 ? 1 : 0;
  for (let j = 0; j < count; j += 1) {
    const u = users[(i * 3 + j * 4 + 1) % users.length];
    if (u.id === d.userId) continue;
    const cid = `comment-sim-${String(commentIds.length + 1).padStart(4, '0')}`;
    commentIds.push({ id: cid, dumpId: d.id, userId: u.id });
    commentRows.push(`INSERT INTO comments(id,dump_id,user_id,body,created_at) VALUES(${q(cid)},${q(d.id)},${q(u.id)},${q(pick(comments, i + j))},${d.createdAt + (j + 2) * 31 * 60 * 1000});`);
  }
}
run('BEGIN;\n' + commentRows.join('\n') + '\nCOMMIT;');

const commentReactionRows = [];
for (let i = 0; i < commentIds.length; i += 1) {
  const c = commentIds[i];
  const count = i % 5;
  for (let j = 0; j < count; j += 1) {
    const u = users[(i + j + 6) % users.length];
    commentReactionRows.push(`INSERT OR IGNORE INTO comment_reactions(comment_id,user_id,created_at) VALUES(${q(c.id)},${q(u.id)},${now - (i + j) * 100000});`);
  }
}
if (commentReactionRows.length) run('BEGIN;\n' + commentReactionRows.join('\n') + '\nCOMMIT;');

const followRows = [];
for (let i = 0; i < users.length; i += 1) {
  for (const step of [1, 3, 7]) {
    const target = users[(i + step) % users.length];
    followRows.push(`INSERT OR IGNORE INTO follows(follower_user_id,followed_user_id,created_at) VALUES(${q(users[i].id)},${q(target.id)},${now - (i * 17 + step) * 360000});`);
  }
}
run('BEGIN;\n' + followRows.join('\n') + '\nCOMMIT;');

const summary = {
  db: DB_PATH,
  simUsers: one("SELECT COUNT(*) AS c FROM users WHERE id LIKE 'user-sim-%'").c,
  simDumps: one("SELECT COUNT(*) AS c FROM dumps WHERE id LIKE 'dump-sim-%'").c,
  activeSimDumps: one("SELECT COUNT(*) AS c FROM dumps WHERE id LIKE 'dump-sim-%' AND status='active'").c,
  simComments: one("SELECT COUNT(*) AS c FROM comments WHERE id LIKE 'comment-sim-%'").c,
  simReactions: one("SELECT COUNT(*) AS c FROM reactions WHERE dump_id LIKE 'dump-sim-%'").c,
  simFollows: one("SELECT COUNT(*) AS c FROM follows WHERE follower_user_id LIKE 'user-sim-%'").c,
};
console.log(JSON.stringify(summary, null, 2));
