/* العضوية: الدخول والتسجيل وإعادة كلمة المرور، ومزامنة الخطط، ومتابعة المشرف للأعضاء */
(() => {
'use strict';
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const LS = {
  get(k){ try { return localStorage.getItem(k) } catch(e){ return null } },
  set(k,v){ try { localStorage.setItem(k,v) } catch(e){} }
};
const T = window.TQ || {}, sb = T.sb, P = () => window.TQPlan;
const BASE = location.origin + location.pathname;
const ROLE_TXT = { admin: 'مدير', supervisor: 'مشرف' };
const AUTH_CB = /access_token|refresh_token|error_code|type=recovery/;

let mode = 'login', profile = null, msg = '', msgOk = false, busy = false, ready = !sb;
let sync = { state: '', at: +LS.get('tq-sync-at') || 0 };
let results = null, resAll = false;
const STATUS = { pending: 'بانتظار الموافقة', approved: 'مقبول', rejected: 'مرفوض' };
// العضو مقبول؟ المشرفون مقبولون دائماً، وإن لم يُشغَّل migrate-5 فالكل مقبول
const approved = () => !!T.role || (!!profile && (!profile.status || profile.status === 'approved'));
const waiting = () => !!profile && !approved();
const KIND = { t: 'تفسير', h: 'حفظ' };
const fDT = (() => { try { return new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' }) } catch (e) { return null } })();
const fG = new Intl.DateTimeFormat('ar-u-ca-gregory-nu-latn', { day: 'numeric', month: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' });
const jget = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch (e) { return d } };

/* ---------- رسائل الأخطاء ---------- */
function errText(e){
  const m = String(e && (e.message || e.error_description || e) || '');
  if (/invalid login|invalid credentials/i.test(m)) return 'البريد أو كلمة المرور غير صحيحة.';
  if (/not confirmed/i.test(m)) return 'لم يُؤكَّد البريد بعد. افتح رسالة التأكيد في بريدك (وتحقق من مجلد الرسائل غير المرغوبة).';
  if (/already registered|already exists/i.test(m)) return 'هذا البريد مسجّل من قبل. سجّل الدخول، أو استخدم «نسيت كلمة المرور».';
  if (/rate limit|too many|security purposes/i.test(m)) return 'طلبات كثيرة في وقت قصير. انتظر قليلاً ثم حاول مرة أخرى.';
  if (/password.*(short|least|characters)/i.test(m)) return 'كلمة المرور قصيرة؛ اجعلها 8 أحرف على الأقل.';
  if (/same.*password|different from the old/i.test(m)) return 'اختر كلمة مرور مختلفة عن السابقة.';
  if (/expired|invalid.*(link|token)|otp/i.test(m)) return 'الرابط منتهي أو استُخدم من قبل. اطلب رابطاً جديداً.';
  if (/fetch|network/i.test(m)) return 'تعذّر الاتصال. تحقّق من الإنترنت.';
  return 'حدث خطأ: ' + m;
}
const say = (t, ok) => { msg = t; msgOk = !!ok; render() };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const dirty = () => LS.get('tq-dirty') === '1';
// تنزيل ملف JSON
function download(name, obj){
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(obj, null, 1)], { type: 'application/json' }));
  a.download = name; document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove() }, 1000);
}
const pickFile = () => new Promise(res => { const i = document.createElement('input'); i.type = 'file'; i.accept = '.json,application/json'; i.onchange = () => res(i.files[0] || null); i.click() });
const readJSON = async f => { try { return JSON.parse(await f.text()) } catch (e) { return null } };
const today = () => new Date().toISOString().slice(0, 10);

/* ---------- الواجهة ---------- */
const pw = (id, ac, label) => `<div><label class="f" for="${id}">${label}</label><input type="password" id="${id}" name="${id}" autocomplete="${ac}" dir="ltr" minlength="8" class="inp"></div>`;
const em = `<div><label class="f" for="aEmail">البريد الإلكتروني</label><input type="email" id="aEmail" name="aEmail" inputmode="email" autocomplete="username" dir="ltr" class="inp" value="${esc(LS.get('tq-last-email') || '')}"></div>`;
const PERMS = `<details class="src"><summary>الصلاحيات في الموقع</summary><div><table class="bk perm"><thead><tr><th></th><th>زائر</th><th>عضو</th><th>مشرف</th><th>مدير</th></tr></thead><tbody>
  <tr><td>الاختبارات ولوحة الصدارة</td><td>✓</td><td>✓</td><td>✓</td><td>✓</td></tr>
  <tr><td>خطة الحفظ والمراجعة على الجهاز</td><td>✓</td><td>✓</td><td>✓</td><td>✓</td></tr>
  <tr><td>حفظ الخطة في الحساب ومزامنتها بين الأجهزة</td><td>–</td><td>✓</td><td>✓</td><td>✓</td></tr>
  <tr><td>قبول العضويات الجديدة أو رفضها</td><td>–</td><td>–</td><td>✓</td><td>✓</td></tr>
  <tr><td>إدارة بنوك الأسئلة</td><td>–</td><td>–</td><td>✓</td><td>✓</td></tr>
  <tr><td>متابعة خطط الأعضاء (عرض فقط)</td><td>–</td><td>–</td><td>✓</td><td>✓</td></tr>
  <tr><td>إضافة المشرفين وتصفير لوحة الصدارة</td><td>–</td><td>–</td><td>–</td><td>✓</td></tr>
 </tbody></table></div></details>`;

function render(){
  const r = $('#accountRoot'); if (!r) return;
  const nav = $('#navAccount'); if (nav) nav.textContent = T.session ? 'حسابي' : 'دخول';
  const note = msg ? `<p class="amsg ${msgOk ? 'ok' : 'no'}" role="status">${esc(msg)}</p>` : '';
  if (!sb) { r.innerHTML = '<div class="empty">العضوية غير مفعّلة: لم يُربط الموقع بقاعدة البيانات.</div>'; return }
  if (!ready) { r.innerHTML = '<div class="empty">جارٍ التحقق من الدخول…</div>'; return }
  if (mode === 'recovery') {
    r.innerHTML = `<form class="panel aform" data-a="newpass"><h2>تعيين كلمة مرور جديدة</h2>${pw('aPass', 'new-password', 'كلمة المرور الجديدة (8 أحرف على الأقل)')}${pw('aPass2', 'new-password', 'أعد كتابة كلمة المرور')}
      <button class="btn pri" type="submit" ${busy ? 'disabled' : ''}>حفظ كلمة المرور</button>${note}</form>`;
    return;
  }
  const s = T.session;
  if (!s) {
    const tabs = `<div class="tabs" style="margin-bottom:14px"><button type="button" data-amode="login" class="${mode === 'login' ? 'on' : ''}">تسجيل الدخول</button><button type="button" data-amode="signup" class="${mode === 'signup' ? 'on' : ''}">عضوية جديدة</button></div>`;
    let f;
    if (mode === 'forgot') f = `<form class="panel aform" data-a="forgot"><h2>نسيت كلمة المرور</h2><p class="note" style="margin-top:0">اكتب بريدك، وسنرسل لك رابطاً لتعيين كلمة مرور جديدة.</p>${em}
      <div class="row"><button class="btn pri" type="submit" ${busy ? 'disabled' : ''}>إرسال الرابط</button><button class="btn ghost" type="button" data-amode="login">رجوع</button></div>${note}</form>`;
    else if (mode === 'signup') f = `${tabs}<form class="panel aform" data-a="signup"><h2>عضوية جديدة</h2>
      <div><label class="f" for="aName">الاسم</label><input type="text" id="aName" name="aName" maxlength="60" autocomplete="name" class="inp"></div>${em}${pw('aPass', 'new-password', 'كلمة المرور (8 أحرف على الأقل)')}
      <button class="btn pri" type="submit" ${busy ? 'disabled' : ''}>إنشاء العضوية</button>${note}
      <p class="note">العضوية تحفظ خطتك ونتائجك في حسابك، فتظهر كما وضعتها على أي جهاز تدخل منه. تُفعَّل العضوية بعد موافقة المشرف.</p></form>`;
    else f = `${tabs}<form class="panel aform" data-a="login"><h2>تسجيل الدخول</h2>${em}${pw('aPass', 'current-password', 'كلمة المرور')}
      <div class="row" style="justify-content:space-between;align-items:center"><button class="btn pri" type="submit" ${busy ? 'disabled' : ''}>دخول</button><button class="btn ghost" type="button" data-amode="forgot">نسيت كلمة المرور؟</button></div>${note}</form>`;
    r.innerHTML = f + PERMS;
    return;
  }
  const role = T.role, roleTxt = ROLE_TXT[role] || 'عضو';
  const syncTxt = waiting() ? 'المزامنة تبدأ بعد موافقة المشرف على عضويتك.' : !navigator.onLine ? 'غير متصل — ستُزامن خطتك عند عودة الاتصال.' : sync.state === 'busy' ? 'جارٍ المزامنة…' : sync.state === 'err' ? 'تعذّرت المزامنة الآن؛ سنعيد المحاولة.' : sync.at ? 'آخر مزامنة: ' + new Date(sync.at).toLocaleString('ar-SA-u-ca-gregory-nu-latn', { dateStyle: 'medium', timeStyle: 'short' }) : 'لم تتم مزامنة بعد.';
  const plans = P() ? P().getStore() : {}, line = k => { const sm = P() && P().summary(plans[k]); return sm ? `${sm.done} من ${sm.total} ورداً (${sm.pct}%)` : 'لا توجد خطة' };
  r.innerHTML = `<div class="panel"><div class="row" style="justify-content:space-between;align-items:center"><h2 style="margin:0">مرحباً${profile && profile.name ? '، ' + esc(profile.name) : ''}</h2><span class="rolebadge ${esc(role || 'member')}">${roleTxt}</span></div>
     <p class="note" dir="ltr" style="text-align:end;margin:6px 0 0">${esc(s.user.email)}</p></div>
   ${!waiting() ? '' : profile.status === 'rejected'
     ? '<div class="panel pend no"><h2>العضوية غير مقبولة</h2><p style="margin:0">لم يوافق المشرف على هذه العضوية، فلا تُحفظ خطتك ونتائجك في الحساب. ما زالت الاختبارات والخطة متاحة على هذا الجهاز.</p></div>'
     : '<div class="panel pend"><h2>عضويتك بانتظار موافقة المشرف</h2><p style="margin:0">تستطيع استخدام الموقع كاملاً الآن، وتُحفظ خطتك ونتائجك على هذا الجهاز. بعد الموافقة تُرفع إلى حسابك تلقائياً وتظهر على كل أجهزتك.</p><button class="btn ghost" type="button" data-acheck style="margin-top:10px">تحقّق من الموافقة</button></div>'}
   <div class="panel"><h2>خططي</h2>
     <p style="margin:0">خطة الحفظ: <b>${line('hifz')}</b><br>خطة المراجعة: <b>${line('review')}</b></p>
     <p class="note">${esc(syncTxt)}</p>
     <div class="row"><a class="btn pri" href="#plan" data-goplan="hifz" style="text-decoration:none;display:inline-flex;align-items:center">خطة الحفظ</a><a class="btn" href="#plan" data-goplan="review" style="color:inherit;text-decoration:none;display:inline-flex;align-items:center">خطة المراجعة</a><button class="btn ghost" type="button" data-async>مزامنة الآن</button>${P() && (P().live(P().getStore().hifz) || P().live(P().getStore().review)) ? '<button class="btn ghost" type="button" data-myprint>طباعة / PDF</button>' : ''}</div>
     <details class="bkp"><summary>نسخة احتياطية من بياناتي</summary>
      <p class="note">بياناتك محفوظة في حسابك وتظهر على أي جهاز تدخل منه. وللاطمئنان تستطيع تنزيل نسخة منها على جهازك، واستعادتها متى شئت دون أن يُمسح شيء من بياناتك الحالية.</p>
      <div class="row"><button class="btn" type="button" data-mybk>تنزيل نسخة</button><button class="btn ghost" type="button" data-myrestore>استعادة من نسخة</button></div></details></div>
   ${resultsHTML()}
   ${role ? `<div class="panel"><h2>صلاحيات ${roleTxt}</h2><p style="margin-top:0">لديك صلاحية ${role === 'admin' ? 'إدارة الموقع كاملاً: بنوك الأسئلة، وقبول العضويات ومتابعة الأعضاء، وإضافة المشرفين.' : 'إدارة بنوك الأسئلة، وقبول العضويات، ومتابعة خطط الأعضاء.'}</p><a class="btn pri" href="#admin" style="text-decoration:none;display:inline-flex;align-items:center">صفحة الإدارة</a></div>` : ''}
   <form class="panel aform" data-a="profile"><h2>الاسم</h2><div><label class="f" for="aName">الاسم الظاهر</label><input type="text" id="aName" name="aName" maxlength="60" value="${esc(profile ? profile.name : '')}" class="inp"></div><button class="btn" type="submit">حفظ الاسم</button></form>
   <form class="panel aform" data-a="changepass"><h2>تغيير كلمة المرور</h2>${pw('aPass', 'new-password', 'كلمة المرور الجديدة')}${pw('aPass2', 'new-password', 'أعد كتابتها')}<button class="btn" type="submit" ${busy ? 'disabled' : ''}>تغيير كلمة المرور</button></form>
   ${note}
   <div class="row"><button class="btn danger" type="button" data-asignout>تسجيل الخروج</button></div>
   ${PERMS}`;
}

/* ---------- نتائج الاختبارات ---------- */
function myResults(){
  const s = T.session; if (!s) return [];
  const pend = jget('tq-res-pending', []).filter(r => r.user_id === s.user.id).map(r => ({ ...r, pending: true }));
  return [...pend, ...(results || [])].sort((a, b) => String(b.taken_at).localeCompare(String(a.taken_at)));
}
function resTable(list, showAll, more){
  if (!list.length) return '<div class="empty">لا توجد نتائج بعد. ابدأ اختباراً من الصفحة الرئيسية.</div>';
  const rows = showAll ? list : list.slice(0, 15);
  return `<div class="ptable-wrap"><table class="ptable rtab"><thead><tr><th>التاريخ</th><th>الاختبار</th><th>النطاق</th><th>الصحيح</th><th>النقاط</th></tr></thead><tbody>${rows.map(r => { const d = new Date(r.taken_at), pct = Math.round(r.correct / r.total * 100);
    return `<tr><td>${fDT ? fDT.format(d) : ''}<small>${fG.format(d)}${r.pending ? ' — بانتظار الإرسال' : ''}</small></td><td>${KIND[r.kind] || ''}</td><td>${esc(r.scope || '—')}</td><td class="c"><b>${r.correct}/${r.total}</b><small>${pct}%</small></td><td class="c"><b>${r.points}</b></td></tr>` }).join('')}</tbody></table></div>
   ${more && !showAll && list.length > 15 ? `<button class="btn ghost" type="button" data-resall style="margin-top:10px">عرض كل النتائج (${list.length})</button>` : ''}`;
}
function resultsHTML(){
  const list = myResults();
  if (results === null && !list.length) return '<div class="panel"><h2>نتائج اختباراتي</h2><p class="note">جارٍ التحميل…</p></div>';
  const by = k => list.filter(r => r.kind === k), best = k => by(k).reduce((m, r) => Math.max(m, r.points), 0);
  const avg = list.length ? Math.round(list.reduce((a, r) => a + r.correct / r.total, 0) / list.length * 100) : 0;
  return `<div class="panel"><h2>نتائج اختباراتي</h2>
   ${list.length ? `<div class="psum" style="margin:0 0 12px"><div><b>${list.length}</b>اختباراً</div><div><b>${avg}%</b>متوسط الإجابات الصحيحة</div><div><b>${best('t') || '–'}</b>أفضل نقاط التفسير</div><div><b>${best('h') || '–'}</b>أفضل نقاط الحفظ</div></div>` : ''}
   ${resTable(list, resAll, true)}</div>`;
}
async function myBackup(){
  const s = T.session; if (!s) return;
  if (navigator.onLine && approved()) await syncWait();
  let res = results || jget('tq-res-cache', []);
  if (navigator.onLine) { const { data, error } = await sb.from('quiz_results').select('id,kind,scope,correct,total,points,taken_at').eq('user_id', s.user.id).order('taken_at', { ascending: false }).limit(5000); if (!error) res = data || [] }
  const pend = jget('tq-res-pending', []).filter(r => r.user_id === s.user.id);
  download('tafseer-' + (profile && profile.name ? profile.name.replace(/[^\p{L}\p{N}]+/gu, '-') + '-' : '') + today() + '.json',
    { app: 'tafseer', kind: 'member', v: 1, at: new Date().toISOString(), email: s.user.email, name: profile ? profile.name : '', plans: P() ? P().getStore() : {}, results: res, pending: pend });
  say('نُزّلت النسخة. احفظ الملف في مكان آمن.', true);
}
async function myRestore(){
  const s = T.session; if (!s) return;
  const f = await pickFile(); if (!f) return;
  const d = await readJSON(f);
  if (!d || d.app !== 'tafseer' || d.kind !== 'member') { say('هذا الملف ليس نسخة احتياطية لبيانات عضو من هذا الموقع.'); return }
  if (d.email && d.email.toLowerCase() !== (s.user.email || '').toLowerCase() && !confirm('هذه النسخة لحساب آخر (' + d.email + '). هل تريد إضافة بياناتها إلى حسابك الحالي؟')) return;
  if (P() && d.plans && typeof d.plans === 'object') { P().setStore(P().merge(P().getStore(), d.plans)); LS.set('tq-dirty', '1') }
  // النتائج: تُضاف المفقودة فقط
  const rows = [...(d.results || []), ...(d.pending || [])].filter(r => r && ['t', 'h'].includes(r.kind))
    .map(r => ({ ...(r.id ? { id: r.id } : {}), user_id: s.user.id, kind: r.kind, scope: String(r.scope || '').slice(0, 120), correct: +r.correct, total: +r.total, points: +r.points, taken_at: r.taken_at }));
  let added = 0;
  if (rows.length) {
    // على الخادم: المكرر يُتجاهل تلقائياً بمعرّفه. على الجهاز: نتجنب تكرار ما هو معروف
    const have = new Set((jget('tq-res-cache', []) || []).map(r => r.id));
    const online = navigator.onLine && approved(), fresh = online ? rows : rows.filter(r => !r.id || !have.has(r.id));
    if (online) {
      for (let i = 0; i < fresh.length; i += 200) { const { error } = await sb.from('quiz_results').upsert(fresh.slice(i, i + 200), { onConflict: 'id', ignoreDuplicates: true }); if (!error) added += Math.min(200, fresh.length - i) }
    } else { const q = jget('tq-res-pending', []); fresh.forEach(r => q.push(r)); LS.set('tq-res-pending', JSON.stringify(q)); added = fresh.length }
  }
  await syncWait(); await loadResults();
  say('استُعيدت النسخة: دُمجت الخطط مع الحالية، وأُضيفت النتائج المفقودة. لم يُحذف شيء.', true);
}
async function loadResults(){
  const s = T.session; if (!sb || !s) { results = null; return }
  if (!navigator.onLine) { results = jget('tq-res-cache', []); render(); return }
  const { data, error } = await sb.from('quiz_results').select('id,kind,scope,correct,total,points,taken_at').eq('user_id', s.user.id).order('taken_at', { ascending: false }).limit(500);
  results = error ? jget('tq-res-cache', []) : (data || []);
  if (!error) LS.set('tq-res-cache', JSON.stringify(results));
  render();
}
let flushing = false;
async function flushResults(){
  const s = T.session; if (!sb || !s || !navigator.onLine || flushing || !approved()) return;
  const pend = jget('tq-res-pending', []), mine = pend.filter(r => r.user_id === s.user.id); if (!mine.length) return;
  flushing = true;
  try {
    const { error } = await sb.from('quiz_results').insert(mine);
    if (!error) { LS.set('tq-res-pending', JSON.stringify(pend.filter(r => r.user_id !== s.user.id))); await loadResults() }
  } finally { flushing = false }
}
// تُستدعى من app.js عند انتهاء كل اختبار مكتمل
function saveResult(r){
  const s = T.session; if (!sb || !s) return;
  const row = { user_id: s.user.id, kind: r.kind, scope: String(r.scope || '').slice(0, 120), correct: r.correct, total: r.total, points: r.points, taken_at: new Date().toISOString() };
  const pend = jget('tq-res-pending', []); pend.push(row); LS.set('tq-res-pending', JSON.stringify(pend));
  flushResults();
}

/* ---------- الإجراءات ---------- */
async function act(kind, f){
  const v = n => (f.elements[n] ? f.elements[n].value : '').trim(), pass = f.elements.aPass ? f.elements.aPass.value : '';
  const email = v('aEmail').toLowerCase();
  if (email) LS.set('tq-last-email', email);
  busy = true; msg = ''; render();
  try {
    if (kind === 'login') {
      if (!email || !pass) throw { message: '' , ui: 'اكتب البريد وكلمة المرور.' };
      const { error } = await sb.auth.signInWithPassword({ email, password: pass }); if (error) throw error;
      msg = '';
    } else if (kind === 'signup') {
      const name = v('aName').slice(0, 60);
      if (!name) throw { ui: 'اكتب اسمك.' };
      if (!email || pass.length < 8) throw { ui: 'اكتب البريد وكلمة مرور من 8 أحرف على الأقل.' };
      const { data, error } = await sb.auth.signUp({ email, password: pass, options: { data: { name }, emailRedirectTo: BASE + '#account' } }); if (error) throw error;
      if (data && data.user && Array.isArray(data.user.identities) && !data.user.identities.length) throw { ui: 'هذا البريد مسجّل من قبل. سجّل الدخول، أو استخدم «نسيت كلمة المرور».' };
      if (!data.session) { mode = 'login'; busy = false; say('أُنشئت العضوية. افتح رسالة التأكيد في بريدك ثم سجّل الدخول (تحقّق من مجلد الرسائل غير المرغوبة).', true); return }
      msg = 'أُنشئت عضويتك، وهي الآن بانتظار موافقة المشرف.'; msgOk = true; busy = false; render(); return;
    } else if (kind === 'forgot') {
      if (!email) throw { ui: 'اكتب بريدك.' };
      const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: BASE + '#account' }); if (error) throw error;
      busy = false; say('إن كان البريد مسجّلاً فستصلك رسالة فيها رابط تعيين كلمة المرور. افتحها من هذا الجهاز (وتحقّق من مجلد الرسائل غير المرغوبة).', true); return;
    } else if (kind === 'newpass' || kind === 'changepass') {
      const p2 = f.elements.aPass2 ? f.elements.aPass2.value : '';
      if (pass.length < 8) throw { ui: 'كلمة المرور 8 أحرف على الأقل.' };
      if (pass !== p2) throw { ui: 'كلمتا المرور غير متطابقتين.' };
      const { error } = await sb.auth.updateUser({ password: pass }); if (error) throw error;
      mode = 'login'; busy = false; say('تم تغيير كلمة المرور.', true); return;
    } else if (kind === 'profile') {
      const name = v('aName').slice(0, 60); if (!name) throw { ui: 'اكتب اسماً.' };
      const { error } = await sb.from('profiles').update({ name }).eq('id', T.session.user.id); if (error) throw error;
      profile = { ...(profile || {}), name }; busy = false; say('حُفظ الاسم.', true); return;
    }
  } catch (e) { busy = false; say(e && e.ui ? e.ui : errText(e)); return }
  busy = false; render();
}
async function signOut(){
  let ok = false;
  try { ok = await syncWait(); await flushResults() } catch (e) {}
  if (!ok && dirty() && approved() && !confirm('لم تُرفع آخر تعديلات خطتك إلى حسابك بعد (تحقق من الاتصال).\nلن تضيع: ستبقى محفوظة على هذا الجهاز وتُرفع تلقائياً عند دخولك القادم منه.\n\nهل تخرج الآن؟')) return;
  await sb.auth.signOut();
}

/* ---------- المزامنة ---------- */
// ترتيب ثابت للمفاتيح حتى تكون المقارنة صحيحة مع jsonb
const canon = x => Array.isArray(x) ? '[' + x.map(canon).join(',') + ']' : x && typeof x === 'object' ? '{' + Object.keys(x).sort().filter(k => x[k] !== undefined).map(k => JSON.stringify(k) + ':' + canon(x[k])).join(',') + '}' : JSON.stringify(x);
let syncing = false, again = false, timer = null;
async function syncNow(){
  const s = T.session;
  if (!sb || !s || !P() || !navigator.onLine || !approved()) { render(); return }
  if (syncing) { again = true; return }
  syncing = true; sync.state = 'busy'; render();
  try {
    const uid = s.user.id;
    const { data, error } = await sb.from('plans').select('type,data').eq('user_id', uid); if (error) throw error;
    const remote = {}; (data || []).forEach(r => remote[r.type] = r.data);
    const merged = P().merge(P().getStore(), remote);
    if (canon(merged) !== canon(P().getStore())) P().setStore(merged);
    const ups = Object.keys(merged).filter(k => canon(merged[k]) !== canon(remote[k])).map(k => ({ user_id: uid, type: k, data: merged[k], updated_at: new Date().toISOString() }));
    if (ups.length) { const { error: e2 } = await sb.from('plans').upsert(ups); if (e2) throw e2 }
    sync = { state: 'ok', at: Date.now() }; LS.set('tq-sync-at', String(sync.at)); if (!again) LS.set('tq-dirty', '');
  } catch (e) { sync.state = 'err' }
  finally { syncing = false; render(); if (again) { again = false; syncNow() } }
}
const syncSoon = () => { clearTimeout(timer); timer = setTimeout(syncNow, 1200) };
// مزامنة كاملة مع انتظار انتهائها
async function syncWait(){
  clearTimeout(timer);
  for (let i = 0; i < 100 && syncing; i++) await sleep(100);
  await syncNow();
  for (let i = 0; i < 100 && syncing; i++) await sleep(100);
  return sync.state === 'ok' && !dirty();
}

async function loadProfile(){
  const s = T.session; if (!s) { profile = null; return }
  const had = !!profile, was = approved();
  let { data, error } = await sb.from('profiles').select('name,email,status').eq('id', s.user.id).maybeSingle();
  if (error) ({ data } = await sb.from('profiles').select('name,email').eq('id', s.user.id).maybeSingle());
  profile = data || { name: (s.user.user_metadata && s.user.user_metadata.name) || '' };
  // قُبلت العضوية الآن: نرفع ما حُفظ على الجهاز
  if (had && !was && approved()) { syncNow(); flushResults(); loadResults() }
  // الاسم الافتراضي في الاختبارات = اسم العضو
  if (profile.name && !LS.get('tq-name')) { LS.set('tq-name', profile.name); const n = $('#name'); if (n && !n.value) n.value = profile.name }
  render();
}

/* ---------- متابعة الأعضاء (للمدير والمشرف) ---------- */
let members = null, mFilter = '', mOpen = null, mRes = {}, mListOpen = false, mSort = LS.get('tq-msort') || 'new';
// آخر يوم أنجز فيه العضو ورداً، وعدد الأيام منذ ذلك (للخطط القائمة فقط)
const dayMs = 864e5, isoD = d => d.toISOString().slice(0, 10);
function activity(m){
  const T = isoD(new Date()); let last = '', has = false, started = '';
  ['hifz', 'review'].forEach(k => { const p = P().live(m.plans[k]); if (!p) return; has = true;
    if (!started || p.cfg.start < started) started = p.cfg.start;
    Object.entries(p.log || {}).forEach(([d, e]) => { if (e && e.done && d > last && d <= T) last = d }) });
  if (!has) return { has: false, idle: -1 };
  const ref = last || started; const idle = ref && ref <= T ? Math.floor((Date.parse(T) - Date.parse(ref)) / dayMs) : 0;
  return { has, last, idle };
}
const pctOf = m => { const a = P().summary(m.plans.hifz), b = P().summary(m.plans.review); return Math.max(a ? a.pct : -1, b ? b.pct : -1) };
const SORTS = { new: ['الأحدث تسجيلاً', (a, b) => String(b.created_at).localeCompare(String(a.created_at))],
  name: ['الاسم', (a, b) => (a.name || a.email || '').localeCompare(b.name || b.email || '', 'ar')],
  pct: ['الأعلى إنجازاً', (a, b) => pctOf(b) - pctOf(a)],
  recent: ['آخر نشاط', (a, b) => (b.plans._at || 0) - (a.plans._at || 0)],
  idle: ['المتأخرون أولاً', (a, b) => activity(b).idle - activity(a).idle] };
// عدد طلبات العضوية بجانب «الإدارة»
async function badge(){
  const a = $('#navAdmin'); if (!a || !sb) return;
  let n = 0;
  if (T.role) { const { count, error } = await sb.from('profiles').select('id', { count: 'exact', head: true }).eq('status', 'pending'); n = error ? 0 : count || 0 }
  let b = a.querySelector('.nbadge'); if (!b) { b = document.createElement('span'); b.className = 'nbadge'; a.append(b) }
  b.textContent = n; b.hidden = !n; b.title = n ? n + ' طلب عضوية بانتظار الموافقة' : '';
  const q = $('#qnBadge'); if (q) { q.textContent = n; q.hidden = !n }
}
async function setStatus(id, st, btn){
  if (btn) btn.disabled = true;
  const { error } = await sb.rpc('set_member_status', { member: id, new_status: st });
  if (error) { alert('تعذّر الحفظ: ' + (error.message || '') + '\nتأكد من تشغيل ملف migrate-5.sql في Supabase.'); if (btn) btn.disabled = false; return }
  const m = members && members.find(x => x.id === id); if (m) m.status = st;
  renderMembers(); badge();
}
// جلب كل الصفوف مهما كثرت (Supabase يعيد 1000 صف في الطلب الواحد)
async function fetchAll(table, cols){
  const out = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await sb.from(table).select(cols).range(from, from + 999);
    if (error) throw error; out.push(...(data || [])); if (!data || data.length < 1000) return out;
  }
}
async function allBackup(btn){
  btn.disabled = true; const old = btn.textContent; btn.textContent = 'جارٍ التجهيز…';
  try {
    let profiles; try { profiles = await fetchAll('profiles', 'id,name,email,status,created_at') } catch (e) { profiles = await fetchAll('profiles', 'id,name,email,created_at') }
    const [plans, quiz_results, staff] = await Promise.all([fetchAll('plans', 'user_id,type,data,updated_at'), fetchAll('quiz_results', 'id,user_id,kind,scope,correct,total,points,taken_at'), fetchAll('staff', 'email,role').catch(() => [])]);
    download('tafseer-members-backup-' + today() + '.json', { app: 'tafseer', kind: 'members', v: 1, at: new Date().toISOString(), profiles, plans, quiz_results, staff });
    LS.set('tq-allbk-at', String(Date.now())); renderMembers();
    alert('نُزّلت نسخة الأعضاء: ' + profiles.length + ' عضواً، ' + plans.length + ' خطة، ' + quiz_results.length + ' نتيجة.\nالملف فيه بريد الأعضاء، فاحفظه في مكان خاص ولا تنشره.');
  } catch (e) { alert('تعذّر تجهيز النسخة: ' + (e.message || e)) }
  btn.disabled = false; btn.textContent = old;
}
async function allRestore(btn){
  const f = await pickFile(); if (!f) return;
  const d = await readJSON(f);
  if (!d || d.app !== 'tafseer' || d.kind !== 'members') { alert('هذا الملف ليس نسخة احتياطية للأعضاء من هذا الموقع.'); return }
  if (!confirm('استعادة نسخة ' + String(d.at || '').slice(0, 10) + ' (' + (d.profiles || []).length + ' عضواً)؟\nلن يُحذف شيء ولن يُكتب فوق بيانات أحدث: تُضاف الخطط والنتائج المفقودة فقط.')) return;
  btn.disabled = true;
  const { data, error } = await sb.rpc('admin_restore', { payload: { profiles: d.profiles || [], plans: d.plans || [], quiz_results: d.quiz_results || [], staff: d.staff || [] } });
  btn.disabled = false;
  if (error) { alert('تعذّرت الاستعادة: ' + (error.message || '') + '\nتأكد من تشغيل ملف migrate-6.sql في Supabase، وأن حسابك مدير.'); return }
  alert('تمت الاستعادة:\n• خطط استُعيدت: ' + data.plans + '\n• نتائج أُضيفت: ' + data.results + '\n• ملفات أعضاء أُعيدت: ' + data.profiles + (data.skipped_members ? '\n• أعضاء حُذفت حساباتهم فلم تُستعد بياناتهم: ' + data.skipped_members : ''));
  loadMembers();
}
async function loadMembers(){
  const el = $('#membersPanel'); if (!el) return;
  if (!T.role || !sb) { el.hidden = true; return }
  el.hidden = false; el.innerHTML = '<h2>الأعضاء ومتابعة الخطط</h2><p class="note">جارٍ التحميل…</p>';
  const [p, pl] = await Promise.all([sb.from('profiles').select('id,name,email,created_at,status').order('created_at'), sb.from('plans').select('user_id,type,data,updated_at')]);
  if (p.error || pl.error) { el.innerHTML = '<h2>الأعضاء ومتابعة الخطط</h2><p class="note">تعذّر تحميل الأعضاء. تأكد من تشغيل ملف migrate-3.sql في Supabase.</p>'; return }
  const byU = {}; (pl.data || []).forEach(r => { (byU[r.user_id] = byU[r.user_id] || {})[r.type] = r.data; byU[r.user_id]._at = Math.max(byU[r.user_id]._at || 0, Date.parse(r.updated_at) || 0) });
  members = (p.data || []).map(m => ({ ...m, plans: byU[m.id] || {} }));
  renderMembers(); badge();
}
function renderMembers(){
  const el = $('#membersPanel'); if (!el || !members) return;
  const q = mFilter.trim().toLowerCase(), list = members.filter(m => !q || (m.name || '').toLowerCase().includes(q) || (m.email || '').includes(q)).sort((SORTS[mSort] || SORTS.new)[1]);
  const late = m => { const a = activity(m); return a.has && a.idle >= 3 ? `<br><span class="late">${a.last ? 'آخر إنجاز قبل ' + a.idle + ' يوماً' : 'لم ينجز أي ورد منذ ' + a.idle + ' يوماً'}</span>` : '' };
  const nLate = members.filter(m => { const a = activity(m); return a.has && a.idle >= 3 }).length;
  const pend = members.filter(m => m.status === 'pending');
  const ago = d => { const h = Math.round((Date.now() - Date.parse(d)) / 36e5); return h < 1 ? 'قبل أقل من ساعة' : h < 48 ? 'قبل ' + h + ' ساعة' : 'قبل ' + Math.round(h / 24) + ' يوماً' };
  const reqs = `<div class="reqs"><h3>طلبات العضوية ${pend.length ? `<span class="nbadge">${pend.length}</span>` : ''}</h3>${pend.length ? `<ul>${pend.map(m => `<li><div><b>${esc(m.name || 'بدون اسم')}</b><br><span class="note" dir="ltr">${esc(m.email || '')}</span> <span class="note">· ${ago(m.created_at)}</span></div>
     <div class="row"><button class="btn pri" type="button" data-mset="approved" data-id="${esc(m.id)}">قبول</button><button class="btn danger" type="button" data-mset="rejected" data-id="${esc(m.id)}">رفض</button></div></li>`).join('')}</ul>` : '<p class="note" style="margin:0">لا توجد طلبات جديدة.</p>'}</div>`;
  const stCell = m => m.status && m.status !== 'approved' ? `<br><span class="st ${esc(m.status)}">${STATUS[m.status] || ''}</span> ${m.status === 'rejected' ? `<button class="linkbtn" type="button" data-mset="approved" data-id="${esc(m.id)}">قبول</button>` : ''}` : m.status === 'approved' && !(T.session && m.id === T.session.user.id) ? ` <button class="linkbtn" type="button" data-mset="rejected" data-id="${esc(m.id)}" data-confirm="1" title="إيقاف العضوية">إيقاف</button>` : '';
  const cell = (pl) => { const sm = P().summary(pl); if (!sm) return '<span class="note">—</span>'; return `<b>${sm.pct}%</b> <span class="note">(${sm.done}/${sm.total}${sm.avg == null ? '' : '، تقييم ' + sm.avg.toFixed(1)})</span>${sm.today ? `<br><span class="note">اليوم: ${sm.todayDone ? '✓ منجز' : 'لم يُنجز بعد'}</span>` : ''}` };
  const bkAt = +LS.get('tq-allbk-at') || 0, bkDays = bkAt ? Math.floor((Date.now() - bkAt) / 864e5) : null;
  const bk = `<div class="reqs"><h3>النسخة الاحتياطية للأعضاء</h3>
     <p class="note" style="margin:0 0 8px">${bkDays == null ? '<b style="color:var(--bad)">لم تُنزَّل نسخة من هذا الجهاز بعد.</b>' : bkDays >= 7 ? `<b style="color:var(--bad)">آخر نسخة قبل ${bkDays} يوماً.</b>` : `آخر نسخة ${bkDays ? 'قبل ' + bkDays + ' يوم' : 'اليوم'}.`} يُنصح بتنزيل نسخة كل أسبوع: فيها أسماء الأعضاء وبريدهم وحالة عضويتهم وخططهم ونتائجهم.</p>
     <div class="row"><button class="btn pri" type="button" data-allbk>تنزيل نسخة الأعضاء</button>${T.role === 'admin' ? '<button class="btn ghost" type="button" data-allrestore>استعادة من نسخة</button>' : ''}</div></div>`;
  const nA = members.filter(m => !m.status || m.status === 'approved').length, nR = members.filter(m => m.status === 'rejected').length;
  const prn = m => ['hifz', 'review'].filter(k => P().live(m.plans[k])).map(k => `<button class="btn" type="button" data-mprint="${esc(m.id)}" data-t="${k}">طباعة ${k === 'hifz' ? 'خطة الحفظ' : 'خطة المراجعة'}</button>`).join('');
  el.innerHTML = `<h2>الأعضاء ومتابعة الخطط <span class="note">(${members.length})</span></h2>
   ${reqs.replace('class="reqs"', pend.length ? 'class="reqs hot"' : 'class="reqs"')}
   <details class="fold" data-mfold ${mListOpen || mFilter ? 'open' : ''}><summary>قائمة الأعضاء <span class="note">(${members.length} — مقبول ${nA}${pend.length ? '، منتظر ' + pend.length : ''}${nR ? '، مرفوض ' + nR : ''})</span></summary>
   <div class="row" style="margin-bottom:10px"><input type="text" data-mfilter placeholder="ابحث بالاسم أو البريد" value="${esc(mFilter)}" style="max-width:320px">
    <label class="msort"><span class="note">الترتيب</span><select data-msort>${Object.entries(SORTS).map(([k, [t]]) => `<option value="${k}" ${k === mSort ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
    <button class="btn" type="button" data-mreload>تحديث</button><button class="btn" type="button" data-mprintall>طباعة خطط كل الأعضاء</button></div>
   ${nLate ? `<p class="note" style="margin:0 0 10px"><span class="late" style="margin:0">${nLate}</span> ${nLate === 1 ? 'عضو لم ينجز' : 'أعضاء لم ينجزوا'} ورداً منذ 3 أيام أو أكثر. اختر «المتأخرون أولاً» لرؤيتهم.</p>` : ''}
   ${list.length ? `<div class="ptable-wrap"><table class="bk"><thead><tr><th>العضو</th><th>خطة الحفظ</th><th>خطة المراجعة</th><th>آخر مزامنة</th><th></th></tr></thead><tbody>${list.map(m => `
    <tr><td>${esc(m.name || 'بدون اسم')}<br><span class="note" dir="ltr">${esc(m.email || '')}</span>${stCell(m)}${late(m)}</td><td>${cell(m.plans.hifz)}</td><td>${cell(m.plans.review)}</td><td class="note">${m.plans._at ? new Date(m.plans._at).toLocaleDateString('ar-SA-u-ca-gregory-nu-latn') : '—'}</td>
    <td class="n"><button class="btn" type="button" data-mview="${esc(m.id)}">${mOpen === m.id ? 'إخفاء' : 'عرض'}</button></td></tr>
    ${mOpen === m.id ? `<tr><td colspan="5">${prn(m) ? `<div class="row" style="margin-bottom:10px">${prn(m)}</div>` : ''}${P().readOnlyHTML(m.plans.hifz, 'hifz')}${P().readOnlyHTML(m.plans.review, 'review')}<h3 style="margin:14px 0 8px;font-size:17px">آخر نتائج الاختبارات</h3>${mRes[m.id] ? resTable(mRes[m.id], true, false) : '<p class="note">جارٍ التحميل…</p>'}</td></tr>` : ''}`).join('')}</tbody></table></div>` : '<div class="empty">لا يوجد أعضاء بعد.</div>'}
   <p class="note">العرض للمتابعة فقط؛ لا يستطيع المشرف تعديل خطة العضو.</p></details>
   ${bk}`;
}

/* ---------- الأحداث ---------- */
document.addEventListener('submit', e => { const f = e.target.closest('form.aform'); if (!f) return; e.preventDefault(); act(f.dataset.a, f) });
document.addEventListener('click', e => {
  const t = e.target;
  const m = t.closest('[data-amode]'); if (m) { mode = m.dataset.amode; msg = ''; render(); return }
  if (t.closest('[data-asignout]')) { signOut(); return }
  if (t.closest('[data-async]')) { syncNow(); flushResults(); loadResults(); return }
  if (t.closest('[data-mybk]')) { myBackup(); return }
  if (t.closest('[data-myrestore]')) { myRestore(); return }
  if (t.closest('[data-allbk]')) { allBackup(t.closest('[data-allbk]')); return }
  if (t.closest('[data-allrestore]')) { allRestore(t.closest('[data-allrestore]')); return }
  if (t.closest('[data-resall]')) { resAll = true; render(); return }
  if (t.closest('[data-mreload]')) { loadMembers(); return }
  if (t.closest('[data-acheck]')) { loadProfile(); return }
  const ms = t.closest('[data-mset]');
  if (ms) { if (ms.dataset.confirm && !confirm('إيقاف هذه العضوية؟ لن تُحفظ خطط العضو ونتائجه في حسابه حتى تقبله من جديد.')) return; setStatus(ms.dataset.id, ms.dataset.mset, ms); return }
  if (t.closest('[data-mprintall]')) { const all = (members || []).filter(m => P().live(m.plans.hifz) || P().live(m.plans.review)).sort((SORTS[mSort] || SORTS.new)[1]).map(m => ({ name: m.name || m.email || '', plans: m.plans }));
    if (!all.length) { alert('لا توجد خطط لدى الأعضاء بعد.'); return } P().printMany(all, 'both'); return }
  const mp = t.closest('[data-mprint]');
  if (mp) { const m = members && members.find(x => x.id === mp.dataset.mprint); if (m) P().printPlans(m.plans, m.name || m.email || '', mp.dataset.t); return }
  if (t.closest('[data-myprint]')) { const st = P().getStore(); P().printPlans(st, profile ? profile.name : '', P().live(st.hifz) ? 'hifz' : 'review'); return }
  const mv = t.closest('[data-mview]');
  if (mv) {
    const id = mv.dataset.mview; mOpen = mOpen === id ? null : id; renderMembers();
    if (mOpen && !mRes[id]) sb.from('quiz_results').select('kind,scope,correct,total,points,taken_at').eq('user_id', id).order('taken_at', { ascending: false }).limit(10).then(r => { mRes[id] = r.error ? [] : (r.data || []); renderMembers() });
  }
});
document.addEventListener('toggle', e => { if (e.target.matches && e.target.matches('[data-mfold]')) mListOpen = e.target.open }, true);
document.addEventListener('change', e => { if (e.target.matches('[data-msort]')) { mSort = e.target.value; LS.set('tq-msort', mSort); mListOpen = true; renderMembers() } });
document.addEventListener('input', e => { if (e.target.matches('[data-mfilter]')) { mFilter = e.target.value; const pos = e.target.selectionStart; renderMembers(); const i = $('[data-mfilter]'); if (i) { i.focus(); i.setSelectionRange(pos, pos) } } });

function stash(uid){
  if (!P()) return; const cur = P().getStore(); if (!cur || !Object.keys(cur).length) return;
  const old = jget('tq-stash-' + uid, null);
  LS.set('tq-stash-' + uid, JSON.stringify(old ? P().merge(old, cur) : cur));
}
function onAuth(ev){
  const s = T.session;
  ready = true;
  if (AUTH_CB.test(location.hash)) {
    // رابط البريد: خطأ (رابط منتهي) أو نجاح؛ ننظف العنوان في الحالتين
    const err = /error_description=([^&]+)/.exec(location.hash);
    history.replaceState(null, '', '#account');
    if (err && ev !== 'PASSWORD_RECOVERY') { msg = errText(decodeURIComponent(err[1].replace(/\+/g, ' '))); msgOk = false }
    else if (ev !== 'PASSWORD_RECOVERY' && s) { msg = 'تم تأكيد الدخول. مرحباً بك!'; msgOk = true }
  }
  if (ev === 'PASSWORD_RECOVERY') { mode = 'recovery'; msg = ''; if (location.hash !== '#account') location.hash = '#account' }
  if (s) {
    const uid = s.user.id, owner = LS.get('tq-plans-owner');
    // خطط حساب آخر على هذا الجهاز لا تُدمج في حسابك؛ أما خطط الزائر فتُضاف إلى حسابك عند أول دخول
    if (owner && owner !== uid && P()) { stash(owner); P().setStore({}) }
    LS.set('tq-plans-owner', uid);
    // تعديلات لم تُرفع من دخول سابق لهذا الحساب على هذا الجهاز
    const st = jget('tq-stash-' + uid, null);
    if (st && P()) { P().setStore(P().merge(P().getStore(), st)); localStorage.removeItem('tq-stash-' + uid); LS.set('tq-dirty', '1') }
    if (mode !== 'recovery') mode = 'login';
    loadProfile().then(() => { syncNow(); flushResults() }); loadResults();
  } else if (ev === 'SIGNED_OUT') {
    // العضو المنتظر لم تُرفع خطته بعد، فنُبقيها على الجهاز حتى يعود ويُقبل
    // ما لم يُرفع بعد يُحفظ جانباً لصاحبه ويُرفع عند دخوله القادم من هذا الجهاز
    const owner = LS.get('tq-plans-owner'); if (owner && (dirty() || waiting())) stash(owner);
    if (P()) P().setStore({}); LS.set('tq-plans-owner', ''); LS.set('tq-dirty', ''); profile = null; results = null; resAll = false; LS.set('tq-res-cache', '[]'); sync = { state: '', at: 0 }; LS.set('tq-sync-at', '');
    if (mode === 'recovery') mode = 'login';
  }
  render(); badge();
  if (location.hash === '#admin') loadMembers();
}
document.addEventListener('tq:auth', e => onAuth(e.detail.ev));
document.addEventListener('tq:plans-changed', () => { if (T.session) { LS.set('tq-dirty', '1'); syncSoon() } });
document.addEventListener('tq:view', e => { badge(); if (e.detail === 'account') { if (T.session) { loadProfile(); loadResults() } render() } if (e.detail === 'admin') loadMembers() });
window.addEventListener('online', () => { if (T.session) { syncNow(); flushResults() } render() });
// العضو المنتظر: نتحقق من الموافقة عند العودة للموقع
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && T.session && waiting()) loadProfile() });
window.addEventListener('offline', render);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && T.session) syncSoon() });

window.TQAccount = { signOut, syncNow, saveResult };
render();
// إن كان التحقق من الدخول قد انتهى قبل تحميل هذا الملف
if (T.authReady) onAuth('INITIAL');
})();
