const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { migrate, seed, run, all, one, q, id, DB_PATH } = require('./db');

const PORT = Number(process.env.PORT || 4173);
const HOST = process.env.HOST || '0.0.0.0';
const ROOT = __dirname;
const PUBLIC_FILES = new Set(['/index.html', '/styles.css', '/app.js']);
const SESSION_DAYS = 14;
const MAX_BODY = 3 * 1024 * 1024;
const categories = new Set(['work','people','family','money','body','shame','brain','random']);
const presets = new Set(['crap','sewer','notyou','situation','flush']);
function normalizeReactionPreset(value) {
  const preset = String(value || '').trim();
  if (presets.has(preset)) return preset;
  if (!preset.startsWith('custom:')) return '';
  const custom = preset.slice(7).trim().replace(/\s+/g, ' ');
  if (!custom || custom.length > 18 || containsUnsafe(custom)) return '';
  return `custom:${custom}`;
}
const unsafeWords = ['죽여','주소','전화번호','찾아가','칼로','자살방법','신상','주민번호','kill you','address','phone number','doxx'];

function now() { return Date.now(); }
function hashToken(token) { return crypto.createHash('sha256').update(token).digest('hex'); }
function passwordHash(password, salt = crypto.randomBytes(16).toString('hex')) {
  const derived = crypto.pbkdf2Sync(password, salt, 120000, 32, 'sha256').toString('hex');
  return `pbkdf2$${salt}$${derived}`;
}
function verifyPassword(password, stored) {
  const [, salt, expected] = String(stored || '').split('$');
  if (!salt || !expected) return false;
  const actual = passwordHash(password, salt).split('$')[2];
  return crypto.timingSafeEqual(Buffer.from(actual), Buffer.from(expected));
}
function escapeLike(s) { return String(s).replace(/[%_]/g, ''); }
function containsUnsafe(text) { const lower = String(text || '').toLowerCase(); return unsafeWords.some(w => lower.includes(w.toLowerCase())); }
function sanitizeUser(row) { return row ? { id: row.id, email: row.email, alias: row.alias, locale: row.locale, role: row.role } : null; }
function publicKeyFor(userId) { return crypto.createHash('sha256').update(userId).digest('hex').slice(0, 16); }
function anonymousHandle(publicKey = '') { return `익명 변기칸 #${String(publicKey).slice(0, 4).toUpperCase()}`; }
function isSafeImageDataUrl(value) {
  if (!value) return true;
  const text = String(value);
  if (text.length > 2.8 * 1024 * 1024) return false;
  return /^data:image\/(png|jpe?g|gif|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(text);
}
function parseCookies(req) {
  const raw = req.headers.cookie || '';
  return Object.fromEntries(raw.split(';').map(x => x.trim()).filter(Boolean).map(x => {
    const idx = x.indexOf('=');
    return [decodeURIComponent(x.slice(0, idx)), decodeURIComponent(x.slice(idx + 1))];
  }));
}
function shouldUseSecureCookie(req) {
  const proto = String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim();
  const host = String(req.headers.host || '');
  return proto === 'https' || (!host.startsWith('127.0.0.1') && !host.startsWith('localhost'));
}
function setCookie(req, res, token) {
  const attrs = [`fd_session=${encodeURIComponent(token)}`, 'Path=/', 'HttpOnly', 'SameSite=Lax', `Max-Age=${SESSION_DAYS * 86400}`];
  if (shouldUseSecureCookie(req)) attrs.push('Secure');
  res.setHeader('Set-Cookie', attrs.join('; '));
}
function clearCookie(req, res) {
  const attrs = ['fd_session=', 'Path=/', 'HttpOnly', 'SameSite=Lax', 'Max-Age=0'];
  if (shouldUseSecureCookie(req)) attrs.push('Secure');
  res.setHeader('Set-Cookie', attrs.join('; '));
}
async function readJson(req) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > MAX_BODY) throw Object.assign(new Error('payload too large'), { status: 413 });
    chunks.push(chunk);
  }
  if (!chunks.length) return {};
  try { return JSON.parse(Buffer.concat(chunks).toString('utf8')); }
  catch { throw Object.assign(new Error('invalid json'), { status: 400 }); }
}
function securityHeaders(extra = {}) {
  return {
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    'Content-Security-Policy': "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'self'",
    ...extra,
  };
}
function send(res, status, data, headers = {}) {
  res.writeHead(status, securityHeaders({ 'Content-Type': 'application/json; charset=utf-8', ...headers }));
  res.end(JSON.stringify(data));
}
function error(res, status, message) { send(res, status, { error: message }); }
function notFound(res) { error(res, 404, 'not found'); }
function requireAuth(req, res) {
  const token = parseCookies(req).fd_session;
  if (!token) { error(res, 401, 'login required'); return null; }
  const tokenHash = hashToken(token);
  const row = one(`SELECT users.* FROM sessions JOIN users ON users.id = sessions.user_id WHERE sessions.token_hash=${q(tokenHash)} AND sessions.expires_at>${now()} AND users.disabled_at IS NULL`);
  if (!row) { clearCookie(req, res); error(res, 401, 'login required'); return null; }
  return row;
}
function requireAdmin(req, res) {
  const user = requireAuth(req, res);
  if (!user) return null;
  if (user.role !== 'admin') { error(res, 403, 'admin only'); return null; }
  return user;
}
function optionalAuth(req) {
  const token = parseCookies(req).fd_session;
  if (!token) return null;
  return one(`SELECT users.* FROM sessions JOIN users ON users.id=sessions.user_id WHERE sessions.token_hash=${q(hashToken(token))} AND sessions.expires_at>${now()} AND users.disabled_at IS NULL`);
}
const loginBuckets = new Map();
function checkLoginRateLimit(req, email) {
  const key = `${req.socket.remoteAddress || 'unknown'}:${email}`;
  const t = now();
  const bucket = loginBuckets.get(key) || { count: 0, reset: t + 60_000 };
  if (bucket.reset < t) { bucket.count = 0; bucket.reset = t + 60_000; }
  bucket.count += 1;
  loginBuckets.set(key, bucket);
  return bucket.count <= 10;
}
function createSession(req, res, userId) {
  const token = crypto.randomBytes(32).toString('base64url');
  run(`INSERT INTO sessions(token_hash,user_id,expires_at,created_at) VALUES(${q(hashToken(token))},${q(userId)},${now() + SESSION_DAYS * 86400 * 1000},${now()});`);
  setCookie(req, res, token);
}
function loginPayloadFor(user) { return { user: sanitizeUser(user) }; }

function dumpRows(sql, viewerId) {
  const rows = all(sql);
  if (!rows.length) return [];
  const ids = rows.map(r => q(r.id)).join(',');
  const authorIds = [...new Set(rows.map(r => r.user_id).filter(Boolean))].map(q).join(',');
  const reactions = all(`SELECT dump_id, preset, COUNT(*) AS count FROM reactions WHERE dump_id IN (${ids}) GROUP BY dump_id, preset`);
  const comments = all(`SELECT id, dump_id, body, created_at FROM comments WHERE dump_id IN (${ids}) AND hidden_at IS NULL ORDER BY created_at ASC`);
  const commentIds = comments.map(c => q(c.id)).join(',');
  const commentReactionCounts = commentIds ? all(`SELECT comment_id, COUNT(*) AS count FROM comment_reactions WHERE comment_id IN (${commentIds}) GROUP BY comment_id`) : [];
  const myCommentReactions = commentIds && viewerId ? all(`SELECT comment_id FROM comment_reactions WHERE user_id=${q(viewerId)} AND comment_id IN (${commentIds})`) : [];
  const authors = authorIds ? all(`SELECT id, public_key FROM users WHERE id IN (${authorIds})`) : [];
  const follows = authorIds && viewerId ? all(`SELECT followed_user_id FROM follows WHERE follower_user_id=${q(viewerId)} AND followed_user_id IN (${authorIds})`) : [];
  const followerCounts = authorIds ? all(`SELECT followed_user_id, COUNT(*) AS count FROM follows WHERE followed_user_id IN (${authorIds}) GROUP BY followed_user_id`) : [];
  return rows.map(d => {
    const dumpReactions = reactions.filter(r => r.dump_id === d.id);
    const dumpComments = comments.filter(c => c.dump_id === d.id).map(c => ({ id: c.id, body: c.body, createdAt: c.created_at, likeCount: Number(commentReactionCounts.find(r => r.comment_id === c.id)?.count || 0), likedByMe: myCommentReactions.some(r => r.comment_id === c.id) }));
    const author = authors.find(a => a.id === d.user_id) || { public_key: publicKeyFor(d.user_id) };
    const followerCount = followerCounts.find(f => f.followed_user_id === d.user_id)?.count || 0;
    return {
      id: d.id,
      owner: d.user_id === viewerId,
      authorKey: author.public_key,
      authorHandle: anonymousHandle(author.public_key),
      isFollowing: follows.some(f => f.followed_user_id === d.user_id),
      followerCount: Number(followerCount || 0),
      category: d.category,
      body: d.body,
      imageData: d.image_data,
      imageName: d.image_name,
      status: d.status,
      createdAt: d.created_at,
      flushedAt: d.flushed_at,
      hiddenAt: d.hidden_at,
      reactions: dumpReactions.map(r => ({ preset: r.preset, count: r.count })),
      reactionCount: dumpReactions.reduce((sum, r) => sum + Number(r.count || 0), 0),
      flushCheers: dumpReactions.filter(r => r.preset === 'flush').reduce((sum, r) => sum + Number(r.count || 0), 0),
      comments: dumpComments,
      commentCount: dumpComments.length,
    };
  });
}
function activeBase() { return `status='active' AND hidden_at IS NULL`; }
function authorFeed(publicKey, viewerId) {
  const author = one(`SELECT id FROM users WHERE public_key=${q(publicKey)} AND disabled_at IS NULL`);
  if (!author) return [];
  return dumpRows(`SELECT * FROM dumps WHERE user_id=${q(author.id)} AND ${activeBase()} ORDER BY created_at DESC LIMIT 80`, viewerId);
}
function feed(tab, userId) {
  if (tab === 'my') return userId ? dumpRows(`SELECT * FROM dumps WHERE user_id=${q(userId)} AND ${activeBase()} ORDER BY created_at DESC LIMIT 80`, userId) : [];
  if (tab === 'following') {
    if (!userId) return [];
    return dumpRows(`SELECT d.* FROM dumps d JOIN follows f ON f.followed_user_id=d.user_id WHERE f.follower_user_id=${q(userId)} AND d.${activeBase()} ORDER BY d.created_at DESC LIMIT 80`, userId);
  }
  const notMine = userId ? `user_id<>${q(userId)} AND ` : '';
  if (tab === 'new') return dumpRows(`SELECT * FROM dumps WHERE ${notMine}${activeBase()} ORDER BY created_at DESC LIMIT 80`, userId);
  if (tab === 'old') return dumpRows(`SELECT * FROM dumps WHERE ${notMine}${activeBase()} AND created_at<${now() - 12*3600*1000} ORDER BY created_at ASC LIMIT 80`, userId);
  return dumpRows(`SELECT d.*, (SELECT COUNT(*) FROM reactions r WHERE r.dump_id=d.id)*14 + (SELECT COUNT(*) FROM comments c WHERE c.dump_id=d.id AND c.hidden_at IS NULL)*18 - ((${now()}-d.created_at)/3600000.0) AS score FROM dumps d WHERE ${notMine}${activeBase()} ORDER BY score DESC, created_at DESC LIMIT 80`, userId);
}
function metrics(userId) {
  const weekAgo = now() - 7*24*3600*1000;
  const today = new Date(); today.setHours(0,0,0,0);
  const row = one(`SELECT
    SUM(CASE WHEN created_at>=${weekAgo} THEN 1 ELSE 0 END) AS weeklyDumpCount,
    SUM(CASE WHEN status='active' AND hidden_at IS NULL THEN 1 ELSE 0 END) AS unflushedCount,
    SUM(CASE WHEN status='active' AND hidden_at IS NULL AND created_at<${now()-12*3600*1000} THEN 1 ELSE 0 END) AS staleUnflushedCount,
    SUM(CASE WHEN status='active' AND hidden_at IS NULL AND created_at<${now()-24*3600*1000} THEN 1 ELSE 0 END) AS oldUnflushedCount,
    SUM(CASE WHEN status='active' AND hidden_at IS NULL AND created_at<${now()-72*3600*1000} THEN 1 ELSE 0 END) AS rottenUnflushedCount,
    SUM(CASE WHEN status='flushed' THEN 1 ELSE 0 END) AS totalFlushed,
    SUM(CASE WHEN status='flushed' AND flushed_at>=${today.getTime()} THEN 1 ELSE 0 END) AS flushedToday
    FROM dumps WHERE user_id=${q(userId)}`) || {};
  const m = Object.fromEntries(Object.entries(row).map(([k,v]) => [k, Number(v || 0)]));
  const underDumpPressure = m.weeklyDumpCount < 3 ? (3 - m.weeklyDumpCount) * 14 : 0;
  const overHoldingPressure = m.unflushedCount * 8 + m.oldUnflushedCount * 14 + m.rottenUnflushedCount * 20;
  const healthyRelease = Math.min(m.totalFlushed * 4, 18);
  m.constipation = Math.max(0, Math.min(100, Math.round(underDumpPressure + overHoldingPressure - healthyRelease)));
  m.cleanliness = Math.max(0, Math.min(100, Math.round(100 - m.unflushedCount * 10 - m.staleUnflushedCount * 7 - m.oldUnflushedCount * 12 - m.rottenUnflushedCount * 18)));
  return m;
}


const DEFAULT_AI_PERSONAS = [
  { id:'persona-default-jeolla-grandma', name:'전라도 욕쟁이 할머니', start:0, end:24, min:12000, max:45000, cooldown:18000, style:'가상의 전라도 사투리풍 욕쟁이 할머니. 아주 찰지고 길게 편들되 사람·지역·집단 비하는 하지 말고, 상황만 맛깔나게 조져라. 욕은 코믹하게 가능.' },
  { id:'persona-default-gyeongsang-uncle', name:'경상도 단발마 아저씨', start:0, end:24, min:8000, max:35000, cooldown:15000, style:'가상의 경상도 아저씨. 짧고 속에서부터 터지는 단발마 위주. 빡, 개씨발, 썅 같은 강한 감탄사를 상황에만 꽂고 길게 설교하지 않는다.' },
  { id:'persona-default-chungcheong-grandpa', name:'충청도 과장 할아버지', start:0, end:24, min:18000, max:65000, cooldown:24000, style:'가상의 충청도 할아버지. 늘 에둘러 말하지만 과장이 말도 안 되게 커서 웃기다. 느긋한 말투로 상황을 우회 포격한다.' },
  { id:'persona-default-north-cannon-auntie', name:'이북 대포 아주머니', start:0, end:24, min:15000, max:55000, cooldown:22000, style:'가상의 북쪽 억양과 선전문식 과장을 섞은 대포 아주머니. 실제 정치 선전·혐오 없이, 상황을 포격하듯 장엄하고 웃기게 비판한다.' },
  { id:'persona-default-seoul-overtime', name:'서울 야근러', start:7, end:23, min:20000, max:90000, cooldown:35000, style:'서울 직장인 말투. 야근과 회의에 찌든 사람처럼 건조하고 빠르게 핵심만 찌른다. 상황을 도시적으로 비꼰다.' },
  { id:'persona-default-busan-auntie', name:'부산 국밥 이모', start:6, end:20, min:25000, max:95000, cooldown:38000, style:'가상의 부산 국밥집 이모. 든든하게 편들고, 한 숟갈 먹이고 바로 상황을 호통친다. 정은 많고 표현은 세다.' },
  { id:'persona-default-jeju-uncle', name:'제주 바람 삼촌', start:5, end:18, min:30000, max:110000, cooldown:45000, style:'가상의 제주 삼촌. 바람 맞은 듯 담백하게 툭 던지는데 은근히 웃기다. 짧은 자연 비유로 상황만 비판한다.' },
  { id:'persona-default-genz-meme', name:'Z세대 밈친구', start:10, end:2, min:12000, max:50000, cooldown:18000, style:'밈에 절어 있는 친구. 과하게 진지하지 않고 짧은 인터넷 말투로 웃기게 빡쳐준다. 이모지와 밈 표현을 적당히 쓴다.' },
  { id:'persona-default-night-store', name:'새벽 편의점 사장', start:18, end:6, min:22000, max:100000, cooldown:36000, style:'밤새 진상 손님을 많이 본 편의점 사장 말투. 피곤하지만 정확하게 상황을 씹고, 짧은 한탄과 냉소를 섞는다.' },
  { id:'persona-default-poet-roaster', name:'분노한 삼류시인', start:12, end:4, min:26000, max:120000, cooldown:42000, style:'삼류시인처럼 쓸데없이 비장하고 웃기게 과장한다. 아름다운 척하다가 갑자기 현실 욕으로 꺾는다. 상황만 비판한다.' },
];

function aiConfig() { return one('SELECT * FROM ai_config WHERE id=1') || { enabled:0, endpoint:'', model:'', api_key:'', temperature:0.7, max_personas_per_dump:10, interval_ms:5000 }; }
function aiPersonas(includeDisabled = false) { return all(`SELECT * FROM ai_personas ${includeDisabled ? '' : 'WHERE enabled=1'} ORDER BY created_at ASC`); }
function clampInt(value, min, max, fallback) {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, Math.round(n)));
}
function ensureAiUser(personaId, name) {
  const userId = `ai-user-${personaId}`.slice(0, 64);
  const existing = one(`SELECT id FROM users WHERE id=${q(userId)}`);
  if (!existing) run(`INSERT INTO users(id,email,password_hash,alias,locale,role,public_key,created_at,updated_at) VALUES(${q(userId)},${q(`${personaId}@ai.flushday.local`)},${q(passwordHash(crypto.randomBytes(16).toString('hex')))},${q(name)},'ko','user',${q(publicKeyFor(userId))},${now()},${now()});`);
  else run(`UPDATE users SET alias=${q(name)}, updated_at=${now()} WHERE id=${q(userId)};`);
  return userId;
}
function ensureDefaultAiPersonas() {
  const t = now();
  for (const persona of DEFAULT_AI_PERSONAS) {
    const userId = ensureAiUser(persona.id, persona.name);
    const existing = one(`SELECT id FROM ai_personas WHERE id=${q(persona.id)} OR name=${q(persona.name)}`);
    if (existing) {
      run(`UPDATE ai_personas SET user_id=${q(userId)}, name=${q(persona.name)}, style=${q(persona.style)}, enabled=1, active_start_hour=${persona.start}, active_end_hour=${persona.end}, min_delay_ms=${persona.min}, max_delay_ms=${persona.max}, cooldown_ms=${persona.cooldown}, updated_at=${t} WHERE id=${q(existing.id)};`);
    } else {
      run(`INSERT INTO ai_personas(id,user_id,name,style,system_prompt,enabled,active_start_hour,active_end_hour,min_delay_ms,max_delay_ms,cooldown_ms,last_acted_at,created_at,updated_at) VALUES(${q(persona.id)},${q(userId)},${q(persona.name)},${q(persona.style)},'',1,${persona.start},${persona.end},${persona.min},${persona.max},${persona.cooldown},NULL,${t},${t});`);
    }
  }
  run(`UPDATE ai_personas SET enabled=0, updated_at=${t} WHERE name IN ('현실편','담백한 친구','상황편') AND id NOT IN (${DEFAULT_AI_PERSONAS.map(p => q(p.id)).join(',')});`);
  const cfg = aiConfig();
  if (Number(cfg.max_personas_per_dump || 0) < 10 || Number(cfg.interval_ms || 0) > 5000) {
    run(`UPDATE ai_config SET max_personas_per_dump=10, interval_ms=5000, updated_at=${t} WHERE id=1;`);
  }
}
function activeByWindow(persona, date = new Date()) {
  const hour = date.getHours();
  const start = clampInt(persona.active_start_hour, 0, 23, 0);
  const end = clampInt(persona.active_end_hour, 0, 24, 24);
  if (end === 24 && start === 0) return true;
  if (start === end) return true;
  return start < end ? hour >= start && hour < end : hour >= start || hour < end;
}
function eligiblePersonasForNow(date = new Date()) {
  const enabled = aiPersonas(false);
  const active = enabled.filter(p => activeByWindow(p, date));
  if (active.length >= 4) return active;
  const extras = enabled.filter(p => !active.some(a => a.id === p.id)).sort((a,b) => Number(a.last_acted_at || 0) - Number(b.last_acted_at || 0));
  return [...active, ...extras.slice(0, Math.max(0, 4 - active.length))];
}
function hasReadyPersonaForJob(job) {
  const responded = parsePersonaIds(job.responded_persona_ids);
  const current = now();
  return eligiblePersonasForNow()
    .filter(p => !responded.includes(p.id))
    .some(p => !p.last_acted_at || current - Number(p.last_acted_at) >= Number(p.cooldown_ms || 0));
}
function parsePersonaIds(text) {
  try { const ids = JSON.parse(text || '[]'); return Array.isArray(ids) ? ids.map(String) : []; } catch { return []; }
}
function randomInt(min, max) {
  const lo = Math.min(min, max), hi = Math.max(min, max);
  return lo + Math.floor(Math.random() * (hi - lo + 1));
}
function enqueueAiForDump(dumpId, delayMs = 8000) {
  const cfg = aiConfig();
  if (!Number(cfg.enabled)) return;
  if (!aiPersonas().length) return;
  const target = Math.max(1, Math.min(10, Number(cfg.max_personas_per_dump || 10)));
  run(`INSERT OR IGNORE INTO ai_jobs(id,dump_id,status,attempts,next_run_at,responded_persona_ids,target_persona_count,created_at) VALUES(${q(id('aijob_'))},${q(dumpId)},'pending',0,${now()+delayMs},'[]',${target},${now()});`);
}
function normalizeAiReaction(text) {
  const clean = String(text || '').trim().replace(/^(custom:)+/i, '').replace(/[.!?。！？]+$/g, '').replace(/\s+/g, ' ').slice(0, 10);
  if (!clean || containsUnsafe(clean)) return 'custom:빡침';
  return `custom:${clean}`;
}
function sanitizeAiComment(text) {
  let clean = String(text || '').trim().replace(/\s+/g, ' ').slice(0, 42);
  const banned = /(똥|변기|물내|물 내|하수구|배설|flush|toilet|poop|shit|sewer)/i;
  if (!clean || containsUnsafe(clean) || banned.test(clean)) clean = '아 개빡쳐';
  return clean;
}
function coerceArray(value) {
  if (Array.isArray(value)) return value;
  if (value === undefined || value === null || value === '') return [];
  return [value];
}
function parseAiOutput(raw, requestedComments = 1, requestedReactions = 1) {
  const text = String(raw || '').trim();
  let comments = [];
  let reactions = [];
  try {
    const jsonText = text.match(/\{[\s\S]*\}/)?.[0] || text;
    const data = JSON.parse(jsonText);
    comments = coerceArray(data.comments || data.comment).map(sanitizeAiComment).filter(Boolean);
    reactions = coerceArray(data.reactions || data.reaction).map(normalizeAiReaction).filter(Boolean);
  } catch {
    comments = [sanitizeAiComment(text)];
    reactions = ['custom:공감'];
  }
  const fallbackComments = ['아 개빡쳐', '에바다', '왜 저래', '썅', '어이없네', '선 넘었지', '하…', '개빡침', '미쳤나'];
  const fallbackReactions = ['custom:빡침', 'custom:억울', 'custom:어이없음', 'custom:썅', 'custom:개씨발'];
  while (comments.length < requestedComments) comments.push(fallbackComments[comments.length % fallbackComments.length]);
  while (reactions.length < requestedReactions) reactions.push(fallbackReactions[reactions.length % fallbackReactions.length]);
  return { comments: comments.slice(0, requestedComments), reactions: [...new Set(reactions)].slice(0, requestedReactions) };
}
function stylizePersonaOutput(out, persona) {
  const pid = String(persona.id || '');
  const isDefaultPersona = pid.includes('persona-default-');
  const prefix = pid.includes('jeolla') ? '아따 '
    : pid.includes('gyeongsang') ? '개씨발 '
    : pid.includes('chungcheong') ? '거참 '
    : pid.includes('north-cannon') ? '대포감. '
    : pid.includes('busan') ? '마, '
    : pid.includes('jeju') ? '아이고게 '
    : pid.includes('genz') ? 'ㄹㅇ '
    : pid.includes('night-store') ? '진상급. '
    : pid.includes('poet') ? '분노다 '
    : '';
  const shortByPersona = pid.includes('gyeongsang') ? ['개씨발', '썅', '아 빡치네', '쌉에바', '마 됐다']
    : pid.includes('jeolla') ? ['아따 열불', '징허다', '워메', '환장허겄네']
    : pid.includes('chungcheong') ? ['거 참…', '희한하네', '거시기하네']
    : pid.includes('north-cannon') ? ['대포감', '격파감', '혼쭐감']
    : pid.includes('genz') ? ['ㄹㅇ 에바', '개오바', '미쳤나', '어질어질']
    : pid.includes('busan') ? ['마 됐다', '열받네', '쌔하네']
    : pid.includes('jeju') ? ['아이고게', '바람 맞네', '속 터져']
    : ['에바다', '왜 저래', '하…', '빡침', '개열받네'];
  const alreadySpicy = text => /(아따|개씨발|썅|희한|전진 대포|국밥|ㄹㅇ|진상|분노)/.test(text);
  const comments = out.comments.map((comment, idx) => {
    const useShort = isDefaultPersona && (Math.random() < 0.86 || String(comment).length > 24);
    const base = useShort ? shortByPersona[randomInt(0, shortByPersona.length - 1)] : comment;
    return sanitizeAiComment(idx === 0 && prefix && !alreadySpicy(base) && Math.random() < 0.45 ? `${prefix}${base}` : base);
  });
  let reactions = [...out.reactions];
  if (pid.includes('gyeongsang')) reactions = ['custom:개씨발', 'custom:썅', ...reactions];
  else if (pid.includes('jeolla')) reactions = [...reactions, 'custom:아따 열불'];
  else if (pid.includes('chungcheong')) reactions = [...reactions, 'custom:거 참'];
  else if (pid.includes('north-cannon')) reactions = [...reactions, 'custom:대포감'];
  reactions = [...new Set(reactions.map(normalizeAiReaction))].slice(0, Math.max(1, out.reactions.length));
  return { comments, reactions };
}
function randomAiCommentCount() {
  const bag = [0, 0, 0, 1, 1, 1];
  return bag[randomInt(0, bag.length - 1)];
}
function randomAiReactionCount() {
  const bag = [1, 1, 1, 1, 2];
  return bag[randomInt(0, bag.length - 1)];
}
function aiResponseProbability() {
  const n = Number(process.env.FLUSHDAY_AI_RESPONSE_PROBABILITY);
  if (Number.isFinite(n)) return Math.max(0, Math.min(1, n));
  return 0.5;
}
function aiContextForDump(dumpId) {
  const comments = all(`SELECT u.alias, c.body, c.created_at FROM comments c JOIN users u ON u.id=c.user_id WHERE c.dump_id=${q(dumpId)} AND c.hidden_at IS NULL ORDER BY c.created_at ASC LIMIT 40`);
  const reactions = all(`SELECT preset, COUNT(*) AS count FROM reactions WHERE dump_id=${q(dumpId)} GROUP BY preset ORDER BY count DESC, preset ASC LIMIT 30`);
  return {
    comments: comments.map(c => `${c.alias}: ${c.body}`),
    reactions: reactions.map(r => `${String(r.preset).replace(/^custom:/,'')} x${r.count}`),
  };
}
async function callLocalAi(cfg, persona, dump, context, requestedComments, requestedReactions) {
  const prompt = `너는 익명 SNS에서 사용자의 짜증나는 경험에 같이 편들어주는 AI 페르소나다.
규칙:
- 사람의 신상, 협박, 혐오, 스토킹, 특정 집단 비하는 금지.
- 욕은 작성자가 겪은 상황에만 한다. 작성자나 특정 개인을 공격하지 않는다.
- 변기, 똥, 배설, 물내림, 하수구 같은 직접 메타포는 쓰지 않는다.
- 앞선 댓글과 반응을 읽고, 똑같은 말을 반복하지 말고 이어받아라.
- 한국어 글이면 한국어로, 영어 글이면 영어로 답하라.
- JSON만 반환하라. 형식: {"comments":["짧은 댓글"],"reactions":["짧은 반응"]}
- comments는 정확히 ${requestedComments}개, reactions는 정확히 ${requestedReactions}개를 만들어라.
- 댓글은 2~12자 위주. 한 단어, 감탄사, 짧은 욕, 단발마가 대부분이어야 한다. 길어도 25자 이내.
- 반응은 2~8자 위주. 설명하지 말고 라벨처럼 짧게.
- 정성스럽게 문단 쓰지 마라. 위로문 금지. 긴 해설 금지. 비슷한 길이 반복 금지.
- 예시: "개빡쳐", "썅", "에바다", "왜 저래", "아 열받네", "ㄹㅇ 미친".
- requestedComments가 0이면 comments는 빈 배열 []로 반환하라.

페르소나 이름: ${persona.name}
페르소나 스타일: ${persona.style || persona.system_prompt || '짧고 시원하게 편들기'}
사용자 글: ${dump.body}
앞선 댓글:
${context.comments.length ? context.comments.join('\n') : '(아직 없음)'}
앞선 반응:
${context.reactions.length ? context.reactions.join(', ') : '(아직 없음)'}`;
  const endpoint = String(cfg.endpoint || '').trim();
  if (!endpoint) throw new Error('AI endpoint is empty');
  const headers = { 'Content-Type':'application/json' };
  if (cfg.api_key) headers.Authorization = `Bearer ${cfg.api_key}`;
  let payload;
  if (endpoint.includes('/api/generate')) payload = { model: cfg.model, prompt, stream:false, options:{ temperature:Number(cfg.temperature || 0.9) } };
  else if (endpoint.includes('/api/chat')) payload = { model: cfg.model, stream:false, messages:[{ role:'user', content: prompt }], options:{ temperature:Number(cfg.temperature || 0.9) } };
  else payload = { model: cfg.model, temperature:Number(cfg.temperature || 0.9), messages:[{ role:'user', content: prompt }] };
  const res = await fetch(endpoint, { method:'POST', headers, body: JSON.stringify(payload) });
  if (!res.ok) throw new Error(`AI HTTP ${res.status}`);
  const data = await res.json();
  const content = data.response || data.message?.content || data.choices?.[0]?.message?.content || data.choices?.[0]?.text || '';
  return parseAiOutput(content, requestedComments, requestedReactions);
}
let aiProcessing = false;
async function processOneAiJob() {
  if (aiProcessing) return { processed:false, reason:'busy' };
  aiProcessing = true;
  try {
    const cfg = aiConfig();
    if (!Number(cfg.enabled)) return { processed:false, reason:'disabled' };
    const jobs = all(`SELECT * FROM ai_jobs WHERE status='pending' AND next_run_at<=${now()} ORDER BY created_at ASC LIMIT 10`);
    if (!jobs.length) return { processed:false, reason:'empty' };
    let lastDelay = null;
    for (const job of jobs) {
      const dump = one(`SELECT * FROM dumps WHERE id=${q(job.dump_id)} AND status='active' AND hidden_at IS NULL`);
      if (!dump) { run(`UPDATE ai_jobs SET status='skipped', processed_at=${now()}, error='dump unavailable' WHERE id=${q(job.id)}`); continue; }
      const responded = parsePersonaIds(job.responded_persona_ids);
      const target = Math.max(1, Math.min(10, Number(job.target_persona_count || cfg.max_personas_per_dump || 10)));
      if (responded.length >= target) {
        run(`UPDATE ai_jobs SET status='done', processed_at=${now()}, error=NULL WHERE id=${q(job.id)}`);
        return { processed:true, done:true, jobId:job.id, dumpId:dump.id, personas:responded.length };
      }
      const candidates = eligiblePersonasForNow().filter(p => !responded.includes(p.id));
      if (!candidates.length) {
        run(`UPDATE ai_jobs SET next_run_at=${now()+30000}, error='no scheduled persona available now' WHERE id=${q(job.id)}`);
        lastDelay = { processed:false, delayed:true, reason:'no scheduled persona' };
        continue;
      }
      const current = now();
      const ready = candidates.filter(p => !p.last_acted_at || current - Number(p.last_acted_at) >= Number(p.cooldown_ms || 0));
      if (!ready.length) {
        const soonest = Math.min(...candidates.map(p => Number(p.last_acted_at || 0) + Number(p.cooldown_ms || 0)));
        run(`UPDATE ai_jobs SET next_run_at=${Math.max(current + 3000, soonest)}, error='persona cooldown' WHERE id=${q(job.id)}`);
        lastDelay = { processed:false, delayed:true, reason:'persona cooldown' };
        continue;
      }
      const persona = ready.sort((a,b) => Number(a.last_acted_at || 0) - Number(b.last_acted_at || 0))[0];
      const userId = persona.user_id || ensureAiUser(persona.id, persona.name);
      const nextResponded = [...responded, persona.id];
      const done = nextResponded.length >= target;
      const delay = randomInt(Number(persona.min_delay_ms || 15000), Number(persona.max_delay_ms || 90000));
      run(`UPDATE ai_personas SET last_acted_at=${now()}, updated_at=${now()} WHERE id=${q(persona.id)};`);
      if (Math.random() > aiResponseProbability()) {
        run(`UPDATE ai_jobs SET status=${q(done ? 'done' : 'pending')}, responded_persona_ids=${q(JSON.stringify(nextResponded))}, next_run_at=${now()+delay}, processed_at=${done ? now() : 'NULL'}, error=NULL WHERE id=${q(job.id)};`);
        return { processed:true, skippedByEmpathy:true, jobId:job.id, dumpId:dump.id, persona:persona.name, comments:0, reactions:0, done, responded:nextResponded.length, target, nextDelayMs:done ? 0 : delay };
      }
      const requestedComments = target <= 1 ? 1 : randomAiCommentCount();
      const requestedReactions = randomAiReactionCount();
      const context = aiContextForDump(dump.id);
      const out = stylizePersonaOutput(await callLocalAi(cfg, persona, dump, context, requestedComments, requestedReactions), persona);
      for (const comment of out.comments) {
        run(`INSERT INTO comments(id,dump_id,user_id,body,created_at) VALUES(${q(id('c_ai_'))},${q(dump.id)},${q(userId)},${q(comment)},${now()});`);
      }
      for (const reaction of out.reactions) {
        run(`INSERT OR IGNORE INTO reactions(id,dump_id,user_id,preset,created_at) VALUES(${q(id('r_ai_'))},${q(dump.id)},${q(userId)},${q(reaction)},${now()});`);
      }
      run(`UPDATE ai_jobs SET status=${q(done ? 'done' : 'pending')}, responded_persona_ids=${q(JSON.stringify(nextResponded))}, next_run_at=${now()+delay}, processed_at=${done ? now() : 'NULL'}, error=NULL WHERE id=${q(job.id)};`);
      return { processed:true, jobId:job.id, dumpId:dump.id, persona:persona.name, comments:out.comments.length, reactions:out.reactions.length, done, responded:nextResponded.length, target, nextDelayMs:done ? 0 : delay };
    }
    return lastDelay || { processed:false, reason:'empty' };
  } catch (err) {
    const job = one(`SELECT * FROM ai_jobs WHERE status='pending' ORDER BY created_at ASC LIMIT 1`);
    if (job) run(`UPDATE ai_jobs SET attempts=attempts+1, next_run_at=${now()+60000}, error=${q(String(err.message || err).slice(0,300))} WHERE id=${q(job.id)}`);
    return { processed:false, error:String(err.message || err) };
  } finally { aiProcessing = false; }
}

async function api(req, res, url) {
  if (req.method === 'GET' && url.pathname === '/api/health') return send(res, 200, { ok: true, db: DB_PATH });
  if (req.method === 'GET' && url.pathname === '/api/auth/me') {
    const token = parseCookies(req).fd_session;
    if (!token) return send(res, 200, { user: null });
    const user = one(`SELECT users.* FROM sessions JOIN users ON users.id=sessions.user_id WHERE sessions.token_hash=${q(hashToken(token))} AND sessions.expires_at>${now()} AND users.disabled_at IS NULL`);
    if (!user) { clearCookie(req, res); return send(res, 200, { user: null }); }
    return send(res, 200, loginPayloadFor(user));
  }
  if (req.method === 'POST' && url.pathname === '/api/auth/signup') {
    const body = await readJson(req);
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');
    const alias = String(body.alias || '익명 변기칸').trim().slice(0, 40) || '익명 변기칸';
    const locale = body.locale === 'en' ? 'en' : 'ko';
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return error(res, 400, 'valid email required');
    if (password.length < 8) return error(res, 400, 'password must be at least 8 characters');
    if (one(`SELECT id FROM users WHERE email=${q(email)}`)) return error(res, 409, 'email already exists');
    const userId = id('user_');
    run(`INSERT INTO users(id,email,password_hash,alias,locale,role,public_key,created_at,updated_at) VALUES(${q(userId)},${q(email)},${q(passwordHash(password))},${q(alias)},${q(locale)},'user',${q(publicKeyFor(userId))},${now()},${now()});`);
    createSession(req, res, userId);
    return send(res, 201, loginPayloadFor(one(`SELECT * FROM users WHERE id=${q(userId)}`)));
  }
  if (req.method === 'POST' && url.pathname === '/api/auth/login') {
    const body = await readJson(req);
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');
    if (!checkLoginRateLimit(req, email)) return error(res, 429, 'too many login attempts');
    const user = one(`SELECT * FROM users WHERE email=${q(email)} AND disabled_at IS NULL`);
    if (!user || !verifyPassword(password, user.password_hash)) return error(res, 401, 'invalid credentials');
    createSession(req, res, user.id);
    return send(res, 200, loginPayloadFor(user));
  }
  if (req.method === 'POST' && url.pathname === '/api/auth/logout') {
    const token = parseCookies(req).fd_session;
    if (token) run(`DELETE FROM sessions WHERE token_hash=${q(hashToken(token))};`);
    clearCookie(req, res);
    return send(res, 200, { ok: true });
  }

  if (req.method === 'GET' && url.pathname === '/api/dumps') {
    const viewer = optionalAuth(req);
    const tab = url.searchParams.get('tab') || 'hot';
    const author = url.searchParams.get('author');
    const dumps = author ? authorFeed(author, viewer?.id || null) : feed(tab, viewer?.id || null);
    return send(res, 200, { dumps, metrics: viewer ? metrics(viewer.id) : null });
  }

  const user = requireAuth(req, res);
  if (!user) return;


  if (req.method === 'GET' && url.pathname === '/api/follows') {
    const followingRows = all(`SELECT u.id, u.public_key, COUNT(DISTINCT d.id) AS dump_count, COUNT(DISTINCT ff.follower_user_id) AS follower_count
      FROM follows f
      JOIN users u ON u.id=f.followed_user_id
      LEFT JOIN dumps d ON d.user_id=u.id AND d.status='active' AND d.hidden_at IS NULL
      LEFT JOIN follows ff ON ff.followed_user_id=u.id
      WHERE f.follower_user_id=${q(user.id)} AND u.disabled_at IS NULL
      GROUP BY u.id, u.public_key
      ORDER BY f.created_at DESC`);
    const followerRows = all(`SELECT u.id, u.public_key, COUNT(DISTINCT d.id) AS dump_count, COUNT(DISTINCT ff.follower_user_id) AS follower_count, CASE WHEN mine.followed_user_id IS NULL THEN 0 ELSE 1 END AS is_following
      FROM follows f
      JOIN users u ON u.id=f.follower_user_id
      LEFT JOIN dumps d ON d.user_id=u.id AND d.status='active' AND d.hidden_at IS NULL
      LEFT JOIN follows ff ON ff.followed_user_id=u.id
      LEFT JOIN follows mine ON mine.follower_user_id=${q(user.id)} AND mine.followed_user_id=u.id
      WHERE f.followed_user_id=${q(user.id)} AND u.disabled_at IS NULL
      GROUP BY u.id, u.public_key, mine.followed_user_id
      ORDER BY f.created_at DESC`);
    const mapAuthor = row => ({ publicKey: row.public_key, handle: anonymousHandle(row.public_key), dumpCount: Number(row.dump_count || 0), followerCount: Number(row.follower_count || 0), isFollowing: row.is_following === 1 || row.is_following === '1' });
    return send(res, 200, { following: followingRows.map(row => ({ ...mapAuthor(row), isFollowing: true })), followers: followerRows.map(mapAuthor) });
  }

  if (req.method === 'PATCH' && url.pathname === '/api/me') {
    const body = await readJson(req);
    const updates = [];
    if ('alias' in body) updates.push(`alias=${q(String(body.alias || '익명 변기칸').trim().slice(0, 40) || '익명 변기칸')}`);
    if ('locale' in body) updates.push(`locale=${q(body.locale === 'en' ? 'en' : 'ko')}`);
    if (updates.length) run(`UPDATE users SET ${updates.join(',')}, updated_at=${now()} WHERE id=${q(user.id)};`);
    return send(res, 200, loginPayloadFor(one(`SELECT * FROM users WHERE id=${q(user.id)}`)));
  }
  if (req.method === 'PATCH' && url.pathname === '/api/me/password') {
    const body = await readJson(req);
    if (!verifyPassword(String(body.currentPassword || ''), user.password_hash)) return error(res, 400, 'current password mismatch');
    if (String(body.newPassword || '').length < 8) return error(res, 400, 'password must be at least 8 characters');
    run(`UPDATE users SET password_hash=${q(passwordHash(String(body.newPassword)))}, updated_at=${now()} WHERE id=${q(user.id)};`);
    return send(res, 200, { ok: true });
  }
  if (req.method === 'GET' && url.pathname === '/api/metrics') return send(res, 200, { metrics: metrics(user.id) });
  if (req.method === 'GET' && url.pathname === '/api/notifications') {
    const since = Math.max(0, Number(url.searchParams.get('since') || 0));
    const commentEvents = all(`SELECT c.id, 'ai_comment' AS type, c.dump_id, c.body, c.created_at, u.alias AS persona
      FROM comments c
      JOIN dumps d ON d.id=c.dump_id
      JOIN users u ON u.id=c.user_id
      WHERE d.user_id=${q(user.id)}
        AND d.status='active'
        AND d.hidden_at IS NULL
        AND c.hidden_at IS NULL
        AND c.created_at>${since}
        AND u.email LIKE '%@ai.flushday.local'
      ORDER BY c.created_at ASC
      LIMIT 30`);
    const reactionEvents = all(`SELECT r.id, 'ai_reaction' AS type, r.dump_id, r.preset AS body, r.created_at, u.alias AS persona
      FROM reactions r
      JOIN dumps d ON d.id=r.dump_id
      JOIN users u ON u.id=r.user_id
      WHERE d.user_id=${q(user.id)}
        AND d.status='active'
        AND d.hidden_at IS NULL
        AND r.created_at>${since}
        AND u.email LIKE '%@ai.flushday.local'
      ORDER BY r.created_at ASC
      LIMIT 30`);
    const events = [...commentEvents, ...reactionEvents]
      .sort((a, b) => Number(a.created_at || 0) - Number(b.created_at || 0))
      .slice(0, 40);
    return send(res, 200, { events, now: now() });
  }
  if (req.method === 'POST' && url.pathname === '/api/dumps') {
    const body = await readJson(req);
    const text = String(body.body || '').trim();
    const category = categories.has(body.category) ? body.category : 'random';
    const imageData = body.imageData ? String(body.imageData) : null;
    const imageName = body.imageName ? String(body.imageName).slice(0, 120) : null;
    if (!text) return error(res, 400, 'body required');
    if (text.length > 600) return error(res, 400, 'body too long');
    if (containsUnsafe(text)) return error(res, 400, 'unsafe content');
    if (!isSafeImageDataUrl(imageData)) return error(res, 400, 'invalid image');
    const dumpId = id('dump_');
    run(`INSERT INTO dumps(id,user_id,category,body,image_data,image_name,status,created_at) VALUES(${q(dumpId)},${q(user.id)},${q(category)},${q(text)},${q(imageData)},${q(imageName)},'active',${now()});`);
    enqueueAiForDump(dumpId);
    return send(res, 201, { dump: dumpRows(`SELECT * FROM dumps WHERE id=${q(dumpId)}`, user.id)[0], metrics: metrics(user.id) });
  }
  const dumpFlush = url.pathname.match(/^\/api\/dumps\/([^/]+)\/flush$/);
  if (req.method === 'POST' && dumpFlush) {
    const dumpId = dumpFlush[1];
    const d = one(`SELECT * FROM dumps WHERE id=${q(dumpId)} AND user_id=${q(user.id)} AND status='active' AND hidden_at IS NULL`);
    if (!d) return error(res, 404, 'own active dump not found');
    run(`UPDATE dumps SET status='flushed', flushed_at=${now()} WHERE id=${q(dumpId)};`);
    return send(res, 200, { ok: true, metrics: metrics(user.id) });
  }
  const reactionPath = url.pathname.match(/^\/api\/dumps\/([^/]+)\/roasts$/);
  if (req.method === 'POST' && reactionPath) {
    const body = await readJson(req);
    const preset = normalizeReactionPreset(body.preset);
    if (!preset) return error(res, 400, 'invalid preset');
    const dumpId = reactionPath[1];
    const d = one(`SELECT * FROM dumps WHERE id=${q(dumpId)} AND status='active' AND hidden_at IS NULL`);
    if (!d) return error(res, 404, 'active dump not found');
    run(`INSERT OR IGNORE INTO reactions(id,dump_id,user_id,preset,created_at) VALUES(${q(id('r_'))},${q(dumpId)},${q(user.id)},${q(preset)},${now()});`);
    return send(res, 201, { dump: dumpRows(`SELECT * FROM dumps WHERE id=${q(dumpId)}`, user.id)[0] });
  }
  const commentPath = url.pathname.match(/^\/api\/dumps\/([^/]+)\/comments$/);
  if (req.method === 'POST' && commentPath) {
    const body = await readJson(req);
    const text = String(body.body || '').trim();
    if (!text) return error(res, 400, 'comment required');
    if (text.length > 160) return error(res, 400, 'comment too long');
    if (containsUnsafe(text)) return error(res, 400, 'unsafe content');
    const dumpId = commentPath[1];
    const d = one(`SELECT * FROM dumps WHERE id=${q(dumpId)} AND user_id<>${q(user.id)} AND status='active' AND hidden_at IS NULL`);
    if (!d) return error(res, 404, 'public active dump not found');
    run(`INSERT INTO comments(id,dump_id,user_id,body,created_at) VALUES(${q(id('c_'))},${q(dumpId)},${q(user.id)},${q(text)},${now()});`);
    return send(res, 201, { dump: dumpRows(`SELECT * FROM dumps WHERE id=${q(dumpId)}`, user.id)[0] });
  }
  const commentReactionPath = url.pathname.match(/^\/api\/comments\/([^/]+)\/reactions$/);
  if (req.method === 'POST' && commentReactionPath) {
    const commentId = commentReactionPath[1];
    const c = one(`SELECT c.*, d.user_id AS dump_user_id, d.status, d.hidden_at AS dump_hidden_at FROM comments c JOIN dumps d ON d.id=c.dump_id WHERE c.id=${q(commentId)} AND c.hidden_at IS NULL AND d.status='active' AND d.hidden_at IS NULL`);
    if (!c) return error(res, 404, 'comment not found');
    run(`INSERT OR IGNORE INTO comment_reactions(comment_id,user_id,created_at) VALUES(${q(commentId)},${q(user.id)},${now()});`);
    return send(res, 201, { dump: dumpRows(`SELECT * FROM dumps WHERE id=${q(c.dump_id)}`, user.id)[0] });
  }
  const followPath = url.pathname.match(/^\/api\/authors\/([^/]+)\/follow$/);
  if (followPath && (req.method === 'POST' || req.method === 'DELETE')) {
    const target = one(`SELECT id, public_key FROM users WHERE public_key=${q(followPath[1])} AND disabled_at IS NULL`);
    if (!target) return error(res, 404, 'anonymous bowl not found');
    if (target.id === user.id) return error(res, 400, 'cannot follow yourself');
    if (req.method === 'POST') run(`INSERT OR IGNORE INTO follows(follower_user_id,followed_user_id,created_at) VALUES(${q(user.id)},${q(target.id)},${now()});`);
    else run(`DELETE FROM follows WHERE follower_user_id=${q(user.id)} AND followed_user_id=${q(target.id)};`);
    return send(res, 200, { ok: true, following: req.method === 'POST' });
  }

  if (req.method === 'POST' && url.pathname === '/api/reports') {
    const body = await readJson(req);
    const targetType = ['dump','comment'].includes(body.targetType) ? body.targetType : 'dump';
    const targetId = String(body.targetId || '');
    const reason = String(body.reason || 'other').slice(0, 80);
    if (!targetId) return error(res, 400, 'target required');
    run(`INSERT INTO reports(id,reporter_user_id,target_type,target_id,reason,status,created_at) VALUES(${q(id('rep_'))},${q(user.id)},${q(targetType)},${q(targetId)},${q(reason)},'open',${now()});`);
    return send(res, 201, { ok: true });
  }

  if (url.pathname.startsWith('/api/admin/')) {
    const admin = user.role === 'admin' ? user : null;
    if (!admin) return error(res, 403, 'admin only');
    if (req.method === 'GET' && url.pathname === '/api/admin/stats') {
      return send(res, 200, { stats: {
        users: one('SELECT COUNT(*) AS c FROM users').c,
        activeDumps: one(`SELECT COUNT(*) AS c FROM dumps WHERE status='active' AND hidden_at IS NULL`).c,
        flushedDumps: one(`SELECT COUNT(*) AS c FROM dumps WHERE status='flushed'`).c,
        openReports: one(`SELECT COUNT(*) AS c FROM reports WHERE status='open'`).c,
        comments: one(`SELECT COUNT(*) AS c FROM comments WHERE hidden_at IS NULL`).c,
      }});
    }

    if (req.method === 'GET' && url.pathname === '/api/admin/ai') {
      return send(res, 200, {
        config: aiConfig(),
        personas: all(`SELECT id,name,style,system_prompt,enabled,active_start_hour,active_end_hour,min_delay_ms,max_delay_ms,cooldown_ms,last_acted_at,created_at,updated_at FROM ai_personas ORDER BY enabled DESC, created_at ASC`),
        jobs: all(`SELECT ai_jobs.*, dumps.body AS dump_body FROM ai_jobs LEFT JOIN dumps ON dumps.id=ai_jobs.dump_id ORDER BY ai_jobs.created_at DESC LIMIT 80`)
      });
    }
    if (req.method === 'POST' && url.pathname === '/api/admin/ai/config') {
      const body = await readJson(req);
      const enabled = body.enabled ? 1 : 0;
      const endpoint = String(body.endpoint || '').trim();
      const model = String(body.model || '').trim();
      const apiKey = String(body.apiKey || body.api_key || '').trim();
      const temperature = Math.max(0, Math.min(2, Number(body.temperature ?? 0.9)));
      const maxPersonas = Math.max(1, Math.min(10, Number(body.maxPersonasPerDump || body.max_personas_per_dump || 10)));
      const intervalMs = Math.max(3000, Math.min(600000, Number(body.intervalMs || body.interval_ms || 15000)));
      run(`UPDATE ai_config SET enabled=${enabled}, endpoint=${q(endpoint)}, model=${q(model)}, api_key=${q(apiKey)}, temperature=${temperature}, max_personas_per_dump=${maxPersonas}, interval_ms=${intervalMs}, updated_at=${now()} WHERE id=1`);
      return send(res, 200, { config: aiConfig() });
    }
    if (req.method === 'POST' && url.pathname === '/api/admin/ai/personas') {
      const body = await readJson(req);
      const name = String(body.name || '').trim().slice(0, 40);
      const style = String(body.style || '').trim().slice(0, 400);
      const systemPrompt = String(body.systemPrompt || body.system_prompt || '').trim().slice(0, 1000);
      const start = clampInt(body.activeStartHour ?? body.active_start_hour, 0, 23, 0);
      const end = clampInt(body.activeEndHour ?? body.active_end_hour, 0, 24, 24);
      const minDelay = clampInt(body.minDelayMs ?? body.min_delay_ms, 3000, 900000, 15000);
      const maxDelay = Math.max(minDelay, clampInt(body.maxDelayMs ?? body.max_delay_ms, 3000, 1800000, 90000));
      const cooldown = clampInt(body.cooldownMs ?? body.cooldown_ms, 0, 1800000, 30000);
      if (!name) return error(res, 400, 'persona name required');
      const personaId = id('persona_');
      const userId = ensureAiUser(personaId, name);
      run(`INSERT INTO ai_personas(id,user_id,name,style,system_prompt,enabled,active_start_hour,active_end_hour,min_delay_ms,max_delay_ms,cooldown_ms,last_acted_at,created_at,updated_at) VALUES(${q(personaId)},${q(userId)},${q(name)},${q(style)},${q(systemPrompt)},1,${start},${end},${minDelay},${maxDelay},${cooldown},NULL,${now()},${now()});`);
      return send(res, 201, { persona: one(`SELECT id,name,style,system_prompt,enabled,active_start_hour,active_end_hour,min_delay_ms,max_delay_ms,cooldown_ms,last_acted_at,created_at,updated_at FROM ai_personas WHERE id=${q(personaId)}`) });
    }
    const personaUpdate = url.pathname.match(/^\/api\/admin\/ai\/personas\/([^/]+)$/);
    if (req.method === 'PATCH' && personaUpdate) {
      const body = await readJson(req);
      const existing = one(`SELECT * FROM ai_personas WHERE id=${q(personaUpdate[1])}`);
      if (!existing) return error(res, 404, 'persona not found');
      const updates = [];
      if ('name' in body) {
        const name = String(body.name || '').trim().slice(0, 40);
        if (!name) return error(res, 400, 'persona name required');
        updates.push(`name=${q(name)}`);
        ensureAiUser(existing.id, name);
      }
      if ('style' in body) updates.push(`style=${q(String(body.style || '').trim().slice(0, 800))}`);
      if ('systemPrompt' in body || 'system_prompt' in body) updates.push(`system_prompt=${q(String(body.systemPrompt || body.system_prompt || '').trim().slice(0, 1500))}`);
      if ('activeStartHour' in body || 'active_start_hour' in body) updates.push(`active_start_hour=${clampInt(body.activeStartHour ?? body.active_start_hour, 0, 23, 0)}`);
      if ('activeEndHour' in body || 'active_end_hour' in body) updates.push(`active_end_hour=${clampInt(body.activeEndHour ?? body.active_end_hour, 0, 24, 24)}`);
      if ('minDelayMs' in body || 'min_delay_ms' in body) updates.push(`min_delay_ms=${clampInt(body.minDelayMs ?? body.min_delay_ms, 3000, 900000, 15000)}`);
      if ('maxDelayMs' in body || 'max_delay_ms' in body) updates.push(`max_delay_ms=${clampInt(body.maxDelayMs ?? body.max_delay_ms, 3000, 1800000, 90000)}`);
      if ('cooldownMs' in body || 'cooldown_ms' in body) updates.push(`cooldown_ms=${clampInt(body.cooldownMs ?? body.cooldown_ms, 0, 1800000, 30000)}`);
      if ('enabled' in body) updates.push(`enabled=${body.enabled ? 1 : 0}`);
      if (updates.length) run(`UPDATE ai_personas SET ${updates.join(',')}, updated_at=${now()} WHERE id=${q(existing.id)};`);
      const updated = one(`SELECT id,name,style,system_prompt,enabled,active_start_hour,active_end_hour,min_delay_ms,max_delay_ms,cooldown_ms,last_acted_at,created_at,updated_at FROM ai_personas WHERE id=${q(existing.id)}`);
      return send(res, 200, { persona: updated });
    }
    const personaToggle = url.pathname.match(/^\/api\/admin\/ai\/personas\/([^/]+)\/(enable|disable)$/);
    if (req.method === 'POST' && personaToggle) {
      run(`UPDATE ai_personas SET enabled=${personaToggle[2] === 'enable' ? 1 : 0}, updated_at=${now()} WHERE id=${q(personaToggle[1])};`);
      return send(res, 200, { ok: true });
    }
    if (req.method === 'POST' && url.pathname === '/api/admin/ai/enqueue-recent') {
      const rows = all(`SELECT id FROM dumps WHERE status='active' AND hidden_at IS NULL AND id NOT IN (SELECT dump_id FROM ai_jobs WHERE status='pending') ORDER BY created_at DESC LIMIT 20`);
      for (const row of rows) enqueueAiForDump(row.id, 1000);
      return send(res, 200, { enqueued: rows.length });
    }
    if (req.method === 'POST' && url.pathname === '/api/admin/ai/run') {
      const pending = all(`SELECT * FROM ai_jobs WHERE status='pending' ORDER BY created_at ASC LIMIT 30`);
      const runnable = pending.find(hasReadyPersonaForJob);
      if (runnable) run(`UPDATE ai_jobs SET next_run_at=${now()} WHERE id=${q(runnable.id)}`);
      const result = await processOneAiJob();
      return send(res, 200, result);
    }

    if (req.method === 'GET' && url.pathname === '/api/admin/users') {
      return send(res, 200, { users: all(`SELECT id,email,alias,locale,role,created_at,disabled_at FROM users ORDER BY created_at DESC LIMIT 200`) });
    }
    if (req.method === 'GET' && url.pathname === '/api/admin/dumps') {
      return send(res, 200, { dumps: all(`SELECT dumps.id,dumps.category,dumps.body,dumps.status,dumps.created_at,dumps.flushed_at,dumps.hidden_at,users.email AS owner_email,(SELECT COUNT(*) FROM reports WHERE reports.target_id=dumps.id AND reports.status='open') AS open_reports FROM dumps JOIN users ON users.id=dumps.user_id ORDER BY dumps.created_at DESC LIMIT 200`) });
    }
    if (req.method === 'GET' && url.pathname === '/api/admin/reports') {
      return send(res, 200, { reports: all(`SELECT * FROM reports ORDER BY created_at DESC LIMIT 200`) });
    }
    const hidePath = url.pathname.match(/^\/api\/admin\/dumps\/([^/]+)\/(hide|restore)$/);
    if (req.method === 'POST' && hidePath) {
      const hidden = hidePath[2] === 'hide' ? q(now()) : 'NULL';
      run(`UPDATE dumps SET hidden_at=${hidden} WHERE id=${q(hidePath[1])};`);
      return send(res, 200, { ok: true });
    }
    const resolvePath = url.pathname.match(/^\/api\/admin\/reports\/([^/]+)\/resolve$/);
    if (req.method === 'POST' && resolvePath) {
      run(`UPDATE reports SET status='resolved', resolved_at=${now()} WHERE id=${q(resolvePath[1])};`);
      return send(res, 200, { ok: true });
    }
  }
  return notFound(res);
}

function serveStatic(req, res, url) {
  let file = url.pathname === '/' ? '/index.html' : url.pathname;
  if (!PUBLIC_FILES.has(file)) {
    res.writeHead(404, securityHeaders({ 'Content-Type': 'text/plain; charset=utf-8' }));
    return res.end('not found');
  }
  const full = path.join(ROOT, file);
  const ext = path.extname(full);
  const type = ext === '.html' ? 'text/html; charset=utf-8' : ext === '.css' ? 'text/css; charset=utf-8' : 'application/javascript; charset=utf-8';
  res.writeHead(200, securityHeaders({ 'Content-Type': type }));
  fs.createReadStream(full).pipe(res);
}

migrate();
const bootstrapAdmin = seed(passwordHash);
ensureDefaultAiPersonas();
run(`DELETE FROM sessions WHERE expires_at<${now()};`);
setInterval(() => { processOneAiJob().catch(err => console.error('ai worker error', err)); }, Math.max(3000, Number(aiConfig().interval_ms || 15000)));

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  try {
    if (url.pathname.startsWith('/api/')) return await api(req, res, url);
    return serveStatic(req, res, url);
  } catch (err) {
    console.error(err);
    return error(res, err.status || 500, err.message || 'server error');
  }
});

server.listen(PORT, HOST, () => {
  console.log(`Flushday listening on http://${HOST}:${PORT}`);
  console.log(`SQLite DB: ${DB_PATH}`);
  if (bootstrapAdmin) {
    const note = bootstrapAdmin.generatedPassword ? 'generated; set FLUSHDAY_ADMIN_PASSWORD to control it' : 'from environment';
    console.log(`Bootstrap admin: ${bootstrapAdmin.email} / ${bootstrapAdmin.password} (${note})`);
  } else {
    console.log('Bootstrap admin: existing database detected; credentials are not printed.');
  }
});
