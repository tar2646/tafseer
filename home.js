/* الصفحة الرئيسية: فهرس الأقسام، ووِرد اليوم للعضو، ونور القنديل، واحتفال النتيجة */
(() => {
'use strict';
const $ = s => document.querySelector(s), esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const secs = [...document.querySelectorAll('[data-shot]')], small = () => innerWidth < 900, hero = $('#hero');
const NAMES = { full: 'الترحيب', tafsir: 'التفسير', hifz: 'الحفظ', plan: 'خطة الحفظ', review: 'خطة المراجعة', board: 'الصدارة' };

/* ---------- موضع التمرير الذي يكون فيه القسم في بؤرة النظر (يستخدمه المجسم أيضاً) ---------- */
function at(s) {
  if (s === hero) return 0;
  const b = s.getBoundingClientRect(), c = (s.querySelector('.card,.namebar,#homeBoard') || s).getBoundingClientRect(), max = document.documentElement.scrollHeight - innerHeight;
  return Math.max(0, Math.min(max, small() ? c.top + scrollY - innerHeight * .52 : b.top + scrollY + Math.min(b.height, innerHeight) / 2 - innerHeight / 2));
}

/* ---------- فهرس الأقسام ---------- */
const ix = document.createElement('nav'); ix.className = 'ix'; ix.setAttribute('aria-label', 'أقسام الصفحة الرئيسية');
ix.innerHTML = secs.map(s => `<button type="button" data-i="${s.dataset.shot}"><i></i><span>${NAMES[s.dataset.shot]}</span></button>`).join(''); document.body.append(ix);
const calm = matchMedia('(prefers-reduced-motion: reduce)');
ix.addEventListener('click', e => { const b = e.target.closest('button'); if (b) scrollTo({ top: at(secs.find(s => s.dataset.shot === b.dataset.i)), behavior: calm.matches ? 'auto' : 'smooth' }) });
let tk = 0;
function spy() { tk = 0; if (hero.hidden) return; let cur = secs[0], d = 1e9; secs.forEach(s => { const k = Math.abs(at(s) - scrollY); if (k < d) { d = k; cur = s } }); secs.forEach(s => s.classList.toggle('now', s === cur)); ix.querySelectorAll('button').forEach(b => { const on = b.dataset.i === cur.dataset.shot; b.classList.toggle('on', on); if (on) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current') }) }
const soon = () => { tk = tk || requestAnimationFrame(spy) };
addEventListener('scroll', soon, { passive: true }); addEventListener('resize', soon); addEventListener('load', soon);

/* ---------- وِرد اليوم ونور القنديل ---------- */
const txt = hero.firstElementChild, hay = txt.querySelector('.hay'), box = document.createElement('div'); box.className = 'mine-today'; box.hidden = true; hay.after(box);
let lamp = null;
function today() {
  const P = window.TQPlan, list = P && P.today ? P.today() : [], due = list.filter(x => x.date), member = !!(window.TQ && window.TQ.session);
  lamp = due.length ? due.reduce((a, x) => a + (x.done ? 1 : Math.min(.9, x.count / Math.max(1, x.target))), 0) / due.length : null;
  const pct = lamp == null ? 0 : Math.round(lamp * 100);
  txt.classList.toggle('member', member); box.hidden = !member; NAMES.full = member ? 'وِرد اليوم' : 'الترحيب'; ix.querySelector('[data-i=full] span').textContent = NAMES.full;
  if (member) {
    const f = document.activeElement, keep = f && box.contains(f) ? f.dataset.k : null;
    box.innerHTML = '<h1>وِرد اليوم</h1>' + (due.length ? due.map(x => `<div class="wd ${x.done ? 'ok' : ''}" data-of="${x.type}"><div><b>${esc(x.title)}</b><span>${esc(x.from)} ← ${esc(x.to)}</span></div><button type="button" class="cnt-btn ${x.count >= x.target ? 'full' : ''}" data-count="${x.date}" data-k="c${x.type}" aria-label="عدّاد التكرار: ${x.count} من ${x.target}">${x.count}<small>/${x.target}</small></button><label class="chip"><input type="checkbox" data-done="${x.date}" data-k="d${x.type}" ${x.done ? 'checked' : ''}> تم</label></div>`).join('')
      + `<p class="lampline">${pct >= 100 ? 'اكتمل وِردك، وأضاء القنديل كاملاً.' : `نور القنديل: ${pct}% من وِرد اليوم.`}</p>` : list.length ? `<p>لا وِرد في خطتك اليوم.${list.find(x => x.next) ? ' القادم: ' + esc(list.find(x => x.next).next) + '.' : ''}</p>` : '<p>لم تُنشئ خطة بعد. اختر مقدارك اليومي، ونوزّع لك المصحف على أيامك.</p>');
    if (keep) { const k = box.querySelector(`[data-k="${keep}"]`); if (k) k.focus() }
  }
  document.dispatchEvent(new CustomEvent('tq:lamp', { detail: lamp })); soon();
}
['tq:auth', 'tq:plans-changed', 'tq:today'].forEach(e => document.addEventListener(e, () => setTimeout(today, 0)));

/* ---------- احتفال النتيجة: اختبار مكتمل بنسبة 80% فأكثر ---------- */
document.addEventListener('tq:result', e => { const { correct, total, full } = e.detail, on = full && total && correct / total >= .8; document.body.classList.toggle('fest', !!on); if (on) document.dispatchEvent(new CustomEvent('tq:fest')) });
document.addEventListener('tq:view', e => { if (e.detail !== 'result') document.body.classList.remove('fest'); if (e.detail === 'home') { today(); setTimeout(soon, 50) } });
window.TQHome = { at, secs, get lamp() { return lamp } };
today(); spy();
})();
