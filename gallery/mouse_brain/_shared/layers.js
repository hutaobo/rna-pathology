/* Right-hand panel of the mouse brain gallery pages: cortical layers (HistoSeg contours of the five groups of the Cell-GPS searcher tree)
   and a gene view of layer marker genes. Shares pan and zoom with the left panel (window.MBV of viewer.js).
   Data: window.MB.layers (layers, polys, anchors, genes) and <script id="blobL"> (gzip: uint8 layer per cell, then uint8 0..255
   per gene per cell; same cell order as "blob"). */
(function(){
const M = window.MB, LY = M.layers, $ = id => document.getElementById(id);
const st = document.createElement('style');
st.textContent = '#panes{flex:1;display:flex;min-width:0}#panes>#main{flex:1}#main2{flex:1;position:relative;min-width:0;border-left:1px solid var(--line)}' +
  '#main2.off{display:none}#lgh{position:absolute;left:12px;top:10px;background:rgba(255,255,255,.9);padding:3px 8px;border-radius:5px;font-size:12px;border:1px solid var(--line);pointer-events:none}' +
  '#lyg{display:flex;flex-direction:column;gap:1px}.gr{display:grid;grid-template-columns:64px 1fr 88px;gap:6px;align-items:center;padding:2px 4px;border-radius:4px;cursor:pointer;font-size:11.5px}' +
  '.gr:hover{background:#f0f0ee}.gr.sel{background:#eef5fb;font-weight:600}.gr i{font-style:italic}.gr .pk{color:var(--mut);font-size:10.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
  '.bars{display:flex;align-items:flex-end;gap:2px;height:16px}.bars span{flex:1;border-radius:1px 1px 0 0;min-height:1px}' +
  '@media (max-width:820px){#panes{flex-direction:column;flex:none}#panes>#main{height:60vh;flex:none}#main2{height:60vh;flex:none;border-left:none;border-top:1px solid var(--line)}}';
document.head.appendChild(st);
const cv = $('cv2'), ctx = cv.getContext('2d'), n = M.n, NG = LY.genes.length, lyById = {}; LY.layers.forEach(l => lyById[l.id] = l);
let X = null, Y = null, Lc = null, G = null, gsel = -1, lsel = 0, view = {x: 0, y: 0, k: 0.1}, raf = 0, hits = [];
const paths = {}; for (const p of LY.polys){ const pa = paths[p.l] || (paths[p.l] = new Path2D()); const r = p.r; pa.moveTo(r[0], r[1]); for (let i = 2; i < r.length; i += 2) pa.lineTo(r[i], r[i + 1]); pa.closePath(); }
// viridis, 9 stops
const VIR = ['#440154','#472d7b','#3b528b','#2c728e','#21918c','#28ae80','#5ec962','#addc30','#fde725'].map(h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16)));
const LUT = Array.from({length: 256}, (_, v) => { const t = v / 255 * 8, i = Math.min(7, Math.floor(t)), f = t - i, a = VIR[i], b = VIR[i + 1]; return 'rgb(' + a.map((c, j) => Math.round(c + (b[j] - c) * f)).join(',') + ')'; });
async function gunzip(t){ const b = atob(t), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
  return new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()); }
function esc(t){ return String(t).replace(/[&<>"]/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[ch]); }
function ui(){
  const rows = ['<div class="gr sel" data-g="-1"><b>Layers</b><div class="bars">' + LY.layers.map(l => '<span style="height:100%;background:' + l.color + '"></span>').join('') + '</div><span class="pk">cells by layer</span></div>'];
  LY.genes.forEach((g, i) => { const mx = Math.max(...g.mean) || 1;
    rows.push('<div class="gr" data-g="' + i + '" title="' + esc(g.g) + ': mean log1p(CP10k) by layer, from the pia inward: ' + g.mean.join(', ') + '; outside the layers: ' + g.out + '"><i>' + esc(g.g) + '</i><div class="bars">' +
      g.mean.map((v, j) => '<span style="height:' + Math.max(4, Math.round(v / mx * 100)) + '%;background:' + LY.layers[j].color + '"></span>').join('') + '</div><span class="pk">highest in ' + esc(g.peak) + '</span></div>'); });
  $('lyg').innerHTML = rows.join('');
  document.querySelectorAll('.gr').forEach(e => e.addEventListener('click', () => setGene(+e.dataset.g)));
  ['lyO', 'lyT'].forEach(i => $(i).onchange = draw);
  $('lyOn').onchange = () => { $('main2').classList.toggle('off', !$('lyOn').checked); window.MBV && MBV.resize(); resize(); };
}
function setGene(i){ gsel = i; document.querySelectorAll('.gr').forEach(e => e.classList.toggle('sel', +e.dataset.g === i));
  $('lgm').innerHTML = i < 0 ? 'cells coloured by layer' : 'gene <i>' + esc(LY.genes[i].g) + '</i> (viridis, 0 to 99th percentile)'; draw(); }
function resize(){ const r = cv.getBoundingClientRect(), d = window.devicePixelRatio || 1; cv.width = Math.round(r.width * d); cv.height = Math.round(r.height * d); draw(); }
function draw(){ if (raf) return; raf = requestAnimationFrame(() => { raf = 0; paint(); }); }
function paint(){
  const d = window.devicePixelRatio || 1, k = view.k, w = cv.width, h = cv.height; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h);
  hits = []; if (!X || !Lc) return;
  const r = Math.max(1.3 * d, M.dot * k * d), hr = r / 2, ox = view.x, oy = view.y, kd = k * d;
  const vis = j => { const px = (X[j] - ox) * kd, py = (Y[j] - oy) * kd; return px < -r || py < -r || px > w + r || py > h + r ? null : [px - hr, py - hr]; };
  if (gsel < 0){
    ctx.fillStyle = '#d9d9d9'; for (let j = 0; j < n; j++){ if (Lc[j]) continue; const p = vis(j); if (p) ctx.fillRect(p[0], p[1], r, r); }
    for (const l of LY.layers){ ctx.globalAlpha = lsel && lsel !== l.id ? 0.15 : 1; ctx.fillStyle = l.color; for (let j = 0; j < n; j++){ if (Lc[j] !== l.id) continue; const p = vis(j); if (p) ctx.fillRect(p[0], p[1], r, r); } }
  } else {
    const off = gsel * n; for (let v = 0; v < 256; v += 1){ /* draw by value so that high values end on top */ }
    const order = G.__ord || (G.__ord = {}); let ord = order[gsel];
    if (!ord){ const cnt = new Uint32Array(256); for (let j = 0; j < n; j++) cnt[G[off + j]]++; const st0 = new Uint32Array(256); for (let v = 1; v < 256; v++) st0[v] = st0[v - 1] + cnt[v - 1]; ord = new Uint32Array(n); for (let j = 0; j < n; j++) ord[st0[G[off + j]]++] = j; order[gsel] = ord; }
    let cur = -1; for (let q = 0; q < n; q++){ const j = ord[q], v = G[off + j]; if (v !== cur){ cur = v; ctx.fillStyle = v ? LUT[v] : '#e6e6e6'; ctx.globalAlpha = lsel && Lc[j] !== lsel ? 0.25 : 1; }
      if (lsel){ const a = Lc[j] !== lsel ? 0.25 : 1; if (ctx.globalAlpha !== a) ctx.globalAlpha = a; } const p = vis(j); if (p) ctx.fillRect(p[0], p[1], r, r); }
  }
  ctx.globalAlpha = 1;
  ctx.setTransform(kd, 0, 0, kd, -ox * kd, -oy * kd); ctx.lineJoin = 'round';
  if ($('lyO').checked) for (const l of LY.layers){ if (!paths[l.id]) continue; const on = !lsel || lsel === l.id;
    ctx.lineWidth = (on && lsel ? 4.2 : 2.6) / k; ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.globalAlpha = on ? 1 : 0.3; ctx.stroke(paths[l.id]);
    ctx.lineWidth = (on && lsel ? 2.6 : 1.5) / k; ctx.strokeStyle = gsel >= 0 ? '#111' : l.color; if (gsel >= 0 && on) ctx.strokeStyle = l.color; ctx.stroke(paths[l.id]); }
  ctx.globalAlpha = 1; ctx.setTransform(1, 0, 0, 1, 0, 0);
  if ($('lyT').checked){ // L labels: dot in the middle of each layer on one radial line of the lateral cortex, leader line to a label column on the right
    ctx.font = '700 ' + 13 * d + 'px "Segoe UI",Arial,sans-serif'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
    const pts = LY.anchors.map(a => [(a[0] - ox) * kd, (a[1] - oy) * kd]), right = (M.W - ox) * kd;
    const tx = Math.min(w - 96 * d, Math.max(right + 16 * d, Math.max(...pts.map(p => p[0])) + 40 * d)), lh = 19 * d;
    const ys = pts.map(p => p[1]); for (let i = 1; i < ys.length; i++) ys[i] = Math.max(ys[i], ys[i - 1] + lh);
    LY.layers.forEach((l, i) => { const p = pts[i], y = ys[i], on = !lsel || lsel === l.id; ctx.globalAlpha = on ? 1 : 0.35;
      ctx.lineWidth = 3.4 * d; ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(tx - 22 * d, y); ctx.lineTo(tx - 4 * d, y); ctx.stroke();
      ctx.lineWidth = 1.5 * d; ctx.strokeStyle = l.color; ctx.stroke();
      ctx.fillStyle = l.color; ctx.beginPath(); ctx.arc(p[0], p[1], 4 * d, 0, 6.3); ctx.fill(); ctx.lineWidth = 1.5 * d; ctx.strokeStyle = '#fff'; ctx.stroke();
      ctx.lineWidth = 4 * d; ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.strokeText(l.label, tx, y); ctx.fillStyle = l.color; ctx.fillText(l.label, tx, y);
      const tw = ctx.measureText(l.label).width; hits.push({l: l.id, x0: tx / d - 3, x1: (tx + tw) / d + 3, y0: y / d - 10, y1: y / d + 10}); });
    ctx.globalAlpha = 1; }
  if (gsel >= 0){ const bw = 120 * d, bh = 8 * d, bx = w - bw - 16 * d, by = h - 26 * d; for (let i = 0; i < bw; i++){ ctx.fillStyle = LUT[Math.round(i / (bw - 1) * 255)]; ctx.fillRect(bx + i, by, 1.5, bh); }
    ctx.fillStyle = '#333'; ctx.font = 11 * d + 'px "Segoe UI",Arial,sans-serif'; ctx.textBaseline = 'bottom'; ctx.textAlign = 'left'; ctx.fillText('0', bx, by - 2 * d); ctx.textAlign = 'right';
    ctx.fillText(LY.genes[gsel].max.toFixed(1) + ' log1p CP10k', bx + bw, by - 2 * d); }
}
function hitAt(cx, cy){ for (const b of hits) if (cx >= b.x0 && cx <= b.x1 && cy >= b.y0 && cy <= b.y1) return b.l; return 0; }
function selLayer(id){ lsel = lsel === id ? 0 : id; draw(); }
// pan and zoom: drive the left panel's view; the left panel calls back with every repaint
let drag = null;
cv.addEventListener('pointerdown', e => { const v = MBV.view(); drag = {x: e.clientX, y: e.clientY, vx: v.x, vy: v.y, moved: false}; cv.setPointerCapture(e.pointerId); cv.classList.add('drag'); });
cv.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); if (!drag){ cv.style.cursor = hitAt(e.clientX - r.left, e.clientY - r.top) ? 'pointer' : ''; return; }
  if (Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y) > 4) drag.moved = true; const v = MBV.view(); MBV.setView({x: drag.vx - (e.clientX - drag.x) / v.k, y: drag.vy - (e.clientY - drag.y) / v.k, k: v.k}); });
function up(e){ if (!drag) return; const was = drag; drag = null; cv.classList.remove('drag'); if (was.moved || e.type !== 'pointerup') return;
  const r = cv.getBoundingClientRect(), cx = e.clientX - r.left, cy = e.clientY - r.top, hl = hitAt(cx, cy); if (hl){ selLayer(hl); return; }
  const x = cx / view.k + view.x, y = cy / view.k + view.y; ctx.setTransform(1, 0, 0, 1, 0, 0); const l = LY.layers.find(l => paths[l.id] && ctx.isPointInPath(paths[l.id], x, y)); if (l) selLayer(l.id); else if (lsel) selLayer(lsel); }
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
cv.addEventListener('wheel', e => { e.preventDefault(); const r = cv.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top, v = MBV.view(), k2 = Math.max(0.01, Math.min(8, v.k * Math.exp(-e.deltaY * 0.0015)));
  MBV.setView({x: v.x + mx / v.k - mx / k2, y: v.y + my / v.k - my / k2, k: k2}); }, {passive: false});
window.MBV_onpaint = v => { view = {x: v.x, y: v.y, k: v.k}; draw(); };
window.addEventListener('resize', resize);
window.MBL = {gene: i => setGene(i), layer: id => { if (lsel !== id) selLayer(id); }, ready: () => !!X, hits: () => hits.slice()};
(async () => { ui(); resize(); if (window.MBV){ MBV.resize(); MBV.fit(); }
  const t = $('blob').textContent.trim(), buf = await gunzip(t), dv = new DataView(buf.buffer); X = new Float32Array(n); Y = new Float32Array(n);
  for (let i = 0; i < n; i++){ X[i] = dv.getUint16(2 * i, true) / M.Q; Y[i] = dv.getUint16(2 * n + 2 * i, true) / M.Q; }
  const b = await gunzip($('blobL').textContent.trim()); Lc = b.subarray(0, n); G = b.subarray(n, n + NG * n); setGene(-1); })().catch(e => { $('lgm').textContent = 'loading failed: ' + e; });
})();
