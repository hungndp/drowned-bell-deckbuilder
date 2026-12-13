// main.js — boot, input, screen flow, achievements and screenshot staging
// for The Drowned Bell. All rules live in the engine modules; this file
// only routes clicks and keys to them and re-renders.
import { cardView } from './catalog-cards.js';
import { HERO_BY_ID, RELIC_BY_ID, POTION_BY_ID, ACTS } from './catalog-world.js';
import {
  newRun, loadRun, saveRun, clearSavedRun, loadMeta, saveMeta, mapNode,
  combatReward, shopStock, gainRelic, randomRelic, randomPotion, randomEvent,
  draftCards, relicAmt, computeScore, makeCardInstance, nextRandom, pick,
} from './engine-run.js';
import { createCombat, playCard, usePotion, endTurn } from './engine-combat.js';
import {
  titleScreen, mapScreen, combatScreen, rewardScreen, shopScreen,
  restScreen, eventScreen, endScreen, overlayHtml, esc,
} from './render-screens.js';
import {
  setSoundEnabled, playCardNote, playBellToll, playHit, playBlock,
  playCoin, playHeal, playClick, playDefeat, playVictory,
} from './audio-synth.js';

const S = {
  screen: 'title', run: null, combat: null, overlay: null,
  reward: null, shop: null, event: null, restBonus: 0,
  meta: loadMeta(), hasSave: !!loadRun(), seedInput: '',
  potionPick: null, pickContext: null, won: false, score: 0, recorded: false,
};
setSoundEnabled(S.meta.settings.sound);

const app = document.getElementById('app');
const overlayRoot = document.getElementById('overlay-root');
const toastRoot = document.getElementById('toast-root');
const srStatus = document.getElementById('sr-status');

function fitStage() {
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 800);
  document.getElementById('stage').style.transform = `scale(${scale})`;
}
window.addEventListener('resize', fitStage);

function render() {
  const screens = {
    title: titleScreen, map: mapScreen, combat: combatScreen, reward: rewardScreen,
    shop: shopScreen, rest: restScreen, event: eventScreen, end: endScreen,
  };
  app.innerHTML = screens[S.screen](S);
  overlayRoot.innerHTML = overlayHtml(S);
  fitStage();
}

function toast(message) {
  const el = document.createElement('div');
  el.className = 'toast';
  el.innerHTML = message;
  toastRoot.appendChild(el);
  srStatus.textContent = el.textContent;
  setTimeout(() => el.remove(), 3400);
}

function unlock(id, name) {
  if (S.meta.achievements[id]) return;
  S.meta.achievements[id] = Date.now();
  saveMeta(S.meta);
  toast(`♪ Achievement: <b>${esc(name)}</b>`);
}

function checkAchievements(events = []) {
  const run = S.run;
  if (!run) return;
  if (run.tolls >= 1) unlock('first-toll', 'First Toll');
  if (run.tolls >= 10) unlock('toll-ten', 'Bell-Ringer');
  if (run.tolls >= 25) unlock('toll-twentyfive', 'Voice of the Tower');
  if (run.elites >= 1) unlock('elite-slayer', 'Elite Slayer');
  if (run.bosses >= 1) unlock('boss-slayer', 'Act Breaker');
  if (run.gold >= 300) unlock('rich', 'Pearl Rich');
  if (run.deck.length >= 25) unlock('big-deck', 'Deep Repertoire');
  if (run.relics.length >= 8) unlock('collector', 'Reliquary');
  if (run.upgrades >= 5) unlock('upgrader', 'Tempered');
  if (S.meta.heroesPlayed.length >= 3) unlock('all-heroes', 'Three Voices');
  if (S.combat?.enemies.some((e) => e.poison >= 20)) unlock('poisoner', 'Green Choir');
  if (events.some((e) => (e.biggestHit || 0) >= 40)) unlock('big-hit', 'Crescendo!');
}

function shake() {
  if (!S.meta.settings.shake) return;
  const stage = document.getElementById('stage');
  stage.animate(
    [{ transform: `${stage.style.transform} translate(0,0)` },
     { transform: `${stage.style.transform} translate(-6px,3px)` },
     { transform: `${stage.style.transform} translate(5px,-2px)` },
     { transform: `${stage.style.transform} translate(0,0)` }],
    { duration: 260 },
  );
}

function persistToMap() {
  S.screen = 'map';
  S.combat = null;
  S.reward = null;
  S.shop = null;
  S.event = null;
  saveRun(S.run);
  S.hasSave = true;
  render();
}

function startRun(heroId, seed) {
  S.run = newRun(heroId, seed);
  S.recorded = false;
  S.combat = null;
  if (!S.meta.heroesPlayed.includes(heroId)) S.meta.heroesPlayed.push(heroId);
  saveMeta(S.meta);
  checkAchievements();
  toast(`♪ ${esc(HERO_BY_ID[heroId].name)} dives. Play <b>Low → Mid → High</b> to ring the first Toll.`);
  persistToMap();
}

function finishRun(won) {
  const run = S.run;
  S.won = won;
  S.score = computeScore(run, won);
  if (won) { unlock('bell-silenced', 'The Bell, Silenced'); playVictory(); } else playDefeat();
  if (!S.recorded) {
    S.recorded = true;
    S.meta.history.push({
      date: new Date().toISOString().slice(0, 10),
      hero: HERO_BY_ID[run.heroId].name, won,
      act: ACTS[run.act - 1].name.split('—')[0].trim(),
      tolls: run.tolls, score: S.score, seed: run.seed,
    });
    saveMeta(S.meta);
  }
  clearSavedRun();
  S.hasSave = false;
  S.screen = 'end';
  S.combat = null;
  render();
}

function applyRewardLoot(reward) {
  const run = S.run;
  run.gold += reward.gold;
  if (reward.relic) gainRelic(run, reward.relic.id);
  if (reward.potion) {
    if (run.potions.length < 3) run.potions.push(reward.potion.id);
    else { run.gold += 25; reward.potion = null; }
  }
}

function finishCombat() {
  const { run, combat } = S;
  if (!combat.won) { finishRun(false); return; }
  run.combats++;
  if (combat.kind === 'elite') run.elites++;
  if (combat.kind === 'boss') run.bosses++;
  if (combat.damageTaken === 0) unlock('untouchable', 'Dry Feet');
  if (run.hp <= 5) unlock('survivor', 'Still Breathing');
  if (run.deck.length <= 12) unlock('lean-deck', 'One Perfect Note');
  const heal = relicAmt(run, 'healAfter')
    + (combat.kind === 'boss' ? Math.round(run.maxHp * 0.25) : 0);
  if (heal) run.hp = Math.min(run.maxHp, run.hp + heal);
  checkAchievements();
  if (combat.kind === 'boss' && run.act === 3) { finishRun(true); return; }
  S.reward = combatReward(run, combat.kind);
  S.reward.advanceAct = combat.kind === 'boss';
  applyRewardLoot(S.reward);
  playCoin();
  S.screen = 'reward';
  S.combat = null;
  render();
}

function afterReward() {
  if (S.reward?.advanceAct) {
    S.run.act++;
    S.run.pos = null;
    toast(`♪ ${esc(ACTS[S.run.act - 1].name)} — the water deepens.`);
  }
  checkAchievements();
  persistToMap();
}

function enterNode(nodeId) {
  const run = S.run;
  const node = mapNode(run, run.act, nodeId);
  if (!node) return;
  run.pos = nodeId;
  if (!run.visited.includes(nodeId)) run.visited.push(nodeId);
  playClick();
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') {
    S.combat = createCombat(run, node.type, node.row);
    S.screen = 'combat';
    render();
  } else if (node.type === 'event') {
    S.event = randomEvent(run);
    S.screen = 'event';
    render();
  } else if (node.type === 'shop') {
    S.shop = shopStock(run);
    S.screen = 'shop';
    render();
  } else if (node.type === 'rest') {
    S.restBonus = relicAmt(run, 'restHeal');
    S.screen = 'rest';
    render();
  } else if (node.type === 'treasure') {
    S.reward = {
      kind: 'treasure', gold: 40 + run.act * 15,
      cards: draftCards(run, 3 + relicAmt(run, 'rewardPlus')),
      relic: randomRelic(run), potion: randomPotion(run), advanceAct: false,
    };
    applyRewardLoot(S.reward);
    playCoin();
    S.screen = 'reward';
    render();
  }
}

function resolvePick(uid) {
  const run = S.run;
  const ctx = S.pickContext;
  S.overlay = null;
  S.pickContext = null;
  if (!ctx) { render(); return; }
  const idx = run.deck.findIndex((c) => c.uid === uid);
  if (idx >= 0 && ctx.kind === 'remove') {
    const [gone] = run.deck.splice(idx, 1);
    toast(`✂ Removed <b>${esc(cardView(gone).name)}</b> from the deck.`);
  } else if (idx >= 0 && ctx.kind === 'upgrade') {
    run.deck[idx].up = true;
    run.upgrades++;
    toast(`⬆ Upgraded <b>${esc(cardView(run.deck[idx]).name)}</b>.`);
    playHeal();
  }
  checkAchievements();
  if (ctx.returnTo === 'shop') { S.screen = 'shop'; render(); }
  else persistToMap();
}

function applyEventChoice(choice) {
  const run = S.run;
  const fx = choice.fx;
  const notes = [];
  if (fx.gamble) {
    if (run.gold < fx.gamble) { toast('Not enough gold to bet.'); return; }
    run.gold -= fx.gamble;
    if (nextRandom(run) < 0.5) { run.gold += fx.gamble * 2 + 10; notes.push(`the gull pays out ${fx.gamble * 2 + 10} gold`); playCoin(); }
    else notes.push('the gull keeps your gold, smugly');
  }
  if (fx.gold) { run.gold = Math.max(0, run.gold + fx.gold); notes.push(`${fx.gold > 0 ? '+' : ''}${fx.gold} gold`); }
  if (fx.hp) { run.hp -= fx.hp; notes.push(`-${fx.hp} HP`); }
  if (fx.heal) { run.hp = Math.min(run.maxHp, run.hp + fx.heal); notes.push(`+${fx.heal} HP`); playHeal(); }
  if (fx.maxHp) {
    run.maxHp = Math.max(10, run.maxHp + fx.maxHp);
    if (fx.maxHp > 0) run.hp += fx.maxHp;
    run.hp = Math.min(run.hp, run.maxHp);
    notes.push(`${fx.maxHp > 0 ? '+' : ''}${fx.maxHp} Max HP`);
  }
  if (fx.card) {
    const [id] = draftCards(run, 1, fx.card === 'rare' ? 'rare' : null);
    run.deck.push(makeCardInstance(id));
    notes.push(`gained ${cardView({ id }).name}`);
  }
  if (fx.relic) {
    const relic = randomRelic(run);
    if (relic) { gainRelic(run, relic.id); notes.push(`relic: ${relic.name}`); }
  }
  if (fx.potion) {
    const potion = randomPotion(run);
    if (run.potions.length < 3) { run.potions.push(potion.id); notes.push(`potion: ${potion.name}`); }
    else { run.gold += 25; notes.push('potion belt full, +25 gold'); }
  }
  if (run.hp <= 0) { run.hp = 0; finishRun(false); return; }
  if (notes.length) toast(esc(notes.join(' · ')));
  checkAchievements();
  if (fx.remove || fx.upgrade) {
    S.pickContext = { kind: fx.remove ? 'remove' : 'upgrade', returnTo: 'map' };
    S.overlay = fx.remove ? 'pick-remove' : 'pick-upgrade';
    S.screen = 'map';
    render();
    return;
  }
  persistToMap();
}

function doPlayCard(handIndex, targetUid) {
  const { run, combat } = S;
  const inst = combat.hand[handIndex];
  if (!inst) return;
  const card = cardView(inst);
  const living = combat.enemies.filter((e) => e.hp > 0);
  if (card.needsTarget && living.length > 1 && !targetUid) {
    combat.selected = handIndex;
    playClick();
    render();
    return;
  }
  const result = playCard(run, combat, handIndex, targetUid || living[0]?.uid);
  if (!result.ok) { toast(result.reason === 'not enough energy' ? 'Not enough energy for that card.' : esc(result.reason)); return; }
  playCardNote(card.pitch);
  if (card.fx.dmg) playHit(card.fx.dmg >= 14);
  if (card.fx.block) playBlock();
  if (result.events.some((e) => e.type === 'toll')) {
    combat.justTolled = true;
    playBellToll();
    shake();
    toast('♪ <b>THE BELL TOLLS!</b>');
    setTimeout(() => { combat.justTolled = false; }, 750);
  }
  checkAchievements(result.events);
  if (run.hp <= 0) { finishRun(false); return; }
  if (combat.over) { render(); setTimeout(finishCombat, 650); return; }
  render();
}

function doUsePotion(index, targetUid) {
  const { run, combat } = S;
  const potion = POTION_BY_ID[run.potions[index]];
  if (!potion) return;
  const living = combat.enemies.filter((e) => e.hp > 0);
  if (potion.fx.dmg && !potion.fx.aoe && living.length > 1 && !targetUid) {
    S.potionPick = index;
    render();
    return;
  }
  S.potionPick = null;
  const result = usePotion(run, combat, index, targetUid || living[0]?.uid);
  if (!result.ok) return;
  playHeal();
  toast(`${esc(potion.glyph)} <b>${esc(potion.name)}</b> used.`);
  checkAchievements(result.events);
  if (combat.over) { render(); setTimeout(finishCombat, 650); return; }
  render();
}

function doEndTurn() {
  const { run, combat } = S;
  endTurn(run, combat);
  playClick();
  checkAchievements();
  if (run.hp <= 0 || (combat.over && !combat.won)) { render(); setTimeout(() => finishRun(false), 650); return; }
  if (combat.over) { render(); setTimeout(finishCombat, 650); return; }
  render();
}

const ACTIONS = {
  'start-run': (el) => {
    const seed = document.getElementById('seed-input')?.value || S.seedInput;
    startRun(el.dataset.hero, seed);
  },
  'continue-run': () => {
    const saved = loadRun();
    if (saved) { S.run = saved; S.recorded = false; toast('♪ Run resumed at the map.'); persistToMap(); }
  },
  'to-title': () => { S.screen = 'title'; S.run = null; S.hasSave = !!loadRun(); render(); },
  'enter-node': (el) => enterNode(el.dataset.id),
  'play-card': (el) => doPlayCard(Number(el.dataset.i)),
  'target-enemy': (el) => {
    if (S.potionPick !== null) doUsePotion(S.potionPick, el.dataset.id);
    else if (S.combat?.selected !== null && S.combat?.selected !== undefined) doPlayCard(S.combat.selected, el.dataset.id);
  },
  'potion': (el) => { if (S.screen === 'combat') doUsePotion(Number(el.dataset.i)); },
  'end-turn': () => doEndTurn(),
  'take-card': (el) => {
    const id = S.reward.cards[Number(el.dataset.i)];
    S.run.deck.push(makeCardInstance(id));
    toast(`♪ <b>${esc(cardView({ id }).name)}</b> (${cardView({ id }).pitch === 0 ? 'Low' : cardView({ id }).pitch === 1 ? 'Mid' : 'High'}) joins the deck.`);
    afterReward();
  },
  'skip-card': () => afterReward(),
  'leave-room': () => persistToMap(),
  'buy-card': (el) => {
    const i = Number(el.dataset.i);
    const item = S.shop.cards[i];
    if (S.run.gold < item.price || S.shop.sold.includes(`card${i}`)) return;
    S.run.gold -= item.price;
    S.shop.sold.push(`card${i}`);
    S.run.deck.push(makeCardInstance(item.id));
    playCoin();
    checkAchievements();
    render();
  },
  'buy-relic': () => {
    if (!S.shop.relic || S.run.gold < S.shop.relic.price) return;
    S.run.gold -= S.shop.relic.price;
    S.shop.sold.push('relic');
    gainRelic(S.run, S.shop.relic.id);
    toast(`♪ Relic: <b>${esc(RELIC_BY_ID[S.shop.relic.id].name)}</b>`);
    playCoin();
    checkAchievements();
    render();
  },
  'buy-potion': () => {
    if (S.run.gold < S.shop.potion.price || S.run.potions.length >= 3) return;
    S.run.gold -= S.shop.potion.price;
    S.shop.sold.push('potion');
    S.run.potions.push(S.shop.potion.id);
    playCoin();
    render();
  },
  'buy-remove': () => {
    if (S.run.gold < S.shop.removePrice) return;
    S.run.gold -= S.shop.removePrice;
    S.shop.sold.push('remove');
    S.pickContext = { kind: 'remove', returnTo: 'shop' };
    S.overlay = 'pick-remove';
    render();
  },
  'rest-heal': () => {
    const amt = Math.round(S.run.maxHp * 0.3) + S.restBonus;
    S.run.hp = Math.min(S.run.maxHp, S.run.hp + amt);
    toast(`♥ Rested: +${amt} HP.`);
    playHeal();
    persistToMap();
  },
  'rest-upgrade': () => {
    S.pickContext = { kind: 'upgrade', returnTo: 'map' };
    S.overlay = 'pick-upgrade';
    render();
  },
  'event-choice': (el) => applyEventChoice(S.event.choices[Number(el.dataset.i)]),
  'pick-card': (el) => resolvePick(Number(el.dataset.uid)),
  'open-deck': () => { if (S.run) { S.overlay = 'deck'; render(); } },
  'open-help': () => { S.overlay = 'help'; render(); },
  'open-achievements': () => { S.overlay = 'achievements'; render(); },
  'open-history': () => { S.overlay = 'history'; render(); },
  'open-settings': () => { S.overlay = 'settings'; render(); },
  'close-overlay': () => { S.overlay = null; S.pickContext = null; render(); },
  'overlay-backdrop': (el, event) => {
    if (event.target === el) { S.overlay = null; S.pickContext = null; render(); }
  },
  'toggle-sound': () => {
    S.meta.settings.sound = !S.meta.settings.sound;
    setSoundEnabled(S.meta.settings.sound);
    saveMeta(S.meta);
    render();
  },
  'toggle-shake': () => { S.meta.settings.shake = !S.meta.settings.shake; saveMeta(S.meta); render(); },
  'abandon-run': () => {
    clearSavedRun();
    S.hasSave = false;
    S.run = null;
    S.combat = null;
    S.overlay = null;
    S.screen = 'title';
    render();
  },
};

document.addEventListener('click', (event) => {
  const el = event.target.closest('[data-act]');
  if (!el || el.disabled) return;
  const action = ACTIONS[el.dataset.act];
  if (action) action(el, event);
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    if (S.overlay) { S.overlay = null; S.pickContext = null; render(); }
    else if (S.combat) { S.combat.selected = null; S.potionPick = null; render(); }
    return;
  }
  if (S.overlay || S.screen !== 'combat' || !S.combat) {
    if ((event.key === 'd' || event.key === 'D') && S.run && !S.overlay) { S.overlay = 'deck'; render(); }
    return;
  }
  if (event.key >= '1' && event.key <= '9') {
    const idx = Number(event.key) - 1;
    if (S.combat.hand[idx]) doPlayCard(idx);
  } else if (event.key === ' ' || event.key === 'Enter') {
    event.preventDefault();
    doEndTurn();
  } else if (event.key === 'd' || event.key === 'D') {
    S.overlay = 'deck';
    render();
  }
});

/* ---------- screenshot staging (?shot=cover|map|reward|title) ----------
   Real game states built through the same engine, arranged so the cover
   shows the whole loop at a glance: hand, energy, intents, bell meter. */
function stageShot(name, seed) {
  const run = newRun('mara', seed || 'drowned-bell-cover');
  run.act = 2;
  run.gold = 187;
  run.tolls = 9;
  run.hp = 54;
  // v2 consistency: Mara's hero-screen max is 72 and none of the staged
  // relics grant Max HP, so the staged max stays 72 (v1 showed 54/84).
  run.maxHp = 72;
  for (const id of ['pocket-bell', 'divers-lamp', 'echo-shell', 'salt-cake', 'tuning-fork']) gainRelic(run, id);
  run.potions = ['fire-flask', 'storm-draught', 'iron-tonic'];
  const extraDeck = ['resonant-blade', 'crescendo', 'barnacle-shell', 'siren-note', 'tide-slap',
    'bell-foundry', 'whirlpool', 'fog-step', 'double-knell', 'lantern-oil', 'choir-hum', 'gull-strike'];
  for (const id of extraDeck) run.deck.push(makeCardInstance(id));
  run.deck[3].up = true;
  S.run = run;
  S.recorded = true;

  if (name === 'map') {
    const map = run.maps[1];
    // Walk real edges so the taken road and the glowing choices agree.
    const path = [map.rows[0][1] || map.rows[0][0]];
    for (let step = 0; step < 3; step++) {
      const here = map.nodes.find((n) => n.id === path[path.length - 1]);
      path.push(here.next[Math.min(1, here.next.length - 1)]);
    }
    run.visited = path;
    run.pos = path[path.length - 1];
    S.screen = 'map';
  } else if (name === 'reward') {
    S.reward = {
      kind: 'elite', gold: 64,
      cards: ['the-ninth-bell', 'resonant-blade', 'plague-lantern'],
      relic: RELIC_BY_ID['resonance-stone'], potion: POTION_BY_ID['bell-oil'], advanceAct: false,
    };
    S.screen = 'reward';
  } else if (name === 'title') {
    S.run = null;
    S.screen = 'title';
  } else { // cover: mid-combat, one High note from a Toll
    const combat = createCombat(run, 'elite', 4);
    combat.enemies = combat.enemies.slice(0, 2);
    if (combat.enemies.length < 2) combat.enemies.push({ ...combat.enemies[0], uid: 'staged-minion' });
    const [elite, minion] = combat.enemies;
    Object.assign(elite, { defId: 'organist-ghost', name: 'The Organist', shape: 'wisp', hue: 255, kind: 'elite', hp: 61, maxHp: 86, poison: 3, vuln: 1, moveIdx: 2 });
    if (minion) Object.assign(minion, { defId: 'pipe-serpent', name: 'Pipe Serpent', shape: 'serpent', hue: 150, kind: 'normal', hp: 38, maxHp: 56, block: 6, moveIdx: 0 });
    // v2 consistency (the v1 cover contradicted itself): the log says Tide
    // Slap (Low, cost 1) and Resonant Blade (Mid, cost 1, draws 1) were
    // PLAYED this turn, so neither is still in hand, energy is 3−2 = 1/3,
    // the hand is 5−2+1 = 4 cards, Block is 0 (neither played card grants
    // any; Strength 1 persists from earlier), and hand+draw+discard = the
    // 22-card deck. The two High cards that cost ≤1 glow as Toll ringers;
    // Crescendo+ (High, cost 2) is visibly unaffordable at 1 energy.
    combat.hand = ['crescendo', 'barnacle-shell', 'siren-note', 'gull-strike']
      .map((id) => makeCardInstance(id));
    combat.hand[0].up = true;
    combat.drawPile = run.deck.slice(0, 11);
    combat.discard = [makeCardInstance('tide-slap'), makeCardInstance('resonant-blade'),
      ...run.deck.slice(11, 16)];
    combat.energy = 1;
    combat.block = 0;
    combat.str = 1;
    combat.turn = 4;
    combat.seq = [0, 1]; // Low → Mid played; a High card rings the bell
    combat.log = [
      { text: 'You play <b>Tide Slap</b> (Low), 8 dmg.', cls: 'pitch-line log-low' },
      { text: 'You play <b>Resonant Blade</b> (Mid), draw 1.', cls: 'pitch-line log-mid' },
      { text: '♪ One <b>High</b> note rings the bell! (1 energy left)', cls: 'toll-line' },
    ];
    S.combat = combat;
    S.screen = 'combat';
  }
  render();
}

const params = new URLSearchParams(location.search);
if (params.has('shot')) stageShot(params.get('shot'), params.get('seed'));
else render();
