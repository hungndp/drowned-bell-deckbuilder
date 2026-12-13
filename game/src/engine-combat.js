// engine-combat.js — turn-based card combat and the pitch-sequence Toll.
// Play three cards whose pitches rise (Low→Mid→High) or fall (High→Mid→Low)
// in one turn and the Drowned Bell rings: each hero's Toll is different.
// Pure logic over plain state; the renderer only displays what happens here.
import { cardView, PITCH_NAMES } from './catalog-cards.js';
import { ENEMIES, ENEMY_BY_ID, POTION_BY_ID } from './catalog-world.js';
import { nextRandom, randInt, pick, shuffle, relicAmt } from './engine-run.js';

let floaterId = 1;

export function spawnEncounter(run, kind, row = 0) {
  const inAct = ENEMIES.filter((e) => e.act === run.act);
  let defs;
  if (kind === 'boss') defs = inAct.filter((e) => e.kind === 'boss');
  else if (kind === 'elite') {
    defs = [pick(run, inAct.filter((e) => e.kind === 'elite'))];
    if (run.act >= 2 && nextRandom(run) < 0.4) defs.push(pick(run, inAct.filter((e) => e.kind === 'normal')));
  } else {
    const normals = inAct.filter((e) => e.kind === 'normal');
    const count = row <= 3 ? randInt(run, 1, 2)
      : run.act === 3 && nextRandom(run) < 0.35 ? 3 : 2;
    defs = Array.from({ length: count }, () => pick(run, normals));
  }
  return defs.map((def, i) => {
    const hp = Math.round(def.hp * (1 + row * 0.02) * (0.92 + nextRandom(run) * 0.16));
    return {
      uid: `${def.id}-${i}-${Math.floor(nextRandom(run) * 1e6)}`,
      defId: def.id, name: def.name, shape: def.shape, hue: def.hue, kind: def.kind,
      hp, maxHp: hp, block: 0, str: 0, poison: 0, weak: 0, vuln: 0, moveIdx: 0,
    };
  });
}

export function intentFor(enemy) {
  const def = ENEMY_BY_ID[enemy.defId];
  const [kind, value] = def.pattern[enemy.moveIdx % def.pattern.length];
  const strBonus = enemy.str;
  if (kind === 'atk') return { kind, value: value + strBonus, label: `ATTACK ${value + strBonus}` };
  if (kind === 'atk2') return { kind, value: value + strBonus, hits: 2, label: `ATTACK ${value + strBonus} ×2` };
  if (kind === 'block') return { kind, value, label: `BLOCK ${value}` };
  if (kind === 'buff') return { kind, value, label: `BUFF +${value} STR` };
  if (kind === 'hex') return { kind, value, label: `HEX: ${value === 'weak' ? 'Weak' : 'Vulnerable'}` };
  if (kind === 'poison') return { kind, value, label: `POISON ${value}` };
  if (kind === 'heal') return { kind, value, label: `MEND ${value}` };
  return { kind, value, label: kind.toUpperCase() };
}

function log(combat, text, cls = '') {
  combat.log.push({ text, cls });
  if (combat.log.length > 40) combat.log.shift();
}
function floater(combat, side, text, color) {
  combat.floaters.push({ id: floaterId++, side, text, color });
}

export function drawCards(run, combat, count) {
  for (let i = 0; i < count; i++) {
    if (!combat.drawPile.length) {
      if (!combat.discard.length) return;
      combat.drawPile = shuffle(run, combat.discard);
      combat.discard = [];
      log(combat, 'Discard shuffled back into the deck.');
    }
    combat.hand.push(combat.drawPile.pop());
  }
}

export function createCombat(run, kind, row = 0) {
  const combat = {
    kind, turn: 1, energy: 3, maxEnergy: 3,
    hand: [], drawPile: shuffle(run, run.deck), discard: [], exhausted: [], powers: [],
    enemies: spawnEncounter(run, kind, row),
    block: relicAmt(run, 'combatBlock'), str: relicAmt(run, 'combatStr'),
    weak: 0, vuln: 0, poison: 0,
    seq: [], tollsThisCombat: 0, cardsPlayed: 0, damageTaken: 0,
    log: [], floaters: [], over: false, won: false, selected: null,
  };
  const openingPoison = relicAmt(run, 'combatPoison');
  const openingVuln = relicAmt(run, 'combatVuln');
  for (const enemy of combat.enemies) { enemy.poison += openingPoison; enemy.vuln += openingVuln; }
  combat.energy += relicAmt(run, 'firstEnergy');
  drawCards(run, combat, 5 + relicAmt(run, 'firstDraw'));
  log(combat, kind === 'boss' ? 'The boss stirs. Read its intent, plan the sequence.'
    : kind === 'elite' ? 'An elite blocks the way — rich rewards, real teeth.'
      : 'Enemies ahead. Their intent chips show the next move.');
  return combat;
}

function damageEnemy(run, combat, enemy, amount, events) {
  if (enemy.hp <= 0 || amount <= 0) return 0;
  let dmg = amount;
  if (enemy.vuln > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(enemy.block, dmg);
  enemy.block -= blocked;
  const dealt = dmg - blocked;
  enemy.hp -= dealt;
  floater(combat, enemy.uid, dealt > 0 ? `-${dealt}` : 'BLOCKED', dealt > 0 ? '#ff8a7a' : '#9fc3bd');
  if (enemy.hp <= 0) {
    enemy.hp = 0;
    run.kills++;
    log(combat, `<b>${enemy.name}</b> sinks, still humming.`);
    events.push({ type: 'kill', enemy: enemy.uid });
  }
  return dealt;
}

function damageHero(run, combat, amount, sourceName) {
  if (amount <= 0 || run.hp <= 0) return;
  let dmg = amount;
  if (combat.vuln > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(combat.block, dmg);
  combat.block -= blocked;
  const dealt = dmg - blocked;
  run.hp -= dealt;
  combat.damageTaken += dealt;
  floater(combat, 'hero', dealt > 0 ? `-${dealt}` : 'BLOCKED', dealt > 0 ? '#ff6b5e' : '#6fc3ff');
  log(combat, dealt > 0
    ? `<b>${sourceName}</b> hits you for <b>${dealt}</b>${blocked ? ` (${blocked} blocked)` : ''}.`
    : `<b>${sourceName}</b> breaks against your Block.`);
  if (run.hp <= 0) { run.hp = 0; combat.over = true; combat.won = false; }
}

function livingEnemies(combat) { return combat.enemies.filter((e) => e.hp > 0); }

function checkWin(combat) {
  if (!combat.over && livingEnemies(combat).length === 0) { combat.over = true; combat.won = true; }
}

/** Apply an effect table (card or potion) — one interpreter for everything. */
export function applyEffects(run, combat, fx, targetUid, events, sourceName) {
  const targets = fx.aoe ? livingEnemies(combat)
    : livingEnemies(combat).filter((e) => e.uid === targetUid);
  const fallback = targets.length ? targets : livingEnemies(combat).slice(0, 1);
  let biggestHit = 0;
  if (fx.dmg) {
    for (const enemy of fallback) {
      for (let hit = 0; hit < (fx.hits || 1); hit++) {
        biggestHit = Math.max(biggestHit, damageEnemy(run, combat, enemy, fx.dmg + combat.str, events));
      }
    }
  }
  if (fx.poison) for (const e of fallback) e.poison += fx.poison + relicAmt(run, 'poisonPlus');
  if (fx.weak) for (const e of fallback) e.weak += fx.weak;
  if (fx.vuln) for (const e of fallback) e.vuln += fx.vuln;
  if (fx.block) { combat.block += fx.block; floater(combat, 'hero', `+${fx.block} Block`, '#6fc3ff'); }
  if (fx.str) { combat.str += fx.str; floater(combat, 'hero', `+${fx.str} STR`, '#c39bff'); }
  if (fx.draw) drawCards(run, combat, fx.draw);
  if (fx.energy) combat.energy += fx.energy;
  if (fx.heal) { run.hp = Math.min(run.maxHp, run.hp + fx.heal); floater(combat, 'hero', `+${fx.heal} HP`, '#6fe3a5'); }
  if (fx.gold) { run.gold += fx.gold; floater(combat, 'hero', `+${fx.gold} gold`, '#e8b64c'); }
  if (fx.loseHp) { run.hp -= fx.loseHp; combat.damageTaken += fx.loseHp; if (run.hp <= 0) { run.hp = 0; combat.over = true; } }
  if (fx.pwr) combat.powers.push({ kind: fx.pwr[0], amt: fx.pwr[1], name: sourceName });
  events.push({ type: 'effects', biggestHit });
  checkWin(combat);
}

/** The signature: a rising or falling pitch trio rings the Drowned Bell. */
export function isTollSequence(seq) {
  if (seq.length < 3) return false;
  const [a, b, c] = seq.slice(-3);
  return (a < b && b < c) || (a > b && b > c);
}

function ringTheBell(run, combat, events) {
  run.tolls++;
  combat.tollsThisCombat++;
  const powerBonus = combat.powers.filter((p) => p.kind === 'toll').reduce((s, p) => s + p.amt, 0);
  const tollDamage = relicAmt(run, 'tollDamage') + powerBonus;
  const tollBlock = relicAmt(run, 'tollBlock') + powerBonus;
  const notes = combat.seq.slice(-3).map((p) => PITCH_NAMES[p]).join(' → ');
  log(combat, `♪ THE BELL TOLLS (${notes})!`, 'toll-line');
  floater(combat, 'hero', '♪ TOLL!', '#e8b64c');
  if (run.heroId === 'mara') {
    for (const e of livingEnemies(combat)) damageEnemy(run, combat, e, 8 + tollDamage, events);
    combat.block += 6 + tollBlock;
  } else if (run.heroId === 'ivo') {
    combat.block += 10 + tollBlock;
    combat.str += 1;
    if (tollDamage) for (const e of livingEnemies(combat)) damageEnemy(run, combat, e, tollDamage, events);
  } else {
    for (const e of livingEnemies(combat)) e.poison += 4;
    if (tollDamage) for (const e of livingEnemies(combat)) damageEnemy(run, combat, e, tollDamage, events);
    combat.block += tollBlock;
    drawCards(run, combat, 2);
  }
  const heal = relicAmt(run, 'tollHeal');
  if (heal) run.hp = Math.min(run.maxHp, run.hp + heal);
  const extraDraw = relicAmt(run, 'tollDraw');
  if (extraDraw) drawCards(run, combat, extraDraw);
  combat.seq = [];
  events.push({ type: 'toll', notes });
  checkWin(combat);
}

export function playCard(run, combat, handIndex, targetUid) {
  const events = [];
  combat.floaters = [];
  if (combat.over) return { ok: false, reason: 'combat over', events };
  const inst = combat.hand[handIndex];
  if (!inst) return { ok: false, reason: 'no such card', events };
  const card = cardView(inst);
  if (card.cost > combat.energy) return { ok: false, reason: 'not enough energy', events };
  combat.energy -= card.cost;
  combat.hand.splice(handIndex, 1);
  combat.cardsPlayed++;
  combat.selected = null;
  // v2: pitch class so the log shows a coloured note icon per pitch played.
  log(combat, `You play <b>${card.name}</b> (${PITCH_NAMES[card.pitch]}).`, `pitch-line log-${PITCH_NAMES[card.pitch].toLowerCase()}`);
  const fx = combat.weak > 0 && card.fx.dmg
    ? { ...card.fx, dmg: Math.floor(card.fx.dmg * 0.75) } : card.fx;
  applyEffects(run, combat, fx, targetUid, events, card.name);
  if (card.type === 'P' || card.fx.exhaust) combat.exhausted.push(inst);
  else combat.discard.push(inst);
  combat.seq.push(card.pitch);
  events.push({ type: 'card', pitch: card.pitch, name: card.name });
  if (!combat.over && isTollSequence(combat.seq)) ringTheBell(run, combat, events);
  checkWin(combat);
  return { ok: true, events };
}

export function usePotion(run, combat, potionIndex, targetUid) {
  const events = [];
  combat.floaters = [];
  const potionId = run.potions[potionIndex];
  if (!potionId || combat.over) return { ok: false, events };
  const potion = POTION_BY_ID[potionId];
  run.potions.splice(potionIndex, 1);
  log(combat, `You quaff <b>${potion.name}</b>.`);
  applyEffects(run, combat, potion.fx, targetUid, events, potion.name);
  events.push({ type: 'potion', name: potion.name });
  return { ok: true, events };
}

/** End the hero turn: enemies act on their telegraphed intents, then a fresh hand. */
export function endTurn(run, combat) {
  const events = [];
  combat.floaters = [];
  if (combat.over) return { ok: false, events };
  combat.discard.push(...combat.hand);
  combat.hand = [];
  combat.selected = null;
  combat.seq = [];
  for (const enemy of livingEnemies(combat)) {
    if (enemy.poison > 0) {
      enemy.hp -= enemy.poison;
      floater(combat, enemy.uid, `☠ -${enemy.poison}`, '#6fe3a5');
      log(combat, `Poison gnaws <b>${enemy.name}</b> for ${enemy.poison}.`);
      enemy.poison = Math.max(0, enemy.poison - 1);
      if (enemy.hp <= 0) { enemy.hp = 0; run.kills++; log(combat, `<b>${enemy.name}</b> dissolves into green light.`); continue; }
    }
    enemy.block = 0;
    const intent = intentFor(enemy);
    enemy.moveIdx++;
    if (intent.kind === 'atk' || intent.kind === 'atk2') {
      const perHit = enemy.weak > 0 ? Math.floor(intent.value * 0.75) : intent.value;
      for (let hit = 0; hit < (intent.hits || 1); hit++) damageHero(run, combat, perHit, enemy.name);
    } else if (intent.kind === 'block') {
      enemy.block += intent.value;
      log(combat, `<b>${enemy.name}</b> braces (+${intent.value} Block).`);
    } else if (intent.kind === 'buff') {
      enemy.str += intent.value;
      log(combat, `<b>${enemy.name}</b> swells with strength (+${intent.value}).`);
    } else if (intent.kind === 'hex') {
      if (intent.value === 'weak') combat.weak += Math.max(1, 2 - relicAmt(run, 'weakResist'));
      else combat.vuln += 2;
      log(combat, `<b>${enemy.name}</b> hexes you: ${intent.value === 'weak' ? 'Weak' : 'Vulnerable'}.`);
    } else if (intent.kind === 'poison') {
      combat.poison += intent.value;
      log(combat, `<b>${enemy.name}</b> coats you in venom (${intent.value} Poison).`);
    } else if (intent.kind === 'heal') {
      enemy.hp = Math.min(enemy.maxHp, enemy.hp + intent.value);
      log(combat, `<b>${enemy.name}</b> mends itself for ${intent.value}.`);
    }
    if (enemy.weak > 0) enemy.weak--;
    if (enemy.vuln > 0) enemy.vuln--;
    if (combat.over) break;
  }
  checkWin(combat);
  if (combat.over) return { ok: true, events };
  // A new hero turn begins.
  combat.turn++;
  if (combat.poison > 0) {
    run.hp -= combat.poison;
    combat.damageTaken += combat.poison;
    log(combat, `Venom burns you for ${combat.poison}.`);
    combat.poison = Math.max(0, combat.poison - 1);
    if (run.hp <= 0) { run.hp = 0; combat.over = true; combat.won = false; return { ok: true, events }; }
  }
  combat.block = relicAmt(run, 'keepBlock') ? Math.floor(combat.block / 2) : 0;
  combat.energy = combat.maxEnergy + relicAmt(run, 'turnEnergy');
  if (combat.weak > 0) combat.weak--;
  if (combat.vuln > 0) combat.vuln--;
  let extraDraw = relicAmt(run, 'turnDraw');
  for (const power of combat.powers) {
    if (power.kind === 'str') combat.str += power.amt;
    else if (power.kind === 'block') combat.block += power.amt;
    else if (power.kind === 'energy') combat.energy += power.amt;
    else if (power.kind === 'draw') extraDraw += power.amt;
    else if (power.kind === 'poison') for (const e of livingEnemies(combat)) e.poison += power.amt;
  }
  drawCards(run, combat, 5 + extraDraw);
  events.push({ type: 'newTurn', turn: combat.turn });
  return { ok: true, events };
}

/** Weak heroes deal 25% less: applied by scaling a card's damage before play. */
export function effectiveCard(run, combat, inst) {
  const card = cardView(inst);
  if (combat && combat.weak > 0 && card.fx.dmg) {
    card.fx = { ...card.fx, dmg: Math.floor(card.fx.dmg * 0.75) };
  }
  return card;
}
