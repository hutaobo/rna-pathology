/* Shared viewer of the mouse brain coronal gallery pages. Data of one section: window.MB (structures, outlines) and the
   base64 gzip block in <script id="blob"> (cell positions and the structure of every cell).
   Optional: window.MB.clusters (id, color, n, lin) and <script id="blobC"> (gzip uint8, original cluster id of every cell,
   same cell order as "blob"); with them the cells can be coloured by their original cluster (select #cm, legend #cll).
   Pages without these blocks behave as before. */
(function(){
const M = window.MB, $ = id => document.getElementById(id), cv = $('cv'), ctx = cv.getContext('2d');
let X = null, Y = null, S = null, C = null, sel = 0, csel = 0, view = {x: 0, y: 0, k: 0.1}, bySt = [], byCl = [], byStCl = {}, paths = {}, raf = 0, labs = [];
const NS = M.structures.reduce((a, s) => Math.max(a, s.id), 0) + 1, byId = {}; M.structures.forEach(s => byId[s.id] = s);
const hit = M.structures.slice().sort((a, b) => a.area - b.area);
function esc(t){ return String(t).replace(/[&<>"]/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[ch]); }
const CL = M.clusters || [], clById = {}; CL.forEach(c => clById[c.id] = c);
async function gunzip(t){ const b = atob(t), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
  return new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()); }
function group(n, key, nk){ const cnt = new Uint32Array(nk); for (let i = 0; i < n; i++) cnt[key(i)]++; const out = Array.from(cnt, c => new Uint32Array(c)), pos = new Uint32Array(nk); for (let i = 0; i < n; i++){ const g = key(i); out[g][pos[g]++] = i; } return out; }
async function load(){
  for (const p of M.polys){ const pa = paths[p.s] || (paths[p.s] = new Path2D()); for (const r of p.r){ pa.moveTo(r[0], r[1]); for (let i = 2; i < r.length; i += 2) pa.lineTo(r[i], r[i + 1]); pa.closePath(); } }
  for (const s of M.structures) if (!paths[s.id]) paths[s.id] = new Path2D();
  ui(); resize(); fit();
  const t = $('blob') ? $('blob').textContent.trim() : '';
  if (t && M.n){
    const buf = await gunzip(t), n = M.n, dv = new DataView(buf.buffer); X = new Float32Array(n); Y = new Float32Array(n);
    for (let i = 0; i < n; i++){ X[i] = dv.getUint16(2 * i, true) / M.Q; Y[i] = dv.getUint16(2 * n + 2 * i, true) / M.Q; }
    S = buf.subarray(4 * n, 5 * n); bySt = group(n, i => S[i] < NS ? S[i] : 0, NS);
    const tc = $('blobC') ? $('blobC').textContent.trim() : '';
    if (tc && CL.length){ C = await gunzip(tc); const NC = CL.reduce((a, c) => Math.max(a, c.id), 0) + 1; byCl = group(n, i => C[i] < NC ? C[i] : 0, NC);
      for (const s of M.structures){ const L = bySt[s.id], g = {}; for (let i = 0; i < L.length; i++){ const c = C[L[i]]; (g[c] || (g[c] = [])).push(L[i]); } byStCl[s.id] = Object.keys(g).map(c => [+c, Uint32Array.from(g[c])]); } }
  }
  if (!C && $('cm')) $('cm').style.display = 'none';
  $('msg').style.display = 'none'; draw();
}
function mode(){ return C && $('cm') && $('cm').value === 'c' ? 'c' : 's'; }
function select(id, scroll){ sel = sel === id ? 0 : id; document.querySelectorAll('.st').forEach(e => { const on = +e.dataset.s === sel; e.classList.toggle('sel', on); if (on && scroll) e.scrollIntoView({block: 'nearest'}); }); draw(); }
function selCluster(id){ csel = csel === id ? 0 : id; document.querySelectorAll('.cl').forEach(e => { e.classList.toggle('sel', +e.dataset.c === csel); e.classList.toggle('off', !!csel && +e.dataset.c !== csel); }); draw(); }
function ui(){
  document.querySelectorAll('.st').forEach(e => e.addEventListener('click', () => select(+e.dataset.s, false)));
  ['cL', 'cO', 'cC'].forEach(i => $(i).onchange = draw); $('fit').onclick = fit;
  $('zi').onclick = () => zoomAt(cv.clientWidth / 2, cv.clientHeight / 2, 1.4); $('zo').onclick = () => zoomAt(cv.clientWidth / 2, cv.clientHeight / 2, 1 / 1.4);
  if ($('cll') && CL.length){
    $('cll').innerHTML = CL.map(c => '<div class="cl" data-c="' + c.id + '" title="' + esc(c.name || ('Cluster ' + c.id)) + ': ' + c.n.toLocaleString('en') + ' cells' + (c.lin ? '; coarse lineage ' + c.lin : '') + '"><span class="sw" style="background:' + c.color + '"></span>' + esc(c.name || ('C' + c.id)) + (c.lin && !c.name ? ' &middot; ' + c.lin : '') + '</div>').join('');
    document.querySelectorAll('.cl').forEach(e => e.addEventListener('click', () => selCluster(+e.dataset.c)));
  }
  if ($('cm')) $('cm').onchange = () => { if ($('clg')) $('clg').hidden = mode() !== 'c'; if (mode() === 'c' && !$('cC').checked) $('cC').checked = true; draw(); }; if ($('cm') && $('cm').value === 'c' && $('clg')) $('clg').hidden = mode() !== 'c';
}
function resize(){ const r = cv.getBoundingClientRect(), d = window.devicePixelRatio || 1; cv.width = Math.round(r.width * d); cv.height = Math.round(r.height * d); draw(); }
function fit(){ const r = cv.getBoundingClientRect(), ex = window.MB_FITEXTRA || 0, m = (r.width > 700 ? Math.min(420, r.width * 0.45) : 30) + ex; view.k = Math.min((r.width - m) / M.W, (r.height - 50) / M.H); view.x = -((r.width - ex) / view.k - M.W) / 2; view.y = -(r.height / view.k - M.H) / 2; draw(); }
function zoomAt(mx, my, f){ const k2 = Math.max(0.01, Math.min(8, view.k * f)); view.x += mx / view.k - mx / k2; view.y += my / view.k - my / k2; view.k = k2; draw(); }
function pts(list, d, r){ const k = view.k * d, ox = view.x, oy = view.y, w = cv.width, h = cv.height, hr = r / 2; for (let i = 0; i < list.length; i++){ const j = list[i], px = (X[j] - ox) * k, py = (Y[j] - oy) * k; if (px < -r || py < -r || px > w + r || py > h + r) continue; ctx.fillRect(px - hr, py - hr, r, r); } }
function draw(){ if (raf) return; raf = requestAnimationFrame(() => { raf = 0; paint(); }); }
function paint(){
  const d = window.devicePixelRatio || 1, k = view.k, cells = $('cC').checked && X, cm = cells && mode() === 'c'; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cv.width, cv.height);
  ctx.setTransform(k * d, 0, 0, k * d, -view.x * k * d, -view.y * k * d);
  for (const s of M.structures){ ctx.globalAlpha = sel && sel !== s.id ? (cm ? 0.04 : 0.08) : (cm ? 0.12 : cells ? 0.4 : 0.8); ctx.fillStyle = s.color; ctx.fill(paths[s.id], 'evenodd'); }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (cells){ const r = Math.max(1.3 * d, M.dot * k * d);
    if (cm){ // original clusters: all cells first (dimmed outside the selected structure / cluster), then the selected structure on top
      for (const c of CL){ ctx.globalAlpha = csel && csel !== c.id ? 0.06 : (sel ? 0.15 : 1); ctx.fillStyle = c.color; pts(byCl[c.id], d, r); }
      if (sel && byStCl[sel]) for (const [c, L] of byStCl[sel]){ ctx.globalAlpha = csel && csel !== c ? 0.15 : 1; ctx.fillStyle = clById[c] ? clById[c].color : '#cfcfcf'; pts(L, d, r); }
    } else { ctx.fillStyle = '#cfcfcf'; ctx.globalAlpha = sel ? 0.35 : 1; pts(bySt[0], d, r); for (const s of M.structures){ ctx.globalAlpha = sel && sel !== s.id ? 0.18 : 1; ctx.fillStyle = s.color; pts(bySt[s.id], d, r); } } }
  ctx.globalAlpha = 1;
  ctx.setTransform(k * d, 0, 0, k * d, -view.x * k * d, -view.y * k * d);
  if ($('cO').checked) for (const s of M.structures){ if (sel === s.id) continue; ctx.lineWidth = 0.8 / k; ctx.strokeStyle = sel ? 'rgba(120,120,120,.45)' : (cells ? 'rgba(255,255,255,.75)' : 'rgba(255,255,255,.95)'); ctx.stroke(paths[s.id]); }
  if (sel && paths[sel]){ // highlighted outline of the selected structure: drawn even when "Outlines" is off
    ctx.lineJoin = 'round'; ctx.lineWidth = 6 / k; ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.stroke(paths[sel]);
    ctx.lineWidth = 2.6 / k; ctx.strokeStyle = '#000'; ctx.stroke(paths[sel]); }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  labs = [];
  if ($('cL').checked){ const F = '700 ' + 12 * d + 'px "Segoe UI",Arial,sans-serif', lh = 14.5 * d; ctx.font = F; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const wrap = t => { if (ctx.measureText(t).width <= 175 * d) return [t]; const sp = []; for (let i = 0; i < t.length; i++) if (t[i] === ' ' || t[i] === '/') sp.push(i); if (!sp.length) return [t]; const m = sp.reduce((a, b) => Math.abs(b - t.length / 2) < Math.abs(a - t.length / 2) ? b : a); return [t.slice(0, m + 1).trim(), t.slice(m + 1).trim()]; };
    const inl = [], call = [], tl = (0 - view.x) * k * d, tr = (M.W - view.x) * k * d, mid = (tl + tr) / 2, wide = cv.width > 700 * d;
    for (const s of M.structures.slice().sort((p, q) => q.rad - p.rad)){ if (sel && sel !== s.id) continue; const px = (s.label[0] - view.x) * k * d, py = (s.label[1] - view.y) * k * d; if (px < 0 || py < 0 || px > cv.width || py > cv.height) continue;
      const t = 'S' + s.id + ' ' + s.short, w = ctx.measureText(t).width, rr = s.rad * k * d, fits = rr >= 0.9 * lh && w <= 3.2 * rr && !inl.some(q => Math.abs(q.x - px) < (q.w + w) / 2 + 6 * d && Math.abs(q.y - py) < lh);
      if (fits) inl.push({s, x: px, y: py, w, t}); else call.push({s, x: px, y: py, lines: wide ? wrap(t) : ['S' + s.id]}); }
    for (const q of inl){ ctx.textAlign = 'center'; ctx.lineWidth = 3.5 * d; ctx.strokeStyle = 'rgba(255,255,255,.92)'; ctx.strokeText(q.t, q.x, q.y); ctx.fillStyle = '#111'; ctx.fillText(q.t, q.x, q.y);
      labs.push({s: q.s.id, x0: (q.x - q.w / 2) / d - 3, x1: (q.x + q.w / 2) / d + 3, y0: (q.y - lh / 2) / d - 2, y1: (q.y + lh / 2) / d + 2}); }
    for (const side of [0, 1]){ const L = call.filter(q => (q.x >= mid ? 1 : 0) === side).sort((a, b) => a.y - b.y); if (!L.length) continue; let prev = -1e9;
      for (const q of L){ q.h = q.lines.length * lh + 7 * d; q.ly = q === L[0] ? q.y : Math.max(q.y, prev + q.h / 2); prev = q.ly + q.h / 2; }
      let over = prev - (cv.height - 30 * d); for (let i = L.length - 1; i >= 0 && over > 0; i--){ const q = L[i], lim = i === L.length - 1 ? cv.height - 30 * d - q.h / 2 : L[i + 1].ly - L[i + 1].h / 2 - q.h / 2; q.ly = Math.min(q.ly, lim); }
      for (const q of L){ q.ly = Math.max(q.ly, q.h / 2 + 6 * d); const c = q.s.tc, tw = Math.max(...q.lines.map(t => ctx.measureText(t).width)), ex = side ? Math.min(cv.width - tw - 10 * d, Math.max(tr + 18 * d, q.x + 30 * d)) : Math.max(tw + 10 * d, Math.min(tl - 18 * d, q.x - 30 * d)), ax = side ? ex - 7 * d : ex + 7 * d;
        ctx.lineWidth = 3.4 * d; ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.beginPath(); ctx.moveTo(ax, q.ly); ctx.lineTo(q.x, q.y); ctx.stroke(); ctx.lineWidth = 1.5 * d; ctx.strokeStyle = c; ctx.stroke();
        ctx.fillStyle = c; ctx.beginPath(); ctx.arc(q.x, q.y, 4 * d, 0, 6.3); ctx.fill(); ctx.lineWidth = 1.5 * d; ctx.strokeStyle = '#fff'; ctx.stroke();
        ctx.textAlign = side ? 'left' : 'right'; q.lines.forEach((t, i) => { const y = q.ly + (i - (q.lines.length - 1) / 2) * lh; ctx.lineWidth = 4 * d; ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.strokeText(t, ex, y); ctx.fillStyle = c; ctx.fillText(t, ex, y); });
        const bx0 = side ? ex : ex - tw, bx1 = side ? ex + tw : ex; labs.push({s: q.s.id, x0: bx0 / d - 3, x1: bx1 / d + 3, y0: (q.ly - q.h / 2) / d, y1: (q.ly + q.h / 2) / d});
        labs.push({s: q.s.id, x0: q.x / d - 6, x1: q.x / d + 6, y0: q.y / d - 6, y1: q.y / d + 6}); } } }
  const nice = [10, 20, 50, 100, 200, 500, 1000, 2000, 5000], L = nice.find(v => v * k >= 70) || 5000, bx = 20 * d, by = cv.height - 22 * d; ctx.fillStyle = '#111'; ctx.fillRect(bx, by, L * k * d, 3 * d); ctx.font = 12 * d + 'px "Segoe UI",Arial,sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'bottom'; ctx.fillText(L >= 1000 ? L / 1000 + ' mm' : L + ' µm', bx, by - 3 * d);
  ctx.textAlign = 'center'; ctx.fillStyle = '#888'; ctx.fillText('dorsal', (tlx() + trx()) / 2, Math.max(14 * d, (0 - view.y) * k * d - 4 * d));
  function tlx(){ return (0 - view.x) * k * d; } function trx(){ return (M.W - view.x) * k * d; }
  if (window.MBV_onpaint) window.MBV_onpaint(view);
}
function labelAt(cx, cy){ for (let i = labs.length - 1; i >= 0; i--){ const b = labs[i]; if (cx >= b.x0 && cx <= b.x1 && cy >= b.y0 && cy <= b.y1) return b.s; } return 0; }
let drag = null; const ptr = new Map();
cv.addEventListener('pointerdown', e => { ptr.set(e.pointerId, {x: e.clientX, y: e.clientY}); drag = {x: e.clientX, y: e.clientY, vx: view.x, vy: view.y, moved: false, pinch: ptr.size > 1 ? pd() : 0}; cv.setPointerCapture(e.pointerId); cv.classList.add('drag'); });
function pd(){ const a = [...ptr.values()]; return Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y); }
cv.addEventListener('pointermove', e => { if (!drag){ const r = cv.getBoundingClientRect(); cv.style.cursor = labelAt(e.clientX - r.left, e.clientY - r.top) ? 'pointer' : ''; return; } ptr.set(e.pointerId, {x: e.clientX, y: e.clientY});
  if (ptr.size > 1){ const dd = pd(), a = [...ptr.values()], r = cv.getBoundingClientRect(); if (drag.pinch) zoomAt((a[0].x + a[1].x) / 2 - r.left, (a[0].y + a[1].y) / 2 - r.top, dd / drag.pinch); drag.pinch = dd; drag.moved = true; return; }
  if (Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y) > 4) drag.moved = true; view.x = drag.vx - (e.clientX - drag.x) / view.k; view.y = drag.vy - (e.clientY - drag.y) / view.k; draw(); });
function up(e){ ptr.delete(e.pointerId); if (!drag) return; const was = drag; if (ptr.size === 0){ drag = null; cv.classList.remove('drag'); } else { const a = [...ptr.values()][0]; drag = {x: a.x, y: a.y, vx: view.x, vy: view.y, moved: true, pinch: 0}; }
  if (!was.moved && e.type === 'pointerup'){ const r = cv.getBoundingClientRect(), lb = labelAt(e.clientX - r.left, e.clientY - r.top); if (lb){ select(lb, true); return; }
    const x = (e.clientX - r.left) / view.k + view.x, y = (e.clientY - r.top) / view.k + view.y; ctx.setTransform(1, 0, 0, 1, 0, 0); const s = hit.find(s => ctx.isPointInPath(paths[s.id], x, y, 'evenodd')); if (s) select(s.id, true); else if (sel) select(sel, false); } }
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
cv.addEventListener('wheel', e => { e.preventDefault(); const r = cv.getBoundingClientRect(); zoomAt(e.clientX - r.left, e.clientY - r.top, Math.exp(-e.deltaY * 0.0015)); }, {passive: false});
window.addEventListener('resize', resize);
window.MBV = {select: id => { if (sel !== id) select(id, true); }, selected: () => sel, cells: () => (X ? X.length : 0), clusters: () => (C ? CL.length : 0), cluster: id => { if (csel !== id) selCluster(id); }, labels: () => labs.slice(), view: () => ({x: view.x, y: view.y, k: view.k}), setView: v => { view.x = v.x; view.y = v.y; view.k = v.k; draw(); }, resize: () => resize(), fit: () => fit()};
load().catch(e => { $('msg').textContent = 'Loading failed: ' + e; });
})();
