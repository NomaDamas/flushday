const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const ROOT = __dirname;
const DATA_DIR = path.join(ROOT, 'data');
const DB_PATH = process.env.FLUSHDAY_DB || path.join(DATA_DIR, 'flushday.sqlite');
const SQLITE = process.env.SQLITE3_BIN || findSqlite();

function findSqlite() {
  const candidates = [
    '/usr/bin/sqlite3',
    '/bin/sqlite3',
  ];
  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) return candidate;
  }
  try {
    return execFileSync('bash', ['-lc', 'command -v sqlite3'], { encoding: 'utf8' }).trim();
  } catch {
    throw new Error('sqlite3 binary not found. Install sqlite3 or set SQLITE3_BIN.');
  }
}

function ensureDataDir() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

function q(value) {
  if (value === null || value === undefined) return 'NULL';
  if (typeof value === 'number') return Number.isFinite(value) ? String(value) : 'NULL';
  if (typeof value === 'boolean') return value ? '1' : '0';
  return `'${String(value).replace(/'/g, "''")}'`;
}

function run(sql) {
  ensureDataDir();
  execFileSync(SQLITE, [DB_PATH], { input: `${sql}\n`, encoding: 'utf8', maxBuffer: 20 * 1024 * 1024 });
}

function all(sql) {
  ensureDataDir();
  const out = execFileSync(SQLITE, [DB_PATH, '-json', sql], { encoding: 'utf8', maxBuffer: 50 * 1024 * 1024 });
  if (!out.trim()) return [];
  return JSON.parse(out);
}

function one(sql) {
  return all(sql)[0] || null;
}

function id(prefix = '') {
  return `${prefix}${crypto.randomUUID()}`;
}

const svgPhoto = (title, bg, fg, emoji) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800"><defs><linearGradient id="g" x1="0" x2="1" y1="0" y2="1"><stop stop-color="${bg}"/><stop offset="1" stop-color="#fff4c7"/></linearGradient></defs><rect width="800" height="800" rx="96" fill="url(#g)"/><circle cx="620" cy="150" r="86" fill="#fff" opacity=".5"/><circle cx="160" cy="650" r="130" fill="#fff" opacity=".32"/><text x="400" y="360" text-anchor="middle" font-size="180">${emoji}</text><text x="400" y="500" text-anchor="middle" font-family="Arial, sans-serif" font-size="56" font-weight="900" fill="${fg}">${title}</text><text x="400" y="578" text-anchor="middle" font-family="Arial, sans-serif" font-size="34" font-weight="700" fill="${fg}" opacity=".72">anonymous photo dump</text></svg>`)}`;

function ensureColumn(table, column, definition) {
  const cols = all(`PRAGMA table_info(${table})`).map(c => c.name);
  if (!cols.includes(column)) run(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition};`);
}

function migrate() {
  run(`
PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = ON;
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  alias TEXT NOT NULL DEFAULT '익명 변기칸',
  locale TEXT NOT NULL DEFAULT 'ko',
  role TEXT NOT NULL DEFAULT 'user',
  public_key TEXT,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  disabled_at INTEGER
);
CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at INTEGER NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS dumps (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  category TEXT NOT NULL,
  body TEXT NOT NULL,
  image_data TEXT,
  image_name TEXT,
  status TEXT NOT NULL DEFAULT 'active',
  created_at INTEGER NOT NULL,
  flushed_at INTEGER,
  hidden_at INTEGER
);
CREATE TABLE IF NOT EXISTS reactions (
  id TEXT PRIMARY KEY,
  dump_id TEXT NOT NULL REFERENCES dumps(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  preset TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS comments (
  id TEXT PRIMARY KEY,
  dump_id TEXT NOT NULL REFERENCES dumps(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  body TEXT NOT NULL,
  hidden_at INTEGER,
  created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS comment_reactions (
  comment_id TEXT NOT NULL REFERENCES comments(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at INTEGER NOT NULL,
  PRIMARY KEY (comment_id, user_id)
);
CREATE TABLE IF NOT EXISTS reports (
  id TEXT PRIMARY KEY,
  reporter_user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  target_type TEXT NOT NULL,
  target_id TEXT NOT NULL,
  reason TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open',
  created_at INTEGER NOT NULL,
  resolved_at INTEGER
);
CREATE TABLE IF NOT EXISTS follows (
  follower_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  followed_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at INTEGER NOT NULL,
  PRIMARY KEY (follower_user_id, followed_user_id)
);
CREATE TABLE IF NOT EXISTS ai_config (
  id INTEGER PRIMARY KEY CHECK (id=1),
  enabled INTEGER NOT NULL DEFAULT 0,
  endpoint TEXT NOT NULL DEFAULT '',
  model TEXT NOT NULL DEFAULT '',
  api_key TEXT NOT NULL DEFAULT '',
  temperature REAL NOT NULL DEFAULT 0.7,
  max_personas_per_dump INTEGER NOT NULL DEFAULT 2,
  interval_ms INTEGER NOT NULL DEFAULT 15000,
  updated_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS ai_personas (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  style TEXT NOT NULL DEFAULT '',
  system_prompt TEXT NOT NULL DEFAULT '',
  enabled INTEGER NOT NULL DEFAULT 1,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS ai_jobs (
  id TEXT PRIMARY KEY,
  dump_id TEXT NOT NULL REFERENCES dumps(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'pending',
  attempts INTEGER NOT NULL DEFAULT 0,
  next_run_at INTEGER NOT NULL,
  error TEXT,
  created_at INTEGER NOT NULL,
  processed_at INTEGER
);
CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_dumps_status_created ON dumps(status, created_at);
CREATE INDEX IF NOT EXISTS idx_dumps_user ON dumps(user_id);
CREATE INDEX IF NOT EXISTS idx_comments_dump ON comments(dump_id);
CREATE INDEX IF NOT EXISTS idx_comment_reactions_comment ON comment_reactions(comment_id);
CREATE INDEX IF NOT EXISTS idx_reactions_dump ON reactions(dump_id);
CREATE UNIQUE INDEX IF NOT EXISTS idx_reactions_unique_user_preset ON reactions(dump_id, user_id, preset);
CREATE INDEX IF NOT EXISTS idx_reports_status ON reports(status);
CREATE INDEX IF NOT EXISTS idx_follows_followed ON follows(followed_user_id);
CREATE INDEX IF NOT EXISTS idx_ai_jobs_status ON ai_jobs(status, next_run_at);
CREATE INDEX IF NOT EXISTS idx_ai_jobs_dump ON ai_jobs(dump_id);
`);
  ensureColumn('users', 'public_key', 'TEXT');
  ensureColumn('ai_config', 'api_key', "TEXT NOT NULL DEFAULT ''");
  ensureColumn('ai_personas', 'active_start_hour', 'INTEGER NOT NULL DEFAULT 0');
  ensureColumn('ai_personas', 'active_end_hour', 'INTEGER NOT NULL DEFAULT 24');
  ensureColumn('ai_personas', 'min_delay_ms', 'INTEGER NOT NULL DEFAULT 15000');
  ensureColumn('ai_personas', 'max_delay_ms', 'INTEGER NOT NULL DEFAULT 90000');
  ensureColumn('ai_personas', 'cooldown_ms', 'INTEGER NOT NULL DEFAULT 30000');
  ensureColumn('ai_personas', 'last_acted_at', 'INTEGER');
  ensureColumn('ai_jobs', 'responded_persona_ids', "TEXT NOT NULL DEFAULT '[]'");
  ensureColumn('ai_jobs', 'target_persona_count', 'INTEGER NOT NULL DEFAULT 2');
  run('CREATE UNIQUE INDEX IF NOT EXISTS idx_users_public_key ON users(public_key);');
  const cfg = one('SELECT id FROM ai_config WHERE id=1');
  if (!cfg) run(`INSERT INTO ai_config(id,enabled,endpoint,model,api_key,temperature,max_personas_per_dump,interval_ms,updated_at) VALUES(1,0,'','','',0.7,2,15000,${Date.now()});`);
  const missing = all('SELECT id FROM users WHERE public_key IS NULL OR public_key=\'\'');
  for (const user of missing) run(`UPDATE users SET public_key=${q(crypto.createHash('sha256').update(user.id).digest('hex').slice(0, 16))} WHERE id=${q(user.id)};`);
}

function seed(passwordHash) {
  const n = Date.now();
  const count = one('SELECT COUNT(*) AS c FROM users').c;
  let bootstrapAdmin = null;
  if (count === 0) {
    const adminId = 'user-admin';
    const u1 = 'user-seed-1';
    const u2 = 'user-seed-2';
    const u3 = 'user-seed-3';
    const generatedPassword = !process.env.FLUSHDAY_ADMIN_PASSWORD;
    const adminEmail = process.env.FLUSHDAY_ADMIN_EMAIL || 'bootstrap-admin@flushday.local';
    const adminPassword = process.env.FLUSHDAY_ADMIN_PASSWORD || crypto.randomBytes(18).toString('base64url');
    bootstrapAdmin = { email: adminEmail, password: adminPassword, generatedPassword };
    run(`
INSERT INTO users(id,email,password_hash,alias,locale,role,public_key,created_at,updated_at) VALUES
(${q(adminId)}, ${q(adminEmail)}, ${q(passwordHash(adminPassword))}, ${q('관리자 변기요정')}, 'ko', 'admin', ${q(crypto.createHash('sha256').update(adminId).digest('hex').slice(0,16))}, ${n}, ${n}),
(${q(u1)}, ${q('seed1@flushday.local')}, ${q(passwordHash('seed1234!'))}, ${q('씨앗똥1')}, 'ko', 'user', ${q(crypto.createHash('sha256').update(u1).digest('hex').slice(0,16))}, ${n}, ${n}),
(${q(u2)}, ${q('seed2@flushday.local')}, ${q(passwordHash('seed1234!'))}, ${q('씨앗똥2')}, 'ko', 'user', ${q(crypto.createHash('sha256').update(u2).digest('hex').slice(0,16))}, ${n}, ${n}),
(${q(u3)}, ${q('seed3@flushday.local')}, ${q(passwordHash('seed1234!'))}, ${q('씨앗똥3')}, 'en', 'user', ${q(crypto.createHash('sha256').update(u3).digest('hex').slice(0,16))}, ${n}, ${n});
`);
  }
  const dumpCount = one('SELECT COUNT(*) AS c FROM dumps').c;
  if (dumpCount === 0) {
    const dumps = [
      ['d1','user-seed-1','work','회의 3시간 하고 결론이 “다음 회의 때 정하자”였음. 내 오후가 통째로 하수구에 빠졌다.',svgPhoto('회의 똥', '#ffd7a8', '#6b3d18', '📎'),'meeting-dump.png', n - 2*3600*1000],
      ['d2','user-seed-2','people','읽씹 3일 하다가 갑자기 “나 원래 연락 잘 안 봐”라고 하는 사람은 그냥 알림창 모양의 똥 아닌가.',svgPhoto('읽씹 똥', '#d8f3ff', '#22536b', '💬'),'chat-dump.png', n - 31*3600*1000],
      ['d3','user-seed-3','brain','나 오늘 아무것도 하기 싫은데 아무것도 안 하면 또 불안함. 뇌가 양변기 안에서 회전 중.',null,null, n - Math.round(.7*3600*1000)],
      ['d4','user-admin','money','월급 들어온 지 3일 됐는데 카드값이 먼저 물내려감. 남은 건 영수증만 남음.',null,null, n - 73*3600*1000],
    ];
    run(`BEGIN;
${dumps.map(d => `INSERT INTO dumps(id,user_id,category,body,image_data,image_name,status,created_at) VALUES(${q(d[0])},${q(d[1])},${q(d[2])},${q(d[3])},${q(d[4])},${q(d[5])},'active',${d[6]});`).join('\n')}
INSERT INTO reactions(id,dump_id,user_id,preset,created_at) VALUES
(${q(id('r_'))}, 'd1', 'user-seed-2', 'crap', ${n - 3600*1000}),
(${q(id('r_'))}, 'd1', 'user-seed-3', 'sewer', ${n - 3400*1000}),
(${q(id('r_'))}, 'd1', 'user-admin', 'flush', ${n - 3200*1000}),
(${q(id('r_'))}, 'd2', 'user-seed-1', 'situation', ${n - 25*3600*1000});
INSERT INTO comments(id,dump_id,user_id,body,created_at) VALUES
(${q(id('c_'))}, 'd1', 'user-seed-2', ${q('그 회의는 진짜 변기 물도 아까운 똥이다')}, ${n - 3000*1000}),
(${q(id('c_'))}, 'd2', 'user-seed-3', ${q('알림창이 아니라 하수구 뚜껑이네')}, ${n - 24*3600*1000});
COMMIT;`);
  }
  return bootstrapAdmin;
}

module.exports = { DB_PATH, SQLITE, migrate, seed, run, all, one, q, id };
