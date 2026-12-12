// engine-run.js — seeded RNG, the 3-act branching map, run creation,
// rewards, shop stock and save/continue. Pure logic: no DOM, testable in Node.
import { POOL_CARDS } from './catalog-cards.js';
import { HERO_BY_ID, RELICS, RELIC_BY_ID, POTIONS, EVENTS } from './catalog-world.js';

export function hashSeed(text) {
  let h = 2166136261;
  for (const ch of String(text)) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

/** mulberry32 step; the state lives inside the run so saves resume exactly. */
export function nextRandom(run) {
  run.rng = (run.rng + 0x6d2b79f5) >>> 0;
  let t = run.rng;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
export const randInt = (run, lo, hi) => lo + Math.floor(nextRandom(run) * (hi - lo + 1));
export const pick = (run, arr) => arr[Math.floor(nextRandom(run) * arr.length)];
export function shuffle(run, arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(nextRandom(run) * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

let uidCounter = 1;
export const makeCardInstance = (id, up = false) => ({ id, up, uid: uidCounter++ });

const NODE_WEIGHTS = [
  ['battle', 46], ['event', 16], ['elite', 12], ['shop', 9], ['rest', 9], ['treasure', 8],
];
function rollNodeType(run, row) {
  if (row === 0) return 'battle';
  if (row === 7) return nextRandom(run) < 0.72 ? 'rest' : 'shop'; // breather before the boss
  if (row === 3) return nextRandom(run) < 0.55 ? 'treasure' : 'event';
  let total = NODE_WEIGHTS.reduce((s, [, w]) => s + w, 0);
  let roll = nextRandom(run) * total;
  for (const [type, w] of NODE_WEIGHTS) { roll -= w; if (roll <= 0) return type; }
  return 'battle';
}

/** One act: 9 branching floors of rooms plus the boss at the top. */
export function generateActMap(run, act) {
  const rows = [];
  const nodes = [];
  for (let row = 0; row < 9; row++) {
    const count = row === 0 ? 3 : randInt(run, 3, 4);
    const slots = shuffle(run, [0, 1, 2, 3, 4]).slice(0, count).sort((a, b) => a - b);
    const rowNodes = slots.map((slot, i) => {
      const node = {
        id: `a${act}r${row}n${i}`, act, row, slot,
        x: 0.08 + slot * 0.21 + (nextRandom(run) - 0.5) * 0.03,
        y: row / 9,
        type: rollNodeType(run, row), next: [],
      };
      nodes.push(node);
      return node;
    });
    rows.push(rowNodes);
  }
  const boss = { id: `a${act}boss`, act, row: 9, slot: 2, x: 0.5, y: 1, type: 'boss', next: [] };
  nodes.push(boss);
  rows.push([boss]);
  for (let row = 0; row < 9; row++) {
    const here = rows[row];
    const above = rows[row + 1];
    for (const node of here) {
      const sorted = [...above].sort((a, b) => Math.abs(a.slot - node.slot) - Math.abs(b.slot - node.slot));
      node.next = [sorted[0].id];
      if (sorted[1] && nextRandom(run) < 0.62 && Math.abs(sorted[1].slot - node.slot) <= 2) node.next.push(sorted[1].id);
    }
    // No orphan rooms: every room above must be reachable from below.
    for (const target of above) {
      if (!here.some((n) => n.next.includes(target.id))) {
        const nearest = [...here].sort((a, b) => Math.abs(a.slot - target.slot) - Math.abs(b.slot - target.slot))[0];
        nearest.next.push(target.id);
      }
    }
  }
  return { act, rows: rows.map((r) => r.map((n) => n.id)), nodes };
}

export function mapNode(run, act, id) {
  return run.maps[act - 1].nodes.find((n) => n.id === id) || null;
}
export function reachableNodes(run) {
  const map = run.maps[run.act - 1];
  if (!run.pos) return map.rows[0];
  const here = mapNode(run, run.act, run.pos);
  return here ? here.next : [];
}

export function newRun(heroId, seedText) {
  const hero = HERO_BY_ID[heroId];
  const seed = seedText && String(seedText).trim() ? String(seedText).trim() : `bell-${Date.now().toString(36)}`;
  const run = {
    version: 1, seed, rng: hashSeed(seed), heroId,
    hp: hero.hp, maxHp: hero.hp, gold: 99,
    deck: hero.deck.map((id) => makeCardInstance(id)),
    relics: [], potions: ['fire-flask'],
    act: 1, maps: [], pos: null, visited: [],
    tolls: 0, kills: 0, elites: 0, bosses: 0, upgrades: 0, combats: 0,
    score: 0, screen: 'map', pending: null, startedAt: Date.now(),
  };
  run.maps = [generateActMap(run, 1), generateActMap(run, 2), generateActMap(run, 3)];
  return run;
}

export function totalMapRooms(run) {
  return run.maps.reduce((s, m) => s + m.nodes.length, 0);
}

/** Sum of a relic hook across everything the hero carries. */
export function relicAmt(run, hook) {
  let total = 0;
  for (const id of run.relics) {
    const relic = RELIC_BY_ID[id];
    if (!relic) continue;
    if (relic.hook === hook) total += relic.amt;
    if (relic.hook === 'heart' && (hook === 'turnEnergy' || hook === 'tollHeal')) total += hook === 'turnEnergy' ? 1 : 4;
  }
  return total;
}

export function gainRelic(run, relicId) {
  if (run.relics.includes(relicId)) return null;
  run.relics.push(relicId);
  const relic = RELIC_BY_ID[relicId];
  if (relic.hook === 'maxHp') { run.maxHp += relic.amt; run.hp += relic.amt; }
  if (relic.hook === 'goldNow') run.gold += relic.amt;
  return relic;
}
export function randomRelic(run) {
  const fresh = RELICS.filter((r) => !run.relics.includes(r.id));
  return fresh.length ? pick(run, fresh) : null;
}
export const randomPotion = (run) => pick(run, POTIONS);
export const randomEvent = (run) => pick(run, EVENTS);

/** Weighted card draft: commons early, rares as the tower deepens. */
export function draftCards(run, count, forceRarity = null) {
  const rareChance = 0.04 + run.act * 0.025;
  const uncommonChance = 0.3 + run.act * 0.03;
  const chosen = [];
  let guard = 0;
  while (chosen.length < count && guard++ < 200) {
    let rarity = forceRarity;
    if (!rarity) {
      const roll = nextRandom(run);
      rarity = roll < rareChance ? 'rare' : roll < rareChance + uncommonChance ? 'uncommon' : 'common';
    }
    const pool = POOL_CARDS.filter((c) => c.rarity === rarity && !chosen.includes(c.id));
    if (pool.length) chosen.push(pick(run, pool).id);
  }
  return chosen;
}

export function combatReward(run, kind) {
  const goldBase = kind === 'boss' ? randInt(run, 80, 110) : kind === 'elite' ? randInt(run, 45, 70) : randInt(run, 14, 30);
  const gold = Math.round(goldBase * (1 + relicAmt(run, 'goldPct') / 100));
  return {
    kind, gold,
    cards: draftCards(run, 3 + relicAmt(run, 'rewardPlus')),
    relic: kind === 'battle' ? null : randomRelic(run),
    potion: nextRandom(run) < 0.34 ? randomPotion(run) : null,
  };
}

export function shopStock(run) {
  const discount = 1 - relicAmt(run, 'shopPct') / 100;
  const price = (base) => Math.max(1, Math.round(base * discount));
  return {
    cards: draftCards(run, 4).map((id) => {
      const rarity = POOL_CARDS.find((c) => c.id === id).rarity;
      return { id, price: price(rarity === 'rare' ? 150 : rarity === 'uncommon' ? 85 : 50) };
    }),
    relic: (() => { const r = randomRelic(run); return r ? { id: r.id, price: price(160) } : null; })(),
    potion: { id: randomPotion(run).id, price: price(45) },
    removePrice: relicAmt(run, 'freeRemove') ? 0 : price(75),
    sold: [],
  };
}

/** Score: the run judged in one number, Tolls front and centre. */
export function computeScore(run, won) {
  return run.tolls * 25 + run.kills * 10 + run.elites * 60 + run.bosses * 200
    + run.gold + run.deck.length * 5 + run.relics.length * 40 + (won ? 1000 + run.hp * 5 : 0);
}

// ---- persistence (guarded so the engine also runs under Node) ----
const SAVE_KEY = 'drowned-bell-run-v1';
const META_KEY = 'drowned-bell-meta-v1';
function storage() {
  try { return typeof localStorage !== 'undefined' ? localStorage : null; } catch { return null; }
}
export function saveRun(run) {
  const s = storage();
  if (s && run) s.setItem(SAVE_KEY, JSON.stringify(run));
}
export function loadRun() {
  const s = storage();
  if (!s) return null;
  try {
    const run = JSON.parse(s.getItem(SAVE_KEY) || 'null');
    return run && run.version === 1 && run.maps?.length === 3 ? run : null;
  } catch { return null; }
}
export function clearSavedRun() {
  const s = storage();
  if (s) s.removeItem(SAVE_KEY);
}
export function loadMeta() {
  const s = storage();
  const fallback = { achievements: {}, history: [], settings: { sound: true, shake: true }, heroesPlayed: [] };
  if (!s) return fallback;
  try { return { ...fallback, ...(JSON.parse(s.getItem(META_KEY) || '{}')) }; } catch { return fallback; }
}
export function saveMeta(meta) {
  const s = storage();
  if (s) s.setItem(META_KEY, JSON.stringify(meta));
}
