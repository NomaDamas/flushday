const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');

const ROOT = path.resolve(__dirname, '..');
const PORT = 4300 + Math.floor(Math.random() * 500);
const DB = path.join('/tmp', `flushday-api-${Date.now()}-${process.pid}.sqlite`);
const BASE = `http://127.0.0.1:${PORT}`;
const TEST_ADMIN_EMAIL = 'test-admin@flushday.local';
const TEST_ADMIN_PASSWORD = 'test-admin-password-123!';

function startServer() {
  const child = spawn(process.execPath, ['server.js'], { cwd: ROOT, env: { ...process.env, PORT:String(PORT), FLUSHDAY_DB:DB, FLUSHDAY_AI_RESPONSE_PROBABILITY:'1', FLUSHDAY_ADMIN_EMAIL:TEST_ADMIN_EMAIL, FLUSHDAY_ADMIN_PASSWORD:TEST_ADMIN_PASSWORD }, stdio: ['ignore','pipe','pipe'] });
  let logs = '';
  child.stdout.on('data', d => logs += d);
  child.stderr.on('data', d => logs += d);
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`server did not start\n${logs}`)), 8000);
    const poll = async () => {
      try {
        const res = await fetch(`${BASE}/api/health`);
        if (res.ok) { clearTimeout(timer); resolve({ child, logs:() => logs }); return; }
      } catch {}
      if (child.exitCode !== null) { clearTimeout(timer); reject(new Error(`server exited\n${logs}`)); return; }
      setTimeout(poll, 120);
    };
    poll();
  });
}

function startMockAi() {
  const server = http.createServer(async (req, res) => {
    let body = '';
    for await (const chunk of req) body += chunk;
    res.writeHead(200, { 'content-type':'application/json' });
    res.end(JSON.stringify({ choices:[{ message:{ content: JSON.stringify({ comment:'그 상황은 진짜 짜증날 만했어. 같이 화내줄게.', reaction:'답답함' }) } }] }));
  });
  return new Promise(resolve => server.listen(0, '127.0.0.1', () => resolve(server)));
}

class Client {
  constructor() { this.cookie = ''; }
  async request(path, opts = {}) {
    const res = await fetch(`${BASE}${path}`, { ...opts, headers: { 'content-type':'application/json', cookie:this.cookie, ...(opts.headers || {}) }, body: opts.body && typeof opts.body !== 'string' ? JSON.stringify(opts.body) : opts.body });
    const setCookie = res.headers.get('set-cookie');
    if (setCookie) this.cookie = setCookie.split(';')[0];
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(`${res.status} ${data.error || res.statusText}`);
    return data;
  }
}
(async () => {
  const srv = await startServer();
  const mockAi = await startMockAi();
  try {
    const alice = new Client();
    const bob = new Client();
    const admin = new Client();
    const suffix = `${Date.now()}@test.local`;

    const anon = new Client();
    const publicFeed = await anon.request('/api/dumps?tab=hot');
    assert.ok(publicFeed.dumps.length >= 1, 'public feed is readable before login');
    await assert.rejects(anon.request('/api/admin/stats'), /401 login required/);

    const signup = await alice.request('/api/auth/signup', { method:'POST', body:{ email:`alice-${suffix}`, password:'password123', alias:'Alice Bowl', locale:'ko' } });
    assert.equal(signup.user.role, 'user');
    assert.equal(signup.user.alias, 'Alice Bowl');
    assert.ok(alice.cookie.includes('fd_session='));

    const me = await alice.request('/api/auth/me');
    assert.equal(me.user.email, `alice-${suffix}`);

    await bob.request('/api/auth/signup', { method:'POST', body:{ email:`bob-${suffix}`, password:'password123', alias:'Bob Bowl', locale:'en' } });
    const tinyPng = 'data:image/png;base64,iVBORw0KGgo=';
    const created = await alice.request('/api/dumps', { method:'POST', body:{ body:'오늘의 개똥같은 테스트 경험', category:'work', imageData:tinyPng, imageName:'tiny.png' } });
    assert.equal(created.dump.owner, true);
    assert.equal(created.dump.imageName, 'tiny.png');

    await assert.rejects(
      alice.request('/api/dumps', { method:'POST', body:{ body:'악성 이미지 테스트', category:'work', imageData:'data:image/png;" onerror="globalThis.pwned=1', imageName:'xss.png' } }),
      /400 invalid image/
    );
    await assert.rejects(
      alice.request('/api/dumps', { method:'POST', body:{ body:'svg 이미지 테스트', category:'work', imageData:'data:image/svg+xml;base64,PHN2ZyBvbmxvYWQ9YWxlcnQoMSk+', imageName:'xss.svg' } }),
      /400 invalid image/
    );

    const hot = await bob.request('/api/dumps?tab=hot');
    const target = hot.dumps.find(d => d.id === created.dump.id);
    assert.ok(target, 'new dump appears anonymously in another user feed');
    assert.equal(target.owner, false);
    assert.equal(target.email, undefined);
    assert.ok(target.authorKey, 'public dump exposes only an anonymous author key');
    assert.ok(target.authorHandle.startsWith('익명 변기칸 #'));

    await bob.request(`/api/authors/${target.authorKey}/follow`, { method:'POST', body:{} });
    const followLists = await bob.request('/api/follows');
    assert.ok(followLists.following.some(a => a.publicKey === target.authorKey), 'follow list exposes followed anonymous bowl');
    const following = await bob.request('/api/dumps?tab=following');
    assert.ok(following.dumps.some(d => d.id === target.id), 'followed anonymous author appears in following feed');
    const authorOnly = await bob.request(`/api/dumps?tab=following&author=${target.authorKey}`);
    assert.ok(authorOnly.dumps.length >= 1 && authorOnly.dumps.every(d => d.authorKey === target.authorKey), 'author bowl view filters dumps by anonymous author');
    await bob.request(`/api/authors/${target.authorKey}/follow`, { method:'DELETE', body:{} });
    const unfollowed = await bob.request('/api/dumps?tab=following');
    assert.ok(!unfollowed.dumps.some(d => d.id === target.id), 'unfollow removes author from following feed');

    await bob.request(`/api/dumps/${target.id}/roasts`, { method:'POST', body:{ preset:'crap' } });
    await bob.request(`/api/dumps/${target.id}/roasts`, { method:'POST', body:{ preset:'crap' } });
    await bob.request(`/api/dumps/${target.id}/roasts`, { method:'POST', body:{ preset:'crap' } });
    const customReacted = await bob.request(`/api/dumps/${target.id}/roasts`, { method:'POST', body:{ preset:'custom:극혐' } });
    assert.ok(customReacted.dump.reactions.some(r => r.preset === 'custom:극혐'), 'custom reaction is accepted');
    const commented = await bob.request(`/api/dumps/${target.id}/comments`, { method:'POST', body:{ body:'그 상황 자체가 진짜 똥이다' } });
    assert.equal(commented.dump.commentCount, 1);
    const commentId = commented.dump.comments[0].id;
    const likedComment = await bob.request(`/api/comments/${commentId}/reactions`, { method:'POST', body:{} });
    await bob.request(`/api/comments/${commentId}/reactions`, { method:'POST', body:{} });
    assert.equal(likedComment.dump.comments.find(c => c.id === commentId).likeCount, 1, 'comment click reaction count increments once per user');
    assert.equal(commented.dump.reactionCount, 2, 'duplicate preset roasts by one user are counted once and custom reaction counts');
    const ownerReacted = await alice.request(`/api/dumps/${target.id}/roasts`, { method:'POST', body:{ preset:'custom:나도빡침' } });
    assert.ok(ownerReacted.dump.reactions.some(r => r.preset === 'custom:나도빡침'), 'owner can add a reaction to their own active dump');
    await assert.rejects(bob.request(`/api/dumps/${target.id}/flush`, { method:'POST', body:{} }), /404 own active dump not found/);
    await assert.rejects(bob.request('/api/admin/stats'), /403 admin only/);

    await bob.request('/api/reports', { method:'POST', body:{ targetType:'dump', targetId:target.id, reason:'spam' } });
    const my = await alice.request('/api/dumps?tab=my');
    assert.ok(my.dumps.some(d => d.id === target.id));
    await alice.request(`/api/dumps/${target.id}/flush`, { method:'POST', body:{} });
    const myAfter = await alice.request('/api/dumps?tab=my');
    assert.ok(!myAfter.dumps.some(d => d.id === target.id), 'flushed dump leaves active my bowl');
    assert.ok(myAfter.metrics.totalFlushed >= 1);

    await admin.request('/api/auth/login', { method:'POST', body:{ email:TEST_ADMIN_EMAIL, password:TEST_ADMIN_PASSWORD } });
    const stats = await admin.request('/api/admin/stats');
    assert.ok(stats.stats.users >= 3);
    assert.ok(stats.stats.openReports >= 1);
    const reports = await admin.request('/api/admin/reports');
    const openReport = reports.reports.find(r => r.status === 'open');
    assert.ok(openReport);
    await admin.request(`/api/admin/reports/${openReport.id}/resolve`, { method:'POST', body:{} });
    const aiPort = mockAi.address().port;
    await admin.request('/api/admin/ai/config', { method:'POST', body:{ enabled:true, endpoint:`http://127.0.0.1:${aiPort}/v1/chat/completions`, model:'mock-local', maxPersonasPerDump:1 } });
    const persona = await admin.request('/api/admin/ai/personas', { method:'POST', body:{ name:'상황편', style:'짧고 명확하게 상황만 같이 비판한다' } });
    assert.ok(persona.persona.id);
    const scenario = await alice.request('/api/dumps', { method:'POST', body:{ body:'팀장이 퇴근 직전에 내일까지 자료를 다시 정리해오라고 했다. 하루 종일 한 작업이 전부 뒤집혔다.', category:'work' } });
    const queued = await admin.request('/api/admin/ai', { method:'GET' });
    assert.ok(queued.jobs.some(j => j.dump_id === scenario.dump.id), 'new human post is queued for AI personas');
    const ran = await admin.request('/api/admin/ai/run', { method:'POST', body:{} });
    assert.equal(ran.processed, true);
    const aiSeen = await bob.request(`/api/dumps?tab=hot&author=${scenario.dump.authorKey}`);
    const aiDump = aiSeen.dumps.find(d => d.id === scenario.dump.id);
    assert.ok(aiDump.comments.length >= 1, 'local AI persona adds at least one comment');
    assert.ok(aiDump.comments.every(c => !/(똥|변기|물내|하수구|배설|flush|toilet|poop|shit|sewer)/i.test(c.body)), 'local AI persona adds a non-metaphor comment');
    assert.ok(aiDump.reactions.some(r => r.preset === 'custom:답답함'), 'local AI persona adds a custom reaction');
    const notified = await alice.request(`/api/notifications?since=${scenario.dump.createdAt - 1}`);
    assert.ok(notified.events.some(e => e.type === 'ai_comment' && e.dump_id === scenario.dump.id), 'owner receives AI comment notification events');
    assert.ok(notified.events.some(e => e.type === 'ai_reaction' && e.dump_id === scenario.dump.id), 'owner receives AI reaction notification events');

    const dumps = await admin.request('/api/admin/dumps');
    const dumpForModeration = dumps.dumps[0];
    await admin.request(`/api/admin/dumps/${dumpForModeration.id}/hide`, { method:'POST', body:{} });
    await admin.request(`/api/admin/dumps/${dumpForModeration.id}/restore`, { method:'POST', body:{} });

    await alice.request('/api/me', { method:'PATCH', body:{ alias:'Updated Bowl', locale:'en' } });
    const updated = await alice.request('/api/auth/me');
    assert.equal(updated.user.alias, 'Updated Bowl');
    assert.equal(updated.user.locale, 'en');

    const attacker = new Client();
    for (let i = 0; i < 10; i += 1) {
      await assert.rejects(attacker.request('/api/auth/login', { method:'POST', body:{ email:`missing-${suffix}`, password:'wrongpass' } }), /401 invalid credentials/);
    }
    await assert.rejects(attacker.request('/api/auth/login', { method:'POST', body:{ email:`missing-${suffix}`, password:'wrongpass' } }), /429 too many login attempts/);

    console.log('api.test.js: all assertions passed');
  } finally {
    srv.child.kill();
    mockAi.close();
    try { fs.rmSync(DB, { force:true }); fs.rmSync(`${DB}-wal`, { force:true }); fs.rmSync(`${DB}-shm`, { force:true }); } catch {}
  }
})().catch(err => { console.error(err); process.exit(1); });
