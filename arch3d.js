/* القوس والمصحف ثلاثي الأبعاد (Three.js). يحل محل الرسم الثابت داخل .arch إذا دعم الجهاز WebGL.
   السحب يدير المشهد 360 درجة، والماوس وحركة الجوال يميلانه. نص الصفحتين من مشروع quran-json (Tanzil). */
import * as T from './vendor/three.module.min.js';

const PROF = {"in":[[-1.22,2.22],[-1.213,2.437],[-1.191,2.653],[-1.149,2.865],[-1.082,3.071],[-0.986,3.265],[-0.857,3.44],[-0.702,3.591],[-0.528,3.72],[-0.346,3.839],[-0.166,3.96],[0.0,4.099],[0.166,3.96],[0.346,3.839],[0.528,3.72],[0.702,3.591],[0.857,3.44],[0.986,3.265],[1.082,3.071],[1.149,2.865],[1.191,2.653],[1.213,2.437],[1.22,2.22]],"out":[[-1.64,2.221],[-1.63,2.505],[-1.595,2.788],[-1.529,3.065],[-1.427,3.33],[-1.284,3.576],[-1.101,3.794],[-0.886,3.98],[-0.651,4.142],[-0.414,4.299],[-0.203,4.489],[0.0,4.689],[0.203,4.489],[0.414,4.299],[0.651,4.142],[0.886,3.98],[1.101,3.794],[1.284,3.576],[1.427,3.33],[1.529,3.065],[1.595,2.788],[1.63,2.505],[1.64,2.221]],"rim":[[-1.15,2.22],[-1.15,2.276],[-1.148,2.333],[-1.146,2.39],[-1.143,2.446],[-1.138,2.502],[-1.133,2.559],[-1.126,2.615],[-1.118,2.671],[-1.108,2.727],[-1.097,2.782],[-1.084,2.837],[-1.07,2.892],[-1.053,2.946],[-1.035,3.0],[-1.014,3.053],[-0.992,3.104],[-0.967,3.155],[-0.94,3.205],[-0.911,3.253],[-0.879,3.3],[-0.845,3.345],[-0.809,3.389],[-0.771,3.431],[-0.731,3.471],[-0.689,3.509],[-0.646,3.546],[-0.602,3.581],[-0.556,3.615],[-0.51,3.648],[-0.463,3.679],[-0.416,3.71],[-0.368,3.741],[-0.321,3.772],[-0.273,3.802],[-0.226,3.833],[-0.179,3.865],[-0.132,3.897],[-0.087,3.931],[-0.043,3.966],[0.0,4.003],[0.043,3.966],[0.087,3.931],[0.132,3.897],[0.179,3.865],[0.226,3.833],[0.273,3.802],[0.321,3.772],[0.368,3.741],[0.416,3.71],[0.463,3.679],[0.51,3.648],[0.556,3.615],[0.602,3.581],[0.646,3.546],[0.689,3.509],[0.731,3.471],[0.771,3.431],[0.809,3.389],[0.845,3.345],[0.879,3.3],[0.911,3.253],[0.94,3.205],[0.967,3.155],[0.992,3.104],[1.014,3.053],[1.035,3.0],[1.053,2.946],[1.07,2.892],[1.084,2.837],[1.097,2.782],[1.108,2.727],[1.118,2.671],[1.126,2.615],[1.133,2.559],[1.138,2.502],[1.143,2.446],[1.146,2.39],[1.148,2.333],[1.15,2.276],[1.15,2.22]],"mould":[[-1.69,2.221],[-1.689,2.302],[-1.687,2.382],[-1.683,2.463],[-1.677,2.543],[-1.669,2.623],[-1.659,2.703],[-1.647,2.782],[-1.632,2.862],[-1.615,2.94],[-1.595,3.018],[-1.572,3.096],[-1.547,3.172],[-1.518,3.247],[-1.486,3.321],[-1.452,3.394],[-1.413,3.465],[-1.372,3.534],[-1.328,3.601],[-1.28,3.666],[-1.229,3.728],[-1.176,3.789],[-1.119,3.846],[-1.061,3.901],[-1.0,3.954],[-0.937,4.004],[-0.873,4.053],[-0.807,4.099],[-0.74,4.144],[-0.672,4.188],[-0.604,4.231],[-0.537,4.275],[-0.47,4.32],[-0.405,4.368],[-0.344,4.42],[-0.287,4.477],[-0.229,4.533],[-0.172,4.59],[-0.115,4.646],[-0.057,4.703],[0.0,4.759],[0.057,4.703],[0.115,4.646],[0.172,4.59],[0.229,4.533],[0.287,4.477],[0.344,4.42],[0.405,4.368],[0.47,4.32],[0.537,4.275],[0.604,4.231],[0.672,4.188],[0.74,4.144],[0.807,4.099],[0.873,4.053],[0.937,4.004],[1.0,3.954],[1.061,3.901],[1.119,3.846],[1.176,3.789],[1.229,3.728],[1.28,3.666],[1.328,3.601],[1.372,3.534],[1.413,3.465],[1.452,3.394],[1.486,3.321],[1.518,3.247],[1.547,3.172],[1.572,3.096],[1.595,3.018],[1.615,2.94],[1.632,2.862],[1.647,2.782],[1.659,2.703],[1.669,2.623],[1.677,2.543],[1.683,2.463],[1.687,2.382],[1.689,2.302],[1.69,2.221]],"ring":[[-1.75,2.221],[-1.749,2.304],[-1.747,2.388],[-1.742,2.471],[-1.736,2.554],[-1.728,2.636],[-1.717,2.719],[-1.704,2.801],[-1.689,2.883],[-1.671,2.964],[-1.65,3.045],[-1.626,3.124],[-1.599,3.203],[-1.569,3.281],[-1.536,3.357],[-1.5,3.432],[-1.46,3.505],[-1.417,3.576],[-1.37,3.645],[-1.32,3.711],[-1.268,3.776],[-1.212,3.838],[-1.154,3.897],[-1.093,3.953],[-1.029,4.008],[-0.964,4.059],[-0.897,4.109],[-0.829,4.156],[-0.76,4.202],[-0.69,4.248],[-0.62,4.292],[-0.55,4.338],[-0.482,4.385],[-0.416,4.436],[-0.355,4.493],[-0.296,4.551],[-0.237,4.61],[-0.178,4.668],[-0.118,4.727],[-0.059,4.785],[0.0,4.843],[0.059,4.785],[0.118,4.727],[0.178,4.668],[0.237,4.61],[0.296,4.551],[0.355,4.493],[0.416,4.436],[0.482,4.385],[0.55,4.338],[0.62,4.292],[0.69,4.248],[0.76,4.202],[0.829,4.156],[0.897,4.109],[0.964,4.059],[1.029,4.008],[1.093,3.953],[1.154,3.897],[1.212,3.838],[1.268,3.776],[1.32,3.711],[1.37,3.645],[1.417,3.576],[1.46,3.505],[1.5,3.432],[1.536,3.357],[1.569,3.281],[1.599,3.203],[1.626,3.124],[1.65,3.045],[1.671,2.964],[1.689,2.883],[1.704,2.801],[1.717,2.719],[1.728,2.636],[1.736,2.554],[1.742,2.471],[1.747,2.388],[1.749,2.304],[1.75,2.221]]};
const FATIHA = ["بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ","ٱلۡحَمۡدُ لِلَّهِ رَبِّ ٱلۡعَٰلَمِينَ","ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ","مَٰلِكِ يَوۡمِ ٱلدِّينِ","إِيَّاكَ نَعۡبُدُ وَإِيَّاكَ نَسۡتَعِينُ","ٱهۡدِنَا ٱلصِّرَٰطَ ٱلۡمُسۡتَقِيمَ","صِرَٰطَ ٱلَّذِينَ أَنۡعَمۡتَ عَلَيۡهِمۡ غَيۡرِ ٱلۡمَغۡضُوبِ عَلَيۡهِمۡ وَلَا ٱلضَّآلِّينَ"];
const BAQARA = ["الٓمٓ","ذَٰلِكَ ٱلۡكِتَٰبُ لَا رَيۡبَۛ فِيهِۛ هُدٗى لِّلۡمُتَّقِينَ","ٱلَّذِينَ يُؤۡمِنُونَ بِٱلۡغَيۡبِ وَيُقِيمُونَ ٱلصَّلَوٰةَ وَمِمَّا رَزَقۡنَٰهُمۡ يُنفِقُونَ","وَٱلَّذِينَ يُؤۡمِنُونَ بِمَآ أُنزِلَ إِلَيۡكَ وَمَآ أُنزِلَ مِن قَبۡلِكَ وَبِٱلۡأٓخِرَةِ هُمۡ يُوقِنُونَ","أُوْلَـٰٓئِكَ عَلَىٰ هُدٗى مِّن رَّبِّهِمۡۖ وَأُوْلَـٰٓئِكَ هُمُ ٱلۡمُفۡلِحُونَ"];
const BASMALA = FATIHA[0];

const box = document.querySelector('.arch');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const touch = matchMedia('(pointer: coarse)').matches;
const css = k => getComputedStyle(document.documentElement).getPropertyValue(k).trim();
const V = (x, y, z) => new T.Vector3(x, y, z);

/* ---------- صفحات المصحف: تُرسم على لوحة ثم تُكسى بها الورقة ---------- */
const PW = 1024, PH = 1400, FONT = '"Mushaf","Amiri Quran",serif';
const starPath = (g, x, y, R, n = 8, k = .765, o = 0) => { g.beginPath(); for (let i = 0; i < n * 2; i++) { const r = i % 2 ? R * k : R, a = i * Math.PI / n + o; g.lineTo(x + r * Math.cos(a), y + r * Math.sin(a)) } g.closePath() };
function pageCanvas(title, ayat, basmala, right, first = 1) {
  const c = document.createElement('canvas'); c.width = PW; c.height = PH; const g = c.getContext('2d');
  g.fillStyle = '#f6eacb'; g.fillRect(0, 0, PW, PH);
  // ظل خفيف عند موضع الخياطة
  const sh = g.createLinearGradient(right ? 0 : PW, 0, right ? 190 : PW - 190, 0); sh.addColorStop(0, 'rgba(110,80,30,.42)'); sh.addColorStop(1, 'rgba(110,80,30,0)');
  // إطار مذهّب بزخرفة نجوم
  const gold = '#b98d2f', blue = '#1f5f7d', M = 54, W = 92;
  g.fillStyle = blue; g.fillRect(M, M, PW - 2 * M, PH - 2 * M); g.fillStyle = '#f9efd4'; g.fillRect(M + W, M + W, PW - 2 * (M + W), PH - 2 * (M + W));
  const cell = (x, y) => { starPath(g, x, y, 34); g.fillStyle = '#e8c877'; g.fill(); g.lineWidth = 3; g.strokeStyle = '#fff3cf'; g.stroke(); starPath(g, x, y, 20, 8, .765, Math.PI / 8); g.fillStyle = '#123f57'; g.fill(); starPath(g, x, y, 9); g.fillStyle = '#e8c877'; g.fill() };
  const nx = 9, ny = 13, x0 = M + W / 2, x1 = PW - M - W / 2, y0 = M + W / 2, y1 = PH - M - W / 2;
  for (let i = 0; i <= nx; i++) { const x = x0 + (x1 - x0) * i / nx; cell(x, y0); cell(x, y1) }
  for (let i = 1; i < ny; i++) { const y = y0 + (y1 - y0) * i / ny; cell(x0, y); cell(x1, y) }
  g.strokeStyle = gold; for (const [o, w] of [[0, 9], [W, 9], [W + 16, 3]]) { g.lineWidth = w; g.strokeRect(M + o, M + o, PW - 2 * (M + o), PH - 2 * (M + o)) }
  // عنوان السورة
  const cx = PW / 2, tx = M + W + 34, tw = PW - 2 * tx, ty = M + W + 40;
  g.fillStyle = blue; g.fillRect(tx, ty, tw, 124); g.lineWidth = 6; g.strokeStyle = gold; g.strokeRect(tx, ty, tw, 124);
  g.fillStyle = '#fdf8ea'; g.beginPath(); g.ellipse(cx, ty + 62, tw * .33, 50, 0, 0, 7); g.fill(); g.lineWidth = 4; g.stroke();
  cell(tx + 62, ty + 62); cell(tx + tw - 62, ty + 62);
  g.direction = 'rtl'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#16110a';
  g.font = `700 58px "Amiri",serif`; g.fillText(title, cx, ty + 64);
  // النص: أسطر متوازنة، ولا تُقطع كلمة
  const words = []; ayat.forEach((a, i) => { a.split(' ').forEach(w => words.push(w)); words[words.length - 1] += '\u00a0' + String(i + first).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]) });
  const top = ty + 124 + 26, bottom = PH - M - W - 40, maxW = PW - 2 * (M + W + 44);
  let size = 92, lines, lh;
  for (; size > 34; size -= 2) {
    g.font = `${size}px ${FONT}`; lh = size * 1.72; lines = basmala ? [basmala] : []; let cur = '';
    for (const w of words) { const t = cur ? cur + ' ' + w : w; if (g.measureText(t).width > maxW && cur) { lines.push(cur); cur = w } else cur = t }
    lines.push(cur); if (lines.length * lh <= bottom - top) break;
  }
  const y = top + (bottom - top - lines.length * lh) / 2 + lh / 2; g.lineWidth = 1.1; g.lineJoin = 'round'; g.strokeStyle = g.fillStyle = '#0d0904'; lines.forEach((l, i) => { g.fillText(l, cx, y + i * lh); g.strokeText(l, cx, y + i * lh) });
  g.fillStyle = sh; g.fillRect(0, 0, PW, PH);
  return c;
}
// صفحتان تبدآن من أول النطاق المختار: آيات كاملة بقدر ما تتسع الصفحة (ليست توزيع أسطر مصحف المدينة)
async function spread(s, a) {
  const Q = window.TQ, g = document.createElement('canvas').getContext('2d'); g.font = `62px ${FONT}`; if (s === 114) { s = 113; a = 1 }
  const out = []; for (let side = 0; side < 2; side++) {
    const all = await Q.loadSurah(s), take = []; let len = 0, i = a - 1;
    while (i < all.length) { const w = g.measureText(all[i] + ' ٠٠').width; if (take.length && len + w > 640 * 8.4) break; len += w; take.push(all[i++]) }
    out.push(pageCanvas('سورة ' + Q.surName(s), take, a === 1 && s !== 1 && s !== 9 ? BASMALA : '', side === 0, a));
    if (i < all.length) a = i + 1; else if (s < 114) { s++; a = 1 }
  } return out;
}
function coverCanvas(deep, deep2, gold) {
  const c = document.createElement('canvas'); c.width = 700; c.height = 960; const g = c.getContext('2d'), w = 700, h = 960;
  const b = g.createLinearGradient(0, 0, w, h); b.addColorStop(0, deep); b.addColorStop(1, deep2); g.fillStyle = b; g.fillRect(0, 0, w, h);
  g.strokeStyle = g.fillStyle = gold; for (const [o, l] of [[34, 9], [54, 3]]) { g.lineWidth = l; g.strokeRect(o, o, w - 2 * o, h - 2 * o) }
  g.lineWidth = 5; for (const [R, n, k, o] of [[190, 16, .87, 0], [160, 8, .765, 0], [160, 8, .765, Math.PI / 8], [96, 16, .82, 0]]) { starPath(g, w / 2, h / 2, R, n, k, o); g.stroke() }
  g.fillStyle = deep2; g.beginPath(); g.arc(w / 2, h / 2, 82, 0, 7); g.fill(); g.stroke(); g.fillStyle = gold;
  for (const [x, y] of [[92, 92], [w - 92, 92], [92, h - 92], [w - 92, h - 92]]) { starPath(g, x, y, 30); g.fill() }
  g.direction = 'rtl'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 50px "Amiri",serif'; g.fillText('القرآن', w / 2, h / 2 - 24); g.fillText('الكريم', w / 2, h / 2 + 30);
  return c;
}
function starDot() { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); starPath(g, 32, 32, 30); g.fillStyle = '#fff'; g.fill(); return c }
function edgeCanvas() { const c = document.createElement('canvas'); c.width = 8; c.height = 128; const g = c.getContext('2d'); for (let y = 0; y < 128; y++) { g.fillStyle = y % 4 < 2 ? '#f4e6bf' : '#cfb67e'; g.fillRect(0, y, 8, 1) } return c }
const tex = (c, an) => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = an; return t };

/* ---------- أشكال مساعدة ---------- */
function shape(pts) { const s = new T.Shape(); pts.forEach((p, i) => i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1])); s.closePath(); return s }
const starPts = (R, n = 8, k = .765, o = Math.PI / 2, x = 0, y = 0) => Array.from({ length: n * 2 }, (_, i) => { const r = i % 2 ? R * k : R, a = i * Math.PI / n + o; return [x + r * Math.cos(a), y + r * Math.sin(a)] });
const slab = (s, d, b = .012) => { const g = new T.ExtrudeGeometry(s, { depth: d - 2 * b, bevelEnabled: b > 0, bevelSize: b, bevelThickness: b, bevelSegments: 2, curveSegments: 10 }); g.translate(0, 0, -d / 2 + b); return g };
const lathe = (p, n = 36) => new T.LatheGeometry(p.map(q => new T.Vector2(q[0], q[1])), n);
const tube = (pts, z, r) => new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => V(p[0], p[1], z)), false, 'centripetal'), 110, r, 8);

function build(M, an) {
  const root = new T.Group(), D = .62, add = (g, m, p = root, cast = true) => { const o = new T.Mesh(g, m); o.castShadow = cast; o.receiveShadow = true; p.add(o); return o };
  // العقد: صنج متناوبة ونجوم بارزة على الوجهين
  const { in: A, out: B, rim, mould, ring } = PROF, st = slab(shape(starPts(.068)), .04, .006);
  for (let i = 0; i < A.length - 1; i++) {
    add(slab(shape([A[i], A[i + 1], B[i + 1], B[i]]), i % 2 ? D - .05 : D), i % 2 ? M.enamel : M.gold);
    if (i % 2) for (const s of [1, -1]) { const m = add(st, M.gold, root, false); m.position.set((A[i][0] + B[i + 1][0]) / 2, (A[i][1] + B[i + 1][1]) / 2, s * (D / 2 - .015)) }
  }
  // باطن العقد
  const N = rim.length, pos = [], idx = []; rim.forEach(p => pos.push(p[0], p[1], D / 2 - .02, p[0], p[1], -D / 2 + .02)); for (let i = 0; i < N - 1; i++) idx.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 1, 2 * i + 3, 2 * i + 2);
  const so = new T.BufferGeometry(); so.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); so.setIndex(idx); so.computeVertexNormals(); add(so, M.inner);
  for (const s of [1, -1]) { add(tube(rim, s * (D / 2), .034), M.gold); add(tube(mould, s * (D / 2 - .02), .05), M.gold); add(tube(ring, s * (D / 2 - .07), .018), M.gold, root, false) }
  add(tube(mould, 0, .07), M.enamel);
  for (const s of [1, -1]) { let m = add(slab(shape(starPts(.2)), .07, .012), M.enamel); m.position.set(0, 4.47, s * (D / 2 + .02)); m = add(slab(shape(starPts(.13)), .05, .01), M.gold); m.position.set(0, 4.47, s * (D / 2 + .05)) }
  // الأعمدة: زوجان على كل جانب
  const flute = new T.CylinderGeometry(.088, .096, 1.52, 48, 1); { const p = flute.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x, z); if (r > .01) { const k = 1 - .09 * (.5 + .5 * Math.cos(Math.atan2(z, x) * 12)); p.setX(i, x * k); p.setZ(i, z * k) } } flute.computeVertexNormals() }
  const cap = lathe([[0, 0], [.1, 0], [.115, .03], [.1, .06], [.11, .1], [.15, .2], [.2, .3], [.205, .34], [0, .34]]), base = lathe([[0, 0], [.19, 0], [.19, .04], [.17, .06], [.19, .1], [.17, .14], [.13, .155], [.14, .19], [.1, .22], [0, .22]]);
  for (const x of [-1.39, 1.39]) {
    for (const z of [-.2, .2]) { let m = add(new T.BoxGeometry(.4, .1, .38), M.enamel); m.position.set(x, .05, z); m = add(base, M.gold); m.position.set(x, .1, z); m = add(flute, M.enamel); m.position.set(x, 1.06, z); m = add(cap, M.gold); m.position.set(x, 1.8, z) }
    let m = add(new T.BoxGeometry(.72, .1, .8), M.gold); m.position.set(x - Math.sign(x) * .0, 2.18, 0); m = add(new T.BoxGeometry(.62, .05, .7), M.enamel); m.position.set(x, 2.115, 0);
  }
  // الدرجتان
  for (const [w, d, h, y] of [[4.3, 1.75, .15, -.075], [4.66, 2.1, .17, -.235]]) { let m = add(new T.BoxGeometry(w, h, d), M.step); m.position.y = y; for (const e of [h / 2, -h / 2]) { m = add(new T.BoxGeometry(w + .03, .022, d + .03), M.gold, root, false); m.position.y = y + e - Math.sign(e) * .0125 } }
  { const g = slab(shape(starPts(.035)), .02, 0); const place = (x, z, r) => { const m = add(g, M.gold, root, false); m.position.set(x, -.235, z); m.rotation.y = r }; for (let i = -10; i <= 10; i++) { place(i * .21, 1.055, 0); place(i * .21, -1.055, 0) } for (let i = -4; i <= 4; i++) { place(2.335, i * .21, Math.PI / 2); place(-2.335, i * .21, Math.PI / 2) } }
  // شمسة معلّقة خلف المصحف
  const sun = new T.Group(); sun.position.set(0, 2.12, -.37); root.add(sun);
  for (const [R, n, k, o] of [[.98, 16, .87, 0], [.84, 8, .765, 0], [.84, 8, .765, Math.PI / 8]]) { const s = shape(starPts(R, n, k, Math.PI / 2 + o)); s.holes.push(new T.Path(starPts(R - .032, n, k, Math.PI / 2 + o).reverse().map(p => new T.Vector2(...p)))); add(slab(s, .025, 0), M.gold, sun, false) }
  // القنديل
  const lamp = new T.Group(); lamp.position.y = 4.0; root.add(lamp);
  const L = (g, m, y) => { const o = add(g, m, lamp, false); o.position.y = y; return o };
  L(new T.CylinderGeometry(.008, .008, .34, 6), M.gold, -.17); for (let i = 0; i < 3; i++) { const a = i * 2.094, m = L(new T.CylinderGeometry(.006, .006, .27, 5), M.gold, -.44); m.position.x = Math.cos(a) * .075; m.position.z = Math.sin(a) * .075; m.rotation.set(-Math.sin(a) * .55, 0, Math.cos(a) * .55) }
  L(lathe([[.17, 0], [.16, -.02], [.085, -.15], [.1, -.17], [.2, -.26], [.215, -.34], [.18, -.44], [.09, -.51]]), M.glass, -.56);
  for (const [r, y] of [[.17, -.56], [.088, -.715], [.216, -.9], [.09, -1.07]]) { const m = L(new T.TorusGeometry(r, .013, 8, 40), M.gold, y); m.rotation.x = Math.PI / 2 }
  L(lathe([[.09, 0], [.12, -.06], [0, -.07]]), M.gold, -1.07); L(new T.SphereGeometry(.03, 12, 10), M.gold, -1.19); L(new T.SphereGeometry(.07, 14, 12), M.flame, -.86);
  for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3, m = L(st, M.gold, -.87); m.position.x = Math.sin(a) * .215; m.position.z = Math.cos(a) * .215; m.rotation.y = a; m.scale.setScalar(.8) }
  const glow = new T.Sprite(M.glow); glow.scale.setScalar(1.9); glow.position.y = -.86; lamp.add(glow);
  // حزمة النور
  const cone = new T.Mesh(new T.CylinderGeometry(.12, 1.02, 2.5, 48, 1, true), M.beam); cone.position.y = 1.72; root.add(cone);
  // الرحل: لوحان متعامدان متداخلان
  const rehal = new T.Group(); rehal.position.y = .62; root.add(rehal);
  for (const s of [1, -1]) {
    const b = shape([[-.36, -.8], [-.2, -.8], [-.13, -.68], [0, -.62], [.13, -.68], [.2, -.8], [.36, -.8], [.36, 1.08], [.27, 1.16], [.16, 1.06], [-.2, .72], [-.36, .62]]);
    for (const [y, r] of [[-.33, .12], [.3, .11], [.62, .1]]) b.holes.push(new T.Path(starPts(r, 8, .765, 0, y > .5 ? .13 : 0, y).reverse().map(p => new T.Vector2(...p))));
    const m = add(slab(b, .075, .014), M.wood, rehal); m.rotation.set(0, Math.PI / 2, 0); const h = new T.Group(); rehal.remove(m); h.add(m); h.rotation.z = s * .86; rehal.add(h);
  }
  { const m = add(new T.CylinderGeometry(.055, .055, .8, 20), M.gold, rehal); m.rotation.x = Math.PI / 2 }
  // المصحف
  const book = new T.Group(); book.position.set(0, 1.5, .1); book.rotation.x = -.62; book.scale.setScalar(1.14); root.add(book);
  const W = .92, H = 1.3, TH = .17, nx = 30, top = v => { const u = Math.max(0, Math.min(1, v)); return TH * (.42 + .58 * Math.pow(Math.sin(Math.min(1, u * 1.9) * Math.PI / 2), .8)) + .055 * Math.sin(Math.PI * Math.min(1, u * 1.15)) - .035 * u * u };
  for (const s of [1, -1]) {
    const half = new T.Group(); half.rotation.y = -s * .2; book.add(half);
    const sheet = (lift, w) => { const g = new T.PlaneGeometry(w, H, nx, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = (p.getX(i) + w / 2) / w, x = s > 0 ? u * w : -(1 - u) * w, k = s > 0 ? u : 1 - u; p.setXYZ(i, x, p.getY(i), top(k) + lift(k)) } g.computeVertexNormals(); return g };
    add(sheet(() => 0, W), s > 0 ? M.pageR : M.pageL, half, false);
    // كتلة الورق من جوانبها
    const q = [], uv = [], ix = [], quad = (a, b, c, d, u0, u1) => { const n = q.length / 3; q.push(...a, ...b, ...c, ...d); uv.push(u0, 0, u1, 0, u1, 1, u0, 1); ix.push(n, n + 1, n + 2, n, n + 2, n + 3) };
    for (let i = 0; i < nx; i++) for (const y of [H / 2, -H / 2]) { const a = i / nx, b = (i + 1) / nx; quad([s * a * W, y, 0], [s * b * W, y, 0], [s * b * W, y, top(b)], [s * a * W, y, top(a)], a * 4, b * 4) }
    quad([s * W, -H / 2, 0], [s * W, H / 2, 0], [s * W, H / 2, top(1)], [s * W, -H / 2, top(1)], 0, 5);
    const bg = new T.BufferGeometry(); bg.setAttribute('position', new T.Float32BufferAttribute(q, 3)); bg.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); bg.setIndex(ix); bg.computeVertexNormals(); add(bg, M.edge, half);
    // الغلاف
    const cv = add(new T.BoxGeometry(W + .05, H + .09, .035), [M.leather, M.leather, M.leather, M.leather, M.leather, M.cover], half); cv.position.set(s * (W + .05) / 2, 0, -.02);
    for (const y of [1, -1]) for (const x of [1]) { const m = add(new T.BoxGeometry(.13, .13, .045), M.gold, half, false); m.position.set(s * (W - .02), y * (H / 2 - .025), -.02) }
  }
  { const m = add(new T.CylinderGeometry(.05, .05, H + .09, 16), M.leather, book); m.position.z = -.03 }
  // شريط القراءة
  { const n = 22, g = new T.PlaneGeometry(.05, 1.75, 1, n), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const t = (.875 - p.getY(i)) / 1.75, y = .62 - t * 1.75; p.setXYZ(i, p.getX(i) + .03 * Math.sin(t * 5), Math.max(y, -.7 - (t > .75 ? (t - .75) * .5 : 0)), t < .75 ? .1 + .015 * Math.sin(t * 8) : .1 - (t - .75) * 1.1) } g.computeVertexNormals(); add(g, M.ribbon, book, false) }
  // ورقة تُقلب من اليسار إلى اليمين كما في المصحف
  const mkLeaf = m => { const g = new T.PlaneGeometry(1, H, 24, 1), o = new T.Mesh(g, m); o.visible = false; book.add(o); return o }, leafA = mkLeaf(M.leafA), leafB = mkLeaf(M.leafB);
  function bendLeaf(k) { // k من 0 (يسار) إلى 1 (يمين)
    const th = (Math.PI - .2) + (.4 - Math.PI) * k, bow = Math.sin(Math.PI * k) * 1.1, xs = [], zs = []; let px = 0, pz = (TH + .03) * Math.sin(Math.PI * k);
    for (let i = 0; i <= 24; i++) { const f = th + bow * (i / 24 - .55), co = Math.cos(f), si = Math.sin(f); if (i) { px += co * W / 24; pz += si * W / 24 } // عند الطرفين تلاصق الورقة انحناء الصفحة من فوقها
      const o = (top(i / 24) + .026) * Math.abs(co); xs.push(px - si * Math.sign(co) * o); zs.push(pz + Math.abs(co) * o) }
    for (const o of [leafA, leafB]) { const q = o.geometry.attributes.position, v = o.geometry.attributes.uv; for (let r = 0; r < 2; r++) for (let i = 0; i <= 24; i++) { const n = r * 25 + i; q.setXYZ(n, xs[i], r ? -H / 2 : H / 2, zs[i]); v.setX(n, o === leafA ? 1 - i / 24 : i / 24) } q.needsUpdate = v.needsUpdate = true; o.geometry.computeVertexNormals(); o.geometry.computeBoundingSphere() }
  }
  // ذرّات الاحتفال
  const CN = 170, cp = new Float32Array(CN * 3), cg = new T.BufferGeometry(); cg.setAttribute('position', new T.BufferAttribute(cp, 3)); const conf = new T.Points(cg, M.conf); conf.visible = false; conf.frustumCulled = false; root.add(conf);
  // ذرّات النور
  const mp = []; for (let i = 0; i < 46; i++) { const r = Math.sqrt((i * .618) % 1) * .95, a = i * 2.4; mp.push(Math.cos(a) * r, 1.5 + (i * .37 % 1) * 2, Math.sin(a) * r * .8) }
  const mg = new T.BufferGeometry(); mg.setAttribute('position', new T.Float32BufferAttribute(mp, 3)); const motes = new T.Points(mg, M.mote); root.add(motes);
  return { root, lamp, motes, sun, leafA, leafB, bendLeaf, conf };
}

async function start() {
  if (!box) return;
  let renderer; const cv = document.createElement('canvas');
  try { if (!cv.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'low-power' })) return; renderer = new T.WebGLRenderer({ canvas: cv, context: cv.getContext('webgl2'), alpha: true, antialias: true }) } catch (e) { return }
  await Promise.all([document.fonts.load(`60px "Mushaf"`, BASMALA), document.fonts.load(`700 58px "Amiri"`, 'سورة')]).catch(() => {});
  renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05; renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(26, 1, .5, 40), an = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  // بيئة انعكاس بسيطة تجعل الذهب معدنياً
  const env = new T.Scene(), panel = (c, i, x, y, z, w, h) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m) };
  env.background = new T.Color('#1a2226'); panel('#fff1cf', 1.5, 0, 2, 9, 11, 8); panel('#fff1cf', 1.5, 0, 2, -9, 11, 8); panel('#fff4d8', 7, 4, 5, 6, 4, 5); panel('#fff4d8', 5, -6, 3, 4, 2, 6); panel('#ffe2a8', 6, 0, 7, 0, 7, 3); panel('#fff4d8', 6, -4, 5, -6, 4, 5); panel('#cfe6ff', 4, 6, 2, -4, 2, 6); panel('#6b4a1c', 1.5, 0, -6, 0, 12, 12);
  const pm = new T.PMREMGenerator(renderer); scene.environment = pm.fromScene(env, .03).texture; pm.dispose();

  const std = o => new T.MeshStandardMaterial(o), soft = document.createElement('canvas'); soft.width = soft.height = 128; { const g = soft.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,.95)'); r.addColorStop(.25, 'rgba(255,255,255,.4)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128) }
  const beam = document.createElement('canvas'); beam.width = 256; beam.height = 64; { const g = beam.getContext('2d'); for (let i = 0; i < 12; i++) { const x = i * 21.33; const l = g.createLinearGradient(x, 0, x + 21.33, 0); l.addColorStop(0, 'rgba(255,255,255,0)'); l.addColorStop(.5, 'rgba(255,255,255,.95)'); l.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = l; g.fillRect(x, 0, 21.33, 64) } g.globalCompositeOperation = 'destination-in'; const v = g.createLinearGradient(0, 0, 0, 64); v.addColorStop(0, 'rgba(0,0,0,1)'); v.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = v; g.fillRect(0, 0, 256, 64) }
  const edge = tex(edgeCanvas(), 2); edge.wrapS = T.RepeatWrapping; const addt = { transparent: true, depthWrite: false, blending: T.AdditiveBlending };
  const page = c => std({ map: tex(c, an), color: '#dccfae', roughness: .95, envMapIntensity: .3, side: T.DoubleSide });
  const M = {
    gold: std({ metalness: .82, roughness: .33 }), enamel: std({ metalness: .25, roughness: .38, envMapIntensity: .75 }), step: std({ metalness: .05, roughness: .8, envMapIntensity: .35 }), inner: std({ metalness: .2, roughness: .6, side: T.DoubleSide }), wood: std({ metalness: .6, roughness: .42 }),
    glass: std({ metalness: .45, roughness: .3, transparent: true, opacity: .62, side: T.DoubleSide, emissiveIntensity: .42 }), flame: new T.MeshBasicMaterial({ color: '#ffe9b0' }),
    leather: std({ roughness: .62 }), cover: std({ roughness: .55, metalness: .1, emissive: '#ffffff', emissiveIntensity: .8 }), edge: std({ map: edge, roughness: .95, envMapIntensity: .5, side: T.DoubleSide }), ribbon: std({ roughness: .55, side: T.DoubleSide }),
    pageR: page(pageCanvas('سورة الفاتحة', FATIHA, '', true)), pageL: page(pageCanvas('سورة البقرة', BAQARA, BASMALA, false)),
    leafA: std({ color: '#dccfae', roughness: .95, envMapIntensity: .3, side: T.BackSide }), leafB: std({ color: '#dccfae', roughness: .95, envMapIntensity: .3, side: T.FrontSide }), conf: new T.PointsMaterial({ map: tex(starDot(), 1), size: .17, ...addt }),
    glow: new T.SpriteMaterial({ map: tex(soft, 1), opacity: .55, ...addt }), beam: new T.MeshBasicMaterial({ map: tex(beam, 1), opacity: .13, side: T.DoubleSide, ...addt }), mote: new T.PointsMaterial({ map: tex(soft, 1), size: .06, opacity: .85, ...addt })
  };
  const { root, lamp, motes, sun, leafA, leafB, bendLeaf, conf } = build(M, an); scene.add(root);
  const key = new T.DirectionalLight('#fff1d6', 1.75); key.position.set(3.2, 7, 6.5); key.target.position.set(0, 1.8, 0); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); Object.assign(key.shadow.camera, { left: -3.4, right: 3.4, top: 3.6, bottom: -3.6, near: 1, far: 18 }); key.shadow.bias = -.0006; key.shadow.normalBias = .02;
  const hemi = new T.HemisphereLight('#dfeaf2', '#3a2c14', .55), back = new T.DirectionalLight('#ffe9c4', 1.7); back.position.set(-3.5, 5, -6.5); const pt = new T.PointLight('#ffd98a', 3.2, 6, 1.8); pt.position.set(0, 3.05, .15);
  scene.add(key, key.target, back, pt, hemi);
  function paint() { // ألوان المظهر الحالي
    const c = k => new T.Color(css(k)), g = c('--gold').lerp(c('--gold3'), .25);
    M.gold.color.copy(g); M.wood.color.copy(c('--gold').lerp(c('--goldd'), .45)); M.enamel.color.copy(c('--g2').lerp(c('--deep'), .62)); M.step.color.copy(c('--deep').lerp(c('--g2'), .2)); M.inner.color.copy(c('--deep')); M.leather.color.copy(c('--deep')); M.ribbon.color.copy(c('--gold'));
    M.glass.color.copy(c('--gold')); M.glass.emissive.copy(c('--gold')); M.glow.color.copy(c('--gold3')); M.beam.color.copy(c('--gold3')); M.conf.color.copy(c('--gold3')); M.mote.color.copy(c('--gold3')); pt.color.copy(c('--gold3'));
    if (M.cover.map) M.cover.map.dispose(); M.cover.map = tex(coverCanvas(css('--deep'), css('--deep2'), css('--gold')), an); M.cover.emissiveMap = M.cover.map; M.cover.needsUpdate = true; wake();
  }

  /* ---------- الحركة ---------- */
  let yaw = 0, pitch = 0, ty = 0, tp = .14, vel = 0, drag = null, mx = 0, my = 0, gx = 0, gy = 0, last = 0, idleAt = 0, seen = true, raf = 0, lite = false, dpr = Math.min(devicePixelRatio || 1, touch ? 1.5 : 2), slow = 0, frames = 0;
  /* لقطات الأقسام: لكل قسم في الرئيسية (data-shot) زاوية وتقريب من المجسم.
     a زاوية الدوران، p الارتفاع، y مركز النظر، w و h ما يجب أن يظهر، n قوة النور. لإضافة قسم: لقطة هنا، وdata-shot على القسم. */
  const SHOTS = {
    full: { a: 0, p: .14, y: 2.16, w: 5.3, h: 5.9, n: 1 },              // الترحيب: المجسم كاملاً
    tafsir: { a: -.5, p: -.1, y: 3.86, w: 3.05, h: 2.3, n: 2.1 },        // التفسير: أعلى القوس والقنديل
    hifz: { a: 0, p: .66, y: 1.56, w: 2.42, h: 2.2, n: 1.25 },          // الحفظ: المصحف على الرحل
    plan: { a: 1.0, p: .34, y: .98, w: 3.3, h: 2.6, n: 1 },             // خطة الحفظ: الرحل والأعمدة والدرجات
    review: { a: Math.PI * .9, p: -.13, y: 1.6, w: 2.75, h: 2.3, n: 1.1 },   // خطة المراجعة: الوجه الآخر والغلاف
    board: { a: 2 * Math.PI, p: .08, y: 2.2, w: 5.2, h: 5.6, n: 1.7 }   // الصدارة: اكتمال الدورة
  };
  const cl = x => Math.max(0, Math.min(1, x)), ease = x => x * x * (3 - 2 * x);
  let marks = [], goal = { ...SHOTS.full }, now_ = { ...SHOTS.full };
  function measure() {
    marks = []; const H = window.TQHome; if (calm || !H || document.getElementById('hero').hidden) return;
    H.secs.forEach(s => { if (s.offsetHeight) marks.push({ at: H.at(s), s: SHOTS[s.dataset.shot] || SHOTS.full, el: s }) });
    scrolled();
  }
  function scrolled() {
    if (!marks.length || fest) return; let k = 0; while (k < marks.length - 1 && scrollY >= marks[k + 1].at) k++;
    const A = marks[k], B = marks[k + 1] || A, f = B === A ? 0 : ease(cl(((scrollY - A.at) / Math.max(1, B.at - A.at) - .12) / .76)); for (const q in goal) goal[q] = A.s[q] + (B.s[q] - A.s[q]) * f;
    const cur = f > .5 ? B.el : A.el; if (cur.dataset.shot === 'hifz') turn(); hint.classList.toggle('gone', scrollY > 40); idleAt = Math.max(idleAt, performance.now() - 3000); wake();
  }
  let fest = 0, light = 1, lightTo = 1, flip = null, shown = '1:1', busy = false, sky = 1;
  // القنديل مقياس وِرد اليوم: خافت قبل البدء، وكامل عند الإتمام
  const setLamp = v => { lightTo = v == null ? 1 : .3 + 1.45 * v; if (calm) light = lightTo; wake() };
  document.addEventListener('tq:lamp', e => setLamp(e.detail));
  // إضاءة المشهد بحسب ساعة الزائر
  function daylight(h = new Date().getHours() + new Date().getMinutes() / 60) {
    const night = h >= 19 || h < 5, gold = !night && (h < 7 || h >= 16.5);
    const [kc, ki, bc, bi, hi, ex, sk] = night ? ['#c9d6ff', 1.05, '#8fa8e8', 1.2, .4, 1, 1.45] : gold ? ['#ffd29a', 1.95, '#ffb877', 1.9, .5, 1.06, 1.05] : ['#fff6e4', 2.15, '#fff0d4', 1.8, .7, 1.12, .8];
    key.color.set(kc); key.intensity = ki; back.color.set(bc); back.intensity = bi; hemi.intensity = hi; renderer.toneMappingExposure = ex; sky = sk; wake();
  }
  // تقليب الصفحة إلى أول النطاق المختار في اختبار الحفظ
  async function turn() {
    const Q = window.TQ; if (busy || flip || !Q || !Q.hifzStart) return; const st = Q.hifzStart(), id = st.s + ':' + st.a; if (id === shown) return; busy = true;
    try {
      const [R, L] = st.s === 1 ? [pageCanvas('سورة الفاتحة', FATIHA, '', true), pageCanvas('سورة البقرة', BAQARA, BASMALA, false)] : await spread(st.s, st.a), nr = tex(R, an), nl = tex(L, an), ord = x => { const [s, a] = x.split(':'); return s * 1000 + +a }, fwd = ord(id) > ord(shown); shown = id;
      const old = [M.pageR.map, M.pageL.map]; if (calm) { M.pageR.map = nr; M.pageL.map = nl; old.forEach(x => x.dispose()); wake(); return }
      // كالمصحف: للتقدم تُرفع الورقة اليسرى وتوضع يميناً، وللرجوع إلى سورة أسبق تُرفع اليمنى وتوضع يساراً
      if (fwd) { M.leafA.map = old[1]; M.leafB.map = nr; M.pageL.map = nl } else { M.leafB.map = old[0]; M.leafA.map = nl; M.pageR.map = nr }
      M.leafA.needsUpdate = M.leafB.needsUpdate = true; flip = { k: 0, nr, nl, fwd, old }; bendLeaf(fwd ? 0 : 1); leafA.visible = leafB.visible = true; wake();
    } catch (e) { /* بلا اتصال: تبقى الصفحتان كما هما */ } finally { busy = false }
  }
  ['hMode', 'hFrom', 'hTo'].forEach(i => { const e = document.getElementById(i); if (e) e.addEventListener('change', () => setTimeout(turn, 0)) });
  const CV = Array.from({ length: conf.geometry.attributes.position.count }, () => ({}));
  function burst() { CV.forEach((c, i) => { const a = Math.random() * 6.283, s = .5 + Math.random() * 1.5; Object.assign(c, { x: 0, y: 3.1, z: 0, vx: Math.cos(a) * s, vy: 1.2 + Math.random() * 2.4, vz: Math.sin(a) * s, d: i % 3 * .45 }) }) }
  document.addEventListener('tq:fest', () => { fest = performance.now(); Object.assign(goal, SHOTS.board, { a: 2 * Math.PI, n: 2 }); now_.a = 0; ty = 0; if (!calm) { burst(); conf.visible = true; M.conf.opacity = 1 } setTimeout(() => { size(); wake() }, 60) });
  document.addEventListener('tq:view', e => { if (e.detail !== 'result' && fest) { fest = 0; conf.visible = false } requestAnimationFrame(() => { size(); measure() }) });
  const wake = () => { if (!raf && seen && !document.hidden) { last = 0; raf = requestAnimationFrame(tick) } };
  function size() { const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return; renderer.setPixelRatio(dpr); renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); wake() }
  function tick(now) {
    raf = 0; const dt = last ? Math.min(.05, (now - last) / 1000) : .016; const raw = last ? now - last : 0; last = now;
    if (!drag) { if (Math.abs(vel) > .01) { ty += vel * dt; vel *= Math.exp(-2.4 * dt); idleAt = now } else if (now - idleAt > 3500) { const home = Math.round(ty / (2 * Math.PI)) * 2 * Math.PI; ty += (home - ty) * (1 - Math.exp(-1.6 * dt)); tp += (.14 - tp) * (1 - Math.exp(-1.6 * dt)) } }
    const auto = calm || lite || drag ? 0 : Math.sin(now / 2600) * .05, k = 1 - Math.exp(-7 * dt), zoomed = cl((5.3 - now_.w) / 2.6), Y = ty + (mx + gx) * (1 - .6 * zoomed) + auto * (1 - .7 * zoomed), X = tp - .14 + (my + gy) * (1 - .5 * zoomed);
    const kk = 1 - Math.exp(-5.5 * dt); let off = 0; for (const q in goal) { const v = goal[q] - now_[q]; off += Math.abs(v); now_[q] += Math.abs(v) < .0004 ? v : v * kk }
    yaw += (Y - yaw) * k; pitch += (X - pitch) * k;
    const tn = 2 * Math.tan(cam.fov * Math.PI / 360), d = Math.max(now_.h / tn, now_.w / tn / cam.aspect) + .4, cy = now_.y, A = yaw + now_.a, E = Math.max(-.2, Math.min(1.1, pitch + now_.p));
    sun.scale.setScalar(Math.max(.001, ease(cl(Math.cos(A) * 1.6 + .9)))); light += (lightTo - light) * (1 - Math.exp(-2.5 * dt)); if (Math.abs(lightTo - light) < .002) light = lightTo; const n = now_.n * light * sky;
    pt.intensity = 3.2 * n; M.glow.opacity = Math.min(1, .5 * n); M.beam.opacity = Math.min(.34, .12 * n); M.glass.emissiveIntensity = .12 + .32 * light; M.flame.color.set('#ffe9b0').multiplyScalar(Math.min(1.15, .3 + .7 * light));
    if (flip) { flip.k = Math.min(1, flip.k + dt / 1.25); bendLeaf(flip.fwd ? ease(flip.k) : 1 - ease(flip.k)); if (flip.k >= 1) { M.pageR.map = flip.nr; M.pageL.map = flip.nl; leafA.visible = leafB.visible = false; flip.old.forEach(x => x.dispose()); M.leafA.map = M.leafB.map = null; flip = null } }
    if (conf.visible) { const q = conf.geometry.attributes.position, age = (now - fest) / 1000; CV.forEach((c, i) => { if (age > c.d) { c.vy -= 1.5 * dt; c.vx *= 1 - .5 * dt; c.vz *= 1 - .5 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.z += c.vz * dt; if (c.y < .05) { c.y = .05; c.vy = c.vx = c.vz = 0 } } q.setXYZ(i, c.x, age > c.d ? c.y : -50, c.z) }); q.needsUpdate = true; M.conf.opacity = cl((7 - age) / 2.5); if (age > 7) conf.visible = false }
    cam.position.set(Math.sin(A) * Math.cos(E) * d, Math.max(.12, cy + Math.sin(E) * d), Math.cos(A) * Math.cos(E) * d); cam.lookAt(0, cy, 0);
    if (!calm && !lite) { lamp.rotation.z = Math.sin(now / 1500) * .035; lamp.rotation.x = Math.cos(now / 1900) * .025; motes.rotation.y = now / 14000; motes.position.y = Math.sin(now / 2300) * .06 }
    renderer.render(scene, cam);
    // جهاز بطيء: نخفض الدقة ثم نوقف الحركة الدائمة
    if (raw && ++frames > 12) { slow = slow * .92 + raw * .08; if (frames > 50 && slow > 30) { frames = 13; slow = 16; if (dpr > 1) { dpr = 1; size() } else lite = true } }
    const moving = off > .002 || flip || conf.visible || light !== lightTo || Math.abs(Y - yaw) + Math.abs(X - pitch) > .0008 || Math.abs(vel) > .01 || drag || now - idleAt < 6500; if (seen && !document.hidden && (!(calm || lite) || moving)) raf = raf || requestAnimationFrame(tick);
  }
  cv.className = 'a3'; cv.setAttribute('aria-hidden', 'true'); box.append(cv); size(); paint(); renderer.shadowMap.needsUpdate = true; renderer.compile(scene, cam); idleAt = performance.now();
  requestAnimationFrame(() => requestAnimationFrame(() => box.classList.add('on3')));
  const hint = document.createElement('button'); hint.type = 'button'; hint.className = 'h3d'; hint.textContent = touch ? 'اسحب لتدير الشكل' : 'اسحب لتدير الشكل 360°'; box.append(hint); const hide = () => { if (!needGyro) hint.classList.add('bye') };

  cv.addEventListener('pointerdown', e => { if (e.button) return; drag = { x: e.clientX, y: e.clientY, t: e.timeStamp }; vel = 0; try { cv.setPointerCapture(e.pointerId) } catch (x) {} cv.classList.add('grab'); wake() });
  cv.addEventListener('pointermove', e => { if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y, s = 2 * Math.PI / Math.max(280, cv.clientWidth) * .9, dt = Math.max(8, e.timeStamp - drag.t); ty -= dx * s; if (e.pointerType === 'mouse') tp = Math.max(-.1, Math.min(.8, tp + dy * .005)); vel = vel * .6 - dx * s / dt * 400; drag = { x: e.clientX, y: e.clientY, t: e.timeStamp }; idleAt = e.timeStamp; if (Math.abs(dx) > 2) hide(); wake() });
  const up = e => { if (!drag) return; if (e.timeStamp - drag.t > 90) vel = 0; vel = Math.max(-9, Math.min(9, vel)); drag = null; idleAt = performance.now(); cv.classList.remove('grab'); wake() };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('lostpointercapture', up);
  // ميل خفيف مع الماوس في الصفحة كلها
  if (!touch && !calm) addEventListener('pointermove', e => { if (!seen || e.pointerType !== 'mouse') return; const r = cv.getBoundingClientRect(); mx = Math.max(-1, Math.min(1, (e.clientX - r.left - r.width / 2) / innerWidth * 1.5)) * .6; my = Math.max(-1, Math.min(1, (e.clientY - r.top - r.height / 2) / innerHeight)) * .22; wake() }, { passive: true });
  // حركة الجوال: الاتجاه نسبةً إلى وضعه عند البداية، فيتبع الدوران الكامل
  let q0 = null, prev = 0, turns = 0, needGyro = false; const e3 = new T.Euler(), q = new T.Quaternion(), fix = new T.Quaternion(-Math.SQRT1_2, 0, 0, Math.SQRT1_2), scr = new T.Quaternion(), R = Math.PI / 180, f = V(0, 0, -1);
  function tilt(e) {
    if (e.beta == null || !seen) return; const o = ((screen.orientation && screen.orientation.angle) || 0) * R;
    q.setFromEuler(e3.set(e.beta * R, (e.alpha || 0) * R, -e.gamma * R, 'YXZ')).multiply(fix).multiply(scr.setFromAxisAngle(V(0, 0, 1), -o));
    if (!q0) { q0 = q.clone().invert(); if (needGyro) { needGyro = false; hint.onclick = null; hint.textContent = 'اسحب لتدير الشكل'; setTimeout(hide, 2500) } return }
    f.set(0, 0, -1).applyQuaternion(q.premultiply(q0)); const a = Math.atan2(f.x, -f.z); if (a - prev > Math.PI) turns--; else if (a - prev < -Math.PI) turns++; prev = a;
    const nx = -(a + turns * 2 * Math.PI) * 1.5, ny = Math.max(-.3, Math.min(.5, Math.asin(Math.max(-1, Math.min(1, f.y))) * -.9)); if (Math.abs(nx - gx) + Math.abs(ny - gy) > .004) { gx = nx; gy = ny; wake() }
  }
  const listen = () => addEventListener('deviceorientation', tilt, { passive: true });
  if (touch && !calm && 'DeviceOrientationEvent' in window) {
    if (typeof DeviceOrientationEvent.requestPermission === 'function') { needGyro = true; hint.textContent = 'فعّل الحركة مع الجوال'; hint.onclick = async () => { needGyro = false; try { if (await DeviceOrientationEvent.requestPermission() === 'granted') q0 = null } catch (e) {} hint.textContent = 'اسحب لتدير الشكل'; setTimeout(hide, 2500) } } listen();
    (screen.orientation || window).addEventListener('change', () => { q0 = null; turns = prev = 0 });
  }
  daylight(); setInterval(() => daylight(), 6e5); setLamp(window.TQHome ? window.TQHome.lamp : null); measure(); addEventListener('load', measure); addEventListener('scroll', scrolled, { passive: true }); addEventListener('resize', measure); new ResizeObserver(measure).observe(document.querySelector('main'));
  setTimeout(hide, 9000);
  new IntersectionObserver(s => { seen = s[0].isIntersecting; if (seen) { q0 = null; turns = prev = 0; gx = gy = 0; wake() } }).observe(box);
  document.addEventListener('visibilitychange', wake); new ResizeObserver(size).observe(cv);
  new MutationObserver(paint).observe(document.documentElement, { attributes: true, attributeFilter: ['data-skin'] });
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); seen = false; marks = []; box.classList.remove('on3'); cv.remove(); hint.remove() });
  box.dataset.ready = '1'; window.TQArch = { view: (a, b) => { ty = a; if (b != null) tp = b; idleAt = performance.now() + 1e7; yaw = ty; pitch = tp - .14; mx = my = 0; wake() }, hour: h => daylight(h), get page() { return shown }, get flip() { return flip && { k: flip.k, fwd: flip.fwd } }, at: k => { if (flip) { flip.k = k; bendLeaf(flip.fwd ? ease(k) : 1 - ease(k)); renderer.render(scene, cam) } }, get light() { return light }, get shot() { return { ...now_ } }, get fps() { return slow ? Math.round(1000 / slow) : 0 } };
}
start().catch(() => box && box.classList.remove('on3'));
