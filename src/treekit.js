/* ================= V4 (dev only until V4_LIVE): skill tree tools =================
   A search box and a filter for what you can afford. */
var TK = { q: '', afford: false, hits: [], at: -1, el: null };
function tkInit() {
  if (TK.el || !V4TREE) return; const host = $('#tree'); if (!host) return;
  const st = document.createElement('style'); st.textContent = '#tTools{position:absolute;left:16px;top:64px;z-index:5;display:flex;gap:6px;flex-wrap:wrap;align-items:center;max-width:min(560px,92vw)}#tTools input{width:170px;padding:7px 10px;border-radius:10px;border:1px solid rgba(255,255,255,.25);background:rgba(10,16,28,.85);color:#fff;font:600 13px system-ui}#tTools button{padding:7px 10px;border-radius:10px;border:1px solid rgba(255,255,255,.25);background:rgba(10,16,28,.85);color:#fff;font:600 12px system-ui;cursor:pointer}#tTools button.on{border-color:#ffd65a;color:#ffd65a}#tTools .cnt{font:600 12px system-ui;color:#cfd8e6}#tsvg.flt .nd{opacity:.16}#tsvg.flt .nd.hit{opacity:1}#tsvg .nd.hit circle,#tsvg .nd.hit path{stroke:#fff!important;stroke-width:4.5!important}@media (max-width:700px),(max-height:520px){#tTools{top:52px;left:8px}#tTools input{width:120px}}';
  document.head.appendChild(st);
  const e = TK.el = document.createElement('div'); e.id = 'tTools';
  e.innerHTML = '<input id="tkQ" type="search" placeholder="Search skills" autocomplete="off"><button id="tkNext" title="Jump to the next match">Next</button><button id="tkAff">Can afford</button><span class="cnt" id="tkCnt"></span>';
  host.appendChild(e);
  for (const x of [e]) for (const ev of ['pointerdown', 'wheel', 'click']) x.addEventListener(ev, v => v.stopPropagation());
  $('#tkQ').addEventListener('input', () => { TK.q = $('#tkQ').value.trim().toLowerCase(); TK.at = -1; tkMark(); });
  $('#tkQ').addEventListener('keydown', v => { v.stopPropagation(); if (v.key === 'Enter') tkNext(); });
  $('#tkNext').onclick = tkNext;
  $('#tkAff').onclick = () => { TK.afford = !TK.afford; TK.at = -1; tkMark(); };
}
/* which nodes match: the search words in the name, the description or the short label; and, with the filter on, only what can be bought right now */
function tkMark() {
  if (!TK.el) return; const svg = $('#tsvg'), on = !!(TK.q || TK.afford); TK.hits = [];
  if (on) for (const n of NODES) { if (TK.q && !((n.name + ' ' + n.txt + ' ' + (n.lbl || '') + ' ' + BR[n.br].n).toLowerCase().includes(TK.q))) continue; if (TK.afford && nodeState(n) !== 'buy') continue; TK.hits.push(n); }
  const set = new Set(TK.hits.map(n => n.id)); svg.classList.toggle('flt', on);
  svg.querySelectorAll('.nd').forEach(g => g.classList.toggle('hit', on && set.has(g.dataset.id)));
  $('#tkAff').classList.toggle('on', TK.afford); $('#tkCnt').textContent = on ? (TK.hits.length ? `${TK.at >= 0 ? TK.at + 1 + ' of ' : ''}${TK.hits.length} match${TK.hits.length === 1 ? '' : 'es'}` : 'No matches') : '';
}
function tkNext() { if (!TK.hits.length) return; TK.at = (TK.at + 1) % TK.hits.length; const n = TK.hits[TK.at]; TV.s = Math.max(TV.s, .55); TV.x = -n.p[0] * TV.s; TV.y = -n.p[1] * TV.s + 40; TV.sel = n.id; applyTV(); refreshTree(); }
Object.assign(window.REFORT, { TK, tkMark, tkNext });
