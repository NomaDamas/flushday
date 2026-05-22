#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const savedUrlPath = path.join(ROOT, '.omx/run/flushday-public-url.txt');
function defaultBase() {
  if (process.env.BASE) return process.env.BASE.replace(/\/$/, '');
  try {
    const text = fs.readFileSync(savedUrlPath, 'utf8');
    const primary = text.split(/\r?\n/).find(line => line.startsWith('PRIMARY='));
    if (primary) return primary.slice('PRIMARY='.length).trim().replace(/\/$/, '');
  } catch {}
  return 'http://127.0.0.1:4173';
}

const BASE = defaultBase();
const WAIT_MS = Number(process.env.WAIT_MS || 120000);
const POLL_MS = Number(process.env.POLL_MS || 5000);
const ADMIN_EMAIL = process.env.FLUSHDAY_ADMIN_EMAIL || process.env.ADMIN_EMAIL;
const ADMIN_PASSWORD = process.env.FLUSHDAY_ADMIN_PASSWORD || process.env.ADMIN_PASSWORD;
if (!ADMIN_EMAIL || !ADMIN_PASSWORD) throw new Error('Set FLUSHDAY_ADMIN_EMAIL and FLUSHDAY_ADMIN_PASSWORD before running this script.');
const FORBIDDEN_DIRECT_METAPHORS = ['똥','변기','물내림','하수구','배설','flush','toilet','poop','shit','sewer'];

class Client {
  constructor(name = 'client') { this.cookie = ''; this.name = name; }
  async request(route, opts = {}) {
    const res = await fetch(`${BASE}${route}`, {
      ...opts,
      headers: {
        'content-type': 'application/json',
        cookie: this.cookie,
        ...(opts.headers || {}),
      },
      body: opts.body && typeof opts.body !== 'string' ? JSON.stringify(opts.body) : opts.body,
    });
    const setCookie = res.headers.get('set-cookie');
    if (setCookie) this.cookie = setCookie.split(';')[0];
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(`${this.name} ${opts.method || 'GET'} ${route} -> ${res.status} ${data.error || res.statusText}`);
    return data;
  }
}

async function main() {
  const ts = Date.now();
  const admin = new Client('admin');
  const user = new Client('user');

  await admin.request('/api/auth/login', { method:'POST', body:{ email:ADMIN_EMAIL, password:ADMIN_PASSWORD } });
  const aiState = await admin.request('/api/admin/ai');
  const enabledPersonas = aiState.personas.filter(p => Number(p.enabled) === 1);
  if (!Number(aiState.config.enabled)) throw new Error('AI is disabled in /api/admin/ai config');
  if (enabledPersonas.length < 2) throw new Error(`Expected at least 2 enabled personas, got ${enabledPersonas.length}`);
  if (Number(aiState.config.max_personas_per_dump) < 2) throw new Error(`max_personas_per_dump must be >= 2, got ${aiState.config.max_personas_per_dump}`);

  await user.request('/api/auth/signup', {
    method:'POST',
    body:{ email:`real-ai-public-${ts}@flushday.local`, password:'password123', alias:'실사용 AI 테스트', locale:'ko' },
  });
  const scenarioBody = `실제 AI 페르소나 테스트 ${ts}: 이미 합의된 일정이 갑자기 바뀌어서 준비한 작업이 전부 다시 해야 하는 일이 됐다.`;
  const created = await user.request('/api/dumps', { method:'POST', body:{ category:'work', body:scenarioBody } });

  let seen = null;
  let aiJob = null;
  const runResults = [];
  const started = Date.now();
  while (Date.now() - started < WAIT_MS) {
    try { runResults.push(await admin.request('/api/admin/ai/run', { method:'POST', body:{} })); } catch (err) { runResults.push({ error:String(err.message || err) }); }
    await new Promise(resolve => setTimeout(resolve, POLL_MS));
    const myFeed = await user.request('/api/dumps?tab=my');
    const adminAi = await admin.request('/api/admin/ai');
    aiJob = adminAi.jobs.find(j => j.dump_id === created.dump.id) || aiJob;
    seen = myFeed.dumps.find(d => d.id === created.dump.id);
    const comments = seen?.comments?.map(c => c.body) || [];
    const reactions = seen?.reactions?.map(r => r.preset) || [];
    const responded = JSON.parse(aiJob?.responded_persona_ids || '[]').length;
    console.log(JSON.stringify({ elapsedSec: Math.round((Date.now() - started) / 1000), comments: comments.length, reactions, responded }, null, 2));
    if (responded >= 4 && (comments.length >= 1 || reactions.filter(r => String(r).startsWith('custom:')).length >= 1)) break;
  }

  if (!seen) throw new Error('Created post was not visible in my feed');
  const respondedPersonas = JSON.parse(aiJob?.responded_persona_ids || '[]');
  const aiComments = seen.comments.map(c => c.body);
  const aiReactions = seen.reactions.map(r => r.preset).filter(r => String(r).startsWith('custom:'));
  const joined = [...aiComments, ...aiReactions].join('\n').toLowerCase();
  const forbidden = FORBIDDEN_DIRECT_METAPHORS.filter(word => joined.includes(word));
  if (aiComments.length + aiReactions.length < 1) throw new Error(`Expected at least 1 AI comment/reaction after empathy-gated personas, got comments=${JSON.stringify(aiComments)} reactions=${JSON.stringify(aiReactions)}`);
  if (respondedPersonas.length < 4) throw new Error(`Expected at least 4 sequential persona turns, got ${respondedPersonas.length}: ${JSON.stringify(aiJob)}`);
  if (forbidden.length) throw new Error(`AI output used direct metaphor words: ${forbidden.join(', ')}`);

  console.log(JSON.stringify({
    ok: true,
    base: BASE,
    aiEndpoint: aiState.config.endpoint,
    aiModel: aiState.config.model,
    enabledPersonas: enabledPersonas.map(p => p.name),
    respondedPersonas,
    runResults,
    dumpId: seen.id,
    aiComments,
    aiReactions,
    noDirectMetaphor: true,
  }, null, 2));
}

main().catch(err => { console.error(err); process.exit(1); });
