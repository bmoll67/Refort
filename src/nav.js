// ================= back buttons =================
// Every screen from the start of the game onwards has a way back to the one before it.
let NOTES_FROM = 'disc';
$('#discGo').addEventListener('click', () => { NOTES_FROM = 'disc'; });
$('#mLog').addEventListener('click', () => { NOTES_FROM = 'menu'; });
$('#notesBack').onclick = () => { AU.ui(); if (NOTES_FROM === 'menu') openMenu(); else { GAME.state = 'disc'; show('#disc'); } };
$('#resBack').onclick = () => { AU.ui(); openMenu(); };
/* backing out of the weapon picker undoes the run that was just set up, including any coins carried over */
$('#armsBack').onclick = () => {
  AU.ui();
  if (RUN && RUN.wave === 0) { save.runs = Math.max(0, save.runs - 1); persist(); }
  if (loadRun()) askResume(); else openMenu();
};
$('#helpBack').onclick = () => { AU.ui(); openArms(); };
$('#boonBack').onclick = () => { AU.ui(); if (RUN.skipW === RUN.wave) openReport(); else openTree('round'); }; // came by Skip: back to the report
$('#shopBack').onclick = () => { AU.ui(); if (RUN.devQM) { RUN.devQM = false; clearRun(); openMenu(); return; } if (RUN.skipW === RUN.wave) openReport(); else openTree('round'); };
$('#mBack').onclick = () => { $('#melon').classList.add('hide'); AU.ui(); if (!$('#mOk').classList.contains('hide')) return; /* left before rolling: the roll is not used up */ RUN.melonW = -1; $('#rMelon').disabled = false; };
if ($('#hVer')) $('#hVer').textContent = 'v' + VERSION;

/* ================= the move to 4.0 =================
   Shown on the main menu, and only to a player who was part-way through a run when 4.0 arrived (or who chose to finish that run first). */
function v4Gate() {
  if (!V4_GO || devSave()) return; const held = V4_HOLD || (V4_ASK && lsGet('refort.v4hold') === '1'), midrun = !!loadRun();
  const box = (title, body, btns) => { let e = document.getElementById('v4gate'); if (e) e.remove(); e = document.createElement('div'); e.id = 'v4gate'; e.style.cssText = 'position:fixed;inset:0;z-index:74;background:rgba(6,10,18,.86);display:flex;align-items:center;justify-content:center;padding:12px'; e.addEventListener('pointerdown', v => v.stopPropagation());
    e.innerHTML = `<div style="width:min(520px,95vw);max-height:92vh;overflow:auto;background:#101a2b;border:1px solid rgba(255,255,255,.18);border-radius:18px;padding:20px;color:#fff;font:500 14px/1.5 system-ui;text-align:center"><div style="font:700 12px system-ui;letter-spacing:.12em;text-transform:uppercase;color:#ffd65a">Refort 4.0</div><h2 style="margin:2px 0 10px;font:700 26px Georgia,serif">${title}</h2>${body}<div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:14px">${btns.map((b, i) => `<button class="${b[2] ? 'btn' : 'btn2'}" data-i="${i}" style="margin:0">${b[0]}</button>`).join('')}</div></div>`;
    document.body.appendChild(e); e.querySelectorAll('button').forEach(b => b.onclick = () => { try { AU.init(); AU.ui(); } catch (_) { } btns[+b.dataset.i][1](e); }); };
  const go = () => { clearRun(); lsSet('refort.v4seen', '1'); lsSet('refort.v4hold', null); location.reload(); };
  const note = '<p style="margin:8px 0 0;padding:9px 11px;border-radius:12px;background:rgba(255,214,90,.1);border:1px solid rgba(255,214,90,.4);text-align:left"><b>Achievements only count from new runs on 4.0.</b> Nothing from earlier runs is carried into them. Your skill points, your skill tree and your best wave are kept either way.</p>';
  if (held && !midrun) { box('Your run is over', '<p style="margin:0">That was the last run on the old version. 4.0 is ready for you, with seasons, weather, heroes, a far bigger skill tree and achievements.</p>' + note, [['Take me to 4.0', go, 1]]); return; }
  if (V4_ASK && !held && !v4Gate.asked) { v4Gate.asked = 1;
    box('Start fresh with more power?', `<p style="margin:0">4.0 has arrived while you are part-way through a run, on wave ${V4_MIDRUN}. It brings seasons, weather, heroes, a far bigger skill tree and twice the skill points from every run.</p><p style="margin:8px 0 0">You can start a new run on 4.0 now, which gives up the run in progress, or finish this run on the old version first. You will be moved to 4.0 when it ends.</p>` + note,
      [['Start fresh on 4.0', go, 1], ['Finish my run first', e => { lsSet('refort.v4seen', '1'); lsSet('refort.v4hold', '1'); e.remove(); v4Gate(); }]]); return; }
  if (held && midrun && !document.getElementById('mV4')) { const at = document.querySelector('#mTree'); if (!at) return; const b = document.createElement('button'); b.className = 'btn2'; b.id = 'mV4'; b.textContent = 'Move to 4.0 now'; at.parentNode.insertBefore(b, at);
    b.onclick = () => box('Move to 4.0 now?', '<p style="margin:0">This gives up the run you are finishing on the old version and starts you fresh on 4.0.</p>' + note, [['Start fresh on 4.0', go, 1], ['Keep playing my run', e => e.remove()]]); }
}
Object.assign(window.REFORT, { v4Gate });
setTimeout(() => { try { if (GAME.state === 'menu' || !RUN) v4Gate(); } catch (e) { } }, 400);
