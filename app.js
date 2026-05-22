const STORAGE_KEY = 'flushday.fullstack.ui.v1';
const hours = h => h * 60 * 60 * 1000;

const i18n = {
  ko: {
    navDump:'싸기', navSewer:'하수구', navBowl:'내 변기', rulesPill:'범죄 말고 배설만', loginBtn:'로그인', signupBtn:'가입하기', logoutBtn:'로그아웃', adminBtn:'관리자', accountShort:'정보', saveBtn:'저장', refresh:'새로고침',
    eyebrow:'익명 변기칸', heroTitle:'오늘의 변기', heroCopy:'오늘 개똥같은 일을 겪었다면 여기 싸지르고 같이 욕하고 물 내려버려요. 그렇게 잊어요 우리.',
    composerKicker:'', composerTitle:'', anonBadge:'', composerPlaceholder:'오늘은 어떤 개똥 같은 경험을 하셨나요? 같이 욕해드릴게요.',
    tagLabel:'태그', photoLabel:'사진', photoCta:'사진 추가', photoHint:'인스타처럼 한 장만 귀엽게', photoRemove:'사진 빼기', postBtn:'싸지르기',
    sewerKicker:'욕 모으는 하수구', sewerTitle:'다같이 욕을 모아 물 내리기 도와보자 으쌰으쌰', tabHot:'지금 핫한 똥글', tabNew:'누군가 방금싼 똥글', tabOld:'오래 쌓인 똥글', tabFollowing:'팔로잉', tabMy:'내 변기',
    flushKicker:'FLUSH RITUAL', flushTitle:'진짜 물내릴까?', flushCopy:'이 배설물을 물내리면, 더 이상 네 배설물로 붙잡지 않는다. 받은 욕도, 찝찝함도, 억울함도 같이 하수구로 보낸다.', flushWarn:'나중에 다시 건지지 않는다.', flushCancel:'아직 변기에 둔다', flushConfirm:'응, 내려보내고 잊는다',
    reportTitle:'위험물 신고', reportCopy:'배설은 괜찮지만 범죄·신상털이·협박은 하수구가 아니라 차단함으로 간다.', reportDoxx:'신상털이', reportThreat:'협박/폭력', reportHate:'혐오/괴롭힘', reportCrisis:'자해/위기', reportSpam:'스팸', reportOther:'기타', cancel:'취소', reportBtn:'신고하기',
    metricConstipation:'이번 주 변비 지수', metricClean:'변기 청결 지수', metricTodayFlush:'오늘 물내림', metricTotalFlush:'누적 물내림', weeklyDump:n => `이번 주 ${n}번 배설 · 적절히 싸야 안 막힘`, cleanLeft:n => `아직 남은 똥 ${n}개`, todayFlush:n => `오늘 ${n}개 해소`, totalFlush:n => `총 ${n}개 내려보내고 잊음`,
    constiGood:'쾌변 루틴', constiLow:'좀 더 배설해도 됨', constiMid:'속에 쌓이는 중', constiHigh:'막히기 직전', cleanGood:'반짝반짝', cleanOk:'조금 어질러짐', cleanBad:'청소 필요', cleanTerrible:'변기 폭발 직전',
    nudgeTitle:'아직 네 변기에 남아 있는 똥', nudgeCopy:'해소됐다고 느껴지면 물 내려요. 오래 둘수록 청결 지수가 떨어져요.', nudgeBtn:'이제 물내리기', ownBowl:'내 변기', photoBadge:'사진 있음', staleBadge:h => `오래 안 내려감 ${h}시간째`, nobody:'아직 아무도 안 욕함', hotBadge:'귀여운 똥구름 인기중', freshBadge:'갓 나온 말랑똥',
    followNetwork:'익명 변기 네트워크', followingList:'내가 팔로잉', followersList:'나를 팔로잉', viewBowl:'변기 보기', allFollowing:'팔로잉 전체 글', viewingBowl:h => `${h} 변기 보는 중`, noFollowing:'아직 팔로잉한 변기칸이 없어요.', noFollowers:'아직 나를 팔로잉한 변기칸이 없어요.', dumpCount:n => `${n}개 똥글`, roasted:n => `${n}명이 같이 욕함`, flushedTogether:n => `${n}명이 물내림 응원`, roastTrail:'다른 사람 반응', reactTitle:'반응 추가', customReaction:'직접 추가', reactionInput:'짧은 반응…', commentTitle:'댓글로 같이 욕하기', commentPlaceholder:'댓글 달기…', commentSubmit:'등록', noComments:'아직 댓글 없음', moreComments:n => `댓글 ${n}개 더 보기`, foldComments:'댓글 접기', report:'신고', flush:'물내리기', follow:'팔로우', following:'팔로잉', followers:n => `${n}명 팔로우`,
    emptyHot:'아직 인기 똥이 없다.', emptyNew:'누군가 방금싼 똥이 없다. 네가 하나 싸도 된다.', emptyOld:'오래 쌓인 똥이 없다. 오늘은 물이 잘 내려간다.', emptyFollowing:'팔로잉한 변기칸의 똥글이 아직 없어요.', emptyMy:'네 변기는 비어 있다.', loginNeeded:'입장권이 필요해요. 밖으로 새지 않는 익명 변기칸을 먼저 열어주세요.',
    toastRules:'여긴 익명 배설장이지 범죄 은닉장이 아니다.', toastEmpty:'짧아도 된다. 털어놓기만 하면 된다.', toastUnsafe:'이건 배설이 아니라 위험물이다. 신상/협박을 빼라.', toastPosted:'귀여운 똥으로 내보냈다. 이제 네 밖에 있다.', toastLong:'댓글은 160자 안에 싸라.', toastRoasted:'댓글 달았다. 같이 물내리기 쉬워졌다.', toastFlushed:'내려갔다. 다시 건지지 말자.', toastReported:'신고됐다. 위험물은 막힌다.', toastFollowed:'팔로우 시작.', toastUnfollowed:'팔로우 해제.', toastSaved:'저장됐다.', toastLogin:'입장 완료. 변기칸 문 닫힘.', toastLogout:'나왔다. 흔적은 공개되지 않았다.',
    agoNow:'방금', agoMin:n => `${n}분 전`, agoHour:n => `${n}시간 전`, agoDay:n => `${n}일 전`,
    authKicker:'익명 변기칸 입장권', loginTitle:'로그인', signupTitle:'가입', emailLabel:'이메일', passwordLabel:'비밀번호', aliasLabel:'나만 보는 별명', authNote:'계정은 기기 밖에서도 내 변기와 물내림 기록을 찾기 위한 입장권일 뿐, 글과 댓글에는 표시되지 않아요.', accountKicker:'회원정보관리', accountTitle:'내 변기 입장권', languageLabel:'언어',
    adminKicker:'하수처리장 관리자', adminTitle:'위험물 치우는 뒷방', adminReports:'신고함', adminDumps:'배설물', adminUsers:'사용자', hide:'숨김', restore:'복구', resolve:'처리완료', hidden:'숨김됨', open:'열림'
  },
  en: {
    navDump:'Dump', navSewer:'Sewer', navBowl:'My Bowl', rulesPill:'Dump, not crime', loginBtn:'Log in', signupBtn:'Sign up', logoutBtn:'Log out', adminBtn:'Admin', accountShort:'Me', saveBtn:'Save', refresh:'Refresh',
    eyebrow:'Anonymous stall', heroTitle:'Today’s Toilet', heroCopy:'Had a crappy day? Dump it here, roast it together, flush it, and forget it.',
    composerKicker:'', composerTitle:'', anonBadge:'', composerPlaceholder:'What crappy thing happened today? We’ll roast it with you.',
    tagLabel:'Tags', photoLabel:'Photo', photoCta:'Add photo', photoHint:'one cute square', photoRemove:'Remove photo', postBtn:'Drop dump', sewerKicker:'ROAST SEWER', sewerTitle:'Pile up roasts and help it flush, heave-ho', tabHot:'Hot dump posts', tabNew:'Fresh dump posts', tabOld:'Unflushed posts', tabFollowing:'Following', tabMy:'My bowl',
    flushKicker:'FLUSH RITUAL', flushTitle:'Flush it for real?', flushCopy:'If you flush this dump, you stop holding it as yours. The roasts, mess, and unfairness all go down the sewer.', flushWarn:'No fishing it back up later.', flushCancel:'Keep it in bowl', flushConfirm:'Yes, flush and forget',
    reportTitle:'Report hazardous waste', reportCopy:'Dumping is fine. Crime, doxxing, and threats go to containment, not the sewer.', reportDoxx:'Doxxing', reportThreat:'Threat/violence', reportHate:'Hate/harassment', reportCrisis:'Self-harm/crisis', reportSpam:'Spam', reportOther:'Other', cancel:'Cancel', reportBtn:'Report',
    metricConstipation:'Weekly constipation', metricClean:'Bowl cleanliness', metricTodayFlush:'Flushes today', metricTotalFlush:'Total flushes', weeklyDump:n => `${n} dumps this week · dump enough to stay unclogged`, cleanLeft:n => `${n} unflushed dumps remain`, todayFlush:n => `${n} resolved today`, totalFlush:n => `${n} total flushed and forgotten`,
    constiGood:'smooth routine', constiLow:'you may need a dump', constiMid:'stuff is building up', constiHigh:'almost clogged', cleanGood:'sparkly bowl', cleanOk:'slightly messy', cleanBad:'needs cleaning', cleanTerrible:'toilet meltdown',
    nudgeTitle:'Still sitting in your bowl', nudgeCopy:'If it feels resolved, flush it. The longer it sits, the dirtier the bowl gets.', nudgeBtn:'Flush now', ownBowl:'my bowl', photoBadge:'photo attached', staleBadge:h => `${h}h unflushed`, nobody:'nobody roasted yet', hotBadge:'cute poop cloud trending', freshBadge:'fresh squishy poop',
    followNetwork:'Anonymous bowl network', followingList:'Following', followersList:'Followers', viewBowl:'View bowl', allFollowing:'All following posts', viewingBowl:h => `Viewing ${h}`, noFollowing:'No followed bowls yet.', noFollowers:'No one follows you yet.', dumpCount:n => `${n} posts`, roasted:n => `${n} roasts`, flushedTogether:n => `${n} flush cheers`, roastTrail:'Others reacted', reactTitle:'Add reaction', customReaction:'Custom', reactionInput:'Short reaction…', commentTitle:'Comment a roast', commentPlaceholder:'Add comment…', commentSubmit:'Post', noComments:'No comments yet', moreComments:n => `Show ${n} more comments`, foldComments:'Collapse comments', report:'Report', flush:'Flush', follow:'Follow', following:'Following', followers:n => `${n} followers`,
    emptyHot:'No hot dumps yet.', emptyNew:'No fresh dumps. You can drop one.', emptyOld:'No long-unflushed dumps. Water is flowing today.', emptyFollowing:'No followed bowls yet. Follow an anonymous dumper you vibe with.', emptyMy:'Your bowl is empty.', loginNeeded:'You need a stall pass. Open your anonymous bowl first.',
    toastRules:'Anonymous dump zone, not a crime closet.', toastEmpty:'Short is fine. Just let it out.', toastUnsafe:'That is hazardous waste. Remove doxxing/threats.', toastPosted:'Released as a tiny cute poop. It is outside you now.', toastLong:'Keep comments under 160 chars.', toastRoasted:'Comment posted. It may flush easier now.', toastFlushed:'Flushed. Do not fish it back up.', toastReported:'Reported. Hazardous waste gets blocked.', toastFollowed:'Following this anonymous bowl.', toastUnfollowed:'Unfollowed this bowl.', toastSaved:'Saved.', toastLogin:'You are in. Stall door closed.', toastLogout:'Logged out. Nothing public shows who you are.',
    agoNow:'just now', agoMin:n => `${n}m ago`, agoHour:n => `${n}h ago`, agoDay:n => `${n}d ago`,
    authKicker:'anonymous stall pass', loginTitle:'Log in', signupTitle:'Sign up', emailLabel:'Email', passwordLabel:'Password', aliasLabel:'Private nickname', authNote:'Your account only keeps your bowl and flush history across devices. It never appears on public dumps or comments.', accountKicker:'member settings', accountTitle:'My stall pass', languageLabel:'Language',
    adminKicker:'sewage plant admin', adminTitle:'Back room for hazardous waste', adminReports:'Reports', adminDumps:'Dumps', adminUsers:'Users', hide:'Hide', restore:'Restore', resolve:'Resolve', hidden:'Hidden', open:'Open'
  }
};

const tags = [['work','회사똥','Work crap'], ['people','관계똥','People crap'], ['family','가족똥','Family crap'], ['money','돈똥','Money crap'], ['body','몸똥','Body crap'], ['shame','창피똥','Cringe crap'], ['brain','개똥생각','Brain fart'], ['random','그냥똥','Random dump']];
const presetDefs = [['crap','그거 진짜 개똥이네','That is absolute crap','💩'], ['sewer','하수구로 보내자','Send it to the sewer','🕳️'], ['notyou','네 잘못 아님','Not your fault','🙅'], ['situation','그 상황이 똥이다','The situation is the dump','🧻'], ['flush','같이 물내리자','Let’s flush it','🚽']];
const unsafeWords = ['죽여','주소','전화번호','찾아가','칼로','자살방법','신상','주민번호','kill you','address','phone number','doxx'];

let state = loadUi();
const expandedCommentDumps = new Set();
let notificationSince = Date.now();
let notificationTimer = null;
let notificationBusy = false;
const $ = sel => document.querySelector(sel);
const $$ = sel => [...document.querySelectorAll(sel)];
const t = key => i18n[state.lang][key];

function syncViewportVars() {
  const root = document.documentElement;
  root.style.setProperty('--app-vw', `${root.clientWidth}px`);
  root.style.setProperty('--app-vh', `${window.visualViewport?.height || window.innerHeight}px`);
}
syncViewportVars();
window.addEventListener('resize', syncViewportVars);
window.visualViewport?.addEventListener('resize', syncViewportVars);
function detectPreferredLang() {
  const navLangs = [navigator.language, ...(navigator.languages || [])].filter(Boolean).map(v => String(v).toLowerCase());
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
  if (navLangs.some(v => v.startsWith('ko')) || /seoul/i.test(tz)) return 'ko';
  return 'en';
}
function baseUiState() { return { lang:detectPreferredLang(), activeTab:'hot', selectedCategory:'work', draftBody:'', draftImageData:null, draftImageName:'', pendingFlushId:null, pendingReport:null, user:null, dumps:[], metrics:null, follows:null, activeAuthorKey:null, activeAuthorHandle:'', authMode:'login' }; }
function loadUi() {
  try { return { ...baseUiState(), ...(JSON.parse(localStorage.getItem(STORAGE_KEY)) || {}) }; }
  catch { return baseUiState(); }
}
function saveUi() {
  const { lang, activeTab, selectedCategory, draftBody, draftImageData, draftImageName } = state;
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ lang, activeTab, selectedCategory, draftBody, draftImageData, draftImageName }));
}
async function api(path, options = {}) {
  const res = await fetch(path, { credentials:'include', headers:{ 'Content-Type':'application/json', ...(options.headers || {}) }, ...options, body: options.body && typeof options.body !== 'string' ? JSON.stringify(options.body) : options.body });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
  return data;
}
function labelFrom(list, key) { const row = list.find(x => x[0] === key) || list[0]; return state.lang === 'ko' ? row[1] : row[2]; }
function presetText(key) { if (String(key).startsWith('custom:')) return String(key).slice(7); const row = presetDefs.find(x => x[0] === key); return row ? (state.lang === 'ko' ? row[1] : row[2]) : key; }
function reactionMark(key) { if (String(key).startsWith('custom:')) return presetText(key); const row = presetDefs.find(x => x[0] === key); return row?.[3] || presetText(key); }
function reactionAria(key) { return `${presetText(key)} ${state.lang === 'ko' ? '반응 추가' : 'reaction'}`; }
function reactionDataAttrs(id, key) { return `data-preset-id="${escapeHtml(id)}" data-preset-key="${escapeHtml(encodeURIComponent(key))}"`; }
function ageMs(d) { return Date.now() - d.createdAt; }
function ageLabel(d) { const h = Math.max(0.1, ageMs(d) / hours(1)); if (h < 1/60) return t('agoNow'); if (h < 1) return t('agoMin')(Math.max(1, Math.round(h*60))); if (h < 24) return t('agoHour')(Math.round(h)); return t('agoDay')(Math.round(h/24)); }
function isStale(d) { return ageMs(d) > hours(12); }
function countResponses(d) { return Number(d.reactionCount || 0) + Number(d.commentCount || 0); }
function escapeHtml(s = '') { return String(s).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[ch])); }
function containsUnsafe(text) { const lower = String(text || '').toLowerCase(); return unsafeWords.some(w => lower.includes(w.toLowerCase())); }

function applyI18n() {
  document.documentElement.lang = state.lang;
  document.title = state.lang === 'ko' ? 'Flushday — 오늘의 변기' : 'Flushday — Today’s Toilet';
  $$('[data-i18n]').forEach(el => { const value = t(el.dataset.i18n); if (typeof value === 'string') el.innerHTML = value; });
  $$('[data-i18n-placeholder]').forEach(el => el.placeholder = t(el.dataset.i18nPlaceholder));
  $('#loginOpen').classList.toggle('hidden', !!state.user);
  $('#accountOpen').classList.toggle('hidden', !state.user);
  $('#accountOpen').textContent = state.user ? (state.user.alias || t('accountShort')) : t('accountShort');
  $('#accountOpen').title = state.user?.alias || '';
  $('#adminOpen').classList.toggle('hidden', state.user?.role !== 'admin');
}
function renderChips() { $('#categoryChips').innerHTML = tags.map(([key]) => `<button class="chip ${key === state.selectedCategory ? 'active' : ''}" data-cat="${key}" type="button">${labelFrom(tags,key)}</button>`).join(''); $$('[data-cat]').forEach(b => b.onclick = () => { state.selectedCategory = b.dataset.cat; saveUi(); renderChips(); }); renderImagePreview(); }
function constipationLabel(v) { if (v <= 20) return t('constiGood'); if (v <= 45) return t('constiLow'); if (v <= 75) return t('constiMid'); return t('constiHigh'); }
function cleanlinessLabel(v) { if (v >= 90) return t('cleanGood'); if (v >= 70) return t('cleanOk'); if (v >= 40) return t('cleanBad'); return t('cleanTerrible'); }
function renderMetrics() {
  const m = state.metrics || { constipation:0, cleanliness:100, weeklyDumpCount:0, unflushedCount:0, flushedToday:0, totalFlushed:0 };
  $('#toiletStatus').innerHTML = `<article class="metric-card" data-emoji="🌀"><h3>${t('metricConstipation')}</h3><div class="metric-value">${m.constipation}<small>/100</small></div><div class="gauge clog"><span style="width:${m.constipation}%"></span></div><p class="metric-label">${constipationLabel(m.constipation)} · ${t('weeklyDump')(m.weeklyDumpCount)}</p></article><article class="metric-card" data-emoji="✨"><h3>${t('metricClean')}</h3><div class="metric-value">${m.cleanliness}<small>/100</small></div><div class="gauge"><span style="width:${m.cleanliness}%"></span></div><p class="metric-label">${cleanlinessLabel(m.cleanliness)} · ${t('cleanLeft')(m.unflushedCount)}</p></article><article class="metric-card" data-emoji="💦"><h3>${t('metricTodayFlush')}</h3><div class="metric-value">${m.flushedToday}</div><p class="metric-label">${t('todayFlush')(m.flushedToday)}</p></article><article class="metric-card" data-emoji="🏆"><h3>${t('metricTotalFlush')}</h3><div class="metric-value">${m.totalFlushed}</div><p class="metric-label">${t('totalFlush')(m.totalFlushed)}</p></article>`;
  const stale = state.dumps.filter(d => d.owner && d.status === 'active' && (isStale(d) || m.cleanliness < 70)).sort((a,b) => a.createdAt-b.createdAt).slice(0,3);
  const panel = $('#flushNudge');
  if (!stale.length) { panel.classList.add('hidden'); panel.innerHTML = ''; return; }
  panel.classList.remove('hidden');
  panel.innerHTML = `<h2>${t('nudgeTitle')}</h2><p>${t('nudgeCopy')}</p><div class="nudge-list">${stale.map(d => `<div class="nudge-item"><span><b>${labelFrom(tags,d.category)}</b> · ${ageLabel(d)} · ${t('roasted')(countResponses(d))}</span><button class="primary-btn" data-flush="${d.id}" type="button">${t('nudgeBtn')}</button></div>`).join('')}</div>`;
}
function renderImagePreview() { const preview = $('#imagePreview'), img = $('#previewImage'); if (!state.draftImageData) { preview.classList.add('hidden'); img.removeAttribute('src'); return; } preview.classList.remove('hidden'); img.src = state.draftImageData; }
function cutePoop(theme = 'default') { return `<div class="cute-poop ${theme}" aria-hidden="true"><span class="poop-emoji">💩</span><span class="poop-face">😊</span><span class="poop-sparkle">✦</span></div>`; }
function renderDumpImage(d) { if (d.imageData) return `<figure class="dump-photo"><img src="${escapeHtml(d.imageData)}" alt="${escapeHtml(d.imageName || 'dump image')}" /></figure>`; return `<div class="dump-illustration">${cutePoop()}<span>${state.lang === 'ko' ? '말랑한 익명똥' : 'soft anonymous poop'}</span></div>`; }
function statusBadge(d) { if (d.owner) return `<span class="status-badge new">${t('ownBowl')}</span>`; if (isStale(d)) return `<span class="status-badge old">${t('staleBadge')(Math.round(ageMs(d)/hours(1)))}</span>`; if (countResponses(d) === 0) return `<span class="status-badge new">${t('nobody')}</span>`; if (countResponses(d) >= 3) return `<span class="status-badge">${t('hotBadge')}</span>`; return `<span class="status-badge">${t('freshBadge')}</span>`; }
function visibleResponses(d) { const reactionItems = (d.reactions || []).flatMap(r => Array(Math.min(Number(r.count || 0), 2)).fill(presetText(r.preset))); const commentItems = (d.comments || []).map(c => c.body); return [...reactionItems, ...commentItems].slice(-4); }
function renderReactionPicker(d) {
  const options = presetDefs.map(([key,, ,icon]) => `<button class="reaction-option" ${reactionDataAttrs(d.id, key)} type="button"><span>${icon}</span><small>${escapeHtml(presetText(key))}</small></button>`).join('');
  return `<div class="reaction-add-wrap"><button class="reaction-add" data-reaction-toggle="${d.id}" type="button" aria-expanded="false" aria-label="${t('reactTitle')}">＋</button><div class="reaction-picker hidden" data-reaction-picker="${d.id}"><div class="reaction-options">${options}</div><div class="reaction-custom"><input maxlength="18" data-custom-reaction-input="${d.id}" placeholder="${escapeHtml(t('reactionInput'))}" /><button class="primary-btn mini" data-custom-reaction-submit="${d.id}" type="button">＋</button></div></div></div>`;
}
function renderResponseTrail(d, options = {}) {
  const reactionChips = (d.reactions || []).map(r => `<button class="reaction-chip" ${reactionDataAttrs(d.id, r.preset)} type="button" aria-label="${escapeHtml(reactionAria(r.preset))}"><span>${escapeHtml(reactionMark(r.preset))}</span><b>${Number(r.count || 0)}</b></button>`).join('');
  const empty = !reactionChips;
  const picker = options.readOnly ? '' : renderReactionPicker(d);
  return `<section class="reaction-summary ${empty ? 'empty' : ''}"><div class="reaction-summary__head"><strong>${t('roastTrail')}</strong><small>${empty ? t('nobody') : t('roasted')(countResponses(d))}</small></div><div class="response-trail">${reactionChips}${picker}</div></section>`;
}
function renderComments(d, options = {}) {
  const comments = d.comments || [];
  const limit = 3;
  const expanded = expandedCommentDumps.has(d.id);
  const visible = expanded ? comments : comments.slice(-limit);
  const hiddenCount = Math.max(0, comments.length - visible.length);
  const toggle = comments.length > limit ? `<button class="comment-more" data-comments-toggle="${d.id}" type="button">${expanded ? t('foldComments') : t('moreComments')(hiddenCount)}</button>` : '';
  const list = `<section class="comment-list-section ${comments.length > limit && !expanded ? 'collapsed' : ''}" aria-label="${t('commentTitle')}"><div class="comment-section__head"><strong>${t('commentTitle')}</strong><small>${comments.length}</small></div><div class="comment-list">${visible.length ? visible.map(c => `<button class="comment-item comment-react ${c.likedByMe ? 'active' : ''}" data-comment-react="${c.id}" type="button"><span class="comment-avatar">💬</span><p>${escapeHtml(c.body)}</p><b>${Number(c.likeCount || 0)}</b></button>`).join('') : `<p class="comment-empty">${t('noComments')}</p>`}</div>${toggle}</section>`;
  const form = `<section class="comment-compose" aria-label="${t('commentSubmit')}"><div class="comment-form"><input maxlength="160" data-comment-input="${d.id}" placeholder="${escapeHtml(t('commentPlaceholder'))}" /><button class="primary-btn" data-submit-comment="${d.id}" type="button">${t('commentSubmit')}</button></div></section>`;
  return list + (options.readOnly ? '' : form);
}
function renderDumpCard(d) {
  const followBtn = !d.owner && d.authorKey ? `<button class="follow-btn ${d.isFollowing ? 'active' : ''}" data-follow="${d.authorKey}|${d.isFollowing ? 'unfollow' : 'follow'}" type="button">${d.isFollowing ? `✓ ${t('following')}` : t('follow')}</button>` : '';
  const reportBtn = !d.owner ? `<button class="header-report" data-report="${d.id}" type="button">${t('report')}</button>` : '';
  const headerActions = !d.owner ? `<div class="dump-head-actions">${followBtn}${reportBtn}</div>` : '';
  const ownerActions = d.owner ? `<div class="actions owner-actions"><button class="primary-btn flush" data-flush="${d.id}" type="button">${t('flush')}</button><button class="action-btn report-btn" data-report="${d.id}" type="button">${t('report')}</button></div>` : '';
  const responses = d.owner
    ? renderResponseTrail(d, { readOnly:true }) + renderComments(d, { readOnly:true }) + ownerActions
    : renderResponseTrail(d) + renderComments(d);
  return `<article class="dump-card ${d.owner ? 'owner' : ''}" data-dump-id="${d.id}"><header class="dump-card__head"><div class="dump-meta"><span>#${labelFrom(tags,d.category)}</span><span>·</span><span>${ageLabel(d)}</span>${d.authorHandle && !d.owner ? `<span class="author-chip">${escapeHtml(d.authorHandle)}</span>` : ''}${d.imageData ? `<span class="status-badge photo">📷 ${t('photoBadge')}</span>` : ''}${statusBadge(d)}</div>${headerActions}</header>${renderDumpImage(d)}<div class="dump-body">${escapeHtml(d.body)}</div>${responses}</article>`;
}
function renderAuthorPill(author, listName) { return `<button class="author-pill-row" data-author-bowl="${escapeHtml(author.publicKey)}|${escapeHtml(author.handle)}" type="button"><span class="author-bowl-icon">🚽</span><span><b>${escapeHtml(author.handle)}</b><small>${t('dumpCount')(author.dumpCount)} · ${t('followers')(author.followerCount)}</small></span><em>${t('viewBowl')}</em></button>`; }
function renderFollowList(title, authors, empty) { return `<article class="follow-list"><h3>${title}</h3><div>${authors.length ? authors.map(a => renderAuthorPill(a)).join('') : `<p class="comment-empty">${empty}</p>`}</div></article>`; }
function renderFollowNetwork() {
  if (state.activeTab !== 'following' || !state.user) return '';
  const following = state.follows?.following || [];
  const followers = state.follows?.followers || [];
  const viewing = state.activeAuthorKey ? `<div class="viewing-bowl"><span>${escapeHtml(t('viewingBowl')(state.activeAuthorHandle || state.activeAuthorKey))}</span><button class="ghost-btn mini" data-clear-author type="button">${t('allFollowing')}</button></div>` : '';
  return `<section class="follow-network">${viewing}<div class="follow-network__head"><strong>${t('followNetwork')}</strong><small>${t('allFollowing')}</small></div><div class="follow-network__grid">${renderFollowList(t('followingList'), following, t('noFollowing'))}${renderFollowList(t('followersList'), followers, t('noFollowers'))}</div></section>`;
}
function emptyFeedCopy() { const copy = !state.user && state.activeTab === 'my' ? t('loginNeeded') : ({ hot:t('emptyHot'), new:t('emptyNew'), old:t('emptyOld'), following:t('emptyFollowing'), my:t('emptyMy') }[state.activeTab]); return `<div class="dump-card"><div class="dump-body">${copy}</div></div>`; }
function updateDockCurrent() {
  const feedActive = ['hot','new','old','following'].includes(state.activeTab);
  $$('[data-go]').forEach(btn => {
    const active = (btn.dataset.go === 'sewer' && feedActive) || (btn.dataset.go === 'my' && state.activeTab === 'my');
    if (active) btn.setAttribute('aria-current', 'page');
    else btn.removeAttribute('aria-current');
  });
}
function renderFeed() { const body = state.dumps.length ? state.dumps.map(renderDumpCard).join('') : emptyFeedCopy(); $('#feed').innerHTML = renderFollowNetwork() + body; $$('.tab[data-tab]').forEach(tab => { const selected = tab.dataset.tab === state.activeTab; tab.classList.toggle('active', selected); tab.setAttribute('aria-selected', String(selected)); }); updateDockCurrent(); bindDynamicActions(); }
function renderAll() { applyI18n(); renderChips(); renderMetrics(); renderFeed(); saveUi(); }
async function loadFeed() {
  if (!state.user && (state.activeTab === 'my' || state.activeTab === 'following')) { state.dumps = []; state.metrics = null; state.follows = null; renderAll(); return; }
  if (state.activeTab === 'following' && state.user) state.follows = await api('/api/follows');
  const params = new URLSearchParams({ tab: state.activeTab });
  if (state.activeTab === 'following' && state.activeAuthorKey) params.set('author', state.activeAuthorKey);
  const data = await api(`/api/dumps?${params.toString()}`);
  state.dumps = data.dumps || [];
  state.metrics = data.metrics;
  renderAll();
}
async function refreshMe() { const data = await api('/api/auth/me'); state.user = data.user; if (state.user?.locale) state.lang = state.user.locale; await loadFeed(); startNotificationPoll(); }

function notificationText(event) {
  const persona = event.persona || (state.lang === 'ko' ? 'AI' : 'AI');
  if (event.type === 'ai_comment') return state.lang === 'ko' ? `${persona}: ${event.body}` : `${persona}: ${event.body}`;
  return state.lang === 'ko' ? `${persona} 반응: ${presetText(event.body)}` : `${persona} reacted: ${presetText(event.body)}`;
}
async function pollNotifications() {
  if (!state.user || notificationBusy) return;
  notificationBusy = true;
  try {
    const data = await api(`/api/notifications?since=${notificationSince}`);
    notificationSince = Math.max(notificationSince, Number(data.now || Date.now()));
    const events = data.events || [];
    if (events.length) {
      const last = events[events.length - 1];
      notificationSince = Math.max(notificationSince, Number(last.created_at || 0));
      if (events.length === 1) toast(notificationText(last));
      else toast(state.lang === 'ko' ? `AI 반응 ${events.length}개 도착` : `${events.length} AI reactions arrived`);
      await loadFeed();
    }
  } catch (err) {
    console.warn('notification poll failed', err);
  } finally {
    notificationBusy = false;
  }
}
function startNotificationPoll() {
  clearInterval(notificationTimer);
  if (!state.user) return;
  notificationSince = Date.now();
  notificationTimer = setInterval(pollNotifications, 4000);
}

function bindDynamicActions() {
  $$('[data-preset-key]').forEach(btn => btn.onclick = () => addPreset(btn.dataset.presetId, decodeURIComponent(btn.dataset.presetKey)));
  $$('[data-reaction-toggle]').forEach(btn => btn.onclick = () => toggleReactionPicker(btn.dataset.reactionToggle));
  $$('[data-custom-reaction-submit]').forEach(btn => btn.onclick = () => submitCustomReaction(btn.dataset.customReactionSubmit));
  $$('[data-custom-reaction-input]').forEach(input => input.onkeydown = event => { if (event.key === 'Enter' && !event.shiftKey && !event.isComposing && event.keyCode !== 229) { event.preventDefault(); submitCustomReaction(input.dataset.customReactionInput); } });
  $$('[data-comment-react]').forEach(btn => btn.onclick = () => addCommentReaction(btn.dataset.commentReact));
  $$('[data-comments-toggle]').forEach(btn => btn.onclick = () => { const id = btn.dataset.commentsToggle; expandedCommentDumps.has(id) ? expandedCommentDumps.delete(id) : expandedCommentDumps.add(id); renderFeed(); });
  $$('[data-submit-comment]').forEach(btn => btn.onclick = () => { const input = document.querySelector(`[data-comment-input="${btn.dataset.submitComment}"]`); addComment(btn.dataset.submitComment, input.value.trim()).then(() => input.value = ''); });
  $$('[data-comment-input]').forEach(input => input.onkeydown = event => { if (event.key === 'Enter' && !event.shiftKey && !event.isComposing && event.keyCode !== 229) { event.preventDefault(); addComment(input.dataset.commentInput, input.value.trim()).then(() => input.value = ''); } });
  $$('[data-flush]').forEach(btn => btn.onclick = () => openFlush(btn.dataset.flush));
  $$('[data-follow]').forEach(btn => btn.onclick = () => toggleFollow(btn.dataset.follow));
  $$('[data-report]').forEach(btn => btn.onclick = () => openReport(btn.dataset.report));
  $$('[data-author-bowl]').forEach(btn => btn.onclick = () => openAuthorBowl(btn.dataset.authorBowl));
  $$('[data-clear-author]').forEach(btn => btn.onclick = () => { state.activeAuthorKey = null; state.activeAuthorHandle = ''; loadFeed(); });
}
async function openAuthorBowl(payload) { const [key, handle] = payload.split('|'); state.activeTab = 'following'; state.activeAuthorKey = key; state.activeAuthorHandle = handle || ''; await loadFeed(); } 
function toggleReactionPicker(id) {
  $$('[data-reaction-picker]').forEach(p => p.classList.toggle('hidden', p.dataset.reactionPicker !== id || !p.classList.contains('hidden')));
  $$('[data-reaction-toggle]').forEach(b => b.setAttribute('aria-expanded', String(b.dataset.reactionToggle === id && !document.querySelector(`[data-reaction-picker="${id}"]`)?.classList.contains('hidden'))));
}
function submitCustomReaction(id) {
  const input = document.querySelector(`[data-custom-reaction-input="${id}"]`);
  const text = input?.value.trim().replace(/\s+/g, ' ');
  if (!text) return;
  if (containsUnsafe(text)) return toast(t('toastUnsafe'));
  addPreset(id, `custom:${text}`).then(() => { if (input) input.value = ''; });
}
async function toggleFollow(payload) { if (!state.user) return openAuth('login'); const [authorKey, mode] = payload.split('|'); try { await api(`/api/authors/${authorKey}/follow`, { method: mode === 'unfollow' ? 'DELETE' : 'POST', body:{} }); toast(mode === 'unfollow' ? t('toastUnfollowed') : t('toastFollowed')); await loadFeed(); } catch(e) { toast(e.message); } }
async function addPreset(id, preset) { if (!state.user) return openAuth('login'); try { await api(`/api/dumps/${id}/roasts`, { method:'POST', body:{ preset } }); toast(t('toastRoasted')); await loadFeed(); } catch(e) { toast(e.message); } }
async function addCommentReaction(commentId) { if (!state.user) return openAuth('login'); try { await api(`/api/comments/${commentId}/reactions`, { method:'POST', body:{} }); await loadFeed(); } catch(e) { toast(e.message); } }
async function addComment(id, body) { if (!state.user) return openAuth('login'); if (!body) return; if (body.length > 160) return toast(t('toastLong')); if (containsUnsafe(body)) return toast(t('toastUnsafe')); try { await api(`/api/dumps/${id}/comments`, { method:'POST', body:{ body } }); toast(t('toastRoasted')); await loadFeed(); } catch(e) { toast(e.message); } }
function openFlush(id) { state.pendingFlushId = id; $('#flushModal').showModal(); }
function openReport(id) { if (!state.user) return openAuth('login'); state.pendingReport = id; $('#reportModal').showModal(); }
async function flushPending() { const id = state.pendingFlushId; const el = document.querySelector(`[data-dump-id="${id}"]`); if (el) el.classList.add('flushing'); try { await api(`/api/dumps/${id}/flush`, { method:'POST', body:{} }); state.pendingFlushId = null; $('#flushModal').close(); setTimeout(async () => { toast(t('toastFlushed')); await loadFeed(); }, 420); } catch(e) { toast(e.message); } }
async function reportPending() { try { await api('/api/reports', { method:'POST', body:{ targetType:'dump', targetId:state.pendingReport, reason:$('#reportReason').value } }); state.pendingReport = null; $('#reportModal').close(); toast(t('toastReported')); } catch(e) { toast(e.message); } }
async function postDump() { if (!state.user) return openAuth('login'); const body = $('#dumpBody').value.trim(); if (!body) return toast(t('toastEmpty')); if (containsUnsafe(body)) return toast(t('toastUnsafe')); try { await api('/api/dumps', { method:'POST', body:{ body, category:state.selectedCategory, imageData:state.draftImageData, imageName:state.draftImageName } }); $('#dumpBody').value = ''; $('#dumpImage').value = ''; state.draftBody = ''; state.draftImageData = null; state.draftImageName = ''; $('#charCount').textContent = '0 / 600'; state.activeTab = 'my'; toast(t('toastPosted')); await loadFeed(); document.getElementById('sewer').scrollIntoView({ behavior:'smooth', block:'start' }); } catch(e) { toast(e.message); } }
async function switchLang() { state.lang = state.lang === 'ko' ? 'en' : 'ko'; renderAll(); if (state.user) { try { await api('/api/me', { method:'PATCH', body:{ locale:state.lang } }); } catch(e) { toast(e.message); } } }
async function goTab(tab) { if (tab === 'account') return state.user ? openAccount() : openAuth('login'); if ((tab === 'my' || tab === 'following') && !state.user) return openAuth('login'); if (tab === 'dump') { document.getElementById('dump').scrollIntoView({ behavior:'smooth', block:'start' }); setTimeout(() => $('#dumpBody')?.focus(), 280); return; } if (tab !== 'following') { state.activeAuthorKey = null; state.activeAuthorHandle = ''; } else { state.activeAuthorKey = null; state.activeAuthorHandle = ''; } state.activeTab = ['hot','new','old','following','my'].includes(tab) ? tab : 'hot'; await loadFeed(); document.getElementById('sewer').scrollIntoView({ behavior:'smooth', block:'start' }); }
function toast(msg) { const box = $('#toast'); box.textContent = msg; box.classList.add('show'); clearTimeout(toast._timer); toast._timer = setTimeout(() => box.classList.remove('show'), 2400); }

function setAuthMode(mode) { state.authMode = mode; $('#authTitle').textContent = mode === 'signup' ? t('signupTitle') : t('loginTitle'); $('#aliasField').classList.toggle('hidden', mode !== 'signup'); $('#authSubmit').textContent = mode === 'signup' ? t('signupBtn') : t('loginBtn'); $('#loginTab').classList.toggle('active', mode === 'login'); $('#signupTab').classList.toggle('active', mode === 'signup'); }
function openAuth(mode = 'login') { setAuthMode(mode); $('#authModal').showModal(); }
function openAccount() { $('#accountEmail').value = state.user?.email || ''; $('#accountAlias').value = state.user?.alias || ''; $('#accountLocale').value = state.lang; $('#accountModal').showModal(); }
async function submitAuth(event) { event.preventDefault(); const email = $('#authEmail').value.trim(); const password = $('#authPassword').value; const alias = $('#authAlias').value.trim(); try { const path = state.authMode === 'signup' ? '/api/auth/signup' : '/api/auth/login'; const data = await api(path, { method:'POST', body:{ email, password, alias, locale:state.lang } }); state.user = data.user; if (data.user?.locale) state.lang = data.user.locale; $('#authModal').close(); toast(t('toastLogin')); await loadFeed(); startNotificationPoll(); } catch(e) { toast(e.message); } }
async function submitAccount(event) { event.preventDefault(); try { const data = await api('/api/me', { method:'PATCH', body:{ alias:$('#accountAlias').value.trim(), locale:$('#accountLocale').value } }); state.user = data.user; state.lang = data.user.locale; $('#accountModal').close(); toast(t('toastSaved')); await loadFeed(); } catch(e) { toast(e.message); } }
async function logout() { try { await api('/api/auth/logout', { method:'POST', body:{} }); clearInterval(notificationTimer); notificationTimer = null; state.user = null; state.dumps = []; state.metrics = null; $('#accountModal').close(); renderAll(); openAuth('login'); toast(t('toastLogout')); } catch(e) { toast(e.message); } }

async function loadAdmin() {
  if (state.user?.role !== 'admin') return;
  $('#adminPanel').classList.remove('hidden');
  const [stats, users, dumps, reports, ai] = await Promise.all([api('/api/admin/stats'), api('/api/admin/users'), api('/api/admin/dumps'), api('/api/admin/reports'), api('/api/admin/ai')]);
  $('#adminStats').innerHTML = Object.entries(stats.stats).map(([k,v]) => `<div class="metric-card compact" data-emoji="💩"><h3>${k}</h3><div class="metric-value">${v}</div></div>`).join('');
  $('#adminReportsList').innerHTML = reports.reports.length ? reports.reports.map(r => `<div class="admin-row"><p><b>${escapeHtml(r.reason)}</b> · ${escapeHtml(r.target_type)} · ${escapeHtml(r.status)}</p><small>${new Date(r.created_at).toLocaleString()}</small>${r.status === 'open' ? `<button class="primary-btn mini" data-resolve="${r.id}">${t('resolve')}</button>` : ''}</div>`).join('') : '<p class="comment-empty">empty</p>';
  $('#adminDumpsList').innerHTML = dumps.dumps.map(d => `<div class="admin-row"><p><b>#${escapeHtml(d.category)}</b> ${escapeHtml(String(d.body || '').slice(0,110))}</p><small>${escapeHtml(d.owner_email)} · ${d.status} · reports ${d.open_reports}</small><button class="ghost-btn mini" data-admin-dump="${d.id}|${d.hidden_at ? 'restore':'hide'}">${d.hidden_at ? t('restore') : t('hide')}</button></div>`).join('');
  $('#adminUsersList').innerHTML = users.users.map(u => `<div class="admin-row"><p><b>${escapeHtml(u.email)}</b></p><small>${escapeHtml(u.role)} · ${escapeHtml(u.alias)} · ${escapeHtml(u.locale)}</small></div>`).join('');
  renderAdminAi(ai);
  $$('[data-resolve]').forEach(b => b.onclick = async () => { await api(`/api/admin/reports/${b.dataset.resolve}/resolve`, { method:'POST', body:{} }); await loadAdmin(); });
  $$('[data-admin-dump]').forEach(b => b.onclick = async () => { const [id, action] = b.dataset.adminDump.split('|'); await api(`/api/admin/dumps/${id}/${action}`, { method:'POST', body:{} }); await loadAdmin(); await loadFeed(); });
  bindAdminAi();
}
function renderAdminAi(ai) {
  const cfg = ai.config || {};
  const msSec = v => Math.round(Number(v || 0) / 1000);
  const personaRow = p => `<div class="admin-row ai-persona-row" data-ai-persona-row="${escapeHtml(p.id)}">
    <div class="ai-persona-title"><p><b>${escapeHtml(p.name)}</b> ${Number(p.enabled) ? 'ON' : 'OFF'}</p><button class="ghost-btn mini" data-ai-persona-toggle="${p.id}|${Number(p.enabled) ? 'disable' : 'enable'}">${Number(p.enabled) ? '끄기' : '켜기'}</button></div>
    <small>${escapeHtml(p.style || '')}</small>
    <div class="ai-persona-controls">
      <label>시작<input type="number" min="0" max="23" data-ai-field="activeStartHour" value="${Number(p.active_start_hour ?? 0)}"></label>
      <label>종료<input type="number" min="0" max="24" data-ai-field="activeEndHour" value="${Number(p.active_end_hour ?? 24)}"></label>
      <label>최소초<input type="number" min="3" max="900" data-ai-field="minDelaySec" value="${msSec(p.min_delay_ms || 15000)}"></label>
      <label>최대초<input type="number" min="3" max="1800" data-ai-field="maxDelaySec" value="${msSec(p.max_delay_ms || 90000)}"></label>
      <label>쿨다운초<input type="number" min="0" max="1800" data-ai-field="cooldownSec" value="${msSec(p.cooldown_ms || 30000)}"></label>
      <button class="primary-btn mini" data-ai-persona-save="${escapeHtml(p.id)}" type="button">저장</button>
    </div>
  </div>`;
  $('#adminAiPanel').innerHTML = `<form id="aiConfigForm" class="admin-ai-form">
    <label><span>활성화</span><input id="aiEnabled" type="checkbox" ${Number(cfg.enabled) ? 'checked' : ''}></label>
    <label><span>로컬 AI URL</span><input id="aiEndpoint" value="${escapeHtml(cfg.endpoint || '')}" placeholder="http://127.0.0.1:11434/api/chat"></label>
    <label><span>모델</span><input id="aiModel" value="${escapeHtml(cfg.model || '')}" placeholder="gemma4:e2b"></label>
    <label><span>API Key 선택</span><input id="aiApiKey" value="${escapeHtml(cfg.api_key || '')}" placeholder="OpenAI-compatible이면 입력"></label>
    <label><span>글당 페르소나</span><input id="aiMaxPersonas" type="number" min="1" max="10" value="${Number(cfg.max_personas_per_dump || 10)}"></label>
    <label><span>워커 주기 ms</span><input id="aiIntervalMs" type="number" min="3000" max="600000" value="${Number(cfg.interval_ms || 5000)}"></label>
    <button class="primary-btn mini" type="submit">AI 설정 저장</button>
  </form>
  <form id="aiPersonaForm" class="admin-ai-form">
    <input id="aiPersonaName" maxlength="40" placeholder="페르소나 이름">
    <input id="aiPersonaStyle" maxlength="800" placeholder="말투/역할: 상황만 웃기게 욕하기">
    <button class="primary-btn mini" type="submit">페르소나 만들기</button>
  </form>
  <div class="ai-admin-actions"><button class="ghost-btn mini" data-ai-enqueue type="button">최근 글 큐 넣기</button><button class="ghost-btn mini" data-ai-run type="button">AI 한 명 실행</button></div>
  <h4>페르소나 · 시간은 서버 로컬 기준, 항상 최소 4명은 후보로 유지</h4>${(ai.personas || []).map(personaRow).join('') || '<p class="comment-empty">아직 없음</p>'}
  <h4>작업 큐</h4>${(ai.jobs || []).slice(0,12).map(j => `<div class="admin-row"><p><b>${escapeHtml(j.status)}</b> · ${escapeHtml(String(j.dump_body || '').slice(0,70))}</p><small>${escapeHtml(j.error || '')} ${j.responded_persona_ids ? `· ${escapeHtml(j.responded_persona_ids)}` : ''}</small></div>`).join('') || '<p class="comment-empty">큐 없음</p>'}`;
}
function bindAdminAi() {
  $('#aiConfigForm')?.addEventListener('submit', async e => {
    e.preventDefault();
    await api('/api/admin/ai/config', { method:'POST', body:{ enabled:$('#aiEnabled').checked, endpoint:$('#aiEndpoint').value, model:$('#aiModel').value, apiKey:$('#aiApiKey').value, maxPersonasPerDump:$('#aiMaxPersonas').value, intervalMs:$('#aiIntervalMs').value } });
    toast('AI 설정 저장');
    await loadAdmin();
  });
  $('#aiPersonaForm')?.addEventListener('submit', async e => {
    e.preventDefault();
    await api('/api/admin/ai/personas', { method:'POST', body:{ name:$('#aiPersonaName').value, style:$('#aiPersonaStyle').value, activeStartHour:0, activeEndHour:24, minDelayMs:15000, maxDelayMs:90000, cooldownMs:30000 } });
    toast('페르소나 생성');
    await loadAdmin();
  });
  $$('[data-ai-persona-toggle]').forEach(b => b.onclick = async () => { const [id, action] = b.dataset.aiPersonaToggle.split('|'); await api(`/api/admin/ai/personas/${id}/${action}`, { method:'POST', body:{} }); await loadAdmin(); });
  $$('[data-ai-persona-save]').forEach(b => b.onclick = async () => {
    const row = b.closest('[data-ai-persona-row]');
    const value = name => row.querySelector(`[data-ai-field="${name}"]`)?.value;
    await api(`/api/admin/ai/personas/${b.dataset.aiPersonaSave}`, { method:'PATCH', body:{
      activeStartHour:value('activeStartHour'),
      activeEndHour:value('activeEndHour'),
      minDelayMs:Number(value('minDelaySec')) * 1000,
      maxDelayMs:Number(value('maxDelaySec')) * 1000,
      cooldownMs:Number(value('cooldownSec')) * 1000,
    } });
    toast('페르소나 주기 저장');
    await loadAdmin();
  });
  $('[data-ai-enqueue]') && ($('[data-ai-enqueue]').onclick = async () => { const r = await api('/api/admin/ai/enqueue-recent', { method:'POST', body:{} }); toast(`${r.enqueued}개 큐 추가`); await loadAdmin(); });
  $('[data-ai-run]') && ($('[data-ai-run]').onclick = async () => { const r = await api('/api/admin/ai/run', { method:'POST', body:{} }); toast(r.persona ? `${r.persona} 실행` : 'AI 실행'); await loadAdmin(); await loadFeed(); });
}

$('#dumpBody').addEventListener('input', e => { state.draftBody = e.target.value; $('#charCount').textContent = `${e.target.value.length} / 600`; saveUi(); });
$('#dumpImage').addEventListener('change', e => { const file = e.target.files?.[0]; if (!file) return; if (!file.type.startsWith('image/')) return toast(state.lang === 'ko' ? '이미지만 붙일 수 있어요.' : 'Images only, please.'); if (file.size > 2*1024*1024) return toast(state.lang === 'ko' ? '사진은 2MB 이하로 가볍게 부탁해요.' : 'Keep photos under 2MB.'); const reader = new FileReader(); reader.onload = () => { state.draftImageData = reader.result; state.draftImageName = file.name; renderImagePreview(); saveUi(); }; reader.readAsDataURL(file); });
$('#clearImage').onclick = () => { state.draftImageData = null; state.draftImageName = ''; $('#dumpImage').value = ''; renderImagePreview(); saveUi(); };
$('#postDump').onclick = postDump; $('#loginOpen').onclick = () => openAuth('login'); $('#accountOpen').onclick = openAccount; $('#adminOpen').onclick = () => { $('#adminPanel').classList.toggle('hidden'); loadAdmin().catch(e => toast(e.message)); }; $('#adminRefresh').onclick = () => loadAdmin().catch(e => toast(e.message));
$$('.tab[data-tab]').forEach(tab => tab.onclick = () => goTab(tab.dataset.tab)); $$('[data-go]').forEach(btn => btn.onclick = () => goTab(btn.dataset.go)); $$('.topnav a').forEach(link => link.onclick = e => { const href = link.getAttribute('href'); if (href === '#my-bowl') { e.preventDefault(); goTab('my'); } if (href === '#sewer') { state.activeTab = 'hot'; loadFeed(); } });
$('#cancelFlush').onclick = () => $('#flushModal').close(); $('#confirmFlush').onclick = flushPending; $('#cancelReport').onclick = () => $('#reportModal').close(); $('#confirmReport').onclick = reportPending; $('[data-open-rules]').onclick = () => toast(t('toastRules'));
$('#cancelAuth').onclick = () => $('#authModal').close(); $('#loginTab').onclick = () => setAuthMode('login'); $('#signupTab').onclick = () => setAuthMode('signup'); $('#authForm').addEventListener('submit', submitAuth); $('#cancelAccount').onclick = () => $('#accountModal').close(); $('#accountForm').addEventListener('submit', submitAccount); $('#logoutBtn').onclick = logout;

renderAll();
$('#dumpBody').value = state.draftBody || '';
$('#charCount').textContent = `${$('#dumpBody').value.length} / 600`;
renderImagePreview();
refreshMe().catch(err => { console.error(err); renderAll(); });
