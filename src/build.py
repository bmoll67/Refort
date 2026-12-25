import subprocess
try: subprocess.run(['python3','tools/lb_pull.py'],timeout=60,check=True)
except Exception as e: print('leaderboard pull skipped:', e)
import sys
s=open('src/shell.html').read()
js='\n'.join(open('src/'+f).read() for f in ['core.js','world.js','boats.js','ships2.js','stone.js','base.js','tiers.js','people.js','game.js','heli.js','air.js','casino.js','ushd.js','frog3d.js','usrel.js','arsenal.js','mael.js','guns.js','proj.js','fpv.js','fpv2.js','settings.js','multi.js','bug.js','lbdata.js','score.js','jetfly.js','jetgear.js','helifly.js','sea3.js','sub.js','navy.js','navyhd.js','harbour.js','cliff.js','unlock.js','crew.js','hd.js','season.js','weather.js','drops.js','kraken.js','v4kit.js','ice.js','breaker.js','cond.js','treekit.js','tree6.js','achv.js','dare.js','tips.js','guide.js','full.js','mist.js','net.js','sea6.js','hero.js','dragonmodel.js','dragonrig.js','dragonegg.js','dragonfire.js','dragonphys.js','dragon.js','cheats.js','pad.js','music.js','voicedata.js','voice.js','cockpit.js','nav.js'])
js="try{\n"+js+"\n}catch(err){console.error(err);const d=document.getElementById('loading')||document.body;d.textContent='Refort failed to start: '+err.message;}"
s=s.replace('/*GAME*/',js)
import os; os.makedirs('dist',exist_ok=True)
open('dist/index.html','w').write(s)
print(len(s))
