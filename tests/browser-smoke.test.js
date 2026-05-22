const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const PORT = 4900 + Math.floor(Math.random() * 500);
const DB = path.join('/tmp', `flushday-browser-${Date.now()}-${process.pid}.sqlite`);
const BASE = `http://127.0.0.1:${PORT}`;
const TEST_ADMIN_EMAIL = 'test-admin@flushday.local';
const TEST_ADMIN_PASSWORD = 'test-admin-password-123!';

function requirePlaywright() {
  try { return require('playwright'); } catch {
    throw new Error('Playwright is not installed. Run npm ci before browser tests.');
  }
}
function startServer() {
  const child = spawn(process.execPath, ['server.js'], { cwd: ROOT, env: { ...process.env, PORT:String(PORT), FLUSHDAY_DB:DB, FLUSHDAY_ADMIN_EMAIL:TEST_ADMIN_EMAIL, FLUSHDAY_ADMIN_PASSWORD:TEST_ADMIN_PASSWORD }, stdio: ['ignore','pipe','pipe'] });
  let logs = '';
  child.stdout.on('data', d => logs += d);
  child.stderr.on('data', d => logs += d);
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`server did not start\n${logs}`)), 8000);
    const poll = async () => {
      try { if ((await fetch(`${BASE}/api/health`)).ok) { clearTimeout(timer); resolve({ child, logs:() => logs }); return; } } catch {}
      if (child.exitCode !== null) { clearTimeout(timer); reject(new Error(`server exited\n${logs}`)); return; }
      setTimeout(poll, 120);
    };
    poll();
  });
}
(async () => {
  const { chromium } = requirePlaywright();
  const srv = await startServer();
  const browser = await chromium.launch({ headless:true });
  try {
    const page = await browser.newPage({ viewport:{ width:1280, height:900 } });
    await page.goto(BASE, { waitUntil:'networkidle' });
    await page.locator('#feed .dump-card').first().waitFor({ timeout:5000 });
    assert.equal(await page.locator('#authModal').evaluate(el => el.open), false, 'first visit should not force login modal');
    await page.locator('#my-bowl').click();
    await page.locator('#authModal').waitFor({ state:'visible', timeout:5000 });
    await page.locator('#cancelAuth').click();
    await page.locator('#loginOpen').click();
    await page.locator('#signupTab').click();
    const email = `browser-${Date.now()}@test.local`;
    await page.locator('#authEmail').fill(email);
    await page.locator('#authPassword').fill('password123');
    await page.locator('#authAlias').fill('Browser Bowl');
    await page.locator('#authSubmit').click();
    await page.locator('#authModal').waitFor({ state:'hidden', timeout:5000 });
    await expectText(page, 'Browser Bowl');
    await page.locator('.follow-btn').first().click();
    await expectText(page, '팔로우 시작');
    await page.locator('[data-tab="following"]').click();
    await page.locator('#feed .dump-card').first().waitFor({ timeout:5000 });

    await page.locator('#dumpBody').fill('브라우저에서 싸지른 개똥같은 경험');
    await page.locator('#postDump').click();
    await expectText(page, '브라우저에서 싸지른 개똥같은 경험');
    const ownerDumpId = await page.locator('#feed .dump-card.owner').first().getAttribute('data-dump-id');
    assert.ok(ownerDumpId, 'new owner dump should expose a card id');
    const roasterPage = await browser.newPage({ viewport:{ width:1280, height:900 } });
    await roasterPage.goto(BASE, { waitUntil:'networkidle' });
    await roasterPage.locator('#loginOpen').click();
    await roasterPage.locator('#signupTab').click();
    await roasterPage.locator('#authEmail').fill(`roaster-${Date.now()}@test.local`);
    await roasterPage.locator('#authPassword').fill('password123');
    await roasterPage.locator('#authAlias').fill('Roaster');
    await roasterPage.locator('#authSubmit').click();
    await roasterPage.locator('#authModal').waitFor({ state:'hidden', timeout:5000 });
    await roasterPage.evaluate(async dumpId => {
      for (let i = 1; i <= 5; i += 1) {
        await fetch(`/api/dumps/${dumpId}/comments`, { method:'POST', headers:{ 'content-type':'application/json' }, body:JSON.stringify({ body:`소유자 화면 표시 테스트 댓글 ${i}` }) });
      }
      await fetch(`/api/dumps/${dumpId}/roasts`, { method:'POST', headers:{ 'content-type':'application/json' }, body:JSON.stringify({ preset:'custom:억울함' }) });
    }, ownerDumpId);
    await page.locator('[data-tab="my"]').click();
    await expectText(page, '댓글 2개 더 보기');
    await expectText(page, '소유자 화면 표시 테스트 댓글 5');
    assert.equal(await page.getByText('소유자 화면 표시 테스트 댓글 1').count(), 0, 'older comments should be collapsed by default');
    await page.locator('[data-comments-toggle]').first().click();
    await expectText(page, '소유자 화면 표시 테스트 댓글 1');
    await expectText(page, '억울함');
    await page.locator('[data-flush]').first().click();
    await page.locator('#confirmFlush').click();
    await page.waitForTimeout(700);
    await expectText(page, '내려갔다');

    await page.locator('#accountOpen').click();
    await page.locator('#accountAlias').fill('Browser Updated');
    await page.locator('#accountLocale').selectOption('en');
    await page.locator('#accountForm button[type="submit"]').click();
    await page.locator('#accountModal').waitFor({ state:'hidden', timeout:5000 });
    await expectText(page, 'Browser Updated');
    await expectText(page, 'Today’s Toilet');

    const adminPage = await browser.newPage({ viewport:{ width:1280, height:900 } });
    await adminPage.goto(BASE, { waitUntil:'networkidle' });
    await adminPage.locator('#loginOpen').click();
    await adminPage.locator('#authEmail').fill(TEST_ADMIN_EMAIL);
    await adminPage.locator('#authPassword').fill(TEST_ADMIN_PASSWORD);
    await adminPage.locator('#authSubmit').click();
    await adminPage.locator('#authModal').waitFor({ state:'hidden', timeout:5000 });
    await adminPage.locator('#adminOpen').click();
    await expectText(adminPage, '신고함');
    await adminPage.locator('#adminStats .metric-card').first().waitFor({ timeout:5000 });

    const mobile = await browser.newPage({ viewport:{ width:390, height:844 }, isMobile:true });
    await mobile.goto(BASE, { waitUntil:'networkidle' });
    await mobile.locator('.mobile-dock').waitFor({ state:'visible', timeout:5000 });
    await assert.doesNotReject(mobile.locator('#dumpBody').waitFor({ timeout:5000 }));
    assert.equal(await mobile.locator('.composer h2').count(), 0, 'composer title should be removed on simplified mobile-first UI');
    assert.equal(await mobile.locator('#dumpBody').getAttribute('placeholder'), '오늘은 어떤 개똥 같은 경험을 하셨나요? 같이 욕해드릴게요.');
    await mobile.locator('#loginOpen').click();
    await mobile.locator('#authModal').waitFor({ state:'visible', timeout:5000 });
    await mobile.locator('#cancelAuth').click();
    await mobile.locator('#dumpBody').fill('모바일 드래프트 보존 테스트');
    await mobile.reload({ waitUntil:'networkidle' });
    await mobile.locator('#dumpBody').waitFor({ timeout:5000 });
    assert.equal(await mobile.locator('#dumpBody').inputValue(), '모바일 드래프트 보존 테스트');
    await mobile.locator('[data-go="sewer"]').click();
    const dock = await mobile.locator('.mobile-dock').boundingBox();
    await mobile.evaluate(() => { const toast = document.querySelector('#toast'); toast.textContent = 'mobile toast'; toast.classList.add('show'); });
    const toastBox = await mobile.locator('#toast').boundingBox();
    assert.ok(toastBox.y + toastBox.height <= dock.y, `toast should sit above dock: toast=${JSON.stringify(toastBox)} dock=${JSON.stringify(dock)}`);
    await mobile.waitForFunction(() => document.querySelector('[data-go="sewer"]')?.getAttribute('aria-current') === 'page');

    console.log('browser-smoke.test.js: all assertions passed');
  } finally {
    await browser.close().catch(() => {});
    srv.child.kill();
    try { fs.rmSync(DB, { force:true }); fs.rmSync(`${DB}-wal`, { force:true }); fs.rmSync(`${DB}-shm`, { force:true }); } catch {}
  }
})().catch(err => { console.error(err); process.exit(1); });
async function expectText(page, text) { await page.getByText(text, { exact:false }).first().waitFor({ timeout:5000 }); }
