const BASE = process.env.BASE || 'http://127.0.0.1:4173';
const ADMIN_EMAIL = process.env.FLUSHDAY_ADMIN_EMAIL || process.env.ADMIN_EMAIL;
const ADMIN_PASSWORD = process.env.FLUSHDAY_ADMIN_PASSWORD || process.env.ADMIN_PASSWORD;
if (!ADMIN_EMAIL || !ADMIN_PASSWORD) throw new Error('Set FLUSHDAY_ADMIN_EMAIL and FLUSHDAY_ADMIN_PASSWORD before running this script.');
class Client {
  constructor() { this.cookie = ''; }
  async request(path, opts = {}) {
    const res = await fetch(`${BASE}${path}`, { ...opts, headers:{ 'content-type':'application/json', cookie:this.cookie, ...(opts.headers || {}) }, body: opts.body && typeof opts.body !== 'string' ? JSON.stringify(opts.body) : opts.body });
    const setCookie = res.headers.get('set-cookie');
    if (setCookie) this.cookie = setCookie.split(';')[0];
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(`${res.status} ${data.error || res.statusText}`);
    return data;
  }
}
(async()=>{
  const admin = new Client();
  await admin.request('/api/auth/login', { method:'POST', body:{ email:ADMIN_EMAIL, password:ADMIN_PASSWORD } });
  await admin.request('/api/admin/ai/config', { method:'POST', body:{ enabled:true, endpoint:'http://127.0.0.1:4188/v1/chat/completions', model:'mock-local-support', maxPersonasPerDump:2, intervalMs:5000 } });
  const ai = await admin.request('/api/admin/ai');
  if (!ai.personas.some(p => p.name === '상황편')) await admin.request('/api/admin/ai/personas', { method:'POST', body:{ name:'상황편', style:'상황만 짧고 시원하게 비판하고 작성자 편을 들어준다. 직접적인 배설/화장실 은유는 쓰지 않는다.' } });
  if (!ai.personas.some(p => p.name === '담백한 친구')) await admin.request('/api/admin/ai/personas', { method:'POST', body:{ name:'담백한 친구', style:'담백하게 한 문장으로 편들어준다. 과장된 은유 없이 현실적인 말투를 쓴다.' } });

  const scenarios = [
    ['work', '팀장이 퇴근 직전에 내일까지 자료를 다시 정리해오라고 했다. 하루 종일 한 작업이 전부 뒤집혔다.'],
    ['people', '친구가 약속 20분 전에 갑자기 못 온다고 했다. 나는 이미 도착해서 혼자 기다리고 있었다.'],
    ['money', '월세랑 공과금이 동시에 빠져나가니까 이번 주 계획이 전부 꼬였다. 별일 아닌 척하기가 힘들다.'],
  ];
  const created = [];
  for (let idx = 0; idx < scenarios.length; idx += 1) {
    const user = new Client();
    const email = `scenario${Date.now()}-${idx}@flushday.local`;
    await user.request('/api/auth/signup', { method:'POST', body:{ email, password:'password123', alias:`시나리오 사용자 ${idx+1}`, locale:'ko' } });
    const dump = await user.request('/api/dumps', { method:'POST', body:{ category:scenarios[idx][0], body:scenarios[idx][1] } });
    created.push(dump.dump);
  }
  const runResults = [];
  for (let i = 0; i < created.length; i += 1) runResults.push(await admin.request('/api/admin/ai/run', { method:'POST', body:{} }));
  const hot = await admin.request('/api/dumps?tab=hot');
  const result = created.map(d => {
    const row = hot.dumps.find(x => x.id === d.id);
    return { id:d.id, body:d.body, comments:row?.comments?.map(c => c.body) || [], reactions:row?.reactions?.map(r => r.preset) || [] };
  });
  console.log(JSON.stringify({ configured:true, created:created.length, runResults, result }, null, 2));
})().catch(err => { console.error(err); process.exit(1); });
