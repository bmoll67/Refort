// ================= skill tree (120 nodes) =================
const BR = [
  { n: 'Artillery', c: '#e0553b', s: ['gunDmg', .05, 'Heavy shot', 'main gun damage'], sk: ['crit', .06, 'Armour-piercing shells', '+6% critical hit chance'], a: ['blast', .08, 'Explosion size', 'explosion size'], ak: ['twin', 1, 'Twin shells', 'Your main gun fires two shells per volley'], b: ['reload', -.03, 'Drill crews', 'reload time'], bk: ['reload', -.15, 'Rapid loader', '-15% reload time'] },
  { n: 'Engineering', c: '#e6a83a', s: ['turDmg', .04, 'Machined rounds', 'turret damage'], sk: ['turRate', .2, 'Overclocked servos', '+20% turret fire rate'], a: ['turRate', .03, 'Oiled gears', 'turret fire rate'], ak: ['turCost', -.2, 'Stockpile', '-20% turret cost'], b: ['turRange', .04, 'Spotters', 'turret range'], bk: ['turRange', .15, 'Rangefinders', '+15% turret range'] },
  { n: 'Masonry', c: '#d8d1bf', s: ['hp', .05, 'Mortar and lime', 'Englishness'], sk: ['hp', .25, 'Bedrock foundations', '+25% Englishness'], a: ['regen', .25, 'Stonemasons', 'Englishness regained per second', 1], ak: ['repairWave', .25, 'Repair crews', 'Restore 25% Englishness after every wave'], b: ['landRed', .03, 'Shingle stakes', 'less damage from landings'], bk: ['landRed', .12, 'Tank traps', '12% less damage from landings'] },
  { n: 'Treasury', c: '#5cb872', s: ['coins', .05, 'Bounties', 'coins from sunk boats'], sk: ['interest', .08, 'War chest', 'Earn 8% interest on banked coins after each wave'], a: ['startCoins', 30, 'Seed money', 'starting coins', 1], ak: ['startTier', 1, 'Prefab outpost', 'Start every run with a Sandbag outpost'], b: ['price', -.025, 'Haggling', 'shop prices'], bk: ['price', -.1, 'Guild contracts', '-10% shop prices'] },
  { n: 'Seacraft', c: '#3aa9cc', s: ['slow', .02, 'Riptides', 'slower boats'], sk: ['boomFree', 1, 'Chain boom', 'Start every run with a level 1 boom'], a: ['mineDmg', .08, 'Mine casings', 'sea mine damage'], ak: ['startMines', 4, 'Minefield', 'Start every run with 4 sea mines'], b: ['bossDmg', .06, 'Harpoons', 'damage to motherships'], bk: ['bossDmg', .25, 'Giant killer', '+25% damage to motherships'] },
  { n: 'Fortune', c: '#a274dc', s: ['ptsMul', .05, 'Chroniclers', 'skill points earned'], sk: ['ptsBonus', 2, 'Legacy', '+2 skill points after every run played to the end, back to back with no restarts'], a: ['boonPot', .06, 'Blessings', 'perk strength'], ak: ['boonChoices', 1, 'Fourth option', 'Choose from 4 perks after each wave'], b: ['crit', .01, 'Fortune', 'critical hit chance'], bk: ['revive', 1, 'Second wind', 'Once per run, survive a fatal blow with 40% Englishness'] },
];
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];
const SHORT = { gunDmg: 'gun dmg', blast: 'explosion size', reload: 'reload', turDmg: 'turret dmg', turRate: 'turret rate', turRange: 'turret range', hp: 'Englishness', regen: 'regen/s', landRed: 'landing dmg', coins: 'coins', startCoins: 'start coins', price: 'prices', slow: 'boat speed', mineDmg: 'mine dmg', bossDmg: 'boss dmg', ptsMul: 'skill pts', boonPot: 'perk power', crit: 'crit' };
// Additional Support branch (7th vein)
BR.push({
  n: 'Support', c: '#a9d84a', custom: true, spread: 9, r0: 300, cc: ['#ff8a5c', '#ffd34d', '#c9e86a', '#ff6fb0'],
  chains: [
    [['supAirU', 1, 'Airstrike', 'Unlocks Airstrike: two jets carpet-bomb a strip of sea where you click. 1 use per round.', 'Airstrike'], ['supAir', 1, 'Airstrike reserves', '+1 Airstrike per round', '+1 use'], ['airDmg', .3, 'Heavier bombs', '+30% Airstrike damage', '+30% dmg'], ['supAir', 1, 'Second squadron', '+1 Airstrike per round', '+1 use']],
    [['supCruiseU', 1, 'Cruise missile', 'Unlocks Cruise missile: one enormous blast wherever you click. 1 use per round.', 'Cruise missile'], ['cruiseDmg', .3, 'Bunker busters', '+30% Cruise missile damage', '+30% dmg'], ['supCruise', 1, 'Missile silo', '+1 Cruise missile per round', '+1 use'], ['cruiseDmg', .4, 'Thermobaric warhead', '+40% Cruise missile damage', '+40% dmg']],
    [['supChopU', 1, 'Chopper gunner', 'Unlocks Chopper gunner: a gunship makes sweeping strafing runs with its minigun and rocket pods around where you click, for about 22 seconds. 1 use per round.', 'Chopper gunner'], ['chopDur', .4, 'Extra fuel', 'Chopper gunner stays 40% longer', '+40% time'], ['supChop', 1, 'Second chopper', '+1 Chopper gunner per round', '+1 use'], ['chopDmg', .4, 'Heavy miniguns', '+40% Chopper gunner damage', '+40% dmg']],
    [['supCarrierU', 1, 'Naval carrier strike', 'Unlocks Carrier strike: a line of 13 carrier jets sweeps in from the sea and carpet-bombs the area around your target, 10 bombs each. 1 use per round.', 'Carrier strike'], ['carrierJets', 2, 'Extra squadron', '+2 jets in each Carrier strike', '+2 jets'], ['supCarrier', 1, 'Second carrier', '+1 Carrier strike per round', '+1 use'], ['carrierJets', 3, 'Full air wing', '+3 jets in each Carrier strike', '+3 jets']],
  ],
});
// Main Weapons branch: weapon masteries and the unlockable main weapons
BR.push({
  n: 'Main Weapons', c: '#4fc3f7', custom: true, spread: 5.6, r0: 330, cc: ['#5ad1ff', '#4f7dff', '#d9964a', '#e8eef5', '#ffe066', '#3fd6a8', '#c08bff'],
  chains: [
    [['wRailU', 1, 'Railgun', 'Unlocks the Railgun main weapon: a charged slug that punches through every boat in a straight line.', 'Railgun'], ['railDmg', .3, 'Capacitor bank', '+30% Railgun damage', '+30% dmg'], ['railRel', -.15, 'Fast charge', '-15% Railgun reload time', '-15% reload'], ['railDmg', .4, 'Overcharge', '+40% Railgun damage', '+40% dmg'],
      /* Railgun mastery */ ['railWide', 1, 'Wide bore', 'The Railgun slug is 60% wider, so it clips boats either side of its line', 'Wider'], ['railArc', 1, 'Arc discharge', 'Every boat the slug hits throws an arc of lightning to the nearest other boat for 40% damage', 'Arcs'], ['railRel', -.2, 'Supercapacitors', '-20% Railgun reload time', '-20% reload'], ['railDmg', .35, 'Depleted slugs', '+35% Railgun damage', '+35% dmg'], ['railTwin', 1, 'Twin rails', 'The Railgun fires a second slug a moment after the first', 'Twin rails']],
    [['wWaterU', 1, 'Water cannon', 'Unlocks the Water cannon main weapon: a high-pressure jet that shoves boats back out to sea.', 'Water cannon'], ['waterPush', .4, 'Bigger pumps', '+40% Water cannon push', '+40% push'], ['waterDmg', .3, 'Grit in the tank', '+30% Water cannon damage', '+30% dmg'], ['waterPush', .5, 'Fire-boat pumps', '+50% Water cannon push', '+50% push'],
      /* Water cannon mastery */ ['waterDmg', .3, 'Pressure washer', '+30% Water cannon damage', '+30% dmg'], ['waterBlast', .4, 'Fan nozzle', '+40% Water cannon spray width', '+40% width'], ['waterSlow', 1, 'Waterlogged', 'Boats you spray slow down by 40% for 2 seconds', 'Slow'], ['waterPush', .5, 'Storm pumps', '+50% Water cannon push', '+50% push'], ['waterCap', 1, 'Capsize', 'Small boats under 25% health that you spray capsize and sink at once. Ships and bosses are too heavy', 'Capsize']],
    [['wTrebU', 1, 'Trebuchet', 'Unlocks the Trebuchet main weapon: lobs huge crates of tea and fish and chips in a sky-high arc with a massive blast.', 'Trebuchet'], ['trebDmg', .3, 'Heavier crates', '+30% Trebuchet damage', '+30% dmg'], ['trebBlast', .2, 'Exploding teapots', '+20% Trebuchet blast size', '+20% blast'], ['trebRel', -.15, 'Strong lads', '-15% Trebuchet reload time', '-15% reload'],
      /* Trebuchet mastery */ ['trebDmg', .3, 'Lead-lined crates', '+30% Trebuchet damage', '+30% dmg'], ['trebRel', -.2, 'Bigger counterweight', '-20% Trebuchet reload time', '-20% reload'], ['trebFire', 1, 'Hot chip fat', 'Crates splash burning chip fat on the water for 4 seconds that burns any boat inside', 'Chip fat'], ['trebSplit', 1, 'Mixed load', 'Each crate bursts into 4 smaller crates on impact, each doing 35% damage', 'Mixed load'], ['trebDouble', 1, 'Second arm', 'The Trebuchet throws a second crate straight after the first', '2 crates']],
    [['wHarpU', 1, 'Harpoon gun', 'Unlocks the Harpoon gun main weapon: spears the boat nearest your aim and drags it back out to sea.', 'Harpoon gun'], ['harpDmg', .3, 'Barbed heads', '+30% Harpoon damage', '+30% dmg'], ['harpTow', .5, 'Steam winch', 'Harpooned boats are dragged out 50% longer', '+50% tow'], ['harpDmg', .4, 'Explosive tips', '+40% Harpoon damage', '+40% dmg']],
    [['supGullU', 1, 'Gull squadron', 'Unlocks Gull squadron: a flock of trained gulls dive-bombs the boats nearest the shore. 1 use per round.', 'Gull squadron'], ['supGull', 1, 'Bigger flock', '+1 Gull squadron per round', '+1 use'], ['gullDmg', .4, 'Chip-fed gulls', '+40% Gull squadron damage', '+40% dmg'], ['supGull', 1, 'Whole colony', '+1 Gull squadron per round', '+1 use']],
    [['supSurgeU', 1, 'Channel surge', 'Unlocks Channel surge: a huge wave rolls out from the cliffs and pushes every boat back out to sea. 1 use per round.', 'Channel surge'], ['surgePush', .4, 'Spring tide', '+40% surge push', '+40% push'], ['supSurge', 1, 'Second surge', '+1 Channel surge per round', '+1 use'], ['surgeDmg', 1, 'Rogue wave', 'The surge also smashes the boats it hits', 'surge dmg']],
    [['teslaU', 1, 'Tesla tower', 'Unlocks the Tesla tower turret in the Quartermaster: lightning that jumps between nearby boats.', 'Tesla tower'], ['teslaDmg', .3, 'Bigger coils', '+30% Tesla tower damage', '+30% dmg'], ['teslaChain', 2, 'Forked lightning', 'Tesla lightning jumps to 2 more boats', '+2 jumps'], ['teslaDmg', .4, 'Storm cell', '+40% Tesla tower damage', '+40% dmg']],
  ],
});
// Weaponry branch (9th vein): a mastery chain for each of the four starting main weapons
BR.push({
  n: 'Weaponry', c: '#ff9e40', custom: true, spread: 9.5, r0: 380, cc: ['#ffb070', '#ffe27a', '#9fe07a', '#ff7a7a'], step: 110, names: ['Field gun mastery', 'Gatling mastery', 'Mortar mastery', 'Rocket mastery'],
  chains: [
    [['fieldDmg', .25, 'Heavy charges', '+25% Field gun damage', '+25% dmg'], ['fieldGuide', 1, 'Guided shells', 'Field gun shells steer onto the boat nearest your aim', 'Guided'], ['fieldDouble', 1, 'Double tap', 'The Field gun fires a second shell straight after the first', '2 shells'], ['fieldShrap', 1, 'Shrapnel jackets', 'Field gun shells burst into shrapnel that hits boats up to twice the blast radius away for 30% damage', 'Shrapnel'], ['fieldCluster', 1, 'Cluster rounds', 'Each Field gun shell scatters 4 bomblets on impact, each doing 35% damage', 'Cluster']],
    [['gatDmg', .25, 'Hot loads', '+25% Gatling damage', '+25% dmg'], ['gatRel', -.25, 'Spun-up motor', 'The Gatling fires 25% faster', '+25% rate'], ['gatInc', 1, 'Incendiary rounds', 'Gatling hits set boats on fire. They burn for 3 seconds', 'Fire'], ['gatRic', 1, 'Ricochets', 'Each Gatling hit has a 35% chance to bounce into another boat nearby', 'Ricochet'], ['gatExpl', 1, 'Explosive tracers', 'Every 5th Gatling round explodes for 3 times the damage in a small blast', 'Explosive']],
    [['mortDmg', .25, 'Heavy bombs', '+25% Mortar damage', '+25% dmg'], ['mortRel', -.2, 'Speed loader', 'The Mortar reloads 20% faster', '-20% reload'], ['mortNapalm', 1, 'Napalm fill', 'Mortar bombs leave a patch of burning fuel on the water for 4 seconds that burns any boat inside', 'Napalm'], ['mortSplit', 1, 'Triple tube', 'The Mortar fires 2 extra bombs either side of your aim, each doing 60% damage', '+2 bombs'], ['mortHome', 1, 'Laser-guided bombs', 'Mortar bombs steer onto the boats nearest your aim', 'Guided']],
    [['rockDmg', .25, 'Bigger warheads', '+25% Rocket damage', '+25% dmg'], ['rockExtra', 2, 'Six-pack', '+2 rockets in every salvo', '+2 rockets'], ['rockSeek', 1, 'Seeker heads', 'If a rocket\'s boat sinks first, it finds another boat instead of diving into the sea', 'Seekers'], ['rockBlast', .3, 'Thermobaric fill', '+30% Rocket blast size', '+30% blast'], ['rockExtra', 4, 'Swarm', '+4 more rockets in every salvo, for 10 in all', '+4 rockets']],
  ],
});
/* Main Weapons: the four starting guns' mastery chains move in beside the unlockable weapons, and the Harpoon gun is retired.
   Owned node ids follow a node's place in the tree, so old saves are mapped across once (harpoon nodes are refunded below). */
const TREE_MIG = {};
{
  const AR = BR.findIndex(b => b.n === 'Main Weapons'), WE = BR.findIndex(b => b.n === 'Weaponry');
  const A = BR[AR], W = BR[WE], keep = A.chains.map((ch, ci) => ({ ch, ci, cc: A.cc[ci] })).filter(o => o.ch[0][0] !== 'wHarpU');
  const chains = [], cc = [], names = [];
  W.chains.forEach((ch, ci) => { const ni = chains.length; ch.forEach((e, k) => TREE_MIG[WE + 'c' + ci + k] = AR + 'c' + ni + k); chains.push(ch); cc.push(W.cc[ci]); names.push(W.names[ci]); });
  /* Gull squadron, Channel surge and the Tesla tower are not main weapons: they join the Support slice with the other call-ins */
  const SU = BR.findIndex(b => b.n === 'Support'), S = BR[SU], toSup = new Set(['supGullU', 'supSurgeU', 'teslaU']);
  keep.forEach(o => {
    if (toSup.has(o.ch[0][0])) { const ni = S.chains.length; o.ch.forEach((e, k) => TREE_MIG[AR + 'c' + o.ci + k] = SU + 'c' + ni + k); S.chains.push(o.ch); S.cc.push(o.cc); return; }
    const ni = chains.length; o.ch.forEach((e, k) => TREE_MIG[AR + 'c' + o.ci + k] = AR + 'c' + ni + k); chains.push(o.ch); cc.push(o.cc); names.push(o.ch[0][4] + (o.ch.length > 6 ? ' mastery' : ''));
  });
  Object.assign(A, { chains, cc, names, step: 96, r0: 400, flat: true });
  BR.splice(WE, 1);
  const mig = id => TREE_MIG[id] || (id.startsWith(AR + 'c') ? 'gone:' + id : id);
  /* 2.37: the Torpedo support is retired. It was the third Support chain, so the chains after it move up one place.
     Its skills are handed back at the price paid. Saves from before the Harpoon change (treeV < 2) only hold the first
     five Support chains at this point, so they are shifted first and then mapped across as before. */
  const TORP_COST = [1, 2, 2, 3], torpRe = new RegExp('^' + SU + 'c(\\d)(\\d+)$');
  const sh = id => { const m = String(id).match(torpRe); if (!m) return id; const ci = +m[1]; return ci === 2 ? 'torp:' + m[2] : ci > 2 ? SU + 'c' + (ci - 1) + m[2] : id; };
  const tv = save.treeV | 0;
  if (tv < 3) {
    const paid0 = save.paid || {}, paid = {}; let back = 0;
    for (const id in paid0) { const n = sh(id); if (!n.startsWith('torp:')) paid[n] = paid0[id]; }
    let own = save.owned.map(sh); if (tv < 2) own = own.map(mig);
    save.owned.forEach(id => { const n = sh(id); if (n.startsWith('torp:')) back += paid0[id] != null ? paid0[id] : TORP_COST[+n.slice(5)] || 1; });
    save.owned = own.filter(id => !id.startsWith('torp:')); if (save.paid) save.paid = paid;
    if (back) save.points = (save.points | 0) + back;
    save.treeV = 3; try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) { }
    for (const key of ['refort.run.v1', 'refort.rez.v1']) try { const d = JSON.parse(localStorage.getItem(key)); if (d && d.owned) {
      d.owned = d.owned.map(sh); if (tv < 2) { d.owned = d.owned.map(mig); if (d.weapon === 'harp') d.weapon = 'field'; if (d.extra) d.extra = d.extra.filter(k => k !== 'harp'); }
      d.owned = d.owned.filter(id => !id.startsWith('torp:')); if (d.supLeft) delete d.supLeft.torp; localStorage.setItem(key, JSON.stringify(d)); } } catch (e) { }
  }
}
/* the Gull squadron's last upgrade: swap the gulls for armed quadcopter drones (added at the end of its chain so every older node keeps its id) */
{ const S = BR.find(b => b.n === 'Support'), ch = S && S.chains.find(c => c[0][0] === 'supGullU'); if (ch) ch.push(['gullQuad', 1, 'Quadcopter squadron', 'Swap the gulls for armed quadcopter drones: faster, and each carries a bigger charge (+60% damage)', 'Quadcopters']); }
/* Maelstrom (2.18): a whirlpool call-in, added to the end of the Support slice so every older node keeps its id */
{ const S = BR.find(b => b.n === 'Support'); S.chains.push([
  ['supMaelU', 1, 'Maelstrom', 'Unlocks Maelstrom: a whirlpool opens where you click and holds up to 3 boats in place, spinning them round and round for 8 seconds. 1 use per round.', 'Maelstrom'],
  ['maelSize', .35, 'Wider eye', '+35% Maelstrom size', '+35% size'],
  ['maelHold', 3, 'Hungry water', 'The Maelstrom holds 3 more boats', '+3 boats'],
  ['supMael', 1, 'Second whirlpool', '+1 Maelstrom per round', '+1 use'],
  ['maelDur', 6, 'Deep current', 'The Maelstrom lasts 6 seconds longer', '+6s'],
  ['maelDmg', 1, 'Undertow', 'Boats caught in the Maelstrom are battered for 8% of their health every second (bosses less)', 'Undertow'],
  ['maelHold', 6, 'Rip tide', 'The Maelstrom holds 6 more boats', '+6 boats'],
  ['maelDur', 8, 'Spring current', 'The Maelstrom lasts 8 seconds longer', '+8s'],
  ['maelAll', 1, 'Charybdis', 'The Maelstrom drags in every boat on the sea and holds them all for the full 30 seconds', 'Every boat']]);
  if (S.cc) S.cc.push('#3fc8d8'); }
/* V4 (dev only until V4_LIVE): the Kraken, at the end of the Support slice so every older node keeps its id */
if (typeof v4On === 'function' && v4On()) { const S = BR.find(b => b.n === 'Support'); S.chains.push([
  ['supKrakU', 1, 'Kraken', 'Unlocks the Kraken: it rises where you click, seizes up to 4 boats in its arms, lifts them out of the water and crushes them for 10 seconds. Bosses are held fast and squeezed. 1 use per round.', 'Kraken'],
  ['krakArms', 2, 'More arms', 'The Kraken holds 2 more boats at once', '+2 arms'],
  ['krakDmg', .4, 'Crushing grip', '+40% Kraken crush damage', '+40% dmg'],
  ['krakReach', .3, 'Long reach', 'The Kraken reaches 30% further', '+30% reach'],
  ['supKrak', 1, 'Second summoning', '+1 Kraken per round', '+1 use'],
  ['krakDur', 5, 'Deep hunger', 'The Kraken stays 5 seconds longer', '+5s'],
  ['krakInk', 1, 'Ink cloud', 'The water round the Kraken turns black with ink: every boat inside its reach crawls at half speed', 'Ink cloud'],
  ['krakArms', 2, 'All eight arms', 'The Kraken holds 2 more boats at once: all eight arms hunt', '+2 arms'],
  ['krakBoss', 1, 'Leviathan', 'Any boss the Kraken is holding that falls below half health is dragged straight to the bottom', 'Leviathan']]);
  if (S.cc) S.cc.push('#c0527a'); }
/* Aircraft: the jet's and the helicopter's own weapons (live since 2.0) */
const AIR_TREE = true;
if (AIR_TREE) BR.push({
  n: 'Aircraft', c: '#8fb0c8', custom: true, spread: 8.5, r0: 380, cc: ['#e8eef5', '#e0b84a', '#8cffa0', '#ff8a5c', '#7ad0ff'], names: ['Missiles', 'Bombs', 'Jet cannon', 'Rockets', 'Chain gun'],
  /* two airframe nodes nearest the centre; each one opens its own weapon chains */
  roots: [['jetU', 1, 'Jet', 'Fast-jet strike: opens the jet weapon skills (missiles, bombs and the nose cannon).', 'Jet', [0, 1, 2]], ['heliU', 1, 'Helicopter', 'Attack helicopter: opens the helicopter weapon skills (rocket pods and the chain gun).', 'Helicopter', [3, 4]]],
  chains: [
    [['jMslU', 1, 'Guided missiles', 'Unlocks guided missiles for the jet: each one locks onto the boat nearest your gunsight. 4 per sortie.', 'Missiles'], ['jMslN', 2, 'Extra rails', '+2 missiles per sortie', '+2 missiles'], ['jMslDmg', .3, 'Bigger warheads', '+30% missile damage', '+30% dmg'], ['jMslN', 2, 'Wingtip launchers', '+2 more missiles per sortie', '+2 missiles']],
    [['jBombU', 1, 'Iron bombs', "Unlocks free-fall bombs for the jet: they carry the jet's speed, so release early. A yellow diamond shows where they will land. 4 per sortie.", 'Bombs'], ['jBombN', 2, 'Extra racks', '+2 bombs per sortie', '+2 bombs'], ['jBombBlast', .3, 'Heavier fill', '+30% bomb blast size', '+30% blast'], ['jBombCl', 1, 'Cluster bombs', 'Bombs burst into 6 bomblets just above the target', 'Cluster']],
    [['jGunDmg', .25, 'Heavy rounds', '+25% jet cannon damage', '+25% dmg'], ['jGunRate', .25, 'Faster gun', '+25% jet cannon fire rate', '+25% rate'], ['jGunDmg', .35, 'Armour piercing', '+35% jet cannon damage', '+35% dmg']],
    [['jRktU', 1, 'Rocket pods', 'Unlocks rocket pods for the jet: each press ripples 6 unguided rockets down the gunsight. 3 ripples per sortie.', 'Rockets'], ['jRktN', 1, 'Reload pods', '+1 ripple per sortie', '+1 ripple'], ['jRktDmg', .3, 'HE warheads', '+30% rocket damage', '+30% dmg'], ['jRktN', 2, 'Twin pods', '+2 ripples per sortie', '+2 ripples']],
    [['hGunDmg', .25, 'Heavy chain-gun rounds', '+25% helicopter chain gun damage', '+25% dmg'], ['hGunRate', .25, 'Faster chain gun', '+25% chain gun fire rate', '+25% rate'], ['hGunDmg', .35, 'Explosive rounds', '+35% chain gun damage', '+35% dmg']],
  ],
});
/* dev: the Navy fork, the attack boat's weapons for its mounts (built only in dev mode, so the normal tree keeps its layout) */
const NAVY_TREE = true; /* V3: the Navy branch is in everyone's tree, locked until wave 15 is cleared */
if (NAVY_TREE) BR.push({
  n: 'Navy', c: '#6f8fb4', custom: true, spread: 8.5, r0: 380, cc: ['#c8d4e0', '#ffc070', '#9ab0c8', '#7ad0ff', '#ff8a5c'], names: ['Main gun', 'Autocannon', 'Naval gun', 'Torpedoes', 'Missiles'],
  roots: [['navU', 1, 'Attack boat', 'The attack boat: opens the naval weapon skills. Fit the weapons to its blank mounts in the Harbour master.', 'Attack boat', [0, 1, 2, 3, 4]]],
  chains: [
    [['nDeckDmg', .25, 'Heavier shells', '+25% main gun damage on the attack boat', '+25% dmg'], ['nDeckRate', .25, 'Fast loader', '+25% main gun rate of fire', '+25% rate'], ['nDeckDmg', .35, 'High-explosive rounds', '+35% main gun damage', '+35% dmg']],
    [['nAcU', 1, 'Twin autocannon', 'Unlocks the twin 30 mm autocannon for the attack boat\'s mounts: fast tracer rounds.', 'Autocannon'], ['nAcDmg', .3, 'Armour-piercing belts', '+30% autocannon damage', '+30% dmg'], ['nAcRate', .3, 'Faster feed', '+30% autocannon rate of fire', '+30% rate']],
    [['nGunU', 1, 'Naval gun mount', 'Unlocks a stealth-shielded naval gun for the mounts: slow, heavy shells with a big blast.', 'Naval gun'], ['nGunDmg', .3, 'Heavier charge', '+30% naval gun damage', '+30% dmg'], ['nGunBlast', .3, 'Bursting shells', '+30% naval gun blast', '+30% blast']],
    [['nTorpU', 1, 'Torpedo tubes', 'Unlocks triple torpedo tubes for the mounts: torpedoes run along the surface to your aim point.', 'Torpedoes'], ['nTorpDmg', .35, 'Heavy warheads', '+35% torpedo damage', '+35% dmg'], ['nTorpRel', .25, 'Quick reload', '+25% torpedo reload speed', '+25% reload']],
    [['nMslU', 1, 'Anti-ship missiles', 'Unlocks quad missile canisters for the mounts: they climb, cruise and dive onto your aim point.', 'Missiles'], ['nMslDmg', .35, 'Bigger warheads', '+35% missile damage', '+35% dmg'], ['nMslRel', .25, 'Ready racks', '+25% missile reload speed', '+25% reload']],
  ],
});
/* V4 (dev only until V4_LIVE): two more slices, pushed last so every older node keeps its id.
   Wonders: three new turrets and three new call-ins. Elements: the weather, the ice, salvage, your hero and the night. */
if (typeof v4On === 'function' && v4On()) {
  BR.push({ n: 'Wonders', c: '#7fd4e8', custom: true, spread: 8.5, r0: 380, cc: ['#a8ecff', '#ffb04a', '#c9a878', '#d8f4ff', '#e0c060', '#ff7a5c'], names: ['Frost tower', 'Sun lance', 'Great ballista', 'Flash freeze', 'Longbow volley', 'Sky lance'],
    chains: [
      [['frostTU', 1, 'Frost tower', 'Unlocks the Frost tower turret in the Quartermaster: a jet of freezing mist that chills a boat and the boats beside it, slowing them by 45%.', 'Frost tower'], ['frostTSlow', .15, 'Deeper cold', 'Chilled boats are slowed a further 15%', '+15% slow'], ['frostTDmg', .5, 'Ice shards', '+50% Frost tower damage', '+50% dmg'], ['frostTBrittle', .2, 'Brittle hulls', 'Chilled and frozen boats take 20% more damage from everything', '+20% dmg taken']],
      [['laserTU', 1, 'Sun lance', 'Unlocks the Sun lance turret: a mirror tower whose beam burns hotter the longer it holds one boat. Slow to start, deadly on bosses.', 'Sun lance'], ['laserTDmg', .3, 'Polished mirrors', '+30% Sun lance damage', '+30% dmg'], ['laserTRamp', .5, 'Focusing lens', 'The beam heats up 50% faster', '+50% heat-up'], ['laserTSplit', 1, 'Prism', 'The beam splits: a second boat near the first is burned at half strength', 'Split beam']],
      [['ballTU', 1, 'Great ballista', 'Unlocks the Great ballista turret: a huge bolt that goes straight through the first boat and on into the ones behind it.', 'Great ballista'], ['ballTPierce', 2, 'Barbed heads', 'Bolts pierce 2 more boats', '+2 pierce'], ['ballTDmg', .35, 'Torsion springs', '+35% Great ballista damage', '+35% dmg'], ['ballTFire', 1, 'Fire bolts', 'Every boat a bolt passes through is set alight', 'Fire bolts']],
      [['supFrostU', 1, 'Flash freeze', 'Unlocks Flash freeze: the whole sea freezes solid, spreading out from where you click. Every boat on it is stuck fast for 8 seconds. 1 use per round.', 'Flash freeze'], ['frostDur', 4, 'Long winter', 'Flash freeze lasts 4 seconds longer', '+4s'], ['supFrost', 1, 'Second frost', '+1 Flash freeze per round', '+1 use'], ['frostShatter', 1, 'Shatter', 'A boat sunk while frozen bursts into ice shards that hurt the boats around it', 'Shatter']],
      [['supBowU', 1, 'Longbow volley', 'Unlocks Longbow volley: the archers of England loose from the cliffs and arrows rain on a wide circle for 3 seconds. 1 use per round.', 'Longbow volley'], ['bowDmg', .4, 'Bodkin points', '+40% Longbow volley damage', '+40% dmg'], ['supBow', 1, 'Second rank', '+1 Longbow volley per round', '+1 use'], ['bowFire', 1, 'Fire arrows', 'The arrows are alight: boats they hit burn', 'Fire arrows']],
      [['supLanceU', 1, 'Sky lance', 'Unlocks the Sky lance: a column of light comes down where you click and sweeps out to sea, burning everything it crosses. 1 use per round.', 'Sky lance'], ['lanceDmg', .4, 'Brighter star', '+40% Sky lance damage', '+40% dmg'], ['supLance', 1, 'Second pass', '+1 Sky lance per round', '+1 use'], ['lanceLen', .5, 'Long sweep', 'The Sky lance sweeps 50% further', '+50% sweep']],
    ] });
  BR.push({ n: 'Elements', c: '#c9a0ff', custom: true, spread: 8.5, r0: 380, cc: ['#8fd0ff', '#d8f0ff', '#ffd24a', '#ff9a5c', '#9aa8ff'], names: ['Weatherwise', 'Icebreaker', 'Salvage', 'Heroics', 'Night watch'],
    chains: [
      [['wxGood', .25, 'Fair-weather friend', 'Weather in your favour hits 25% harder: hotter heatwaves, stronger lightning', '+25% good weather'], ['wxBad', .3, 'Foul-weather gear', 'Fog, blizzards and following winds cost you 30% less', '-30% bad weather'], ['wxGood', .35, 'Storm glass', 'Weather in your favour hits a further 35% harder', '+35% good weather'], ['wxBad', .4, 'Lighthouse keepers', 'Bad weather costs you a further 40% less', '-40% bad weather']],
      [['bergDmg', .5, 'Growlers', 'Icebergs do 50% more damage to the boats that hit them', '+50% ice dmg'], ['bergN', 4, 'Pack ice', '4 more icebergs drift in each winter wave', '+4 icebergs'], ['bergDmg', .75, 'Blue ice', 'Icebergs do a further 75% more damage', '+75% ice dmg']],
      [['dropLife', 8, 'Cork floats', 'Drop crates stay afloat 8 seconds longer', '+8s afloat'], ['dropMore', 1, 'Loose lashings', 'Cargo ships spill 1 more container', '+1 container'], ['dropBoss', 1, 'Prize crews', 'Every boss drops 1 more crate', '+1 boss crate'], ['dropPts', 1, 'Treasure maps', 'Skill point crates hold 1 more point', '+1 point']],
      [['heroCd', .15, 'Drilled', 'Your hero\'s ability recharges 15% faster', '+15% recharge'], ['heroPow', .25, 'Renowned', 'Your hero\'s ability is 25% stronger', '+25% power'], ['heroCd', .2, 'Veteran', 'Your hero\'s ability recharges a further 20% faster', '+20% recharge'], ['heroTwo', 1, 'Legend', 'Your hero\'s ability holds two charges', '2 charges']],
      [['nightDmg', .1, 'Lamplighters', '+10% damage from everything after dark', '+10% night dmg'], ['nightCoins', .15, 'Smugglers\' hours', '+15% coins from boats sunk after dark', '+15% night coins'], ['nightDmg', .15, 'Owl eyes', 'A further +15% damage after dark', '+15% night dmg']],
    ] });
  /* ---- V4 tiers 4 to 6: every slice grows outward. Plain steps first, then a fork where you may take only one of two skills
     (marked 'L' and 'R'), and a capstone on each of the six classic slices that needs both of its keystones as well. New entries are
     added to the END of each line, so every older node keeps its id. ---- */
  const X = (n, o) => Object.assign(BR.find(b => b.n === n), o);
  X('Artillery', {
    xs: [['gunDmg', .12, 'Proof charges', '+12% main gun damage', '+12% gun dmg', 5], ['crit', .05, 'Gunnery school', '+5% critical hit chance', '+5% crit', 6], ['siege', 1, 'Siege shell', 'Every 8th explosion from your main gun is a siege shell: three times the damage and a 60% bigger blast', 'Siege shell', 8], ['artCap', 1, 'Royal Ordnance', 'Every main gun explosion is followed half a second later by a second blast in the same place for half the damage', 'Royal Ordnance', 25]],
    xa: [['blast', .15, 'Bigger bursters', '+15% explosion size', '+15% explosion size', 5], ['frostShell', 1, 'Frost shells', 'Main gun explosions leave a patch of freezing water for 4 seconds. Boats that cross it are chilled and slowed', 'Frost shells', 10], ['tarShell', 1, 'Tar shells', 'Main gun explosions leave a tar slick for 8 seconds. Tarred boats are 30% slower, and any fire sets the whole slick alight', 'Tar shells', 10]],
    xb: [['reload', -.05, 'Powder monkeys', '-5% reload time', '-5% reload', 5], ['heavyGun', 1, 'Heavy barrel', '+30% main gun damage, but +10% reload time', 'Heavy barrel', 10], ['quickGun', 1, 'Light barrel', '-20% reload time, but 10% less main gun damage', 'Light barrel', 10]] });
  X('Engineering', {
    xs: [['turDmg', .1, 'Tungsten cores', '+10% turret damage', '+10% turret dmg', 5], ['turWave', 1, 'Seasoned crews', 'Turrets do 1% more damage for every wave you have survived this run, up to +30%', 'Seasoned crews', 6], ['turTwin', .15, 'Ready rounds', 'Every turret shot has a 15% chance to be followed at once by a second shot', '15% double shots', 8], ['engCap', 1, 'Crossfire', 'A boat hit by three different kinds of turret within 2 seconds takes a bonus hit for 8% of its health (2% for bosses)', 'Crossfire', 25]],
    xa: [['turRate', .08, 'Quick-change barrels', '+8% turret fire rate', '+8% turret rate', 5], ['mgMark', 1, 'Tracer belts', 'Machine gun turrets mark the boats they hit. A marked boat takes 20% more damage from everything for 3 seconds', 'Tracer belts', 10], ['mgInc', 1, 'Incendiary belts', 'Every machine gun turret hit has a 25% chance to set the boat alight for 3 seconds', 'Incendiary belts', 10]],
    xb: [['turRange', .08, 'Range tables', '+8% turret range', '+8% turret range', 5], ['canSkip', 1, 'Skipping shot', 'When a cannon turret shell sinks a boat, a second shell skips on to the nearest boat within 30 m for 60% of the damage', 'Skipping shot', 10], ['canGrape', .5, 'Grapeshot', 'Cannon turret shells burst 50% wider', '+50% cannon blast', 10]] });
  X('Masonry', {
    xs: [['hp', .15, 'Buttresses', '+15% Englishness', '+15% Englishness', 5], ['seaWall', 2, 'Sea wall', 'The first 2 boats to land in each wave do no damage', 'Sea wall', 6], ['lastStand', 1, 'Last stand', 'While Englishness is below 30%, your main gun reloads 30% faster and your turrets fire 30% faster', 'Last stand', 8], ['masCap', 1, 'Bastion', 'No single landing can take more than 10% of your maximum Englishness', 'Bastion', 25]],
    xa: [['regen', 1, 'Master masons', '+1 Englishness regained per second', '+1 regen/s', 5], ['oil', 1, 'Boiling oil', 'Boats within 25 m of the shore are scalded for 5% of their health every second (1% for bosses)', 'Boiling oil', 10], ['breakwater', 1, 'Breakwater', 'Boats within 40 m of the shore are slowed by 35%', 'Breakwater', 10]],
    xb: [['landRed', .05, 'Dragon\'s teeth', '5% less damage from landings', '-5% landing dmg', 5], ['insure', 40, 'Insurance', 'Every boat that lands pays you 40 coins', '+40 coins per landing', 10], ['venge', 1, 'Vengeance', 'Every boat that lands makes all your weapons do 5% more damage for the rest of the wave, up to +30%', 'Vengeance', 10]] });
  X('Treasury', {
    xs: [['coins', .1, 'Prize courts', '+10% coins from sunk boats', '+10% coins', 5], ['goldHour', 1, 'Golden hour', 'One boat in every wave is gilded and pays five times its bounty', 'Golden hour', 6], ['chainKeep', .5, 'Long memory', 'You have 50% longer between kills to keep a kill chain going', '+50% chain time', 8], ['treCap', 1, 'Crown estate', '+1% coins from sunk boats for every 200 coins you are holding, up to +50%', 'Crown estate', 25]],
    xa: [['startCoins', 150, 'Deep pockets', '+150 starting coins', '+150 start coins', 5], ['interest', .04, 'Compound interest', 'Earn a further 4% interest on banked coins after each wave', '+4% interest', 10], ['startCoins', 250, 'Royal charter', '+250 starting coins', '+250 start coins', 10]],
    xb: [['price', -.04, 'Bulk orders', '-4% shop prices', '-4% prices', 5], ['price', -.08, 'Royal warrant', '-8% shop prices', '-8% prices', 10], ['turCost', -.12, 'Surplus stores', '-12% turret cost', '-12% turret cost', 10]] });
  X('Seacraft', {
    xs: [['slow', .04, 'Cross currents', '4% slower boats', '-4% boat speed', 5], ['mineLay', 1, 'Mine tender', 'One extra sea mine is laid at the start of every wave', '+1 mine each wave', 6], ['mineDmg', .25, 'Naval mines', '+25% sea mine damage', '+25% mine dmg', 8], ['seaCap', 1, 'Sandbars', 'Every boss, from motherships to cargo ships, runs aground for 5 seconds the first time it comes within 120 m of the shore', 'Sandbars', 25]],
    xa: [['mineDmg', .2, 'Bigger charges', '+20% sea mine damage', '+20% mine dmg', 5], ['mineFrost', 1, 'Frost mines', 'A sea mine that goes off freezes every boat within 14 m solid for 3 seconds (1 second for bosses)', 'Frost mines', 10], ['mineFire', 1, 'Fire mines', 'A sea mine that goes off leaves the water burning for 6 seconds', 'Fire mines', 10]],
    xb: [['bossDmg', .1, 'Whalers', '+10% damage to motherships', '+10% boss dmg', 5], ['bossSlow', .15, 'Sea anchors', 'Bosses move 15% slower', '-15% boss speed', 10], ['shipDmg', .25, 'Ship breakers', '+25% damage to trawlers, cargo ships and coastguard cutters', '+25% ship dmg', 10]] });
  X('Fortune', {
    xs: [['ptsMul', .1, 'Royal historians', '+10% skill points earned', '+10% skill pts', 5], ['cleanMax', 1, 'Spotless', 'A wave with no landings always pays the full 2 skill points', 'Spotless', 6], ['boonPot', .1, 'Benediction', '+10% perk strength', '+10% perk power', 8], ['forCap', 3, 'Jubilee', 'Every 10th wave you clear pays 3 extra skill points', 'Jubilee', 25]],
    xa: [['boonPot', .08, 'Good omens', '+8% perk strength', '+8% perk power', 5], ['crit', .05, 'Lucky charm', '+5% critical hit chance', '+5% crit', 10], ['ptsMul', .15, 'Court poets', '+15% skill points earned', '+15% skill pts', 10]],
    xb: [['crit', .03, 'Rabbit\'s foot', '+3% critical hit chance', '+3% crit', 5], ['reviveHp', .4, 'Iron will', 'Second wind brings you back with 80% Englishness instead of 40%', 'Second wind 80%', 10], ['reviveBlast', 1, 'Wrath', 'When Second wind saves you, every boat on the sea loses half its health (10% for bosses)', 'Wrath', 10]] });
  /* the chain slices: steps go on the end of the chain that starts with the named skill; 'L' and 'R' mark the two sides of a fork */
  const add = (first, ...es) => { for (const b of BR) if (b.chains) { const ch = b.chains.find(c => c[0][0] === first); if (ch) { ch.push(...es); return; } } };
  add('supAirU', ['airDmg', .4, 'Blockbusters', '+40% Airstrike damage', '+40% dmg']);
  add('supCruiseU', ['supCruise', 1, 'Second silo', '+1 Cruise missile per round', '+1 use']);
  add('supChopU', ['chopDur', .4, 'Drop tanks', 'Chopper gunner stays a further 40% longer', '+40% time']);
  add('supCarrierU', ['supCarrier', 1, 'Third carrier', '+1 Carrier strike per round', '+1 use']);
  add('supGullU', ['gullDmg', .5, 'Heavier payloads', '+50% Gull squadron damage', '+50% dmg']);
  add('supSurgeU', ['surgePush', .5, 'King tide', '+50% surge push', '+50% push']);
  add('teslaU', ['teslaShock', 1, 'Overload', 'Boats struck by Tesla lightning are shocked: 25% slower for 2 seconds', 'Overload'], ['stormRock', 1, 'Storm rockets', 'Rocket turret rockets throw Tesla lightning at every boat they fly over on the way to their target, for 35% of the rocket\'s damage', 'Storm rockets'], ['stormArc', .5, 'Thunderheads', '+50% Storm rocket lightning damage', '+50% arc dmg']);
  add('fieldDmg', ['fieldDmg', .3, 'Supercharge', '+30% Field gun damage', '+30% dmg'], ['fieldArc', 1, 'Arc shells', 'Field gun shells shock every boat in the blast, and lightning jumps from each to one more boat within 18 m for 40% of the damage', 'Arc shells']);
  add('gatDmg', ['gatDmg', .3, 'Tungsten rounds', '+30% Gatling damage', '+30% dmg'], ['gatMark', 1, 'Tracer rounds', 'Gatling hits mark boats. A marked boat takes 20% more damage from everything for 3 seconds', 'Tracer rounds']);
  add('mortDmg', ['mortDmg', .3, 'Blockbuster bombs', '+30% Mortar damage', '+30% dmg'], ['mortCryo', 1, 'Cryo bombs', 'Mortar bombs freeze every boat in the blast solid for 2 seconds (half a second for bosses)', 'Cryo bombs']);
  add('rockDmg', ['rockDmg', .3, 'Shaped charges', '+30% Rocket damage', '+30% dmg'], ['rockStorm', 1, 'Storm salvo', 'Your rockets throw lightning at every boat they fly over on the way to their target, for 35% of the rocket\'s damage', 'Storm salvo']);
  add('jMslU', ['jMslDmg', .4, 'Tandem warheads', '+40% missile damage', '+40% dmg']);
  add('jBombU', ['jBombN', 2, 'Bomb bay', '+2 more bombs per sortie', '+2 bombs']);
  add('jGunDmg', ['jGunRate', .3, 'Rotary cannon', '+30% jet cannon fire rate', '+30% rate']);
  add('jRktU', ['jRktDmg', .4, 'Armour-piercing rockets', '+40% rocket damage', '+40% dmg']);
  add('hGunDmg', ['hGunRate', .3, 'Linkless feed', '+30% chain gun fire rate', '+30% rate']);
  add('nDeckDmg', ['nDeckDmg', .4, 'Sabot rounds', '+40% main gun damage on the attack boat', '+40% dmg']);
  add('nAcU', ['nAcDmg', .4, 'Tungsten belts', '+40% autocannon damage', '+40% dmg']);
  add('nGunU', ['nGunDmg', .4, 'Heavy shells', '+40% naval gun damage', '+40% dmg']);
  add('nTorpU', ['nTorpDmg', .4, 'Bigger torpedoes', '+40% torpedo damage', '+40% dmg']);
  add('nMslU', ['nMslDmg', .4, 'Sea skimmers', '+40% missile damage', '+40% dmg']);
  add('frostTU', ['frostBliz', 1, 'Blizzard', 'The Frost tower\'s mist spreads twice as wide, chilling every boat within 14 m of its target', 'Blizzard', 'L'], ['frostLance', 1, 'Ice lance', 'Every 4th Frost tower shot freezes its target solid for 2 seconds (half a second for bosses)', 'Ice lance', 'R']);
  add('laserTU', ['laserBurn', 1, 'Burning glass', 'Boats the Sun lance touches catch fire and burn for 3 seconds after the beam moves on', 'Burning glass', 'L'], ['laserKeep', 1, 'Steady hand', 'The Sun lance keeps half its heat when it changes target', 'Steady hand', 'R']);
  add('ballTU', ['ballHarp', 1, 'Harpoon line', 'The first boat a bolt hits is dragged 12 m back out to sea (bosses are too heavy)', 'Harpoon line', 'L'], ['ballScorp', 1, 'Scorpion', 'The Great ballista fires 40% faster, with 15% less damage', 'Scorpion', 'R']);
  add('supFrostU', ['frostDur', 4, 'Deep winter', 'Flash freeze lasts a further 4 seconds', '+4s']);
  add('supBowU', ['bowDmg', .5, 'Yew war bows', '+50% Longbow volley damage', '+50% dmg']);
  add('supLanceU', ['lanceDmg', .5, 'Noon sun', '+50% Sky lance damage', '+50% dmg']);
  add('wxGood', ['wxGood', .4, 'Weather witch', 'Weather in your favour hits a further 40% harder', '+40% good weather']);
  add('bergDmg', ['bergN', 4, 'Ice field', '4 more icebergs drift in each winter wave', '+4 icebergs']);
  add('dropLife', ['dropLife', 8, 'Marker buoys', 'Drop crates stay afloat a further 8 seconds', '+8s afloat']);
  add('heroCd', ['heroPow', .35, 'Fabled', 'Your hero\'s ability is a further 35% stronger', '+35% power']);
  add('nightDmg', ['nightCoins', .2, 'Moonlighters', 'A further +20% coins from boats sunk after dark', '+20% night coins']);
  /* Alchemy: what happens when two conditions meet on the same boat. Pushed last of all. */
  BR.push({ n: 'Alchemy', c: '#58d6b0', custom: true, spread: 8.5, r0: 380, cc: ['#bfe8ff', '#7ab8ff', '#ff8a4a', '#e8eef2', '#ff6a6a'], names: ['Thermal shock', 'Conduction', 'Wildfire', 'Steam', 'Marks'],
    chains: [
      [['rxShatter', 1, 'Thermal shock', 'Explosions do double damage to frozen boats and 50% more to chilled boats', 'Thermal shock', 6], ['rxShatterP', .5, 'Hairline cracks', 'Thermal shock does a further 50% damage', '+50% thermal shock', 8], ['rxChill', 1, 'Cold snap', 'Chill from any source lasts twice as long', '2x chill time', 14]],
      [['rxWet', 1, 'Conduction', 'Storms, the Channel surge, the Water cannon and the Maelstrom leave boats soaked for 8 seconds. Lightning that strikes a soaked boat also jumps to every other soaked boat within 25 m for half the damage', 'Conduction', 6], ['rxWetP', .5, 'Salt water', 'Conduction lightning does a further 50% damage', '+50% conduction', 8], ['rxWetAll', 1, 'Sea spray', 'Every explosion soaks the boats it hits for 5 seconds', 'Sea spray', 14]],
      [['rxFire', 1, 'Wildfire', 'A burning boat that sinks sets every boat within 12 m alight', 'Wildfire', 6], ['rxFireP', .5, 'Pitch and oakum', 'Fires on boats burn 50% longer', '+50% burn time', 8], ['rxFireBoom', 1, 'Powder store', 'A burning boat that sinks explodes, hurting boats within 10 m for 25% of its health', 'Powder store', 14]],
      [['rxSteam', 1, 'Steam burst', 'When fire meets ice on the same boat, both are spent in a burst of scalding steam: 8% of its health to that boat and to every boat within 10 m (2% for bosses)', 'Steam burst', 6], ['rxSteamP', .5, 'Superheated', 'Steam bursts do a further 50% damage', '+50% steam', 8], ['rxSteamSlow', 1, 'Blind fog', 'Boats caught in a steam burst lose their way and crawl at half speed for 3 seconds', 'Blind fog', 14]],
      [['rxMark', 1, 'Signal flares', 'The first hit on any boat marks it for 3 seconds. A marked boat takes 20% more damage from everything', 'Signal flares', 6], ['rxMarkP', .1, 'Range cards', 'Marked boats take a further 10% damage', '+10% mark dmg', 8], ['rxMarkCoin', .25, 'Price on their heads', 'A boat sunk while marked pays 25% more coins', '+25% marked coins', 14]],
    ] });
  /* Gunsmiths (pushed after Alchemy, so every older node keeps its id): forms for the three basic turrets, what shells do on the way,
     and the second magazine for your own gun */
  BR.push({ n: 'Gunsmiths', c: '#d9a066', custom: true, spread: 8.5, r0: 380, cc: ['#ffd27a', '#c8ccd4', '#ff8a5c', '#e0553b', '#9fe0f4'], names: ['Machine gun', 'Cannon', 'Rocket battery', 'Main gun', 'Trails'],
    chains: [
      [['mgTDmg', .25, 'Match barrels', '+25% machine gun turret damage', '+25% dmg', 4], ['mgTRate', .2, 'Belt feeds', '+20% machine gun turret fire rate', '+20% rate', 6], ['mgMini', 1, 'Minigun', 'Machine gun turrets spin up: the longer one holds the same boat, the faster it fires, up to twice as fast', 'Minigun', 'L'], ['mgSnipe', 1, 'Marksman', 'Machine gun turrets fire at half the rate, but never miss and every shot does 2.6 times the damage', 'Marksman', 'R']],
      [['canTDmg', .25, 'Double charges', '+25% cannon turret damage', '+25% dmg', 4], ['canTRange', .15, 'Long barrels', '+15% cannon turret range', '+15% range', 6], ['canWake', 1, 'Skimming shot', 'Cannon turret shells skim the sea on their way out: boats under their path are slowed by 40% for 2 seconds', 'Skimming shot', 8], ['canMortar', 1, 'Mortar', 'Cannon turrets become mortars: shells burst 80% wider, but they fire 20% slower', 'Mortar', 'L'], ['canCarr', 1, 'Carronade', 'Cannon turrets become carronades: double damage, but 40% less range', 'Carronade', 'R']],
      [['rockTDmg', .25, 'Bigger motors', '+25% rocket turret damage', '+25% dmg', 4], ['rockTSalvo', 1, 'Extra tube', '+1 rocket in every rocket turret salvo', '+1 rocket', 6], ['rockSwarm', 1, 'Rocket swarm', 'Rocket turrets fire twice as many rockets, each doing 60% of the damage', 'Rocket swarm', 'L'], ['rockHeavy', 1, 'Heavy rocket', 'Rocket turrets fire one big rocket in place of the salvo: all of its damage and 15% more in one hit, with a 60% bigger blast', 'Heavy rocket', 'R']],
      [['gunTrail', 1, 'Bomblet trail', 'Shells from your main gun drop 3 bomblets along their flight path, each doing 25% of the damage', 'Bomblet trail', 8], ['ammo2', 1, 'Second magazine', 'Press X (or tap the shell badge) to swap your main gun between high-explosive and armour-piercing shells. Armour-piercing has a small blast, but does double damage to bosses', 'Second magazine', 12], ['ammo3', 1, 'Third magazine', 'Adds canister shot to the swap: a 60% bigger blast for 40% less damage', 'Third magazine', 16]],
      [['frostTrail', 1, 'Ice trail', 'Frost tower shots leave a strip of freezing water along their path for 3 seconds', 'Ice trail', 8], ['laserSteam', 1, 'Boiling sea', 'The Sun lance boils the sea along its beam: every boat within 5 m of the beam is scalded for 30% of its damage', 'Boiling sea', 10]],
    ] });
  /* a repeatable mastery on each classic slice: it can be bought again and again, and each level costs more */
  X('Artillery', { xm: ['gunDmg', .03, 'Master gunner', '+3% main gun damage for every level', '+3% gun dmg a level'] });
  X('Engineering', { xm: ['turDmg', .03, 'Master engineer', '+3% turret damage for every level', '+3% turret dmg a level'] });
  X('Masonry', { xm: ['hp', .04, 'Master mason', '+4% Englishness for every level', '+4% Englishness a level'] });
  X('Treasury', { xm: ['coins', .03, 'Master of the mint', '+3% coins from sunk boats for every level', '+3% coins a level'] });
  X('Seacraft', { xm: ['bossDmg', .04, 'Master mariner', '+4% damage to motherships for every level', '+4% boss dmg a level'] });
  X('Fortune', { xm: ['ptsMul', .02, 'Master chronicler', '+2% skill points earned for every level', '+2% skill pts a level'] });
  add('wxGood', ['wxRod', 1, 'Lightning rod', 'Storm lightning strikes twice as often, and every bolt that hits a boat arcs on to the 2 boats nearest it for half as much', 'Lightning rod', 12], ['wxPick', 1, 'Weather vane', 'Once in every run, choose the weather for the wave you are fighting: press the Weather vane button on the left of the screen', 'Weather vane', 40]);
}
const NODES = [];
const NB = BR.length;
const V4TREE = typeof v4On === 'function' && v4On();
/* repeatable mastery nodes: how many levels are owned is kept in save.rep, what they cost in save.repPaid */
const REP_COST = 6, REP_MAX = 25, repLv = n => (save.rep && save.rep[n.id]) | 0, repCost = lv => Math.ceil(REP_COST * Math.pow(1.15, lv));
const ARM_K = V4TREE ? Math.min(1, (180 / NB - 3.7) / 17.3) : 1; // V4 has more slices, so the arms of the classic slices close up to stay inside their wedge
BR.forEach((br, bi) => {
  const th = -Math.PI / 2 + bi * TAU / NB;
  if (br.chains) {
    const rootOf = {}; // chain index -> root node id
    if (br.roots) br.roots.forEach((rt, ri) => { const cs = rt[5], spr = Math.min(br.spread || 12.5, 250 / NB / Math.max(1, br.chains.length - 1)), ang = th + (cs.reduce((a, c) => a + c, 0) / cs.length - (br.chains.length - 1) / 2) * spr * D2R, r = br.r0 - 120;
      const id = bi + 'r' + ri; cs.forEach(c => rootOf[c] = id);
      NODES.push({ id, br: bi, stat: rt[0], v: rt[1], name: rt[2], txt: rt[3], lbl: rt[4], cc: br.c, chain: rt[2], last: false, cost: 1, req: null, key: true, big: true, p: [Math.cos(ang) * r, Math.sin(ang) * r], th: ang, side: -1 }); });
    br.chains.forEach((ch, ci) => ch.forEach((e, k) => {
      const spr = Math.min(br.spread || 12.5, 250 / NB / Math.max(1, br.chains.length - 1)), ang = th + (ci - (br.chains.length - 1) / 2) * spr * D2R, r = (br.r0 ? br.r0 + (br.flat ? 0 : (ci % 3) * 75) : 250) + k * (br.step || 86); // flat: every chain starts level, side by side
      const fk = e[5] === 'L' || e[5] === 'R' ? e[5] : null; // V4 fork: two skills side by side at the end of a chain, only one of which may be taken
      if (fk) { const fa = ang + (fk === 'L' ? -1 : 1) * Math.min(1.1, spr * .3) * D2R, fr = r - (fk === 'R' ? (br.step || 86) : 0), cid = bi + 'c' + ci;
        NODES.push({ id: cid + k, br: bi, stat: e[0], v: e[1], name: e[2], txt: e[3], lbl: e[4], cc: br.cc && br.cc[ci], chain: br.names ? br.names[ci] : ch[0][4], last: fk === 'L', fix: true, cost: 10, req: cid + (fk === 'R' ? k - 2 : k - 1), xor: cid + (fk === 'R' ? k - 1 : k + 1), key: false, big: false, p: [Math.cos(fa) * fr, Math.sin(fa) * fr], th: ang, side: fk === 'L' ? -1 : 1 }); return; }
      NODES.push({ id: bi + 'c' + ci + k, br: bi, stat: e[0], v: e[1], name: e[2], txt: e[3], lbl: e[4], cc: br.cc && br.cc[ci], chain: br.names ? br.names[ci] : ch[0][4], last: k === ch.length - 1, cost: typeof e[5] === 'number' ? e[5] : [1, 2, 2, 3, 4, 5, 6][k] || k + 1, fix: typeof e[5] === 'number', req: k ? bi + 'c' + ci + (k - 1) : (rootOf[ci] || null), key: false, big: k === 0, p: [Math.cos(ang) * r, Math.sin(ang) * r], th: ang, side: -1 });
    }));
    return;
  }
  const pol = (r, a) => [Math.cos(a) * r, Math.sin(a) * r];
  const pct = v => Math.round(v * 1000) / 10;
  const fmt = st => { const v = st[1], abs = st[4]; return (v > 0 ? '+' : '') + (abs ? v : pct(v) + '%') + ' ' + st[3]; };
  const lblOf = st => { const v = st[1], abs = st[4]; let sh = SHORT[st[0]] || st[3]; if (st[0] === 'slow' || st[0] === 'landRed') return '-' + pct(v) + '% ' + sh; return (v > 0 ? '+' : '') + (abs ? v : pct(v) + '%') + ' ' + sh; };
  const ent = (ln, k, n) => {
    if (br.custom) { const e = br[ln][k]; return { stat: e[0], v: e[1], name: e[2], txt: e[3], lbl: e[4] }; }
    const key = k === n - 1, st = key ? br[ln === 's' ? 'sk' : ln + 'k'] : br[ln];
    return { stat: st[0], v: st[1], name: key ? st[2] : st[2] + ' ' + ROMAN[k], txt: key ? st[3] : fmt(st), lbl: key ? st[2] : lblOf(st) };
  };
  for (let k = 0; k < 8; k++) {
    const e = ent('s', k, 8);
    NODES.push(Object.assign(e, { id: bi + 's' + k, br: bi, cost: (br.custom ? [1, 1, 2, 2, 2, 3, 3, 4] : [1, 1, 1, 2, 2, 2, 3, 4])[k], req: k ? bi + 's' + (k - 1) : null, key: k === 7, p: pol(100 + k * 70, th), th, side: 1 }));
  }
  for (const [ln, fork, dir] of [['a', 3, -1], ['b', 5, 1]]) {
    const fr = 100 + fork * 70;
    for (let k = 0; k < 6; k++) {
      const e = ent(ln, k, 6), r = fr + 50 + k * 64, ang = th + dir * (11 + k * .9) * ARM_K * D2R;
      NODES.push(Object.assign(e, { id: bi + ln + k, br: bi, cost: [1, 1, 2, 2, 2, 3][k], req: k ? bi + ln + (k - 1) : bi + 's' + fork, key: k === 5, p: pol(r, ang), th: ang, side: ln === 'a' ? -1 : 1 }));
    }
  }
  /* V4 tiers 4 to 6 on the classic slices: the stem runs on to a capstone that also needs both arm keystones, and each arm runs on
     one step and then forks into two skills, only one of which may be taken */
  if (br.xs) {
    const X0 = (e, o) => NODES.push(Object.assign({ stat: e[0], v: e[1], name: e[2], txt: e[3], lbl: e[4], cost: e[5], br: bi, fix: true }, o));
    br.xs.forEach((e, k) => { const cap = k === br.xs.length - 1; X0(e, { id: bi + 'xs' + k, req: k ? bi + 'xs' + (k - 1) : bi + 's7', req2: cap ? [bi + 'a5', bi + 'b5'] : null, key: cap, cap, p: pol(100 + (8 + k) * 70 + (cap ? 24 : 0), th), th, side: 1 }); });
    for (const [ln, fork, dir] of [['a', 3, -1], ['b', 5, 1]]) {
      const fr = 100 + fork * 70, id = bi + 'x' + ln;
      if (ln === 'a' && br.xm) { const e = br.xm; NODES.push({ stat: e[0], v: e[1], name: e[2], txt: e[3], lbl: e[4], cost: REP_COST, br: bi, fix: true, rep: true, id: bi + 'xm', req: bi + 'xs2', key: false, p: pol(100 + 11 * 70 + 24, th - 3.2 * D2R), th: th - 3.2 * D2R, side: -1 }); }
      br['x' + ln].forEach((e, k) => X0(e, { id: id + k, req: k ? id + 0 : bi + ln + 5, xor: k === 1 ? id + 2 : k === 2 ? id + 1 : null, key: false, p: pol(fr + 50 + (k ? 7 : 6) * 64, th + dir * (11 + (k ? 7 : 6) * .9) * ARM_K * D2R + (k === 1 ? -1.1 : k === 2 ? 1.1 : 0) * D2R), th: th + dir * (11 + (k ? 7 : 6) * .9) * ARM_K * D2R, side: k === 1 ? -1 : k === 2 ? 1 : (ln === 'a' ? -1 : 1) }));
    }
  }
});
/* 2.19 pricing: weapon mastery skills climb steeply the deeper you go, and the top node of every line (keystones and the
   last skill of each chain) costs far more. Points already spent keep their old value if you reset (save.paid). */
{ const MW = BR.findIndex(b => b.n === 'Main Weapons');
  const BYID = Object.fromEntries(NODES.map(n => [n.id, n])); for (const n of NODES) n.cost0 = n.cost;
  const chainK = n => { if (n.id.slice(String(n.br).length)[0] !== 'c') return -1; let k = 0, q = n; while (q.req && BYID[q.req] && BYID[q.req].id.slice(String(n.br).length)[0] === 'c') { k++; q = BYID[q.req]; } return k; };
  for (const n of NODES) {
    if (n.fix) continue; // V4 tiers carry their own prices
    const k = chainK(n);
    if (n.br === MW && k >= 0) n.cost = Math.max(n.cost, Math.round(2 * Math.pow(1.45, k))); // 2, 3, 4, 6, 9, 13, 18, 26, 38, 55
    if (n.key && !n.big) n.cost *= 4; // keystones at the end of each line
    else if (n.last) n.cost = n.br === MW ? n.cost * 2 : Math.max(n.cost * 3, n.cost + 10); // the last skill of every chain
  } }
/* spread the whole tree out so nodes and their names have room */
const TREE_K = V4TREE ? 3 : 2.5; for (const n of NODES) n.p = [n.p[0] * TREE_K, n.p[1] * TREE_K];
const NODE = Object.fromEntries(NODES.map(n => [n.id, n]));
for (const n of NODES) if (n.rep) n.cost = repCost(repLv(n));
/* one rim for the whole pie: every slice reaches the same radius, with its branch name just inside the rim */
/* the Aircraft branch gained its Jet and Helicopter nodes and swapped its Rockets and Cannon chains round: carry old picks over */
if (AIR_TREE && !save.airMig2) { const ab = BR.findIndex(b => b.n === 'Aircraft'), sw = id => { const m = id.match(new RegExp('^' + ab + 'c([23])(\\d)$')); return m ? ab + 'c' + (m[1] === '2' ? 3 : 2) + m[2] : id; };
  save.owned = save.owned.map(sw); if (save.owned.some(id => id.startsWith(ab + 'c0') || id.startsWith(ab + 'c1') || id.startsWith(ab + 'c2'))) save.owned.push(ab + 'r0'); if (save.owned.some(id => id.startsWith(ab + 'c3'))) save.owned.push(ab + 'r1'); save.airMig2 = 1; persist(); }
const TREE_RIM = Math.max(...NODES.map(n => Math.hypot(n.p[0], n.p[1]))) + 420; // room for the big chain names at the outer ends, clear of the branch names on the rim
{ const before = save.owned.length; let refund = 0; save.owned = save.owned.filter(id => { if (NODE[id]) return true; refund++; return false; }); if (refund) { save.points += refund * 2; persist(); } }
const DEF = { gullQuad: 0, railWide: 0, railArc: 0, railTwin: 0, waterBlast: 1, waterSlow: 0, waterCap: 0, trebFire: 0, trebSplit: 0, trebDouble: 0, jetU: 0, heliU: 0, hGunDmg: 0, hGunRate: 0, fieldDmg: 1, fieldGuide: 0, fieldDouble: 0, fieldShrap: 0, fieldCluster: 0, gatDmg: 1, gatRel: 1, gatInc: 0, gatRic: 0, gatExpl: 0, mortDmg: 1, mortRel: 1, mortNapalm: 0, mortSplit: 0, mortHome: 0, rockDmg: 1, rockExtra: 0, rockSeek: 0, rockBlast: 1, gunDmg: 1, blast: 1, reload: 1, crit: .05, twin: 0, turDmg: 1, turRate: 1, turRange: 1, turCost: 1, hp: 1, regen: 0, repairWave: 0, landRed: 0, coins: 1, interest: 0, startCoins: 0, startTier: 0, price: 1, slow: 0, boomFree: 0, mineDmg: 1, startMines: 0, bossDmg: 1, ptsMul: 1, ptsBonus: 0, boonPot: 0, boonChoices: 3, revive: 0, supAirU: 0, supTorpU: 0, supChopU: 0, supCruiseU: 0, supCarrierU: 0, supAir: 0, supTorp: 0, supChop: 0, supCruise: 0, supCarrier: 0, airDmg: 1, torpDmg: 1, chopDur: 1, chopDmg: 1, cruiseDmg: 1, carrierJets: 0, supDmg: 1, supAll: 0, supRecharge: 0, wRailU: 0, wWaterU: 0, wTrebU: 0, wHarpU: 0, railDmg: 1, railRel: 1, waterPush: 1, waterDmg: 1, trebDmg: 1, trebBlast: 1, trebRel: 1, harpDmg: 1, harpTow: 1, supGullU: 0, supGull: 0, gullDmg: 1, supSurgeU: 0, supSurge: 0, surgePush: 1, surgeDmg: 0, teslaU: 0, teslaDmg: 1, teslaChain: 0 };
Object.assign(DEF, { navU: 0, nDeckDmg: 0, nDeckRate: 0, nAcU: 0, nAcDmg: 0, nAcRate: 0, nGunU: 0, nGunDmg: 0, nGunBlast: 0, nTorpU: 0, nTorpDmg: 0, nTorpRel: 0, nMslU: 0, nMslDmg: 0, nMslRel: 0 });
Object.assign(DEF, { jMslU: 0, jMslN: 0, jMslDmg: 0, jBombU: 0, jBombN: 0, jBombBlast: 0, jBombCl: 0, jRktU: 0, jRktN: 0, jRktDmg: 0, jGunDmg: 0, jGunRate: 0 });
Object.assign(DEF, { frostTU: 0, frostTSlow: 0, frostTDmg: 0, frostTBrittle: 0, laserTU: 0, laserTDmg: 0, laserTRamp: 0, laserTSplit: 0, ballTU: 0, ballTPierce: 0, ballTDmg: 0, ballTFire: 0, supFrostU: 0, supFrost: 0, frostDur: 0, frostShatter: 0, supBowU: 0, supBow: 0, bowDmg: 0, bowFire: 0, supLanceU: 0, supLance: 0, lanceDmg: 0, lanceLen: 0, wxGood: 0, wxBad: 0, bergDmg: 0, bergN: 0, dropLife: 0, dropMore: 0, dropBoss: 0, dropPts: 0, heroCd: 0, heroPow: 0, heroTwo: 0, nightDmg: 0, nightCoins: 0 });
Object.assign(DEF, Object.fromEntries('siege artCap frostShell tarShell heavyGun quickGun turWave turTwin engCap mgMark mgInc canSkip canGrape seaWall lastStand masCap oil breakwater insure venge goldHour chainKeep treCap mineLay seaCap mineFrost mineFire bossSlow shipDmg cleanMax forCap reviveHp reviveBlast teslaShock stormRock stormArc fieldArc gatMark mortCryo rockStorm frostBliz frostLance laserBurn laserKeep ballHarp ballScorp rxShatter rxShatterP rxChill rxWet rxWetP rxWetAll rxFire rxFireP rxFireBoom rxSteam rxSteamP rxSteamSlow rxMark rxMarkP rxMarkCoin mgTDmg mgTRate mgMini mgSnipe canTDmg canTRange canWake canMortar canCarr rockTDmg rockTSalvo rockSwarm rockHeavy gunTrail ammo2 ammo3 frostTrail laserSteam wxRod wxPick'.split(' ').map(k => [k, 0])));
function permMods() {
  const m = Object.assign({}, DEF);
  for (const id of save.owned) { const n = NODE[id]; if (n) m[n.stat] += n.v; }
  for (const id in (save.rep || {})) { const n = NODE[id]; if (n && n.rep) m[n.stat] += n.v * save.rep[id]; }
  m.reload = Math.max(.35, m.reload); m.price = Math.max(.5, m.price); m.turCost = Math.max(.4, m.turCost); m.landRed = Math.min(.7, m.landRed);
  return m;
}

// ================= boons =================
/* each perk card is tinted faintly in the colour of the skill tree slice it belongs to */
const BOON_BR = { 'Hot shells': 'Artillery', 'Quick hands': 'Artillery', 'Bigger bang': 'Artillery', 'Lucky shot': 'Artillery', 'Gun oil': 'Engineering', 'Sharpshooters': 'Engineering', 'Spotters': 'Engineering', 'Fresh mortar': 'Masonry', 'Field repairs': 'Masonry', 'Stone ballast': 'Masonry', 'Salvage haul': 'Treasury', 'Bounty board': 'Treasury', 'Quartermaster': 'Treasury', 'Choppy seas': 'Seacraft', 'Mine layer': 'Seacraft' };
function boonTint(b) { const br = BR.find(x => x.n === BOON_BR[b.n]); return br ? `--bt:${br.c}2e;--bb:${br.c}88` : ''; }
const BOONS = [
  { n: 'Hot shells', d: p => `+${Math.round(20 * p)}% main gun damage`, f: (m, p) => m.gunDmg += .2 * p },
  { n: 'Quick hands', d: p => `-${Math.round(12 * p)}% reload time`, f: (m, p) => m.reload *= 1 - .12 * p },
  { n: 'Bigger bang', d: p => `+${Math.round(20 * p)}% blast radius`, f: (m, p) => m.blast *= 1 + .2 * p },
  { n: 'Gun oil', d: p => `+${Math.round(15 * p)}% turret fire rate`, f: (m, p) => m.turRate += .15 * p },
  { n: 'Sharpshooters', d: p => `+${Math.round(20 * p)}% turret damage`, f: (m, p) => m.turDmg += .2 * p },
  { n: 'Fresh mortar', d: p => `+${Math.round(20 * p)}% max Englishness, filled`, f: (m, p) => { m.hp += .2 * p; recalcHP(); RUN.hp = RUN.hpMax; } },
  { n: 'Field repairs', d: p => `Restore ${Math.round(50 * p)}% Englishness`, f: (m, p) => { RUN.hp = Math.min(RUN.hpMax, RUN.hp + RUN.hpMax * .5 * p); } },
  { n: 'Salvage haul', d: p => `+${Math.round((90 + RUN.wave * 25) * p)} coins`, f: (m, p) => { RUN.coins += Math.round((90 + RUN.wave * 25) * p); } },
  { n: 'Bounty board', d: p => `+${Math.round(20 * p)}% coins from boats`, f: (m, p) => m.coins += .2 * p },
  { n: 'Choppy seas', d: p => `Boats ${Math.round(8 * p)}% slower`, f: (m, p) => m.boatSpd *= 1 - .08 * p },
  { n: 'Spotters', d: p => `+${Math.round(15 * p)}% turret range`, f: (m, p) => m.turRange += .15 * p },
  { n: 'Lucky shot', d: p => `+${Math.round(6 * p)}% critical hit chance`, f: (m, p) => m.crit += .06 * p },
  { n: 'Mine layer', d: p => `+${Math.round(3 * p)} sea mines`, f: (m, p) => { RUN.mines += Math.round(3 * p); } },
  { n: 'Quartermaster', d: p => `-${Math.round(10 * p)}% shop prices`, f: (m, p) => m.price *= 1 - .1 * p },
  { n: 'Stone ballast', d: p => `${Math.round(15 * p)}% less damage from landings`, f: (m, p) => m.landRed = Math.min(.8, m.landRed + .15 * p) },
];

// ================= main weapons =================
const WP = {
  field: { name: 'Field gun', mDmg: 'fieldDmg', dmg: 22, rel: 1.15, blast: 4.6, speed: 150, arc: .12, kind: 'shell', desc: 'Balanced shells with a decent blast. The reliable choice.' },
  gatling: { name: 'Gatling gun', mDmg: 'gatDmg', mRel: 'gatRel', dmg: 4.2, rel: .11, blast: 2.1, kind: 'hitscan', desc: 'A hosepipe of bullets. Tiny spread, huge rate of fire. Hold to spray.' },
  mortar: { name: 'Mortar', mDmg: 'mortDmg', mRel: 'mortRel', dmg: 52, rel: 2.3, blast: 8.2, speed: 85, arc: .55, kind: 'shell', desc: 'Slow, lobbed shells with an enormous blast. Lead your shots.' },
  rocket: { name: 'Rocket launcher', mDmg: 'rockDmg', mBlast: 'rockBlast', dmg: 30, rel: 1.5, blast: 5.6, kind: 'rocket', desc: 'Each click fires a ripple salvo of four homing rockets that spread across the boats nearest your aim.' },
  rail: { name: 'Railgun', dmg: 88, rel: 2.0, blast: 1.8, kind: 'rail', lock: 'wRailU', mDmg: 'railDmg', mRel: 'railRel', desc: 'A charged slug that punches through every boat in a straight line. Line them up.' },
  water: { name: 'Water cannon', dmg: 2.4, rel: .07, blast: 3.4, kind: 'water', lock: 'wWaterU', mDmg: 'waterDmg', mBlast: 'waterBlast', desc: 'A high-pressure jet. Light damage, but it shoves boats back out to sea. Hold to spray.' },
  treb: { name: 'Trebuchet', dmg: 115, rel: 3.4, blast: 9.5, speed: 60, arc: .32, kind: 'treb', lock: 'wTrebU', mDmg: 'trebDmg', mRel: 'trebRel', mBlast: 'trebBlast', desc: 'Lobs huge crates of tea and fish and chips in a sky-high arc. Massive blast, very slow.' },
};
const curW = () => WP[(RUN && RUN.weapon) || 'field'];
// ================= run state =================
let RUN = null;
const BOOM_Z = 36;
const GAME = { state: 'menu', time: 0, waveT: 0, spawnQ: [], cd: 0, firing: false, banner: 0, slow: 1, endT: 0 };
const TIER_COST = [0, 80, 220, 460, 820, 1350]; for (let i = 6; i < 26; i++) TIER_COST[i] = Math.round(1350 * Math.pow(1.19, i - 5) / 50) * 50;
function recalcHP(fill) {
  const old = RUN.hpMax || 1; RUN.hpMax = Math.round(TIERS[RUN.tier].hp * RUN.mod.hp);
  RUN.hp = fill ? RUN.hpMax : Math.min(RUN.hpMax, RUN.hp + Math.max(0, RUN.hpMax - old));
}
const WMUL = (k) => { const w = curW(), m = RUN.mod; return w[k] ? m[w[k]] : 1; };
const gunDmg = () => curW().dmg * (1 + .2 * RUN.gunLv.dmg) * RUN.mod.gunDmg * WMUL('mDmg') * (typeof condGunK === 'function' ? condGunK() : 1);
const gunReload = () => (DOLP.k === 'rapid' ? (x => Math.min(x, .07)) : (x => x))(Math.max(curW().rel * .3, curW().rel * Math.pow(.9, RUN.gunLv.rel) * RUN.mod.reload * WMUL('mRel')) * (typeof heroReload === 'function' ? heroReload() : 1) * (typeof condReloadK === 'function' ? condReloadK() : 1));
const gunBlast = () => curW().blast * (1 + .12 * RUN.gunLv.blast) * RUN.mod.blast * WMUL('mBlast');
const price = c => Math.round(c * RUN.mod.price);
const turCost = (type, lvl) => price(TT[type].cost[lvl] * RUN.mod.turCost);

// ---------- saved run (continue from last wave) ----------
const RUN_KEY = 'refort.run.v1';
function saveRun() {
  if (!RUN || RUN.wave < 1 || RUN.hp <= 0 || RUN.left || RUN.net) return; /* left: walked out mid-wave to the menu, so the save from before the wave stands */
  const d = { wave: RUN.wave, coins: RUN.coins, tier: RUN.tier, gunLv: RUN.gunLv, turrets: RUN.turrets.map(t => t ? { type: t.type, lvl: t.lvl, paid: t.paid, aim: t.aim } : null), cliff: (RUN.cliff || []).map(t => t ? { type: t.type, lvl: t.lvl, paid: t.paid, aim: t.aim } : null), crew: RUN.crew || {}, hp: RUN.hp, hpMax: RUN.hpMax, boom: RUN.boom, mines: RUN.mines, sunk: RUN.sunk, landed: RUN.landed, revived: RUN.revived, bossKills: RUN.bossKills, boons: RUN.boons, weapon: RUN.weapon, hero: RUN.hero || '', fb: RUN.fb || 0, nukes: RUN.nukes || 0, gulls: RUN.gulls || 0, goldKills: RUN.goldKills || 0, wildlife: RUN.wildlife || 0, mod: RUN.mod, owned: save.owned.slice(), ptsPaid: RUN.ptsPaid || 0, extra: RUN.extra || [], at: Date.now() };
  try { localStorage.setItem(RUN_KEY, JSON.stringify(d)); } catch (e) { }
}
function loadRun() { try { const d = JSON.parse(localStorage.getItem(RUN_KEY)); return d && d.wave >= 1 && d.weapon ? d : null; } catch (e) { return null; } }
function clearRun() { try { localStorage.removeItem(RUN_KEY); } catch (e) { } }
function resumeRun(d) {
  const mod = Object.assign({}, DEF, d.mod);
  for (const id of save.owned) if (!d.owned.includes(id) && NODE[id]) { const n = NODE[id]; mod[n.stat] += n.v; if (n.stat === 'slow') mod.boatSpd = 1 - mod.slow; }
  RUN = { mod, wave: d.wave, coins: d.coins, tier: d.tier, gunLv: d.gunLv, turrets: d.turrets.map(t => t ? { type: t.type, lvl: t.lvl, paid: t.paid, aim: t.aim } : null), cliff: (d.cliff || []).map(t => t ? { type: t.type, lvl: t.lvl, paid: t.paid, aim: t.aim } : null), crew: d.crew || {}, hp: d.hp, hpMax: d.hpMax, boom: d.boom, mines: d.mines, sunk: d.sunk, landed: d.landed, revived: d.revived, bossKills: d.bossKills, boons: d.boons || [], weapon: d.weapon, fb: d.fb, gulls: d.gulls, goldKills: d.goldKills, wildlife: d.wildlife, nukes: d.nukes || 0, voted: true, extra: d.extra || [] };
  RUN.ptsPaid = d.ptsPaid || 0;
  RUN.hero = d.hero || '';
  if (!WP[RUN.weapon]) RUN.weapon = 'field'; if (RUN.extra) RUN.extra = RUN.extra.filter(k => WP[k]); // retired weapons (the Harpoon gun) fall back to the Field gun
  recalcHP(false);
  for (const b of boats) b.remove(); boats.length = 0;
  for (const p of PROJ) scene.remove(p.m); PROJ.length = 0; if (typeof crewClear === 'function') crewClear(); for (const q of SUPS) scene.remove(q.m); SUPS.length = 0;
  buildBase(RUN.tier, false); placeTurrets(); updateBoom();
  RUN.supLeft = {}; renderSupBar();
  $('#hud').classList.remove('hide');
  openShop();
}
function askResume() {
  const d = loadRun(); if (!d) { newRun(); return; }
  $('#resTitle').textContent = `Continue from wave ${d.wave + 1}?`;
  $('#resStats').innerHTML = [['Waves held', d.wave], ['Fort', TIERS[d.tier] ? TIERS[d.tier].name : d.tier], ['Main gun', WP[d.weapon] ? WP[d.weapon].name : d.weapon], ['Coins', d.coins], ['Englishness', `${Math.ceil(d.hp)} / ${d.hpMax}`], ['Boats sunk', d.sunk]].map(r => `<div><span>${r[0]}</span><b>${r[1]}</b></div>`).join('');
  $('#resGo').textContent = `Continue from wave ${d.wave + 1}`;
  GAME.state = 'resume'; show('#resume');
}
$('#resGo').onclick = () => { AU.init(); AU.ui(); const d = loadRun(); if (d) { resumeRun(d); preWave(); } else newRun(); };
$('#resNew').onclick = () => { AU.init(); AU.ui(); save.legacyBroken = true; persist(); clearRun(); newRun(); };
function newRun() {
  const m = permMods();
  RUN = { mod: Object.assign({}, m), wave: 0, coins: 70 + m.startCoins, tier: m.startTier, gunLv: { dmg: 0, rel: 0, blast: 0 }, turrets: [], hp: 0, hpMax: 0, boom: m.boomFree, mines: m.startMines, sunk: 0, landed: 0, revived: false, bossKills: 0, boons: [] };
  RUN.mod.boatSpd = 1 - m.slow;
  recalcHP(true);
  for (const b of boats) b.remove(); boats.length = 0;
  for (const p of PROJ) scene.remove(p.m); PROJ.length = 0; if (typeof crewClear === 'function') crewClear(); for (const q of SUPS) scene.remove(q.m); SUPS.length = 0;
  buildBase(RUN.tier, false);
  updateBoom();
  save.runs++; persist();
  if (DEV.on) { RUN.coins = 9999999; RUN.wave = Math.max(0, DEV.wave - 1); }
  $('#hud').classList.add('hide');
  openArms();
}
function openArms() {
  GAME.state = 'arms';
  $('#armCards').innerHTML = Object.entries(WP).map(([k, w]) => `<button class="card arm${w.lock && !RUN.mod[w.lock] ? ' locked' : ''}" data-k="${k}" ${w.lock && !RUN.mod[w.lock] ? 'disabled' : ''}><b>${w.name}</b><small>${w.desc}</small>${w.lock && !RUN.mod[w.lock] ? '<em class="lk">Locked · unlock it in the Arsenal branch of the skill tree</em>' : ''}<span class="st">${w.kind === 'hitscan' ? Math.round(w.dmg / w.rel) + ' dmg/s' : w.dmg + ' dmg'} · ${w.rel < .5 ? 'rapid fire' : w.rel + 's reload'} · ${w.blast}m blast</span></button>`).join('');
  if (typeof heroArms === 'function') heroArms();
  show('#arms');
}
$('#armCards').onclick = e => {
  const c = e.target.closest('.arm'); if (!c || c.disabled) return;
  RUN.weapon = c.dataset.k; if (typeof heroApply === 'function' && v4On()) heroApply(HERO.pick); AU.init(); AU.ui(); buildBase(RUN.tier, false);
  $('#helpFire').textContent = GAME.touch ? 'Steer the crosshair with the joystick at the bottom left and hold FIRE at the bottom right. You can still tap the sea to fire there.' : RUN.weapon === 'gatling' ? 'Hold the mouse button, or keep your finger down, to spray bullets.' : 'Click or tap the sea to fire. Hold to keep firing whenever the gun has reloaded.';
  GAME.state = 'help'; show('#help');
};
$('#helpGo').onclick = () => { AU.ui(); show(null); $('#hud').classList.remove('hide'); if (RUN.wave > 0) preWave(); else startWave(); };
function startWave() {
  if (typeof unlockShow === 'function' && unlockShow(startWave)) return; /* V3 unlock screens that are owed come first */
  if (RUN.fb) { RUN.fb = Math.max(0, RUN.fb * .7 - 1); if (RUN.fb < .5) RUN.fb = 0; }
  RUN.wave++; RUN.c0 = RUN.coins; RUN.p0 = save.points; GOLD.next = rr(12, 40); RUN.wSunk = 0; RUN.wLanded = 0; RUN.wCoins = 0; RUN.voted = false;
  GAME.state = 'wave'; GAME.waveT = 60; GAME.cd = 0; GAME.flyEl = 0; JF.fuelGo = false;
  if (typeof jfWaveStart === 'function') jfWaveStart();
  if (typeof crewWaveStart === 'function') crewWaveStart(); /* hired crews take their machines out */
  typeof vox === 'function' && vox('wave', 1, .7); // a rallying cry to open the wave
  ZOOM.z = 1; ZOOM.pan.set(0, 0, 0); ZOOM.rot = 0; layoutCamera(); // every wave starts from the original camera view
  GAME.spawnQ = planWave(RUN.wave);
  RUN.supLeft = {}; for (const k in SUP) RUN.supLeft[k] = supUses(k); RUN.recharged = false; GAME.sup = null; renderSupBar();
  if (typeof condWave === 'function') condWave();
  layMines();
  show(null); $('#hud').classList.remove('hide');
  bannerText(`Wave ${RUN.wave}`, RUN.wave % 15 === 0 ? 'A French coastguard cutter is escorting dinghies in!' : RUN.wave % 10 === 0 ? 'A cargo ship is bearing down on the cliffs!' : RUN.wave % 5 === 0 ? 'A trawler and a mothership approach' : 'Hold the cliffs for 60 seconds');
  if (typeof crewBanner === 'function') crewBanner();
  AU.alarm();
}
/* from wave 6 on, boats get much harder each wave: toughness grows 32% a wave (compounding), with more boats, faster boats and harder landings */
function hardHP(n) { return n > 5 ? Math.pow(1.32, n - 5) : 1; }
function hardSpd(n) { return n > 5 ? Math.min(1.6, Math.pow(1.03, n - 5)) : 1; }
function hardCount(n) { return n > 5 ? Math.min(4.5, Math.pow(1.16, n - 5)) : 1; } // the small boats no longer toughen, so harder waves send many more of them
const SPAWN_W = 230; // boats appear across this much sea either side of the fort (the map is 520 wide)
function planWave(n) {
  const q = [], types = [['dinghy', 10], ['runner', 2.5 + n * .6]];
  if (n >= 2) types.push(['cargo', 1.5 + n * .45]);
  if (n >= 5) types.push(['armour', n * .4]);
  const wp = () => { let s = 0; for (const t of types) s += t[1]; let r = R() * s; for (const t of types) { r -= t[1]; if (r <= 0) return t[0]; } return 'dinghy'; };
  let count = Math.min(320, Math.round((10 + n * 3.2 + Math.pow(n, 1.4) * .5) * hardCount(n)));
  const groups = []; while (count > 0) { const g = Math.min(count, ri(1, Math.min(5, 2 + Math.ceil(n / 2)))); groups.push(g); count -= g; }
  groups.forEach((g, gi) => {
    /* each group comes over the horizon somewhere along the whole width of the sea (sx) and fans in to its own stretch of beach (x):
       groups from the west land to the west and groups from the east to the east, so their tracks never cross */
    const gx = rr(-SPAWN_W, SPAWN_W), t0 = 1.5 + gi / groups.length * 44 + rr(0, 2), lane = 11 + gx / SPAWN_W * 41, ty = wp();
    for (let i = 0; i < g; i++) q.push({ t: t0 + i * rr(.3, 1), type: R() < .6 ? ty : wp(), x: clamp(lane + rr(-7, 7), -36, 58), sx: gx + rr(-10, 10) });
  });
  if (n % 5 === 0) {
    for (let i = 0; i < Math.ceil(n / 10); i++) q.push({ t: 8 + i * 12, type: 'trawler', x: rr(-20, 40) });
    for (let i = 0; i < Math.floor(n / 5); i++) q.push({ t: 18 + i * 12, type: 'mother', x: rr(-35, 20) });
  }
  if (n % 15 === 0) for (let i = 0; i < n / 15; i++) q.push({ t: 2 + i * 10, type: 'coastguard', x: rr(-25, 30) });
  if (n % 10 === 0) for (let i = 0; i < n / 10; i++) q.push({ t: 3 + i * 16, type: 'cargoship', x: rr(-10, 30) });
  return q.sort((a, b) => a.t - b.t);
}
function spawnBoat(e) {
  const n = RUN.wave; let hpMul = Math.pow(1.13, n - 1) * (n > 12 ? Math.pow(1.06, n - 12) : 1), spdMul = (1 + .012 * (n - 1)) * hardSpd(n);
  if (BT[e.type].ship) { hpMul = Math.sqrt(hpMul); spdMul = 1; }
  hpMul *= hardHP(n);
  if (!BT[e.type].boss && !BT[e.type].ship) hpMul = 1; // only the boss boats get tougher each wave; small boats come in greater numbers instead
  /* flying the jet: boats start three times as far out and come in slowly, so there is time to hunt them down */
  const jet = typeof JF !== 'undefined' && JF.on;
  const sea = jet && JF.kind === 'ship'; // sailing: they come out of the storm at the edge of the sea
  /* small boats start out wide (sx) and steer in to their lane (x); the big ships and bosses still come straight in */
  const wide = e.sx != null && !BT[e.type].boss && !BT[e.type].ship;
  const nb = new Boat(e.type, wide ? e.sx : e.x, sea ? rr(1050, 1080) : (!jet && typeof mistSpawnZ === 'function' && mistSpawnZ()) || rr(300, 330) * (jet ? 3 : 1), hpMul, spdMul * (sea ? 1 : jet ? .65 : 1)); nb.lane = e.x; boats.push(nb); if (typeof condSpawn === 'function') condSpawn(nb);
  if (BT[e.type].boss && typeof voxOnce === 'function') voxOnce('boss', 2); // "Dastardly boats!"
}
GAME.spawnFrom = (mb) => {
  const n = RUN.wave, hpMul = 1; // the boats a mothership drops are small boats: they don't toughen
  for (let i = 0; i < 2; i++) { const b = new Boat(R() < .7 ? 'dinghy' : 'runner', mb.x + (i ? 1 : -1) * rr(5, 9), mb.z - rr(6, 10), hpMul, 1 + .012 * (n - 1)); b.lane = b.x; boats.push(b); }
  puff(mb.x, .5, mb.z - 6, 12, { sp0: 1, sp1: 3, up0: 1, up1: 3, l0: .6, l1: 1.2, s0: 1, s1: 2.5, r: .95, g: .97, b: 1, a: .8, drag: 1 });
  AU.splash();
};
function endWave(sunk) {
  if (!DEV.on && RUN.wave > (save.cleared | 0)) { const was = save.cleared | 0; save.cleared = RUN.wave; persist(); // the highest wave ever cleared, for the V3 unlocks
    /* the unlock itself is announced by its splash screen (unlock.js) before the next round */ }
  GAME.state = 'cleared'; GAME.endT = 2.2; GAME.clearT = 2;
  RUN.crew = {}; /* hired crews were paid for this wave only */
  for (const b of boats) if (b.state === 'go') b.state = 'retreat';
  /* a clean wave, with no boat reaching the shore, pays 1 or 2 skill points; the banner and the wave report say so */
  RUN.cleanPts = 0;
  if (!(RUN.wLanded | 0)) { RUN.cleanPts = RUN.mod.cleanMax ? 2 : 1 + Math.floor(R() * 2); save.points += RUN.cleanPts; persist(); }
  let jub = 0; if (RUN.mod.forCap && RUN.wave % 10 === 0) { jub = RUN.mod.forCap; save.points += jub; persist(); } // V4 Jubilee
  if (typeof mateWaveEnd === 'function') mateWaveEnd(); // V5 helpers earn their points
  const dareP = typeof darePay === 'function' && typeof v4On === 'function' && v4On() ? darePay() : 0; // V4 dares
  const cleanTxt = [RUN.cleanPts ? `No boats reached the shore · +${RUN.cleanPts} skill point${RUN.cleanPts > 1 ? 's' : ''}` : '', jub ? `Jubilee · +${jub} skill points` : '', dareP ? `Dare won · +${dareP} skill points` : ''].filter(Boolean).join(' · ');
  if (sunk) bannerText('Wave cleared', cleanTxt || 'Every boat sunk'); else bannerText('Wave survived', cleanTxt || 'The boats are turning back');
  typeof vox === 'function' && vox('calm', 2, .5);
  AU.tone(523, 784, .5, .12, 'triangle'); AU.tone(659, 988, .6, .1, 'triangle', .15);
  if (RUN.mod.repairWave) RUN.hp = Math.min(RUN.hpMax, RUN.hp + RUN.hpMax * RUN.mod.repairWave);
  if (RUN.mod.interest) RUN.coins += Math.round(RUN.coins * RUN.mod.interest);
}
function gameOver() {
  clearRun(); typeof vox === 'function' && vox('lost', 4);
  GAME.state = 'over'; GAME.firing = false;
  const survived = RUN.wave - 1;
  /* Legacy only pays out on back-to-back runs: quitting a run, or throwing away a saved run to start again, breaks the chain until a run is played to the end */
  const legacy = (!save.legacyBroken && !RUN.quit) ? RUN.mod.ptsBonus : 0;
  save.legacyBroken = !!RUN.quit;
  /* skill points: only what this run has earned beyond what earlier deaths of the same run already paid out */
  const ptsAll = Math.max(1, Math.round((1 + survived + RUN.bossKills * 2 + Math.floor(RUN.sunk / 30)) * RUN.mod.ptsMul * (typeof v4On === 'function' && v4On() ? 2 : 1)) + legacy), pts = Math.max(0, ptsAll - (RUN.ptsPaid || 0));
  save.points += pts; save.total += pts; save.best = Math.max(save.best, survived); persist();
  /* resurrection: pay half your coins to carry on this same run from the wave you lost, with the fort, turrets, gun upgrades and perks exactly as they were */
  const held = Math.max(0, Math.floor(RUN.coins)), cost = Math.ceil(held / 2);
  REZ = { wave: RUN.wave - 1, coins: held - cost, tier: RUN.tier, gunLv: Object.assign({}, RUN.gunLv), turrets: RUN.turrets.map(t => t ? { type: t.type, lvl: t.lvl, paid: t.paid, aim: t.aim } : null), cliff: (RUN.cliff || []).map(t => t ? { type: t.type, lvl: t.lvl, paid: t.paid, aim: t.aim } : null), crew: Object.assign({}, RUN.crew), hp: RUN.hpMax, hpMax: RUN.hpMax, boom: RUN.boom, mines: RUN.mines, sunk: RUN.sunk, landed: RUN.landed, revived: RUN.revived, bossKills: RUN.bossKills, boons: RUN.boons.slice(), weapon: RUN.weapon, fb: RUN.fb || 0, nukes: RUN.nukes || 0, gulls: RUN.gulls || 0, goldKills: RUN.goldKills || 0, wildlife: RUN.wildlife || 0, mod: Object.assign({}, RUN.mod), owned: save.owned.slice(), ptsPaid: (RUN.ptsPaid || 0) + pts, extra: (RUN.extra || []).slice(), at: Date.now() };
  try { localStorage.setItem(REZ_KEY, JSON.stringify(REZ)); } catch (e) { }
  for (let i = 0; i < 40; i++) setTimeout(() => explodeFX(rr(-16, 16), Y + rr(0, 8), rr(-34, -4), 1.2, true), i * 60);
  AU.boom(1.5);
  setTimeout(() => {
    $('#hud').classList.add('hide');
    $('#ovStats').innerHTML = [['Waves survived', survived], ['Boats sunk', RUN.sunk], ['Best', save.best], ['Skill points earned', '+' + pts + ' (kept)'], ['Coins', held], ['Resurrection cost', cost + ' coins (half)']].map(r => `<div><span>${r[0]}</span><b>${r[1]}</b></div>`).join('');
    if (typeof condReport === 'function') condReport('#ovStats', RUN.tDmg, 'Damage this run');
    $('#oRez').textContent = `Resurrect for ${cost} coins · retry wave ${RUN.wave}`;
    if (typeof scoreReady === 'function') scoreReady(survived);
    $('#oDevR').classList.toggle('hide', !DEV.on);
    show('#over');
  }, 1800);
}
const REZ_KEY = 'refort.rez.v1';
let REZ = null;
function resurrect() {
  let d = REZ; if (!d) try { d = JSON.parse(localStorage.getItem(REZ_KEY)); } catch (e) { }
  if (!d) { newRun(); return; }
  REZ = null; try { localStorage.removeItem(REZ_KEY); } catch (e) { }
  resumeRun(d);
  /* after paying to come back: spend skill points first (in-run, takes effect at once), then the Quartermaster */
  preWave();
}
/* before a run carries on from a later wave (resurrect, continue a saved run, or a start past wave 1): skill tree, then the Quartermaster */
function preWave() { RUN.rezW = RUN.wave; RUN.boonW = RUN.wave; saveRun(); show(null); $('#hud').classList.remove('hide'); openTree('rez'); }

// ================= mines & boom =================
const MINES = [];
const mineGeo = (() => { const g = new THREE.Group(); mesh(G.sph, MT.iron, 0, 0, 0, 1.1, 1.1, 1.1, 0, 0, 0, g); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; mesh(G.cyl, MT.iron, Math.sin(a) * .55, (i % 2 ? .25 : -.1), Math.cos(a) * .55, .08, .4, .08, Math.cos(a) * 1.4, 0, -Math.sin(a) * 1.4, g); } mesh(G.cyl, MT.iron, 0, .6, 0, .1, .4, .1, 0, 0, 0, g); return mergeByMaterial(g); })();
const mineLight = new THREE.MeshBasicMaterial({ color: 0xff3020 });
function layMines() {
  for (const m of MINES) scene.remove(m.g); MINES.length = 0;
  for (let i = 0; i < RUN.mines; i++) {
    const g = mineGeo.clone(); const l = mesh(G.sph, mineLight, 0, .85, 0, .2, .2, .2, 0, 0, 0, g); g.userData.l = l;
    const x = rr(-55, 38), z = rr(16, 75); g.position.set(x, 0, z); scene.add(g); MINES.push({ g, x, z, ph: R() * 6 });
  }
}
const BOOM = new THREE.Group(); scene.add(BOOM);
function updateBoom() {
  while (BOOM.children.length) BOOM.remove(BOOM.children[0]);
  if (!RUN || !RUN.boom) return;
  const by = matC(0xf2c230, { roughness: .5 }), orange = matC(0xe4602a, { roughness: .5 });
  for (let x = -66; x <= 50; x += 2.4) {
    const b = new THREE.Group(); b.position.set(x, 0, BOOM_Z + Math.sin(x * .07) * 1.5);
    mesh(G.cyl, RUN.boom > 1 && Math.round(x / 2.4) % 2 ? orange : by, 0, 0, 0, .9, .7, .9, 0, 0, Math.PI / 2, b);
    mesh(G.box, MT.iron, 1.2, -.05, 0, 1.6, .12, .12, 0, 0, 0, b);
    if (RUN.boom > 2) mesh(G.box, MT.iron, 0, -.6, 0, .05, 1.2, .05, 0, 0, 0, b);
    b.userData.x = x; BOOM.add(b);
  }
}

// ================= projectiles & effects =================
const PROJ = [];
const shellGeo = new THREE.SphereGeometry(.28, 8, 6), shellMat = new THREE.MeshBasicMaterial({ color: 0x222222 });
const rocketGeo = new THREE.CylinderGeometry(.12, .12, 1, 6); rocketGeo.rotateX(Math.PI / 2);
const rocketMat = new THREE.MeshStandardMaterial({ color: 0xd94a2c, metalness: .4, roughness: .4 });
function explodeFX(x, y, z, s, land) {
  FXA.add(x, y + .5, z, 0, 0, 0, .18, 4 * s, 9 * s, 1, .75, .35, 1, 0, 0);
  puff(x, y + .5, z, Math.round(10 * s), { add: true, sp0: 2, sp1: 8 * s, up0: 1, up1: 6, l0: .15, l1: .4, s0: 1.4 * s, s1: .5, r: 1, g: .55, b: .15, a: .9, drag: 3 });
  if (!land) waterSplash(x, z, s);
  puff(x, y + 1, z, Math.round(8 * s), { sp0: .5, sp1: 2, up0: 1, up1: 3, l0: 1.2, l1: 2.4, s0: 2 * s, s1: 5 * s, r: .32, g: .31, b: .3, a: .55, drag: .8 });
}
// a shell hitting the sea: a tall white column, a crown of droplets thrown outward, drifting mist, a foam patch, then rings spreading over the water
function waterSplash(x, z, s) {
  const y = waveH(x, z, GAME.time);
  puff(x, y, z, Math.round(22 * s), { sp0: 0, sp1: .9 * s, up0: 11 * s, up1: 19 * s, l0: .9, l1: 1.5, s0: .7 * s, s1: 2.2 * s, r: .96, g: .98, b: 1, a: .95, grav: 20, drag: .25, j: .35 * s }); // column
  puff(x, y + .2, z, Math.round(16 * s), { sp0: .2, sp1: 1.6 * s, up0: 6 * s, up1: 10 * s, l0: .8, l1: 1.3, s0: 1.1 * s, s1: 2.6 * s, r: .9, g: .95, b: .98, a: .8, grav: 16, drag: .5, j: .6 * s }); // skirt round the column
  for (let i = 0, n = Math.round(34 * s); i < n; i++) { const a = i / n * TAU + rr(-.08, .08), sp = rr(4, 7.5) * Math.sqrt(s), up = rr(5.5, 9) * Math.sqrt(s); // crown of droplets, thrown up and out in a ring
    FX.add(x + Math.cos(a) * .6 * s, y + .2, z + Math.sin(a) * .6 * s, Math.cos(a) * sp, up, Math.sin(a) * sp, rr(.7, 1.15), rr(.22, .4) * s, .12, .95, .98, 1, .95, .15, 18); }
  puff(x, y + .5, z, Math.round(10 * s), { sp0: .5, sp1: 2.5 * s, up0: .8, up1: 2.5, l0: 1.8, l1: 3.2, s0: 2 * s, s1: 6.5 * s, r: .92, g: .96, b: .99, a: .32, drag: 1.2 }); // mist
  setTimeout(() => puff(x, y + .1, z, Math.round(18 * s), { sp0: 1, sp1: 3 * s, up0: .5, up1: 2.5, l0: .4, l1: .8, s0: .25 * s, s1: .1, r: .95, g: .98, b: 1, a: .9, grav: 10, drag: .3, j: 1.6 * s }), 700); // fallback drops landing
  addFoam(x, z, s); addRipples(x, z, s);
}
const RIPPLES = [], FOAM = [];
const rippleTex = tex(256, 256, (c) => { const g = c.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.78, 'rgba(255,255,255,0)'); g.addColorStop(.86, 'rgba(255,255,255,.9)'); g.addColorStop(.9, 'rgba(210,235,245,.5)'); g.addColorStop(.95, 'rgba(255,255,255,.15)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 256, 256); });
const foamTex = tex(256, 256, (c) => { const g = c.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, 'rgba(255,255,255,.85)'); g.addColorStop(.55, 'rgba(255,255,255,.45)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 256, 256);
  c.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 260; i++) { const a = R() * TAU, r = R() * 110; c.fillStyle = `rgba(0,0,0,${rr(.2, .7)})`; c.beginPath(); c.arc(128 + Math.cos(a) * r, 128 + Math.sin(a) * r, rr(3, 12), 0, TAU); c.fill(); } });
const flatGeo = new THREE.PlaneGeometry(1, 1); flatGeo.rotateX(-Math.PI / 2);
// ripples: one shader disc per splash drawing a spreading train of wavelets. The wavelength stays fixed in world
// units as the train spreads, each wavelet has a bright crest and a darker trough, and the train fades with distance and age
const rippleMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uR: { value: 0 }, uW: { value: 1 }, uSize: { value: 1 }, uAmp: { value: 1 }, uN: { value: 4 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `varying vec2 vUv; uniform float uR, uW, uSize, uAmp, uN;
    void main(){ vec2 p = (vUv - .5) * 2. * uSize; float d = length(p); float a = atan(p.y, p.x);
      float x = uR - d + sin(a * 7. + uR * .3) * uW * .12 + sin(a * 13. - uR * .2) * uW * .07;
      if (x < 0.) discard;
      float env = smoothstep(0., uW * .6, x) * exp(-x / (uW * uN)) * smoothstep(0., uW * 1.5, d);
      float w = sin(x / uW * 6.2832); float crest = pow(max(w, 0.), 2.2), trough = max(-w, 0.);
      vec3 col = mix(vec3(.02, .1, .16), vec3(.92, .97, 1.), step(0., w));
      float al = (crest * .78 + trough * .36) * env * uAmp;
      if (al < .004) discard; gl_FragColor = vec4(col, al); }` });
function addRipples(x, z, s) {
  const m = new THREE.Mesh(flatGeo, rippleMat.clone()); m.renderOrder = 3; m.position.set(x, .2, z); scene.add(m);
  RIPPLES.push({ m, t: -.12, x, z, s, life: 3.4 + s * .28, w: .75 * Math.sqrt(s), sp: 5.5 * Math.sqrt(s) });
}
function addFoam(x, z, s) { if (typeof S6 !== 'undefined' && S6 && S6.on && S6.wake) { s6Stamp(x, z, 6.5 * s, 1.1); s6Stamp(x + rr(-1, 1) * s, z + rr(-1, 1) * s, 9 * s, .45); return; } const m = new THREE.Mesh(flatGeo, new THREE.MeshBasicMaterial({ map: foamTex, transparent: true, depthWrite: false, opacity: .9 })); m.renderOrder = 2; m.rotation.y = R() * TAU; m.position.set(x, .2, z); scene.add(m); FOAM.push({ m, t: 0, x, z, s }); }
function updateRipples(dt) {
  const t = GAME.time;
  for (let i = RIPPLES.length - 1; i >= 0; i--) { const r = RIPPLES[i]; r.t += dt; if (r.t < 0) { r.m.visible = false; continue; } r.m.visible = true;
    const k = r.t / r.life, R0 = .8 * r.s + r.t * r.sp * (1 - k * .25), size = R0 + r.w * 2, U = r.m.material.uniforms;
    U.uR.value = R0; U.uW.value = r.w * (1 + k * .5); U.uSize.value = size; U.uN.value = 2.5 + r.s * .15; U.uAmp.value = Math.min(1, r.t * 6) * Math.pow(1 - k, 1.6) * Math.min(1, .55 + r.s * .12);
    r.m.scale.set(size * 2, 1, size * 2); r.m.position.y = waveH(r.x, r.z, t) + .06;
    if (k >= 1) { scene.remove(r.m); r.m.material.dispose(); RIPPLES.splice(i, 1); } }
  for (let i = FOAM.length - 1; i >= 0; i--) { const f = FOAM[i]; f.t += dt; const k = f.t / 3.5, sc = (2.4 + k * 3.5) * f.s;
    f.m.scale.set(sc, 1, sc); f.m.position.y = waveH(f.x, f.z, t) + .06; f.m.material.opacity = .85 * (1 - k); f.m.rotation.y += dt * .05;
    if (k >= 1) { scene.remove(f.m); f.m.material.dispose(); FOAM.splice(i, 1); } }
}
// big support-weapon explosions: fireball, shockwave ring, water column, mushroom smoke
const RINGS = [], ringGeo = new THREE.RingGeometry(.8, 1, 48);
function megaFX(x, z, s, clean) {
  const y = .3;
  FXA.add(x, y + 1, z, 0, 0, 0, .3, 9 * s, 22 * s, 1, .8, .4, 1, 0, 0);
  FXA.add(x, y + 3 * s, z, 0, 2, 0, .5, 7 * s, 16 * s, 1, .45, .1, 1, 0, 0);
  puff(x, y + 1, z, Math.round(30 * s), { add: true, sp0: 4, sp1: 16 * s, up0: 2, up1: 12 * s, l0: .25, l1: .7, s0: 3 * s, s1: 1, r: 1, g: .5, b: .12, a: 1, drag: 2.5 });
  puff(x, y, z, Math.round(40 * s), { sp0: .5, sp1: 5 * s, up0: 12, up1: 26 * s, l0: 1.2, l1: 2.2, s0: 1.4 * s, s1: 4 * s, r: .94, g: .97, b: 1, a: .95, grav: 18, drag: .3, j: 1.4 * s });
  puff(x, y + .3, z, Math.round(26 * s), { sp0: 6, sp1: 14 * s, up0: 0, up1: 1, l0: 1.2, l1: 2.4, s0: 2.5 * s, s1: 5 * s, r: .9, g: .95, b: .97, a: .75, drag: 1.4 });
  if (!clean) puff(x, y + 4 * s, z, Math.round(18 * s), { sp0: .5, sp1: 3, up0: 3, up1: 7 * s, l0: 2.5, l1: 4.5, s0: 3 * s, s1: 9 * s, r: .22, g: .2, b: .19, a: .6, drag: .6 });
  puff(x, y + 1, z, Math.round(24 * s), { add: true, sp0: 8, sp1: 22 * s, up0: 6, up1: 18 * s, l0: .6, l1: 1.4, s0: .35, s1: .1, r: 1, g: .8, b: .3, a: 1, grav: 20, drag: .2 });
  const m = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: 0xfff1d0, transparent: true, opacity: .8, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }));
  m.rotation.x = -Math.PI / 2; m.position.set(x, .35, z); scene.add(m); RINGS.push({ m, t: 0, s });
  if (z > edgeZ(x) + 2) { addFoam(x, z, s * 1.6); addRipples(x, z, s * 1.4); }
  CAM.shake = Math.max(CAM.shake || 0, .5 + .35 * s); AU.boom(1 + .5 * s);
}
function updateRings(dt) { for (let i = RINGS.length - 1; i >= 0; i--) { const r = RINGS[i]; r.t += dt; const k = r.t / .9, sc = 2 + k * 18 * r.s; r.m.scale.set(sc, sc, sc); r.m.material.opacity = .8 * (1 - k); if (k >= 1) { scene.remove(r.m); r.m.material.dispose(); RINGS.splice(i, 1); } } }
var EXPL_KILLS = 0; // boats sunk by the last explode() call
function explode(x, z, rad, dmg, crit, src, hy) {
  let hit = 0; EXPL_KILLS = 0;
  if (typeof cheatBoom === 'function') cheatBoom(x, hy || 1, z, rad);
  /* V4 winter: a shell that lands on an iceberg is soaked up by the ice */
  if (hy === undefined && typeof bergBlast === 'function' && bergBlast(x, z, rad, dmg * (crit ? 2 : 1))) { explodeFX(x, 2, z, clamp(rad / 3.4, .7, 3)); return 0; }
  if (typeof condBlast === 'function') { const o = condBlast(x, z, rad, dmg, src, hy); rad = o[0]; dmg = o[1]; } // V4: siege shells, patches on the water, mines
  for (const b of boats) {
    if (b.state !== 'go' && b.state !== 'retreat' && b.state !== 'cross') continue;
    const d = Math.hypot(b.x - x, b.z - z) - b.r * .55;
    if (d < rad) { const f = d <= 0 ? 1 : 1 - .5 * d / rad; b.damage(dmg * f * (crit ? 2 : 1), src); hit++; if (b.state === 'sink' && !b._xk) { b._xk = 1; EXPL_KILLS++; } puff(b.x, 1.2, b.z, 6, { sp0: 2, sp1: 6, up0: 2, up1: 6, l0: .4, l1: .8, s0: .25, s1: .15, r: .15, g: .15, b: .15, a: 1, grav: 12, drag: .2 }); }
  }
  for (const a of MARINE) if (a.up > .3 && !a.dead && Math.hypot(a.x - x, a.z - z) < rad + a.r) hurtMarine(a, dmg * (crit ? 2 : 1));
  if (hy !== undefined) explodeFX(x, hy - .5, z, clamp(rad / 3.4, .7, 3), true); else explodeFX(x, waveH(x, z, GAME.time) * .8, z, clamp(rad / 3.4, .7, 3));
  if (crit) puff(x, 3, z, 10, { add: true, sp0: 4, sp1: 10, up0: 3, up1: 8, l0: .3, l1: .5, s0: .8, s1: .2, r: 1, g: .9, b: .4, a: 1, drag: 2 });
  if (typeof condBlastPost === 'function') condBlastPost(x, z, rad, dmg, src, EXPL_KILLS);
  return hit;
}
function gullAt() {
  let best = null, bd = MOBILE ? 46 : 32;
  for (const g of GULLS) {
    if (g.userData.dead || !g.visible) continue;
    const v = _s.copy(g.position).project(camera); if (v.z > 1) continue;
    const d = Math.hypot((v.x - AIM.nx) * innerWidth / 2, (v.y - AIM.ny) * innerHeight / 2);
    if (d < bd) { bd = d; best = g; }
  }
  return best;
}
const STAINS = [], SESSION = { seal: 0, whale: 0, gull: 0 };
/* the animal tally and its trophies are kept on this device, so a refresh does not wipe them */
const KILLS_KEY = 'refort.kills.v1';
try { const d = JSON.parse(localStorage.getItem(KILLS_KEY)); if (d) { for (const k of ['seal', 'whale', 'gull']) SESSION[k] = Math.max(0, d[k] | 0); SESSION.got = d.got && typeof d.got === 'object' ? d.got : {}; } } catch (e) { }
function saveKills() { try { localStorage.setItem(KILLS_KEY, JSON.stringify({ seal: SESSION.seal, whale: SESSION.whale, gull: SESSION.gull, got: SESSION.got || {} })); } catch (e) { } }
const TROPHIES = [[50, 'bronze', 'PETER Bronze', '#cd7f32', '#8a4f1c'], [200, 'silver', 'PETER Silver', '#d9dfe6', '#8b96a3'], [500, 'gold', 'PETER Gold', '#ffd34d', '#b8860b'], [1000, 'plat', 'PETER Platinum', '#e8f4ff', '#7fa3c4']];
function trophySVG(c1, c2, on, sz) {
  const f = on ? c1 : '#5b6470', d = on ? c2 : '#3c434c', id = 'tg' + Math.random().toString(36).slice(2, 7);
  return `<svg viewBox="0 0 64 64" width="${sz}" height="${sz}" style="opacity:${on ? 1 : .45}"><defs><linearGradient id="${id}" x1="0" x2="1"><stop offset="0" stop-color="${d}"/><stop offset=".45" stop-color="${f}"/><stop offset=".6" stop-color="${on ? '#fff8' : f}"/><stop offset="1" stop-color="${d}"/></linearGradient></defs>`
    + `<path d="M16 10 C4 10 4 28 20 30" fill="none" stroke="${d}" stroke-width="4"/><path d="M48 10 C60 10 60 28 44 30" fill="none" stroke="${d}" stroke-width="4"/>`
    + `<path d="M14 6 H50 V18 C50 32 42 38 32 38 C22 38 14 32 14 18 Z" fill="url(#${id})" stroke="${d}" stroke-width="1.5"/>`
    + `<rect x="28" y="38" width="8" height="9" fill="${d}"/><path d="M20 47 H44 L46 55 H18 Z" fill="url(#${id})" stroke="${d}" stroke-width="1.5"/><rect x="15" y="55" width="34" height="5" rx="1.5" fill="${d}"/>`
    + (on ? `<path d="M32 13 l2.6 5.3 5.8.8 -4.2 4.1 1 5.8 -5.2-2.7 -5.2 2.7 1-5.8 -4.2-4.1 5.8-.8z" fill="#fff" opacity=".75"/>` : '') + `</svg>`;
}
let achT = 0;
function showAch(t) {
  const e = $('#ach'); if (!e) return;
  e.innerHTML = `<div class="achIn"><small>Achievement unlocked</small>${trophySVG(t[3], t[4], true, 150)}<h2 style="color:${t[3]}">${t[2]}</h2><p>${t[0]} animals killed</p></div>`;
  e.classList.remove('hide', 'go'); void e.offsetWidth; e.classList.add('go');
  try { AU.init(); [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => AU.tone(f, f, .25, .12, 'triangle'), i * 120)); } catch (_) {}
  clearTimeout(achT); achT = setTimeout(() => e.classList.add('hide'), 3600);
}
$('#kills').addEventListener('click', () => $('#kills').classList.toggle('open'));
/* skill points: what you have banked, plus what this run would add if it ended now (the same sum as the game-over screen) */
function runPts() {
  if (!RUN || !RUN.mod || !(RUN.wave > 0)) return 0;
  const survived = Math.max(0, RUN.wave - 1), legacy = !save.legacyBroken ? (RUN.mod.ptsBonus || 0) : 0;
  return Math.max(0, Math.max(1, Math.round((1 + survived + (RUN.bossKills || 0) * 2 + Math.floor((RUN.sunk || 0) / 30)) * RUN.mod.ptsMul * (typeof v4On === 'function' && v4On() ? 2 : 1)) + legacy) - (RUN.ptsPaid || 0));
}
function updPts() {
  const e = document.querySelector('#kills .kp'); if (!e) return; const r = GAME.state === 'over' ? 0 : runPts();
  const h = `<span class="kpI">★</span> <b>${save.points}</b><span class="kl"> skill points</span>${r ? ` <i>+${r} this run</i>` : ''}`;
  if (e.innerHTML !== h) e.innerHTML = h;
}
function updKills() {
  const e = $('#kills'); if (!e) return; const t = SESSION.seal + SESSION.whale + SESSION.gull;
  SESSION.got = SESSION.got || {};
  const fresh = TROPHIES.filter(x => t >= x[0] && !SESSION.got[x[1]]);
  fresh.forEach(x => SESSION.got[x[1]] = true);
  if (fresh.length) showAch(fresh[fresh.length - 1]);
  if (t !== SESSION.saved) { SESSION.saved = t; saveKills(); }
  e.innerHTML = `<div class="kp"></div><b>${t}</b><span class="kl"> animals killed</span><span class="ks"> killed</span><small>${SESSION.seal} seals · ${SESSION.whale} whales · ${SESSION.gull} gulls</small><div class="tro">${TROPHIES.map(x => `<span title="${x[2]}: ${x[0]} kills">${trophySVG(x[3], x[4], !!SESSION.got[x[1]], 30)}<i>${x[0]}</i></span>`).join('')}</div>`;
  updPts();
}
function redMist(x, y, z, k, water) {
  puff(x, y, z, Math.round(22 * k), { sp0: .5, sp1: 3 * k, up0: .5, up1: 3 * k, l0: 1.2, l1: 2.6, s0: 1 * k, s1: 3.5 * k, r: .62, g: .03, b: .04, a: .75, drag: 1.2, grav: .5, j: .4 * k });
  puff(x, y, z, Math.round(10 * k), { sp0: 2, sp1: 6 * k, up0: 2, up1: 6, l0: .5, l1: 1, s0: .35, s1: .2, r: .5, g: 0, b: 0, a: 1, drag: .3, grav: 12 });
  if (water) addStain(x, z, 2.2 * k);
}
const stainTex = tex(64, 64, (g, w, h) => { const gr = g.createRadialGradient(32, 32, 2, 32, 32, 31); gr.addColorStop(0, 'rgba(120,8,10,.85)'); gr.addColorStop(.6, 'rgba(110,6,8,.55)'); gr.addColorStop(1, 'rgba(100,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
stainTex.wrapS = stainTex.wrapT = THREE.ClampToEdgeWrapping;
function addStain(x, z, r) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: stainTex, transparent: true, depthWrite: false, opacity: .9 }));
  m.rotation.x = -Math.PI / 2; m.rotation.z = R() * 6; m.renderOrder = 3; scene.add(m);
  STAINS.push({ m, x, z, r, t: 0 }); if (STAINS.length > 40) { scene.remove(STAINS[0].m); STAINS.shift(); }
}
function updateStains(dt) {
  for (let i = STAINS.length - 1; i >= 0; i--) {
    const s = STAINS[i]; s.t += dt; const g = Math.min(1, s.t * 1.5);
    s.m.scale.setScalar(s.r * 2 * (.4 + g * .6 + s.t * .01)); s.m.position.set(s.x, waveH(s.x, s.z, GAME.time) + .12, s.z);
    s.m.material.opacity = .9 * Math.pow(clamp(1 - s.t / 75, 0, 1), 1.3);
    if (s.t > 75) { scene.remove(s.m); STAINS.splice(i, 1); }
  }
}
function killGull(g) {
  const u = g.userData, p = g.position; if (u.dead) return;
  puff(p.x, p.y, p.z, 18, { sp0: 1, sp1: 5, up0: -1, up1: 3, l0: .8, l1: 1.6, s0: .5, s1: .3, r: 1, g: 1, b: 1, a: 1, grav: 3, drag: 1.5 });
  redMist(p.x, p.y, p.z, .7, false); u.bleed = true;
  u.dead = true; u.dt = 0; u.vy = 2; u.vx = rr(-3, 3);
  RUN.gulls = (RUN.gulls || 0) + 1; RUN.coins += 1; SESSION.gull++; updKills(); if (typeof dragGull === 'function' && DRG) dragGull(g); // food for the dragon
  floatText(p.x, p.y + 1, p.z, 'Gull! +1', '#ffffff');
  AU.tone(1900, 700, .25, .12, 'triangle'); AU.tone(1500, 600, .2, .08, 'triangle', .08);
}
function shootGull(g) {
  const W = curW(), gun = BASE.gun, mz = gun.muzzles[(gun.mi = ((gun.mi || 0) + 1) % gun.muzzles.length)].getWorldPosition(new THREE.Vector3()), p = g.position;
  GAME.cd = gunReload();
  if (W.kind === 'hitscan') {
    for (let k = 0; k < 10; k++) { const f = (k + R()) / 10; FXA.add(lerp(mz.x, p.x, f), lerp(mz.y, p.y, f), lerp(mz.z, p.z, f), 0, 0, 0, .06, .5, .3, 1, .85, .4, 1, 0, 0); }
    FXA.add(mz.x, mz.y, mz.z, 0, 0, 0, .05, 1.4, .6, 1, .8, .3, 1, 0, 0);
    killGull(g); AU.mg(); gun.recoil = .25; return;
  }
  const d = mz.distanceTo(p), T = W.kind === 'rocket' ? .3 + d / 70 : .35 + d / W.speed;
  // lead the gull along its flight
  const u = g.userData, a = u.ph + (GAME.time + T) * u.sp, tgt = new THREE.Vector3(u.cx + Math.cos(a) * u.r, p.y, u.cz + Math.sin(a) * u.r);
  const m = W.kind === 'rocket' ? PJ.rocket() : RUN.weapon === 'mortar' ? PJ.mortar() : PJ.shell();
  m.scale.setScalar(W.kind === 'rocket' ? 1.6 : RUN.weapon === 'mortar' ? 1.5 : 1.3); m.position.copy(mz); scene.add(m);
  PROJ.push({ k: 'gshell', m, p0: mz.clone(), p1: tgt, t: 0, T, arc: RUN.weapon === 'mortar' ? 6 + d * .15 : 1 + d * .02, rad: gunBlast(), orient: W.kind === 'rocket' });
  puff(mz.x, mz.y, mz.z, 14, { sp0: 1, sp1: 4, up0: .5, up1: 2.5, l0: .6, l1: 1.4, s0: 1, s1: 3.4, r: .85, g: .85, b: .82, a: .7, drag: 1.4 });
  FXA.add(mz.x, mz.y, mz.z, 0, 0, 0, .1, 3, 4.5, 1, .8, .4, 1, 0, 0);
  gun.recoil = 1; CAM.shake = Math.max(CAM.shake, .25); if (W.kind === 'rocket') AU.rocket(); else AU.gun();
}
function fireMain(extra) {
  if (typeof GD !== 'undefined' && GD.on) GD.shots++;
  const gl = extra ? null : gullAt(); if (gl) { shootGull(gl); return; }
  if (!AIM.ok) return;
  if (DOLP.k === 'msl') { const mz = BASE.gun.muzzles[(BASE.gun.mi = ((BASE.gun.mi || 0) + 1) % BASE.gun.muzzles.length)].getWorldPosition(new THREE.Vector3()); dolMissile(mz, nearestBoat(AIM.x, AIM.z, 25, true), Math.max(gunDmg() * 1.4, 60), Math.max(gunBlast(), 4)); return; }
  const W = curW(), g = BASE.gun, n = !extra && RUN.mod.twin ? 2 : 1, kc = !extra && typeof kcRoll === 'function' && kcRoll(W), np0 = PROJ.length;
  const one = W.kind === 'rail'; let mz0 = null; /* the railgun puts every slug down the same line: same rail, same aim point */
  for (let i = 0; i < n; i++) {
    const mz = one && mz0 ? mz0 : (mz0 = g.muzzles[(g.mi = ((g.mi || 0) + 1) % g.muzzles.length)].getWorldPosition(new THREE.Vector3()));
    const tx = AIM.x + (i && !one ? rr(-2, 2) : 0), tz = AIM.z + (i && !one ? rr(-2, 2) : 0);
    const d = Math.hypot(tx - mz.x, tz - mz.z), crit = R() < RUN.mod.crit;
    if (ARS_FIRE && ARS_FIRE[W.kind]) { ARS_FIRE[W.kind](W, g, mz, tx, tz, crit, i); continue; }
    if (W.kind === 'hitscan' && kc && !i) { const bl = gunBlast(), m = PJ.bullet(); m.position.copy(mz); scene.add(m); PROJ.push({ k: 'kcb', m, p0: mz.clone(), p1: new THREE.Vector3(tx, .4, tz), t: 0, T: .25 + d / 170, dmg: gunDmg() * 2.5, rad: bl, crit: true }); AU.mg(); continue; }
    if (W.kind === 'hitscan') {
      const bl = gunBlast(), sp = i ? 1.2 : .35, ex = tx + rr(-1, 1) * sp, ez = tz + rr(-1, 1) * sp;
      for (let k = 0; k < 8; k++) { const u = (k + R()) / 8; FXA.add(lerp(mz.x, ex, u), lerp(mz.y, .5, u), lerp(mz.z, ez, u), 0, 0, 0, .05, .4, .3, 1, .85, .4, 1, 0, 0); }
      FXA.add(mz.x, mz.y, mz.z, 0, 0, 0, .05, 1.4, .6, 1, .8, .3, 1, 0, 0);
      let hit = !!(typeof bergShot === 'function' && bergShot(mz.x, mz.y, mz.z, ex, .5, ez, gunDmg() * (crit ? 2 : 1)));
      if (!hit) for (const b of boats) if ((b.state === 'go' || b.state === 'retreat' || b.state === 'cross') && Math.hypot(b.x - ex, b.z - ez) < b.r * .6 + bl) { b.damage(gunDmg() * (crit ? 2 : 1), 'main'); hit = true; FXA.add(b.x + rr(-1, 1), 1.2, b.z + rr(-1, 1), rr(-2, 2), rr(1, 3), rr(-2, 2), .15, .6, .2, 1, .9, .5, 1, 1, 8); gatHit(b); break; }
      if (!hit) for (const a of MARINE) if (a.up > .3 && !a.dead && Math.hypot(a.x - ex, a.z - ez) < a.r + bl) { hurtMarine(a, gunDmg()); hit = true; break; }
      if (!hit) FX.add(ex, .2, ez, 0, rr(2, 4), 0, .4, .3, .9, .95, .97, 1, .8, 0, 10);
      if (RUN.mod.gatExpl && (RUN.gatN = (RUN.gatN || 0) + 1) % 5 === 0) { explode(ex, ez, 3.2, gunDmg() * 3, false, 'main'); }
      if (R() < .6) AU.mg();
    } else if (W.kind === 'rocket') {
      // a four-rocket ripple salvo: each rocket picks its own boat near the aim point, or scatters round it
      const near = boats.filter(b => b.state === 'go' && Math.hypot(b.x - tx, b.z - tz) < 14).sort((a, b) => Math.hypot(a.x - tx, a.z - tz) - Math.hypot(b.x - tx, b.z - tz));
      const nr = 4 + (RUN.mod.rockExtra || 0);
      const sv = { kills: 0, shown: 0 }; // the salvo's tally, for the multi-kill pop-up
      for (let s = 0; s < nr; s++) {
        const tg = near.length ? near[s % near.length] : null, mzs = g.muzzles[(g.mi + s) % g.muzzles.length].getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(rr(-.3, .3), rr(-.2, .2), 0));
        const m = PJ.rocket(); m.position.copy(mzs); m.scale.setScalar(1.6); scene.add(m);
        const dx = tx + (tg ? 0 : rr(-3, 3)), dz = tz + (tg ? 0 : rr(-3, 3)), dir = new THREE.Vector3(dx - mzs.x, 0, dz - mzs.z).normalize(); const fl = FPV.on && !extra; dir.x += rr(-.15, .15) * (fl ? .3 : 1); dir.y = fl ? .12 + rr(-.03, .05) : 1.1 + rr(-.1, .15); dir.multiplyScalar(20);
        PROJ.push({ k: 'rocket', m, tg, dest: new THREE.Vector3(dx, .8, dz), vel: dir, sp: 20, t: -(s * (nr > 4 ? .09 : .13) + i * .06), dmg: gunDmg() * .42, rad: gunBlast() * .8, crit: crit && s === 0, salvo: true, flat: fl, sv });
      }
    } else {
      /* weapon mastery: guided shells, double tap, and the mortar's extra bombs either side of the aim */
      const wk = RUN.weapon, md = RUN.mod, guided = (wk === 'field' && md.fieldGuide) || (wk === 'mortar' && md.mortHome);
      const shots = [[tx, tz, 1, 0]];
      if (wk === 'field' && md.fieldDouble) shots.push([tx + rr(-1, 1), tz + rr(-1, 1), 1, .16]);
      if (wk === 'mortar' && md.mortSplit) { const fx = (tx - mz.x) / (d || 1), fz = (tz - mz.z) / (d || 1); for (const sd of [-1, 1]) shots.push([tx - fz * 5 * sd, tz + fx * 5 * sd, .6, .06]); }
      for (const [sx, sz, f, dl] of shots) {
        const dd = Math.hypot(sx - mz.x, sz - mz.z), T = .35 + dd / W.speed, fv = FPV.on && !extra && wk === 'field';
        const m = wk === 'mortar' ? PJ.mortar() : PJ.shell(); m.position.copy(mz); m.scale.setScalar(wk === 'mortar' ? 1.5 : 1.3); scene.add(m);
        PROJ.push({ k: 'shell', m, p0: mz.clone(), p1: new THREE.Vector3(sx, 0, sz), t: -i * .12 - dl, T, arc: fv ? .4 + dd * .006 : 4 + dd * W.arc, dmg: gunDmg() * f, rad: gunBlast(), crit, wk, home: guided ? nearestBoat(sx, sz, 12) : null });
      }
    }
    if (W.kind !== 'hitscan') {
      puff(mz.x, mz.y, mz.z, 14, { sp0: 1, sp1: 4, up0: .5, up1: 2.5, l0: .6, l1: 1.4, s0: 1, s1: 3.4, r: .85, g: .85, b: .82, a: .7, drag: 1.4 });
      FXA.add(mz.x, mz.y, mz.z, 0, 0, 0, .1, 3, 4.5, 1, .8, .4, 1, 0, 0);
    }
  }
  /* the golden dinghy cam plays only for the shot that will sink it: the round (a critical, so double damage) must do at least the boat's remaining health, and it then homes onto the boat so it lands */
  if (kc) { const p = PROJ[np0], b = GOLD.b; if (p && p.m && b && !b.dead) { const dm = p.k === 'kcb' ? p.dmg : (p.dmg || 0) * 2; if (dm >= b.hp) { p.kc = true; if (p.k !== 'kcb' && !p.crit) { p.crit = true; if (p.dmg) p.dmg *= 2; } p.gold = b; if (p.k === 'rocket') { p.tg = b; } kcStart(p); } } }
  if (ARS_FIRE && ARS_FIRE[W.kind]) return;
  if (W.kind === 'hitscan') { g.recoil = .25; return; }
  g.recoil = 1; CAM.shake = Math.max(CAM.shake, .35); if (W.kind === 'shell') AU.gun();
}
/* Quartermaster rangefinders: +10% turret range a level, with no cap; the price climbs 35% a level */
const turRngMul = () => 1 + .1 * ((RUN && RUN.gunLv && RUN.gunLv.trng) || 0);
const turRngCost = () => price(60 * Math.pow(1.35, (RUN.gunLv.trng || 0)));
const turDmgMul = () => (1 + .1 * ((RUN && RUN.gunLv && RUN.gunLv.tdmg) || 0)) * (typeof condTurDmg === 'function' ? condTurDmg() : 1);
const turDmgCost = () => price(70 * Math.pow(1.35, (RUN.gunLv.tdmg || 0)));
function nearestBoat(x, z, r, noGold) { let best = null, bd = r; for (const b of boats) { if (b.dead || (noGold && b.gold) || (b.state !== 'go' && b.state !== 'retreat' && b.state !== 'cross')) continue; const d = Math.hypot(b.x - x, b.z - z) - b.r * .5; if (d < bd) { bd = d; best = b; } } return best; }
/* gatling mastery: incendiary rounds and ricochets */
function gatHit(b) {
  const md = RUN.mod;
  if (md.gatInc) { b.burnT = 3; b.burnD = gunDmg() * 1.6; }
  if (md.gatMark) b.markT = 3;
  if (md.gatRic && R() < .35) { let o = null, od = 14; for (const c of boats) { if (c === b || c.dead || (c.state !== 'go' && c.state !== 'retreat' && c.state !== 'cross')) continue; const d = Math.hypot(c.x - b.x, c.z - b.z); if (d < od) { od = d; o = c; } }
    if (o) { o.damage(gunDmg(), 'main'); for (let k = 0; k < 6; k++) { const u = (k + R()) / 6; FXA.add(lerp(b.x, o.x, u), 1 + Math.sin(u * Math.PI) * 1.5, lerp(b.z, o.z, u), 0, 0, 0, .05, .4, .3, 1, .85, .4, 1, 0, 0); } if (md.gatInc) { o.burnT = 3; o.burnD = gunDmg() * 1.6; } } }
}
/* field gun and mortar mastery on impact: shrapnel, cluster bomblets, napalm */
const FIRES = [];
function masteryImpact(p) {
  const md = RUN.mod, x = p.p1.x, z = p.p1.z;
  if (typeof condImpact === 'function') condImpact(p);
  if (p.wk === 'field' && md.fieldShrap) {
    for (const b of boats) { if (b.dead || (b.state !== 'go' && b.state !== 'retreat' && b.state !== 'cross')) continue; const d = Math.hypot(b.x - x, b.z - z) - b.r * .55; if (d > p.rad && d < p.rad * 2.2) { b.damage(p.dmg * .3, 'main'); FXA.add(b.x, 1.2, b.z, 0, 1, 0, .12, .6, .3, 1, .8, .4, 1, 0, 0); } }
    for (let k = 0; k < 14; k++) { const a = R() * TAU, s = rr(10, 22); FXA.add(x, 1, z, Math.cos(a) * s, rr(1, 5), Math.sin(a) * s, rr(.25, .45), .25, .1, 1, .75, .35, 1, 8, 0); }
  }
  if (p.wk === 'field' && md.fieldCluster && !p.child) for (let k = 0; k < 4; k++) {
    const a = k / 4 * TAU + R(), r = rr(3.5, 6.5), m = PJ.shell(); m.scale.setScalar(.75); m.position.set(x, 1, z); scene.add(m);
    PROJ.push({ k: 'shell', m, p0: new THREE.Vector3(x, 1, z), p1: new THREE.Vector3(x + Math.cos(a) * r, 0, z + Math.sin(a) * r), t: -k * .05, T: .5, arc: 3, dmg: p.dmg * .35, rad: p.rad * .55, crit: false, wk: 'field', child: true, lite: true });
  }
  if (p.wk === 'mortar' && md.mortNapalm) FIRES.push({ x, z, r: p.rad * .85, t: 4, dps: p.dmg * .3 });
  /* trebuchet mastery: burning chip fat, and a mixed load that bursts into smaller crates */
  if (p.wk === 'treb' && md.trebFire && !p.child) FIRES.push({ x, z, r: p.rad * .7, t: 4, dps: p.dmg * .22 });
  if (p.wk === 'treb' && md.trebSplit && !p.child) for (let k = 0; k < 4; k++) {
    const a = k / 4 * TAU + R(), r = rr(5, 9), m = new THREE.Mesh(G.box, crateMat); m.scale.setScalar(.6); m.position.set(x, 1, z); scene.add(m);
    PROJ.push({ k: 'shell', m, p0: new THREE.Vector3(x, 1, z), p1: new THREE.Vector3(x + Math.cos(a) * r, 0, z + Math.sin(a) * r), t: -k * .05, T: .6, arc: 4, dmg: p.dmg * .35, rad: p.rad * .45, crit: false, wk: 'treb', child: true, lite: true, spin: 1 });
  }
}
function updateFires(dt) {
  for (let i = FIRES.length - 1; i >= 0; i--) {
    const f = FIRES[i]; f.t -= dt; if (f.t <= 0) { FIRES.splice(i, 1); continue; }
    for (let k = 0; k < 3; k++) { const a = R() * TAU, r = Math.sqrt(R()) * f.r; FXA.add(f.x + Math.cos(a) * r, .3, f.z + Math.sin(a) * r, rr(-.3, .3), rr(1.5, 3.5), rr(-.3, .3), rr(.4, .8), rr(.6, 1.2), .3, 1, rr(.35, .6), .1, 1, 0, 0); }
    if (R() < .5) FX.add(f.x + rr(-f.r, f.r) * .6, 1.5, f.z + rr(-f.r, f.r) * .6, 0, rr(2, 4), 0, rr(1.5, 2.5), 1.2, 3.5, .12, .11, .1, .5, .3, 0);
    for (const b of boats) if (!b.dead && (b.state === 'go' || b.state === 'retreat' || b.state === 'cross') && Math.hypot(b.x - f.x, b.z - f.z) < f.r + b.r * .4) b.damage(f.dps * dt, 'main');
  }
  for (const b of boats) if (b.burnT > 0 && !b.dead) {
    b.burnT -= dt; if (b.state === 'go' || b.state === 'retreat' || b.state === 'cross') b.damage(b.burnD * dt, 'main');
    if (R() < .6) FXA.add(b.x + rr(-1, 1), 1.2, b.z + rr(-1, 1), rr(-.3, .3), rr(1.5, 3), rr(-.3, .3), rr(.3, .6), rr(.5, .9), .25, 1, .5, .12, 1, 0, 0);
    if (R() < .3) FX.add(b.x, 2, b.z, 0, rr(1.5, 3), 0, rr(1.2, 2), .8, 2.5, .1, .1, .1, .5, .3, 0);
  }
}
function updateProj(dt) {
  updateFires(dt);
  for (let i = PROJ.length - 1; i >= 0; i--) {
    const p = PROJ[i]; p.t += dt;
    if (p.t < 0) { p.m.visible = false; continue; } p.m.visible = true;
    if (typeof bergPoint === 'function' && p.t > .05 && bergPoint(p.m.position, (p.dmg || 60) * (p.crit ? 2 : 1))) { explodeFX(p.m.position.x, p.m.position.y, p.m.position.z, .9, true); scene.remove(p.m); PROJ.splice(i, 1); continue; } // V4: flew into an iceberg
    if (p.k === 'shell' || p.k === 'cshell' || p.k === 'gshell') {
      const u = Math.min(1, p.t / p.T), prev = _q.set(p.m.position.x, p.m.position.y, p.m.position.z, 0);
      { const hb = p.gold || p.home; if (hb && !hb.dead && (hb.state === 'go' || hb.state === 'retreat' || hb.state === 'cross')) { const rem = Math.max(0, p.T - p.t); p.p1.x = hb.x + (hb.vx || 0) * rem; p.p1.z = hb.z + (hb.state === 'cross' ? 0 : (hb.vz || 0) * rem); } }
      p.m.position.lerpVectors(p.p0, p.p1, u); p.m.position.y += Math.sin(u * Math.PI) * p.arc;
      if (!p.spin && !p.orient) pjAim(p, prev.x, prev.y, prev.z);
      if (p.orient) { p.m.lookAt(p.m.position.x * 2 - prev.x, p.m.position.y * 2 - prev.y, p.m.position.z * 2 - prev.z); puff(p.m.position.x, p.m.position.y, p.m.position.z, 2, { sp0: 0, sp1: .4, up0: 0, up1: .4, l0: 1.5, l1: 2.5, s0: 1.2, s1: 4, r: .85, g: .85, b: .84, a: .55, drag: .5 }); FXA.add(p.m.position.x, p.m.position.y, p.m.position.z, 0, 0, 0, .06, 2, .6, 1, .6, .2, 1, 0, 0); }
      if (p.spin) { p.m.rotation.x += dt * 5; p.m.rotation.z += dt * 3; }
      if ((p.wake || (p.wk && !p.child)) && typeof condShellFly === 'function') condShellFly(p, u);
      if (pjShed(dt, 24)) FX.add(p.m.position.x, p.m.position.y, p.m.position.z, 0, .2, 0, .5, .5, 1.2, .8, .8, .8, .4, 0, 0);
      if (u >= 1) {
        scene.remove(p.m); PROJ.splice(i, 1);
        if (p.k === 'gshell') { explodeFX(p.p1.x, p.p1.y - .5, p.p1.z, clamp(p.rad / 3.4, .6, 2), true); AU.boom(.6); for (const g of GULLS) if (g.visible && !g.userData.dead && g.position.distanceTo(p.p1) < p.rad + 2) killGull(g); continue; }
        const h = explode(p.p1.x, p.p1.z, p.sup ? p.rad * 1.35 : p.rad, p.dmg, p.crit, p.wk ? (p.child ? 'gunc' : 'gun') : p.skip ? 'cskip' : p.k); // 'gun': a shell from your own main gun
        if (p.wk) masteryImpact(p);
        if (p.sup) megaFX(p.p1.x, p.p1.z, p.sup * 1.5);
        if (p.big) { AU.boom(2); CAM.shake = 1.6; for (let q = 0; q < 8; q++) setTimeout(() => explodeFX(p.p1.x + rr(-9, 9), 0, p.p1.z + rr(-9, 9), 2.2), q * 70); }
        if (p.k === 'shell') { if (!p.lite || R() < .12) AU.boom(.8); CAM.shake = Math.max(CAM.shake, p.lite ? .35 : .2); } else AU.cannon();
        if (!h && (!p.lite || R() < .1)) AU.splash();
      }
    } else if (p.k === 'kcb') { // the critical round: a visible tracer that hits whatever it reaches
      { const hb = p.gold || p.home; if (hb && !hb.dead && (hb.state === 'go' || hb.state === 'retreat' || hb.state === 'cross')) { const rem = Math.max(0, p.T - p.t); p.p1.x = hb.x + (hb.vx || 0) * rem; p.p1.z = hb.z + (hb.state === 'cross' ? 0 : (hb.vz || 0) * rem); } }
      const u = Math.min(1, p.t / p.T); p.m.position.lerpVectors(p.p0, p.p1, u); p.m.lookAt(p.p1);
      FXA.add(p.m.position.x, p.m.position.y, p.m.position.z, 0, 0, 0, .05, .22, .2, 1, .7, .3, .8, 0, 0);
      if (u >= 1) { scene.remove(p.m); PROJ.splice(i, 1); let hit = false;
        for (const b of boats) if ((b.state === 'go' || b.state === 'retreat' || b.state === 'cross') && Math.hypot(b.x - p.p1.x, b.z - p.p1.z) < b.r * .6 + p.rad) { b.damage(p.dmg, 'main'); hit = true; explodeFX(b.x, .8, b.z, .9, false); floatText(b.x, 3, b.z, 'CRITICAL', '#ff5a3c'); break; }
        if (!hit) for (const a of MARINE) if (a.up > .3 && !a.dead && Math.hypot(a.x - p.p1.x, a.z - p.p1.z) < a.r + p.rad) { hurtMarine(a, p.dmg); hit = true; break; }
        if (!hit) { FX.add(p.p1.x, .2, p.p1.z, 0, rr(3, 6), 0, .6, .4, 1.4, .95, .97, 1, .9, 0, 10); AU.splash(); } }
    } else if (p.k === 'rocket') {
      if (!p.lit) { p.lit = true; AU.rocket(); const q = p.m.position; puff(q.x, q.y, q.z, 8, { sp0: 1, sp1: 3, up0: .3, up1: 1.5, l0: .5, l1: 1.2, s0: 1, s1: 2.6, r: .85, g: .85, b: .82, a: .6, drag: 1.4 }); FXA.add(q.x, q.y, q.z, 0, 0, 0, .08, 2.2, 3, 1, .7, .3, 1, 0, 0); if (BASE.gun) BASE.gun.recoil = .5; }
      if ((p.seek || p.salvo && RUN && RUN.mod.rockSeek) && (!p.tg || p.tg.dead || p.tg.state === 'sink')) { const nb = nearestBoat(p.dest.x, p.dest.z, 40, true); if (nb) p.tg = nb; } /* seeker heads: find a new boat */
      const tg = p.tg && !p.tg.dead && (p.tg.state === 'go' || p.tg.state === 'retreat' || p.tg.state === 'cross') ? p.tg : null;
      if (tg) p.dest.set(tg.x, .8, tg.z); else p.dest.y = -.3;
      const rp0 = _pjPrev.copy(p.m.position);
      /* loft: steer at a point above the target that sinks as the rocket closes in, and keep climbing until it is clear of the castle, so rockets arc over the towers and dive onto the boat */
      if (p.o0 === undefined) { p.o0 = p.m.position.clone(); }
      const hz = Math.hypot(p.dest.x - p.m.position.x, p.dest.z - p.m.position.z), fromO = Math.hypot(p.m.position.x - p.o0.x, p.m.position.z - p.o0.z);
      const d = _v.set(p.dest.x, p.dest.y + (p.flat ? Math.min(3, hz * .04) : Math.min(28, hz * .45)), p.dest.z).sub(p.m.position); const dist = p.m.position.distanceTo(p.dest);
      /* no orbiting: ease off the speed and turn harder as the rocket closes in, and in the last stretch fly straight at the target */
      p.sp = Math.min(Math.max(70, tg ? Math.hypot(tg.vx || 0, tg.vz || 0) * 2 : 0), Math.max(clamp(dist * 2.2, 30, 70), tg ? Math.hypot(tg.vx || 0, tg.vz || 0) * 1.7 : 0), p.sp + dt * 60);
      d.normalize(); const climb = !p.flat && p.t < .6 && p.m.position.y < p.o0.y + 10; /* a short boost straight up to clear the castle, never longer, or a rocket aimed at a boat under the cliffs hovers and circles */
      if (p.t > .25 && !climb && (dist < 22 || hz < 12)) { _s.subVectors(p.dest, p.m.position).normalize(); p.vel.lerp(_s.multiplyScalar(p.sp), Math.min(1, dt * 14)); }
      else p.vel.lerp(d.multiplyScalar(p.sp), Math.min(1, dt * (p.t > .25 ? 5 + 60 / Math.max(6, dist) : .5)));
      if (climb) p.vel.y = Math.max(p.vel.y, p.sp * .55);
      if (p.t > 2.2) { _s.subVectors(p.dest, p.m.position).normalize(); p.vel.copy(_s.multiplyScalar(Math.max(p.sp, 45))); } /* failsafe: anything still flying after 2.2 s dives straight in */
      p.m.position.addScaledVector(p.vel, dt); p.m.lookAt(_s.copy(p.m.position).add(p.vel));
      if (typeof condStorm === 'function') condStorm(p, dt);
      if (pjShed(dt, 20)) FX.add(p.m.position.x, p.m.position.y, p.m.position.z, rr(-.3, .3), rr(0, .5), rr(-.3, .3), rr(.8, 1.4), .5, 2, .75, .75, .74, .5, .5, 0);
      if (pjShed(dt, 40)) FXA.add(p.m.position.x, p.m.position.y, p.m.position.z, 0, 0, 0, .08, .7, .3, 1, .6, .2, 1, 0, 0);
      /* real contact: sweep the rocket's nose along this frame's path against the boat hulls and blow up where it touches */
      const hb = p.t > 0 ? pjHitBoat(rp0, p.m.position, .55 * p.m.scale.x) : null;
      if (hb) { p.m.position.copy(hb.pt).addScaledVector(hb.dir, -.55 * p.m.scale.x); scene.remove(p.m); PROJ.splice(i, 1); explode(hb.pt.x, hb.pt.z, p.rad, p.dmg, p.crit, p.tur ? 'trocket' : p.salvo ? 'gun' : 'rocket', hb.pt.y); salvoKill(p); AU.boom(.4); continue; }
      const wy = waveH(p.m.position.x, p.m.position.z, GAME.time) * .8;
      if ((!tg && dist < 1.5) || p.t > 5 || p.m.position.y < wy) { scene.remove(p.m); PROJ.splice(i, 1); explode(p.m.position.x, p.m.position.z, p.rad, p.dmg, p.crit, p.tur ? 'trocket' : p.salvo ? 'gun' : 'rocket'); salvoKill(p); AU.boom(.4); }
    }
  }
  // mines
  for (let i = MINES.length - 1; i >= 0; i--) {
    const m = MINES[i]; m.g.position.y = waveH(m.x, m.z, GAME.time) * .9 - .2; m.g.rotation.z = Math.sin(GAME.time + m.ph) * .1;
    m.g.userData.l.visible = Math.sin(GAME.time * 4 + m.ph) > .6;
    for (const b of boats) if (b.state === 'go' && Math.hypot(b.x - m.x, b.z - m.z) < b.r * .6 + 1.6) {
      scene.remove(m.g); MINES.splice(i, 1); RUN.mines = Math.max(0, RUN.mines - 1);
      explode(m.x, m.z, 5.5, 95 * RUN.mod.mineDmg * (1 + RUN.wave * .06), false, 'mine'); AU.boom(1); CAM.shake = .3; break;
    }
  }
  for (const b of BOOM.children) b.position.y = waveH(b.userData.x, BOOM_Z, GAME.time) * .9 + .1;
}

// ================= turrets =================
/* turret targeting preference, picked per turret in the Quartermaster */
const TAIM = [['shore', 'Nearest the shore'], ['big', 'Largest'], ['small', 'Smallest'], ['weak', 'Weakest'], ['boss', 'Bosses first'], ['rand', 'Random boat']];
const turretSees = (t, wp, b) => typeof fortClear !== 'function' || !t.m || fortClear(wp, (t.m.pitch ? t.m.pitch.position.y : 1) * t.m.g.scale.y, b.x, b.z);
function turretPick(t, wp, range) {
  if (t.aim === 'near') t.aim = 'shore'; /* old Closest option, merged into Nearest the shore */
  const mode = t.aim || 'shore'; let tg = null, best = Infinity;
  /* a boat hidden behind the fort's own walls, or tucked under the cliff, waits its turn while there is one this gun can hit cleanly. Rockets climb over everything */
  const hid = b => t.type !== 'rocket' && !turretSees(t, wp, b);
  if (mode === 'rand') { /* 2.21: a random boat in range, kept until it sinks or leaves range so the turret doesn't twitch */
    const ok = b => b && !b.dead && b.state === 'go' && Math.hypot(b.x - wp.x, b.z - wp.z) < range;
    if (ok(t.rndT)) return t.rndT;
    const c0 = boats.filter(ok), c1 = c0.filter(b => !hid(b)), c = c1.length ? c1 : c0; t.rndT = c.length ? c[(R() * c.length) | 0] : null; return t.rndT;
  }
  if (mode === 'boss') { /* 2.37: the boss nearest this turret; with no boss in range, the boat nearest this turret, leaning away from boats other turrets are already on */
    for (const b of boats) {
      if (b.state !== 'go') continue; const d = Math.hypot(b.x - wp.x, b.z - wp.z); if (d >= range) continue;
      let sc = d;
      if (b.T.boss) sc -= 1e6; else for (const o of RUN.turrets.concat(RUN.cliff || [])) if (o && o !== t && o.tg === b) sc += range * .25;
      if (hid(b)) sc += 1e5;
      if (sc < best) { best = sc; tg = b; }
    }
    return tg;
  }
  for (const b of boats) {
    if (b.state !== 'go') continue; const d = Math.hypot(b.x - wp.x, b.z - wp.z); if (d >= range) continue;
    let sc = mode === 'big' ? -b.maxhp + b.z * .001 : mode === 'small' ? b.maxhp + b.z * .001 : mode === 'weak' ? b.hp + b.z * .001 : b.z;
    if (sc < best && hid(b)) sc += 1e12;
    if (sc < best) { best = sc; tg = b; }
  }
  return tg;
}
function updateTurrets(dt) {
  if (!RUN) return;
  const sl = TIERS[BASE.tier].slots, active = GAME.state === 'wave' || GAME.state === 'cleared';
  /* the fort's slots, then the gun pits along the cliff (Cliff defence, V3) */
  const all = RUN.turrets.map((t, i) => i < sl.length ? t : null).concat(typeof cliffOn === 'function' && cliffOn() ? RUN.cliff || [] : []).concat(typeof mistTurrets === 'function' ? mistTurrets() : []); /* V5: turrets out on the sea stacks */
  all.forEach(t => {
    if (!t || !t.m) return;
    const T = TT[t.type], m = t.m;
    if (m.spin && t.type === 'rocket') m.spin.rotation.z += dt * 2;
    if (!active) return;
    const wp = m.g.position, range = Math.min(T.range * RUN.mod.turRange * turRngMul() * (typeof condRngK === 'function' ? condRngK(t) : 1) * (t.mist ? mateRng(t) : 1) * (typeof wxRange === 'function' && v4On() ? wxRange() : 1), typeof wxSight === 'function' && v4On() ? wxSight() : Infinity, t.type === 'tesla' ? TESLA_MAX : Infinity); /* V4 weather: blizzards shorten the reach, and in fog no turret sees further than the player does */
    t.cd = (t.cd || 0) - dt;
    if (!t.tg || t.tg.dead || (t.tg.state !== 'go' && t.tg.state !== 'retreat') || Math.hypot(t.tg.x - wp.x, t.tg.z - wp.z) > range) {
      t.tg = turretPick(t, wp, range);
    } else if ((t.rt = (t.rt || 0) - dt) <= 0) { t.rt = .5; if ((t.aim || 'shore') !== 'shore' || (t.type !== 'rocket' && !turretSees(t, wp, t.tg))) t.tg = turretPick(t, wp, range) || t.tg; } // other preferences re-check twice a second, and so does a gun whose boat has slipped behind a wall
    if (!t.tg) return;
    const b = t.tg, lead = t.type === 'cannon' ? Math.hypot(b.x - wp.x, b.z - wp.z) / 90 : 0;
    const tx = b.x + b.vx * lead, tz = b.z + b.vz * lead;
    const yawT = Math.atan2(tx - wp.x, tz - wp.z);
    let d = yawT - m.yaw.rotation.y; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU;
    m.yaw.rotation.y += clamp(d, -dt * 4, dt * 4);
    const hd = Math.hypot(tx - wp.x, tz - wp.z), el = Math.atan2(1 - wp.y, hd) + (t.type === 'rocket' ? .5 : 0);
    m.pitch.rotation.x = lerp(m.pitch.rotation.x, -el, dt * 6);
    if (t.type === 'mg' && m.spin) { m.spin.rotation.z += dt * 30; if (m.spin.userData.twin) m.spin.userData.twin.rotation.z += dt * 30; }
    if (Math.abs(d) > .2 || t.cd > 0) return;
    const rate = T.rate[t.lvl] * RUN.mod.turRate * (typeof heroTurRate === 'function' ? heroTurRate() : 1) * (typeof condRateK === 'function' ? condRateK(t) : 1) * (t.mist ? mateRate(t) : 1), dmg = T.dmg[t.lvl] * RUN.mod.turDmg * turDmgMul() * (typeof condTypeDmg === 'function' ? condTypeDmg(t) : 1) * (t.mist ? mateDmg(t) : 1);
    t.cd = DOLP.k === 'rapid' ? Math.min(1 / rate, .07) : 1 / rate;
    if (RUN.mod.turTwin && R() < RUN.mod.turTwin) t.cd = Math.min(t.cd, .1); // Double tap
    const crit = R() < RUN.mod.crit;
    if (DOLP.k === 'msl') { dolMissile(m.muzzles[0].getWorldPosition(new THREE.Vector3()), b, Math.max(dmg * 1.5, 40), 3.5); return; }
    if (typeof V4T !== 'undefined' && V4T && V4T.fire[t.type]) { V4T.fire[t.type](t, m, b, dmg, crit, T, range); }
    else if (t.type === 'tesla') { teslaFire(t, m, b, dmg, crit); }
    else if (t.type === 'mg') {
      const mz = m.muzzles[(t.mi = ((t.mi || 0) + 1) % m.muzzles.length)].getWorldPosition(_s);
      const hitp = !!RUN.mod.mgSnipe || R() < .85, ex = b.x + (hitp ? rr(-.6, .6) : rr(-3, 3)), ez = b.z + (hitp ? rr(-.6, .6) : rr(-3, 3)), ey = hitp ? 1 : 0;
      for (let k = 0; k < 7; k++) { const u = (k + R()) / 7; FXA.add(lerp(mz.x, ex, u), lerp(mz.y, ey, u), lerp(mz.z, ez, u), 0, 0, 0, .05, .35, .25, 1, .85, .4, 1, 0, 0); }
      FXA.add(mz.x, mz.y, mz.z, 0, 0, 0, .05, 1.2, .6, 1, .8, .3, 1, 0, 0);
      if (hitp && typeof bergShot === 'function' && bergShot(mz.x, mz.y, mz.z, ex, 1, ez, dmg)) { }
      else if (hitp) { b.damage(dmg * (crit ? 2 : 1), 'mg'); FXA.add(ex, 1, ez, rr(-2, 2), rr(1, 3), rr(-2, 2), .15, .5, .2, 1, .9, .5, 1, 1, 8); }
      else FX.add(ex, .2, ez, 0, rr(2, 4), 0, .4, .3, .8, .95, .97, 1, .8, 0, 10);
      if (R() < .5) AU.mg();
    } else if (t.type === 'cannon') {
      const mz = m.muzzles[0].getWorldPosition(new THREE.Vector3());
      const mm = PJ.shell(); mm.position.copy(mz); mm.scale.setScalar(1.05); scene.add(mm);
      const dd = Math.hypot(tx - mz.x, tz - mz.z);
      PROJ.push({ k: 'cshell', m: mm, p0: mz, p1: new THREE.Vector3(tx, 0, tz), t: 0, T: .15 + dd / 90, arc: 1 + dd * .04, dmg, rad: T.splash[t.lvl] * (1 + (RUN.mod.canGrape || 0)) * (RUN.mod.canMortar ? 1.8 : 1), crit, wake: RUN.mod.canWake ? 1 : 0 });
      puff(mz.x, mz.y, mz.z, 8, { sp0: .5, sp1: 2, up0: .5, up1: 1.5, l0: .5, l1 : 1, s0: .8, s1: 2.4, r: .8, g: .8, b: .78, a: .7, drag: 1.5 });
      FXA.add(mz.x, mz.y, mz.z, 0, 0, 0, .08, 2, 3, 1, .8, .4, 1, 0, 0);
      AU.cannon();
    } else {
      const md = RUN.mod, n0 = T.salvo[t.lvl] + (md.rockTSalvo || 0), hv = !!md.rockHeavy, n = hv ? 1 : n0 * (md.rockSwarm ? 2 : 1), rd = hv ? dmg * n0 * 1.15 : dmg * (md.rockSwarm ? .6 : 1); /* V4 Gunsmiths: Extra tube, Swarm, Heavy rocket */
      for (let s = 0; s < n; s++) setTimeout(() => {
        if (!t.m) return;
        const mz = m.muzzles[Math.floor(R() * m.muzzles.length)].getWorldPosition(new THREE.Vector3());
        const mm = PJ.rocket(); mm.position.copy(mz); mm.scale.setScalar(hv ? 2.2 : 1.2); scene.add(mm);
        const dir = new THREE.Vector3(Math.sin(m.yaw.rotation.y), .9, Math.cos(m.yaw.rotation.y)).multiplyScalar(14);
        PROJ.push({ k: 'rocket', m: mm, tg: b, dest: new THREE.Vector3(b.x, .8, b.z), vel: dir, sp: 14, t: 0, dmg: rd, rad: T.splash[t.lvl] * (hv ? 1.6 : 1), crit: R() < RUN.mod.crit, tur: 1 });
        AU.rocket();
      }, s * (md.rockSwarm ? 80 : 140));
    }
  });
}

// ================= golden dinghy =================
const GOLD = { b: null, next: 18 };
const goldMat = new THREE.MeshStandardMaterial({ color: 0xffc83a, metalness: 1, roughness: .22, emissive: 0x5a3c00 });
const goldGlow = new THREE.SpriteMaterial({ map: tex(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,220,110,.9)'); gr.addColorStop(.45, 'rgba(255,190,40,.45)'); gr.addColorStop(1, 'rgba(255,170,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); }), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false });
function spawnGold() {
  const dir = R() < .5 ? 1 : -1, z = rr(230, 300), x = dir > 0 ? -300 : 300;
  const b = new Boat('runner', x, z, 1, 1); b.gold = true; b.maxhp = b.hp = 30 + RUN.wave * 6;
  b.g.traverse(o => { if (o.isMesh) o.material = goldMat; });
  const glow = new THREE.Sprite(goldGlow); glow.scale.set(30, 16, 1); glow.position.y = 1.5; b.g.add(glow); b.glow = glow;
  b.state = 'cross'; b.dir = dir; b.speed = 34; b.yaw = dir * Math.PI / 2; boats.push(b);
  floatText(dir > 0 ? -80 : 80, 10, z, 'Golden dinghy!', '#ffd65a'); AU.tone(988, 1976, .4, .12, 'triangle'); AU.tone(1318, 2637, .4, .1, 'triangle', .15);
  GOLD.b = b;
}
function updateGold(dt) {
  if (GAME.state === 'wave') { GOLD.next -= dt; if (GOLD.next <= 0 && !GOLD.b) { spawnGold(); GOLD.next = rr(35, 60); } }
  const b = GOLD.b; if (!b) return;
  if (b.dead || b.state === 'sink') { if (b.state === 'sink' && !b.paid) { b.paid = true; save.points += 4; persist(); RUN.goldKills = (RUN.goldKills || 0) + 1; floatText(b.x, 6, b.z, '+4 skill points!', '#ffd65a'); bannerText('Golden dinghy sunk', '+4 skill points'); AU.tone(660, 1320, .5, .15, 'triangle'); AU.tone(990, 1980, .5, .12, 'triangle', .2); } if (b.dead) GOLD.b = null; return; }
  const t = GAME.time;
  b.x += b.dir * b.speed * dt; b.z += Math.sin(t * .7) * dt * 4; b.vx = b.dir * b.speed; b.vz = 0;
  b.y = waveH(b.x, b.z, t) * .85 + .05;
  b.g.position.set(b.x, b.y, b.z); b.g.rotation.set(-.12, b.dir * Math.PI / 2, Math.sin(t * 3) * .05, 'YXZ');
  if (typeof S6 !== 'undefined' && S6 && S6.on) { const r = s6Ride(b, b.x, b.z, b.dir * Math.PI / 2, b.T.len * BOAT_S, b.T.beam * BOAT_S, t, dt); b.y = r.y + .05; b.g.position.y = b.y; b.g.rotation.x = -.1 - r.p; b.g.rotation.z = r.r; }
  b.glow.material.opacity = .7 + Math.sin(t * 6) * .3;
  for (const p of b.props) p.rotation.z += dt * 50;
  if (R() < dt * 60) FX.add(b.x - b.dir * 6, b.y + .3, b.z + rr(-.6, .6), -b.dir * rr(2, 5), rr(.5, 1.5), rr(-1, 1), rr(1, 2), 1.5, 5, 1, .97, .85, .7, .8, 1);
  if (R() < dt * 20) FXA.add(b.x + rr(-3, 3), b.y + rr(1, 3), b.z + rr(-2, 2), 0, rr(.5, 1.5), 0, rr(.4, .8), .8, .2, 1, .85, .3, 1, 0, 0);
  if (b.hp < b.maxhp) { b.bar.visible = true; b.bar.position.set(b.x, b.y + 5, b.z); b.bar.quaternion.copy(camera.quaternion); const f = clamp(b.hp / b.maxhp, 0, 1); b.fill.scale.x = f; b.fill.position.x = -(1 - f) / 2; }
  if (Math.abs(b.x) > 320) { b.remove(); GOLD.b = null; }
}
// ================= cheering crowd =================
const CROWD = [];
function makeFan(i, queue) {
  const g = new THREE.Group(), skin = matC([0xf1c7a5, 0xd9a47c, 0xb57a52, 0x8a5636, 0xf3d2b8][i % 5], { roughness: .7 });
  const top = matC([0xffffff, 0xc8202f, 0x1e3a78, 0x2a2a2a, 0xe8e2d4, 0x6b7a55][Math.floor(R() * 6)], { roughness: .8 }), legs = matC([0x2b3a55, 0x3a3a3a, 0x5a4a3a, 0x1e2a40][Math.floor(R() * 4)], { roughness: .85 });
  const shoes = matC(0x1a1a1a), hair = matC([0x2a1d12, 0x6b4a2a, 0xc9a56a, 0x1a1a1a, 0x8a8a8a][Math.floor(R() * 5)], { roughness: .9 });
  if (HDG) { /* V4: the detailed people */
    const o = personLook(i, R); o.queue = queue; const P = makePerson(o), fl = new THREE.Group(); fl.position.set(0, -.63, 0); P.arms[1].add(fl);
    mesh(G.cyl, matC(0x8a6a4a), 0, .6, 0, .03, 1.5, .03, 0, 0, 0, fl);
    const geo = new THREE.PlaneGeometry(1.3, .8, 6, 3); geo.translate(.65, 0, 0);
    const flag = new THREE.Mesh(geo, MT.cross); flag.position.set(0, 1.05, 0); flag.castShadow = true; fl.add(flag); flag.userData.base = Float32Array.from(geo.attributes.position.array);
    if (queue) fl.rotation.z = -.6; P.g.scale.setScalar(o.h); const inner = P.g, outer = new THREE.Group(); outer.add(inner);
    /* not everyone brought the big flag: some wave a small one, some just cheer with both arms, some are holding their tea */
    const kind = queue ? 0 : [0, 1, 0, 2, 1, 3, 0, 2][i % 8]; let mug = false, jump = R() < .5;
    if (kind === 1) fl.scale.setScalar(.5); else if (kind === 2) { fl.visible = false; flag.visible = false; jump = true; }
    else if (kind === 3) { fl.visible = false; flag.visible = false; mug = true; jump = false; const mg = new THREE.Group(); mg.position.set(0, -.66, .06); mg.rotation.x = 1.25; P.arms[1].add(mg); mesh(G.cyl, matC([0xf4f1e8, 0xc8202f, 0x1e3a78][i % 3], { roughness: .4 }), 0, 0, 0, .13, .15, .13, 0, 0, 0, mg); mesh(G.cyl, matC(0x5a3a22), 0, .07, 0, .11, .02, .11, 0, 0, 0, mg); }
    return { g: outer, arms: P.arms, flag, ph: R() * 6, jump, mug, sp: rr(2, 4) };
  }
  const capsule = (r, l) => new THREE.CapsuleGeometry(r, l, 4, 8);
  for (const sx of [-1, 1]) { mesh(capsule(.11, .7), legs, sx * .13, .5, 0, 1, 1, 1, 0, 0, 0, g); mesh(G.box, shoes, sx * .13, .06, .06, .18, .1, .3, 0, 0, 0, g); }
  mesh(capsule(.22, .45), top, 0, 1.22, 0, 1, 1, .75, 0, 0, 0, g);
  mesh(G.cyl, skin, 0, 1.58, 0, .1, .12, .1, 0, 0, 0, g);
  const head = mesh(G.sph, skin, 0, 1.78, 0, .3, .34, .32, 0, 0, 0, g);
  mesh(G.sph, hair, 0, 1.86, -.03, .32, .26, .33, 0, 0, 0, g);
  for (const sx of [-1, 1]) mesh(G.sph, matC(0x111111), sx * .07, 1.8, .15, .04, .04, .02, 0, 0, 0, g);
  mesh(G.sph, matC(0x7a2a24), 0, 1.69, .15, .08, .05, .03, 0, 0, 0, g);
  if (R() < .35) { const hat = matC(R() < .5 ? 0xc8202f : 0xffffff); mesh(G.cyl, hat, 0, 1.97, 0, .34, .12, .34, 0, 0, 0, g); mesh(G.box, hat, 0, 1.93, .18, .26, .03, .18, 0, 0, 0, g); }
  // arms on shoulder pivots
  const arms = [];
  for (const sx of [-1, 1]) { const a = new THREE.Group(); a.position.set(sx * .28, 1.42, 0); g.add(a); mesh(capsule(.07, .5), top, 0, -.3, 0, 1, 1, 1, 0, 0, 0, a); mesh(G.sph, skin, 0, -.62, 0, .14, .14, .14, 0, 0, 0, a); arms.push(a); }
  // St George's flag on a stick in the right hand
  const fl = new THREE.Group(); fl.position.set(0, -.62, 0); arms[1].add(fl);
  mesh(G.cyl, matC(0x8a6a4a), 0, .6, 0, .035, 1.4, .035, 0, 0, 0, fl);
  const geo = new THREE.PlaneGeometry(1.3, .8, 6, 3); geo.translate(.65, 0, 0);
  const flag = new THREE.Mesh(geo, MT.cross); flag.position.set(0, 1.05, 0); flag.castShadow = true; fl.add(flag);
  flag.userData.base = Float32Array.from(geo.attributes.position.array);
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  if (queue) { fl.rotation.z = -.6; }
  return { g, arms, flag, ph: R() * 6, jump: R() < .5, sp: rr(2, 4) };
}
{
  const cx = -31, cz = -8;
  for (let i = 0; i < 40; i++) {
    const f = makeFan(i), a = R() * TAU, r = Math.sqrt(R()) * 7;
    f.x = cx + Math.cos(a) * r * 1.2; f.z = Math.min(cz + Math.sin(a) * r * .9, edgeZ(f.x) - 3.5 - R() * 1.5); // keep everyone well back from the cliff lip
    f.g.position.set(f.x, CLIFF, f.z); f.g.rotation.y = Math.atan2(0 - f.x, 80 - f.z) + rr(-.3, .3); f.g.scale.setScalar(rr(1.05, 1.25)); scene.add(f.g); CROWD.push(f);
  }
}
function updateCrowd(t, dt) {
  const hype = GAME.cheer = Math.max(0, (GAME.cheer || 0) - dt * .5);
  for (const f of CROWD) {
    if (!f.g.visible) continue; /* thinned out in potato quality */
    const k = t * f.sp + f.ph, e = .6 + hype;
    if (f.queue) { f.arms[1].rotation.set(0, 0, .35 + Math.sin(k * .3) * .05); f.arms[0].rotation.set(0, 0, -.12); f.g.position.y = CLIFF; f.g.rotation.z = Math.sin(k * .4) * .02;
      const p = f.flag.geometry.attributes.position, b = f.flag.userData.base; for (let i = 0; i < p.count; i++) { const x = b[i * 3], u = x / 1.3; p.setZ(i, Math.sin(x * 4 - t * 4 + f.ph) * .05 * u); } p.needsUpdate = true; continue; }
    if (f.mug) f.arms[1].rotation.set(-1.25 + Math.max(0, Math.sin(k * .35)) * -.55, 0, .15); else f.arms[1].rotation.set(0, 0, 2.6 + Math.sin(k * 2) * .35 * e);
    const tw = f.throwT ? performance.now() / 1000 - f.throwT : 9;
    if (tw < .6) f.arms[0].rotation.set(-2.8 + tw * 6, 0, -.2); else f.arms[0].rotation.set(0, 0, -(f.jump ? 2.5 + Math.sin(k * 2 + 1) * .3 : .3 + Math.sin(k) * .15));
    f.g.position.y = CLIFF + (f.jump ? Math.max(0, Math.sin(k * 1.5)) * .25 * e : 0);
    if (!f.flag.visible) continue;
    const p = f.flag.geometry.attributes.position, b = f.flag.userData.base;
    for (let i = 0; i < p.count; i++) { const x = b[i * 3], u = x / 1.3; p.setZ(i, Math.sin(x * 6 - t * 9 + f.ph) * .08 * u); }
    p.needsUpdate = true;
  }
}
// ================= food vans =================
function signTex(w, h, txt, o) {
  return tex(w, h, (g) => {
    g.fillStyle = o.bg; g.fillRect(0, 0, w, h);
    if (o.border) { g.strokeStyle = o.border; g.lineWidth = h * .08; g.strokeRect(h * .05, h * .05, w - h * .1, h - h * .1); }
    g.fillStyle = o.fg; g.font = `${o.weight || 800} ${h * (o.size || .55)}px ${o.font || 'Georgia, serif'}`; g.textAlign = 'center'; g.textBaseline = 'middle';
    if (o.shadow) { g.shadowColor = o.shadow; g.shadowBlur = h * .08; }
    { const fs = h * (o.size || .55), mw = g.measureText(txt).width; if (mw > w * .9) g.font = `${o.weight || 800} ${fs * w * .9 / mw}px ${o.font || 'Georgia, serif'}`; } // shrink long text to fit
    g.fillText(txt, w / 2, h * .54 + (o.dy || 0));
    if (o.sub) { g.font = `600 ${h * .2}px sans-serif`; g.fillText(o.sub, w / 2, h * .85); }
  });
}
function menuTex(lines, bg, fg) { return tex(128, 160, (g) => { g.fillStyle = bg; g.fillRect(0, 0, 128, 160); g.strokeStyle = '#d9a63a'; g.lineWidth = 4; g.strokeRect(4, 4, 120, 152); g.fillStyle = fg; g.font = '800 16px sans-serif'; g.textAlign = 'left'; lines.forEach((l, i) => { g.font = i ? '600 12px sans-serif' : '800 16px sans-serif'; g.fillText(l, 12, 26 + i * 18); }); }); }
function stripeTex(a, b, n = 8) { return tex(128, 32, (g) => { for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? b : a; g.fillRect(i * 128 / n, 0, 128 / n, 32); } g.fillStyle = 'rgba(0,0,0,.15)'; g.fillRect(0, 26, 128, 6); }); }
function wheel(grp, x, y, z, r = .42) {
  mesh(G.cyl, matC(0x151515, { roughness: .9 }), x, y, z, r * 2, .32, r * 2, 0, 0, Math.PI / 2, grp);
  mesh(G.cyl, matC(0xb8bcc0, { roughness: .3, metalness: .8 }), x + Math.sign(x) * .17, y, z, r * 1.1, .04, r * 1.1, 0, 0, Math.PI / 2, grp);
  for (let i = 0; i < 5; i++) mesh(G.sph, matC(0x333333), x + Math.sign(x) * .19, y + Math.sin(i / 5 * TAU) * r * .3, z + Math.cos(i / 5 * TAU) * r * .3, .06, .06, .06, 0, 0, 0, grp);
}
function awning(grp, w, d, y, z, t, tilt = .35) {
  const m = new THREE.MeshStandardMaterial({ map: t, roughness: .8, side: THREE.DoubleSide });
  const a = mesh(new THREE.PlaneGeometry(w, d), m, 0, y, z + d / 2 * Math.cos(tilt), 1, 1, 1, -Math.PI / 2 + tilt, 0, 0, grp);
  for (let i = 0; i < 9; i++) mesh(G.cone, m, -w / 2 + (i + .5) * w / 9, y - d * Math.sin(tilt) - .1, z + d * Math.cos(tilt), w / 9, .25, .06, Math.PI, 0, 0, grp);
  for (const sx of [-1, 1]) mesh(G.cyl, matC(0x9ea3a8, { metalness: .7, roughness: .3 }), sx * w / 2, y - d * Math.sin(tilt) / 2, z + d * Math.cos(tilt) / 2, .04, d * 1.02, .04, Math.PI / 2 - tilt, 0, 0, grp);
}
function stringLights(grp, x0, x1, y, z, n, cols) {
  for (let i = 0; i <= n; i++) { const u = i / n, x = lerp(x0, x1, u), yy = y - Math.sin(u * Math.PI) * .25; const c = cols[i % cols.length];
    mesh(G.sph, new THREE.MeshBasicMaterial({ color: c }), x, yy, z, .09, .12, .09, 0, 0, 0, grp); }
  grp.add(tubeAlong(new THREE.CatmullRomCurve3([new THREE.Vector3(x0, y, z), new THREE.Vector3((x0 + x1) / 2, y - .25, z), new THREE.Vector3(x1, y, z)]), .012, MT.iron, 12, 3));
}
const STEAMERS = [];
function curryVan() {
  const g = new THREE.Group(), body = matC(0xf2b632, { roughness: .45, metalness: .15 }), trim = matC(0x7a1f1a, { roughness: .5 }), chrome = matC(0xc8ccd0, { roughness: .25, metalness: .9 }), glass = matC(0x1b2a36, { roughness: .05, metalness: .6 }), dark = matC(0x1a1a1a, { roughness: .8 });
  // chassis & body (rounded roof)
  mesh(G.box, dark, 0, .55, 0, 2.3, .25, 5.6, 0, 0, 0, g);
  mesh(G.box, body, 0, 1.75, -.4, 2.4, 2.2, 4.4, 0, 0, 0, g);
  const roof = new THREE.CylinderGeometry(1.2, 1.2, 4.4, 20, 1, false, -Math.PI / 2, Math.PI); roof.rotateX(Math.PI / 2); roof.rotateZ(Math.PI / 2);
  mesh(roof, body, 0, 2.85, -.4, 1, .35, 1, 0, 0, 0, g);
  mesh(G.box, trim, 0, .85, -.4, 2.42, .35, 4.42, 0, 0, 0, g);
  mesh(G.box, chrome, 0, 1.06, -.4, 2.43, .05, 4.43, 0, 0, 0, g);
  // cab
  mesh(G.box, body, 0, 1.45, 2.4, 2.3, 1.6, 1.4, 0, 0, 0, g);
  mesh(G.box, body, 0, 2.15, 2.15, 2.3, .4, .9, 0, 0, 0, g);
  mesh(G.box, glass, 0, 2, 2.95, 2.1, .8, .05, -.25, 0, 0, g);
  for (const sx of [-1, 1]) { mesh(G.box, glass, sx * 1.16, 1.95, 2.35, .04, .65, .9, 0, 0, 0, g); mesh(G.box, chrome, sx * 1.3, 2, 2.9, .2, .25, .06, 0, 0, 0, g); }
  mesh(G.box, chrome, 0, .8, 3.12, 2.3, .25, .15, 0, 0, 0, g);
  mesh(G.box, matC(0x222222), 0, 1.2, 3.11, 1.4, .4, .05, 0, 0, 0, g);
  for (const sx of [-1, 1]) mesh(G.cyl, new THREE.MeshBasicMaterial({ color: 0xfff6d0 }), sx * .85, 1.3, 3.12, .3, .06, .3, Math.PI / 2, 0, 0, g);
  for (const [x, z] of [[-1.1, 2.2], [1.1, 2.2], [-1.1, -1.7], [1.1, -1.7]]) wheel(g, x, .45, z);
  // serving hatch on +x side: opening, counter, interior, awning, menu
  mesh(G.box, matC(0x2a2018), 1.2, 1.85, -.4, .05, 1, 2.6, 0, 0, 0, g);
  mesh(G.box, matC(0xdfe3e6, { roughness: .3, metalness: .6 }), 1.38, 1.32, -.4, .4, .08, 2.7, 0, 0, 0, g);
  for (let i = 0; i < 4; i++) { mesh(G.cyl, chrome, 1.0, 1.55, -1.3 + i * .55, .35, .3, .35, 0, 0, 0, g); mesh(G.cyl, matC([0xc85a1a, 0xe0a030, 0x6b8a2a, 0xb83a1a][i]), 1.0, 1.71, -1.3 + i * .55, .3, .02, .3, 0, 0, 0, g); }
  const aw = new THREE.Group(); aw.rotation.y = Math.PI / 2; aw.position.set(1.22, 0, -.4); g.add(aw);
  awning(aw, 3, 1.4, 2.45, 0, stripeTex('#c8202f', '#f7f0de'), .3);
  const sign = new THREE.MeshStandardMaterial({ map: signTex(512, 128, 'Spice Route Curry', { bg: '#7a1f1a', fg: '#ffd65a', border: '#ffd65a', size: .5, sub: 'CURRY · BIRYANI · NAAN' }) });
  mesh(new THREE.PlaneGeometry(3.4, .7), sign, 1.215, 3.0, -.4, 1, 1, 1, 0, Math.PI / 2, 0, g);
  const mt = new THREE.MeshStandardMaterial({ map: menuTex(['MENU', 'Chicken tikka  £8', 'Lamb rogan josh  £9', 'Chana masala  £7', 'Pilau rice  £3', 'Garlic naan  £2.5', 'Samosa x3  £4'], '#1d1d1d', '#f7f0de') });
  mesh(new THREE.PlaneGeometry(.8, 1), mt, 1.23, 1.9, 1.15, 1, 1, 1, 0, Math.PI / 2, 0, g);
  // logo panel on the cab side, roof vent, gas bottles, A-board, bin
  { const lg = new THREE.MeshStandardMaterial({ map: signTex(256, 128, 'CURRY', { bg: '#f2b632', fg: '#7a1f1a', size: .62, font: 'Georgia, serif' }) }); mesh(new THREE.PlaneGeometry(2.6, 1.3), lg, -1.205, 2.0, -.4, 1, 1, 1, 0, -Math.PI / 2, 0, g); }
  mesh(G.cyl, chrome, -.5, 3.3, -1.3, .35, .5, .35, 0, 0, 0, g); mesh(G.cone, chrome, -.5, 3.65, -1.3, .5, .25, .5, 0, 0, 0, g);
  for (let i = 0; i < 2; i++) { mesh(G.cyl, matC(0xd02a20, { roughness: .4 }), -1.35, .5, -2.3 + i * .45, .35, .9, .35, 0, 0, 0, g); mesh(G.sph, matC(0xd02a20), -1.35, .97, -2.3 + i * .45, .35, .2, .35, 0, 0, 0, g); mesh(G.cyl, chrome, -1.35, 1.08, -2.3 + i * .45, .08, .15, .08, 0, 0, 0, g); }
  const ab = new THREE.MeshStandardMaterial({ map: menuTex(['TODAY', 'Curry & rice', 'only £6!', '', 'Hot & fresh'], '#222', '#fff'), side: THREE.DoubleSide });
  mesh(new THREE.PlaneGeometry(.7, 1), ab, 2.6, .5, 1.6, 1, 1, 1, -.2, Math.PI / 2, 0, g); mesh(new THREE.PlaneGeometry(.7, 1), ab, 2.8, .5, 1.6, 1, 1, 1, .2, Math.PI / 2, 0, g);
  mesh(G.cyl, matC(0x2b5a2b), 2.2, .5, -2.6, .55, 1, .55, 0, 0, 0, g);
  stringLights(g, 1.6, 1.6, 2.9, -2, 1, [0xffd65a]);
  STEAMERS.push([1, 1.9, -.4, g]);
  return g;
}
function barberPod() {
  const g = new THREE.Group(), white = matC(0xf4f2ee, { roughness: .5 }), navy = matC(0x15233d, { roughness: .45 }), chrome = matC(0xc8ccd0, { roughness: .25, metalness: .9 }), glass = new THREE.MeshStandardMaterial({ color: 0x9cc6d6, roughness: .05, metalness: .2, transparent: true, opacity: .35 });
  // cabin with plinth, frame and big shop window
  mesh(G.box, matC(0x555555), 0, .15, 0, 4.4, .3, 3.4, 0, 0, 0, g);
  mesh(G.box, navy, 0, 1.6, -1.55, 4.2, 2.6, .2, 0, 0, 0, g);
  mesh(G.box, navy, -2, 1.6, 0, .2, 2.6, 3.2, 0, 0, 0, g);
  mesh(G.box, navy, 0, 1.6, 1.55, 4.2, 2.6, .2, 0, 0, 0, g);
  mesh(G.box, navy, 0, 3, 0, 4.5, .3, 3.6, 0, 0, 0, g);
  mesh(G.box, matC(0xd9a63a, { metalness: .8, roughness: .3 }), 0, 2.86, 0, 4.52, .06, 3.62, 0, 0, 0, g);
  // front (+x) glazed shopfront with mullions and door
  mesh(G.box, navy, 2.05, .55, 0, .15, .8, 3.2, 0, 0, 0, g);
  mesh(G.box, glass, 2.05, 1.85, -.5, .05, 1.8, 2.1, 0, 0, 0, g);
  for (const z of [-1.55, -.5, .55]) mesh(G.box, navy, 2.07, 1.85, z, .1, 1.8, .1, 0, 0, 0, g);
  mesh(G.box, navy, 2.07, 2.75, 0, .1, .1, 3.2, 0, 0, 0, g);
  mesh(G.box, glass, 2.05, 1.45, 1.05, .05, 2.6, .9, 0, 0, 0, g); mesh(G.cyl, chrome, 2.12, 1.4, .7, .04, .8, .04, 0, 0, 0, g);
  // interior: floor, two barber chairs, mirrors, counter
  mesh(G.box, new THREE.MeshStandardMaterial({ map: tex(64, 64, (c) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { c.fillStyle = (i + j) % 2 ? '#111' : '#eee'; c.fillRect(i * 8, j * 8, 8, 8); } }, 2, 2) }), 0, .32, 0, 3.8, .04, 2.9, 0, 0, 0, g);
  for (const z of [-.9, .2]) {
    mesh(G.cyl, chrome, .6, .55, z, .5, .4, .5, 0, 0, 0, g);
    mesh(G.box, matC(0x7a1a1a, { roughness: .35 }), .6, 1.0, z, .7, .2, .7, 0, 0, 0, g);
    mesh(G.box, matC(0x7a1a1a, { roughness: .35 }), .3, 1.45, z, .15, .8, .7, 0, 0, -.15, g);
    mesh(G.box, matC(0x7a1a1a), .2, 1.95, z, .1, .25, .4, 0, 0, 0, g);
    for (const s2 of [-1, 1]) mesh(G.box, chrome, .65, 1.2, z + s2 * .38, .6, .05, .06, 0, 0, 0, g);
    mesh(G.box, matC(0xbcd8e8, { roughness: .02, metalness: .9 }), -1.85, 1.8, z, .03, 1.1, .8, 0, 0, 0, g);
  }
  mesh(G.box, white, -1.6, 1.1, -.35, .5, .1, 2.6, 0, 0, 0, g);
  for (let i = 0; i < 5; i++) mesh(G.cyl, matC([0x2a6ad8, 0xe04a3a, 0x2a2a2a, 0x2ab86a, 0xf2c230][i]), -1.6, 1.25, -1.4 + i * .4, .1, .25, .1, 0, 0, 0, g);
  // fascia sign and spinning barber pole
  const sign = new THREE.MeshStandardMaterial({ map: signTex(512, 128, 'Turkish Barbers', { bg: '#15233d', fg: '#f4f2ee', border: '#d9a63a', size: .48, sub: 'SKIN FADES · HOT TOWEL SHAVE · £12' }) });
  mesh(new THREE.PlaneGeometry(3.4, .85), sign, 2.24, 3.3, 0, 1, 1, 1, 0, Math.PI / 2, 0, g);
  mesh(G.box, navy, 2.18, 3.3, 0, .1, .95, 3.6, 0, 0, 0, g);
  const pole = new THREE.Group(); pole.position.set(2.3, 1.7, -1.75); g.add(pole);
  mesh(G.cyl, chrome, 0, .95, 0, .3, .12, .3, 0, 0, 0, pole); mesh(G.sph, chrome, 0, 1.05, 0, .26, .26, .26, 0, 0, 0, pole); mesh(G.cyl, chrome, 0, -.95, 0, .3, .12, .3, 0, 0, 0, pole);
  const pt = tex(64, 128, (c) => { c.fillStyle = '#fff'; c.fillRect(0, 0, 64, 128); for (let i = -4; i < 12; i++) { c.fillStyle = i % 2 ? '#c8202f' : '#1e3a78'; c.beginPath(); c.moveTo(0, i * 16); c.lineTo(64, i * 16 - 32); c.lineTo(64, i * 16 - 24); c.lineTo(0, i * 16 + 8); c.fill(); } }, 1, 1);
  const spin = mesh(new THREE.CylinderGeometry(.13, .13, 1.8, 16), new THREE.MeshStandardMaterial({ map: pt, roughness: .2 }), 0, 0, 0, 1, 1, 1, 0, 0, 0, pole);
  mesh(new THREE.CylinderGeometry(.17, .17, 1.82, 16, 1, true), glass, 0, 0, 0, 1, 1, 1, 0, 0, 0, pole);
  g.userData.pole = spin;
  // planters & sandwich board
  for (const z of [-2.2, 2.2]) { mesh(G.box, matC(0x333333), 2.3, .35, z, .6, .7, .6, 0, 0, 0, g); mesh(G.sph, matC(0x3f7a2a, { roughness: .9 }), 2.3, 1.0, z, .7, .9, .7, 0, 0, 0, g); }
  const ab = new THREE.MeshStandardMaterial({ map: menuTex(['WALK-INS', 'Skin fade  £12', 'Beard trim  £6', 'Hot towel  £8', 'Kids cut  £9', 'Ear & nose wax'], '#15233d', '#fff'), side: THREE.DoubleSide });
  mesh(new THREE.PlaneGeometry(.7, 1), ab, 3.1, .5, 1.2, 1, 1, 1, -.2, Math.PI / 2, 0, g);
  return g;
}
function chineseStall() {
  const g = new THREE.Group(), red = matC(0xb3161c, { roughness: .45 }), gold = matC(0xe2b23a, { roughness: .3, metalness: .8 }), dark = matC(0x1a1a1a, { roughness: .8 }), chrome = matC(0xc8ccd0, { roughness: .25, metalness: .9 }), wood = matC(0x5a2a14, { roughness: .6 });
  // trailer kiosk on two wheels with tow bar
  mesh(G.box, dark, 0, .5, 0, 2.2, .2, 4.2, 0, 0, 0, g);
  mesh(G.box, red, 0, 1.75, 0, 2.3, 2.3, 4, 0, 0, 0, g);
  mesh(G.box, gold, 0, .72, 0, 2.32, .1, 4.02, 0, 0, 0, g);
  wheel(g, -1.1, .45, 0); wheel(g, 1.1, .45, 0);
  mesh(G.box, chrome, 0, .55, 2.6, .12, .12, 1.4, 0, 0, 0, g); mesh(G.cyl, dark, 0, .3, 3.2, .1, .5, .1, 0, 0, 0, g);
  // pagoda roof: two flared tiers with upturned corners and ridge ornament
  for (const [y, w, d] of [[3.05, 3.4, 5], [3.65, 2.4, 3.6]]) {
    mesh(G.cone4, matC(0x1f6b3a, { roughness: .5 }), 0, y, 0, w * 1.42, .7, d * 1.42, 0, Math.PI / 4, 0, g);
    mesh(G.box, gold, 0, y - .34, 0, w, .08, d, 0, 0, 0, g);
    for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) mesh(G.cone, gold, sx * w / 2, y - .2, sz * d / 2, .12, .45, .12, sz * -.8, 0, sx * .8, g);
  }
  mesh(G.box, red, 0, 3.35, 0, 1.9, .3, 3.1, 0, 0, 0, g);
  mesh(G.sph, gold, 0, 4.1, 0, .3, .3, .3, 0, 0, 0, g);
  // serving window on +x: counter, woks, steam, lanterns, sign, menu
  mesh(G.box, matC(0x22160e), 1.16, 1.9, 0, .05, 1.1, 2.8, 0, 0, 0, g);
  mesh(G.box, wood, 1.4, 1.3, 0, .5, .1, 3, 0, 0, 0, g);
  for (const sx of [-1, 1]) mesh(G.box, gold, 1.17, 1.9, sx * 1.45, .08, 1.2, .1, 0, 0, 0, g);
  for (let i = 0; i < 3; i++) { mesh(G.sph, dark, .9, 1.55, -.9 + i * .9, .55, .18, .55, 0, 0, 0, g); mesh(G.cyl, wood, .9, 1.65, -.6 + i * .9, .05, .5, .05, 0, 0, 1.2, g); }
  for (let i = 0; i < 6; i++) { mesh(G.box, matC(0xf4f0e6), 1.45, 1.42, -1.2 + i * .45, .18, .16, .16, 0, .3, 0, g); }
  const sign = new THREE.MeshStandardMaterial({ map: signTex(512, 128, 'Golden Wok', { bg: '#b3161c', fg: '#ffd65a', border: '#ffd65a', size: .55, sub: 'CHINESE FOOD · NOODLES · DIM SUM' }) });
  mesh(new THREE.PlaneGeometry(3.4, .8), sign, 1.17, 2.7, 0, 1, 1, 1, 0, Math.PI / 2, 0, g);
  const mt = new THREE.MeshStandardMaterial({ map: menuTex(['MENU', 'Sweet & sour  £7', 'Chow mein  £6.5', 'Salt & pepper chips', 'Spring rolls  £4', 'Egg fried rice  £3'], '#b3161c', '#ffd65a') });
  mesh(new THREE.PlaneGeometry(.75, .95), mt, 1.17, 1.9, -1.9, 1, 1, 1, 0, Math.PI / 2, 0, g);
  // red paper lanterns with gold caps and tassels
  const lanterns = [];
  for (let i = 0; i < 4; i++) {
    const l = new THREE.Group(); l.position.set(1.7, 2.45, -1.5 + i); g.add(l);
    mesh(G.cyl, dark, 0, .25, 0, .02, .5, .02, 0, 0, 0, l);
    mesh(G.sph, new THREE.MeshStandardMaterial({ color: 0xe0201c, emissive: 0x801010, roughness: .6 }), 0, -.15, 0, .5, .42, .5, 0, 0, 0, l);
    for (const y of [.06, -.36]) mesh(G.cyl, gold, 0, y, 0, .22, .06, .22, 0, 0, 0, l);
    mesh(G.cyl, matC(0xffd65a), 0, -.55, 0, .03, .3, .03, 0, 0, 0, l);
    lanterns.push(l);
  }
  g.userData.lanterns = lanterns;
  // side panel dragon-ish gold frieze & cylinder bins
  for (let i = 0; i < 7; i++) mesh(G.box, gold, -1.16, 2.75, -1.6 + i * .53, .04, .12, .35, i % 2 ? .4 : -.4, 0, 0, g);
  { const lg = new THREE.MeshStandardMaterial({ map: signTex(256, 128, '金龍', { bg: '#b3161c', fg: '#ffd65a', size: .6, sub: 'GOLDEN WOK' }) }); mesh(new THREE.PlaneGeometry(2.4, 1.2), lg, -1.16, 1.75, 0, 1, 1, 1, 0, -Math.PI / 2, 0, g); }
  mesh(G.cyl, matC(0x2b5a2b), 2, .5, 2.3, .55, 1, .55, 0, 0, 0, g);
  STEAMERS.push([.9, 1.8, 0, g]);
  return g;
}
const VANS = [];
{
  const spots = [[-43, 5, curryVan], [-51, 13, barberPod], [-59, 21, chineseStall]];
  for (const [x, z, fn] of spots) {
    const v = fn(), ry = .72; v.position.set(x, CLIFF, z); v.rotation.y = ry; v.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); scene.add(v); VANS.push(v);
    const hx = Math.cos(ry), hz = -Math.sin(ry), sx = Math.sin(ry), sz = Math.cos(ry);
    const n = 5 + Math.floor(R() * 2);
    for (let i = 0; i < n; i++) {
      const f = makeFan(i + 7, true), qx = x + hx * 2.6 + sx * (i * .95 - .4) + rr(-.12, .12), qz = z + hz * 2.6 + sz * (i * .95 - .4) + rr(-.12, .12);
      f.g.position.set(qx, CLIFF, qz); f.g.rotation.y = (i === 0 ? Math.atan2(-hx, -hz) : Math.atan2(-sx, -sz)) + rr(-.2, .2);
      f.g.scale.setScalar(rr(1.05, 1.2)); f.queue = true; f.x = qx; f.z = qz; scene.add(f.g); CROWD.push(f);
    }
  }
}
/* V4: the green round the crowd and the shops. A banner and bunting behind the crowd, picnic tables under parasols and an A-board by each shop, deck chairs and a bin */
if (HDG) {
  const grp = new THREE.Group(); scene.add(grp); const Y = CLIFF, wood = matC(0x8a6a4a, { roughness: .85 }), white = matC(0xf4f1e8, { roughness: .7 }), steel = matC(0x9ea3a8, { metalness: .6, roughness: .4 });
  const ok = (x, z) => z < edgeZ(x) - 3;
  const pen = [matC(0xc8202f, { side: THREE.DoubleSide }), matC(0xf7f3ea, { side: THREE.DoubleSide }), matC(0x1e3a78, { side: THREE.DoubleSide })];
  const bunting = (x0, y0, z0, x1, y1, z1, n) => { for (let i = 0; i < n; i++) { const u = (i + .5) / n, sag = Math.sin(u * Math.PI) * .7; mesh(G.cone, pen[i % 3], lerp(x0, x1, u), lerp(y0, y1, u) - sag - .22, lerp(z0, z1, u), .34, .42, .03, Math.PI, Math.atan2(x1 - x0, z1 - z0) + Math.PI / 2, 0, grp); } };
  /* the banner behind the crowd */
  { const cx = -31, bz = -18.5, w = 8.5; for (const sx of [-1, 1]) { mesh(G.cyl, wood, cx + sx * w / 2, Y + 2.3, bz, .14, 4.6, .14, 0, 0, 0, grp); mesh(G.sph, matC(0xd9a63a, { metalness: .7, roughness: .3 }), cx + sx * w / 2, Y + 4.68, bz, .2, .2, .2, 0, 0, 0, grp); }
    const t = signTex(1024, 160, 'COME ON ENGLAND', { bg: '#f7f3ea', fg: '#c8202f', border: '#c8202f', size: .6, font: 'Arial Black, Impact, sans-serif', weight: 900 });
    mesh(new THREE.PlaneGeometry(w - .3, 1.3), new THREE.MeshStandardMaterial({ map: t, roughness: .8, side: THREE.DoubleSide }), cx, Y + 3.7, bz, 1, 1, 1, 0, 0, 0, grp);
    for (const sx of [-1, 1]) { const px = cx + (sx < 0 ? -12 : 7.5), pz = sx < 0 ? -6 : -7.5; /* clear of the corner tower */ mesh(G.cyl, wood, px, Y + 1.7, pz, .12, 3.4, .12, 0, 0, 0, grp); bunting(cx + sx * w / 2, Y + 4.5, bz, px, Y + 3.35, pz, 16); } }
  /* by each shop: a picnic table under a parasol and an A-board */
  const stripes = [stripeTex('#c8202f', '#f7f0de', 12), stripeTex('#1e3a78', '#f7f0de', 12), stripeTex('#2d7a4a', '#f7f0de', 12)];
  const boards = [['OPEN', 'Curry of the day', 'Chips and gravy', 'Mugs of tea'], ['WALK IN', 'Skin fade', 'Hot towel shave', 'No appointment'], ['OPEN', 'Salt and pepper chips', 'Spring rolls', 'Cash or card']];
  VANS.forEach((v, i) => { const ry = v.rotation.y, hx = Math.cos(ry), hz = -Math.sin(ry), sx = Math.sin(ry), sz = Math.cos(ry), x = v.position.x, z = v.position.z;
    const so = i === 0 ? -2.5 : 1.5, tx = x + hx * 6.6 + sx * so, tz = z + hz * 6.6 + sz * so;
    if (ok(tx, tz)) { const g = new THREE.Group(); g.position.set(tx, Y, tz); g.rotation.y = ry + i * .4; grp.add(g);
      mesh(G.cyl, wood, 0, .78, 0, 2.1, .08, 2.1, 0, 0, 0, g); mesh(G.cyl, wood, 0, .4, 0, .16, .8, .16, 0, 0, 0, g);
      for (const s of [-1, 1]) { mesh(G.box, wood, 0, .46, s * 1.35, 1.9, .07, .38, 0, 0, 0, g); for (const q of [-1, 1]) mesh(G.box, wood, q * .75, .23, s * 1.35, .08, .46, .3, 0, 0, 0, g); }
      mesh(G.cyl, steel, 0, 1.6, 0, .06, 2.6, .06, 0, 0, 0, g); mesh(G.cone, new THREE.MeshStandardMaterial({ map: stripes[i % 3], roughness: .8, side: THREE.DoubleSide }), 0, 2.75, 0, 3.4, .7, 3.4, 0, 0, 0, g);
      mesh(G.cyl, white, .45, .88, .2, .13, .13, .13, 0, 0, 0, g); mesh(G.cyl, matC(0xc8202f), -.4, .9, -.3, .1, .18, .1, 0, 0, 0, g); mesh(G.box, white, -.1, .83, .5, .4, .03, .3, 0, .4, 0, g); }
    const ax = x + hx * 3.4 - sx * 2.3, az = z + hz * 3.4 - sz * 2.3;
    if (ok(ax, az)) { const g = new THREE.Group(); g.position.set(ax, Y, az); g.rotation.y = ry + Math.PI / 2 + .3; grp.add(g); const mt = new THREE.MeshStandardMaterial({ map: menuTex(boards[i % 3], '#1c1c1c', '#f4f1e8'), roughness: .85 });
      for (const s of [-1, 1]) { const b = mesh(G.box, mt, 0, .62, s * .2, .8, 1.2, .04, s * .3, 0, 0, g); if (s < 0) b.rotation.y = Math.PI; } mesh(G.box, wood, 0, 1.2, 0, .84, .06, .12, 0, 0, 0, g); } });
  /* deck chairs facing the sea, and a bin */
  const chair = (x, z, t) => { if (!ok(x, z)) return; const g = new THREE.Group(); g.position.set(x, Y, z); g.rotation.y = Math.atan2(0 - x, 80 - z) + rr(-.25, .25); grp.add(g); const cm = new THREE.MeshStandardMaterial({ map: t, roughness: .85, side: THREE.DoubleSide });
    for (const s of [-1, 1]) { mesh(G.box, wood, s * .34, .42, -.1, .05, 1.25, .05, -.75, 0, 0, g); mesh(G.box, wood, s * .34, .3, .05, .05, 1, .05, .75, 0, 0, g); }
    mesh(G.box, cm, 0, .5, -.06, .64, 1.05, .02, -.8, 0, 0, g); };
  [[-19.5, -13, 0], [-17.8, -12.4, 1], [-42.5, -10, 2], [-44, -8.8, 0]].forEach(c => chair(c[0], c[1], stripes[c[2]]));
  { const bx = -21, bz = -3.5; if (ok(bx, bz)) { mesh(G.cyl, matC(0x1f4a2e, { roughness: .6 }), bx, Y + .5, bz, .8, 1, .8, 0, 0, 0, grp); mesh(G.cyl, matC(0x15301f), bx, Y + 1.03, bz, .86, .08, .86, 0, 0, 0, grp); } }
  grp.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  try { bakeStatic(grp); } catch (e) { console.warn('bake', e); }
}
/* the shops never move a part but their barber pole and lanterns: bake the rest of each down to a few meshes */
try { for (const v of VANS) bakeStatic(v, [v.userData.pole].concat(v.userData.lanterns || []).filter(Boolean)); } catch (e) { console.warn('bake', e); }
/* bake a model that never moves its parts into one mesh per material. The group keeps its place, its visibility and
   anything listed in skip (parts that are animated); every other visible mesh under it is merged and the originals are taken out. */
function bakeStatic(root, skip) {
  root.updateMatrixWorld(true); const inv = new THREE.Matrix4().copy(root.matrixWorld).invert(), B = new Map(), gone = [], m4 = new THREE.Matrix4(), nm = new THREE.Matrix3(), v = new THREE.Vector3();
  const skipSet = new Set(skip || []);
  const walk = (o, vis) => { if (skipSet.has(o)) return; vis = vis && o.visible; if (!vis) return;
    if (o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh && o.geometry && o.geometry.attributes.position && o.geometry.attributes.normal && !Array.isArray(o.material) && !o.children.length && !o.userData.keep && o.geometry.attributes.position.array.constructor === Float32Array) {
      const k = o.material.uuid + (o.castShadow ? 'c' : '') + (o.receiveShadow ? 'r' : '') + (o.renderOrder || 0); let b = B.get(k); if (!b) B.set(k, b = { mat: o.material, cs: o.castShadow, rs: o.receiveShadow, ro: o.renderOrder, list: [] }); b.list.push(o); return; }
    for (const c of o.children.slice()) walk(c, vis); };
  walk(root, true); let made = 0;
  for (const b of B.values()) { if (b.list.length < 2) continue;
    const uv = b.list.every(o => o.geometry.attributes.uv), col = b.list.every(o => o.geometry.attributes.color && o.geometry.attributes.color.itemSize === 3); let n = 0;
    const G = b.list.map(o => { const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry; n += g.attributes.position.count; return g; });
    const P = new Float32Array(n * 3), N = new Float32Array(n * 3), U = uv ? new Float32Array(n * 2) : null, C = col ? new Float32Array(n * 3) : null; let k = 0;
    b.list.forEach((o, i) => { const g = G[i], p = g.attributes.position, nn = g.attributes.normal; m4.multiplyMatrices(inv, o.matrixWorld); nm.getNormalMatrix(m4);
      for (let j = 0; j < p.count; j++, k++) { v.fromBufferAttribute(p, j).applyMatrix4(m4); P[k * 3] = v.x; P[k * 3 + 1] = v.y; P[k * 3 + 2] = v.z; v.fromBufferAttribute(nn, j).applyMatrix3(nm).normalize(); N[k * 3] = v.x; N[k * 3 + 1] = v.y; N[k * 3 + 2] = v.z;
        if (U) { U[k * 2] = g.attributes.uv.getX(j); U[k * 2 + 1] = g.attributes.uv.getY(j); } if (C) { C[k * 3] = g.attributes.color.getX(j); C[k * 3 + 1] = g.attributes.color.getY(j); C[k * 3 + 2] = g.attributes.color.getZ(j); } }
      if (g !== o.geometry) g.dispose(); gone.push(o); });
    const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.BufferAttribute(P, 3)); out.setAttribute('normal', new THREE.BufferAttribute(N, 3)); if (U) out.setAttribute('uv', new THREE.BufferAttribute(U, 2)); if (C) out.setAttribute('color', new THREE.BufferAttribute(C, 3));
    const mm = new THREE.Mesh(out, b.mat); mm.castShadow = b.cs; mm.receiveShadow = b.rs; mm.renderOrder = b.ro || 0; mm.userData.baked = b.list.length; root.add(mm); made++; }
  for (const o of gone) if (o.parent) o.parent.remove(o);
  return [gone.length, made];
}
function updateVans(t, dt) {
  for (const [lx, ly, lz, g] of STEAMERS) if (R() < dt * 8) { const p = g.localToWorld(_s.set(lx, ly, lz)); FX.add(p.x + rr(-.4, .4), p.y, p.z + rr(-.4, .4), rr(-.1, .1), rr(.8, 1.4), rr(-.1, .1), rr(1.2, 2), .3, 1.4, .95, .95, .95, .35, .3, 0); }
  for (const v of VANS) { if (v.userData.pole) v.userData.pole.rotation.y -= dt * 2.5; if (v.userData.lanterns) v.userData.lanterns.forEach((l, i) => l.rotation.z = Math.sin(t * 1.6 + i) * .08); }
}
// ================= crowd litter thrown into the sea =================
const TRASH = [], TRASH_T = {};
{
  const card = matC(0xb98a52, { roughness: .95 }), cardD = matC(0x8f6536, { roughness: 1 });
  const SLOG = ['ENOUGH!', 'OI!', 'ENGERLAND', "WHERE'S MY TEA", 'BRING BACK 1966', 'NOT IN MY SEA', 'CHIPS NOT SHIPS'];
  TRASH_T.sign = SLOG.map(txt => {
    const g = new THREE.Group();
    const face = new THREE.MeshStandardMaterial({ map: tex(256, 160, (c) => { c.fillStyle = '#c99a5e'; c.fillRect(0, 0, 256, 160); c.fillStyle = 'rgba(90,60,30,.25)'; for (let i = 0; i < 9; i++) c.fillRect(0, i * 18 + 6, 256, 2); c.strokeStyle = '#6a4a26'; c.lineWidth = 3; c.strokeRect(4, 4, 248, 152); c.save(); c.translate(128, 82); c.rotate(-.05); c.fillStyle = '#c8202f'; c.font = `900 ${txt.length > 10 ? 30 : 44}px Impact, Arial Black, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, 0, 0); c.restore(); c.fillStyle = 'rgba(40,20,0,.25)'; c.beginPath(); c.arc(200, 120, 14, 0, 7); c.fill(); }), roughness: .95 });
    const board = new THREE.BoxGeometry(1.6, 1, .05), mats = [cardD, cardD, cardD, cardD, face, face];
    const b = new THREE.Mesh(board, mats); b.position.y = .7; g.add(b);
    mesh(G.box, cardD, .8, .25, 0, .05, 1, .035, 0, 0, .25, g); // torn flap
    mesh(G.cyl, matC(0x9a7650, { roughness: .9 }), 0, -.15, -.05, .04, 1.3, .04, 0, 0, 0, g);
    return g;
  });
  // black bin bag with tie and lumpy shape
  { const g = new THREE.Group(), geo = new THREE.SphereGeometry(.5, 18, 14), p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = 1 + .12 * Math.sin(x * 9 + y * 4) * Math.cos(z * 7) + (y > .3 ? -.25 * (y - .3) * 3 : 0); p.setXYZ(i, x * n, y * n * 1.15, z * n); }
    geo.computeVertexNormals(); const bm = new THREE.MeshStandardMaterial({ color: 0x15171a, roughness: .25, metalness: .1 });
    g.add(new THREE.Mesh(geo, bm)); mesh(G.cyl, bm, 0, .62, 0, .09, .2, .09, 0, 0, 0, g);
    for (const s of [-1, 1]) mesh(G.sph, bm, s * .1, .76, 0, .1, .05, .06, 0, 0, s * .6, g);
    mesh(G.sph, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .3, transparent: true, opacity: .35 }), .18, .2, .32, .14, .1, .05, 0, 0, 0, g);
    TRASH_T.bag = [g]; }
  // crushed lager cans
  TRASH_T.can = [0xc8202f, 0x1e7a3a, 0xd4b13a].map(col => { const g = new THREE.Group(), geo = new THREE.CylinderGeometry(.13, .13, .42, 16, 4), p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const y = p.getY(i), k = 1 - .35 * Math.max(0, Math.sin((y + .05) * 9)); p.setX(i, p.getX(i) * k); }
    geo.computeVertexNormals(); g.add(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: col, metalness: .7, roughness: .3 })));
    for (const y of [.21, -.21]) mesh(G.cyl, matC(0xcfd4d8, { metalness: .9, roughness: .25 }), 0, y, 0, .13, .02, .13, 0, 0, 0, g);
    mesh(G.box, matC(0xffffff), 0, 0, .125, .12, .1, .01, 0, 0, 0, g); g.scale.setScalar(2.2); return g; });
  // takeaway box with lid open
  { const g = new THREE.Group(), w = matC(0xf2efe6, { roughness: .9 });
    mesh(G.box, w, 0, .12, 0, .7, .24, .5, 0, 0, 0, g);
    const lid = new THREE.Group(); lid.position.set(0, .24, -.25); lid.rotation.x = -1.1; g.add(lid); mesh(G.box, w, 0, 0, .25, .7, .03, .5, 0, 0, 0, lid);
    mesh(G.box, matC(0xd6b24a, { roughness: .8 }), 0, .2, 0, .6, .06, .4, 0, 0, 0, g); // chips
    for (let i = 0; i < 6; i++) mesh(G.box, matC(0xe8c25a), rr(-.25, .25), .26, rr(-.15, .15), .05, .05, .32, 0, rr(-1, 1), 0, g);
    TRASH_T.box = [g]; }
  // traffic cone
  { const g = new THREE.Group(); mesh(G.box, matC(0x1a1a1a), 0, .03, 0, .6, .06, .6, 0, 0, 0, g);
    const c = new THREE.Mesh(new THREE.ConeGeometry(.24, .9, 18), matC(0xff6a12, { roughness: .6 })); c.position.y = .5; g.add(c);
    for (const y of [.4, .62]) mesh(G.cyl, matC(0xf4f4f4, { roughness: .4 }), 0, y, 0, .24 - (y - .05) * .25, .08, .24 - (y - .05) * .25, 0, 0, 0, g);
    TRASH_T.cone = [g]; }
  // e-scooters
  TRASH_T.scoot = [0x2ecc40, 0xff3e7f, 0x1a1a1a].map(col => {
    const g = new THREE.Group(), body = new THREE.MeshStandardMaterial({ color: col, roughness: .35, metalness: .3 }), blk = matC(0x161616, { roughness: .6 }), al = matC(0xb8bec4, { metalness: .8, roughness: .3 });
    mesh(G.box, body, 0, .18, 0, .2, .07, 1.1, 0, 0, 0, g); mesh(G.box, blk, 0, .225, 0, .17, .015, .95, 0, 0, 0, g);
    mesh(G.box, body, 0, .2, -.6, .12, .05, .2, -.4, 0, 0, g); // rear fender
    const stem = new THREE.Group(); stem.position.set(0, .2, .5); stem.rotation.x = .25; g.add(stem);
    mesh(G.cyl, al, 0, .55, 0, .04, 1.1, .04, 0, 0, 0, stem); mesh(G.cyl, body, 0, .3, 0, .055, .35, .055, 0, 0, 0, stem);
    mesh(G.cyl, al, 0, 1.1, 0, .03, .55, .03, 0, 0, Math.PI / 2, stem);
    for (const s of [-1, 1]) mesh(G.cyl, blk, s * .26, 1.1, 0, .04, .12, .04, 0, 0, Math.PI / 2, stem);
    mesh(G.box, matC(0xffffcc, { emissive: 0xffffaa, emissiveIntensity: .6 }), 0, .95, .05, .08, .05, .04, 0, 0, 0, stem);
    for (const z of [-.55, .58]) { const wg = new THREE.Mesh(new THREE.TorusGeometry(.12, .045, 8, 18), blk); wg.position.set(0, .12, z); wg.rotation.y = Math.PI / 2; g.add(wg); mesh(G.cyl, al, 0, .12, z, .07, .06, .07, 0, 0, Math.PI / 2, g); }
    mesh(G.box, matC(0xffffff), .101, .18, .1, .005, .05, .3, 0, 0, 0, g); // brand stripe
    return g; });
  for (const k in TRASH_T) TRASH_T[k].forEach(g => g.traverse(o => { if (o.isMesh) o.castShadow = true; }));
}
const TRASH_W = [['sign', 4], ['bag', 2], ['can', 2.5], ['box', 1.5], ['cone', 1], ['scoot', 1.6]];
let trashNext = 3;
function throwTrash(f) {
  if (TRASH.length > 26) return;
  const fans = CROWD.filter(c => !c.queue); f = f || fans[Math.floor(R() * fans.length)]; if (!f) return;
  let tot = TRASH_W.reduce((a, b) => a + b[1], 0), r = R() * tot, kind = 'sign'; for (const [k, w] of TRASH_W) { if ((r -= w) <= 0) { kind = k; break; } }
  const tp = TRASH_T[kind], g = tp[Math.floor(R() * tp.length)].clone(true), mats = [];
  g.traverse(o => { if (o.isMesh) { o.material = Array.isArray(o.material) ? o.material.map(m => { const c = m.clone(); c.transparent = true; c.userData.o0 = c.opacity; mats.push(c); return c; }) : (() => { const c = o.material.clone(); c.transparent = true; c.userData.o0 = c.opacity; mats.push(c); return c; })(); } });
  const s0 = f.g.scale.x, x0 = f.x + rr(-.3, .3), z0 = f.z, y0 = CLIFF + 2.1 * s0;
  const tx = x0 + rr(-5, 5), tz = landZ(tx) + rr(3, 15), T = rr(1.5, 2.1), gr = 18;
  g.position.set(x0, y0, z0); g.rotation.set(R() * 6, R() * 6, R() * 6); scene.add(g);
  TRASH.push({ g, mats, kind, vx: (tx - x0) / T, vz: (tz - z0) / T, vy: (0 - y0) / T + .5 * gr * T, gr, spin: [rr(-5, 5), rr(-5, 5), rr(-5, 5)], st: 'air', age: 0, ph: R() * 6, sink: kind === 'can' || kind === 'scoot' || kind === 'cone' ? 1.6 : kind === 'bag' ? .8 : .5, life: rr(20, 30) });
  f.throwT = performance.now() / 1000; GAME.cheer = Math.min(1.5, (GAME.cheer || 0) + .3);
}
function updateTrash(t, dt) {
  if (CROWD.length && (trashNext -= dt) <= 0) { trashNext = rr(2.5, 6) / (1 + (GAME.cheer || 0) * .6); throwTrash(); }
  for (let i = TRASH.length - 1; i >= 0; i--) {
    const q = TRASH[i], g = q.g; q.age += dt;
    if (q.st === 'air') {
      q.vy -= q.gr * dt; g.position.x += q.vx * dt; g.position.y += q.vy * dt; g.position.z += q.vz * dt;
      g.rotation.x += q.spin[0] * dt; g.rotation.y += q.spin[1] * dt; g.rotation.z += q.spin[2] * dt;
      if (g.position.y <= .15) { q.st = 'sea'; q.t0 = q.age; g.position.y = .1; FX.add(g.position.x, .3, g.position.z, 0, 3, 0, .5, .6, 1.4, .95, .97, 1, .8, 0, 9); try { AU.noise(.3, 'lowpass', 900, .08, 1); } catch (_) {} q.rx = g.rotation.x; q.rz = g.rotation.z; q.flat = q.kind === 'sign' || q.kind === 'box' ? -Math.PI / 2 : q.kind === 'scoot' ? 0 : q.rx; }
    } else {
      const k = (q.age - q.t0) / q.life, fade = Math.max(0, 1 - k);
      // settle onto the water, bob, then slowly go under
      g.rotation.x += ((q.kind === 'sign' || q.kind === 'box' ? q.flat : g.rotation.x) - g.rotation.x) * Math.min(1, dt * 1.5);
      g.rotation.z += Math.sin(t * 1.3 + q.ph) * .002;
      g.position.y = Math.sin(t * 1.6 + q.ph) * .08 - k * k * q.sink * 2 - .05;
      g.position.x += Math.sin(t * .3 + q.ph) * .15 * dt; g.position.z -= .25 * dt;
      for (const m of q.mats) { m.opacity = fade * m.userData.o0; m.depthWrite = fade > .6; }
      if (k >= 1) { scene.remove(g); for (const m of q.mats) m.dispose(); TRASH.splice(i, 1); }
    }
  }
}

// ================= marine life =================
const MARINE = [];
// smooth countershaded body: lathe profile along z, flattened, darker on the back, pale on the belly
function bodyGeo(prof, segs, sx, sy, top, bot, spots) {
  const g = new THREE.LatheGeometry(prof.map(p => new THREE.Vector2(p[0], p[1])), segs); g.rotateX(Math.PI / 2);
  const p = g.attributes.position, col = new Float32Array(p.count * 3), c = new THREE.Color(), ct = new THREE.Color(top), cb = new THREE.Color(bot);
  let ymax = 0; for (let i = 0; i < p.count; i++) ymax = Math.max(ymax, Math.abs(p.getY(i)));
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) * sx, y = p.getY(i) * sy, z = p.getZ(i); p.setXYZ(i, x, y, z);
    const k = clamp(.5 + y / (ymax * sy * 1.2) + Math.sin(z * 3.1 + x * 5) * .04, 0, 1);
    c.copy(cb).lerp(ct, smoothstep(k, .35, .6));
    if (spots && R() < spots) c.multiplyScalar(rr(.55, .8));
    col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals(); return g;
}
function smoothstep(x, a, b) { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
function finGeo(pts, th) { const sh = new THREE.Shape(); sh.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) sh.quadraticCurveTo(pts[i][0], pts[i][1], pts[i][2], pts[i][3]); const g = new THREE.ExtrudeGeometry(sh, { depth: th, bevelEnabled: true, bevelThickness: th * .6, bevelSize: th * .6, bevelSegments: 2, curveSegments: 10 }); g.translate(0, 0, -th / 2); g.computeVertexNormals(); return g; }
function makeSeal() {
  const g = new THREE.Group(), skin = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .62, metalness: 0 }), dark = matC(0x0d0c0b, { roughness: .2 });
  // grey seal: tapered torpedo body, thick neck, rounded skull, dog-like muzzle
  const prof = [[0, -1.55], [.18, -1.45], [.38, -1.2], [.58, -.8], [.72, -.3], [.76, .1], [.72, .5], [.58, .85], [.42, 1.05], [.36, 1.2], [.4, 1.38], [.38, 1.58], [.28, 1.78], [.2, 1.9], [.1, 1.97], [0, 2]];
  const body = new THREE.Mesh(bodyGeo(prof, 22, 1, .82, 0x3b3d40, 0x8c8780, .08), skin); g.add(body);
  // muzzle pads, nose, eyes, whiskers
  for (const sx of [-1, 1]) {
    mesh(G.sph, skin.clone(), sx * .09, -.02, 1.9, .16, .14, .14, 0, 0, 0, g).material.color.set(0x8e857a);
    mesh(G.sph, dark, sx * .045, .05, 1.99, .05, .035, .03, 0, 0, 0, g);
    mesh(G.sph, dark, sx * .2, .16, 1.68, .11, .12, .1, 0, sx * .5, 0, g);
    mesh(G.sph, matC(0xffffff, { roughness: .1 }), sx * .22, .2, 1.72, .025, .025, .02, 0, 0, 0, g);
    for (let w = 0; w < 4; w++) mesh(G.box, matC(0xe9e4d8), sx * .28, -.02 - w * .025, 1.9, .42, .008, .008, 0, sx * (.15 + w * .12), sx * (w - 1.5) * .06, g);
    // fore-flippers with claws
    const ff = mesh(finGeo([[0, 0], [.35, -.05, .5, -.12], [.5, .08, 0, .14]], .05), matC(0x3f3a35, { roughness: .4 }), sx * .55, -.35, .75, 1, 1, 1, 0, sx * -.6, sx * -.5, g); ff.scale.x = sx;
  }
  // hind flippers spread like a fan
  for (const sx of [-1, 1]) { const hf = mesh(finGeo([[0, 0], [.1, -.35, .05, -.55], [.25, -.4, .28, -.5], [.22, -.2, .06, 0]], .04), matC(0x3a3631, { roughness: .4 }), sx * .08, 0, -1.45, 1, 1, 1, Math.PI / 2, 0, sx * .2, g); hf.scale.x = sx; }
  g.scale.setScalar(1.3); g.userData.sink = .62; return g;
}
function makeWhale() {
  const g = new THREE.Group(), skin = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .45, metalness: .05 }), finM = new THREE.MeshStandardMaterial({ color: 0x2a313b, roughness: .5 }), pale = matC(0xd4d6d8, { roughness: .6 });
  // humpback: deep chest, long tapering tail stock, broad flat head
  const prof = [[0, -12], [.55, -11.4], [.9, -10], [1.4, -8], [2.2, -5.5], [2.9, -2.5], [3.2, 0], [3.15, 2.5], [2.9, 4.5], [2.5, 6.2], [1.9, 7.6], [1.2, 8.6], [.5, 9.2], [0, 9.4]];
  const body = new THREE.Mesh(bodyGeo(prof, 28, 1.05, .72, 0x202833, 0xcfd2d4, .02), skin); g.add(body);
  // ventral throat grooves
  for (let i = -5; i <= 5; i++) mesh(G.box, matC(0x9aa0a6, { roughness: .6 }), i * .26, -2.05 + Math.abs(i) * .03, 5.2, .06, .05, 6.5, 0, 0, i * .07, g);
  // head knobs (tubercles) and blowhole
  for (let i = 0; i < 12; i++) mesh(G.sph, matC(0x1a2028, { roughness: .6 }), (i % 3 - 1) * .5, 1.45 - Math.abs(i % 3 - 1) * .15, 6.2 + Math.floor(i / 3) * .7, .22, .16, .22, 0, 0, 0, g);
  mesh(G.sph, matC(0x0b0e12), -.15, 1.6, 4.8, .14, .06, .3, 0, .2, 0, g); mesh(G.sph, matC(0x0b0e12), .15, 1.6, 4.8, .14, .06, .3, 0, -.2, 0, g);
  // eyes and mouth line
  for (const sx of [-1, 1]) { mesh(G.sph, matC(0x0b0e12, { roughness: .2 }), sx * 2.35, .05, 4.7, .16, .2, .26, 0, 0, 0, g); mesh(G.box, matC(0x0b0e12), sx * 1.9, -.45, 6.6, .05, .06, 5, 0, sx * .26, sx * .08, g); }
  // small dorsal fin on a hump
  mesh(G.sph, finM, 0, 1.75, -4.5, 1, .6, 2.4, 0, 0, 0, g);
  const df = mesh(finGeo([[0, 0], [.4, .5, .9, .7], [.6, .2, 1.6, 0]], .25), finM, 0, 2, -5.2, 1, 1, 1, 0, Math.PI / 2, 0, g);
  // very long pectoral flippers with scalloped leading edge, pale underside
  for (const sx of [-1, 1]) {
    const pf = new THREE.Group(); pf.position.set(sx * 2.6, -1.1, 3.4); pf.rotation.set(0, sx * .9, sx * -.45); g.add(pf);
    const L = 6.5; mesh(finGeo([[0, -.6], [L * .4, -.9, L, -.25], [L * .55, .55, 0, .6]], .16), pale, 0, 0, 0, sx, 1, 1, -Math.PI / 2, 0, 0, pf);
    mesh(finGeo([[0, -.6], [L * .4, -.9, L, -.25], [L * .55, .55, 0, .6]], .1), finM, 0, .08, 0, sx, 1, .9, -Math.PI / 2, 0, 0, pf);
    for (let k = 1; k < 6; k++) mesh(G.sph, pale, sx * k * L / 6.5, 0, .55 - k * .07, .32, .2, .26, 0, 0, 0, pf);
    g.userData['pf' + sx] = pf;
  }
  // tail flukes: wide, notched, serrated trailing edge, pale underside
  const fl = new THREE.Group(); fl.position.set(0, 0, -11.6); g.add(fl);
  const fluke = [[0, 0], [1.8, .4, 4.2, -1.4], [4.6, -2.4, 3.6, -2.6], [2.6, -1.7, 1.6, -2.1], [.6, -1.6, 0, -1]];
  for (const sx of [-1, 1]) { const f = mesh(finGeo(fluke, .14), finM, 0, 0, 0, sx, 1, 1, -Math.PI / 2, 0, 0, fl); const u = mesh(finGeo(fluke, .08), pale, 0, -.1, 0, sx * .97, .97, 1, -Math.PI / 2, 0, 0, fl); }
  g.userData.fl = fl; g.userData.sink = 2.0; g.scale.setScalar(.85); return g;
}
/* ---------- bonus dolphins (model only for now): a bottlenose with a coloured glow above the water so it stands out as a target ---------- */
let _dolGlowT = null;
function dolGlowTex() {
  if (_dolGlowT) return _dolGlowT; const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.25, 'rgba(255,255,255,.75)'); g.addColorStop(.6, 'rgba(255,255,255,.18)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 128, 128); _dolGlowT = new THREE.CanvasTexture(c); return _dolGlowT;
}
const DOL_COLS = { gold: 0xff9a1a, cyan: 0x3ef0ff, pink: 0xff4fd8, green: 0x5dff6a };
function makeDolphin(glow) {
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const skin = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .28, metalness: .05 }), finM = new THREE.MeshStandardMaterial({ color: 0x4a5660, roughness: .3 }), dark = matC(0x0b0d10, { roughness: .15 });
  // bottlenose: slim tail stock, full chest, a rounded melon, then a short beak below it
  const prof = [[0, -1.6], [.06, -1.52], [.09, -1.3], [.13, -1.0], [.21, -.62], [.31, -.22], [.38, .15], [.4, .42], [.38, .68], [.33, .9], [.26, 1.06], [.18, 1.16], [.09, 1.22], [0, 1.24]];
  body.add(new THREE.Mesh(bodyGeo(prof, 24, .86, 1, 0x3e4954, 0xd9dde0), skin));
  mesh(G.sph, matC(0x6b7680, { roughness: .3 }), 0, -.1, 1.28, .19, .15, .5, .06, 0, 0, body).geometry = new THREE.SphereGeometry(.5, 14, 10); // the beak
  mesh(G.sph, matC(0xe9ecee, { roughness: .3 }), 0, -.16, 1.24, .16, .08, .44, .08, 0, 0, body); // pale lower jaw
  for (const sx of [-1, 1]) {
    mesh(G.sph, dark, sx * .25, .02, .98, .06, .05, .07, 0, 0, 0, body); // eye
    mesh(G.sph, matC(0xffffff, { roughness: .1 }), sx * .27, .035, 1.0, .018, .018, .015, 0, 0, 0, body);
    mesh(G.box, matC(0x2a3036), sx * .11, -.135, 1.34, .012, .012, .38, 0, sx * .12, 0, body); // the smile line
    const pf = mesh(finGeo([[0, 0], [.18, -.08, .38, -.05], [.2, .06, 0, .12]], .03), finM, sx * .3, -.2, .62, 1, 1, 1, 0, sx * -.5, sx * -.55, body); pf.scale.x = sx; // pectoral flipper
  }
  mesh(G.sph, dark, 0, .37, .72, .05, .02, .03, 0, 0, 0, body); // blowhole
  mesh(finGeo([[0, 0], [.08, .3, .3, .44], [.18, .22, .4, 0]], .04), finM, 0, .3, .2, 1, 1, 1, 0, Math.PI / 2, 0, body); // falcate dorsal fin, tip swept back
  const fl = new THREE.Group(); fl.position.set(0, 0, -1.55); body.add(fl);
  const fluke = [[0, 0], [.22, .05, .5, -.18], [.56, -.3, .44, -.32], [.3, -.22, .16, -.26], [.06, -.2, 0, -.12]];
  for (const sx of [-1, 1]) { const f = mesh(finGeo(fluke, .03), finM, 0, 0, 0, sx, 1, 1, -Math.PI / 2, 0, 0, fl); }
  g.userData.fl = fl; g.userData.body = body;
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  // the glow: a halo sprite riding above it, a soft light on the body, and a ring on the water
  const col = new THREE.Color(DOL_COLS[glow] || glow || DOL_COLS.gold);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: dolGlowTex(), color: col, transparent: true, opacity: .95, blending: THREE.AdditiveBlending, depthWrite: false }));
  halo.scale.set(3.2, 3.2, 1); halo.position.y = 1.4; g.add(halo);
  const core = new THREE.Sprite(new THREE.SpriteMaterial({ map: dolGlowTex(), color: 0xffffff, transparent: true, opacity: .8, blending: THREE.AdditiveBlending, depthWrite: false }));
  core.scale.set(.9, .9, 1); core.position.y = 1.4; g.add(core);
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(.05, .32, 2.4, 16, 1, true), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .1, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  beam.position.y = 2.5; g.add(beam);
  const ring = new THREE.Mesh(new THREE.RingGeometry(1.5, 2.1, 40), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .6, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  ring.rotation.x = -Math.PI / 2; ring.position.y = .05; g.add(ring);
  const lt = new THREE.PointLight(col, 1.2, 6, 2); lt.position.y = 1.2; g.add(lt);
  for (let i = 0; i < 4; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: dolGlowTex(), color: col, transparent: true, opacity: .9, blending: THREE.AdditiveBlending, depthWrite: false })); sp.scale.set(.35, .35, 1); g.add(sp); }
  g.userData.glow = { halo, core, beam, ring, lt, col, sparks: g.children.filter(o => o.isSprite).slice(2) };
  g.scale.setScalar(1.25); return g;
}
/* the glow pulses, the ring widens, little sparks orbit the halo */
function dolGlowTick(g, t) {
  { const ic = g.userData.icon; if (ic) { const d = camera.position.distanceTo(g.position), k = Math.max(1.5, d * .032) / g.scale.x; ic.scale.set(k, k, 1); ic.position.y = 1.6 + k * .55 + Math.sin(t * 3) * .1; } } // grows with range so it reads the same from the clifftop
  const G2 = g.userData.glow; if (!G2) return; const p = .5 + .5 * Math.sin(t * 4);
  G2.halo.material.opacity = .65 + .35 * p; G2.halo.scale.setScalar(2.8 + p * .8); G2.lt.intensity = .9 + p * .8;
  const rk = (t * .8) % 1; G2.ring.scale.setScalar(1 + rk * .9); G2.ring.material.opacity = .65 * (1 - rk);
  G2.sparks.forEach((s, i) => { const a = t * 2.2 + i * Math.PI / 2; s.position.set(Math.cos(a) * 1.1, 1.4 + Math.sin(t * 3 + i) * .35, Math.sin(a) * 1.1); });
}
/* test hook: line up one of each colour on the sea, mid-leap and swimming */
function dolDemo(x, z) {
  const out = []; Object.keys(DOL_COLS).forEach((k, i) => { const d = makeDolphin(k); d.position.set(x + (i - 1.5) * 7, i === 1 ? 1.6 : .15, z); d.rotation.y = Math.PI / 2 + (i - 1.5) * .3; if (i === 1) { d.userData.body.rotation.x = -.4; d.userData.glow.ring.position.y = -1.6 / 1.25; } scene.add(d); out.push(d); });
  return out;
}
/* ---------- bonus dolphins (V3, dev only for now): one pops up now and then during a wave, porpoising along with a coloured glow.
   The colour tells you the perk; shoot it to get the perk. Everything but the nuke lasts 10 seconds. ---------- */
var DOLP = { k: null, t: 0, next: 0, a: null };
const DOL_PERKS = {
  insta: { n: 'Instakill', d: 'Every hit sinks a boat', col: 0xff3b3b, w: 26 },
  reload: { n: 'Full reload', d: 'Everything reloaded, call-ins free for 10 s', col: 0x5dff6a, w: 26 },
  rapid: { n: 'No reload', d: 'Super fast fire rate', col: 0x3ef0ff, w: 26 },
  msl: { n: 'Missile mode', d: 'All guns fire missiles', col: 0xc45cff, w: 18 },
  nuke: { n: 'Nuke', d: 'A free nuke on the Channel', col: 0xff9a1a, w: 4 },
};
const DOL_DUR = 10;
const dolOn = () => (typeof devSave === 'function' && devSave()) || (typeof V3_LIVE !== 'undefined' && V3_LIVE);
const bossWave = () => RUN.wave % 5 === 0;
/* Instakill never turns up on a boss wave (every 5th): the bosses have to be fought properly */
function dolPick() { const ok = k => !(k === 'insta' && bossWave()); let s = 0; for (const k in DOL_PERKS) if (ok(k)) s += DOL_PERKS[k].w; let r = R() * s; for (const k in DOL_PERKS) { if (!ok(k)) continue; r -= DOL_PERKS[k].w; if (r <= 0) return k; } return 'reload'; }
/* a badge over each dolphin showing its perk: a skull (instakill), a pistol with a reload arrow, a lightning bolt (no reload),
   a missile, and the radiation trefoil (nuke); drawn once per perk on a 256 px canvas */
const _dolIcons = {};
function dolIcon(k) {
  if (_dolIcons[k]) return _dolIcons[k];
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), col = '#' + new THREE.Color(DOL_PERKS[k].col).getHexString();
  x.beginPath(); x.arc(128, 128, 112, 0, TAU); x.fillStyle = 'rgba(8,14,22,.82)'; x.fill(); x.lineWidth = 12; x.strokeStyle = col; x.stroke();
  x.fillStyle = col; x.strokeStyle = col; x.lineCap = 'round'; x.lineJoin = 'round';
  if (k === 'insta') { // skull
    x.beginPath(); x.arc(128, 112, 56, Math.PI * .85, Math.PI * .15); x.lineTo(166, 178); x.lineTo(90, 178); x.closePath(); x.fill();
    x.fillStyle = 'rgba(8,14,22,1)'; x.beginPath(); x.arc(106, 118, 15, 0, TAU); x.arc(150, 118, 15, 0, TAU); x.fill();
    x.beginPath(); x.moveTo(128, 136); x.lineTo(119, 154); x.lineTo(137, 154); x.closePath(); x.fill();
    for (let i = 0; i < 4; i++) x.fillRect(100 + i * 16, 166, 6, 14);
  } else if (k === 'reload') { // pistol with a circular reload arrow round it
    x.lineWidth = 10; x.beginPath(); x.arc(128, 128, 82, -Math.PI * .35, Math.PI * 1.35); x.stroke();
    const ax = 128 + Math.cos(-Math.PI * .35) * 82, ay = 128 + Math.sin(-Math.PI * .35) * 82; x.beginPath(); x.moveTo(ax + 20, ay - 4); x.lineTo(ax - 8, ay - 20); x.lineTo(ax - 4, ay + 16); x.closePath(); x.fill();
    x.fillRect(78, 104, 104, 26); x.fillRect(170, 98, 8, 8); // slide and front sight
    x.beginPath(); x.moveTo(84, 128); x.lineTo(120, 128); x.lineTo(112, 176); x.lineTo(84, 176); x.closePath(); x.fill(); // grip
    x.lineWidth = 7; x.beginPath(); x.arc(126, 138, 12, 0, Math.PI); x.stroke(); // trigger guard
  } else if (k === 'rapid') { // lightning bolt
    x.beginPath(); x.moveTo(146, 36); x.lineTo(78, 140); x.lineTo(122, 140); x.lineTo(104, 220); x.lineTo(180, 106); x.lineTo(134, 106); x.closePath(); x.fill();
  } else if (k === 'msl') { // a missile climbing to the right
    x.save(); x.translate(128, 132); x.rotate(-Math.PI / 4);
    x.beginPath(); x.moveTo(84, 0); x.quadraticCurveTo(62, -18, 40, -18); x.lineTo(-56, -18); x.lineTo(-56, 18); x.lineTo(40, 18); x.quadraticCurveTo(62, 18, 84, 0); x.fill();
    x.beginPath(); x.moveTo(-30, -18); x.lineTo(-68, -46); x.lineTo(-70, -18); x.fill(); x.beginPath(); x.moveTo(-30, 18); x.lineTo(-68, 46); x.lineTo(-70, 18); x.fill();
    x.fillStyle = '#fff3c0'; x.beginPath(); x.moveTo(-58, -12); x.lineTo(-96, 0); x.lineTo(-58, 12); x.fill(); x.restore();
  } else if (k === 'nuke') { // radiation trefoil
    for (let i = 0; i < 3; i++) { const a0 = -Math.PI / 2 + i * TAU / 3 - Math.PI / 6, a1 = a0 + Math.PI / 3; x.beginPath(); x.arc(128, 128, 84, a0, a1); x.arc(128, 128, 26, a1, a0, true); x.closePath(); x.fill(); }
    x.beginPath(); x.arc(128, 128, 16, 0, TAU); x.fill();
  }
  const t = new THREE.CanvasTexture(c); t.anisotropy = 4; _dolIcons[k] = t; return t;
}
function spawnDolphin(want) {
  const pk = DOL_PERKS[want] && !(want === 'insta' && bossWave() && !devSave()) ? want : dolPick(), g = makeDolphin(DOL_PERKS[pk].col); scene.add(g);
  const ic = new THREE.Sprite(new THREE.SpriteMaterial({ map: dolIcon(pk), transparent: true, depthWrite: false, depthTest: false })); ic.scale.set(1.5, 1.5, 1); ic.position.y = 2.3; ic.renderOrder = 5; g.add(ic); g.userData.icon = ic;
  let fromL = R() < .5, x = fromL ? -70 : 62, z = rr(80, 150), hd = (fromL ? 1 : -1) * Math.PI / 2 + rr(-.25, .25);
  if (JF.on && JF.kind === 'ship' && JF.m) { /* at sea in a ship: it surfaces somewhere ahead of you, crossing your bow */
    const P = JF.m.position, b = JF.hy + rr(-.5, .5), d = rr(70, 150); x = P.x + Math.sin(b) * d; z = Math.max(edgeZ(x) + 25, P.z + Math.cos(b) * d); hd = JF.hy + (R() < .5 ? 1 : -1) * Math.PI / 2 + rr(-.3, .3); }
  const a = { type: 'dolphin', perk: pk, g, x, z, hd, hp: 1, max: 1, r: 2.2, up: 1, dead: false, sp: rr(6.5, 8.5), age: 0, life: rr(9, 12), leap: rr(0, 1), y: -2 };
  /* a stand-in the attack boats' fire control can lock on to like a boat: Tab or right click cycles to it, and any hit gives the perk */
  a.tp = { isDol: true, x, z, y: 0, r: 2.6, vx: 0, vz: 0, hp: 1, T: {}, state: 'go', dead: false, damage() { dolHit(a); return 1; } };
  a.free = !!(JF.on && JF.kind === 'ship'); MARINE.push(a); DOLP.a = a; return a;
}
function dolTargets() { const a = DOLP.a; return a && a.tp && !a.tp.dead ? [a.tp] : []; }
/* a hit: the perk starts, a burst of its colour, and the dolphin dives away unharmed */
function dolHit(a) {
  if (a.dead || a.hitd) return; a.hitd = true; if (a.tp) { a.tp.dead = true; a.tp.state = 'gone'; } a.age = Math.max(a.age, a.life); const P = DOL_PERKS[a.perk], c = new THREE.Color(P.col);
  puff(a.x, 1.5, a.z, 40, { sp0: 2, sp1: 9, up0: 2, up1: 8, l0: .6, l1: 1.2, s0: .5, s1: .2, r: c.r, g: c.g, b: c.b, a: 1, drag: .8, grav: 6 });
  for (let k = 0; k < 2; k++) { const m = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: P.col, transparent: true, opacity: .9, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })); m.rotation.x = -Math.PI / 2; m.position.set(a.x, .4, a.z); scene.add(m); RINGS.push({ m, t: -k * .2, s: 3 }); }
  floatText(a.x, 4, a.z, P.n + '!', '#' + c.getHexString()); try { AU.tone(660, 1320, .35, .14, 'triangle'); setTimeout(() => AU.tone(880, 1760, .3, .12, 'triangle'), 120); } catch (e) { }
  dolPerk(a.perk);
}
function dolPerk(k) {
  const P = DOL_PERKS[k]; bannerText(P.n, P.d);
  if (k === 'nuke') { /* a free one: it doesn't use up a nuke of yours and doesn't cost the round's skill point */
    if (!RUN || GAME.state !== 'wave') return; const w0 = RUN.nukedW, n0 = RUN.nukeN; RUN.nukes = (RUN.nukes || 0) + 1; launchNuke(); RUN.nukedW = w0; RUN.nukeN = n0; return; }
  if (k === 'reload') { /* instant: the main gun, every turret and every call-in */
    GAME.cd = 0; if (JF.on && JF.kind === 'ship' && JF.m && JF.m.userData.nv) for (const gn of JF.m.userData.nv.guns) { gn.cd = 0; gn.vq = 0; } // the ship's guns and tubes too
    if (RUN) { (RUN.turrets || []).concat(RUN.cliff || []).forEach(t => { if (t) t.cd = 0; }); RUN.supLeft = RUN.supLeft || {}; for (const s in SUP) RUN.supLeft[s] = Math.max(RUN.supLeft[s] || 0, supUses(s)); renderSupBar(); } }
  DOLP.k = k; DOLP.t = DOL_DUR; if (k === 'rapid') GAME.cd = Math.min(GAME.cd, 0);
  dolHud();
}
function dolHud() {
  let e = document.getElementById('dolPerk');
  if (!e) { e = document.createElement('div'); e.id = 'dolPerk'; e.style.cssText = 'position:fixed;left:50%;top:84px;transform:translateX(-50%);z-index:30;pointer-events:none;font:700 14px/1.2 inherit;color:#fff;padding:6px 16px;border-radius:999px;background:rgba(8,14,22,.78);text-shadow:0 1px 3px #000;white-space:nowrap;display:none'; document.body.appendChild(e); }
  if (!DOLP.k || DOLP.t <= 0) { e.style.display = 'none'; return; }
  const P = DOL_PERKS[DOLP.k], c = '#' + new THREE.Color(P.col).getHexString();
  e.style.display = ''; e.style.border = '2px solid ' + c; e.style.boxShadow = '0 0 14px ' + c;
  const h = `<span style="color:${c}">●</span> ${P.n} · ${Math.ceil(DOLP.t)} s`; if (e.innerHTML !== h) e.innerHTML = h;
}
/* missile mode: a homing missile at the nearest boat to the aim point (main gun) or to the turret's target */
function dolMissile(mz, tg, dmg, rad) {
  const m = PJ.rocket(); m.position.copy(mz); m.scale.setScalar(1.7); scene.add(m);
  const dir = new THREE.Vector3((tg ? tg.x : AIM.x) - mz.x, 0, (tg ? tg.z : AIM.z) - mz.z).normalize(); dir.y = .9; dir.multiplyScalar(16);
  PROJ.push({ k: 'rocket', m, tg, dest: new THREE.Vector3(tg ? tg.x : AIM.x, .8, tg ? tg.z : AIM.z), vel: dir, sp: 22, t: 0, dmg, rad, crit: false, seek: true }); // missile mode: if its boat is already gone, it finds the next
  try { AU.rocket(); } catch (e) { }
}
function updateDolphins(dt) {
  if (DOLP.k) { DOLP.t -= dt; if (DOLP.t <= 0) { DOLP.k = null; DOLP.t = 0; } dolHud(); }
  if (!dolOn() || !RUN) return;
  if (GAME.state !== 'wave') { DOLP.next = 0; } else {
    if (!DOLP.next) DOLP.next = GAME.time + rr(8, 14);
    if (!DOLP.a && GAME.time > DOLP.next) { spawnDolphin(); DOLP.next = GAME.time + rr(20, 34); }
  }
  const a = DOLP.a; if (!a) return; const g = a.g, t = GAME.time; a.age += dt;
  const leaving = a.age > a.life; a.up = leaving ? 0 : 1;
  a.x += Math.sin(a.hd) * a.sp * dt; a.z += Math.cos(a.hd) * a.sp * dt; a.hd += Math.sin(t * .5 + a.leap * 9) * dt * .15;
  if (typeof bergAvoid === 'function') bergAvoid(a, dt); // V4: dolphins swim round the icebergs
  if (!a.free) { if (a.z < 72) a.hd += dt * .8 * Math.sign(Math.sin(a.hd) || 1); if (a.z > 165) a.hd -= dt * .8 * Math.sign(Math.sin(a.hd) || 1); } else if (a.z < edgeZ(a.x) + 15) a.hd += dt * 1.2;
  if (a.tp) { const tp = a.tp; tp.vx = Math.sin(a.hd) * a.sp; tp.vz = Math.cos(a.hd) * a.sp; tp.x = a.x; tp.z = a.z; tp.y = a.y; tp.dead = !!a.hitd || leaving; tp.state = tp.dead ? 'gone' : 'go'; }
  const wy = waveH(a.x, a.z, t);
  /* porpoising: a low leap clear of the water every 1.7 s, a surface run between with the fin showing */
  const ph = ((a.age / 1.7) + a.leap) % 1, inLeap = ph < .45 && !leaving, u = ph / .45;
  const ty = leaving ? wy - 4 : inLeap ? wy + Math.sin(u * Math.PI) * 2.4 - .1 : wy - .25;
  a.y = lerp(a.y, ty, Math.min(1, dt * (inLeap ? 14 : 4))); g.position.set(a.x, a.y, a.z); g.rotation.set(0, a.hd, 0);
  g.userData.body.rotation.x = inLeap ? -Math.cos(u * Math.PI) * .55 : (leaving ? .5 : .05);
  g.userData.fl.rotation.x = Math.sin(t * 9) * .35;
  if (g.userData.icon) { g.userData.icon.material.opacity = leaving ? Math.max(0, g.userData.icon.material.opacity - dt * 3) : 1; }
  const G2 = g.userData.glow; G2.ring.position.y = (wy + .05 - a.y) / g.scale.x; dolGlowTick(g, t);
  if (inLeap && (u < .1 || u > .9) && R() < dt * 30) FX.add(a.x + rr(-.6, .6), wy + .2, a.z + rr(-.6, .6), rr(-1, 1), rr(1.5, 3), rr(-1, 1), rr(.5, 1), .6, 2, .95, .97, 1, .6, .5, 8);
  if (leaving && a.y < wy - 3.5 || Math.abs(a.x) > (a.free ? 600 : 95)) { scene.remove(g); const i = MARINE.indexOf(a); if (i >= 0) MARINE.splice(i, 1); DOLP.a = null; }
}
function spawnMarine(type) {
  const seal = type === 'seal', g = seal ? makeSeal() : makeWhale(); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); scene.add(g);
  const x = rr(-60, 55), z = seal ? rr(75, 150) : rr(110, 230);
  const a = { type, g, x, z, hd: R() * TAU, hp: seal ? 20 : 260, max: seal ? 20 : 260, r: seal ? 2 : 8, coins: seal ? 5 : 30, up: 1, cyc: R() * 10, dead: false, sp: seal ? 1.4 : 2.4 };
  MARINE.push(a); return a;
}
function hurtMarine(a, d) {
  if (a.type === 'dolphin') { dolHit(a); return; }
  if (a.type === 'crate') return; // V4: crates are claimed with a click, never shot
  a.hp -= d; a.flash = .15;
  if (a.hp <= 0 && !a.dead) {
    a.dead = true; a.dt = 0; const k = a.type === 'seal' ? 1 : 2.6;
    redMist(a.x, 1, a.z, k, true);
    SESSION[a.type]++; updKills();
    if (RUN) { RUN.coins += a.coins; RUN.wildlife = (RUN.wildlife || 0) + 1; floatText(a.x, 3, a.z, `${a.type === 'seal' ? 'Seal' : 'Whale'} +${a.coins}`, '#ff8a7a'); }
    AU.splash(); AU.tone(220, 80, .5, .15, 'sawtooth');
  }
}
function updateMarine(dt) {
  dt *= 1 - ICE.k * .97; // seals and dolphins wait out a Flash freeze
  if (MARINE.filter(a => a.type === 'seal').length < 5) spawnMarine('seal');
  if (MARINE.filter(a => a.type === 'whale').length < 2) spawnMarine('whale');
  for (let i = MARINE.length - 1; i >= 0; i--) {
    const a = MARINE[i], g = a.g, t = GAME.time;
    if (a.type === 'dolphin' || a.type === 'crate') continue;
    if (a.dead) { a.dt += dt; g.position.y -= dt * (a.type === 'seal' ? .8 : 1.2); g.rotation.z += dt * .6;
      if (R() < dt * 6) addStainLater(a); if (a.dt > 6) { scene.remove(g); MARINE.splice(i, 1); } continue; }
    a.cyc += dt;
    const period = a.type === 'seal' ? 14 : 22, ph = (a.cyc % period) / period;
    a.up = a.type === 'seal' ? (ph < .75 ? 1 : 0) : (ph < .45 ? 1 : 0);
    a.hd += Math.sin(t * .2 + i) * dt * .2;
    a.x += Math.sin(a.hd) * a.sp * dt; a.z += Math.cos(a.hd) * a.sp * dt;
    const lo = a.type === 'seal' ? 70 : 100, hi = a.type === 'seal' ? 160 : 240;
    if (a.z < lo || a.z > hi || a.x < -80 || a.x > 70) a.hd += Math.PI * dt * 1.5;
    const wy = waveH(a.x, a.z, t), sk = g.userData.sink, arch = a.type === 'whale' ? Math.sin(clamp(ph / .45, 0, 1) * Math.PI) : 1;
    const targetY = a.up ? wy - sk + (a.type === 'seal' ? .05 + Math.sin(t * 1.3 + i) * .05 : arch * .55 - .3) : wy - (a.type === 'seal' ? 3 : 9);
    g.position.set(a.x, lerp(g.position.y, targetY, dt * 1.5), a.z);
    g.rotation.set(a.type === 'whale' ? (a.up ? (ph / .45 - .5) * .22 : .12) : (a.up ? -.15 : .3), a.hd, a.type === 'seal' ? Math.sin(t * .9 + i) * .08 : 0);
    if (a.type === 'whale') { for (const sx of [-1, 1]) g.userData['pf' + sx].rotation.z = sx * (-.45 + Math.sin(t * .7) * .12); }
    if (a.up && R() < dt * (a.type === 'whale' ? 10 : 3)) FX.add(a.x + rr(-1, 1), wy + .15, a.z + rr(-1, 1), rr(-.3, .3), .3, rr(-.3, .3), rr(1, 2), .6, 2, .95, .97, 1, .45, .5, 0);
    if (a.type === 'whale') { g.userData.fl.rotation.x = Math.sin(t * 1.4) * .3; if (a.up && R() < dt * .5) puff(a.x + Math.sin(a.hd) * 4, wy + 1, a.z + Math.cos(a.hd) * 4, 30, { sp0: .2, sp1: 1.2, up0: 6, up1: 12, l0: 1, l1: 1.6, s0: .6, s1: 2.2, r: .95, g: .97, b: 1, a: .8, grav: 8, drag: .4 }); }
    if (a.flash > 0) { a.flash -= dt; if (R() < .5) FX.add(a.x, 1, a.z, rr(-1, 1), rr(1, 2), rr(-1, 1), .6, .6, 1.4, .6, .03, .04, .7, .6, 4); }
  }
}
function addStainLater(a) { if (!a.st) { a.st = 1; addStain(a.x, a.z, a.type === 'seal' ? 3.5 : 9); } }
// ================= additional support =================
const SUP = {
  air: { name: 'Airstrike', u: 'supAirU', x: 'supAir', rad: 9 },
  chop: { name: 'Chopper gunner', u: 'supChopU', x: 'supChop', rad: 26 },
  cruise: { name: 'Cruise missile', u: 'supCruiseU', x: 'supCruise', rad: 13 },
  carrier: { name: 'Carrier strike', u: 'supCarrierU', x: 'supCarrier', rad: 22 },
};
var HUD_WR = 0;
function supUses(k) { const m = RUN.mod, S = SUP[k]; return m[S.u] > 0 ? 1 + m[S.x] + m.supAll : 0; }
/* V4: with eleven call-ins the bar only shows the ones you have unlocked, and the number keys follow what is shown */
const supShown = () => { const all = Object.keys(SUP); if (typeof v4On !== 'function' || !v4On() || !RUN) return all; const got = all.filter(k => supUses(k) > 0 || (RUN.supLeft && RUN.supLeft[k] > 0)); return got; };
function renderSupBar() {
  const bar = $('#supBar'); if (!RUN) return;
  bar.classList.remove('hide');
  const nk = RUN.nukes > 0 ? `<button class="sup nuke${NUKE.on ? ' sel' : ''}" data-k="nuke"><b>☢ Nuke</b><span>${RUN.nukes} ready<i class="kk"> · key N</i></span></button>` : '';
  bar.innerHTML = supShown().map((k, i) => { const on = supUses(k) > 0 || (v4On() && RUN.supLeft && RUN.supLeft[k] > 0), left = (RUN.supLeft && RUN.supLeft[k]) || 0;
    return `<button class="sup${GAME.sup === k ? ' sel' : ''}${on ? '' : ' locked'}" data-k="${k}" ${on && left > 0 ? '' : 'disabled'}><b>${SUP[k].name}</b><span>${on ? left + ' left<i class="kk"> · key ' + (i + 1) + '</i>' : 'Locked · skill tree'}</span></button>`; }).join('').replace('</button>', '</button>' + nk);
}
function selectSup(k) { if (k && !(RUN.supLeft && RUN.supLeft[k] > 0)) k = null; GAME.sup = GAME.sup === k ? null : k; GAME.firing = false; AU.ui(); renderSupBar(); }
$('#supBar').addEventListener('click', e => { const b = e.target.closest('.sup'); if (!b || b.disabled || GAME.state !== 'wave') return; AU.init(); if (b.dataset.k === 'nuke') { nukeWarn(); return; } selectSup(b.dataset.k); });
const SUPS = [], NUKE = { on: false };
function makeJet(col, o = {}) {
  // original single-seat strike jet: turned fuselage, cambered swept wings, canted twin fins, retractable gear, afterburner
  const g = new THREE.Group(), body = new THREE.MeshStandardMaterial({ color: col, roughness: .42, metalness: .55 });
  const dark = matC(0x23262a, { roughness: .4, metalness: .7 }), steel = matC(0x9aa1a8, { roughness: .28, metalness: .9 }), glass = new THREE.MeshStandardMaterial({ color: 0x2a3d52, roughness: .04, metalness: .95, transparent: true, opacity: .85 });
  const prof = [[0, 6.6], [.18, 6.3], [.42, 5.6], [.66, 4.6], [.86, 3.3], [.98, 1.8], [1.04, .2], [1.06, -1.6], [1.0, -3.4], [.9, -4.8], [.78, -5.7], [.72, -6.0]];
  const lg = new THREE.LatheGeometry(prof.map(([r, z]) => new THREE.Vector2(r, z)), 24); lg.rotateX(Math.PI / 2);
  { const p = lg.attributes.position; for (let k = 0; k < p.count; k++) { p.setX(k, p.getX(k) * 1.12); p.setY(k, p.getY(k) * (p.getY(k) < 0 ? .78 : .9)); } lg.computeVertexNormals(); }
  g.add(new THREE.Mesh(lg, body));
  mesh(G.cone, matC(0x3a3d40, { roughness: .5 }), 0, 0, 6.75, .36, .6, .36, Math.PI / 2, 0, 0, g); // radome tip
  mesh(G.cyl, steel, .3, .1, 7.1, .03, .9, .03, Math.PI / 2, 0, 0, g); // pitot
  // bubble canopy with frame and headrest
  mesh(G.sph, glass, 0, .78, 2.7, .62, .55, 1.9, 0, 0, 0, g);
  mesh(G.box, dark, 0, .9, 3.25, .9, .05, .06, 0, 0, 0, g); mesh(G.box, dark, 0, 1.28, 2.4, .05, .05, 1.6, .1, 0, 0, g);
  mesh(G.box, body, 0, .7, .4, .7, .35, 2.4, 0, 0, 0, g); // spine
  // side intakes
  for (const sx of [-1, 1]) {
    mesh(G.box, body, sx * 1.05, -.12, .8, .55, .9, 3.2, 0, 0, 0, g);
    mesh(G.box, matC(0x0a0b0c), sx * 1.05, -.12, 2.42, .45, .78, .04, 0, 0, 0, g);
    mesh(G.box, dark, sx * 1.33, -.12, 2.3, .04, .9, .3, 0, 0, 0, g);
  }
  // swept, slightly cambered wings built from an extruded planform
  const wingShape = (rootF, rootA, tipF, tipA, span) => { const sh = new THREE.Shape(); sh.moveTo(0, rootF); sh.lineTo(span, tipF); sh.lineTo(span, tipA); sh.lineTo(0, rootA); sh.closePath(); const eg = new THREE.ExtrudeGeometry(sh, { depth: .16, bevelEnabled: true, bevelThickness: .06, bevelSize: .06, bevelSegments: 2 }); eg.rotateX(Math.PI / 2); eg.translate(0, .08, 0); return eg; };
  const wg = wingShape(1.8, -3.4, -2.5, -3.7, 4.6), hs = wingShape(-3.9, -6.0, -5.5, -6.3, 2.4), fin = wingShape(-2.8, -5.8, -5.2, -6.2, 2.6);
  const marks = tex(64, 64, (c) => { c.fillStyle = '#fff'; c.beginPath(); c.arc(32, 32, 30, 0, 7); c.fill(); c.fillStyle = '#c8202f'; c.fillRect(26, 4, 12, 56); c.fillRect(4, 26, 56, 12); });
  const markM = new THREE.MeshStandardMaterial({ map: marks, roughness: .6, transparent: true, polygonOffset: true, polygonOffsetFactor: -2 });
  const lights = [];
  for (const sx of [-1, 1]) {
    const w = new THREE.Mesh(wg, body); w.position.set(sx * .9, -.15, 0); w.scale.x = sx; w.rotation.z = sx * -.04; g.add(w);
    const h = new THREE.Mesh(hs, body); h.position.set(sx * .7, -.05, 0); h.scale.x = sx; h.rotation.z = sx * .08; g.add(h);
    const f = new THREE.Mesh(fin, body); f.position.set(sx * .55, .35, 0); f.rotation.z = sx * (Math.PI / 2 - .26); f.scale.x = sx; g.add(f);
    const mk = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.1), markM); mk.rotation.x = -Math.PI / 2; mk.position.set(sx * 3.3, .14 - .1, -2.6); g.add(mk);
    lights.push(mesh(G.sph, new THREE.MeshBasicMaterial({ color: sx < 0 ? 0xff2020 : 0x20ff40 }), sx * 5.5, -.05, -3.3, .14, .14, .14, 0, 0, 0, g));
    // hardpoints with bombs
    mesh(G.box, dark, sx * 2.6, -.4, -1.2, .14, .3, 1.4, 0, 0, 0, g);
  }
  const bombs = [];
  for (const sx of [-1, 1]) for (const bx of [2.6, 4.0]) { const b = new THREE.Group(); b.position.set(sx * bx, -.72, -1.2); g.add(b);
    mesh(G.cyl, matC(0x4f5a43, { roughness: .6 }), 0, 0, 0, .34, 2.2, .34, Math.PI / 2, 0, 0, b); mesh(G.cone, matC(0x4f5a43), 0, 0, 1.35, .34, .5, .34, Math.PI / 2, 0, 0, b);
    mesh(G.box, matC(0xd9c23a), 0, 0, .7, .36, .36, .06, 0, 0, 0, b); for (let k = 0; k < 4; k++) mesh(G.box, dark, 0, 0, -1.1, .05, .7, .4, 0, 0, k * Math.PI / 4 * 2, b); bombs.push(b); }
  // nozzle + afterburner plume
  mesh(G.cyl, steel, 0, -.02, -6.15, 1.38, .5, 1.3, Math.PI / 2, 0, 0, g);
  mesh(G.cyl, matC(0x0e0f10), 0, -.02, -6.42, 1.15, .06, 1.1, Math.PI / 2, 0, 0, g);
  const ab = new THREE.Group(); ab.position.set(0, -.02, -6.5); g.add(ab);
  const abM = new THREE.MeshBasicMaterial({ color: 0xffa040, transparent: true, opacity: .75, blending: THREE.AdditiveBlending, depthWrite: false });
  const abM2 = new THREE.MeshBasicMaterial({ color: 0x80b8ff, transparent: true, opacity: .55, blending: THREE.AdditiveBlending, depthWrite: false });
  const c1 = new THREE.Mesh(new THREE.ConeGeometry(.55, 3.2, 16, 1, true), abM); c1.rotation.x = -Math.PI / 2; c1.position.z = -1.6; ab.add(c1);
  const c2 = new THREE.Mesh(new THREE.ConeGeometry(.4, 1.6, 12, 1, true), abM2); c2.rotation.x = -Math.PI / 2; c2.position.z = -.8; ab.add(c2);
  ab.scale.set(1, 1, .01); ab.visible = false;
  const strobe = mesh(G.sph, new THREE.MeshBasicMaterial({ color: 0xffffff }), 0, 1.5, -5.9, .12, .12, .12, 0, 0, 0, g);
  // landing gear (nose + mains) with doors: retracts by folding up
  const gear = [], tyre = matC(0x141414, { roughness: .9 });
  const leg = (x, z, h, fold) => { const p = new THREE.Group(); p.position.set(x, -.6, z); g.add(p);
    mesh(G.cyl, steel, 0, -h / 2, 0, .1, h, .1, 0, 0, 0, p); mesh(G.cyl, dark, 0, -h * .3, 0, .16, h * .3, .16, 0, 0, 0, p);
    mesh(G.cyl, tyre, 0, -h, 0, .52, .26, .52, 0, 0, Math.PI / 2, p); mesh(G.cyl, steel, 0, -h, 0, .28, .28, .28, 0, 0, Math.PI / 2, p);
    mesh(G.box, body, x > 0 ? .3 : x < 0 ? -.3 : .25, -.25, 0, .04, .55, .9, 0, 0, 0, p); gear.push({ p, fold }); };
  leg(0, 3.6, 1.15, -1.5); leg(-1.25, -1.1, 1.15, 1.45); leg(1.25, -1.1, 1.15, -1.45);
  g.traverse(m => { if (m.isMesh) m.castShadow = true; });
  g.userData = { ab, abM, abM2, gear, bombs, lights, strobe, gearK: 1 };
  if (o.gearUp) setGear(g, 0);
  g.scale.setScalar(o.scale || .95);
  return g;
}
function setGear(j, k) { const u = j.userData; u.gearK = k; for (const q of u.gear) { if (q.fold === -1.5) q.p.rotation.x = (1 - k) * -1.6; else q.p.rotation.z = (1 - k) * q.fold; q.p.visible = k > .02; } }
function setBurner(j, k, t) { const u = j.userData; if (u.burn) { u.burn(k, t); return; } u.ab.visible = k > .02; u.ab.scale.set(.8 + k * .3, .8 + k * .3, Math.max(.01, k * (.9 + .15 * Math.sin(t * 60)))); u.abM.opacity = .35 + .45 * k; u.abM2.opacity = .25 + .4 * k; }
/* makeHeli lives in heli.js */
function makeMissile() {
  const g = new THREE.Group(), body = matC(0xd8dad6, { roughness: .4, metalness: .4 });
  mesh(G.cyl, body, 0, 0, 0, .7, 5, .7, Math.PI / 2, 0, 0, g);
  mesh(G.cone, matC(0x2b2d30), 0, 0, 3, .7, 1, .7, Math.PI / 2, 0, 0, g);
  for (let i = 0; i < 4; i++) mesh(G.box, body, Math.sin(i * Math.PI / 2) * .5, Math.cos(i * Math.PI / 2) * .5, -2.2, i % 2 ? 1 : .06, i % 2 ? .06 : 1, .8, 0, 0, 0, g);
  mesh(G.box, body, 0, 0, .3, 2.6, .05, .6, 0, 0, 0, g);
  return g;
}
const torpGeo = new THREE.CapsuleGeometry ? new THREE.CapsuleGeometry(.35, 3, 4, 8) : new THREE.CylinderGeometry(.35, .35, 3.5, 8); torpGeo.rotateX(Math.PI / 2);
function bomb(x, y, z, tx, tz, dmg, rad, lite) {
  const m = PJ.bomb(); m.position.set(x, y, z); scene.add(m);
  /* lite: most bombs of a carpet skip the big blast effect so a hundred-odd explosions stay smooth */
  PROJ.push({ k: 'shell', m, p0: new THREE.Vector3(x, y, z), p1: new THREE.Vector3(tx, 0, tz), t: 0, T: .8, arc: 0, dmg, rad, crit: false, sup: lite ? 0 : 1.3, lite });
}
function jetSound() { AU.noise(2.2, 'bandpass', 500, .3, .6); AU.noise(1.6, 'lowpass', 300, .25, 1, .3); }
function callSupport(k, x, z) {
  if (!RUN.supLeft[k]) { GAME.sup = null; renderSupBar(); return; } /* none left: drop the aim so normal firing comes back */
  if (DOLP.k !== 'reload') RUN.supLeft[k]--; /* dolphin Full reload: call-ins are free while it lasts */
  GAME.sup = null; renderSupBar(); typeof vox === 'function' && vox(k, 3); // "Airstrike inbound, sir"
  const m = RUN.mod, sd = m.supDmg;
  if (ARS_SUP && ARS_SUP[k]) { ARS_SUP[k](x, z); return; }
  if (k === 'air') {
    launchAirstrike(x, z, 75 * m.airDmg * sd);
  } else if (k === 'chop') {
    const h = makeHeli(), hp = AIRF.padPos; h.position.copy(hp); h.rotation.y = AIRF.padYaw; scene.add(h); AIRF.heli.visible = false;
    SUPS.push({ k: 'chop', m: h, cx: x, cz: z, t: 0, dur: 22 * m.chopDur, cd: 0, rcd: 0, dmg: 6.5 * sd * m.chopDmg, rdmg: 60 * sd * m.chopDmg, phase: 'spool', lt: 0, ground: hp.y, yawA: AIRF.padYaw, spd: 0, bank: 0, pass: 0, wp: null, mode: 'set', dir: R() * TAU });
    AU.noise(1.5, 'lowpass', 160, .25, .3);
  } else if (k === 'cruise') {
    const mm = makeMissile(); mm.position.set(0, 70, -220); scene.add(mm);
    PROJ.push({ k: 'shell', m: mm, p0: new THREE.Vector3(0, 70, -220), p1: new THREE.Vector3(x, 0, z), t: 0, T: 2.6, arc: 45, dmg: 480 * m.cruiseDmg * sd, rad: 13, crit: false, orient: true, big: true, sup: 2.6 });
    AU.noise(2.6, 'bandpass', 900, .25, .5);
  } else if (k === 'carrier') {
    /* a carrier group strike: a wide line-abreast formation sweeps in from the sea on the same heading as before, each jet laying a stick of 10 bombs, so the whole area round the target is carpeted */
    const n = 13 + m.carrierJets, sp = 15; /* wingspan is about 10.6 m, so this leaves a gap of about 4.4 m between wingtips */
    for (let i = 0; i < n; i++) {
      const off = (i - (n - 1) / 2) * sp, jx = x + off, lag = Math.abs(off) * .08;
      const j = makeJet(0x34465e, { gearUp: true }); setBurner(j, .6, 0); j.position.set(jx, 36 + Math.sin(i * 2.1) * .8, z + 260 + lag + rr(-1, 1)); j.rotation.y = Math.PI; scene.add(j);
      const drops = []; for (let q = 0; q < 10; q++) drops.push(z + 14 + 30 - q * 6.6 + rr(-1, 1));
      SUPS.push({ k: 'jet', m: j, v: new THREE.Vector3(0, 0, -105), drops, dx: jx, track: null, dmg: 85 * sd, rad: 5.5, life: 7.5, carpet: true });
    }
    jetSound(); AU.alarm();
  }
}
function updateSupports(dt) {
  for (let i = SUPS.length - 1; i >= 0; i--) {
    const s = SUPS[i]; let done = false;
    if (s.k === 'jet') {
      s.m.position.addScaledVector(s.v, dt); s.life -= dt;
      FX.add(s.m.position.x, s.m.position.y, s.m.position.z - Math.sign(s.v.z) * 4, 0, 0, 0, .8, .6, 1.6, .92, .92, .92, .35, 0, 0);
      FXA.add(s.m.position.x, s.m.position.y, s.m.position.z - Math.sign(s.v.z) * 4, 0, 0, 0, .05, 1.4, .5, 1, .55, .2, 1, 0, 0);
      while (s.drops.length && (s.v.z > 0 ? s.m.position.z >= s.drops[0] - 14 : s.m.position.z <= s.drops[0])) {
        const dz = s.drops.shift(), tx = s.track && !s.track.dead ? s.track.x : s.dx, tz = s.track && !s.track.dead ? s.track.z + s.track.vz * .8 : (s.v.z > 0 ? dz : dz - 14);
        bomb(s.m.position.x, s.m.position.y - 1, s.m.position.z, s.carpet ? s.m.position.x + rr(-1.2, 1.2) : tx, tz, s.dmg, s.rad, s.carpet && (s.nb = (s.nb || 0) + 1) % 3 !== 1);
      }
      done = s.life <= 0;
    } else if (s.k === 'torp') {
      s.m.position.addScaledVector(s.v, dt); s.life -= dt;
      if (typeof bergPoint === 'function' && bergPoint(s.m.position, s.dmg, true)) { megaFX(s.m.position.x, s.m.position.z, 1.6); s.life = 0; } // V4: a torpedo runs into the ice
      if (R() < .9) FX.add(s.m.position.x + rr(-.3, .3), .15, s.m.position.z, rr(-.3, .3), rr(.2, .6), 0, rr(.8, 1.4), .6, 1.6, .95, .98, 1, .7, .5, 0);
      for (const b of boats) if ((b.state === 'go' || b.state === 'retreat' || b.state === 'cross') && Math.hypot(b.x - s.m.position.x, b.z - s.m.position.z) < b.r * .6 + 1.5) {
        explode(s.m.position.x, s.m.position.z, 6.2, s.dmg, false, 'torp'); megaFX(s.m.position.x, s.m.position.z, 2.5);
        puff(s.m.position.x, 0, s.m.position.z, 40, { sp0: .5, sp1: 3, up0: 10, up1: 22, l0: 1, l1: 2, s0: 1.5, s1: 3, r: .95, g: .98, b: 1, a: .95, grav: 16, drag: .3, j: 1.5 });
        done = true; break;
      }
      if (s.life <= 0) done = true;
    } else if (s.k === 'chop') {
      const u = s.m.userData, P = s.m.position; s.t += dt;
      s.rs = s.phase === 'spool' ? Math.min(1, (s.lt || 0) / 1.6) : 1; u.rot.rotation.y += dt * 28 * s.rs * s.rs; u.tr.rotation.x += dt * 45 * s.rs;
      u.beacon.visible = (s.t * 1.5) % 1 < .15; u.lr.visible = u.lgn.visible = (s.t * 1.1) % 1 < .6;
      if ((s.whp = (s.whp || 0) - dt) <= 0) { s.whp = .55; try { AU.noise(.5, 'bandpass', 110, .07, 1); } catch (_) {} }
      // pick the busiest spot near where the player clicked for the next strafing run
      const live = boats.filter(b => (b.state === 'go' || b.state === 'retreat' || b.state === 'cross') && Math.hypot(b.x - s.cx, b.z - s.cz) < 60);
      const plan = () => {
        let P0 = { x: s.cx, z: s.cz }, best = -1;
        for (const b of live) { let n = 0; for (const c of live) if (Math.hypot(b.x - c.x, b.z - c.z) < 12) n++; if (n > best) { best = n; P0 = { x: b.x, z: b.z }; } }
        s.dir += rr(1.2, 2.2) * (R() < .5 ? -1 : 1); const dx = Math.sin(s.dir), dz = Math.cos(s.dir);
        s.tgtP = P0; s.wpS = { x: P0.x - dx * 42, z: P0.z - dz * 42 }; s.wpE = { x: P0.x + dx * 30, z: P0.z + dz * 30 }; s.mode = 'approach'; s.wp = s.wpS; s.rk = 0;
      };
      if (s.phase === 'spool' || s.phase === 'lift') {
        s.lt += dt;
        // downwash: dust and grass blown out from under the rotor
        if (R() < .7 * s.rs) { const a = R() * TAU, r = rr(2, 8); FX.add(P.x + Math.cos(a) * r, s.ground + .3, P.z + Math.sin(a) * r, Math.cos(a) * 6, .8, Math.sin(a) * 6, .8, .8, 2.2, .72, .68, .55, .35, 0, 0); }
        if (s.phase === 'spool') { if (s.lt > 1.7) { s.phase = 'lift'; s.lt = 0; } if (roundOver()) { done = true; AIRF.heli.visible = true; } }
        else {
          const k = Math.min(1, s.lt / 2.4), e = k * k * (3 - 2 * k);
          P.y = s.ground + e * 11; const want = Math.atan2(s.cx - P.x, s.cz - P.z); let d = want - s.yawA; d = Math.atan2(Math.sin(d), Math.cos(d)); s.yawA += d * Math.min(1, dt * 1.2 * k);
          s.m.rotation.set(0, 0, 0); s.m.rotateY(s.yawA); s.m.rotateX(.08 * k); s.m.rotateZ(Math.sin(s.lt * 2) * .02);
          if (s.lt > 2.5) { s.phase = 'in'; s.t = 0; s.spd = 4; }
        }
        if (done) { scene.remove(s.m); SUPS.splice(i, 1); }
        continue;
      }
      if (s.phase === 'in') { if (!s.wp) plan(); s.phase = 'fly'; }
      if (s.phase === 'fly' && (roundOver() || s.t > s.dur + 4)) { s.phase = 'out'; s.ot = 0; } /* time's up: leave even mid-run instead of circling for ever */
      if (s.t > s.dur + 30) { done = true; if (!SUPS.some(q => q !== s && q.k === 'chop')) AIRF.heli.visible = true; }
      if (s.phase === 'out' && !s.outWp) { s.outWp = true; s.ot = 0; s.wp = { x: -300, z: 260 }; }
      let alt = 20, wantSpd = 30;
      if (s.phase === 'fly') {
        if (s.mode === 'run') { alt = 12; wantSpd = 24; }
        const dx = s.wp.x - P.x, dz = s.wp.z - P.z, dist = Math.hypot(dx, dz);
        if (s.mode === 'approach' && dist < 8) { s.mode = 'run'; s.wp = s.wpE; s.pass++; }
        else if (s.mode === 'run' && dist < 6) { if (s.t > s.dur) s.phase = 'out'; else plan(); }
      } else { alt = 60; wantSpd = 42; s.ot = (s.ot || 0) + dt; if (s.ot > 10) { done = true; if (!SUPS.some(q => q !== s && q.k === 'chop')) AIRF.heli.visible = true; } }
      // steer toward the waypoint with a limited turn rate, banking into turns
      const want = Math.atan2(s.wp.x - P.x, s.wp.z - P.z); let d = want - s.yawA; d = Math.atan2(Math.sin(d), Math.cos(d));
      const rate = clamp(d * 1.8, -1.25, 1.25); s.yawA += rate * dt;
      s.spd += (wantSpd - s.spd) * Math.min(1, dt * .8);
      P.x += Math.sin(s.yawA) * s.spd * dt; P.z += Math.cos(s.yawA) * s.spd * dt; P.y += (alt + Math.sin(s.t * 1.7) * .4 - P.y) * Math.min(1, dt * 1.1);
      s.bank += (-rate * .55 - s.bank) * Math.min(1, dt * 3);
      const nose = s.mode === 'run' && s.phase === 'fly' ? .2 : .1 + (s.spd - 24) * .004;
      s.m.rotation.set(0, 0, 0); s.m.rotateY(s.yawA); s.m.rotateX(nose); s.m.rotateZ(s.bank);
      // exhaust haze
      if (R() < .5) for (const e of u.exh) { const w = e.clone(); s.m.localToWorld(w); FX.add(w.x, w.y, w.z, 0, .4, 0, .5, .6, 1.6, .5, .5, .52, .18, 0, 0); }
      // rotor wash on the sea when low
      if (P.y < 26 && R() < .8) { const a = R() * TAU, r = rr(3, 9); FX.add(P.x + Math.cos(a) * r, .2, P.z + Math.sin(a) * r, Math.cos(a) * 4, .6, Math.sin(a) * 4, .6, 1, 2.6, .95, .97, 1, .35, 0, 0); }
      // weapons
      let tg = null;
      if (s.phase === 'fly' && s.mode === 'run') {
        let best = 46; const fx = Math.sin(s.yawA), fz = Math.cos(s.yawA);
        for (const b of live) { const vx = b.x - P.x, vz = b.z - P.z, dd = Math.hypot(vx, vz); if (dd < best && (vx * fx + vz * fz) / (dd || 1) > .35) { best = dd; tg = b; } }
        /* rockets and gun only fire when there is a boat in front to shoot at, and the rockets steer onto it */
        if (tg && s.rk < 8 && (s.rcd -= dt) <= 0) {
          s.rcd = .14; const pod = u.pods[s.rk % 2], mz = pod.getWorldPosition(new THREE.Vector3()), tx = tg.x + rr(-.8, .8), tz = tg.z + rr(-.8, .8);
          const mm = PJ.rocket(); mm.position.copy(mz); mm.scale.setScalar(1.6); scene.add(mm);
          PROJ.push({ k: 'shell', m: mm, p0: mz.clone(), p1: new THREE.Vector3(tx, 0, tz), t: 0, T: .55, arc: 0, dmg: s.rdmg, rad: 3.6, crit: false, orient: true, home: tg });
          FXA.add(mz.x, mz.y, mz.z, 0, 0, 0, .08, 2.2, .6, 1, .7, .3, 1, 0, 0); AU.rocket(); s.rk++;
        }
      }
      if (tg) {
        const lp = s.m.worldToLocal(new THREE.Vector3(tg.x, .8, tg.z)); lp.multiplyScalar(1 / u.hull.scale.x);
        const ty = Math.atan2(lp.x, lp.z - 3); u.yaw.rotation.y += (clamp(ty, -1.4, 1.4) - u.yaw.rotation.y) * Math.min(1, dt * 8);
        const tp = Math.atan2(-(lp.y + 1.4), Math.hypot(lp.x, lp.z - 3)); u.pitch.rotation.x += (clamp(-tp, -.2, 1.2) - u.pitch.rotation.x) * Math.min(1, dt * 8);
        u.barrels.rotation.z += dt * 40;
        if ((s.cd -= dt) <= 0) { s.cd = .06; const mz = u.muzzle.getWorldPosition(new THREE.Vector3()), hitp = true, ex = tg.x + rr(-.6, .6), ez = tg.z + rr(-.6, .6);
          FXA.add(mz.x, mz.y, mz.z, 0, 0, 0, .05, 1.1, .3, 1, .85, .4, 1, 0, 0);
          for (let q = 0; q < 7; q++) { const f = (q + R()) / 7; FXA.add(lerp(mz.x, ex, f), lerp(mz.y, .8, f), lerp(mz.z, ez, f), 0, 0, 0, .05, .45, .3, 1, .85, .4, 1, 0, 0); }
          if (R() < .5) FX.add(mz.x, mz.y - .3, mz.z, rr(-2, 2), -2, rr(-2, 2), .5, .12, .12, .85, .7, .3, 1, 18, 0); // brass
          if (hitp && typeof bergShot === 'function' && bergShot(mz.x, mz.y, mz.z, ex, 1, ez, s.dmg)) { }
          else if (hitp) { tg.damage(s.dmg, 'chop'); FXA.add(ex, 1, ez, rr(-2, 2), rr(1, 3), rr(-2, 2), .15, .5, .2, 1, .9, .5, 1, 1, 8); }
          for (let q = 0; q < 2; q++) FX.add(ex + rr(-2.5, 2.5), .2, ez + rr(-2.5, 2.5), 0, rr(2, 5), 0, .4, .3, .8, .95, .97, 1, .8, 0, 10);
          if (R() < .6) AU.mg(); }
      } else { u.yaw.rotation.y *= 1 - Math.min(1, dt * 2); u.pitch.rotation.x *= 1 - Math.min(1, dt * 2); }
    }
    if (done) { scene.remove(s.m); SUPS.splice(i, 1); }
  }
}
// ================= aiming & input =================
const AIM = { x: 0, z: 60, ok: false, has: false };
var FPV = { on: false };
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), seaPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hitP = new THREE.Vector3();
const reticle = new THREE.Mesh(new THREE.RingGeometry(.94, 1, 48), new THREE.MeshBasicMaterial({ color: 0xff5a3c, transparent: true, opacity: .85, depthWrite: false, side: THREE.DoubleSide }));
reticle.rotation.x = -Math.PI / 2; reticle.renderOrder = 8; scene.add(reticle);
const reticleDot = new THREE.Mesh(new THREE.CircleGeometry(.14, 12), reticle.material); reticleDot.rotation.x = -Math.PI / 2; scene.add(reticleDot);
function aimAt(cx, cy) {
  if (typeof MATE !== 'undefined' && MATE.cam) return; /* V5: from a helper's seat the aim is where the view points, never where the pointer last was */
  const r = cv.getBoundingClientRect();
  ndc.set((cx - r.left) / r.width * 2 - 1, -((cy - r.top) / r.height) * 2 + 1); AIM.nx = ndc.x; AIM.ny = ndc.y; AIM.sx = cx; AIM.sy = cy;
  ray.setFromCamera(ndc, camera);
  if (ray.ray.intersectPlane(seaPlane, hitP)) {
    if (hitP.z > 520) { const d = ray.ray.direction, o = ray.ray.origin, t = (520 - o.z) / d.z; hitP.set(o.x + d.x * t, 0, 520); }
    AIM.x = clamp(hitP.x, -260, 260); AIM.z = Math.max(hitP.z, landZ(AIM.x) - 3); AIM.ok = hitP.z > edgeZ(hitP.x) + 1.5; AIM.has = true;
    aimBoat();
    /* the pointer is over the cliff face or the fort (a big castle hides the water at the cliff foot): aim at the boat nearest the pointer
       close in to the shore, or failing that at the water right at the foot of the cliff, so boats under the walls can still be shot */
    if (!AIM.ok && hitP.z > edgeZ(hitP.x) - 80) { let best = null, bd = Infinity;
      for (const b of boats) { if (b.dead || (b.state !== 'go' && b.state !== 'retreat' && b.state !== 'cross') || b.z > landZ(b.x) + 45) continue; const d = ray.ray.distanceToPoint(_abS.center.set(b.x, (b.y || 0) + 1, b.z)); if (d < b.r + 8 && d < bd) { bd = d; best = b; } }
      if (best) { AIM.x = best.x; AIM.z = best.z; AIM.boat = best; } else AIM.z = landZ(AIM.x) - 3; AIM.ok = true; }
  } else { const d = ray.ray.direction, o = ray.ray.origin; if (d.z > .05) { const t = (520 - o.z) / d.z; AIM.x = clamp(o.x + d.x * t, -260, 260); AIM.z = 520; AIM.ok = AIM.has = true; } else AIM.ok = false; }
}

/* if the crosshair ray passes through any part of a boat (cabin, crew area, engine, not only the waterline), aim at that boat:
   without this, a ray over the top of a hull meets the sea behind it and the shot lands long */
const _abS = new THREE.Sphere(), _abHits = [];
function aimBoat() {
  AIM.boat = null; let best = null, bd = Infinity;
  for (const b of boats) {
    if (b.dead || !b.g || (b.state !== 'go' && b.state !== 'retreat' && b.state !== 'cross')) continue;
    _abS.center.set(b.x, (b.y || 0) + 1, b.z); _abS.radius = b.r * 1.1 + 1.5;
    if (!ray.ray.intersectsSphere(_abS)) continue;
    _abHits.length = 0; ray.intersectObject(b.g, true, _abHits);
    const h = _abHits.find(x => x.object.visible !== false && !(x.object.material && x.object.material.transparent && x.object.material.opacity < .2));
    if (h && h.distance < bd) { bd = h.distance; best = b; }
  }
  if (best) { AIM.x = best.x; AIM.z = best.z; AIM.ok = true; AIM.boat = best; }
}
// ---------- touch aiming: joystick steers an always-visible crosshair, FIRE button shoots ----------
const JOY = { on: false, id: null, dx: 0, dy: 0, key: '' };
function setTouch(on) { GAME.touch = on; document.body.classList.toggle('touch', on); }
if (matchMedia('(pointer: coarse)').matches || /[?&]touch/.test(location.search)) setTouch(true);
addEventListener('pointerdown', e => { if (e.pointerType === 'touch' && !GAME.touch) setTouch(true); }, true);
function joyMove(e) { const b = $('#joy').getBoundingClientRect(), R0 = b.width / 2; let dx = (e.clientX - b.left - R0) / R0, dy = (e.clientY - b.top - R0) / R0; const m = Math.hypot(dx, dy); if (m > 1) { dx /= m; dy /= m; } JOY.dx = dx; JOY.dy = dy; $('#joyK').style.transform = `translate(${dx * R0 * .62}px,${dy * R0 * .62}px)`; }
$('#joy').addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); AU.init(); JOY.on = true; JOY.id = e.pointerId; $('#joy').classList.add('on'); try { $('#joy').setPointerCapture(e.pointerId); } catch (_) { } joyMove(e); });
$('#joy').addEventListener('pointermove', e => { if (JOY.on && e.pointerId === JOY.id) joyMove(e); });
const joyEnd = e => { if (e.pointerId !== JOY.id) return; JOY.on = false; JOY.dx = JOY.dy = 0; $('#joy').classList.remove('on'); $('#joyK').style.transform = ''; };
$('#joy').addEventListener('pointerup', joyEnd); $('#joy').addEventListener('pointercancel', joyEnd);
$('#fireB').addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); AU.init(); if (GAME.state !== 'wave') return; $('#fireB').classList.add('on');
  if (GAME.sup) { if (AIM.ok) callSupport(GAME.sup, AIM.x, AIM.z); return; }
  GAME.firing = true; GAME.pid = e.pointerId; try { $('#fireB').setPointerCapture(e.pointerId); } catch (_) { } });
const fireEnd = e => { $('#fireB').classList.remove('on'); if (e.pointerId === GAME.pid) GAME.firing = false; };
$('#fireB').addEventListener('pointerup', fireEnd); $('#fireB').addEventListener('pointercancel', fireEnd);
function updateTouchAim(dt) {
  if (!GAME.touch || GAME.state !== 'wave' || FPV.on) return;
  const W = innerWidth, H = innerHeight;
  if (AIM.sx == null) { AIM.sx = W / 2; AIM.sy = H * .42; JOY.key = ''; }
  const m = Math.hypot(JOY.dx, JOY.dy), key = ZOOM.z.toFixed(3) + ZOOM.pan.x.toFixed(1) + ZOOM.pan.z.toFixed(1) + W + 'x' + H;
  // gentle near the centre for fine aim, faster at full tilt
  if (m > .08) { const v = 300 * Math.pow(m, 2.2) * Math.min(1, Math.max(W, H) / 900); AIM.sx = clamp(AIM.sx + JOY.dx / m * v * dt, 12, W - 12); AIM.sy = clamp(AIM.sy + JOY.dy / m * v * dt, 92, H - 16); aimAt(AIM.sx, AIM.sy); }
  else if (key !== JOY.key || !AIM.has) aimAt(AIM.sx, AIM.sy);
  JOY.key = key;
  const x = $('#xhair'); x.style.transform = `translate(${AIM.sx}px,${AIM.sy}px)`; x.classList.toggle('bad', !AIM.ok); x.classList.toggle('sup', !!GAME.sup);
}

// ---------- mobile scope: a magnified square of whatever is under the crosshair, top centre below the HUD ----------
const scopeCam = new THREE.PerspectiveCamera(10, 1, 1, 3000), SCOPE = { mag: 4 };
function renderScope() {
  const el = $('#scope'); if (!el) return;
  const on = GAME.touch && GAME.state === 'wave' && AIM.has && !FPV.on; el.classList.toggle('on', on); if (!on) return;
  const r = el.getBoundingClientRect(), size = r.width; if (size < 10) return;
  // fade it if the crosshair is underneath so it never hides what you are aiming at
  el.classList.toggle('under', AIM.sx > r.left - 20 && AIM.sx < r.right + 20 && AIM.sy > r.top - 20 && AIM.sy < r.bottom + 20);
  scopeCam.position.copy(camera.position); scopeCam.fov = camera.fov / SCOPE.mag; scopeCam.aspect = 1; scopeCam.updateProjectionMatrix();
  scopeCam.lookAt(AIM.x, waveH(AIM.x, AIM.z, GAME.time) + .4, AIM.z);
  const H = innerHeight, x = r.left + 3, y = H - r.bottom + 3, w = size - 6;
  renderer.setScissorTest(true); renderer.setScissor(x, y, w, w); renderer.setViewport(x, y, w, w);
  renderer.render(scene, scopeCam);
  renderer.setScissorTest(false); renderer.setViewport(0, 0, innerWidth, innerHeight);
}
// ---------- zoom: mouse wheel or two-finger pinch, about the point under the cursor ----------
const ZOOM = { z: 1, pan: new THREE.Vector3(), touches: new Map(), pd: 0 };
const WASD = new Set(), _wy = new THREE.Vector3(0, 1, 0), _wf = new THREE.Vector3(), _wr = new THREE.Vector3(); let TOUCH_AIM_REFRESH = null;
addEventListener('keydown', e => { if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return; const k = (e.key || '').toLowerCase(); if ('wasdqe'.includes(k) && k.length === 1 && !e.ctrlKey && !e.metaKey) WASD.add(k); });
addEventListener('keyup', e => WASD.delete((e.key || '').toLowerCase())); addEventListener('blur', () => WASD.clear());
const cliffPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -CLIFF);
function groundAt(cx, cy) { ndc.set(cx / innerWidth * 2 - 1, -(cy / innerHeight) * 2 + 1); ray.setFromCamera(ndc, camera); const p = new THREE.Vector3(); if (ray.ray.intersectPlane(cliffPlane, p) && p.z < edgeZ(p.x)) return p; return ray.ray.intersectPlane(seaPlane, p) ? p : null; }
function zoomBy(f, cx, cy) {
  const z0 = ZOOM.z, z1 = clamp(z0 * f, .28, 1.35); if (z1 === z0) return;
  const g = groundAt(cx, cy);
  if (z1 < z0) { if (g) { const c = CAM.tgt.clone().add(ZOOM.pan); ZOOM.pan.addScaledVector(g.sub(c), 1 - z1 / z0); } }
  else { if (z0 < 1) ZOOM.pan.multiplyScalar(Math.max(0, 1 - z1) / (1 - z0)); else if (z1 > 1.25) ZOOM.pan.multiplyScalar(.85); } // pinch all the way out to re-centre
  ZOOM.z = z1;
  ZOOM.pan.x = clamp(ZOOM.pan.x, -220, 220); ZOOM.pan.z = clamp(ZOOM.pan.z, -90, 220); ZOOM.pan.y = clamp(ZOOM.pan.y, 0, CLIFF);
  camera.position.copy(CAM.pos).sub(CAM.tgt).multiplyScalar(ZOOM.z).add(CAM.tgt).add(ZOOM.pan); camera.lookAt(CAM.tgt.clone().add(ZOOM.pan)); camera.updateMatrixWorld();
}
function seaAt(cx, cy) { ndc.set(cx / innerWidth * 2 - 1, -(cy / innerHeight) * 2 + 1); ray.setFromCamera(ndc, camera); const p = new THREE.Vector3(); return ray.ray.intersectPlane(seaPlane, p) ? p : null; }
function panBy(x0, y0, x1, y1) {
  const p0 = seaAt(x0, y0), p1 = seaAt(x1, y1); if (!p0 || !p1) return;
  // keep the point under the fingers under the fingers; cap the step so drags near the horizon don't fling the view
  const dx = clamp(p0.x - p1.x, -12, 12), dz = clamp(p0.z - p1.z, -12, 12);
  ZOOM.pan.x = clamp(ZOOM.pan.x + dx, -220, 220); ZOOM.pan.z = clamp(ZOOM.pan.z + dz, -40, 220);
  camera.position.copy(CAM.pos).sub(CAM.tgt).multiplyScalar(ZOOM.z).add(CAM.tgt).add(ZOOM.pan); camera.lookAt(CAM.tgt.clone().add(ZOOM.pan)); camera.updateMatrixWorld();
}
cv.addEventListener('wheel', e => { e.preventDefault(); if (['menu', 'tree'].includes(GAME.state)) return; if (FPV.on) { fpvWheel(e.deltaY); return; } zoomBy(Math.pow(1.0018, e.deltaY), e.clientX, e.clientY); }, { passive: false });
cv.addEventListener('pointerdown', e => { if (e.pointerType === 'touch') { ZOOM.touches.set(e.pointerId, [e.clientX, e.clientY]); if (ZOOM.touches.size === 2) { GAME.firing = false; const [a, b] = [...ZOOM.touches.values()]; ZOOM.pd = Math.hypot(a[0] - b[0], a[1] - b[1]); } } }, true);
cv.addEventListener('pointermove', e => { if (!ZOOM.touches.has(e.pointerId)) return; ZOOM.touches.set(e.pointerId, [e.clientX, e.clientY]);
  if (ZOOM.touches.size === 2) { const [a, b] = [...ZOOM.touches.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
    if (ZOOM.pd > 0) zoomBy(ZOOM.pd / d, mx, my);
    if (ZOOM.mid) panBy(ZOOM.mid[0], ZOOM.mid[1], mx, my); // two fingers moving together drag the view
    ZOOM.pd = d; ZOOM.mid = [mx, my]; GAME.firing = false; } }, true);
const endTouch = e => { ZOOM.touches.delete(e.pointerId); if (ZOOM.touches.size < 2) { ZOOM.pd = 0; ZOOM.mid = null; } };
cv.addEventListener('pointerup', endTouch, true); cv.addEventListener('pointercancel', endTouch, true);
cv.addEventListener('pointerdown', e => {
  AU.init(); if (BASE.showT > .3) { BASE.showT = .3; return; }
  if (GAME.state !== 'wave') return;
  if (JF.on && JF.kind === 'ship' && e.button !== 0) return; // in a ship the right button only swings the view; it never fires
  if (ZOOM.touches.size > 1) return;
  if (typeof dropClick === 'function' && e.button !== 2 && (document.pointerLockElement ? dropClick(innerWidth / 2, innerHeight / 2) : dropClick(e.clientX, e.clientY))) return; // V4: a click on a loot crate claims it and does not fire
  if (!FPV.on && !GAME.sup && typeof dragClick === 'function' && e.button !== 2 && dragClick(e.clientX, e.clientY)) return; // the dragon, or its egg
  if (!FPV.on && !GAME.sup && typeof casinoHit === 'function' && window.REFORT.CASINO && casinoHit(e.clientX, e.clientY)) { openCasino(); return; }
  if (FPV.on) { if (e.button === 2) { FPV.zh = true; return; } fpvLock(); } else aimAt(e.clientX, e.clientY);
  if (GAME.sup && JF.on && JF.kind === 'ship') { const sp = typeof nvSeaAt === 'function' && nvSeaAt(e.clientX, e.clientY); if (sp) callSupport(GAME.sup, sp.x, sp.z); return; } /* sailing: the support lands where you click on the sea */
  if (GAME.sup) { if (AIM.ok) callSupport(GAME.sup, AIM.x, AIM.z); return; }
  GAME.firing = true; GAME.pid = e.pointerId;
  try { cv.setPointerCapture(e.pointerId); } catch (_) { }
});
cv.addEventListener('pointermove', e => { if (FPV.on) return; if (e.pointerType === 'mouse' || GAME.firing) aimAt(e.clientX, e.clientY); });
const stopFire = e => { if (e.pointerId === GAME.pid) GAME.firing = false; };
cv.addEventListener('pointerup', stopFire); cv.addEventListener('pointercancel', stopFire);
cv.addEventListener('contextmenu', e => e.preventDefault());
addEventListener('keydown', e => {
  if (e.code === 'Space' && GAME.state === 'wave') { GAME.firing = true; e.preventDefault(); }
  if ((e.code === 'Escape' || e.code === 'KeyP') && (GAME.state === 'wave' || GAME.state === 'paused')) togglePause();
});
addEventListener('keydown', e => { if (GAME.state !== 'wave' || (JF.on && JF.kind !== 'ship')) return; const k = supShown()[+e.key - 1]; if (k && RUN.supLeft[k] > 0) selectSup(k); if (e.code === 'Escape' && GAME.sup) selectSup(null); });
addEventListener('keyup', e => { if (e.code === 'Space') GAME.firing = false; });
document.addEventListener('visibilitychange', () => { if (document.hidden && GAME.state === 'wave') togglePause(); });

// ================= game events =================
GAME.onSunk = b => {
  chainKill();
  RUN.sunk++; if (typeof dragSunk === 'function') dragSunk(b); if (b.T.boss) RUN.bossKills++; if (typeof dropFrom === 'function') dropFrom(b); if (typeof cheatSunk === 'function') cheatSunk(b); if (typeof v4Sunk === 'function') v4Sunk(b); GAME.cheer = Math.min(2, (GAME.cheer || 0) + (b.T.boss ? 2 : .5));
  /* the kill chain pays: every boat in a chain is worth 10% more than the one before it (x1.1 for the second, x1.2 for the third...), up to x3 */
  const cm = Math.min(3, 1 + .1 * (CHAIN.n - 1));
  const g = Math.round(b.T.gold * RUN.mod.coins * (1 + RUN.wave * .03) * (RUN.wave > 5 ? Math.pow(1.12, RUN.wave - 5) : 1) * cm * (typeof v4Coins === 'function' ? v4Coins(b) : 1));
  RUN.coins += g; if (typeof mateSunk === 'function') mateSunk(g); RUN.wSunk = (RUN.wSunk || 0) + 1; RUN.wCoins = (RUN.wCoins || 0) + g; AU.coin();
  floatText(b.x, 3, b.z, '+' + g + (cm > 1 ? ' (x' + cm.toFixed(1) + ')' : ''), cm > 1 ? '#ffb02e' : '#ffd65a');
};
GAME.onLand = b => {
  if (typeof netGuest === 'function' && netGuest()) return; /* V5: the fort belongs to the host */
  if (GAME.state === 'over' || !RUN || RUN.hp <= 0) return; // the run is already lost: boats still coming in do no more damage
  let d = b.T.dmg * (1 - RUN.mod.landRed) * (1 + .05 * (RUN.wave - 1)) * (RUN.wave > 5 ? Math.pow(1.12, RUN.wave - 5) : 1);
  if (typeof condLand === 'function') d = condLand(b, d); // V4: sea wall, bastion, insurance, vengeance
  RUN.hp -= (typeof heroShield === 'function' && heroShield()) ? 0 : d; RUN.landed++; RUN.wLanded = (RUN.wLanded || 0) + 1;
  if (typeof voxOnce === 'function' && RUN.hp > 0) { const f = RUN.hp / RUN.hpMax; if (f < .2) voxOnce('never', 2); else if (f < .45) voxOnce('overrun', 2); } // the garrison is in trouble
  CAM.shake = .5; AU.alarm();
  const f = $('#flash'); f.classList.remove('on'); void f.offsetWidth; f.classList.add('on');
  floatText(b.x, 4, b.z, '-' + Math.round(d), '#ff6b5a');
  puff(b.x, .5, b.z, 14, { sp0: 1, sp1: 4, up0: 1, up1: 3, l0: .6, l1: 1.2, s0: 1, s1: 2.5, r: .7, g: .66, b: .6, a: .7, drag: 1 });
  if (RUN.hp <= 0) {
    if (RUN.mod.revive && !RUN.revived) { RUN.revived = true; RUN.hp = RUN.hpMax * (.4 + (RUN.mod.reviveHp || 0)); bannerText('Second wind', 'The garrison rallies'); if (typeof condRevive === 'function') condRevive(); }
    else { RUN.hp = 0; gameOver(); }
  }
};

// ================= UI =================
const OVS = ['#notes', '#melon', '#resume', '#menu', '#boons', '#shop', '#over', '#tree', '#pause', '#report', '#arms', '#help', '#disc', '#harbour'];
/* clicking the empty space around a menu box goes back, the same as that screen's Back, Close, Done or Resume button */
addEventListener('click', e => {
  const ov = e.target; if (!ov || !ov.classList || !ov.classList.contains('ov') || ov.classList.contains('hide') || ['tree', 'shop'].includes(ov.id)) return;
  /* the dice sits in the empty space of the Rich Melon Man screen: the click that rolls it, and any click while it tumbles, must not count as Back */
  if (ov.id === 'melon') { if (DIE.ate) { DIE.ate = false; return; } if (DIE.st === 'fly' || DIE.st === 'settle') return; }
  const B = [...ov.querySelectorAll('button')].filter(b => !b.disabled && b.offsetParent !== null);
  const b = B.find(b => /^\s*(←\s*)?(back|close|cancel|resume|done)\b/i.test(b.textContent || '')) || B.find(b => /back|close/i.test(b.id || ''));
  if (b) b.click();
});
function show(id) { for (const o of OVS) $(o).classList.toggle('hide', o !== id); document.body.classList.toggle('ovOn', !!id); document.body.dataset.ov = id ? id.slice(1) : ''; } // ovOn: a menu is up, so sights stay hidden behind it
/* kill chains: every boat sunk within half a second of the last one adds to the chain. The ring by the skill points drains over
   that half second; three or more in a chain pops the big multi kill multiplier, counting up as the chain grows */
const CHAIN = { n: 0, last: -9, shown: 0, win: .5 };
function chainKill() {
  const t = GAME.time;
  if (t - CHAIN.last <= CHAIN.win * (1 + ((RUN && RUN.mod.chainKeep) || 0))) CHAIN.n++; else { CHAIN.n = 1; CHAIN.shown = 0; }
  CHAIN.last = t; CHAIN.best = Math.max(CHAIN.best || 0, CHAIN.n);
  if (CHAIN.n >= 3 && CHAIN.n > CHAIN.shown) {
    CHAIN.shown = CHAIN.n; const e = $('#mkPop');
    if (e) { e.querySelector('b').textContent = 'X' + CHAIN.n; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); }
    AU.tone(500 + Math.min(12, CHAIN.n) * 120, 900 + Math.min(12, CHAIN.n) * 150, .22, .09, 'square');
  }
}
function updChain() {
  const e = $('#chain'); if (!e) return;
  const live = GAME.time - CHAIN.last <= CHAIN.win, f = live ? 1 - (GAME.time - CHAIN.last) / CHAIN.win : 0, n = live ? CHAIN.n : 0;
  if (e._n !== n) { e._n = n; e.querySelector('b').textContent = 'x' + n; e.classList.toggle('hot', n >= 3); }
  e.querySelector('.cr').style.strokeDashoffset = (113.1 * (1 - f)).toFixed(1);
  const k = $('#kills'); if (k && (e._pt = (e._pt || 0) + 1) % 15 === 1) { const r = k.getBoundingClientRect(); if (r.top > 70) { e.style.left = r.left + 'px'; e.style.top = (r.top - 52) + 'px'; } else { e.style.left = (r.right + 6) + 'px'; e.style.top = (r.top + r.height / 2 - 22) + 'px'; } /* phones: the panel is a pill at the top, so the ring sits beside it */ e.style.display = k.getClientRects().length ? '' : 'none'; }
}
function salvoKill(p) { } // multi kills now come from the kill chain
function bannerText(a, b) { $('#bnA').textContent = a; $('#bnB').textContent = b || ''; const e = $('#banner'); e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); }
const FT = [];
function floatText(x, y, z, txt, col) {
  if (!SET.ft) return;
  const d = document.createElement('div'); d.className = 'ft'; d.textContent = txt; d.style.color = col; $('#fts').appendChild(d);
  FT.push({ d, p: new THREE.Vector3(x, y, z), t: 0 });
}
function updateFT(dt) {
  for (let i = FT.length - 1; i >= 0; i--) {
    const f = FT[i]; f.t += dt; f.p.y += dt * 3;
    const v = _s.copy(f.p).project(camera);
    f.d.style.transform = `translate(${(v.x * .5 + .5) * innerWidth}px,${(-v.y * .5 + .5) * innerHeight}px) translate(-50%,-50%)`;
    f.d.style.opacity = 1 - f.t / 1.2;
    if (f.t > 1.2) { f.d.remove(); FT.splice(i, 1); }
  }
}
const roundOver = () => GAME.state !== 'wave' && GAME.state !== 'paused';
function togglePause() {
  if (GAME.casino) return;
  if (GAME.state === 'wave') { GAME.state = 'paused'; GAME.firing = false; show('#pause'); $('#pRestart').classList.toggle('hide', !DEV.on); $('#pDev').classList.toggle('hide', !DEV.on); $('#pDevP').classList.add('hide'); if ($('#pPerkList')) { $('#pPerkList').classList.add('hide'); $('#pPerks').textContent = 'Perks'; } try { if (document.pointerLockElement) document.exitPointerLock(); } catch (_) { } } // free the mouse for the menu
  else if (GAME.state === 'paused') { GAME.state = 'wave'; show(null); }
}
let hudT = 0;
function updateHUD(dt) {
  if (!RUN) return; hudT -= dt; if (hudT > 0) return; hudT = .1;
  $('#hWave').textContent = 'Wave ' + RUN.wave;
  const hunt = ((typeof JF !== 'undefined' && JF.on) || (typeof mistOn === 'function' && mistOn())) && GAME.state === 'wave', gst = typeof netGuest === 'function' && netGuest(), left = hunt ? (gst ? NET.left | 0 : GAME.spawnQ.length + boats.filter(b => !b.dead && b.state !== 'sink').length) : 0; /* V5: a helper is told the host's count, which includes boats still to come */
  $('#hTimer').innerHTML = gst && NET.hostState && NET.hostState !== 'wave' && NET.hostState !== 'cleared' ? '<small style="font-size:.5em">Between waves</small>' : hunt ? `${left}<small style="font-size:.45em;margin-left:.25em">left</small>` : Math.ceil(Math.max(0, GAME.waveT)); $('#hTimer').title = hunt ? 'Boats still to sink this wave' : '';
  $('#hTimer').classList.toggle('low', !hunt && GAME.waveT < 10);
  { const wr = Math.round($('#hWave').getBoundingClientRect().right); if (wr && wr !== HUD_WR) { HUD_WR = wr; document.body.style.setProperty('--wR', wr + 'px'); } } /* the timer sits just right of the wave pill */
  $('#hCoins').textContent = RUN.coins;
  const f = clamp(RUN.hp / RUN.hpMax, 0, 1);
  $('#hpBar').style.width = f * 100 + '%'; $('#hpBar').classList.toggle('crit', f < .3);
  $('#hpTxt').textContent = `Englishness · ${Math.ceil(RUN.hp)} / ${RUN.hpMax}`;
  $('#reloadFill').style.width = (1 - clamp(GAME.cd / gunReload(), 0, 1)) * 100 + '%';
}
// ---------- boons ----------
function offerBoons() {
  if (RUN.boonW === RUN.wave) { openShop(); return; } /* already picked this wave's perk (came back from the shop) */
  GAME.state = 'boon';
  const p = 1 + RUN.mod.boonPot;
  /* a perk that can do nothing more for you is not offered: its card just says Maxed. Stone ballast at its 80% cap, Lucky shot at 100% crit,
     Quick hands once the reload is at its floor, and Field repairs while Englishness is full */
  const maxed = b => { const m = RUN.mod;
    if (b.n === 'Stone ballast') return m.landRed >= .8 - 1e-9;
    if (b.n === 'Lucky shot') return m.crit >= 1 - 1e-9;
    if (b.n === 'Field repairs') return RUN.hp >= RUN.hpMax - .5;
    if (b.n === 'Quick hands') { const now = gunReload(), m0 = RUN.mod; RUN.mod = Object.assign({}, m0); try { b.f(RUN.mod, p); return gunReload() >= now - 1e-6; } finally { RUN.mod = m0; } }
    return false; };
  /* only perks that can still do something are dealt: with one maxed you may see two cards, or just the one that is left */
  const pool = BOONS.filter(b => !maxed(b)).sort(() => R() - .5).slice(0, RUN.mod.boonChoices);
  if (!pool.length) { RUN.boonW = RUN.wave; bannerText('Every perk is maxed', 'Nothing left to pick this wave'); openShop(); return; }
  /* current damage levels, and what a damage perk would change them to */
  const tDps = () => (RUN.turrets || []).concat(typeof cliffOn === 'function' && cliffOn() ? RUN.cliff || [] : []).reduce((q, tu) => q + (tu ? turDps(tu) : 0), 0);
  /* 2.22: every perk card shows the stat that perk changes, now -> after picking it */
  const prev = b => { const m = RUN.mod, pc = v => Math.round(v * 100) + '%', ar = (a, c) => `<span class="bnow">${a} → ${c}</span>`;
    const hpAfter = Math.round(TIERS[RUN.tier].hp * (m.hp + .2 * p)), salv = Math.round((90 + RUN.wave * 25) * p);
    const D = { 'Fresh mortar': () => ar(RUN.hpMax, `${hpAfter} max Englishness, filled`),
      'Field repairs': () => ar(Math.ceil(RUN.hp), `${Math.ceil(Math.min(RUN.hpMax, RUN.hp + RUN.hpMax * .5 * p))} / ${RUN.hpMax} Englishness`),
      'Salvage haul': () => ar(fmtN(RUN.coins), `${fmtN(RUN.coins + salv)} coins`),
      'Mine layer': () => ar(RUN.mines || 0, `${(RUN.mines || 0) + Math.round(3 * p)} sea mines`) }[b.n];
    if (D) return D();
    const P = { 'Hot shells': () => `${Math.round(gunDmg())} dmg per shell`, 'Quick hands': () => `${gunReload().toFixed(2)}s reload`, 'Bigger bang': () => `${gunBlast().toFixed(1)}m blast`,
      'Sharpshooters': () => tDps() ? `${fmtN(tDps())} turret damage/s` : `${pc(RUN.mod.turDmg)} turret damage`, 'Gun oil': () => tDps() ? `${fmtN(tDps())} turret damage/s` : `${pc(RUN.mod.turRate)} turret fire rate`,
      'Lucky shot': () => `${pc(RUN.mod.crit)} crit chance`, 'Bounty board': () => `${pc(RUN.mod.coins)} coins from boats`, 'Choppy seas': () => `${pc(RUN.mod.boatSpd ?? 1)} boat speed`,
      'Spotters': () => `${pc(RUN.mod.turRange)} turret range`, 'Quartermaster': () => `${pc(RUN.mod.price)} shop prices`, 'Stone ballast': () => `${pc(RUN.mod.landRed)} less landing damage` }[b.n];
    if (!P) return '';
    const m0 = RUN.mod, now = P(); RUN.mod = Object.assign({}, m0); try { b.f(RUN.mod, p); const af = P(), sp = now.indexOf(' '), sa = af.indexOf(' '); /* same label: show it once, e.g. 5% -> 11% crit chance */ return sp > 0 && now.slice(sp) === af.slice(sa) ? `<span class="bnow">${now.slice(0, sp)} \u2192 ${af.slice(0, sa)}${now.slice(sp)}</span>` : ar(now, af); } finally { RUN.mod = m0; } };
  const st = $('#boonStats') || (() => { const e = document.createElement('div'); e.id = 'boonStats'; $('#boonCards').before(e); return e; })();
  { const td = tDps(); st.innerHTML = `<span>Main gun <b>${Math.round(gunDmg())}</b> dmg per shot</span><span><b>${fmtN(gunDps())}</b> damage/s</span><span><b>${gunReload().toFixed(2)}s</b> reload</span><span><b>${gunBlast().toFixed(1)}m</b> blast</span>${td ? `<span>Turrets <b>${fmtN(td)}</b> damage/s</span>` : ''}<span><b>${Math.round(RUN.mod.crit * 100)}%</b> crit</span>`; }
  $('#boonCards').innerHTML = pool.map((b, i) => maxed(b) ? `<button class="card bt maxed" data-i="${i}" disabled style="${boonTint(b)}"><span class="ci">${b.n.split(' ').map(w => w[0]).join('')}</span><b>${b.n}</b><span class="mx">Maxed</span></button>`
    : `<button class="card bt" data-i="${i}" style="${boonTint(b)}"><span class="ci">${b.n.split(' ').map(w => w[0]).join('')}</span><b>${b.n}</b><small>${b.d(p)}</small>${prev(b)}</button>`).join('');
  $('#boonCards').onclick = e => {
    const c = e.target.closest('.card'); if (!c || c.disabled || c.classList.contains('maxed')) return;
    const b = pool[+c.dataset.i]; b.f(RUN.mod, p); RUN.boons.push(b.n); RUN.boonW = RUN.wave; AU.ui();
    openShop();
  };
  $('#boonTitle').textContent = `Wave ${RUN.wave} held. Choose a perk.`; $('#boonBack').textContent = RUN.skipW === RUN.wave ? 'Back to the report' : 'Back to the skill tree';
  show('#boons');
}
// ---------- after-round report & election ----------
function openReport() {
  GAME.state = 'report';
  $('#rTitle').textContent = `Wave ${RUN.wave} report`;
  $('#rStats').innerHTML = [['Boats sunk', RUN.wSunk], ['Boats that got through', RUN.wLanded], ['Coins earned', RUN.wCoins], ['Golden dinghies', RUN.goldKills || 0], ['Seagulls downed', RUN.gulls || 0], ['Wildlife lost', RUN.wildlife || 0], ['Englishness left', `${Math.ceil(RUN.hp)} / ${RUN.hpMax}`], ['Skill points banked', save.points]].map(r => `<div><span>${r[0]}</span><b>${r[1]}</b></div>`).join('');
  if (typeof condReport === 'function') condReport('#rStats', RUN.wDmg, 'Damage this wave');
  if (typeof dareReport === 'function') dareReport();
  { const n = RUN.cleanPts | 0, el = $('#rClean'); el.classList.toggle('hide', !n); el.innerHTML = n ? `<span class="star">★</span> Clean wave: no boats reached the shore. <b>+${n} skill point${n > 1 ? 's' : ''}</b>` : ''; }
  { const el = RUN.wave % 3 === 0; if (!el) RUN.voted = true; $('#rVote').classList.toggle('hide', !el); } // 2.29: a general election only every 3rd round; between them the skill tree is open straight away
  $('#rVote').disabled = !!RUN.voted; $('#rVote').textContent = RUN.voted ? 'You have voted this round' : 'Vote in the general election'; { const ok = RUN.wave % 2 === 0; $('#rMelon').classList.toggle('hide', !ok); $('#rMelon').disabled = RUN.melonW === RUN.wave; $('#rMelon').textContent = RUN.melonW === RUN.wave ? 'Rich Melon Man has been asked this round' : '🎲 Roll a persuasion check on Rich Melon Man'; } { const ok = RUN.wave >= 15 && RUN.wave % 3 === 0; $('#rUS').classList.toggle('hide', !ok); $('#rUS').disabled = RUN.usW === RUN.wave; $('#rUS').textContent = RUN.usW === RUN.wave ? 'The special relationship has been stroked this round' : 'Stroke the special relationship'; } $('#rDev').classList.toggle('hide', !DEV.on); $('#rDevR').classList.toggle('hide', !DEV.on); $('#rGo').disabled = !RUN.voted && !DEV.on; $('#rGo').textContent = RUN.voted || DEV.on ? 'Open skill tree' : 'Vote first to open the skill tree'; // dev: straight to the tree, no vote or Rich Melon Man needed
  renderLoadout();
  $('#rRes').textContent = RUN.fb && RUN.wave % 3 === 0 ? `Facebook posts are giving your side +${Math.round(RUN.fb)}% in this election.` : '';
  show('#report');
}
const FROG_LOSE = ['The lefties have gone too far again!', 'Rigged! The whole count was rigged!', 'Recount! I demand a recount!', 'Political correctness gone mad, this is.', 'I am writing a very strongly worded letter.', 'Absolute shambles. Back in my day...', 'Woke nonsense, the lot of it!', "I've been stitched up by the mainstream media!", 'Those postal votes smelled funny. Like hummus.', 'The pollsters were in on it. And the weathermen.', 'I shall be retiring to my second home in Spain to reflect.', 'Never mind. More time for the pub, I suppose.', 'This is what happens when you let people read books.', "It's the metric system. It's always the metric system.", 'I was robbed! Robbed, I tell you! Like a pick-pocketed pint.', "They've moved the polling station to a vegan café. Rigged.", 'Disgraceful. I am resigning. Again. For the fourth time.', 'Somebody fetch me a gin, a cigar and a lawyer.', 'The lily pad is sinking, and so is this great nation.', 'I blame the youth. And their scooters.', 'Not a single one of you remembers 1966, do you?'];
const FROG_WIN = ['Common sense prevails at last!', 'Landslide! Absolute landslide!', 'The people have spoken, and they agree with me.', 'Get in! Pints are on me. Not you, though.', 'Told you. The silent majority, innit.', 'Victory! Put the kettle on!', 'Pop the warm Prosecco, lads!', 'Crumpets for everyone! Butter on the house!', 'They said it could not be done. They were wrong. As usual.', 'A historic night for lily pads everywhere.', 'Ribbit! I mean... a mandate from the people!', "I'd like to thank my mum, my cigar, and my second cigar.", 'Ten years of Englishness starts tonight!', 'The pundits are weeping into their oat lattes.', 'Somebody ring the bells! All of them! Twice!', 'First act in office: proper chips with every meal.', 'Get the bunting out of the loft, Margaret!', 'Unbelievable scenes. Truly unbelievable scenes.', 'Cheers, everyone. Same again? Lovely.', 'Rule Britannia! Pass the Scotch eggs!'];
$('#rVote').onclick = () => {
  if (RUN.voted) return; RUN.voted = true; AU.init(); AU.ui();
  $('#rVote').disabled = true; $('#rVote').textContent = 'You have voted this round'; $('#rGo').disabled = false; $('#rGo').textContent = 'Open skill tree';
  const odds = clamp(.5 + (RUN.fb || 0) / 100, .5, .92), win = R() < odds, cnt = $('#count');
  $('#cBoost').textContent = RUN.fb ? `Facebook posts: +${Math.round(RUN.fb)}% to your side's chances (${Math.round(odds * 100)}% to win)` : 'No Facebook posts bought. 50/50 odds.'; let n = 5;
  cnt.classList.remove('hide', 'go'); void cnt.offsetWidth; cnt.classList.add('go');
  $('#cTime').textContent = n; $('#cTitle').textContent = 'Taking your ballot away...';
  AU.tone(300, 200, .2, .1, 'triangle');
  const bar = setInterval(() => { $('#cBarA').style.width = rr(30, 70) + '%'; }, 260);
  setTimeout(() => {
    $('#cTitle').textContent = 'The votes are being counted';
    const tick = setInterval(() => {
      n--; $('#cTime').textContent = n; AU.tone(880, 880, .08, .06, 'square');
      if (n <= 0) {
        clearInterval(tick); clearInterval(bar); cnt.classList.add('hide');
        let gain = 0; /* a win pays out a random 1 to 6 skill points, shown on the win screen */
        if (win && RUN.nukedW === RUN.wave) { $('#rRes').textContent = 'Your side won, but the skill points have gone to Washington.'; AU.tone(660, 330, .3, .1, 'triangle'); }
        else if (win) { gain = 1 + Math.floor(R() * 6); save.points += gain; persist(); $('#rRes').textContent = `Your side won. +${gain} skill point${gain > 1 ? 's' : ''}.`; openReport.refresh(); AU.tone(660, 1320, .3, .1, 'triangle'); }
        else { $('#rRes').textContent = 'Your side lost. No skill point this time.'; AU.tone(180, 90, .35, .2, 'sawtooth'); AU.tone(160, 80, .35, .18, 'sawtooth', .4); }
        $('#frogRes').textContent = win ? 'WON' : 'LOST'; $('#frogRes').className = 'fres ' + (win ? 'win' : 'lose');
        $('#frogPts').innerHTML = win ? (gain ? `<span class="star">★</span> +${gain} skill point${gain > 1 ? 's' : ''} won` : 'Skill points seized by Washington') : ''; $('#frogPts').classList.toggle('hide', !win); if (HDG && typeof frog3D === 'function') frog3D(win); else $('#frogArt').innerHTML = frogSVG(win); $('#frogLine').textContent = pick(win ? FROG_WIN : FROG_LOSE);
        $('#frog').classList.toggle('happy', win); $('#frog').classList.remove('hide');
      }
    }, 1000);
  }, 2000);
};
function frogSVG(happy) {
  const O = 'stroke="#22401a" stroke-width="4" stroke-linejoin="round"';
  const lips = happy
    ? `<path d="M112 98 Q130 92 150 99 Q170 92 190 96 Q150 112 112 98Z" fill="#ef6f82" ${O}/><path d="M112 98 Q150 112 190 96 Q184 122 150 124 Q118 120 112 98Z" fill="#cf3f58" ${O}/>`
    : `<path d="M110 106 Q130 90 150 96 Q170 90 190 106 Q150 100 110 106Z" fill="#ef6f82" ${O}/><path d="M110 106 Q150 100 190 106 Q184 128 150 130 Q116 128 110 106Z" fill="#cf3f58" ${O}/>`;
  const lids = happy
    ? `<path d="M110 58 Q128 44 146 58 Z M154 58 Q172 44 190 58 Z" fill="#6dbb45" ${O}/>`
    : `<path d="M110 60 Q128 40 146 60 Q128 56 110 60Z M154 60 Q172 40 190 60 Q172 56 154 60Z" fill="#6dbb45" ${O}/>`;
  const sweat = happy ? '' : `<g fill="#9fd4f5" stroke="#2c5d80" stroke-width="2"><path d="M84 52 q-6 10 0 14 q6 -4 0 -14z"/><path d="M214 40 q-6 10 0 14 q6 -4 0 -14z"/><path d="M222 70 q-5 8 0 11 q5 -3 0 -11z"/></g><path d="M78 74 l-10 -4 M224 96 l10 -2" stroke="#22401a" stroke-width="3" stroke-linecap="round"/>`;
  return `<svg viewBox="0 0 300 250" class="frogsvg" aria-label="A chubby cartoon frog with big lips lounging on a Union Jack lily pad with a cigar and a glass of wine">
  <defs><clipPath id="pad"><ellipse cx="150" cy="206" rx="122" ry="22"/></clipPath></defs>
  <rect x="22" y="8" width="5" height="150" rx="2" fill="#bfbab0"/><circle cx="24.5" cy="8" r="5" fill="#d9a63a"/>
  <g><path d="M27 12 Q55 4 80 14 Q102 22 120 14 L120 72 Q102 80 80 72 Q55 62 27 70Z" fill="#f7f4ec" stroke="#8d877b" stroke-width="1.5"/><path d="M62 8 L76 12 L76 76 L62 68Z" fill="#c8202f"/><path d="M27 34 Q55 26 80 36 Q102 44 120 36 L120 50 Q102 58 80 50 Q55 40 27 48Z" fill="#c8202f"/></g>
  <ellipse cx="150" cy="222" rx="146" ry="22" fill="#2a6f8f" opacity=".35"/>
  <path d="M10 228 q20 -8 40 0 M250 230 q20 -8 40 0 M40 240 q16 -6 32 0" stroke="#7cc4e0" stroke-width="3" fill="none" stroke-linecap="round"/>
  <ellipse cx="150" cy="210" rx="130" ry="28" fill="#4d9230" stroke="#22401a" stroke-width="4"/>
  <g clip-path="url(#pad)"><rect x="20" y="180" width="260" height="52" fill="#1e3a78"/>
    <path d="M20 180 L280 232 M280 180 L20 232" stroke="#f7f4ec" stroke-width="12"/><path d="M20 180 L280 232 M280 180 L20 232" stroke="#c8202f" stroke-width="4"/>
    <path d="M150 180 V232 M20 206 H280" stroke="#f7f4ec" stroke-width="16"/><path d="M150 180 V232 M20 206 H280" stroke="#c8202f" stroke-width="9"/></g>
  <ellipse cx="150" cy="206" rx="122" ry="22" fill="none" stroke="#22401a" stroke-width="2"/>
  <path d="M60 196 Q40 170 78 160 Q104 156 112 186 Z" fill="#62ad3e" ${O}/><path d="M240 196 Q260 170 222 160 Q196 156 188 186 Z" fill="#62ad3e" ${O}/>
  <path d="M30 206 q10 -14 22 -6 q6 -10 16 -2 q10 -6 14 6 Z" fill="#5aa33a" ${O}/><path d="M270 206 q-10 -14 -22 -6 q-6 -10 -16 -2 q-10 -6 -14 6 Z" fill="#5aa33a" ${O}/>
  <path d="M92 196 Q80 120 118 112 L182 112 Q220 120 208 196 Z" fill="#6dbb45" ${O}/>
  <ellipse cx="150" cy="166" rx="42" ry="32" fill="#bcd97d" stroke="#22401a" stroke-width="2"/>
  <path d="M128 150 q22 8 44 0 M126 166 q24 8 48 0 M130 182 q20 6 40 0" stroke="#8fae55" stroke-width="2" fill="none"/>
  <path d="M100 140 Q76 160 92 182 Q100 190 112 182" fill="#6dbb45" ${O}/>
  <g><path d="M96 150 h18 l-2 4 Q105 166 98 154 Z" fill="#e9f2f6" stroke="#4a5560" stroke-width="2"/><path d="M98 154 Q105 162 110 154 Z" fill="#8b1c2c"/><path d="M105 162 V178 M98 178 h14" stroke="#4a5560" stroke-width="2.5"/></g>
  <path d="M200 140 Q232 128 230 98 Q228 90 220 92" fill="none" stroke="#22401a" stroke-width="16" stroke-linecap="round"/><path d="M200 140 Q232 128 230 98 Q228 90 220 92" fill="none" stroke="#6dbb45" stroke-width="10" stroke-linecap="round"/>
  <g transform="rotate(-25 236 92)"><rect x="216" y="87" width="44" height="10" rx="4" fill="#9a5b2a" stroke="#3a210c" stroke-width="2"/><rect x="226" y="87" width="6" height="10" fill="#d9a63a"/><rect x="256" y="87" width="5" height="10" rx="2" fill="#ff8a3c"/></g>
  <path d="M262 74 q-10 -10 0 -18 q10 -8 0 -18 q-8 -8 4 -16" stroke="#b8bcc0" stroke-width="3" fill="none" stroke-linecap="round" opacity=".85"/>
  <ellipse cx="150" cy="118" rx="46" ry="16" fill="#62ad3e" ${O}/>
  <ellipse cx="150" cy="86" rx="58" ry="36" fill="#6dbb45" ${O}/>
  <circle cx="128" cy="58" r="18" fill="#6dbb45" ${O}/><circle cx="172" cy="58" r="18" fill="#6dbb45" ${O}/>
  <ellipse cx="128" cy="62" rx="12" ry="10" fill="#fff"/><ellipse cx="172" cy="62" rx="12" ry="10" fill="#fff"/>
  <circle cx="${happy ? 126 : 130}" cy="64" r="5" fill="#111"/><circle cx="${happy ? 174 : 170}" cy="64" r="5" fill="#111"/>
  ${lids}
  <path d="M116 76 q12 6 24 0 M160 76 q12 6 24 0" stroke="#3f7a26" stroke-width="2.5" fill="none"/>
  <path d="M146 82 q4 4 8 0" stroke="#22401a" stroke-width="3" fill="none" stroke-linecap="round"/>
  ${happy ? '' : '<path d="M108 46 L132 40 M192 46 L168 40" stroke="#22401a" stroke-width="5" stroke-linecap="round"/>'}
  ${lips}<ellipse cx="162" cy="${happy ? 113 : 117}" rx="11" ry="3.5" fill="#fff" opacity=".5"/>
  <ellipse cx="102" cy="94" rx="8" ry="4.5" fill="#e46a5a" opacity=".6"/><ellipse cx="198" cy="94" rx="8" ry="4.5" fill="#e46a5a" opacity=".6"/>
  ${sweat}
</svg>`;
}
openReport.refresh = () => { const r = $('#rStats').lastElementChild; if (r) r.querySelector('b').textContent = save.points; };
// ---------- Rich Melon Man persuasion check (every 2 waves) ----------
function melonSVG(happy) {
  // Rich Melon Man: an original cartoon tycoon. Long stretched face, receding hairline, enormous barrel belly.
  const mouth = happy
    ? '<path d="M102 158 Q121 176 140 158 Q121 167 102 158Z" fill="#7a1a1a"/><path d="M105 159 Q121 165 137 159 L136 162 Q121 167 106 162Z" fill="#fff"/>'
    : '<path d="M104 166 Q121 158 138 166" stroke="#5a2a1a" stroke-width="3.5" fill="none" stroke-linecap="round"/>';
  const brow = happy ? ['M92 100 Q103 92 114 98', 'M128 98 Q139 92 150 100'] : ['M92 96 Q103 100 114 103', 'M128 103 Q139 100 150 96'];
  return `<svg viewBox="0 0 240 330" width="200" height="275">
  <defs>
    <radialGradient id="mmSkin" cx=".45" cy=".35" r=".75"><stop offset="0" stop-color="#ffe2cc"/><stop offset=".6" stop-color="#f2c3a2"/><stop offset="1" stop-color="#d79a78"/></radialGradient>
    <radialGradient id="mmBelly" cx=".42" cy=".38" r=".7"><stop offset="0" stop-color="#3a3f4a"/><stop offset=".7" stop-color="#20242c"/><stop offset="1" stop-color="#0f1216"/></radialGradient>
    <radialGradient id="mmVest" cx=".45" cy=".35" r=".7"><stop offset="0" stop-color="#7fbf5a"/><stop offset="1" stop-color="#2f6a28"/></radialGradient>
    <linearGradient id="mmHair" x1="0" x2="1"><stop offset="0" stop-color="#5a3f2a"/><stop offset=".5" stop-color="#7a5a3c"/><stop offset="1" stop-color="#4a321f"/></linearGradient>
    <linearGradient id="mmGold" x1="0" x2="1"><stop offset="0" stop-color="#b8860b"/><stop offset=".5" stop-color="#ffe58a"/><stop offset="1" stop-color="#a07010"/></linearGradient>
    <pattern id="mmMelon" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="#2f7a2a"/><path d="M0 5 Q5 0 10 5" stroke="#1f5a1c" stroke-width="2" fill="none"/></pattern>
  </defs>
  <ellipse cx="120" cy="320" rx="80" ry="8" fill="rgba(0,0,0,.35)"/>
  <!-- legs and shoes -->
  <rect x="88" y="282" width="24" height="32" fill="#16191e"/><rect x="128" y="282" width="24" height="32" fill="#16191e"/>
  <ellipse cx="96" cy="316" rx="20" ry="7" fill="#0a0a0a"/><ellipse cx="146" cy="316" rx="20" ry="7" fill="#0a0a0a"/>
  <!-- barrel belly in a dinner jacket -->
  <ellipse cx="120" cy="228" rx="88" ry="72" fill="url(#mmBelly)"/>
  <path d="M120 162 Q172 176 182 232 Q176 284 120 296 Q64 284 58 232 Q68 176 120 162Z" fill="url(#mmVest)"/>
  <path d="M120 162 L108 178 L120 296 L132 178Z" fill="#f6f2ea"/>
  ${[192, 214, 236, 258, 278].map(y => `<circle cx="${120 + (y - 236) * .02}" cy="${y}" r="3.6" fill="url(#mmGold)" stroke="#7a5a10" stroke-width=".8"/>`).join('')}
  ${[203, 225, 247, 268].map(y => `<path d="M114 ${y} q6 -4 12 0" stroke="#1f4a1a" stroke-width="1.6" fill="none"/>`).join('')}
  <path d="M150 238 Q168 248 174 262" stroke="url(#mmGold)" stroke-width="2.5" fill="none" stroke-dasharray="3 2"/><circle cx="174" cy="264" r="6" fill="url(#mmGold)"/>
  <path d="M120 162 L70 196 Q60 214 62 236 L88 214 Z" fill="#12151a"/><path d="M120 162 L170 196 Q180 214 178 236 L152 214 Z" fill="#12151a"/>
  <circle cx="84" cy="206" r="7" fill="#2f7a2a" stroke="#1f5a1c" stroke-width="2"/><path d="M80 203 q4 -3 8 0" stroke="#9be36b" stroke-width="1.6" fill="none"/>
  <!-- arms; right hand clutches a money bag -->
  <path d="M40 212 Q26 252 46 280" stroke="#16191e" stroke-width="22" fill="none" stroke-linecap="round"/><circle cx="48" cy="284" r="11" fill="url(#mmSkin)"/>
  <path d="M200 212 Q218 240 206 262" stroke="#16191e" stroke-width="22" fill="none" stroke-linecap="round"/>
  <g transform="translate(196 252)"><path d="M6 14 Q-6 22 -4 44 Q2 66 28 66 Q54 66 58 44 Q60 22 48 14Z" fill="#c9a24a" stroke="#7a5a1a" stroke-width="2.5"/><path d="M14 14 Q27 2 40 14" stroke="#7a5a1a" stroke-width="5" fill="none"/><text x="27" y="52" text-anchor="middle" font-size="26" font-weight="900" fill="#4a3608" font-family="Georgia">£</text></g>
  <circle cx="206" cy="264" r="11" fill="url(#mmSkin)"/>
  <!-- bow tie and collar -->
  <path d="M120 160 L100 150 L100 172Z M120 160 L140 150 L140 172Z" fill="#2f7a2a" stroke="#1f5a1c" stroke-width="2"/><circle cx="120" cy="161" r="5" fill="#1f5a1c"/>
  <!-- long neck + stretched head -->
  <path d="M106 140 L106 160 Q120 166 134 160 L134 140Z" fill="#e7b08f"/>
  <ellipse cx="85" cy="112" rx="8" ry="15" fill="#e7b08f"/><ellipse cx="157" cy="112" rx="8" ry="15" fill="#e7b08f"/>
  <path d="M121 22 C150 22 160 50 160 96 C160 150 146 176 121 176 C96 176 82 150 82 96 C82 50 92 22 121 22Z" fill="url(#mmSkin)" stroke="#c08868" stroke-width="1.2"/>
  <!-- receding hairline: high shiny forehead, hair hugging the sides and back -->
  <path d="M84 92 C82 60 88 42 98 36 C96 52 98 66 104 74 C96 74 90 82 88 96Z" fill="url(#mmHair)"/>
  <path d="M158 92 C160 60 154 42 144 36 C146 52 144 66 138 74 C146 74 152 82 154 96Z" fill="url(#mmHair)"/>
  <path d="M98 36 C108 28 134 28 144 36 C138 42 130 46 121 46 C112 46 104 42 98 36Z" fill="url(#mmHair)" opacity=".9"/>
  <path d="M112 52 Q121 58 130 52" stroke="#7a5a3c" stroke-width="2" fill="none" opacity=".5"/>
  <ellipse cx="110" cy="62" rx="14" ry="7" fill="#fff" opacity=".35" transform="rotate(-20 110 62)"/>
  <!-- brows, eyes, nose, cheeks, chin -->
  <path d="${brow[0]}" stroke="#5a3f2a" stroke-width="4" fill="none" stroke-linecap="round"/><path d="${brow[1]}" stroke="#5a3f2a" stroke-width="4" fill="none" stroke-linecap="round"/>
  <ellipse cx="103" cy="112" rx="9" ry="6.5" fill="#fff"/><ellipse cx="140" cy="112" rx="9" ry="6.5" fill="#fff"/>
  <circle cx="${happy ? 104 : 101}" cy="113" r="4.2" fill="#3a6a9a"/><circle cx="${happy ? 141 : 138}" cy="113" r="4.2" fill="#3a6a9a"/>
  <circle cx="${happy ? 104 : 101}" cy="113" r="2" fill="#0a0a0a"/><circle cx="${happy ? 141 : 138}" cy="113" r="2" fill="#0a0a0a"/>
  <circle cx="${happy ? 105.5 : 102.5}" cy="111.5" r="1.1" fill="#fff"/><circle cx="${happy ? 142.5 : 139.5}" cy="111.5" r="1.1" fill="#fff"/>
  <path d="M94 108 Q103 104 112 108" stroke="#c08868" stroke-width="1.5" fill="none"/><path d="M131 108 Q140 104 149 108" stroke="#c08868" stroke-width="1.5" fill="none"/>
  <path d="M121 114 Q117 134 112 144 Q121 150 130 144 Q125 134 121 114Z" fill="#e7a888"/><path d="M114 145 Q121 149 128 145" stroke="#b07858" stroke-width="1.5" fill="none"/>
  <ellipse cx="99" cy="140" rx="9" ry="6" fill="#ff9a8a" opacity=".35"/><ellipse cx="143" cy="140" rx="9" ry="6" fill="#ff9a8a" opacity=".35"/>
  <path d="M98 146 Q99 156 104 160" stroke="#c08868" stroke-width="1.4" fill="none"/><path d="M144 146 Q143 156 138 160" stroke="#c08868" stroke-width="1.4" fill="none"/>
  ${mouth}
  <path d="M110 220 Q121 228 132 220" stroke="#c08868" stroke-width="0" fill="none"/>
  <!-- monocle -->
  <circle cx="140" cy="112" r="13" fill="rgba(200,230,255,.15)" stroke="url(#mmGold)" stroke-width="3"/><path d="M152 118 Q166 150 160 180" stroke="url(#mmGold)" stroke-width="1.6" fill="none"/>
  </svg>`;
}
const MELON_YES = ['Delightful. I shall buy you every Facebook post going.', 'I like your vibes. Have some posts on me.', 'Splendid crusade. My accountants will fund it.', 'Consider your timeline sponsored, old bean.'];
const MELON_NO = ['Hmm. No. I am busy buying a small moon.', 'Your pitch bored my yacht.', 'Talk to my people. I do not have people. Goodbye.', 'Not today. My portfolio is having a lie-down.', 'Absolutely not. Try being richer.'];
$('#rMelon').onclick = () => {
  if (RUN.melonW === RUN.wave) return; RUN.melonW = RUN.wave; AU.init(); AU.ui();
  $('#rMelon').disabled = true;
  const roll = DEV.on ? 20 : 1 + Math.floor(R() * 20), win = roll > 15;
  $('#melonArt').innerHTML = melonSVG(false); $('#mLine').textContent = 'Go on then, impress me.';
  $('#mRes').innerHTML = 'Persuasion check: roll above 15 to win his backing.'; $('#mOk').classList.add('hide'); $('#dieHint').classList.remove('hide');
  $('#melon').classList.remove('hide');
  startDie(roll, () => {
    if (win) {
      const gain = Math.min(42, (RUN.fb || 0) + 24) - (RUN.fb || 0); RUN.fb = (RUN.fb || 0) + gain;
      $('#melonArt').innerHTML = melonSVG(true); $('#mLine').textContent = pick(MELON_YES);
      $('#mRes').innerHTML = `You rolled <b>${roll}</b>! The very, very rich man wants to fund your crusade and buys you <b>+${Math.round(gain)}%</b> of Facebook posts for free.`;
      [523, 659, 784, 1047, 1319].forEach((f, i) => setTimeout(() => AU.tone(f, f, .2, .1, 'triangle'), i * 110));
      $('#rRes').textContent = `Facebook posts are giving your side +${Math.round(RUN.fb)}% in this election.`;
    } else {
      $('#mLine').textContent = pick(MELON_NO);
      $('#mRes').innerHTML = `You rolled <b>${roll}</b>. Needed 16 or more. Rich Melon Man is not persuaded.`;
      AU.tone(220, 110, .4, .15, 'sawtooth');
    }
    $('#mOk').classList.remove('hide');
  });
};
$('#melon').addEventListener('pointerdown', e => { DIE.ate = false; if (dieHit(e.clientX, e.clientY)) { DIE.ate = true; $('#dieHint').classList.add('hide'); $('#mRes').innerHTML = 'Rolling...'; throwDie(); } });
$('#mOk').onclick = () => { $('#melon').classList.add('hide'); AU.ui(); };
$('#fOk').onclick = () => { $('#frog').classList.add('hide'); AU.ui(); };
$('#rDev').onclick = () => { AU.ui(); RUN.voted = true; offerBoons(); }; // dev mode: skip the vote, special relationship and skill tree
$('#rGo').onclick = () => { if (!RUN.voted && !DEV.on) return; if (DEV.on) RUN.voted = true; AU.ui(); openTree('round'); };
/* skip the vote, skill tree, perk and shop and go straight into the next wave */
/* the wave report's loadout: pick main guns, the jet or the helicopter for the next wave, so Skip to next wave can go straight up in an aircraft */
/* V3: what you may take into the next wave. Aircraft open at wave 10 (and need their airframe from the skill tree), the attack boat at wave 15 */
function flyOpts() { const air = DEV.on || unlocked('air'); return { jet: DEV.on || (air && RUN.mod.jetU > 0), heli: DEV.on || (air && RUN.mod.heliU > 0), boat: typeof HARB !== 'undefined' && HARB.on && unlocked('navy') && typeof nvSpawn === 'function' }; }
const flyCur = () => RUN.useJet ? (RUN.flyKind === 'boat' ? '3' : RUN.flyKind === 'heli' ? '2' : '1') : '0';
const flyList = o => [['0', 'Main guns'], ...(o.jet ? [['1', 'Fly the jet']] : []), ...(o.heli ? [['2', 'Fly the helicopter']] : []), ...(o.boat ? [['3', 'Sail the attack boat']] : [])];
function flyCheck(o) { if (RUN.useJet && !(RUN.flyKind === 'boat' ? o.boat : RUN.flyKind === 'heli' ? o.heli : o.jet)) RUN.useJet = false; }
function renderLoadout() {
  const el = $('#rLoad'); if (!el) return; const o = flyOpts(), any = o.jet || o.heli || o.boat;
  el.classList.toggle('hide', !any); if (!any) return;
  flyCheck(o);
  const cur = flyCur();
  el.innerHTML = '<b>Next wave:</b>' + flyList(o).map(([k, n]) => `<button class="${cur === k ? 'on' : ''}" data-l="${k}">${n}</button>`).join('');
}
$('#rLoad').addEventListener('click', e => { const b = e.target.closest('button[data-l]'); if (!b) return; AU.ui(); RUN.useJet = b.dataset.l !== '0'; RUN.flyKind = b.dataset.l === '3' ? 'boat' : b.dataset.l === '2' ? 'heli' : 'jet'; if (RUN.useJet && RUN.flyKind !== 'boat' && GAME.touch && typeof jfGyroAsk === 'function') jfGyroAsk(); saveRun(); renderLoadout(); });
/* 2.30: back to the main menu from the wave report. The run is saved as it stands, so Play on the menu offers to carry on from the next wave */
$('#rMenu').onclick = () => { AU.init(); AU.ui(); if (!RUN) { openMenu(); return; } RUN.voted = true; saveRun(); for (const b of boats) b.remove(); boats.length = 0; openMenu(); };
$('#rSkip').onclick = () => { AU.init(); AU.ui(); RUN.voted = true; RUN.skipW = RUN.wave; saveRun(); offerBoons(); }; // skips the vote and the skill tree, but still offers the perk and the Quartermaster
// ---------- shop ----------
function openShop() { $('#shopRestart').classList.toggle('hide', !DEV.on); { const e = $('#shopHarb'); if (e) e.classList.toggle('hide', !flyOpts().boat); } saveRun(); GAME.state = 'shop'; renderShop(); show('#shop'); const b = $('#shopBack'); if (b) b.textContent = RUN.devQM ? 'Back to the menu' : RUN.skipW === RUN.wave ? 'Back to the report' : 'Back'; if (typeof unlockShow === 'function') unlockShow(null); }
function pips(n, max) { let s = ''; for (let i = 0; i < max; i++) s += `<i class="${i < n ? 'on' : ''}"></i>`; return `<span class="pips">${s}</span>`; }
const fmtCoin = c => c >= 1e9 ? (c / 1e9).toFixed(c >= 1e10 ? 0 : 1) + 'B' : c >= 1e6 ? (c / 1e6).toFixed(c >= 1e7 ? 1 : 2) + 'M' : c >= 1e4 ? c.toLocaleString('en-GB') : String(c);
function btn(a, cost, label) { const ok = cost != null && RUN.coins >= cost; const st = label && label.trim() && cost != null; return `<button class="buy${st ? ' stack' : ''}" data-a="${a}" ${ok ? '' : 'disabled'}>${st ? `<span class="lb">${label.trim()}</span><span class="cv"><span class="coin"></span>${fmtCoin(cost)}</span>` : `${label || ''}${cost != null ? `<span class="coin"></span>${fmtCoin(cost)}` : ''}`}</button>`; }

/* Quartermaster stat readouts: damage per second for the main gun and each turret */
const gunDps = () => { const w = curW(); return gunDmg() * (w.kind === 'rocket' ? 4 : 1) / Math.max(.01, gunReload()); };
const turDps = tu => { const T = TT[tu.type]; if (!T || !T.dmg || !T.rate) return 0; return T.dmg[tu.lvl] * RUN.mod.turDmg * turDmgMul() * T.rate[tu.lvl] * RUN.mod.turRate * (T.salvo ? T.salvo[tu.lvl] : 1); };
const TESLA_MAX = 200; /* a Tesla tower never reaches further than the armed boss ships can fire from */
const turRange = tu => { const T = TT[tu.type]; return T && T.range ? Math.min(tu.type === 'tesla' ? TESLA_MAX : Infinity, T.range * RUN.mod.turRange * turRngMul() * (typeof wxRange === 'function' ? wxRange() : 1), typeof wxSight === 'function' ? wxSight() : Infinity) : 0; };
const fmtN = v => v >= 100 ? Math.round(v).toLocaleString() : v >= 10 ? v.toFixed(1).replace(/\.0$/, '') : v.toFixed(2).replace(/0$/, '');
/* 2.37: skill points for coins. 500 for the first, doubling with each one bought in the run */
const spCost = () => 500 * Math.pow(2, RUN.gunLv.sp || 0);
function renderShop() {
  const t = RUN.tier, nt = TIERS[t + 1];
  { const e = $('#shopCoins'); if (e) e.textContent = RUN.coins.toLocaleString('en-GB'); } /* coins live in the header, above the scrolling list */
  let h = `<div class="sh-top"><div><small>Englishness</small><div class="big">${Math.ceil(RUN.hp)}<small> / ${RUN.hpMax}</small></div></div></div>`;
  { const o = flyOpts(); flyCheck(o); /* aircraft from the skill tree's Aircraft branch (wave 10), the attack boat from the harbour (wave 15) */
    if (o.jet || o.heli || o.boat) { const what = [o.jet && 'the strike jet', o.heli && 'the helicopter'].filter(Boolean).join(' or ');
      h += `<h3>Next wave</h3><div class="row tw"><div><b>Defend with</b><small>${what ? `Fly ${what} from the airfield` : ''}${what && o.boat ? ', sail' : o.boat ? 'Sail' : ''}${o.boat ? ' the attack boat from the harbour' : ''}, or man your main guns.</small></div><div class="taim">${flyList(o).map(([k, n]) => `<button class="${flyCur() === k ? 'on' : ''}" data-a="jf${k}">${n}</button>`).join('')}</div></div>`; if (typeof crewShop === 'function') h += crewShop(o); } }
  h += `<h3>Fortress</h3><div class="row"><div><b>${TIERS[t].name}</b><small>${nt ? `Next: ${nt.name}. ${Math.round(nt.hp * RUN.mod.hp)} integrity, ${nt.slots.length} turret slot${nt.slots.length > 1 ? 's' : ''}.` : 'Fully fortified.'}</small></div>${nt ? btn('tier', price(TIER_COST[t + 1]), 'Build ') : ''}</div>`;
  const miss = Math.ceil(RUN.hpMax - RUN.hp), rc = Math.ceil(miss * .45);
  h += `<div class="row"><div><b>Repair walls</b><small>${miss ? `Mend ${miss} Englishness` : 'No damage to mend'}</small></div>${miss ? btn('repair', Math.min(rc, Math.max(1, RUN.coins)), RUN.coins < rc ? 'Patch ' : 'Repair ') : ''}</div>`;
  h += `<h3>Main gun <span class="hst">(${fmtN(gunDps())} damage/s)</span></h3>`;
  const gl = RUN.gunLv;
  h += `<div class="row"><div><b>Shell weight</b>${pips(gl.dmg, 10)}<small>${Math.round(gunDmg())} damage per shell (${fmtN(gunDps())} damage/s)</small></div>${gl.dmg < 10 ? btn('gdmg', price(40 * Math.pow(1.5, gl.dmg))) : ''}</div>`;
  h += `<div class="row"><div><b>Loading crew</b>${pips(gl.rel, 8)}<small>${gunReload().toFixed(2)}s reload</small></div>${gl.rel < 8 ? btn('grel', price(45 * Math.pow(1.5, gl.rel))) : ''}</div>`;
  h += `<div class="row"><div><b>Bursting charge</b>${pips(gl.blast, 8)}<small>${gunBlast().toFixed(1)}m blast radius</small></div>${gl.blast < 8 ? btn('gbl', price(50 * Math.pow(1.55, gl.blast))) : ''}</div>`;
  const sl = TIERS[t].slots;
  { const tot = sl.reduce((q, _, i) => q + (RUN.turrets[i] ? turDps(RUN.turrets[i]) : 0), 0); h += `<h3>Auto turrets${tot ? ` <span class="hst">(${fmtN(tot)} damage/s in all)</span>` : ''}</h3>`; }
  { const n = gl.trng || 0; h += `<div class="row"><div><b>Rangefinders</b><small>${n ? `Level ${n}: every turret reaches ${Math.round((turRngMul() - 1) * 100)}% further. ` : ''}+10% range for every turret, as many times as you like. Each level costs more.</small></div>${btn('trng', turRngCost())}</div>`; }
  { const n = gl.tdmg || 0; h += `<div class="row"><div><b>Armour-piercing rounds</b><small>${n ? `Level ${n}: every turret hits ${Math.round((turDmgMul() - 1) * 100)}% harder. ` : ''}+10% damage for every turret, as many times as you like. Each level costs more.</small></div>${btn('tdmg', turDmgCost())}</div>`; }
  if (!sl.length) h += `<p class="note">Build a Sandbag outpost to unlock your first turret slot.</p>`;
  sl.forEach((_, i) => {
    const tu = RUN.turrets[i];
    if (tu && tu.aim === 'near') tu.aim = 'shore';
    if (tu) {
      const T = TT[tu.type];
      h += `<div class="row tw"><div><b>Slot ${i + 1}: ${T.short} ${ROMAN[tu.lvl]}${turDps(tu) ? ` <span class="hst">(${fmtN(turDps(tu))} damage/s, ${Math.round(turRange(tu))}m range)</span>` : ''}</b><small>${T.desc}</small></div><div class="bx">${tu.lvl < 2 ? btn('tup' + i, turCost(tu.type, tu.lvl + 1), 'Up ') : ''}<button class="buy ghost" data-a="tsell${i}">Sell</button></div><div class="taim">Target: ${TAIM.map(([k, n]) => `<button class="${(tu.aim || 'shore') === k ? 'on' : ''}" data-a="taim${i}:${k}">${n}</button>`).join('')}</div></div>`;
    } else {
      h += `<div class="row col"><div><b>Slot ${i + 1}: empty</b><small>Pick a turret</small></div><div class="bx">${Object.keys(TT).filter(k => !TT[k].lock || RUN.mod[TT[k].lock]).map(k => btn('tnew' + i + k, turCost(k, 0), TT[k].short + ' ')).join('')}</div></div>`;
    }
  });
  if (typeof cliffShop === 'function') h += cliffShop();
  if (typeof mistShop === 'function') h += mistShop();
  { const n = RUN.gunLv.sp || 0; h += `<h3>Skill points <span class="hst">(${save.points} to spend)</span></h3><div class="row"><div><b>Buy a skill point</b><small>${n ? `${n} bought this run. ` : ''}Trade coins for a skill point to spend in the skill tree. The price doubles every time you buy one.</small></div>${btn('sp', spCost(), '+1 ')}</div>`; }
  h += `<h3>Campaigning</h3>`;
  { const fb = RUN.fb || 0, c = price(50 + RUN.wave * 6); h += `<div class="row"><div><b>Facebook posts</b><small>${fb ? `+${Math.round(fb)}% chance to win the next election. Wears off by about a third each wave.` : 'Boost your side\'s chance in the general election by 8% per batch. Wears off each wave.'}</small></div>${fb < 42 ? btn('fb', c, 'Post ') : ''}</div>`; }
  h += `<h3>Coastal defences</h3>`;
  h += `<div class="row"><div><b>Floating boom</b>${pips(RUN.boom, 3)}<small>${RUN.boom ? `Slows boats crossing it by ${[0, 30, 42, 55][RUN.boom]}%` + (RUN.boom < 3 ? ` · next level ${[0, 30, 42, 55][RUN.boom + 1]}%` : '') : 'Not built yet · the first purchase slows boats crossing it by 30%'}</small></div>${RUN.boom < 3 ? btn('boom', price([120, 200, 320][RUN.boom])) : ''}</div>`;
  h += `<div class="row"><div><b>Sea mines</b><small>${RUN.mines} laid. Each blows once, then you lay more.</small></div>${RUN.mines < 15 ? btn('mine', price(80), '+3 ') : ''}</div>`;
  if (RUN.boons.length) h += `<p class="note">Perks this run: ${RUN.boons.join(', ')}</p>`;
  $('#shopBody').innerHTML = h;
  $('#goBtn').textContent = `Start wave ${RUN.wave + 1}`;
}
$('#shopBody').addEventListener('click', e => {
  const b = e.target.closest('button[data-a]'); if (!b || b.disabled) return;
  const a = b.dataset.a; let cost = 0; AU.init();
  const pay = c => { if (RUN.coins < c) return false; RUN.coins -= c; cost = c; return true; };
  if (typeof mistAct === 'function' && mistAct(a, pay)) { }
  else if (typeof cliffAct === 'function' && cliffAct(a, pay)) { }
  else if (typeof crewAct === 'function' && crewAct(a, pay)) { }
  else if (a === 'tier') { if (pay(price(TIER_COST[RUN.tier + 1]))) { RUN.tier++; recalcHP(); buildBase(RUN.tier, true); if (RUN.tier >= 6) { BASE.showT = 6; show(null); bannerText(TIERS[RUN.tier].name, 'Click to skip'); } } }
  else if (a === 'repair') { const miss = Math.ceil(RUN.hpMax - RUN.hp), rc = Math.ceil(miss * .45), c = Math.min(rc, RUN.coins); if (pay(c)) RUN.hp = Math.min(RUN.hpMax, RUN.hp + c / .45); }
  else if (a === 'gdmg') { if (pay(price(40 * Math.pow(1.5, RUN.gunLv.dmg)))) { RUN.gunLv.dmg++; buildBase(RUN.tier, false); } }
  else if (a === 'grel') { if (pay(price(45 * Math.pow(1.5, RUN.gunLv.rel)))) RUN.gunLv.rel++; }
  else if (a === 'gbl') { if (pay(price(50 * Math.pow(1.55, RUN.gunLv.blast)))) RUN.gunLv.blast++; }
  else if (a === 'trng') { if (pay(turRngCost())) RUN.gunLv.trng = (RUN.gunLv.trng || 0) + 1; }
  else if (a === 'tdmg') { if (pay(turDmgCost())) RUN.gunLv.tdmg = (RUN.gunLv.tdmg || 0) + 1; }
  else if (a === 'boom') { if (pay(price([120, 200, 320][RUN.boom]))) { RUN.boom++; updateBoom(); } }
  else if (a === 'sp') { if (pay(spCost())) { RUN.gunLv.sp = (RUN.gunLv.sp || 0) + 1; save.points++; persist(); if (typeof refreshTree === 'function') refreshTree(); AU.tone(660, 1320, .3, .12, 'triangle'); } }
  else if (a === 'fb') { if (pay(price(50 + RUN.wave * 6))) { RUN.fb = Math.min(42, (RUN.fb || 0) + 8); } }
  else if (a === 'mine') { if (pay(price(80))) { RUN.mines = Math.min(15, RUN.mines + 3); layMines(); } }
  else if (a.startsWith('tnew')) { const mm = a.match(/^tnew(\d+)(.+)$/), i = +mm[1], k = mm[2]; /* slot numbers go past 9 on the upper forts */ if (pay(turCost(k, 0))) { RUN.turrets[i] = { type: k, lvl: 0, paid: cost }; placeTurrets(); AU.build(); } }
  else if (a.startsWith('tup')) { const i = +a.slice(3), tu = RUN.turrets[i]; if (pay(turCost(tu.type, tu.lvl + 1))) { tu.lvl++; tu.paid += cost; placeTurrets(); AU.build(); } }
  else if (a === 'jf0' || a === 'jf1' || a === 'jf2' || a === 'jf3') { RUN.useJet = a !== 'jf0'; RUN.flyKind = a === 'jf3' ? 'boat' : a === 'jf2' ? 'heli' : 'jet'; if (RUN.useJet && RUN.flyKind !== 'boat' && GAME.touch) jfGyroAsk(); }
  else if (a.startsWith('taim')) { const [i, k] = a.slice(4).split(':'), tu = RUN.turrets[+i]; if (tu) { tu.aim = k; tu.tg = null; } }
  else if (a.startsWith('tsell')) { const i = +a.slice(5), tu = RUN.turrets[i]; RUN.coins += Math.round(tu.paid * .5); RUN.turrets[i] = null; placeTurrets(); }
  AU.ui(); renderShop(); saveRun();
});
$('#goBtn').onclick = () => { AU.init(); RUN.devQM = false; startWave(); };

// ---------- skill tree view ----------
const TV = { x: 0, y: 0, s: .9, sel: null };
function renderTree() {
  if (typeof t6On === 'function' && t6On()) { t6Render(); return; } // Update 6: the tree that reveals itself
  const svg = $('#tsvg');
  let h = '<g id="tg">';
  h += `<circle r="${1250 * TREE_K}" fill="url(#tbg)"/>`;
  for (let r = 150; r <= 1150; r += 150) h += `<circle r="${r}" fill="none" stroke="rgba(255,255,255,.04)"/>`;
  /* pie slices: a faint wedge in each branch's colour behind its nodes, so you can see which section a node belongs to */
  for (const [bi, br] of BR.entries()) {
    const th = -Math.PI / 2 + bi * TAU / NB, a0 = th - Math.PI / NB, a1 = th + Math.PI / NB, r0 = 90;
    const R = TREE_RIM, gw = 22, gi = Math.asin(gw / r0), go = Math.asin(gw / R); /* a clear gutter of even width between neighbouring slices */
    const P = (r, a) => `${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`;
    h += `<path class="wedge" d="M${P(r0, a0 + gi)} L${P(R, a0 + go)} A${R},${R} 0 0 1 ${P(R, a1 - go)} L${P(r0, a1 - gi)} A${r0},${r0} 0 0 0 ${P(r0, a0 + gi)}Z" style="fill:${br.c};stroke:${br.c}"/>`;
  }
  for (const n of NODES) if (n.req) { const q = NODE[n.req]; h += `<line class="ln" data-id="${n.id}" x1="${q.p[0]}" y1="${q.p[1]}" x2="${n.p[0]}" y2="${n.p[1]}"${n.cc ? ` style="stroke:${n.cc}55"` : ''}/>`;
    if (n.req2) for (const id of n.req2) { const q2 = NODE[id]; h += `<line class="ln" data-id="${n.id}" x1="${q2.p[0]}" y1="${q2.p[1]}" x2="${n.p[0]}" y2="${n.p[1]}" stroke-dasharray="10 9"/>`; } }
  for (const [bi, br] of BR.entries()) for (const n of NODES.filter(n => n.br === bi && !n.req)) { h += `<line class="ln root" x1="0" y1="0" x2="${n.p[0]}" y2="${n.p[1]}" style="stroke:${n.cc || br.c}"/>`; }
  /* branch names sit just outside the pie, curved along its rim; names on the lower half run the other way round so they never read upside down */
  for (const [bi, br] of BR.entries()) {
    const a = -Math.PI / 2 + bi * TAU / NB, sp = Math.PI / NB * .96, r = TREE_RIM + 48, P = t => `${(Math.cos(t) * r).toFixed(1)},${(Math.sin(t) * r).toFixed(1)}`;
    const low = Math.sin(a) > .05, d = low ? `M${P(a + sp)} A${r},${r} 0 0 0 ${P(a - sp)}` : `M${P(a - sp)} A${r},${r} 0 0 1 ${P(a + sp)}`;
    h += `<path id="blp${bi}" d="${d}" fill="none"/><text class="bl" fill="${br.c}"><textPath href="#blp${bi}" startOffset="50%">${br.n}</textPath></text>`;
  }
  for (const n of NODES) {
    const c = n.cc || BR[n.br].c, r = n.cap ? 22 : n.key ? 17 : 11;
    h += `<g class="nd" data-id="${n.id}" transform="translate(${n.p[0]},${n.p[1]})">` +
      (n.key ? `<path d="M0,-${r + 3} L${r + 3},0 L0,${r + 3} L-${r + 3},0Z" style="--c:${c}"/>` : `<circle r="${r}" style="--c:${c}"/>`) +
      `<text y="4">${n.cost}</text></g>`;
  }
  h += `<g id="tlb"></g><g class="crest"><circle r="46"/><text y="-4">REFORT</text><text y="14" class="sm">skill tree</text></g></g>`;
  svg.innerHTML = `<defs><radialGradient id="tbg"><stop offset="0" stop-color="#1b2c44"/><stop offset="1" stop-color="#0b1220"/></radialGradient></defs>` + h;
  TV.lz = 0; refreshTree(); applyTV();
}
// names beside the nodes: each label tries its preferred side, then the other side, then beyond or before the node,
// and is left out (until you zoom in) if every spot would overlap a node or another name
const _lblCv = document.createElement('canvas').getContext('2d');
/* split a tree label into lines: the figure (+8%, -3%, +30, x2) always on its own first line, long names wrapped */
function treeLines(t, max) {
  const out = [], m = t.match(/^([+\-\u2212]?\d[\d.,]*%?|x\d+)\s+(.+)$/);
  let rest = t; if (m && t.length > 8) { out.push(m[1]); rest = m[2]; }
  if (rest.length <= max) { out.push(rest); return out; }
  const w = rest.split(' '); let best = null;
  for (let k = 1; k < w.length; k++) { const a = w.slice(0, k).join(' '), b = w.slice(k).join(' '), sc = Math.max(a.length, b.length); if (!best || sc < best[0]) best = [sc, a, b]; }
  if (best) out.push(best[1], best[2]); else out.push(rest);
  return out;
}
function drawTreeLabels(lz) {
  const el = $('#tlb'); if (!el) return;
  const P6 = typeof t6On === 'function' && t6On(), ALL = P6 ? NODES.filter(t6Vis) : NODES, at0 = n => P6 ? n.t6 : n.p, rim = n => P6 ? T6.br[n.br].b : TREE_RIM; // Update 6: only the skills on show, where they stand now
  if (P6 && !$('#t6g')) return;
  const boxes = [], hit = (b) => boxes.some(o => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1]);
  /* every label must sit wholly inside its own slice: clear of the gutters either side and inside the rim */
  const half = Math.PI / NB, gut = 22 + 6;
  const inSlice = (n, b) => { const th = -Math.PI / 2 + n.br * TAU / NB, a0 = th - half, a1 = th + half;
    for (const [x, y] of [[b[0], b[1]], [b[2], b[1]], [b[0], b[3]], [b[2], b[3]]]) {
      if (Math.hypot(x, y) > rim(n) - 8) return false;
      if (Math.cos(a0) * y - Math.sin(a0) * x < gut) return false;
      if (Math.sin(a1) * x - Math.cos(a1) * y < gut) return false; }
    return true; };
  const ok = (n, b) => !hit(b) && inSlice(n, b);
  for (const n of ALL) { const r = (n.key ? 20 : 13) + 2; boxes.push([at0(n)[0] - r, at0(n)[1] - r, at0(n)[0] + r, at0(n)[1] + r]); }
  { const r = 50; boxes.push([-r, -r, r, r]); }
  let out = '';
  const wrap = (n, c, open, ls, lh) => P6 ? `<g data-id="${n.id}">${open}${tsp(ls, c.x - at0(n)[0], c.y0 - at0(n)[1], lh)}</text></g>` : `${open}${tsp(ls, c.x, c.y0, lh)}</text>`;
  const tsp = (ls, x, y0, lh) => ls.map((l, i) => `<tspan x="${x.toFixed(1)}" y="${(y0 + i * lh).toFixed(1)}">${l}</tspan>`).join('');
  // weapon and support names at the outer end of each chain, in the chain's colour
  for (const n of ALL) if (n.last && n.cc) {
    const fs = 17 * lz; _lblCv.font = `800 ${fs}px Cinzel,serif`; const ls = treeLines(n.chain, 11), lh = fs * 1.1, H = fs + (ls.length - 1) * lh;
    const w = Math.max(...ls.map(l => _lblCv.measureText(l).width)) + fs * .4;
    const rx = Math.cos(n.th), ry = Math.sin(n.th), px = -ry, py = rx;
    const place = (dx, dy, d) => { const x = at0(n)[0] + dx * d, y = at0(n)[1] + dy * d, mid = Math.abs(dx) < .3, right = dx >= 0;
      const x0 = mid ? x - w / 2 : right ? x : x - w, top = mid ? (dy > 0 ? y : y - H) : y - H / 2;
      return { b: [x0, top - fs * .1, x0 + w, top + H + fs * .1], x, y0: top + fs * .8, a: mid ? 'middle' : right ? 'start' : 'end' }; };
    const c = [place(rx, ry, 24), place(px, py, 22), place(-px, -py, 22), place(rx, ry, 44)].find(c => ok(n, c.b)); if (!c) continue;
    boxes.push(c.b);
    out += wrap(n, c, `<text class="ctl" text-anchor="${c.a}" style="fill:${n.cc}">`, ls, lh);
  }
  const order = ALL.slice().sort((a, b) => ((b.key || b.big) ? 1 : 0) - ((a.key || a.big) ? 1 : 0));
  for (const n of order) {
    const k = n.key || n.big, fs = (k ? 14 : 13) * lz; _lblCv.font = `${k ? 800 : 700} ${fs}px "Barlow Semi Condensed",sans-serif`;
    const ls = treeLines(n.lbl, 13), lh = fs * 1.05, H = fs + (ls.length - 1) * lh;
    const w = Math.max(...ls.map(l => _lblCv.measureText(l).width)) + fs * .3, pad0 = (n.key ? 22 : 15) + 3;
    const ox = -Math.sin(n.th) * n.side, oy = Math.cos(n.th) * n.side, rx = Math.cos(n.th), ry = Math.sin(n.th);
    /* side labels sit a full pad to the left or right of the node so a diagonal chain never puts the text over its own node */
    const at = (dx, dy, f = 1) => { const pad = pad0 * f, mid = Math.abs(dx) < .4, x = at0(n)[0] + (mid ? dx * pad : Math.sign(dx) * pad), y = at0(n)[1] + dy * pad * (mid ? 1 : .5);
      const x0 = mid ? x - w / 2 : dx > 0 ? x : x - w, top = mid ? (dy > 0 ? y : y - H) : y - H / 2;
      return { b: [x0, top - fs * .1, x0 + w, top + H + fs * .1], x, y0: top + fs * .8, a: mid ? 'middle' : dx > 0 ? 'start' : 'end' }; };
    const dirs = [[ox, oy], [-ox, -oy], [rx, ry], [-rx, -ry], [0, 1], [0, -1], [1, 0], [-1, 0]];
    const cands = [1, 1.7, 2.5].flatMap(f => dirs.map(([dx, dy]) => at(dx, dy, f)));
    const c = cands.find(c => ok(n, c.b)) || (P6 && cands.find(c => !hit(c.b))); if (!c) continue; // on the short board every skill on show keeps its name
    boxes.push(c.b);
    out += wrap(n, c, `<text class="lbl${k ? ' k' : ''}" text-anchor="${c.a}"${n.cc && k ? ` style="fill:${n.cc}"` : ''}>`, ls, lh);
  }
  el.innerHTML = out; if (P6) t6Labels();
}
/* V3: the Aircraft and Navy branches stay locked until their wave has been cleared (10 and 15) */
const BR_GATE = { Aircraft: 'air', Navy: 'navy' };
function nodeGate(n) { const k = BR_GATE[BR[n.br].n]; return k && !unlocked(k) ? k : null; }
function nodeState(n) { if (save.owned.includes(n.id) || (n.rep && repLv(n) >= REP_MAX)) return 'own'; if (nodeGate(n)) return 'lock'; if (n.xor && save.owned.includes(n.xor)) return 'lock'; if ((!n.req || save.owned.includes(n.req)) && (!n.req2 || n.req2.every(id => save.owned.includes(id)))) return save.points >= n.cost ? 'buy' : 'open'; return 'lock'; }
function refreshTree() {
  const t6 = typeof t6On === 'function' && t6On(); if (t6) t6Sync();
  document.querySelectorAll('#tsvg .nd').forEach(g => { g.setAttribute('class', 'nd ' + nodeState(NODE[g.dataset.id]) + (TV.sel === g.dataset.id ? ' sel' : '')); });
  document.querySelectorAll('#tsvg .ln[data-id]').forEach(l => l.classList.toggle('own', save.owned.includes(l.dataset.id)));
  treeBar();
  $('#tinfo').innerHTML = `<b>${t6 && innerWidth < 700 ? 'Tap a skill' : 'Hover or tap a node'}</b><small>${t6 && innerWidth < 700 ? 'Unlock a skill to reveal what comes next. Drag to pan, pinch to zoom.' : `Skill points come from each run and from the election. Diamonds are keystones. ${V4TREE ? 'Any skill can be taken back and its points moved, as long as nothing further along depends on it.' : `Up to ${MV.max} placed points can be taken back and moved, then ${MV.need} more must be earned.`} ${t6 ? 'Unlock a skill to reveal what comes next. ' : ''}Drag to pan, scroll or pinch to zoom.`}</small>${(TV.from === 'round' || TV.from === 'rez') && !V4TREE ? `<button id="tReset" class="rs" disabled>Reset all skill points · between runs only</button>` : `<button id="tReset" class="rs">Reset all skill points</button>`}`;
  renderPop(); renderSwap();
  if (typeof tkInit === 'function') { tkInit(); tkMark(); }
}
/* top bar of the skill tree: points, upgrades owned, and Englishness (as it stands in a run, or what a new run would start with) */
function treeBar() {
  $('#tPts').textContent = save.points; $('#tOwned').textContent = `${save.owned.length} / ${NODES.length}`;
  const run = (TV.from === 'round' || TV.from === 'rez') && RUN && RUN.hpMax, w = $('#tHpW'); if (!w) return;
  if (run) { $('#tHpL').textContent = 'Englishness'; $('#tHp').textContent = `${Math.ceil(RUN.hp)} / ${RUN.hpMax}`; }
  else { const m = permMods(); $('#tHpL').textContent = 'Starting Englishness'; $('#tHp').textContent = Math.round(TIERS[m.startTier | 0].hp * m.hp); }
}
/* taking placed skill points back: up to 5 points' worth can be lifted off the tree and spent somewhere else.
   The allowance goes back to 5 once 6 more skill points have been earned, counted from the first point taken back */
const MV = { max: 5, need: 6 };
function mvState() {
  const m = save.mv || (save.mv = { used: 0, base: 0 }); ptsTrack();
  if (m.used > 0 && (save.earned | 0) - m.base >= MV.need) m.used = 0;
  return { left: Math.max(0, MV.max - m.used), toGo: m.used > 0 ? Math.max(1, MV.need - ((save.earned | 0) - m.base)) : 0 };
}
function nodeRefund(n) { return (save.paid && save.paid[n.id] != null) ? save.paid[n.id] : (n.cost0 != null ? n.cost0 : n.cost); }
function undoWhy(n) { // why this owned upgrade cannot be taken back right now ('' when it can)
  if (n.rep) return 'Mastery levels only come back with a full reset';
  const kids = NODES.filter(x => (x.req === n.id || (x.req2 && x.req2.includes(n.id))) && save.owned.includes(x.id)); if (kids.length) return `Take back ${kids.map(x => x.name).join(', ')} first`;
  const v = nodeRefund(n), s = mvState();
  if (V4TREE) return ''; /* V4: the tree can be reset between waves, so single skills come back freely */
  if (v > MV.max) return `Worth ${v} points, more than the ${MV.max} you can move`;
  if (v > s.left) return `Worth ${v} point${v > 1 ? 's' : ''}, more than you have left to move`;
  if ((TV.from === 'round' || TV.from === 'rez') && RUN) { const wk = [RUN.weapon].concat(RUN.extra || []).find(k => WP[k] && WP[k].lock === n.stat); if (wk && RUN.mod[n.stat] - n.v <= 0) return `${WP[wk].name} is fitted this run, change that gun first`; }
  return '';
}
function undoNode(n) {
  if (!save.owned.includes(n.id) || undoWhy(n)) return false;
  const v = nodeRefund(n), m = save.mv; if (!m.used) m.base = save.earned | 0; m.used += v;
  save.owned = save.owned.filter(id => id !== n.id); if (save.paid) delete save.paid[n.id];
  save.points += v; save.ptsSeen = save.points; persist();
  if (RUN && RUN.mod && (TV.from === 'round' || TV.from === 'rez')) { RUN.mod[n.stat] -= n.v; if (n.stat === 'slow') RUN.mod.boatSpd = 1 - RUN.mod.slow; if (n.stat === 'hp') { const old = RUN.hpMax; recalcHP(); RUN.hp = Math.max(1, Math.min(RUN.hpMax, RUN.hp - Math.max(0, old - RUN.hpMax))); /* the Englishness it added goes back with it */ } if (typeof flyCheck === 'function') flyCheck(); saveRun(); }
  return true;
}
function chainInfo(n) { let k = 1, c = n; while (c.req && NODE[c.req] && NODE[c.req].br === n.br && NODE[c.req].id.slice(0, -1) === n.id.slice(0, -1)) { k++; c = NODE[c.req]; } let len = k; c = n; for (;;) { const nx = NODES.find(x => x.req === c.id && x.id.slice(0, -1) === n.id.slice(0, -1)); if (!nx) break; len++; c = nx; } return [k, len]; }
function renderPop() {
  const pop = $('#tpop'), id = TV.hov || TV.sel, n = id && NODE[id];
  if (!n || GAME.state !== 'tree') { pop.classList.add('hide'); return; }
  const st = nodeState(n), br = BR[n.br], [k, len] = chainInfo(n), kids = NODES.filter(x => x.req === n.id || (x.req2 && x.req2.includes(n.id))), req = n.req && NODE[n.req];
  const own = id => save.owned.includes(id), tick = id => own(id) ? '<i class="ok">✓</i>' : '<i class="no">✗</i>', xo = n.xor && NODE[n.xor], need = [n.req].concat(n.req2 || []).filter(id => id && !own(id)).map(id => NODE[id].name);
  const stTxt = { own: ['Owned', '#7ee08a'], buy: ['Ready to unlock', '#ffd34d'], open: [`Need ${n.cost - save.points} more point${n.cost - save.points > 1 ? 's' : ''}`, '#ff9a7a'], lock: [nodeGate(n) ? `Clear wave ${UNLOCKS[nodeGate(n)].wave} to open` : 'Locked', '#9aa6b4'] }[st];
  pop.style.setProperty('--c', br.c);
  pop.innerHTML = `<div class="ph"><small style="color:${br.c}">${br.n}${n.cap ? ' · capstone' : n.key ? ' · keystone' : xo ? ' · fork' : ''}</small><span class="st" style="color:${stTxt[1]}">${stTxt[0]}</span></div><b>${n.name}</b><p>${n.txt}${n.rep ? `. Level ${repLv(n)} of ${REP_MAX}: it can be bought again and again, and each level costs more` : ''}</p>`
    + `<div class="pg"><div><span>Cost</span><em>${n.cost} pt${n.cost > 1 ? 's' : ''}</em></div><div><span>You have</span><em>${save.points} pt${save.points === 1 ? '' : 's'}</em></div><div><span>Step</span><em>${k} of ${len}</em></div></div>`
    + (req ? `<div class="pr"><span>Requires</span> ${[n.req].concat(n.req2 || []).map(id => NODE[id].name + ' ' + tick(id)).join(', ')}</div>` + (xo ? `<div class="pr"><span>Fork</span> take this or ${xo.name}, not both</div>` : '') : `<div class="pr"><span>Requires</span> nothing, this starts a path</div>`)
    + (kids.length ? `<div class="pr"><span>Leads to</span> ${typeof t6On === 'function' && t6On() ? kids.filter(t6Vis).map(x => x.name).concat(kids.some(x => !t6Vis(x)) ? [st === 'own' ? '' : 'something new, once this is unlocked'] : []).filter(Boolean).join(', ') : kids.map(x => x.name).join(', ')}</div>` : '')
    + (st === 'own' ? `<div class="tag ok">Owned and active</div>` + (() => { const why = undoWhy(n), v = nodeRefund(n), s = mvState(); return `<button id="tUndo" class="un" ${why ? 'disabled' : ''}>Take back · +${v} point${v > 1 ? 's' : ''}</button><small class="mvn">${why ? why + '. ' : ''}${V4TREE ? '</small>' : ''}${V4TREE ? '<small class="mvn" style="display:none">' : ''}You can move ${s.left} more point${s.left === 1 ? '' : 's'} of ${MV.max}${s.toGo ? `, back to ${MV.max} once you earn ${s.toGo} more skill point${s.toGo > 1 ? 's' : ''}` : ''}.</small>`; })() : st === 'lock' ? `<button disabled>${xo && own(xo.id) ? `You chose ${xo.name} instead` : nodeGate(n) && !req ? 'Locked' : `Unlock ${need.join(' and ') || (req && req.name)} first`}</button>` : `<button id="tBuy" ${st === 'buy' ? '' : 'disabled'}>Unlock for ${n.cost} point${n.cost > 1 ? 's' : ''}</button>`)
    ;
  pop.classList.remove('hide'); placePop();
  const ub = $('#tUndo'); if (ub) ub.onclick = () => { if (!undoNode(n)) return; AU.init(); AU.tone(880, 440, .22, .1, 'triangle'); TV.sel = null; TV.hov = null; TV.mute = n.id; refreshTree(); };
  const bb = $('#tBuy'); if (bb) bb.onclick = () => { if (nodeState(n) !== 'buy') return; save.points -= n.cost; if (n.rep) { (save.rep || (save.rep = {}))[n.id] = repLv(n) + 1; (save.repPaid || (save.repPaid = {}))[n.id] = ((save.repPaid[n.id]) | 0) + n.cost; n.cost = repCost(repLv(n)); const tx = document.querySelector(`#tsvg .nd[data-id="${n.id}"] text`); if (tx) tx.textContent = n.cost; } else { save.owned.push(n.id); (save.paid || (save.paid = {}))[n.id] = n.cost; } persist(); if (RUN && (TV.from === 'round' || TV.from === 'rez')) { RUN.mod[n.stat] += n.v; if (n.stat === 'slow') RUN.mod.boatSpd = 1 - RUN.mod.slow; if (n.stat === 'hp') recalcHP(); saveRun(); } AU.init(); AU.tone(660, 1320, .25, .1, 'triangle'); TV.sel = null; TV.hov = null; TV.mute = n.id; refreshTree(); }; // close the card once unlocked; hovering won't reopen it, only a click on the node
}
function placePop() {
  const pop = $('#tpop'), id = TV.hov || TV.sel; if (pop.classList.contains('hide') || !id) return;
  const g = document.querySelector(`#tsvg .nd[data-id="${id}"]`); if (!g) return;
  const r = g.getBoundingClientRect(), pw = pop.offsetWidth, ph = pop.offsetHeight, W = innerWidth, H = innerHeight;
  if (W < 600) { pop.style.left = '8px'; pop.style.top = 'auto'; pop.style.bottom = 'max(8px,env(safe-area-inset-bottom))'; return; }
  let x = r.right + 14; if (x + pw > W - 8) x = r.left - pw - 14; x = clamp(x, 8, W - pw - 8);
  const y = clamp(r.top + r.height / 2 - ph / 2, 64, H - ph - 8);
  pop.style.left = x + 'px'; pop.style.top = y + 'px'; pop.style.bottom = 'auto';
}
/* W, A, S and D (or the arrow keys) pan around the skill tree */
const TV_KEYS = new Set();
addEventListener('keydown', e => { if (GAME.state !== 'tree' || (e.target && /INPUT|TEXTAREA/.test(e.target.tagName))) return; const k = { KeyW: 'u', ArrowUp: 'u', KeyS: 'd', ArrowDown: 'd', KeyA: 'l', ArrowLeft: 'l', KeyD: 'r', ArrowRight: 'r' }[e.code]; if (k) { TV_KEYS.add(k); e.preventDefault(); } });
addEventListener('keyup', e => { const k = { KeyW: 'u', ArrowUp: 'u', KeyS: 'd', ArrowDown: 'd', KeyA: 'l', ArrowLeft: 'l', KeyD: 'r', ArrowRight: 'r' }[e.code]; if (k) TV_KEYS.delete(k); });
addEventListener('blur', () => TV_KEYS.clear());
{ let last = 0; const tvPan = now => { requestAnimationFrame(tvPan); const dt = Math.min(.05, (now - (last || now)) / 1000); last = now;
  if (GAME.state !== 'tree' || !TV_KEYS.size) return; const v = 650 * dt;
  TV.x -= ((TV_KEYS.has('r') ? 1 : 0) - (TV_KEYS.has('l') ? 1 : 0)) * v; TV.y -= ((TV_KEYS.has('d') ? 1 : 0) - (TV_KEYS.has('u') ? 1 : 0)) * v; applyTV(); };
  requestAnimationFrame(tvPan); }
function applyTV() {
  const svg = $('#tsvg'), w = svg.clientWidth || innerWidth, h = svg.clientHeight || innerHeight;
  const g = $('#tg'); if (g) g.setAttribute('transform', `translate(${w / 2 + TV.x},${h / 2 + TV.y}) scale(${TV.s})`);
  const lz = 1 / clamp(TV.s, typeof t6Lz === 'function' ? t6Lz() : .6, 1.15); svg.style.setProperty('--lz', lz.toFixed(3)); /* names stay readable when zoomed out */
  if (typeof t6Names === 'function') t6Names(lz);
  if (!TV.lz || Math.abs(lz / TV.lz - 1) > .06) { TV.lz = lz; drawTreeLabels(lz); }
  placePop();
}
{
  const svg = $('#tsvg'), ptrs = new Map(); let moved = 0, pinch = 0;
  svg.addEventListener('pointerdown', e => { ptrs.set(e.pointerId, [e.clientX, e.clientY]); moved = 0; if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch = Math.hypot(a[0] - b[0], a[1] - b[1]); } try { svg.setPointerCapture(e.pointerId); } catch (_) { } });
  svg.addEventListener('pointermove', e => {
    if (!ptrs.has(e.pointerId)) return; const p = ptrs.get(e.pointerId), dx = e.clientX - p[0], dy = e.clientY - p[1];
    if (ptrs.size === 1) { TV.x += dx; TV.y += dy; moved += Math.abs(dx) + Math.abs(dy); }
    ptrs.set(e.pointerId, [e.clientX, e.clientY]);
    if (ptrs.size === 2) { const [a, b] = [...ptrs.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) TV.s = clamp(TV.s * d / pinch, V4TREE ? .08 : .2, 2.5); pinch = d; moved = 99; }
    applyTV();
  });
  const up = e => {
    if (ptrs.size === 1 && moved < 8) { const el = document.elementFromPoint(e.clientX, e.clientY), nd = el && el.closest('.nd'); if (nd) { TV.sel = nd.dataset.id; TV.mute = null; AU.ui(); refreshTree(); } else { TV.sel = null; TV.hov = null; refreshTree(); } }
    ptrs.delete(e.pointerId); if (ptrs.size < 2) pinch = 0;
  };
  let hovT = 0;
  svg.addEventListener('pointerover', e => { if (e.pointerType !== 'mouse' || ptrs.size) return; const nd = e.target.closest && e.target.closest('.nd'); if (!nd || nd.dataset.id === TV.mute) return; clearTimeout(hovT); if (TV.hov !== nd.dataset.id) { TV.hov = nd.dataset.id; renderPop(); } });
  svg.addEventListener('pointerout', e => { if (e.pointerType !== 'mouse') return; const nd = e.target.closest && e.target.closest('.nd'); if (!nd) return; clearTimeout(hovT); hovT = setTimeout(() => { TV.hov = null; renderPop(); }, 350); });
  $('#tpop').addEventListener('pointerenter', () => clearTimeout(hovT));
  $('#tpop').addEventListener('pointerleave', e => { if (e.pointerType !== 'mouse') return; hovT = setTimeout(() => { TV.hov = null; renderPop(); }, 300); });
  svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', e => ptrs.delete(e.pointerId));
  svg.addEventListener('wheel', e => { e.preventDefault(); TV.s = clamp(TV.s * (e.deltaY < 0 ? 1.1 : .9), V4TREE ? .08 : .2, 2.5); applyTV(); }, { passive: false });
}
// ---------- swap the main weapon for one skill point (between waves) ----------
const ORD = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth'], ordCap = i => ORD[i][0].toUpperCase() + ORD[i].slice(1);
function renderSwap() {
  const el = $('#tSwap'); if (!el) return;
  const on = (TV.from === 'round' || TV.from === 'rez') && RUN; $('#tree').classList.toggle('swp', !!on); $('#tree').classList.toggle('swo', !!(on && TV.swap !== false));
  if (!on) { el.innerHTML = ''; return; }
  if (typeof xgEnsure === 'function') xgEnsure();
  const ex = RUN.extra || [], nX = save.extraGuns | 0, max = typeof XG !== 'undefined' ? XG.max : 3, cost = typeof XG !== 'undefined' ? XG.cost : 100;
  /* TV.swap: false (closed), 'main', or the index of an extra gun */
  if (TV.swap !== false) {
    const isMain = TV.swap === 'main', cur = isMain ? RUN.weapon : ex[TV.swap];
    const opts = Object.entries(WP).filter(([k, w]) => k !== cur && !(w.lock && !RUN.mod[w.lock]));
    el.innerHTML = `<span class="cur">${isMain ? 'Main weapon' : ordCap(TV.swap + 1) + ' main gun'}: <b>${(WP[cur] || WP.field).name}</b></span><button class="go" data-sw="x">Cancel</button><div class="wl">${opts.map(([k, w]) => `<button data-sw="${k}">${w.name}${k === RUN.weapon || ex.includes(k) ? ' (also fitted)' : ''}</button>`).join('')}</div><small>Pick the new weapon. It costs 1 skill point and your gun upgrades carry over. Any gun can use the same weapon as another, so you can fit every gun with the same one.</small>`;
    return;
  }
  /* every gun side by side: one card per gun, then the add card */
  const card = (lab, k, sw) => `<div class="gc"><span class="gl">${lab}</span><b>${(WP[k] || WP.field).name}</b><button class="go" data-sw="${sw}" ${save.points < 1 ? 'disabled' : ''}>Change · 1 pt</button></div>`;
  el.innerHTML = `<div class="gr">${card('Main weapon', RUN.weapon, 'open')}${ex.map((k, i) => card(ordCap(i + 1) + ' main gun', k, 'open' + i)).join('')}`
    + (nX < max ? `<div class="gc add"><span class="gl">${ordCap(nX + 1)} main gun</span><b>Empty</b><button class="go add" data-sw="add" ${save.points < cost ? 'disabled' : ''}>Add · ${cost} pts</button></div>` : '') + `</div>`
    + (nX < max ? `<small>Each extra main gun is permanent, sits beside your main gun and fires its own weapon at your aim whenever you fire.</small>` : '');
}
$('#tSwap').addEventListener('click', e => {
  const b = e.target.closest('[data-sw]'); if (!b || !RUN || b.disabled) return; const k = b.dataset.sw; AU.ui();
  if (k === 'open') { TV.swap = 'main'; renderSwap(); return; }
  if (/^open\d$/.test(k)) { TV.swap = +k.slice(4); renderSwap(); return; }
  if (k === 'x') { TV.swap = false; renderSwap(); return; }
  if (k === 'add') { const cost = typeof XG !== 'undefined' ? XG.cost : 100; if (save.points < cost) return; save.points -= cost; save.extraGuns = (save.extraGuns | 0) + 1; persist(); buildBase(RUN.tier, false); saveRun(); refreshTree(); bannerText(ordCap(save.extraGuns) + ' main gun unlocked', WP[RUN.extra[RUN.extra.length - 1]] ? WP[RUN.extra[RUN.extra.length - 1]].name + ' mounted' : ''); AU.coin(); return; }
  if (!WP[k] || save.points < 1) return;
  const ex = RUN.extra || (RUN.extra = []);
  /* 2.21: no swapping; guns can share a weapon */
  if (TV.swap === 'main') RUN.weapon = k; else ex[TV.swap] = k;
  save.points--; persist(); buildBase(RUN.tier, false); saveRun(); TV.swap = false;
  refreshTree(); bannerText('Weapon changed', WP[k].name + ' mounted'); AU.coin();
});
function openTree(from) {
  if (from === 'round' && RUN && RUN.rezW === RUN.wave) from = 'rez'; // coming back from the shop after a resurrection
  GAME.state = 'tree'; TV.from = from; TV.swap = false; TV.sel = null; TV.hov = null; TV.mute = null; show('#tree');
  $('#tPlay').textContent = from === 'round' ? `Continue to wave ${RUN.wave + 1}` : from === 'rez' ? `Continue to the Quartermaster` : 'New run'; $('#tBack').textContent = from === 'round' ? 'Back to the report' : from === 'over' ? 'Back' : 'Menu';
  $('#tBack').classList.toggle('hide', from === 'rez');
  const m = Math.min(innerWidth, innerHeight - 160); TV.s = clamp(m / 1500, .6, 1); TV.x = 0; TV.y = 0; if (typeof t6On === 'function' && t6On()) { T6.open = false; T6.auto = true; t6Init(); TV.s = t6Fit(); TV.x = t6X(TV.s); TV.y = t6Y(); }
  renderTree();
}

// ---------- menu ----------
function openMenu() {
  GAME.state = 'menu'; show('#menu'); $('#hud').classList.add('hide');
  $('#mPts').textContent = save.points; devUI(); if (typeof v4Gate === 'function') v4Gate();
  $('#mBest').textContent = save.best ? `Best: ${save.best} wave${save.best > 1 ? 's' : ''} survived` : 'The Channel is quiet. For now.';
}
$('#mPlay').onclick = () => { AU.init(); AU.ui(); if (DEV.on) { clearRun(); newRun(); return; } askResume(); };
// dev only: skip the menus and take off in the jet straight into wave 2
$('#mJet').onclick = () => {
  if (!DEV.on) return; AU.init(); AU.ui(); clearRun(); newRun();
  RUN.weapon = 'field'; RUN.useJet = true; RUN.flyKind = 'jet'; RUN.wave = Math.max(0, (parseInt($('#mDevW') && $('#mDevW').value) || DEV.wave || 1) - 1); buildBase(RUN.tier, false);
  if (GAME.touch && typeof jfGyroAsk === 'function') jfGyroAsk();
  show(null); $('#hud').classList.remove('hide'); startWave();
};
$('#mQM').onclick = () => { /* dev: look round the Quartermaster straight from the menu */
  if (!DEV.on) return; AU.init(); AU.ui(); clearRun(); newRun();
  RUN.weapon = RUN.weapon || 'field'; RUN.devQM = true; buildBase(RUN.tier, false); openShop();
};
$('#mHeli').onclick = () => {
  if (!DEV.on) return; AU.init(); AU.ui(); clearRun(); newRun();
  RUN.weapon = 'field'; RUN.useJet = true; RUN.flyKind = 'heli'; RUN.wave = Math.max(0, (parseInt($('#mDevW') && $('#mDevW').value) || DEV.wave || 1) - 1); buildBase(RUN.tier, false);
  if (GAME.touch && typeof jfGyroAsk === 'function') jfGyroAsk();
  show(null); $('#hud').classList.remove('hide'); startWave();
};
// ---------- hidden dev mode: type "unlockall" to turn it on, "lockall" to put everything back ----------
const DEV = { on: false, wave: 1, buf: '' };
try { DEV.on = localStorage.getItem('refort.dev') === '1'; DEV.wave = +localStorage.getItem('refort.devWave') || 1; } catch (e) { }
function devUI() {
  $('#mDev').classList.toggle('hide', !DEV.on); $('#mJet').classList.toggle('hide', !DEV.on); $('#mHeli').classList.toggle('hide', !DEV.on); $('#mQM').classList.toggle('hide', !DEV.on); for (const id of ['#pRestart', '#rDevR', '#shopRestart', '#oDevR']) { const e = $(id); if (e) e.classList.toggle('hide', !DEV.on); } for (const id of ['#mBoat', '#mHarb']) { const e = $(id); if (e) e.classList.toggle('hide', !DEV.on); } { const e = $('#shopHarb'); if (e) e.classList.toggle('hide', !(typeof HARB !== 'undefined' && HARB.on && unlocked('navy'))); } $('#mDevW').value = DEV.wave;
  $('#mPlay').textContent = DEV.on ? `Defend the cliffs from wave ${DEV.wave}` : 'Defend the cliffs'; $('#mPts').textContent = save.points;
}
function devOn() {
  try { if (localStorage.getItem('refort.dev') !== '1') localStorage.setItem('refort.devBak', JSON.stringify({ save: localStorage.getItem(SAVE_KEY), run: localStorage.getItem(RUN_KEY) })); localStorage.setItem('refort.dev', '1'); } catch (e) { }
  DEV.on = true; save.points = 9999; persist(); if (RUN) { RUN.coins = 9999999; saveRun(); }
  if (!AIR_TREE || !NAVY_TREE) setTimeout(() => location.reload(), 1600); // the dev-only Aircraft branch is built at load
  devUI(); if (GAME.state === 'tree') refreshTree(); bannerText('Dev mode', '9,999 skill points, 9,999,999 coins, pick any wave'); AU.tone(523, 1047, .3, .1, 'triangle');
}
function devOff() {
  let bak = null; try { bak = JSON.parse(localStorage.getItem('refort.devBak')); } catch (e) { }
  try { if (bak) { if (bak.save) localStorage.setItem(SAVE_KEY, bak.save); else localStorage.removeItem(SAVE_KEY); if (bak.run) localStorage.setItem(RUN_KEY, bak.run); else localStorage.removeItem(RUN_KEY); }
    ['refort.dev', 'refort.devBak', 'refort.devWave'].forEach(k => localStorage.removeItem(k)); } catch (e) { }
  location.reload(); // start clean from the saved state as it was before dev mode
}
addEventListener('keydown', e => {
  if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return; if (!e.key || e.key.length !== 1) return;
  DEV.buf = (DEV.buf + e.key.toLowerCase()).slice(-12);
  if (DEV.buf.endsWith('unlockall')) { DEV.buf = ''; devOn(); } else if (DEV.buf.endsWith('lockall') && DEV.on) { DEV.buf = ''; devOff(); }
});
$('#mDevW').addEventListener('input', () => { DEV.wave = clamp(Math.round(+$('#mDevW').value || 1), 1, 999); try { localStorage.setItem('refort.devWave', DEV.wave); } catch (e) { } $('#mPlay').textContent = `Defend the cliffs from wave ${DEV.wave}`; });
$('#mDevOff').onclick = devOff;
$('#mTree').onclick = () => { AU.init(); AU.ui(); openTree('menu'); };
const VERSION = '6.02';
/* The notes that were held back for V3. They went out in the 3.0 entry of the update log; kept here as the dated record. */
const V3_NOTES = [
  { t: '19 Dec 2026, 22:43', title: 'Torpedo support retired', items: ['The Torpedo support is gone from the support bar and the skill tree. Skill points spent on it are handed back, and the supports after it move up one key.'] },
  { t: '19 Dec 2026, 22:43', title: 'Bosses first turrets spread out', items: ['A turret set to Bosses first takes the boss nearest to it. With no boss in range it takes the boat nearest to that turret and leans away from boats other turrets are already firing at.'] },
  { t: '19 Dec 2026, 22:43', title: 'Buy skill points', items: ['The Quartermaster sells skill points: 500 coins for the first in a run, and the price doubles with each one.'] },
  { t: '19 Dec 2026, 22:43', title: 'A proper seagull', items: ['The gulls are rebuilt: a shaped body with a grey mantle, wings that bend at the wrist with black tips, a fanned tail, hooked yellow bill, eyes and tucked feet. They bank into their circles and glide between wingbeats.'] },
  { t: '19 Dec 2026, 22:43', title: 'Animal tally kept', items: ['The animals killed count and its trophies stay after a refresh.'] },
  { t: '19 Dec 2026, 23:02', title: 'Cliff defence: coastal turrets', items: ['After wave 20 the flag stations along the clifftop can be dug into gun pits from the Quartermaster. Pits open one at a time, working outwards from the fort, and each takes any turret with its own upgrades and targeting.', 'Each pit is a concrete apron and pedestal behind a sandbag parapet, with ammunition, a rangefinder and a numbered board. Upgrading the turret adds a blast shelter, then merlons, a searchlight and a pennant.'] },
  { t: '19 Dec 2026, 23:02', title: 'Unlock screens', items: ['The airfield (wave 10), the Harbour master (wave 15) and the coastal turrets (wave 20) each get a splash screen when they unlock. Players already past those waves see them one after another before their next round.'] },
  { t: '19 Dec 2026, 23:02', title: 'Main menu from pause', items: ['The pause screen has a Main menu button. The run stays saved from before the wave.'] },
  { t: '19 Dec 2026, 23:09', title: 'Supports at sea, simpler ship HUD', items: ['When sailing, the supports bar (Airstrike and the rest) sits along the bottom of the screen. Pick one with its button or number key and click the sea to call it in.', 'The ship HUD now shows only the speed and the controls. The gun status pills (blocked, loading, out of range), heading, telegraph and hull tiles are gone.', 'Fixed: pointing at a boat or the sea from a ship used the wrong view, so the crosshair and what it picked did not line up.'] },
  { t: '19 Dec 2026, 23:09', title: 'Frame rate counter fixed', items: ['The counter is now measured against the real clock. It could never read below 20 fps before and read high whenever frames ran long. It also shows the average frame time, and turns amber under 50 fps and red under 30.'] },
];
const CHANGELOG = [
  {"v": "6.02", "t": "25 Dec 2026, 19:26", "title": "A better fit on phones", "items": ["Held upright, the view now stands further back, so you see more of the coast at once. It stays much the same when you go in or out of full screen", "The screen size is checked all the time, so the picture always matches your browser, full screen or a turn of the phone", "The main menu is more compact on phones, and the buttons no longer overlap when the phone is sideways in the browser"]},
  {"v": "6.01", "t": "25 Dec 2026, 19:16", "title": "Full screen", "items": ["A Full screen button on the main menu and the pause menu. Press it again to go back", "iPhones do not allow web games to go full screen, so the button says so there"]},
  {"v": "6.0", "t": "23 Dec 2026, 01:27", "title": "The rolling sea", "items": ["The sea now rolls in from the Channel, rises, breaks on the shore and rocks the boats. Weather and seasons change the swell. If your device struggles it moves to a calmer sea, and you can choose either in Settings", "A pet dragon. From wave 2 a glowing egg can drift in: click or tap it to claim it, feed it once a round, and after eight rounds it hatches. It grows by eating the gulls you shoot, and once full grown it burns boats and drops them on each other. It is yours for good, even after a lost run", "The skill tree starts small and opens up as you unlock skills, instead of showing all 434 at once. Everything you already own is kept", "All 26 forts have been remodelled, from the clifftop camp to the Eternal Refort, with proper battlements, gatehouses, arrow loops, slate roofs, stone bastions and gun batteries built into the cliff", "New high-resolution stone, brick, timber and metal, with moss, rain streaks, soft shadows in the corners, and snow or a wet shine when the weather turns", "Every main gun and turret has a new position on a raised gun drum, so they no longer cut through walls or each other, and they fire over the battlements", "Turrets now go for a boat they can hit cleanly before one hidden behind a wall or under the cliff", "Extra main guns have their own stone towers"]},
  {"v": "4.11", "t": "22 Dec 2026, 19:40", "title": "How to play", "items": ["New players now get a guide laid over their first game: picking a hero and a gun, firing, winning the wave, the skill tree, the Quartermaster and going back out for wave 2", "Nothing is paused or blocked by it, and it moves on by itself as you play. Skip it at any time", "Replay it whenever you like from How to play on the main menu", "The What's new panel and the tips during a run now fade away by themselves, so you no longer have to close them"]},
  {"v": "4.10", "t": "22 Dec 2026, 18:39", "title": "The icebreaker", "items": ["About half of all Flash freezes now bring an icebreaker, which cuts a channel across the frozen bay", "It drops shipping containers as it goes: click or tap them to pick them up before they sink"]},
  {"v": "4.09", "t": "22 Dec 2026, 17:35", "title": "The big freeze", "items": ["Flash freeze now freezes the whole sea, from the beach to the horizon, and holds every boat on it", "The ice spreads out from where you click, the waves lie still, and it breaks up into floes when it thaws"]},
  {"v": "4.08", "t": "22 Dec 2026, 15:43", "title": "Lighter rockets", "items": ["Rocket, missile and shell trails have been rebuilt so big late-game barrages put far less strain on your device", "Smoke trails thin out when the sky is very busy, and no longer pile up", "On phones, the skill tree's search box no longer covers the buttons above it"]},{"v": "4.06", "t": "20 Dec 2026, 22:20", "title": "No more maxed perks", "items": ["The perk choice after a wave no longer deals cards marked Maxed. You only see perks that can still do something for you, even if that leaves two cards or just one."]}, {"v": "4.04", "t": "20 Dec 2026, 21:50", "title": "Quartermaster buttons", "items": ["The Start wave button in the Quartermaster is no longer squeezed when the Harbour master button is showing. Its text stays on one line and the extra button drops to a row of its own."]}, {"v": "4.03", "t": "20 Dec 2026, 21:45", "title": "Thicker fog", "items": ["In fog, boat wakes, spray and smoke now fade into the murk with distance, so a white trail no longer gives away a boat you cannot see yet."]}, {"v": "4.02", "t": "20 Dec 2026, 21:35", "title": "Wave report tidy-up", "items": ["On the wave report, the gold \"Clean wave\" skill point line no longer sits on top of the \"Damage this wave\" list."]}, {"v": "4.01", "t": "20 Dec 2026, 21:30", "title": "Boss health in numbers", "items": ["Boss ships now show their health as a number above the bar, such as 1,250 / 4,000, so you can see exactly how much is left."]}, {"v": "4.00", "t": "20 Dec 2026, 21:15", "title": "Four seasons", "items": ["<b>Four seasons, day and night.</b> The Channel now turns through spring, summer, autumn and winter, with a full day and night in every wave. Winter brings icebergs that boats steer round and big ships smash through.", "<b>Weather.</b> Seven weather events, from fog to full storms, each forecast before the wave with a short warning of what it will do.", "<b>The Kraken.</b> A new call-in from the deep that seizes boats and drags them under. After dark it glows so you can follow it.", "<b>Heroes.</b> Pick a hero at the start of every run, each with their own strengths.", "<b>Loot crates.</b> Special drops float in during a wave. Click one to claim it.", "<b>A bigger skill tree.</b> 434 skills with forks and masteries, new Wonder turrets, the lightning rod and weather skills. You can move a few points between waves or reset the whole tree.", "<b>Achievements.</b> A full set to earn, and twelve of them hide a hint to a cheat code.", "<b>Daily challenge and dares.</b> One fixed challenge a day, and dares that trade a harder wave for a bigger reward.", "<b>Big Bad Vlad.</b> From wave 21 the boss ships have been to visit Big Bad Vlad and come back fully armed, shelling the fort as they close in. From wave 40 even the dinghies carry a deck gun.", "<b>Sharper and faster.</b> Finer textures across the coast, dolphins and tracer fire, and a lighter load on slower computers and phones.", "<b>Your run is safe.</b> If you have a run in progress you are asked once whether to start fresh on 4.0 or finish that run on the old version first. Achievements count from runs started on 4.0."]}, {"v": "3.07", "t": "20 Dec 2026, 17:25", "title": "A tidier skill tree", "items": ["The pop-up on a skill no longer says \"Takes effect straight away in this run\". The line sat on top of the text beneath it, and skills bought between waves have always worked at once."]}, {"v": "3.06", "t": "20 Dec 2026, 13:45", "title": "A lighter load", "items": ["The game now draws about a third fewer objects each frame, which should lift the frame rate on slower computers and phones. The casino, the shops and the jets parked on the airfield are each drawn in a few pieces in place of hundreds.", "Shadows are redrawn every other frame. They look the same and cost half as much.", "The skill tree reset box no longer says \"1 skill points\"."]}, {"v": "3.05", "t": "20 Dec 2026, 01:06", "title": "Stronger crews, wider seas", "items": ["Boats now come over the horizon across the whole width of the sea and fan in towards the beaches, instead of all arriving in one narrow column. Bosses and big ships still come straight in.", "Instakill no longer appears on boss waves (every 5th wave).", "The hired ship keeps well clear of the cliffs and the harbour walls on her patrol.", "The hired jet dives smoothly on its attack run and now ripples 8 missiles and drops a stick of 10 bombs on every pass.", "The hired jet and ship hit far harder. The ship sails with a weapon on every mount, and her missiles reload faster and do more damage.", "Cliff gun pits now sit fully on the clifftop. None hang over the edge any more."]}, {"v": "3.04", "t": "20 Dec 2026, 00:25", "title": "Hired crews", "items": ["New in the Quartermaster: hire a jet pilot, a helicopter pilot or a ship captain. They take your machine out for the whole of the next wave and fight it on their own, while you man the guns. Each one appears once you are able to fly or sail that machine yourself.", "Coins buy the fuel. It costs 5,000 coins the first time a machine goes out with a hired crew in a run, then 1.75 times more each time it goes out again. You can cancel before the wave starts and get the coins back.", "The hired jet uses its cannon and any missiles or rockets you have unlocked, the helicopter its chin gun and rocket pods, and the ship is the hull and weapons you chose in the Harbour master.", "After a round, a perk that can do nothing more for you now just says Maxed and cannot be picked: Stone ballast at its 80% cap, Lucky shot at 100% critical chance, Quick hands at the fastest reload, and Field repairs while Englishness is full."]}, {"v": "3.03", "t": "20 Dec 2026, 00:07", "title": "Reset button back at the bottom of the skill tree", "items": ["The button to reset all skill points is back in the panel at the bottom of the skill tree, in place of the one in the top bar. It works between runs and gives every point back. During a run it is greyed out, and you can still take back up to 5 points there."]}, {"v": "3.02", "t": "20 Dec 2026, 00:03", "title": "Clean waves and movable skill points", "items": ["A wave where no boat reaches the shore now pays 1 or 2 skill points. The banner and the wave report tell you how many.", "Placed skill points can be taken back and moved. Open an upgrade you own in the skill tree and press Take back. You can move up to 5 points' worth, and the allowance returns to 5 once you have earned 6 more skill points. The last upgrade in a path comes off first.", "The skill tree shows your current Englishness in the top bar. Between runs it shows what a new run will start with.", "The Quartermaster shows that the first Floating boom slows boats by 30%, and what the next level will give.", "Fixed: a left click on the dice on the Rich Melon Man screen now rolls them. Before, the same click also counted as Back and closed the screen."]}, {"v": "3.01", "t": "19 Dec 2026, 23:28", "title": "Coins in view, Potato graphics", "items": ["The Quartermaster and the Harbour master show your coins under the title, with the coin icon. They stay in view while the list scrolls.", "New Potato quality in Settings, below Low, for really slow computers: a blocky picture at 40% size, no shadows, far fewer particles, a thinner crowd, three gulls, no clouds, still flags and a sea that moves in steps.", "The frame rate counter shows decimals: one below 10 fps and two below 1 fps, so a very slow machine reads 0.48 fps."]}, {"v": "3.0", "t": "19 Dec 2026, 23:13", "title": "Version 3: air, sea and cliff", "items": ["Three parts of the game now open as you clear waves and stay open for good: the airfield at wave 10, the Harbour master and the navy at wave 15, and coastal turrets at wave 20. Each has its own unlock screen. If you were already past a wave, its screen shows before your next round.", "Wave 10, the airfield: fly the strike jet or the helicopter instead of manning the guns. Unlock the airframes in the Aircraft branch of the skill tree, then choose under Next wave in the Quartermaster. The Aircraft branch is locked until wave 10 is cleared.", "Wave 15, the navy: a harbour is built along the coast and you can sail out to meet the boats under a storm line at the edge of the sea. Start in the Patrol skiff and buy the Fast attack craft and the Destroyer from the Harbour master, who also upgrades engines, rudder, armour and the main gun and fits weapons to the blank mounts.", "A new Navy branch in the skill tree unlocks the ship weapons: twin autocannon, naval gun, anti-ship missiles and torpedo tubes that hang over the side, drop into the sea and steer under the water to your aim point.", "The three ships are modelled in high detail, with deck fittings, railings, pennant numbers and weathered hulls.", "When sailing, the supports bar (Airstrike and the rest) sits along the bottom of the screen: pick one with its button or number key and click the sea. The ship HUD shows only your speed and the controls.", "Wave 20, coastal turrets: the St George's flag stations along the clifftop can be dug into gun pits from the Quartermaster, under Cliff defence. Pits open one at a time outwards from the fort, and each takes any turret with its own upgrades and targeting. Upgrading adds a blast shelter, then merlons, a searchlight and a pennant.", "Bonus dolphins: one pops up now and then during a wave with a coloured glow. Shoot it for 10 seconds of Instakill, Full reload, No reload or Missile mode, or, rarely, a free nuke.", "The Torpedo support is retired. Skill points spent on it are handed back, and the supports after it move up one key.", "A turret set to Bosses first takes the nearest boss. With no boss in range it takes the boat nearest to that turret and leans away from boats other turrets are already firing at.", "The Quartermaster sells skill points: 500 coins for the first in a run, and the price doubles each time.", "The seagulls are rebuilt, with a shaped body, wings that bend at the wrist, a hooked bill and tucked feet. They bank into their circles and glide between wingbeats.", "The animals killed count and its trophies stay after a refresh.", "The pause screen has a Main menu button. The run stays saved from before the wave.", "The frame rate counter is fixed. It could never read below 20 fps before. It now uses the real clock and shows the frame time too."]}, {"v": "2.36", "t": "19 Dec 2026, 22:14", "title": "Kill chains pay more", "items": ["The kill chain multiplier now pays extra coins. Every boat in a chain is worth 10% more than the one before it: x1.1 for the second boat, x1.2 for the third and so on, up to x3. The coin pop-up over the boat shows the multiplier."]}, {"v": "2.35", "t": "19 Dec 2026, 22:02", "title": "Shoot under the castle walls", "items": ["Boats right up against the cliff can now be shot from the bigger forts. Before, a castle could hide the water at the foot of the cliff, and pointing there aimed at the cliff, so the gun would not fire. Now pointing at the cliff face or the fort aims at the nearest boat close to the shore, or at the water at the foot of the cliff if there is none."]}, {"v": "2.34", "t": "19 Dec 2026, 21:52", "title": "Timer by the wave, bigger election wins", "items": ["The wave timer is back at the top, just to the right of the wave number. Its numbers now have a black outline, and they still turn yellow in the last 10 seconds.", "Winning the general election now pays a random 1 to 6 skill points instead of 1, and the win screen shows how many you won."]}, {"v": "2.33", "t": "19 Dec 2026, 21:42", "title": "No locking on to the golden dinghy", "items": ["Homing weapons no longer lock on to the golden dinghy. The jet and helicopter missiles will not show a lock on it, and seeker rockets will not turn towards it after their boat sinks. To sink it you have to aim at it yourself."]}, {"v": "2.32", "t": "19 Dec 2026, 21:22", "title": "Supports fixed", "items": ["Fixed getting stuck aiming a support you had run out of, such as the Maelstrom. Once a support is used up its button now greys out and shows 0 left straight away, and if you were still aiming it the aim is dropped so normal firing comes back.", "The radio call when you send in a support (\"Airstrike inbound, sir\" and the rest) plays again."]}, {"v": "2.31", "t": "19 Dec 2026, 21:20", "title": "A clearer horizon", "items": ["The wave timer is now smaller and faint, tucked away at the top right under the buttons, so it no longer sits over the sea.", "The Englishness bar has moved to the top left, under the wave number, and is a little smaller. Coins now sit at the top right.", "Flying keeps its own layout."]}, {"v": "2.30", "t": "19 Dec 2026, 21:10", "title": "Main menu from the wave report", "items": ["The wave report has a Main menu button. Your run is saved, so Play on the menu offers to carry on from the next wave."]}, {"v": "2.29", "t": "19 Dec 2026, 17:37", "title": "A new casino, fewer elections", "items": ["The casino has been rebuilt as a streamline-moderne seaside casino: rounded ends with ribbon windows, teal tiled bands, a finned entrance tower with a gold dome, a sunburst over the revolving door, a bulb-lit marquee and blade sign, neon, fountains and palms, all with sharper, more detailed textures.", "The general election is now held every 3rd round. In the other rounds the skill tree opens straight away.", "The special relationship now first appears at wave 15, then every 3rd round after that."]}, {"v": "2.28", "t": "19 Dec 2026, 16:37", "title": "Quadcopter squadron", "items": ["A new last upgrade on the Gull squadron chain in the Support skill tree: Quadcopter squadron swaps the gulls for armed quadcopter drones. They fly faster and hit 60% harder."]}, {"v": "2.27", "t": "19 Dec 2026, 15:06", "title": "Boss decks fixed", "items": ["The decks of the boss ships were facing the wrong way, so from above you could see the sea through them. They are solid again."]}, {"v": "2.26", "t": "19 Dec 2026, 14:56", "title": "A bigger sea", "items": ["The moving sea now stretches much further out, so flying far offshore the waves carry on to the horizon instead of going flat."]}, {"v": "2.25", "t": "19 Dec 2026, 14:26", "title": "More boats, tougher bosses, flying waves to the last boat", "items": ["Small boats no longer get tougher as the waves go on. Harder waves send many more of them instead. Only the boss ships gain health.", "Flying the jet or the helicopter, there is no 60-second clock any more. The wave ends when every boat has been sunk, and the counter at the top shows how many are left.", "Boats now come up over the horizon as they appear, instead of popping into view.", "The open sea now runs all the way to the horizon, and the coast of France sits further out.", "Fixed a black shape that could cover the sky when looking back at the cliffs from far out to sea."]}, {"v": "2.24", "t": "19 Dec 2026, 01:07", "title": "New boss ships", "items": ["Every boss ship has been rebuilt in high detail. They now have properly shaped hulls with a curved bow, rounded bilges, sheer and a flat stern, painted with steel plating, a boot-top, antifouling below the waterline, draught marks, dents and rust weeping from the scuppers. Each has a textured deck, bulwarks with a capping rail, railings, window panels on the superstructure, and lifebuoys and liferafts.", "Trawler: a blue stern trawler with registration plates on the bow, a whaleback forecastle, a two-deck wheelhouse with raked windows and a flying bridge, a mast with radar, lights and a day shape, raised outrigger booms, a yellow stern gantry with trawl doors, a net drum with net spilling down the ramp, trawl winches, fish boxes and tyre fenders.", "Cargo ship: a container ship with a bulbous bow and its name on the bow and stern. It has a five-deck accommodation block with window bays, bridge wings, orange lifeboats in davits, a radar mast and a banded funnel. Its six container bays are stacked with corrugated containers with doors, and it has lashing bridges, two deck cranes with lattice jibs, mooring winches and anchors in their pockets.", "Coastguard cutter: a sleek white cutter with slanted blue and red stripes and a hull number. It has a long deckhouse, a bridge with a raked window band, a blue light bar and searchlights, an enclosed mast with a radome and radar, twin uptakes, a bow water cannon, and a rescue RHIB sitting in its stern launch ramp under a davit crane.", "Mothership: a new radar arch with searchlights and a radome, plus a hardtop canopy over a deck of crates and tarp-covered cargo.", "The smaller boats' tubes now show glued panel seams, a rubbing strake, grab handles and grime along the waterline, and their decks show their non-slip texture."]}, {"v": "2.23", "t": "19 Dec 2026, 00:50", "title": "Stacked nukes", "items": ["Nukes now stack. When you hold more than one, the warning has a Fire all button that launches every nuke you have in one go. You can also press the Nuke button or N again while a nuke is falling to send another straight after it, with no warning. Each extra nuke lands somewhere else across the Channel with its own blast and mushroom cloud, and the banner counts them (NUKE x3 INBOUND)."]}, {"v": "2.22", "t": "19 Dec 2026, 00:28", "title": "Every perk shows its change", "items": ["Every perk card on the perk screen now shows the stat that perk changes, with what it is now and what it would be after you pick it. For example, Lucky shot shows 5% → 11% crit chance, Bounty board 100% → 120% coins from boats, Salvage haul 70 → 160 coins and Field repairs 60 → 100 / 100 Englishness. Before, only the damage perks showed a figure, and turret perks showed nothing until you had a turret."]}, {"v": "2.21", "t": "19 Dec 2026, 00:15", "title": "Same guns, working surge, clearer health bars", "items": ["Every main gun can now use the same weapon, so you can fit all four with the Field gun, the Railgun or anything else you have unlocked. Changing a gun's weapon no longer swaps it with another gun. Extra guns are also always added now, even if you have fewer weapons unlocked than guns.", "Fixed Channel surge doing nothing when aimed just ahead of incoming boats. As well as the boats inside the circle when you call it, the surge now catches every boat it meets inside the circle's width on its way out and carries it back out to sea. Boats outside that width are still left alone. The wave also rises faster and stands taller, so it is easier to see.", "Boss health bars now go down as the boat loses health: the bar starts green and fills with red from the right as the health drops. They are also smaller.", "Turrets have a new targeting choice in the Quartermaster: Random boat. The turret picks a random boat in range and keeps firing at it until it sinks or leaves range."]}, {"v": "2.20", "t": "19 Dec 2026, 00:04", "title": "Perk values in the pause menu", "items": ["The Perks list in the pause menu now shows where each perk's stat stands right now, under its percentage. For example, Hot shells shows your main gun damage per shell, Quick hands your reload time, Lucky shot your crit chance, Mine layer how many sea mines you have, and Sharpshooters your turret damage and damage per second."]}, {"v": "2.19", "t": "18 Dec 2026, 23:53", "title": "Pricier masteries and top skills", "items": ["Weapon mastery skills now cost far more the deeper you go. Each weapon chain climbs 2, 3, 4, 6, 9, 13, 19 and 27 skill points, and its final skill costs double (18 for the starting weapons' last mastery, up to 78 for Twin rails, Capsize and Second arm).", "The top skill of every line is much more expensive: the keystone at the end of each branch line costs 4 times as much (12 to 16 points), and the last skill of every support and aircraft chain costs 3 times as much (12 to 27 points, Charybdis 27).", "Skills you already own keep what you paid for them, so Reset points still gives back exactly what you spent."]}, {"v": "2.18", "t": "18 Dec 2026, 23:44", "title": "Maelstrom", "items": ["New support in the skill tree: Maelstrom, at the end of the Support slice. Click the sea and a whirlpool opens there. The water dips into a spinning funnel with spiral foam, spray thrown off its lip and a dark eye, and it catches the boats nearest it and sends them round and round instead of towards the cliffs. It starts small, holding 3 boats for 8 seconds.", "Maelstrom skills: Wider eye (+35% size), Hungry water (+3 boats), Second whirlpool (+1 use per round), Deep current (+6 seconds), Undertow (caught boats take damage every second), Rip tide (+6 boats), Spring current (+8 seconds) and Charybdis, which drags in every boat on the sea and holds them all for the full 30 seconds.", "The perk screen now shows your current damage: main gun damage per shot, damage per second, reload, blast size, crit chance and your turrets' damage per second. Damage perks also show what they would change, for example 22 dmg per shell to 26.", "Channel surge now rises only under the circle you aim, which is bigger than before. Every boat inside the circle is carried all the way back out to sea, as hard as the original surge, and boats outside the circle are left alone."]}, {"v": "2.17", "t": "18 Dec 2026, 23:25", "title": "Railgun fires in one line", "items": ["Fixed the railgun sometimes sending slugs off in several directions. With Twin shells or Twin rails, every slug now fires from the same rail at exactly where you aimed, so each shot is one line."]}, {"v": "2.16", "t": "18 Dec 2026, 23:23", "title": "Price buttons that fit", "items": ["Quartermaster buy buttons now grow to fit their price, so the climbing costs of Rangefinders and Armour-piercing rounds always fit inside the button. Big prices are easier to read: 108,767 with commas, then 11.4M from a million coins."]}, {"v": "2.15", "t": "18 Dec 2026, 23:21", "title": "One shore target", "items": ["Turret targeting in the Quartermaster no longer has a separate Closest option, which picked the same boats as Nearest the shore. Turrets that were set to Closest now use Nearest the shore."]}, {"v": "2.14", "t": "18 Dec 2026, 23:20", "title": "Main guns side by side", "items": ["The main gun bar at the bottom of the skill tree now shows your main weapon and each extra main gun side by side, each in its own card with its weapon and a Change button, with the next empty slot to add on the end."]}, {"v": "2.13", "t": "18 Dec 2026, 23:18", "title": "Chain gun", "items": ["The helicopter's Chin gun is now called the Chain gun in the skill tree, including its skills (Heavy chain-gun rounds, Faster chain gun and the rest)."]}, {"v": "2.12", "t": "18 Dec 2026, 23:08", "title": "Damage rates in the Quartermaster", "items": ["The Quartermaster now shows damage rates in brackets: your main gun's damage per second next to Main gun and under Shell weight, each turret's damage per second and range next to its slot, and the total for all your turrets next to Auto turrets. They update as you buy upgrades."]}, {"v": "2.11", "t": "18 Dec 2026, 23:06", "title": "Perks in the pause menu", "items": ["The pause menu has a new Perks button. It lists every perk you have picked this run, with how many times you picked it and what it does, tinted in its skill tree colour."]}, {"v": "2.10", "t": "18 Dec 2026, 23:05", "title": "Endless turret damage", "items": ["New in the Quartermaster under Auto turrets: Armour-piercing rounds. Each level gives every turret +10% damage, with no limit, and each level costs 35% more than the last (70 coins, then 95, 128 and so on)."]}, {"v": "2.09", "t": "18 Dec 2026, 23:03", "title": "Endless turret range", "items": ["New in the Quartermaster under Auto turrets: Rangefinders. Each level gives every turret +10% range, with no limit, and each level costs 35% more than the last (60 coins, then 81, 109 and so on)."]}, {"v": "2.08", "t": "18 Dec 2026, 23:02", "title": "Railgun, Water cannon and Trebuchet mastery", "items": ["Railgun mastery: five new skills at the end of the Railgun chain. Wide bore (the slug is 60% wider), Arc discharge (every boat hit arcs lightning to its nearest neighbour for 40% damage), Supercapacitors (-20% reload), Depleted slugs (+35% damage) and Twin rails (a second slug follows the first).", "Water cannon mastery: Pressure washer (+30% damage), Fan nozzle (+40% spray width), Waterlogged (boats you spray slow down by 40% for 2 seconds), Storm pumps (+50% push) and Capsize (small boats under 25% health capsize and sink at once; ships and bosses are too heavy).", "Trebuchet mastery: Lead-lined crates (+30% damage), Bigger counterweight (-20% reload), Hot chip fat (burning fat on the water for 4 seconds), Mixed load (each crate bursts into 4 smaller crates) and Second arm (a second crate follows the first).", "Main Weapons in the skill tree is tidied up: all seven weapon chains now start level with each other, side by side, instead of being staggered."]}, {"v": "2.07", "t": "18 Dec 2026, 22:52", "title": "Skip keeps your perk and the shop", "items": ["Skip to next wave on the wave report now skips only the vote and the skill tree. You still choose your perk and visit the Quartermaster before the next wave starts. Back on either screen returns you to the report."]}, {"v": "2.06", "t": "18 Dec 2026, 22:49", "title": "RHIBs", "items": ["Rigid-hulled inflatable boats are now called RHIBs everywhere: the Cargo RHIB and the Armoured RHIB."]}, {"v": "2.05", "t": "18 Dec 2026, 22:48", "title": "Click outside to go back", "items": ["Clicking the empty space around a menu now goes back, the same as its Back, Close, Done or Resume button. For example, clicking beside the pause menu resumes the game, and clicking beside Settings closes it.", "The Reset all progress button in Settings now sits neatly in its box, with its note underneath."]}, {"v": "2.04", "t": "18 Dec 2026, 22:47", "title": "Music on the menus", "items": ["The theme tune now plays only on the menus: the main menu, wave report, skill tree, Quartermaster, pause and game-over screens. It fades out when a wave starts and fades back in when the wave ends."]}, {"v": "2.03", "t": "18 Dec 2026, 22:46", "title": "Reset all progress", "items": ["Settings has a new Reset all progress button at the bottom. It erases your skill points, skill tree, trophies, best wave and any saved run, then starts the game fresh. Your settings and leaderboard name are kept. Tap it twice to confirm, as it cannot be undone."]}, {"v": "2.02", "t": "18 Dec 2026, 22:45", "title": "Quicker boats in the air", "items": ["While you fly the jet or the helicopter, boats now come in 30% faster than before. They still start far out and keep one steady speed all the way to the cliffs."]}, {"v": "2.01", "t": "18 Dec 2026, 22:40", "title": "Pick your aircraft before skipping", "items": ["Once you have unlocked the Jet or the Helicopter, the wave report has a Next wave choice of Main guns, Fly the jet or Fly the helicopter, just above Skip to next wave. Pick one and skip, and the next wave starts in that aircraft without going through the Quartermaster."]}, {"v": "2.0", "t": "18 Dec 2026, 22:28", "title": "The Big Flyer", "items": ["Take to the skies. A new Aircraft branch in the skill tree starts with two airframes, the Jet and the Helicopter. Unlock one and the Quartermaster gets a Defend with choice for the next wave: man your main guns as usual, fly the strike jet, or fly the attack helicopter from the airfield.", "The strike jet takes off down the runway and flies with W/S to pitch, A/D to roll, Q/E for the rudder, the arrow keys for a smooth roll-and-yaw turn, and Shift/Ctrl for the throttle. It has moving control surfaces, an afterburner and wingtip vapour. Touch anything and it goes down.", "The attack helicopter is steady and easy to fly. The mouse aims and turns it, W/S fly forwards and back, A/D bank, Shift/Ctrl climb and descend, and it holds a hover when you let go. Fly backwards for a moment and it swings round to face the way you are going.", "Aircraft weapons, picked one at a time with 1 to 4 or R: the jet has a nose cannon, missiles, bombs and rockets, and the helicopter has a chain gun, missiles and rockets. Each has its own skill chain in the Aircraft branch: Missiles, Bombs and Jet cannon under the Jet, and Rockets and Chain gun under the Helicopter. Missiles and rockets, once unlocked, arm both aircraft; bombs are for the jet only.", "Every aircraft weapon has its own faint sight: a gun ring, a rocket triangle, a missile seeker circle with a red LOCK box on the boat it will chase, and a bomb cross with a fall line down to where the bombs will land. Cannon rounds that hit the sea throw up tall spouts of spray.", "Cockpit view (C, or the Cockpit button) for both aircraft, with a curved instrument panel and working dials: airspeed, altimeter, climb, G, RPM, rotor, torque and fuel gauges, an attitude ball, a compass card, radar and stores screens, caution lamps, a head-up display in the jet, and a stick, throttle or collective and pedals that move with your controls.", "Flying a wave: boats start much further out and come in slowly and steadily. You have 60 seconds of fuel, starting from your first hit on a boat. A blue arrow under the timer points you towards the boats whenever you are far from them, and the Englishness bar moves beside the timer to make room.", "Controller support for Xbox and PlayStation pads. In battle the left stick aims, the right stick pans, RT fires, LB/RB pick a support, A calls it and Y switches to gunner view. In the aircraft the left stick flies with a gentle response, LB/RB are the rudder, A is thrust (or climb), B is brake (or descend), RT fires, LT aims in, the D-pad picks your weapon and View switches to the cockpit. Menus work with the D-pad, A and B. While you use a pad, the on-screen prompts show Xbox buttons, and they switch back when you touch the keyboard or mouse.", "New theme tune: an 8-bit patriotic march in the spirit of Rule, Britannia!, with a brass fanfare, a rolling sea-shanty middle and a big chorus. It starts quietly. Change it under Settings, Music.", "Voice lines. Strikes are called in over the radio (\"Airstrike inbound, sir\", plus Carrier strike, Chopper, Cruise missile, Submarine strike, Tidal surge and Nuclear missile). Each wave opens with a rallying cry, boss boats, a battered garrison, a cleared wave and a lost run all get their own line, and the music dips while someone speaks. Switch them off under Settings, Voice lines.", "A small speaker button in the bottom-right corner of every screen mutes all sound.", "Waves now end the moment every boat is sunk, with a Wave cleared banner, instead of running down the clock.", "Skill tree: the pie is bigger with clear gaps between sections, every label stays inside its own section, longer labels wrap onto two lines with the figure first, and WASD or the arrow keys pan the tree.", "While a menu such as Pause is open, sights and crosshairs are hidden."]}, {"v": "1.75", "t": "18 Dec 2026, 17:59", "title": "Boats keep their distance", "items": ["Boats no longer sail through each other. Each one keeps a clear gap from the boats around it and eases sideways when it closes on another.", "The two jets waiting on the airfield no longer overlap. They now sit side by side on their own concrete hardstanding, with yellow lead-in lines."]}, {"v": "1.74", "t": "18 Dec 2026, 17:34", "title": "Rebuilt airfield", "items": ["The airfield has been rebuilt in higher detail and is solid from every angle. The hangars have smoother curved roofs with ribs and roof vents, closed back walls with a door and windows, door tracks and a front apron. The control tower has windows on every side, a stair core, a solid cab with a console ring, screens, framed glass and a roof plant room. The blast fence has proper slats, struts and footings, and the helipad is rounder.", "The jets parked on the airfield and the ones that take off for airstrikes are new, sleeker models in camouflage paint."]}, {"v": "1.73", "t": "18 Dec 2026, 17:21", "title": "Crowd safety", "items": ["The cheering crowd on the clifftop now stands well back from the cliff edge instead of spilling over the lip."]}, {"v": "1.72", "t": "18 Dec 2026, 02:53", "title": "Kill chains", "items": ["Kill chains: every boat sunk within half a second of the last one adds to a chain, whatever sank it. A round ring above the skill points shows the current chain (x0, x1, x5 and so on) and drains over the half second. At x3 and above it glows gold.", "The big MULTI KILL multiplier now comes from the kill chain, so it works for every weapon and support, not just rocket salvos."]}, {"v": "1.71", "t": "18 Dec 2026, 01:04", "title": "Skill point counter, clearer surge", "items": ["A skill point counter now sits above the animals-killed panel. It shows the points you have banked, plus what the current run would add if it ended now.", "Channel surge is now see-through water instead of a solid wall. The back slope is thin and clear, the face slightly denser, and the foam brightest. The colours are more natural, the surface shinier, the ripple detail finer, and the wave fades out at its ends.", "Mobile: the leaderboard name reminder no longer covers the top-left counters."]}, {"v": "1.70", "t": "18 Dec 2026, 01:02", "title": "Realistic Channel surge, reset skill points", "items": ["Channel surge is now a real breaking wave. It has a long back slope, a glassy crest, a face that pitches forward into a curling lip, and whitewater at its foot. Its height rolls and changes along its whole length as it travels. It has rippled water and bubble textures, light shining through the thin face, patchy moving foam, and a fading wash of foam behind it.", "Skill tree: a new Reset points button (between runs) removes everything you have selected, including extra main guns, and gives back all the skill points they were worth. It asks you to confirm first."]}, {"v": "1.69", "t": "18 Dec 2026, 00:56", "title": "Synchronised volleys, camo gulls", "items": ["Extra main guns now fire in synchronised volleys with your main gun, and every round lands on the target at the same moment. Shells fly a longer, higher arc, rockets wait a beat in the tube, and the railgun fires its instant slug last. Hold-to-spray guns (Gatling, Water cannon) keep firing freely.", "Channel surge carries the first 30 boats it meets, then spends itself and dissipates.", "The Gull squadron now flies in camouflage colours."]}, {"v": "1.68", "t": "18 Dec 2026, 00:47", "title": "Rocket multi kills", "items": ["Sinking 3 or more boats with one rocket salvo pops up a multi kill multiplier (X3, X4, X5 and up) that counts up as more boats go down."]}, {"v": "1.67", "t": "18 Dec 2026, 00:40", "title": "Main Weapons, turret targeting, PETER", "items": ["Skill tree: Arsenal is now \"Main Weapons\" and holds only the guns you fire: the Field gun, Gatling, Mortar and Rocket masteries sit there alongside the Railgun, Water cannon and Trebuchet. Gull squadron, Channel surge and the Tesla tower have moved to Support. Anything you already bought carries over.", "The Harpoon gun has been retired. Skill points spent on it are refunded, and a saved run using it switches to the Field gun.", "Branch names now sit outside the pie, curved along its edge, and the ones on the lower half read the right way up.", "Turrets: every turret in the Quartermaster has a targeting choice: nearest the shore, closest, largest, smallest, weakest or bosses first.", "Extra main guns are now placed on clear floor beside the main gun on every fort, and get their own stone drum where needed, so they no longer clip into walls or hang off edges.", "Bigger bang now compounds: each pick multiplies blast radius by another 20%.", "Legacy only pays its +2 skill points when you play runs back to back to the end. Quitting a run, or throwing away a saved run to start again, skips it for that run.", "Health bars now appear only on boss boats.", "Perk cards are faintly tinted in the colour of the skill tree slice they belong to.", "Channel surge now stretches across the whole width of the sea.", "PETA trophies are now PETER trophies, at 50, 200, 500 and 1,000 animals."]}, {"v": "1.66", "t": "18 Dec 2026, 00:17", "title": "Gunner views and health bars", "items": ["The skill tree pie is now one even circle all the way round, and every branch name sits at the same outer rim.", "Mastery chains (such as Rocket mastery) now show their skill point cost instead of \"undefined\". Every node in the tree has a cost.", "Boat health bars are bigger, with a dark rim, and grow a little with distance so they stay readable. The boss bar is larger and gold.", "Gunner view: field gun shells and rockets now leave straight along the barrel on a flatter path instead of lobbing upwards.", "Gunner view: the trebuchet frame no longer blocks the view, the compass no longer overlaps the Englishness bar, and the name reminder is hidden while aiming."]}, {"v": "1.65", "t": "18 Dec 2026, 00:11", "title": "Skill tree sections", "items": ["The skill tree is now divided like a pie chart. Each branch (Artillery, Engineering, Masonry, Treasury, Seacraft, Fortune, Support, Arsenal and Weaponry) sits in its own faint slice in the branch colour, with dashed borders between slices and the branch name at the outer edge of its slice, so you can tell which section any node belongs to.", "The whole tree is spread out about 20% further, and each branch's side paths and weapon chains are kept inside their own slice.", "The weapon bar\'s extra gun button now reads Add a second main gun, then Add a third main gun and Add a fourth main gun, and each extra gun is listed as Second main gun, Third main gun and so on."]}, {"v": "1.64", "t": "18 Dec 2026, 00:09", "title": "Extra main guns, aim anywhere on a boat", "items": ["New in the skill tree's weapon bar: Add main gun, for 100 skill points each, up to 3 extra main guns (4 in total). Extra guns are permanent. Each one is mounted beside your main gun with its own weapon, and fires at your aim with its own reload whenever you fire. Each gun uses its own weapon's mastery skills and your gun upgrades.", "Each extra gun gets a weapon you have unlocked that no other gun is using, and you can change it in the same bar for 1 skill point, like the main weapon. Any gun can use the same weapon as another, so you can fit every gun with the same one.", "Aiming at any part of a boat now counts as aiming at that boat: the cabin, the people area, the engine or the top of the hull, not just the waterline. Before, the crosshair over the top of a boat aimed at the sea behind it, which was most noticeable with the gatling in gunner view. Tested at three heights on a boat, and all three now target it."]}, {"v": "1.63", "t": "17 Dec 2026, 23:49", "title": "Skill tree before every carried-on wave", "items": ["Continuing a saved run now also opens the skill tree first, then the Quartermaster, so you can spend skill points, change weapon and buy upgrades before the wave starts. Resurrecting already worked this way."]}, {"v": "1.62", "t": "17 Dec 2026, 23:42", "title": "Spend skill points after resurrecting", "items": ["Resurrecting now opens the skill tree first, so you can spend the skill points you earned before you died. Anything you unlock takes effect straight away in the resurrected run, and you can still swap your main weapon there. Continue to the Quartermaster then takes you to the shop to buy upgrades before the wave starts. Back in the Quartermaster takes you to the skill tree again."]}, {"v": "1.61", "t": "17 Dec 2026, 23:41", "title": "Versions on the leaderboard", "items": ["The leaderboard now shows the game version each score was set on. When the scores on the board come from different versions, the ones set on an older version than the newest on the board (or an unknown version) are highlighted in yellow, with a note that the game may have been easier or harder then."]}, {"v": "1.60", "t": "17 Dec 2026, 23:39", "title": "Leaderboard updates every 12 hours", "items": ["The leaderboard now updates automatically every 12 hours. The Leaderboard screen says so and shows when it was last updated, and after you submit a score the game-over screen tells you it will appear at the next update."]}, {"v": "1.59", "t": "17 Dec 2026, 23:38", "title": "Leaderboard in the game", "items": ["New Leaderboard screen, on the main menu and the game-over screen. It lists the top 20 players by the wave they reached, then by boats sunk, with each player's best run only. Your own name is highlighted.", "The leaderboard is a snapshot of submitted scores, updated with each new version of the game. Submit your score from the game-over screen to get on it."]}, {"v": "1.58", "t": "17 Dec 2026, 23:20", "title": "Camera resets each wave", "items": ["At the start of every wave the camera goes back to its starting view: any zoom, panning (drag or WASD) and turning (Q and E) is undone. Gunner view stays on if you were using it."]}, {"v": "1.57", "t": "17 Dec 2026, 23:19", "title": "Cleaner star-fort outworks", "items": ["The grass ridges along the edges of the Star-fort ravelins and bastions have been removed, leaving flat grass tops. The bastion guns now sit on the grass."]}, {"v": "1.56", "t": "17 Dec 2026, 23:18", "title": "Star-fort outworks fixed", "items": ["Fixed the Star-fort outworks. The grass parapets, guns and sentry boxes of the ravelins and bastions were floating in the air beside the stone, because each stone outwork was built facing the wrong way. The stone now points outward, with its grass top, parapets, guns and sentry box sitting on it.", "The Star-fort turret slot has moved to the middle of the left ravelin's grass top.", "The Radar station masts have moved a little further out, so their legs no longer stand in the left ravelin."]}, {"v": "1.55", "t": "17 Dec 2026, 23:05", "title": "Leaderboard, boats cleared after each wave, no floating turrets", "items": ["New leaderboard. The first screen now has an optional box for your leaderboard name. When a run ends, the game-over screen has a Submit my score button. It sends your name, the waves you survived, the boats you sank and your run details (version, fort, main gun, turrets and more) to the Refort leaderboard. You only type your name, and the game remembers it for next time.", "Until you have entered a name, a yellow Enter your name for the leaderboard button sits in the top left under the wave number. Tap it to set your name. The game pauses while the box is open.", "When a wave ends, every boat still on the map now disappears in a puff of spray 2 seconds later, instead of slowly sailing away.", "Fixed old turrets floating in the air. Turret models from a previous run, or from before a resurrection, could be left behind when the fort was rebuilt, so they hung where the old slots had been. Every old turret model is now cleared whenever the fort is rebuilt."]}, {"v": "1.54", "t": "17 Dec 2026, 23:01", "title": "Weapon mastery skills, resurrection, rocket fix", "items": ["New Weaponry branch in the skill tree, with a five-node mastery chain for each starting main weapon.", "Field gun: Heavy charges (+25% damage), Guided shells (shells steer onto the boat nearest your aim), Double tap (a second shell straight after the first), Shrapnel jackets (shrapnel hits boats up to twice the blast radius away), and Cluster rounds (each shell scatters 4 bomblets).", "Gatling: Hot loads (+25% damage), Spun-up motor (25% faster fire), Incendiary rounds (hits set boats burning for 3 seconds), Ricochets (hits can bounce into a nearby boat), and Explosive tracers (every 5th round explodes for triple damage).", "Mortar: Heavy bombs (+25% damage), Speed loader (20% faster reload), Napalm fill (bombs leave burning fuel on the water for 4 seconds), Triple tube (2 extra bombs either side of your aim), and Laser-guided bombs (bombs steer onto the nearest boats).", "Rockets: Bigger warheads (+25% damage), Six-pack (+2 rockets per salvo), Seeker heads (rockets whose boat sinks find another), Thermobaric fill (+30% blast) and Swarm (+4 more rockets, 10 per salvo).", "The skill tree is spread out further, and node names now always sit clear of their own node, so names on diagonal chains that were hidden before now show.", "Resurrection now continues the same run. When the cliffs fall, Resurrect costs half your coins and puts you back in the Quartermaster just before the wave you lost, with full Englishness. Your fort, every turret and its level, your gun upgrades, perks and weapon stay exactly as they were. Start a new run is still there. Dying again on the same wave doesn't award the same skill points twice.", "The wave report has a Skip to next wave button that goes straight into the next wave, skipping the vote, skill tree, perk and shop.", "Fixed rockets that could hover and spin in the sky. This happened when the boat was right under the cliffs. Rockets now get only a short boost upwards to clear the castle, and anything still flying after 2.2 seconds dives straight at its target. In a test against boats under the cliffs, 12 of 12 rockets spun before the fix and none did after it. A recheck showed no rockets hitting the castle on three fortress levels.", "The bug report button is now a text button reading Report a bug, just below the settings buttons.", "The game version now shows under the wave number."]}, {"v": "1.53", "t": "17 Dec 2026, 22:38", "title": "New gunship model, golden kill cam, accurate chopper gunner", "items": ["The Chopper gunner helicopter (and the one parked on the airfield helipad) has been rebuilt. It now has a slim armoured fuselage with flat sides that tapers into a long tail boom, and a stepped two-seat canopy with framed glass panels and two helmeted crew. It has twin engine pods with intakes, louvres, angled exhaust suppressors and soot streaks, plus stub wings with rocket pods, four-missile racks and wingtip pods. Under the nose are a sensor ball with flat windows and a six-barrel chin gun with a feed chute. At the back are a swept tail fin with a four-blade tail rotor, a tailplane, a ventral fin and a tail wheel. The main wheels sit on trailing arms with shock struts. The main rotor has blade grips, pitch links and tapered, drooping blades with pale tips. The paint is worn olive with panel lines, rivets and scuffs, and the tail carries a St George's cross and a serial number.", "The golden dinghy bullet cam now plays only for the shot that sinks it. When you fire at the golden dinghy and the round is strong enough to finish it off, that round becomes a critical, follows the boat in, and the camera rides it to the kill. Other shots at the golden dinghy stay in the normal view.", "The Chopper gunner now only shoots at boats. Its rockets fire only when a boat is in front of it and steer onto that boat, and every minigun burst lands on the boat it is aimed at, instead of firing into empty sea."]}, {"v": "1.52", "t": "17 Dec 2026, 22:32", "title": "Back buttons everywhere, wider jet formation", "items": ["Every screen from the start of the game onwards now has a Back button. The update log goes back to the satire notice, or to the menu if you opened it from there. Continue your run goes back to the menu. The weapon picker goes back to the menu, and the run it had just set up is undone, including any coins carried over. Controls goes back to the weapon picker.", "Between waves: the skill tree has Back to the report, the perk picker has Back to the skill tree, and the Quartermaster has Back to the skill tree. Going back from the Quartermaster and on again takes you straight to the shop, so you can't pick a second perk. The Rich Melon Man roll has a Back button too; if you leave before throwing the dice, the roll isn't used up.", "Carrier strike jets now fly with about 4.4 m between wingtips instead of almost touching."]}, {"v": "1.51", "t": "17 Dec 2026, 22:30", "title": "Carrier group carpet strike", "items": ["Carrier strike is now a full carrier group strike: 13 jets instead of 3 (plus any from Extra squadron), flying in from the top of the map on the same heading as before, side by side in one wide line.", "Each jet drops a stick of 10 bombs instead of 1, so the strike carpets an area about 100 m wide and 60 m deep around your target, with 130 or more bombs in all. Each bomb does a little less damage than before, but the strike as a whole does far more."]}, {"v": "1.50", "t": "17 Dec 2026, 22:26", "title": "Brutal waves, resurrection, steadier rockets and camera", "items": ["From wave 6 on, boats get much harder every wave. They are 32% tougher than the wave before, and this compounds: about 4 times tougher by wave 10 and about 16 times by wave 15. There are more of them (up to 3 times as many), they move faster and they do more damage when they land. They also pay a little more in coins.", "Resurrection: when the cliffs fall you keep every skill point, as before, and you also keep half the coins you were holding. The other half is the price of coming back. The game-over screen shows how many you keep, and the button reads Resurrect with the amount you'll start your next run with.", "Rockets no longer get stuck circling their target. They slow down and turn harder as they close in, then fly straight in for the last stretch. In a test of the old version, some rockets looped round their boat. In the new version none did.", "The gunner view now only switches on and off when you press C or the Gunner view button. After the golden dinghy bullet cam, the gun overlay sometimes stayed on screen as if you were in gunner view; it now goes back to the normal view. Pressing Space after clicking the button no longer switches views, and holding C no longer flickers between views."]}, {"v": "1.49", "t": "17 Dec 2026, 22:09", "title": "Turret slots fixed, bug reports, golden dinghy cam", "items": ["Fixed turrets on the upper fortress levels: building a turret in slot 11 or higher did nothing. Every slot can now be filled. Tested by filling all 20 slots on Eternal Refort.", "Four new turret slots on flat roofs at the back of the fortress, added by Napoleonic redoubt, Lighthouse battery, Radar station and Palace of Refort, so the top fortress now has 20 slots. Each one was checked for room on every level after it.", "New Report a bug button: the bug icon in the top-right buttons, plus Report a bug on the main menu and the pause screen. Type what went wrong and press Send report. The game adds your version, wave, fort, main gun, turrets, device and any recent errors, and sends the report straight to the developer. The game pauses while the box is open.", "The bullet cam now plays only when you fire at the golden dinghy. Aiming ahead of it counts. Every other shot stays in the normal view. The Settings option to choose how often it plays has been removed.", "Cargo ships and other big boats no longer sail into the cliffs. Ships turning back now turn much tighter, and every boat's bow, stern and corners are kept clear of the cliff foot.", "Chopper gunner helicopters now fly away when their time runs out, even partway through a strafing run, instead of circling for ever. If one is still on the map long after its time ends, it is removed."]}, {"v": "1.48", "t": "17 Dec 2026, 11:36", "title": "Full-speed hits for every round", "items": ["The bullet cam now ends at normal speed for every main gun, not just rockets. Shells, mortar bombs, gatling rounds and trebuchet crates fly in slow motion, then the camera swings out a little before impact and the hit plays at full speed."]}, {"v": "1.47", "t": "17 Dec 2026, 11:03", "title": "Rockets hit for real", "items": ["Rockets now explode where they touch the boat. Each rocket's nose is checked against the boat's actual hull, cabin and engine as it flies, so it blows up on contact instead of passing into the boat and going off in the middle.", "Rockets that lose their target dive into the sea and explode on the water, instead of going off in mid-air.", "Rocket bullet cam: the flight in is still in slow motion, but the camera now swings out a little earlier and the final hit plays at full speed, so the blast lands hard. Shells, mortar bombs and gatling rounds keep their slow-motion impact."]}, {"v": "1.46", "t": "17 Dec 2026, 10:44", "title": "Detailed projectiles, real trails, slower bullet cam", "items": ["New projectile models. Field gun and cannon shells have a pointed nose, a brass fuze, a copper driving band and a yellow HE band. Mortar bombs are teardrop-shaped with a six-fin tail. Rockets have a white body, a red band, a nose cone, canards, tail fins, a nozzle and a flickering exhaust flame. Airstrike bombs have a finned tail. The gatling's critical round is a copper bullet with a burning tracer base.", "Shells and bombs now point along their flight path and tip over as they arc down, instead of flying as balls.", "New smooth trails that hang in the air and fade. Rockets and cruise missiles leave a thick, billowing smoke trail behind a hot exhaust streak. Shells leave a faint vapour wake. Tracer rounds leave a short, glowing streak. Trails slow down with the bullet cam, so the smoke hangs in the air around the camera.", "The critical bullet cam is much slower. The default slow motion is twice as slow as before, the round now takes about six seconds to reach its target, the impact plays slower still and the camera holds on it for longer. A new Extreme slow-motion setting is in Settings.", "The bullet cam now rides closer and further to the side, so you see each round from the side rather than from directly behind. The gatling round is followed from very close."]}, {"v": "1.45", "t": "17 Dec 2026, 10:09", "title": "Boons are now perks", "items": ["The bonuses you pick after each wave are now called perks: the picker reads Choose a perk, the shop lists Perks this run, and the skill tree nodes say perk strength, perk power and Choose from 4 perks after each wave."]}, {"v": "1.44", "t": "17 Dec 2026, 10:02", "title": "No more clipping, clearer weapon branches", "items": ["The rocket launcher and every turret now fit their spot. The free space around the main gun and every turret slot was measured on all 26 fortress levels, and any model that would poke through a wall, merlon or tower is scaled down just enough to fit.", "On Stone keep and Curtain walls, the turret slots that sat on the edge of the keep roof are now in the middle of the roof.", "On Eternal Refort, the beacon fires that stood on three turret slots have been moved to the back of their towers.", "Skill tree: the Arsenal and Support branches are spread wider, with each weapon or support chain set at its own distance so neighbouring chains no longer bunch up.", "Each chain in those branches now has its own colour for its line, nodes and name, so you can tell the Railgun, Water cannon, Trebuchet, Harpoon gun, Gull squadron, Channel surge and Tesla tower chains apart, and likewise the five supports.", "The chain's name is also written in large coloured letters at the outer end of the chain."]}, {"v": "1.43", "t": "17 Dec 2026, 09:50", "title": "Rockets clear the castle, roomier skill tree", "items": ["Rockets from the main gun and the rocket battery turrets now climb steeply off the launcher until they are well above the castle, arc over and dive onto their target, so they no longer fly through towers and walls. Checked against every fortress level.", "The main gun's rocket salvo launches at a steeper angle.", "The skill tree is spread out much more, with wider gaps between nodes and between the branches' forks.", "Node names are larger, bolder and brighter, with a dark outline, and keep a readable size when you zoom out.", "Names never overlap each other or the nodes. Each name moves to a free side of its node, and if there is no room it is hidden until you zoom in. Tap any node to see its full card.", "The tree opens zoomed in far enough to read. Drag to pan and pinch or scroll to zoom out."]}, {"v": "1.42", "t": "17 Dec 2026, 03:42", "title": "Realistic guns and turrets", "items": ["Every main gun and turret has been rebuilt to look like real hardware, with worn paint showing chips, scratches and rust runs, bevelled armour plates, rivets and bolts, and metal that reflects the sky.", "Field gun: a towed howitzer on a steel firing platform, with rubber tyres, wheel hubs and lug nuts, a box trail with a spade, a riveted shield with a sloped top and side wings, elevation and traverse handwheels, a dial sight, a recoil buffer, a breech block, a tapered barrel and a slotted muzzle brake. Ready rounds stand in an open ammunition crate.", "Gatling (main gun and turret): a remote weapon station on an armoured ring mount, with a sloped shield, six barrels held by clamp rings, a drive motor, an ammunition can feeding a flexible chute, and a camera sight with an antenna. The top level has two guns.", "Cannon turret: a faceted armoured gunhouse with a commander's cupola and periscopes, smoke dischargers, grab rails, a rear stowage bin, an engine-deck grille and a barrel with a rubber mantlet boot, thermal bands and a muzzle brake. Level 2 adds a fume extractor, and level 3 adds a thermal sight and muzzle sensor.", "Rocket battery: stencilled launch pods with tube caps and rocket noses inside, steel straps and lifting eyes, side trunnion frames, hydraulic rams and a rotating surveillance radar on a mast.", "Mortar: a dug-in pit with a gravel floor and a ring of sandbags, a ribbed baseplate, a bipod with elevating and traversing gear, shock absorbers, a glowing collimator sight, a tube with cooling fins, and bombs in an open crate.", "Harpoon gun: a pedestal gun on a timber deck with a wooden pistol grip, sights, a barbed harpoon with a grenade head, a rope tub with coiled line and a winch drum.", "Water cannon: a brass fire monitor on a steel pump skid, with a red pump housing, pressure gauges, valves, a hose reel and a hazard-striped deck.", "Turret paint now shows the level: olive for level 1, grey for level 2 and dark navy for level 3, with a gold, silver or red band round the mount."]}, {"v": "1.41", "t": "17 Dec 2026, 03:29", "title": "Rocket salvos, critical bullet cam and settings", "items": ["The rocket launcher now fires a ripple of 4 rockets for each click. Each rocket picks its own boat near your aim point, or spreads round it if there is only one.", "The gatling now aims straight at the crosshair. Its rounds fly flat along your line of sight, the gun turns faster to follow your aim, and the spread is much tighter.", "Each main weapon now has its own gunner view (C) instead of the same shield. Gatling: a sandbagged nest under a camo net with six spinning barrels, a ring sight, an ammo belt and brass flying out. Mortar: a sandbag pit with the tube, bipod and crank, a collimator sight and a bomb in your hand. Rockets: a launcher cab with a dashboard, a live radar screen, a safety cover and a firing stick, with pods either side. Railgun: a carbon console with glowing rails and coils, capacitors that fill as it charges and holographic readouts. Water cannon: a brass monitor on a grated deck with a yellow railing, pressure gauges and valves. Trebuchet: the timber frame and throwing arm beside you, with the release lever in your hand. Harpoon: a bow-mounted harpoon gun with a rope tub.", "Critical bullet cam: about one in every 10 main-gun shots, at random, is a critical round that does double damage. The camera rides behind it in slow motion from the muzzle, then just before it lands it pulls back to the side so you see the hit on the boat or animal up close, still in slow motion. It plays even if the round misses. Click or tap to skip. The railgun and water cannon don't trigger it.", "New Settings menu, from the main menu, the pause screen or the gear button on the HUD. You can turn the bullet cam on or off, make it rarer or more frequent (1 in 20, 10, 5 or 3), and choose how slow the slow motion is.", "Graphics settings: Low, Medium or High quality (Low renders fewer pixels and turns shadows off for older phones and laptops), reduced or full effects, screen shake on or off, floating numbers on or off, and an FPS counter.", "Controls and sound settings: gunner view mouse sensitivity, invert up and down in gunner view, and master volume. Settings are saved on your device.", "On PC the HUD buttons now sit in the top right, so they no longer overlap the support buttons."]}, {"v": "1.40", "t": "17 Dec 2026, 03:10", "title": "Twenty new fortress levels", "items": ["Castle Refort is no longer the top level. The Quartermaster now has 20 more fortress upgrades after it, each keeping everything before it and adding a new layer of history: Barbican and moat, Concentric castle, Tudor device fort, Star-fort outworks, Martello line, Napoleonic redoubt, Victorian sea battery, Lighthouse battery, Coastal gun battery, Radar station, Cathedral close, Palace of Refort, Walled fortress town, Great donjon, Ironclad front, Dreadnought turret, Sky harbour, Aegis shield line, Britannia's watch and Eternal Refort.", "New buildings include a moat with reeds and lily pads, a drawbridge and barbican, mural towers with timber hoardings, Tudor artillery lobes with cannon, angled star-fort bastions and ravelins, rendered Martello towers, a brick barracks with a parade ground, a granite battery with iron gun shields, a red-and-white lighthouse with a turning beam, camouflaged concrete gun casemates, lattice radar masts, a Gothic cathedral with stained glass, a palace with a portico, copper dome and gardens, a clock tower that shows the real UK time, a walled town of brick, render and timber-framed houses, a great round donjon, iron cupolas and a battleship turret that follow your aim, a moored airship, a shimmering hex shield along the cliff edge with crackling pylons, a gilded Britannia, and finally gold-trimmed walls, beacon fires and a giant St George's cross.", "Stone, brick, concrete and granite now use true-to-size textures, so big walls no longer look stretched.", "Each new level adds Englishness, and several add turret slots, up to 16 in total.", "When you build one of the new levels, the camera swings round behind the fortress to show it off. Click to skip."]}, {"v": "1.39", "t": "17 Dec 2026, 02:58", "title": "Gunner view and weapon swap", "items": ["New first-person gunner view. Press C or the Gunner view button on the HUD (the target icon on phones) to sit behind the main gun's armoured shield, and press it again to go back.", "Inside, you look out through a riveted sighting window in a chipped, salt-stained, rust-streaked shield. You can see the barrel, muzzle brake, recoil cylinders, breech, brass handwheels that turn as you aim, a telescopic sight, a ticking range dial, a taped-on range card, ready rounds in a wooden rack and your gloved hands on the spade grips. Each main weapon has its own version: gatling barrels that spin, rocket pods, a mortar tube, railgun coils that glow as it charges, a brass water nozzle, a harpoon with rope, and a wooden trebuchet frame.", "The gun kicks back into you when it fires. Shots and tracers leave from the muzzle you can see.", "The gunner HUD has a green sight with range marks and a reload ring, a compass strip, readouts for range, elevation, bearing and zoom, a READY, RELOADING or NO FIRING SOLUTION light, and a target box with the boat's name and health when your sight is on it.", "Move the mouse to traverse, or drag if the mouse isn't captured. WASD and Q and E also aim. Click or Space fires. Hold the right mouse button or Z to look through the sight at about 4\u00d7 zoom, and use the wheel for anything in between.", "On phones the joystick traverses the gun, FIRE shoots, and the view widens in portrait so the shield doesn't fill the screen.", "Skill tree: between waves, a new bar at the bottom lets you spend 1 skill point to change your main weapon to any other one you have unlocked. Your gun upgrades carry over."]}, {"v": "1.38", "t": "17 Dec 2026, 02:42", "title": "The Arsenal: new weapons, gulls, surge and tesla", "items": ["New Arsenal branch in the skill tree, with seven new chains to unlock.", "Railgun (main weapon): a charged slug that leaves a cyan beam and punches through every boat in a straight line.", "Water cannon (main weapon): hold to spray a high-pressure jet that does light damage but shoves boats back out to sea.", "Trebuchet (main weapon): a wooden siege engine whose beam whips over to lob spinning crates of tea and fish and chips in a high arc, with a huge blast.", "Harpoon gun (main weapon): spears the boat nearest your aim and drags it back out to sea on a rope.", "Gull squadron (support, key 6): a flock of trained gulls dive-bombs the boats nearest your target.", "Channel surge (support, key 7): a huge wave rolls out from the cliffs and pushes every boat it reaches back out to sea. A later node makes it smash them too.", "Tesla tower (turret): once unlocked, buy it in the Quartermaster. Its lightning jumps between nearby boats.", "Locked weapons show in the weapon picker with a note saying where to unlock them.", "The submarine now comes in from the left, far out at sea, and fires its torpedoes from long range.", "Every support (airstrikes, carrier jets, cruise missile, torpedoes) has a bigger blast radius and bigger explosions.", "Q and E turn the camera left and right."]}, {"v": "1.37", "t": "17 Dec 2026, 02:30", "title": "Polish: WASD camera, wider turns, bigger statesman", "items": ["WASD moves the camera around the map on keyboards.", "Boats turning back after a wave keep moving and swing round in a wide arc. Bigger boats turn wider.", "The CLICK TO GAMBLE sign over the casino is wider, so the words are no longer cut off.", "The frog's election popup now shows a big green WON or red LOST box above his speech.", "The special relationship button no longer has US in front of it.", "The special relationship man is much fatter: a huge round belly, thicker neck and arms, and a wider suit. His hands are much smaller, with shorter, stockier thumbs. His wig now falls in against his head at the sides and back, so you can't see through it.", "His question, the result and the d20 now sit in the middle of the flag, with him to the side on wide screens."]}, {"v": "1.36", "t": "17 Dec 2026, 01:41", "title": "Real ripples, tidier skill tree", "items": ["Splash ripples are now a spreading train of thin wavelets, each with a bright crest and a darker trough, instead of thick flat rings. The wavelets keep a realistic spacing as they spread, wobble slightly, and fade with distance and age. Bigger blasts send out wider, longer-lasting trains, and the nuke sends one right across the Channel.", "In the skill tree, the detail card closes as soon as you unlock a node. Hovering won't bring it back; click the node again to reopen it."]}, {"v": "1.35", "t": "17 Dec 2026, 01:33", "title": "Bad wig", "items": ["The special relationship man has a new wig: a huge, shaggy blonde mop that is far too big for him and sits crooked, slipping down on one side. A ragged fringe hangs right down to his eyebrows, so no forehead shows, and there is no brim or hat shape any more."]}, {"v": "1.34", "t": "17 Dec 2026, 01:30", "title": "The special relationship and the nuke", "items": ["Every 3 waves the report has a new button: Stroke the special relationship. It opens a full-screen popup over a waving Stars and Stripes, where an elderly American statesman asks: How special is our relationship? Click the d20 to find out.", "He is a new, detailed 3D model: late 70s, a blonde wig with a big swoop, bushy pale eyebrows, hooded eyes, wrinkles, jowls, a bulbous nose, big ears, a pot belly straining his suit buttons, and a wide open mouth that never stops talking. He waves his hands while he asks, celebrates if you win and shrugs if you lose.", "Roll above 10 and he gives you a nuke. It waits in a glowing Nuke button next to Airstrike at the bottom of the screen until you choose to use it (or press N).", "Before it fires, a warning asks you to confirm, because the special relationship might not be as special as it looks.", "The nuke falls into the Channel with a white flash, a huge fireball, shockwave rings, a tidal ripple and a rising mushroom cloud. The camera tilts up to watch. Every boat on the map sinks and the round ends.", "The catch: after a nuked round he comes back in front of the flag to say Y'all did a good job, I'll take my money now. He takes every coin and skill point earned that round, and the election win that round gives no point.", "Once you lose, boats still heading in no longer do any damage.", "The casino player's thumbs are hidden."]}, {"v": "1.33", "t": "17 Dec 2026, 01:11", "title": "Explosion size, real splashes, ripples, casino spacing", "items": ["New Explosion size upgrade chain in the Artillery branch of the skill tree: each node makes every main-gun blast 8% bigger.", "Standard blasts are about 35% bigger for every weapon: field gun, gatling, mortar and rockets.", "Shells landing in the sea now throw up a tall white water column, a crown of spray and droplets that fall back, a mist cloud and a foam patch.", "Once the splash lands, rings of ripples spread across the water, ride the waves and fade out.", "The casino machines are spaced wider and the lever sits closer to its own cabinet, so your hand and arm no longer touch the next machine. Checked at rest and through the whole pull."]}, {"v": "1.32", "t": "17 Dec 2026, 01:00", "title": "Arm no longer clips the machine", "items": ["The lever now sits on the outside of the cabinet, further forward, and you sit a little to the right, so your arm reaches the lever around the side of the machine instead of passing through it. Checked at rest and through the whole pull.", "The casino camera is a little higher, so you can see the reels over your shoulder."]}, {"v": "1.31", "t": "17 Dec 2026, 00:57", "title": "Real grip, scope, gentler joystick, casino result screens", "items": ["The casino player's hand now cups the lever ball with the palm on top and the fingers wrapped down round the front, and holds it through the whole pull.", "The touch joystick is much less sensitive: small pushes nudge the crosshair slowly for fine aim, and a full push still moves it quickly.", "Mobile only: a 4× scope square at the top centre, just below the timer and Englishness bar, shows a magnified view of what is under the crosshair. It fades when the crosshair passes underneath it.", "Casino: a lit reel readout above the machine shows the spin live, reel by reel.", "Casino: after each spin a full splash in the casino's purple, gold and bulb style. Wins show WINNER!, BIG WIN! or JACKPOT! with confetti (St George flags in it for the jackpot), the amount won, the multiplier and profit. Losses show NO WIN, how much that spin lost, your total for this visit and coins left.", "Spin again or go back to the machine from the splash."]}, {"v": "1.30", "t": "17 Dec 2026, 00:46", "title": "Seamless wrist", "items": ["The forearm and palm are now one continuous shape. The round forearm narrows into an oval wrist and then widens and flattens into the palm, so there is no join between arm and hand. The fingers and thumb grow out of it."]}, {"v": "1.29", "t": "17 Dec 2026, 00:43", "title": "Smooth hands, two-line machine names", "items": ["Each finger and thumb is now one smooth, bending shape that grows out of the palm, with a rounded tip and a nail. The knuckle bumps and joint seams are gone.", "The forearm runs straight into the heel of the hand, and the palm narrows into the wrist, so there is no step or band at the wrist.", "Removed a visible seam line along the arms.", "Machine names on the toppers now sit on two lines and shrink to fit, so ENGLAND JACKPOT and the rest are no longer cropped."]}, {"v": "1.28", "t": "17 Dec 2026, 00:40", "title": "Smoother arms, real hands, casino SPIN button", "items": ["The casino player's arms are now one smooth shape from shoulder to wrist, with a rounded deltoid, bicep, elbow and tapered forearm, under a proper short sleeve with a red cuff.", "New hands with a shaped palm, knuckles, three-jointed fingers with nails, and an opposable thumb. The right hand wraps over the top of the lever knob and stays gripped through the whole pull. The left hand rests on your leg.", "A big SPIN button sits next to the stakes in the casino. The lever still works too.", "The touch crosshair is smaller and thinner, with a 2px centre dot, so you can aim more precisely. The aiming ring on the sea is thinner too."]}, {"v": "1.27", "t": "17 Dec 2026, 00:31", "title": "Joystick aiming, new casino player", "items": ["On phones and tablets, a see-through joystick at the bottom left steers the crosshair, and a FIRE button at the bottom right shoots, so your fingers never cover the sea. Both sit at 15% opacity and brighten slightly while held.", "The crosshair stays on screen the whole wave on touch screens. It turns grey over land and gold when a support is selected. Tapping the sea still fires there too.", "On touch screens the support buttons stack on the right, above FIRE.", "The casino player is rebuilt in much more detail: shaped body, head, hair, ears, a REFORT 1 shirt with collar and cuffs, jeans, belt and trainers.", "The lever is lower and closer, so your right hand holds the knob from the start and stays on it through the whole pull, with no jump. Your left hand rests on your leg."]}, {"v": "1.26", "t": "17 Dec 2026, 00:22", "title": "Full-screen casino floor", "items": ["The casino now opens as its own full-screen room: patterned carpet, damask walls, neon strips, ceiling lights and a row of nine lit fruit machines.", "You sit on a stool at the England Jackpot machine, seen from over your shoulder, with your hand on the lever. Another punter plays two machines along.", "The machines are rebuilt: rounded cabinets with chrome trim, a lit arched topper, curved reels behind glass with shading and motion blur, an LED credit display, lit buttons, a pay table and a coin tray.", "The reels use fruit only (cherry, lemon, orange, plum, grapes and watermelon), and three England flags is the jackpot at ×12. A Pays button lists every win.", "Pull the lever or press the big red SPIN button. The view fits portrait and landscape phones without cutting the machine off."]}, {"v": "1.25", "t": "17 Dec 2026, 00:14", "title": "Two-finger pan", "items": ["On touch screens, drag with two fingers to move the view around. You can pinch and drag at the same time.", "Your view now stays where you left it at normal zoom. Pinch all the way out to re-centre."]}, {"v": "1.24", "t": "17 Dec 2026, 00:12", "title": "2.5D portrait camera", "items": ["In portrait on phones, the camera now sits lower and behind the cliffs, looking out to sea at an angle, so the game keeps its 2.5D look and shows more of the sea and the horizon.", "A wider lens keeps most of the beach in view. Pinch to zoom out if you want to see every landing spot."]}, {"v": "1.23", "t": "17 Dec 2026, 00:01", "title": "More play area on phones", "items": ["On phones the HUD is smaller and kept to the edges: slimmer wave, timer and Englishness bar, and round icon buttons for sound and pause in the top corner.", "The kill counter is a small chip under the wave number. Tap it to see the full count and trophies.", "Support buttons are compact, sit at the very bottom, and locked ones are hidden during a wave.", "In portrait, the camera sits higher and steeper, so every landing spot on the beach fits across the screen and the sea fills the view."]}, {"v": "1.22", "t": "16 Dec 2026, 23:52", "title": "Mobile scrolling fix", "items": ["Menus taller than the screen, such as the weapon picker, can now be scrolled by dragging on phones."]}, {"v": "1.21", "t": "16 Dec 2026, 23:50", "title": "Update log", "items": ["Every release is now listed here with its version number and time, newest first.", "An Update log button sits on the main menu, and the current version shows under the logo."]}, {"v": "1.20", "t": "16 Dec 2026, 23:45", "title": "Airfield, submarine, casino, 3D dice, zoom", "items": ["RAF Refort airfield on the far right: a marked and lit runway, taxiway, apron, two arched hangars, a control tower with a spinning radar, a fuel farm, a windsock, St George's flags and a helipad.", "Airstrike jets taxi, light their afterburners, take off, raise their gear and bank toward the target. The chopper gunner spools up and lifts off from the helipad.", "Torpedoes now come from a submarine that slips in from the left, fires two and dives away.", "Royal Flush Casino on the left cliff: click it during a wave and play a 3D slot machine. Stake 10–100% of your coins and pull the handle.", "A 3D d20 for Rich Melon Man that you click to throw across the screen. He also has a new portrait.", "Zoom with the mouse wheel or a two-finger pinch.", "Aircraft and the sub leave when a round ends.", "A What's new screen after the disclaimer."]}, {"v": "1.19", "t": "16 Dec 2026, 23:18", "title": "Safer saves", "items": ["Your run is saved after every Quartermaster purchase, not only when the shop opens."]}, {"v": "1.18", "t": "16 Dec 2026, 23:13", "title": "Gunship, Rich Melon Man, frog lines", "items": ["The chopper gunner is rebuilt as a detailed gunship that flies sweeping strafing runs with a minigun and rockets for about 22 seconds.", "Rich Melon Man appears every other wave: roll above 15 on a d20 and he buys you Facebook posts.", "The frog gets 30 new win and lose lines."]}, {"v": "1.17", "t": "16 Dec 2026, 23:08", "title": "Bigger support explosions", "items": ["Fireballs, water columns, smoke and a shockwave ring for airstrikes, torpedoes, carrier bombs and the cruise missile."]}, {"v": "1.16", "t": "16 Dec 2026, 23:06", "title": "Crowd litter, PETA Platinum", "items": ["The crowd throws signs, bin bags, cans, chip boxes, cones and e-scooters into the sea, where they bob, sink and fade.", "PETA Platinum trophy for 1,000 animals."]}, {"v": "1.15", "t": "16 Dec 2026, 23:03", "title": "Continue runs, tree hover cards", "items": ["Continue from your last wave, with your castle and upgrades kept.", "Skill tree nodes show a detail card with the Unlock button on hover or tap.", "Supports unlocked mid-run work straight away and refill every wave."]}, {"v": "1.14", "t": "16 Dec 2026, 22:35", "title": "Clearer vote", "items": ["The vote button is light green and pulses. The skill tree stays locked until you vote."]}, {"v": "1.13", "t": "16 Dec 2026, 22:24", "title": "Shop buttons", "items": ["Labels and coin costs stack inside shop buttons."]}, {"v": "1.12", "t": "16 Dec 2026, 22:23", "title": "PETA trophies", "items": ["Bronze, Silver and Gold trophies for 5, 10 and 50 animals, with a full-screen unlock."]}, {"v": "1.11", "t": "16 Dec 2026, 22:19", "title": "Kill counter, Facebook posts, food vans", "items": ["Session animal kill counter, bottom left.", "Facebook posts in the shop raise your election odds and wear off over waves.", "Curry van, Turkish barbers and Chinese food stall, with queues from the crowd."]}, {"v": "1.10", "t": "16 Dec 2026, 22:03", "title": "Skill tree layout fix", "items": ["Support chain names no longer sit under the number badges."]}, {"v": "1.9", "t": "16 Dec 2026, 22:02", "title": "Wildlife rebuild, golden dinghy, crowd", "items": ["Seals and whales rebuilt, low in the water and in deep water only.", "A fast, glowing golden dinghy worth +4 skill points.", "A cheering crowd waving St George's flags.", "England flag over the menu logo. Red stains fade out over about 75 seconds."]}, {"v": "1.8", "t": "16 Dec 2026, 21:55", "title": "Support chains, dinghies, wildlife", "items": ["Each support unlocks on its own chain.", "Better dinghy models.", "Gull shots use your chosen weapon.", "Seals and whales that can be hit, with red mist and stains."]}, {"v": "1.7", "t": "16 Dec 2026, 21:49", "title": "Coastguard cutter, horizon fire", "items": ["Fire all the way to the horizon.", "French coastguard cutter at wave 15 that launches dinghies near shore.", "Embrasures cut into the fort walls for the main gun.", "Rebuilt wave 5 trawler."]}, {"v": "1.6", "t": "16 Dec 2026, 21:39", "title": "Support buttons, far spawns", "items": ["All five support buttons always show.", "Boats spawn beyond the horizon."]}, {"v": "1.5", "t": "16 Dec 2026, 20:14", "title": "Bosses", "items": ["A trawler mini boss every 5 waves and a container ship every 10."]}, {"v": "1.4", "t": "16 Dec 2026, 20:07", "title": "Seagulls", "items": ["Seagulls can be shot."]}, {"v": "1.3", "t": "16 Dec 2026, 20:02", "title": "Support strikes, tree labels, new frog", "items": ["Airstrike, torpedo, chopper, cruise missile and carrier strike, with their own buttons.", "Labels beside every skill tree node.", "The frog on its Union Jack lily pad with a cigar and wine."]}, {"v": "1.2", "t": "16 Dec 2026, 16:36", "title": "Weapons, Englishness, ballot", "items": ["Choose a starting weapon: field gun, gatling, mortar or rockets.", "Controls popup, the Englishness bar and a satire disclaimer.", "Ballot box animation, a vote count and random frog lines."]}, {"v": "1.1", "t": "16 Dec 2026, 16:21", "title": "Reports and the election", "items": ["A report after every wave, then the skill tree.", "General election vote with the frog.", "Harder wave 1 and more St George's flags."]}, {"v": "1.0", "t": "16 Dec 2026, 13:48", "title": "Refort launches", "items": ["Defend the white cliffs of Dover from waves of RHIBs.", "A base that grows from a bare clifftop to Castle Refort with auto turrets.", "Boons, a Quartermaster shop and a 120-node skill tree. Plays on PC and mobile."]}];
function renderLog() {
  $('#notesBody').innerHTML = CHANGELOG.map((e, i) => `<details class="rel"${i < 2 ? ' open' : ''}><summary><span class="ver">v${e.v}</span><b>${e.title}</b><time>${e.t}</time></summary><ul>${e.items.map(x => `<li>${x}</li>`).join('')}</ul></details>`).join('');
}
document.querySelector('#discGo').onclick = () => { AU.init(); AU.ui(); renderLog(); GAME.state = 'notes'; show('#notes'); };
$('#notesGo').onclick = () => { AU.ui(); openMenu(); };
$('#mLog').onclick = () => { AU.ui(); renderLog(); GAME.state = 'notes'; show('#notes'); };
$('#mVer').textContent = `Version ${VERSION} · updated ${CHANGELOG[0].t}`;
$('#oTree').onclick = () => { AU.ui(); openTree('over'); };
$('#oPlay').onclick = () => { AU.ui(); REZ = null; try { localStorage.removeItem(REZ_KEY); } catch (e) { } newRun(); };
$('#oRez').onclick = () => { AU.init(); AU.ui(); resurrect(); };
/* reset the whole tree: every bought node (and any extra main guns) is removed and its skill points handed back */
function resetValue() { let p = 0; for (const id of save.owned) if (NODE[id]) p += (save.paid && save.paid[id] != null) ? save.paid[id] : NODE[id].cost0; let rn = 0; for (const id in (save.rep || {})) if (NODE[id]) { p += (save.repPaid && save.repPaid[id]) | 0; rn += save.rep[id] | 0; } const xg = (save.extraGuns | 0) * (typeof XG !== 'undefined' ? XG.cost : 100); return { p, xg, n: save.owned.length + rn, g: save.extraGuns | 0 }; }
/* the reset button lives in the info panel at the bottom of the skill tree, which is redrawn often, so the click is caught on the panel.
   Only between runs: perks already in play stay as they are */
$('#tinfo').addEventListener('click', e => {
  const rb = e.target.closest && e.target.closest('#tReset'); if (!rb || rb.disabled || ((TV.from === 'round' || TV.from === 'rez') && !V4TREE)) return;
  AU.ui(); const v = resetValue();
  if (!v.n && !v.g) { $('#resetTxt').textContent = 'You have not bought anything on the skill tree yet, so there is nothing to reset.'; $('#resetYes').classList.add('hide'); }
  else { $('#resetTxt').textContent = `This removes everything you have selected on the skill tree (${v.n} upgrade${v.n === 1 ? '' : 's'}${v.g ? `, and ${v.g} extra main gun${v.g > 1 ? 's' : ''}` : ''}). You will be given back the ${v.p + v.xg} skill point${v.p + v.xg === 1 ? ' it was' : 's they were'} worth, to spend again however you like. This cannot be undone.`; $('#resetYes').classList.remove('hide'); }
  $('#resetBox').classList.remove('hide');
});
$('#resetNo').onclick = () => { AU.ui(); $('#resetBox').classList.add('hide'); };
$('#resetYes').onclick = () => {
  AU.ui(); const v = resetValue(); ptsTrack();
  /* V4: the tree can be reset between waves of a run. What the skills gave this run is taken out of it there and then; perks keep what they added */
  if (V4TREE && (TV.from === 'round' || TV.from === 'rez') && RUN && RUN.mod) { const m = RUN.mod, old = RUN.hpMax;
    for (const id of save.owned) { const n = NODE[id]; if (n) m[n.stat] -= n.v; }
    for (const id in (save.rep || {})) { const n = NODE[id]; if (n) m[n.stat] -= n.v * save.rep[id]; }
    m.boatSpd = 1 - m.slow; recalcHP(); RUN.hp = Math.max(1, Math.min(RUN.hpMax, RUN.hp - Math.max(0, old - RUN.hpMax)));
    const ok = k => !(WP[k] && WP[k].lock) || m[WP[k].lock] > 0; if (!ok(RUN.weapon)) RUN.weapon = 'field'; if (RUN.extra) RUN.extra = [];
    if (typeof flyCheck === 'function') flyCheck(flyOpts()); saveRun(); }
  save.points += v.p + v.xg; save.ptsSeen = save.points; save.owned = []; save.paid = {}; save.rep = {}; save.repPaid = {}; for (const n of NODES) if (n.rep) n.cost = repCost(0); save.extraGuns = 0; persist();
  $('#resetBox').classList.add('hide'); TV.sel = null; renderTree(); if (typeof refreshTree === 'function') refreshTree();
};
$('#tPlay').onclick = () => { AU.ui(); if (TV.from === 'round') offerBoons(); else if (TV.from === 'rez') openShop(); else newRun(); };
$('#tBack').onclick = () => { AU.ui(); if (TV.from === 'round') openReport(); else if (TV.from === 'over') { GAME.state = 'over'; show('#over'); } else openMenu(); };
$('#pResume').onclick = () => togglePause();
/* dev: a full test panel in the pause menu. Pick the wave, what you defend with, the fort, every main gun, gun upgrades, every turret
   and its level, the attack boat's hull, upgrades, arc and mounts, coins and skill points, then apply and start the wave. */
function devPanel() {
  const e = $('#pDevP'); if (!e || !DEV.on || !RUN) return;
  const sel = (id, opts, cur) => `<select data-dv="${id}">${opts.map(([v, n]) => `<option value="${v}"${String(v) === String(cur) ? ' selected' : ''}>${n}</option>`).join('')}</select>`;
  const num = (id, v, min, max) => `<input type="number" data-dv="${id}" value="${v}" min="${min}" max="${max}" style="width:64px">`;
  const row = (n, c) => `<div class="row"><div><b>${n}</b></div><div>${c}</div></div>`;
  const wps = Object.keys(WP).map(k => [k, WP[k].name]), tts = [['', 'None']].concat(Object.keys(TT).map(k => [k, TT[k].name]));
  const fly = !RUN.useJet ? 'guns' : RUN.flyKind || 'jet';
  let h = '<h3>Wave</h3>' + row('Wave to play', num('wave', RUN.wave || 1, 1, 200)) + row('Defend with', sel('fly', [['guns', 'Main guns'], ['jet', 'Strike jet'], ['heli', 'Helicopter'], ['boat', 'Attack boat']], fly));
  h += row('Coins', num('coins', Math.round(RUN.coins), 0, 1e9).replace('width:64px', 'width:110px')) + row('Skill points', num('pts', save.points, 0, 1e7));
  h += '<h3>Fort and guns</h3>' + row('Fort', sel('tier', TIERS.map((t, i) => [i, t.name]), RUN.tier)) + row('Main weapon', sel('weapon', wps, RUN.weapon));
  h += row('Extra main guns', num('xg', save.extraGuns | 0, 0, typeof XG !== 'undefined' ? XG.max : 3));
  (RUN.extra || []).forEach((k, i) => { h += row(`Extra gun ${i + 1}`, sel('ex' + i, wps, k)); });
  h += row('Shell weight', num('gdmg', RUN.gunLv.dmg, 0, 10)) + row('Loading crew', num('grel', RUN.gunLv.rel, 0, 8)) + row('Bursting charge', num('gbl', RUN.gunLv.blast, 0, 8));
  h += row('Rangefinders', num('trng', RUN.gunLv.trng || 0, 0, 50)) + row('Armour-piercing', num('tdmg', RUN.gunLv.tdmg || 0, 0, 50));
  TIERS[RUN.tier].slots.forEach((_, i) => { const tu = RUN.turrets[i]; h += row(`Turret ${i + 1}`, sel('tt' + i, tts, tu ? tu.type : '') + ' level ' + num('tl' + i, tu ? tu.lvl + 1 : 1, 1, 3)); });
  if (typeof nvState === 'function') { const st = nvState();
    h += '<h3>Attack boat</h3>' + row('Hull', sel('hull', NV_HULLS.map((H, i) => [i, H.name]), st.tier));
    for (const [k, n] of [['eng', 'Engines'], ['rud', 'Rudder'], ['arm', 'Armour'], ['cal', 'Main gun calibre']]) h += row(n, num('nv_' + k, st[k] | 0, 0, 8));
    h += row('Arc of fire', sel('nv_arc', NV_ARCS.map((a, i) => [i, a >= 180 ? '360°' : '±' + a + '°']), st.arc | 0));
    const W = [['', 'Empty']].concat(Object.keys(NV_W).map(k => [k, NV_W[k].name]));
    for (let i = 0; i < NV_HULLS[2].mounts; i++) h += row(`Mount ${i + 1}${i >= NV_HULLS[st.tier].mounts ? ' (bigger hull)' : ''}`, sel('m' + i, W, st.fit[i] || '')); }
  if (typeof DOL_PERKS !== 'undefined') { /* the bonus dolphins' perks: start one now, or send up a dolphin carrying it */
    const bt = (a, k) => `<button class="btn2" data-dp="${a}:${k}" style="margin:2px;border-color:#${new THREE.Color(DOL_PERKS[k].col).getHexString()}">${a === 'g' ? '' : 'Dolphin · '}${DOL_PERKS[k].n}</button>`;
    h += '<h3>Dolphin perks (V3)</h3>' + row('Start perk now', Object.keys(DOL_PERKS).map(k => bt('g', k)).join('')) + row('Spawn a dolphin', Object.keys(DOL_PERKS).map(k => bt('s', k)).join('')); }
  if (typeof v4Dev === 'function') h += v4Dev(sel, num, row); /* every V4 feature gets its controls here */
  h += `<div class="acts" style="margin-top:10px"><button class="btn" id="dvGo">Apply and start the wave</button><button class="btn2" id="dvApply">Apply only</button></div>`;
  e.innerHTML = h;
  e.querySelectorAll('[data-dp]').forEach(b => b.onclick = () => { const [a, k] = b.dataset.dp.split(':');
    if (GAME.state === 'paused' && typeof togglePause === 'function') togglePause();
    if (GAME.state !== 'wave') { bannerText('Start a wave first', 'Dolphin perks only run during a wave'); return; }
    if (a === 'g') dolPerk(k); else { if (DOLP.a) { scene.remove(DOLP.a.g); const i = MARINE.indexOf(DOLP.a); if (i >= 0) MARINE.splice(i, 1); DOLP.a = null; } spawnDolphin(k); } });
  if (typeof v4DevWire === 'function') v4DevWire(e);
  $('#dvGo').onclick = () => devApply(true); $('#dvApply').onclick = () => { devApply(false); devPanel(); };
}
function devApply(go) {
  const v = id => { const el = document.querySelector(`#pDevP [data-dv="${id}"]`); return el ? el.value : null; }, n = (id, d) => { const x = parseFloat(v(id)); return isFinite(x) ? x : d; };
  RUN.coins = n('coins', RUN.coins); save.points = n('pts', save.points) | 0;
  const tier = n('tier', RUN.tier) | 0, tierCh = tier !== RUN.tier; RUN.tier = tier;
  if (WP[v('weapon')]) RUN.weapon = v('weapon');
  save.extraGuns = clamp(n('xg', save.extraGuns | 0) | 0, 0, typeof XG !== 'undefined' ? XG.max : 3); if (typeof xgEnsure === 'function') xgEnsure();
  (RUN.extra || []).forEach((k, i) => { const w = v('ex' + i); if (WP[w]) RUN.extra[i] = w; });
  Object.assign(RUN.gunLv, { dmg: n('gdmg', 0) | 0, rel: n('grel', 0) | 0, blast: n('gbl', 0) | 0, trng: n('trng', 0) | 0, tdmg: n('tdmg', 0) | 0 });
  RUN.turrets = RUN.turrets || []; TIERS[RUN.tier].slots.forEach((_, i) => { const k = v('tt' + i); if (k === null) return; if (!k || !TT[k]) RUN.turrets[i] = null; else RUN.turrets[i] = Object.assign(RUN.turrets[i] && RUN.turrets[i].type === k ? RUN.turrets[i] : { aim: 'shore', paid: 0 }, { type: k, lvl: clamp((n('tl' + i, 1) | 0) - 1, 0, TT[k].cost.length - 1) }); });
  RUN.turrets.length = TIERS[RUN.tier].slots.length;
  if (typeof nvState === 'function') { const st = nvState(); st.tier = clamp(n('hull', st.tier) | 0, 0, NV_HULLS.length - 1); for (const k of ['eng', 'rud', 'arm', 'cal']) st[k] = clamp(n('nv_' + k, 0) | 0, 0, 8); st.arc = clamp(n('nv_arc', 0) | 0, 0, NV_ARCS.length - 1);
    for (let i = 0; i < NV_HULLS[2].mounts; i++) { const w = v('m' + i); st.fit[i] = w && NV_W[w] ? w : null; } }
  const fly = v('fly'); RUN.useJet = fly !== 'guns'; if (RUN.useJet) RUN.flyKind = fly;
  recalcHP(); buildBase(RUN.tier, false); // rebuild the whole fort: walls, main gun, extra guns and every turret model
  if (!go && typeof nvRebuild === 'function') nvRebuild(); // and the ship you are sailing, if any
  persist(); try { saveRun(); } catch (e) { }
  if (go) { const w = clamp(n('wave', RUN.wave) | 0, 1, 999); if (typeof JF !== 'undefined' && JF.on) jfStop(); for (const b of boats) b.remove(); boats.length = 0; GAME.spawnQ = []; RUN.wave = w - 1; show(null); startWave(); }
  bannerText('Dev settings applied', go ? `Wave ${RUN.wave}` : ''); AU.ui();
}
$('#pDev').onclick = () => { const e = $('#pDevP'); const on = e.classList.contains('hide'); e.classList.toggle('hide', !on); if (on) devPanel(); };
/* dev: restart the current wave from scratch, with the coins and points you had when it began */
/* dev: replay the wave just played (or being played) from its start, with the coins and skill points it began with. Works mid-wave from pause,
   from the wave report and the shop after the wave, and from the game-over screen (the fort is rebuilt at full health). The mode it was played in is kept. */
function devRestartWave() {
  if (!DEV.on || !RUN) return; AU.init(); AU.ui();
  if (typeof JF !== 'undefined' && JF.on) jfStop(); for (const b of boats) b.remove(); boats.length = 0; GAME.spawnQ = [];
  const c0 = RUN.c0, p0 = RUN.p0, useJet = RUN.useJet, flyKind = RUN.flyKind;
  if (GAME.state === 'over' && REZ) { REZ.coins = c0 != null ? c0 : REZ.coins; resumeRun(REZ); REZ = null; try { localStorage.removeItem(REZ_KEY); } catch (e) { } RUN.useJet = useJet; RUN.flyKind = flyKind; RUN.wave++; }
  if (c0 != null) RUN.coins = c0; if (p0 != null) save.points = p0;
  RUN.wave = Math.max(0, RUN.wave - 1); show(null); $('#hud').classList.remove('hide'); startWave();
}
$('#pRestart').onclick = devRestartWave;
for (const id of ['#rDevR', '#shopRestart', '#oDevR']) { const e = $(id); if (e) e.onclick = devRestartWave; }
$('#pQuit').onclick = () => { RUN.quit = true; RUN.hp = 0; show(null); gameOver(); };
/* back to the main menu from a pause. The run stays as it was saved before this wave, so Continue picks it up from there */
$('#pMenu').onclick = () => { AU.ui(); if (typeof gullStop === 'function') gullStop(); if (typeof JF !== 'undefined' && JF.on) jfStop(); for (const b of boats) b.remove(); boats.length = 0; GAME.spawnQ = [];
  for (const p of PROJ) scene.remove(p.m); PROJ.length = 0; if (typeof crewClear === 'function') crewClear(); for (const q of SUPS) scene.remove(q.m); SUPS.length = 0; GAME.sup = null; GAME.firing = false; $('#supBar').classList.add('hide'); RUN.left = true; openMenu(); };
$('#bPause').onclick = () => togglePause();
/* a small speaker button in the bottom-right corner on every screen: mutes all sound, music included */
const muteAll = document.createElement('button'); muteAll.id = 'muteAll'; muteAll.setAttribute('aria-label', 'Mute all sound'); document.body.appendChild(muteAll);
muteAll.addEventListener('click', e => { e.stopPropagation(); AU.init(); AU.mute(!save.muted); setMute(); });
['pointerdown', 'mousedown'].forEach(t => muteAll.addEventListener(t, e => e.stopPropagation()));
const setMute = () => { $('#bMute').textContent = save.muted ? 'Sound off' : 'Sound on'; $('#bMute').classList.toggle('off', !!save.muted);
  const m = !!save.muted; muteAll.classList.toggle('off', m);  muteAll.title = m ? 'Sound off: click to turn it on' : 'Mute all sound';
  muteAll.innerHTML = `<svg viewBox="0 0 24 24" width="18" height="18"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/>${m ? '<path d="M16 9l5 6M21 9l-5 6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' : '<path d="M16 8.5a4.5 4.5 0 0 1 0 7M18.5 6a8 8 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'}</svg>`; };
$('#bMute').onclick = () => { AU.init(); AU.mute(!save.muted); setMute(); }; setMute();

// ================= camera =================
const _lk = new THREE.Vector3();
function layoutCamera() {
  const a = innerWidth / innerHeight;
  if (a >= 1.2) { CAM.pos.set(36, 68, -64); CAM.tgt.set(10, 0, 42); camera.fov = 50; }
  else if (a >= .8) { CAM.pos.set(26, 80, -70); CAM.tgt.set(10, 0, 50); camera.fov = 54; }
  else { /* phones held upright: a 2.5D view from behind the cliffs. It stands back far enough to fit the lanes across the screen, so the browser (shorter, with its address bar) and full screen show the same stretch of coast */
    const d = Math.min(200, 80 / (Math.tan(37 * D2R) * a)); CAM.tgt.set(11, 0, 70); CAM.pos.set(11, d * .588, 70 - d * .809); camera.fov = 74; }
}
function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false); camera.aspect = w / h; layoutCamera(); camera.updateProjectionMatrix();
  const k = renderer.domElement.height / (2 * Math.tan(camera.fov * D2R / 2));
  FX.mat.uniforms.k.value = FXA.mat.uniforms.k.value = k;
  if (GAME.state === 'tree') applyTV();
}
addEventListener('resize', resize);
/* phones do not always report a new size: the address bar slides away, full screen comes and goes, or the page starts before its size is settled. So the size is checked twice a second as well */
const SIZE = { w: 0, h: 0, r: 0 };
function sizeCheck() { const w = innerWidth, h = innerHeight, r = devicePixelRatio || 1; if (w === SIZE.w && h === SIZE.h && r === SIZE.r) return; const first = !SIZE.r, dpr = r !== SIZE.r; SIZE.w = w; SIZE.h = h; SIZE.r = r; if (!first && dpr && typeof applySettings === 'function') applySettings(); else resize(); }
setInterval(sizeCheck, 500);

// ================= main loop =================
const clock = new THREE.Clock();
function frame() {
  requestAnimationFrame(frame);
  const rawDt = Math.min(.05, clock.getDelta()); let dt = rawDt * (GAME.ts || 1) * (KC.on ? KC.slow : 1);
  const playing = GAME.state === 'wave' || GAME.state === 'cleared' || GAME.state === 'over';
  if (GAME.state === 'paused') dt = 0;
  GAME.time += dt;
  if ((GAME.ptsT = (GAME.ptsT || 0) - dt) <= 0) { GAME.ptsT = .5; updPts(); }
  updChain();
  const t = GAME.time;
  updateWorld(t, dt); if (typeof uwTick === 'function') uwTick(dt, t);
  // wave logic
  if (GAME.state === 'wave') {
    /* flying or sailing there is no clock: the wave ends when every boat has been sunk (or has landed) */
    GAME.flyHold = JF.on || (typeof mistOn === 'function' && mistOn()); /* V5: with friends' stacks out the wave is a hunt, as it is when you fly or sail: it ends when every boat is sunk, not on the clock */
    if (!GAME.flyHold) GAME.waveT -= dt; else GAME.flyEl = (GAME.flyEl || 0) + dt;
    const el = 60 - GAME.waveT + (GAME.flyEl || 0);
    while (GAME.spawnQ.length && GAME.spawnQ[0].t <= el) spawnBoat(GAME.spawnQ.shift());
    GAME.cd -= dt;
    if (GAME.firing && GAME.cd <= 0 && !JF.on && !(typeof mateSeated === 'function' && mateSeated()) && (AIM.ok || gullAt())) { if (DOLP.k === 'msl' || !(typeof volleyFire === 'function' && volleyFire())) fireMain(); GAME.cd = gunReload(); }
    if (typeof fireExtras === 'function' && !JF.on) fireExtras(dt);
    if (RUN.mod.supRecharge && !RUN.recharged && (GAME.waveT < 30 || (!JF.on && GAME.flyHold && el > 30))) { RUN.recharged = true; for (const k in SUP) if (supUses(k)) RUN.supLeft[k]++; renderSupBar(); bannerText('Supports rearmed', ''); }
    if (RUN.mod.regen) RUN.hp = Math.min(RUN.hpMax, RUN.hp + RUN.mod.regen * dt);
    if (typeof netGuest === 'function' && netGuest()) { /* V5: a helper's wave is run by the host */ }
    else if (GAME.waveT <= 0) endWave();
    else if (!GAME.spawnQ.length && el > 2 && !boats.some(b => !b.dead && b.state !== 'sink')) endWave(true); // every boat sunk and none left to come: the round is won early
  } else if (GAME.state === 'cleared') {
    if (GAME.clearT > 0) { GAME.clearT -= dt; if (GAME.clearT <= 0) for (const b of boats) if (!b.dead) { if (typeof puff === 'function') puff(b.x, .5, b.z, 6, { sp0: 1, sp1: 3, up0: 1, up1: 3, l0: .5, l1: 1, s0: 1, s1: 2, r: .95, g: .97, b: 1, a: .7, drag: 1 }); b.remove(); } }
    GAME.endT -= dt; if (GAME.endT <= 0) { if (RUN.nukedW === RUN.wave && RUN.billW !== RUN.wave) usBill(); else openReport(); }
  }
  if (typeof seasonTick === 'function') seasonTick(dt, t);
  if (typeof dragTick === 'function' && DRG) dragTick(dt, t);
  for (let i = boats.length - 1; i >= 0; i--) { boats[i].update(dt, t); if (boats[i].dead) boats.splice(i, 1); }
  updateProj(dt); if (typeof updateTrails === 'function') updateTrails(dt); updateTurrets(dt); if (typeof updateCrew === 'function') updateCrew(dt, GAME.time); updateSupports(dt); if (typeof updateMael === "function") updateMael(dt); updateMarine(dt); updateDolphins(dt); updateStains(dt); if (RUN) updateGold(dt); updateCrowd(GAME.time, dt); updateVans(GAME.time, dt); updateTrash(GAME.time, dt); updateRings(dt); updateRipples(dt); if (typeof updateArsenal === 'function') updateArsenal(dt); if (typeof updateNuke === 'function') updateNuke(dt); if (window.REFORT && window.REFORT.AIRF) updateAir(dt, GAME.time); if (window.REFORT && window.REFORT.CASINO) updateCasino(GAME.time, dt); if (typeof harbTick === 'function') harbTick(dt, GAME.time); updateBase(t, dt);
  // main gun aim
  if (BASE.gun && RUN) {
    const g = BASE.gun, gp = g.g.position;
    const tx = AIM.has ? AIM.x : 0, tz = AIM.has ? AIM.z : 60;
    const yawT = Math.atan2(tx - gp.x, tz - gp.z);
    let d = yawT - g.yaw.rotation.y; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU;
    const fk = curW().kind, flat = fk === 'hitscan' || fk === 'rail' || fk === 'water', dist = Math.hypot(tx - gp.x, tz - gp.z);
    g.yaw.rotation.y += d * Math.min(1, dt * (flat ? 18 : 8));
    // direct-fire guns point straight down the line of sight to the crosshair; lobbing guns raise their barrels
    g.pitch.rotation.x = lerp(g.pitch.rotation.x, flat ? Math.atan2(gp.y + g.pitch.position.y * g.g.scale.y - .5, dist) : -(RUN.weapon === 'mortar' ? .85 : RUN.weapon === 'rocket' ? .35 : .12 + dist * .0025), Math.min(1, dt * (flat ? 18 : 6)));
    g.recoil = Math.max(0, (g.recoil || 0) - dt * 4); g.pitch.position.z = (g.pz || 0) - g.recoil * .45;
    if (g.spin && RUN.weapon === 'gatling' && GAME.firing && GAME.state === 'wave') { g.spin.rotation.z += dt * 40; if (g.spin.userData.twin) g.spin.userData.twin.rotation.z += dt * 40; }
  }
  if (typeof aimExtras === 'function') aimExtras(dt);
  updateTouchAim(dt);
  // reticle
  const rv = (GAME.state === 'wave') && AIM.has && AIM.ok;
  reticle.visible = reticleDot.visible = rv && !KC.on && !JF.on;
  if (rv && GAME.sup) { reticle.material.color.set(0xffd65a); } else reticle.material.color.set(0xff5a3c);
  if (rv) { const s = GAME.sup ? SUP[GAME.sup].rad : gunBlast(); reticle.scale.setScalar(s); const y = waveH(AIM.x, AIM.z, t) + .4; reticle.position.set(AIM.x, y, AIM.z); reticleDot.position.set(AIM.x, y, AIM.z); reticle.material.opacity = GAME.sup || GAME.cd <= 0 ? .9 : .35; }
  if (GAME.state === 'wave' && JF.on && JF.kind === 'ship' && GAME.sup && JF.seaPt) { /* sailing with a support picked: its ring follows the pointer on the sea */
    reticle.visible = true; reticleDot.visible = false; reticle.material.color.set(0xffd65a); reticle.material.opacity = .9; reticle.scale.setScalar(SUP[GAME.sup].rad); reticle.position.set(JF.seaPt.x, waveH(JF.seaPt.x, JF.seaPt.z, t) + .4, JF.seaPt.z); }
  FX.update(dt); FXA.update(dt); updateFT(dt); updateHUD(dt);
  // camera
  const drift = GAME.state === 'menu' || GAME.state === 'tree' ? 1 : 0;
  if (!drift && !FPV.on && !JF.on && !GAME.casino && (WASD.has('q') || WASD.has('e'))) ZOOM.rot = (ZOOM.rot || 0) + ((WASD.has('q') ? 1 : 0) - (WASD.has('e') ? 1 : 0)) * 1.3 * Math.min(dt, .05) / (GAME.ts || 1); // Q and E turn the camera
  if (!drift && !FPV.on && !JF.on && WASD.size && !GAME.casino) { // WASD pans the view across the map, relative to where the camera is looking
    const f = _wf.set(CAM.tgt.x - CAM.pos.x, 0, CAM.tgt.z - CAM.pos.z).normalize().applyAxisAngle(_wy, ZOOM.rot || 0), rt = _wr.set(-f.z, 0, f.x), v = 70 * Math.max(.45, ZOOM.z) * Math.min(dt, .05) / (GAME.ts || 1);
    const fw = (WASD.has('w') ? 1 : 0) - (WASD.has('s') ? 1 : 0), sd = (WASD.has('d') ? 1 : 0) - (WASD.has('a') ? 1 : 0);
    ZOOM.pan.x = clamp(ZOOM.pan.x + (f.x * fw + rt.x * sd) * v, -220, 220); ZOOM.pan.z = clamp(ZOOM.pan.z + (f.z * fw + rt.z * sd) * v, -40, 220); if (TOUCH_AIM_REFRESH) TOUCH_AIM_REFRESH(); }
  camera.position.copy(CAM.pos).sub(CAM.tgt).multiplyScalar(drift ? 1 : ZOOM.z).add(CAM.tgt); if (!drift) camera.position.add(ZOOM.pan);
  if (drift) { camera.position.x += Math.sin(t * .08) * 10; camera.position.z += Math.sin(t * .05) * 8; }
  if (CAM.shake > 0) { CAM.shake = Math.max(0, CAM.shake - dt * 1.6); camera.position.x += rr(-1, 1) * CAM.shake; camera.position.y += rr(-1, 1) * CAM.shake; }
  _lk.copy(CAM.tgt); if (!drift) _lk.add(ZOOM.pan);
  if (!drift && ZOOM.rot) { const o = camera.position.clone().sub(_lk).applyAxisAngle(_wy, ZOOM.rot); camera.position.copy(_lk).add(o); }
  NUKE.look = lerp(NUKE.look || 0, NUKE.on && NUKE.phase === 'cloud' && NUKE.t < 9 ? 1 : 0, Math.min(1, dt * 1.2)); if (NUKE.look > .001) { _lk.y += NUKE.look * 34; _lk.z += NUKE.look * 40; } // tilt up to watch the mushroom cloud
  camera.lookAt(_lk);
  if (typeof fpvTick === 'function') fpvTick(dt);
  if (FPV.on) fpvCamera(dt);
  if (BASE.showT > 0) { BASE.showT -= Math.min(dt, .05) / (GAME.ts || 1); if (GAME.state !== 'shop') BASE.showT = 0; else if (BASE.showT <= 0) show('#shop'); const u = 1 - BASE.showT / 6, a = -.6 + u * 1.6, e = Math.min(1, u * 4, BASE.showT * 2); _lk.set(-2, CLIFF + 8, -34); camera.position.lerp(new THREE.Vector3(Math.sin(a) * 86 - 2, CLIFF + 52, -34 - Math.cos(a) * 86), e); camera.lookAt(_lk.clone().lerp(CAM.tgt, 1 - e)); } // show off a newly built tier from behind
  if (typeof kcCamera === 'function') kcCamera(rawDt);
  if (!SET.shake) CAM.shake = 0;
  if (typeof fpsTick === 'function') fpsTick(rawDt);
  if (JF.on) jfTick(dt, t); // dev mode: flying the jet
  if (typeof heroTick === 'function') heroTick(dt); if (typeof v4KitTick === 'function') v4KitTick(dt, t);
  if (typeof cheatTick === 'function') cheatTick(dt, t); if (typeof condTick === 'function') condTick(dt, t); // V4 cheats (cosmetic), after everything has been posed
  if (GAME.dbgCam) { camera.position.set(...GAME.dbgCam.p); camera.lookAt(...GAME.dbgCam.t); } // test hook for close-up renders
  if (renderer.shadowMap.enabled) { renderer.shadowMap.autoUpdate = false; if ((GAME.shF = (GAME.shF | 0) + 1) % 2 === 0 || GAME.state === 'paused') renderer.shadowMap.needsUpdate = true; } /* the shadow map is redrawn every other frame */
  renderer.render(scene, camera);
  renderScope();
}

// ================= boot =================
RUN = null;
resize();
{ // show the empty clifftop in the menu, with a preview of the finished castle for drama
  const prev = Math.min(5, Math.max(0, Math.floor(save.best / 3)));
  RUN = { mod: Object.assign({}, DEF), gunLv: { dmg: 0, rel: 0, blast: 0 }, turrets: [], tier: prev };
  buildBase(prev, false); RUN = null;
}
show('#disc'); GAME.state = 'disc';
$('#loading').remove();
frame();
// demo boats on the menu so the sea is alive
for (let i = 0; i < 4; i++) { const b = new Boat(pick(['dinghy', 'runner', 'cargo']), rr(-50, 30), rr(60, 160), 1, .6); b.state = 'retreat'; b.vz = 2; b.yaw = 0; boats.push(b); }
updKills();
window.REFORT = { NODES, DEV, CHAIN, offerBoons, spawnBoat, boats, explodeAt: (x, z, r) => explode(x, z, r, 0), JOY, setTouch, BASE, ZOOM, zoomBy, panBy, updateSupports, updateProj, scene, makeHeli, SUPS, megaFX, throwTrash, TRASH, openReport, updKills, VANS, SESSION, spawnGold, GOLD, CROWD, MARINE, hurtMarine, GULLS, Boat, renderSupBar, callSupport, frogSVG, startWave, get RUN() { return RUN; }, GAME, boats, buildBase, recalcHP, openShop, newRun, openTree, CAM, camera, layoutCamera, endWave, gameOver, aimAt, AIM, placeTurrets, TT };
Object.assign(window.REFORT, { dolPick, makeDolphin, dolDemo, dolGlowTick, DOL_COLS, DOLP, DOL_PERKS, spawnDolphin, dolPerk, dolHit, dolIcon });

/* pause menu: list of perks picked this run */
/* where each perk's stat stands right now, for the pause-menu perk list */
function perkNow(n) {
  if (!RUN || !RUN.mod) return '';
  const m = RUN.mod, pc = v => Math.round(v * 100) + '%', tDps = (RUN.turrets || []).concat(typeof cliffOn === 'function' && cliffOn() ? RUN.cliff || [] : []).reduce((q, tu) => q + (tu ? turDps(tu) : 0), 0);
  const F = {
    'Hot shells': () => `${Math.round(gunDmg())} dmg per shell (${pc(m.gunDmg)} gun damage)`,
    'Quick hands': () => `${gunReload().toFixed(2)}s reload (${pc(m.reload)} reload time)`,
    'Bigger bang': () => `${gunBlast().toFixed(1)}m blast (${pc(m.blast)} blast radius)`,
    'Gun oil': () => `${pc(m.turRate)} turret fire rate` + (tDps ? `, ${fmtN(tDps)} turret damage/s` : ''),
    'Sharpshooters': () => `${pc(m.turDmg)} turret damage` + (tDps ? `, ${fmtN(tDps)} turret damage/s` : ''),
    'Fresh mortar': () => `${RUN.hpMax} max Englishness`,
    'Field repairs': () => `${Math.ceil(RUN.hp)} / ${RUN.hpMax} Englishness`,
    'Salvage haul': () => `${fmtN(RUN.coins)} coins held`,
    'Bounty board': () => `${pc(m.coins)} coins from boats`,
    'Choppy seas': () => `boats at ${pc(m.boatSpd ?? 1)} speed`,
    'Spotters': () => `${pc(m.turRange)} turret range`,
    'Lucky shot': () => `${pc(m.crit)} crit chance`,
    'Mine layer': () => `${RUN.mines || 0} sea mines`,
    'Quartermaster': () => `${pc(m.price)} shop prices`,
    'Stone ballast': () => `${pc(m.landRed)} less landing damage`,
  }[n];
  try { return F ? F() : ''; } catch (e) { return ''; }
}
function renderPausePerks() {
  const el = $('#pPerkList'); if (!el) return;
  const cnt = {}; (RUN && RUN.boons || []).forEach(n => cnt[n] = (cnt[n] || 0) + 1);
  const p = 1 + ((RUN && RUN.mod && RUN.mod.boonPot) || 0), names = Object.keys(cnt);
  el.innerHTML = names.length ? names.map(n => { const b = BOONS.find(x => x.n === n); return `<div class="pk" style="${b ? boonTint(b) : ''}"><b>${n}${cnt[n] > 1 ? ' \u00d7' + cnt[n] : ''}</b><small>${b ? b.d(p) + (cnt[n] > 1 ? ' each' : '') : ''}</small>${perkNow(n) ? `<span class="pnow">Now: ${perkNow(n)}</span>` : ''}</div>`; }).join('') : '<div class="none">No perks picked yet this run.</div>';
}
if ($('#pPerks')) $('#pPerks').addEventListener('click', e => { e.stopPropagation(); const el = $('#pPerkList'); renderPausePerks(); el.classList.toggle('hide'); $('#pPerks').textContent = el.classList.contains('hide') ? 'Perks' : 'Hide perks'; });
/* cheat: type givemethegold on the keyboard during a run for 1000 coins */
{ let buf = ''; const W = 'givemethegold';
  addEventListener('keydown', e => { const t = e.target; if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
    if (!e.key || e.key.length !== 1) return; buf = (buf + e.key.toLowerCase()).slice(-W.length);
    if (buf !== W || !RUN) return; buf = '';
    RUN.coins += 1000; $('#hCoins').textContent = RUN.coins; try { AU.tone(988, 1976, .35, .12, 'triangle'); } catch (_) { }
    if (GAME.state === 'wave' || GAME.state === 'cleared') bannerText('+1000 coins', 'Cheat activated'); else saveRun();
    if (GAME.state === 'shop') renderShop(); }); }
Object.assign(window.REFORT, { offerBoons, BOONS, openShop, renderShop, updKills, SESSION, turretPick, undoNode, undoWhy, mvState, MV, NODE, get save() { return save; }, persist, TV, refreshTree, openReport });
Object.assign(window.REFORT, { buildBase, BR, NODE, DEF, permMods, applyTV, renderTree, nodeState });
