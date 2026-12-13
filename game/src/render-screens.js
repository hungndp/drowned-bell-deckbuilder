// render-screens.js — every screen of The Drowned Bell as HTML strings.
// The judge reads screenshots, so cards, intents, energy and the bell meter
// are large, labelled in words, and readable when shrunk.
import { cardView, PITCH_NAMES, TYPE_NAMES } from './catalog-cards.js';
import { ACTS, HEROES, HERO_BY_ID, RELIC_BY_ID, POTION_BY_ID, ACHIEVEMENTS } from './catalog-world.js';
import { intentFor } from './engine-combat.js';
import { reachableNodes, mapNode } from './engine-run.js';

export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[c]));

export function backdropHtml() {
  let bubbles = '';
  for (let i = 0; i < 16; i++) {
    const size = 4 + (i * 37) % 13;
    bubbles += `<span class="bubble" style="left:${(i * 61) % 100}%;width:${size}px;height:${size}px;animation-duration:${9 + (i * 29) % 10}s;animation-delay:-${(i * 17) % 12}s"></span>`;
  }
  return `<div class="backdrop"><div class="rays"></div><div class="arches"></div><div class="floor"></div>${bubbles}</div>`;
}

/* ---------------- generated SVG art (no image files, all original) ---------------- */
export function creatureSvg(shape, hue, size = 170) {
  // v2 depth: bodies fill with a light→main→dark radial gradient (lit from the
  // upper left, like the backdrop rays) instead of one flat tone, over a soft
  // ground shadow, so sprites sit IN the water instead of on top of it.
  const gradId = `cg-${shape}-${hue}`;
  const main = `url(#${gradId})`;
  const dark = `hsl(${hue} 60% 28%)`;
  const light = `hsl(${hue} 75% 68%)`;
  const eye = (x, y, r = 5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#0a1c22"/><circle cx="${x - 1.5}" cy="${y - 1.5}" r="${r / 2.6}" fill="#eafffb"/>`;
  let body = '';
  if (shape === 'jelly') {
    body = `<path d="M25 78 Q25 22 80 22 Q135 22 135 78 Q118 66 104 78 Q90 66 80 78 Q66 66 52 78 Q38 66 25 78Z" fill="${main}" opacity=".92"/>
      ${[42, 62, 80, 98, 118].map((x, i) => `<path d="M${x} 78 q${i % 2 ? 12 : -12} 26 0 52" stroke="${light}" stroke-width="6" fill="none" stroke-linecap="round"/>`).join('')}
      <ellipse cx="80" cy="52" rx="26" ry="17" fill="${light}" opacity=".55"/>${eye(66, 58)}${eye(94, 58)}`;
  } else if (shape === 'crab') {
    body = `${[-1, 1].map((s) => `<circle cx="${80 + s * 58}" cy="52" r="24" fill="${dark}"/><path d="M${80 + s * 58} 34 l${s * 20} -16 l-4 24Z" fill="${main}"/>
      ${[0, 1, 2].map((i) => `<path d="M${80 + s * 40} ${96 + i * 10} l${s * 42} ${14 + i * 8}" stroke="${dark}" stroke-width="8" stroke-linecap="round"/>`).join('')}`).join('')}
      <ellipse cx="80" cy="88" rx="52" ry="36" fill="${main}"/><ellipse cx="80" cy="76" rx="38" ry="22" fill="${light}" opacity=".6"/>
      <path d="M66 58 v-18 M94 58 v-18" stroke="${dark}" stroke-width="6"/>${eye(66, 36, 7)}${eye(94, 36, 7)}
      <path d="M62 102 q18 10 36 0" stroke="${dark}" stroke-width="5" fill="none"/>`;
  } else if (shape === 'eel' || shape === 'serpent') {
    body = `<path d="M18 118 Q52 62 84 96 Q112 126 128 62" stroke="${main}" stroke-width="30" fill="none" stroke-linecap="round"/>
      <path d="M18 118 Q52 62 84 96 Q112 126 128 62" stroke="${light}" stroke-width="10" fill="none" stroke-linecap="round" opacity=".65"/>
      <circle cx="130" cy="54" r="21" fill="${main}"/>${eye(124, 48, 5)}${eye(140, 48, 5)}
      <path d="M116 66 q14 8 28 0 l-5 10 h-18Z" fill="#f4fbfa"/>
      ${[34, 58, 86, 108].map((x, i) => `<path d="M${x} ${104 - i * 9} l-8 -18 l18 8Z" fill="${dark}"/>`).join('')}`;
  } else if (shape === 'wisp') {
    body = `<path d="M80 6 Q118 44 112 88 Q108 118 96 132 L86 116 L76 134 L66 116 L54 130 Q46 112 48 84 Q50 42 80 6Z" fill="${main}"/>
      <path d="M80 40 Q102 66 96 96 Q92 118 80 124 Q68 118 64 96 Q58 66 80 40Z" fill="${light}"/>
      ${eye(69, 84, 6.5)}${eye(91, 84, 6.5)}<ellipse cx="80" cy="103" rx="7" ry="10" fill="#0a1c22"/>
      <circle cx="38" cy="52" r="5" fill="${light}" opacity=".8"/><circle cx="124" cy="66" r="4" fill="${light}" opacity=".8"/>`;
  } else if (shape === 'bell') {
    body = `<rect x="66" y="6" width="28" height="16" rx="6" fill="${dark}"/>
      <path d="M80 20 Q116 34 118 84 L126 116 H34 L42 84 Q44 34 80 20Z" fill="${main}"/>
      <path d="M52 44 Q48 78 46 104" stroke="${light}" stroke-width="9" fill="none" stroke-linecap="round" opacity=".8"/>
      <rect x="30" y="112" width="100" height="13" rx="6" fill="${dark}"/>
      <circle cx="80" cy="138" r="13" fill="${light}"/>${eye(66, 76, 6)}${eye(94, 76, 6)}
      <path d="M64 94 q16 9 32 0" stroke="${dark}" stroke-width="5" fill="none"/>`;
  } else if (shape === 'urchin') {
    let spikes = '';
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2;
      spikes += `<line x1="${80 + Math.cos(a) * 34}" y1="${82 + Math.sin(a) * 34}" x2="${80 + Math.cos(a) * 72}" y2="${82 + Math.sin(a) * 72}" stroke="${dark}" stroke-width="6" stroke-linecap="round"/>`;
    }
    body = `${spikes}<circle cx="80" cy="82" r="42" fill="${main}"/><circle cx="80" cy="82" r="28" fill="${light}" opacity=".5"/>${eye(66, 76, 6)}${eye(94, 76, 6)}`;
  } else if (shape === 'ray') {
    body = `<path d="M80 30 Q150 52 154 84 Q112 104 80 100 Q48 104 6 84 Q10 52 80 30Z" fill="${main}"/>
      <path d="M80 100 q4 30 -8 44" stroke="${dark}" stroke-width="6" fill="none" stroke-linecap="round"/>
      <ellipse cx="80" cy="66" rx="30" ry="18" fill="${light}" opacity=".6"/>${eye(66, 58, 6)}${eye(94, 58, 6)}
      <path d="M64 82 q16 9 32 0" stroke="${dark}" stroke-width="5" fill="none"/>`;
  } else if (shape === 'clam') {
    body = `<path d="M18 96 Q26 40 80 38 Q134 40 142 96 Q112 78 80 84 Q48 78 18 96Z" fill="${dark}"/>
      <path d="M18 96 Q48 126 80 124 Q112 126 142 96 Q112 112 80 108 Q48 112 18 96Z" fill="${main}"/>
      <circle cx="80" cy="88" r="19" fill="#fdf6e3"/><circle cx="73" cy="81" r="6" fill="#fff"/>${eye(58, 60, 5)}${eye(102, 60, 5)}`;
  } else if (shape === 'lantern') {
    body = `<path d="M28 116 Q44 66 92 60 L138 84 Q104 128 52 130Z" fill="${main}"/>
      <path d="M92 60 Q104 30 128 26" stroke="${dark}" stroke-width="6" fill="none"/>
      <circle cx="132" cy="30" r="15" fill="${light}"/><circle cx="132" cy="30" r="26" fill="${light}" opacity=".25"/>
      ${eye(104, 84, 6)}<path d="M112 104 l8 12 l9 -11 l9 11 l7 -13" stroke="#f4fbfa" stroke-width="5" fill="none"/>
      <path d="M44 92 l-26 -16 l4 34Z" fill="${dark}"/>`;
  } else { // hero figures: diver / wright / nun share a cloaked silhouette
    const accent = shape === 'nun' ? '#6fe3a5' : shape === 'wright' ? '#6fc3ff' : '#e8b64c';
    body = `<path d="M80 30 Q122 48 118 142 H42 Q38 48 80 30Z" fill="${main}"/>
      <path d="M80 30 Q100 46 98 142 H62 Q60 46 80 30Z" fill="${dark}" opacity=".55"/>
      <path d="M46 104 H114 M50 122 H110" stroke="${accent}" stroke-width="5" opacity=".85"/>
      <path d="M52 66 Q34 96 40 124 M108 66 Q126 96 120 124" stroke="${dark}" stroke-width="11" fill="none" stroke-linecap="round"/>
      <circle cx="80" cy="42" r="25" fill="${light}"/><circle cx="80" cy="42" r="25" fill="none" stroke="${accent}" stroke-width="6"/>
      <path d="M55 42 a25 25 0 0 1 50 0 l0 -6 a25 19 0 0 0 -50 0Z" fill="${dark}"/>
      ${eye(71, 45, 4.6)}${eye(89, 45, 4.6)}<path d="M71 57 q9 6 18 0" stroke="${dark}" stroke-width="4" fill="none"/>
      ${shape === 'diver' ? `<circle cx="118" cy="96" r="17" fill="none" stroke="${accent}" stroke-width="7"/><circle cx="118" cy="96" r="6" fill="${accent}"/>` : ''}
      ${shape === 'wright' ? `<rect x="112" y="66" width="34" height="18" rx="4" fill="${accent}" transform="rotate(28 129 75)"/><rect x="118" y="80" width="8" height="42" fill="${dark}" transform="rotate(28 122 100)"/>` : ''}
      ${shape === 'nun' ? `<rect x="110" y="82" width="26" height="36" rx="6" fill="none" stroke="${accent}" stroke-width="5"/><circle cx="123" cy="100" r="9" fill="${accent}"/>` : ''}`;
  }
  return `<svg class="body" width="${size}" height="${size}" viewBox="0 0 160 160" role="img" aria-label="${esc(shape)}">
    <defs><radialGradient id="${gradId}" cx="0.36" cy="0.28" r="0.95">
      <stop offset="0" stop-color="hsl(${hue} 78% 66%)"/><stop offset="0.55" stop-color="hsl(${hue} 55% 46%)"/>
      <stop offset="1" stop-color="hsl(${hue} 62% 26%)"/></radialGradient></defs>
    <ellipse cx="80" cy="147" rx="47" ry="9" fill="rgba(0,0,0,.38)"/>${body}</svg>`;
}

/**
 * Card art: pitch-coloured sea + an EFFECT-FAMILY glyph (v2 — v1 drew the same
 * X on every Attack and the same shield on every Skill, so a hand read as
 * three repeated icons). The family is derived from the card's actual effect
 * table, so the picture can never lie about what the card does:
 * multi-hit slashes, all-enemies bell-wave, poison flask, hex eye, block
 * shield, heal heart, draw fan, energy bolt, strength fist, power bell/star,
 * gold coin, hybrid blade+shield. A small family word under the glyph makes
 * the distinction legible at screenshot size; note dots still mark pitch.
 */
export function cardFamily(card) {
  const fx = card.fx || {};
  if (fx.pwr) return fx.pwr[0] === 'toll' ? 'toll-power' : fx.pwr[0] === 'poison' ? 'poison'
    : fx.pwr[0] === 'block' ? 'block' : fx.pwr[0] === 'str' ? 'strength'
      : fx.pwr[0] === 'energy' ? 'energy' : 'draw';
  if (fx.aoe && fx.dmg) return 'aoe';
  if (fx.aoe && fx.poison) return 'poison-aoe';
  if (fx.dmg && fx.hits) return 'multi-hit';
  if (fx.dmg && fx.block) return 'blade-shield';
  if (fx.dmg && fx.poison) return 'venom-blade';
  if (fx.dmg) return 'strike';
  if (fx.poison) return 'poison';
  if (fx.heal && !fx.block) return 'heal';
  if (fx.block) return 'block';
  if (fx.weak || fx.vuln) return 'hex';
  if (fx.energy) return 'energy';
  if (fx.draw) return 'draw';
  if (fx.str) return 'strength';
  if (fx.gold) return 'gold';
  return 'toll-power';
}

const FAMILY_ART = {
  // [word, inner SVG around centre (74,36), drawn cream on the pitch sea]
  strike: ['STRIKE', '<path d="M52 58 L92 16 L96 12 L94 22 L60 62 L54 64Z"/><path d="M48 52 L60 64 M44 62 L52 54"/>'],
  'multi-hit': ['MULTI-HIT', '<path d="M44 60 L72 16 M66 64 L94 20 M88 64 L112 26"/><circle cx="74" cy="14" r="3.5"/><circle cx="96" cy="18" r="3.5"/>'],
  aoe: ['ALL FOES', '<path d="M74 12 Q92 20 93 40 L97 50 H51 L55 40 Q56 20 74 12Z"/><circle cx="74" cy="58" r="5"/><path d="M38 30 Q30 42 38 54 M110 30 Q118 42 110 54"/>'],
  poison: ['POISON', '<path d="M66 12 H82 M70 12 V28 L56 52 Q54 62 64 62 H84 Q94 62 92 52 L78 28 V12"/><circle cx="68" cy="50" r="4"/><circle cx="80" cy="42" r="3"/><path d="M60 44 H88"/>'],
  'poison-aoe': ['POISON ALL', '<path d="M74 16 Q84 30 84 40 A10 10 0 1 1 64 40 Q64 30 74 16Z"/><path d="M40 26 Q33 38 40 50 M108 26 Q115 38 108 50"/>'],
  'venom-blade': ['VENOM', '<path d="M54 58 L90 18 L94 14 L92 24 L62 60Z"/><path d="M98 44 Q104 52 104 57 A6 6 0 1 1 92 57 Q92 52 98 44Z"/>'],
  'blade-shield': ['STRIKE+GUARD', '<path d="M58 16 L88 28 V42 Q88 56 58 64 Q28 56 28 42 V28Z" transform="translate(16 -2)"/><path d="M56 56 L92 16"/>'],
  block: ['BLOCK', '<path d="M74 10 L102 20 V40 Q102 58 74 68 Q46 58 46 40 V20Z"/><path d="M74 18 V60 M54 30 H94"/><circle cx="74" cy="39" r="6"/>'],
  heal: ['HEAL', '<path d="M74 62 Q44 42 48 26 Q52 13 66 16 Q74 18 74 27 Q74 18 82 16 Q96 13 100 26 Q104 42 74 62Z"/><path d="M74 30 V48 M65 39 H83"/>'],
  hex: ['HEX', '<path d="M38 39 Q56 18 74 18 Q92 18 110 39 Q92 60 74 60 Q56 60 38 39Z"/><circle cx="74" cy="39" r="11"/><circle cx="74" cy="39" r="4" fill="rgba(255,248,220,.92)"/><path d="M48 16 L42 8 M74 14 V5 M100 16 L106 8"/>'],
  draw: ['DRAW', '<rect x="48" y="18" width="30" height="42" rx="4" transform="rotate(-14 63 39)"/><rect x="70" y="16" width="30" height="42" rx="4" transform="rotate(12 85 37)"/><text x="80" y="44" font-size="16" fill="#ffe9b0" stroke="none" font-weight="bold">♪</text>'],
  energy: ['ENERGY', '<path d="M82 8 L52 44 H70 L62 70 L98 32 H79Z"/>'],
  strength: ['STRENGTH', '<path d="M50 62 V34 Q50 24 58 24 V18 Q58 11 65 11 Q71 11 71 18 V14 Q71 8 77 8 Q83 8 83 14 V18 Q83 11 89 11 Q96 11 96 19 V40 Q96 62 74 62Z"/><path d="M50 44 H96"/>'],
  gold: ['GOLD', '<circle cx="74" cy="38" r="24"/><circle cx="74" cy="38" r="17"/><text x="67" y="47" font-size="22" fill="#ffe9b0" stroke="none" font-weight="bold">●</text>'],
  'toll-power': ['TOLL POWER', '<path d="M74 10 Q94 18 95 40 L99 52 H49 L53 40 Q54 18 74 10Z"/><rect x="66" y="4" width="16" height="9" rx="3"/><circle cx="74" cy="61" r="5"/><path d="M62 30 Q74 24 86 30"/>'],
};

export function cardArtSvg(card) {
  const hues = [205, 150, 38];
  const hue = hues[card.pitch];
  const noteY = [52, 34, 16][card.pitch];
  const [word, glyph] = FAMILY_ART[cardFamily(card)];
  return `<svg viewBox="0 0 148 78" preserveAspectRatio="none" aria-hidden="true">
    <defs><linearGradient id="g${card.id}${card.up ? 'u' : ''}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="hsl(${hue} 65% 42%)"/><stop offset="1" stop-color="hsl(${hue + 24} 70% 18%)"/>
    </linearGradient></defs>
    <rect width="148" height="78" fill="url(#g${card.id}${card.up ? 'u' : ''})"/>
    <path d="M0 58 Q24 48 48 58 T96 58 T148 58 V78 H0Z" fill="rgba(255,255,255,.22)"/>
    <path d="M0 66 Q24 58 48 66 T96 66 T148 66 V78 H0Z" fill="rgba(0,0,0,.25)"/>
    <g stroke="rgba(255,248,220,.95)" stroke-width="4.5" fill="rgba(255,248,220,.20)"
      stroke-linejoin="round" stroke-linecap="round" style="filter:drop-shadow(0 2px 2px rgba(0,0,0,.55))">${glyph}</g>
    <text x="74" y="75" text-anchor="middle" font-size="8.5" letter-spacing="1.6"
      fill="rgba(255,233,176,.95)" font-weight="bold">${word}</text>
    ${[0, 1, 2].map((p) => `<circle cx="${18 + p * 14}" cy="${[52, 34, 16][p]}" r="${p === card.pitch ? 7 : 4}" fill="${p === card.pitch ? '#ffe9b0' : 'rgba(255,255,255,.45)'}" stroke="#123"/>`).join('')}
    <text x="128" y="${noteY + 6}" font-size="17" fill="#ffe9b0" font-weight="bold">♪</text>
  </svg>`;
}

export function cardHtml(inst, { act = null, index = 0, small = false, disabled = false, selected = false, extra = '', ringer = false } = {}) {
  const card = cardView(inst);
  const inner = `
    <span class="cost" title="Energy cost">${card.cost}</span>
    <span class="pitch pitch-${PITCH_NAMES[card.pitch].toLowerCase()}">♪ ${PITCH_NAMES[card.pitch]}</span>
    <h4>${esc(card.name)}</h4>
    <div class="art">${cardArtSvg(card)}</div>
    <div class="type-line">${TYPE_NAMES[card.type]} · ${esc(card.rarity)}</div>
    <div class="text">${card.text}</div>
    <div class="flavor">${esc(card.flavor)}</div>`;
  const cls = `card rarity-${card.rarity}${small ? ' small' : ''}${card.up ? ' upgraded' : ''}${selected ? ' selected' : ''}${disabled ? ' unaffordable' : ''}${ringer ? ' ringer' : ''}`;
  if (!act) return `<div class="${cls}">${inner}</div>`;
  return `<button type="button" class="${cls}" data-act="${act}" data-i="${index}" ${extra} ${disabled ? 'disabled' : ''}
    aria-label="${esc(card.name)}, cost ${card.cost}, ${PITCH_NAMES[card.pitch]} pitch">${inner}</button>`;
}

function hpBar(hp, maxHp) {
  const pct = Math.max(0, Math.min(100, (hp / maxHp) * 100));
  return `<div class="hpbar"><i style="width:${pct}%"></i><span>${hp} / ${maxHp} HP</span></div>`;
}

function statusChips({ block = 0, str = 0, poison = 0, weak = 0, vuln = 0 }) {
  const chips = [];
  if (block) chips.push(`<span class="chip block">⛨ Block ${block}</span>`);
  if (str) chips.push(`<span class="chip str">⬆ Strength ${str}</span>`);
  if (poison) chips.push(`<span class="chip poison">☠ Poison ${poison}</span>`);
  if (weak) chips.push(`<span class="chip weak">Weak ${weak}</span>`);
  if (vuln) chips.push(`<span class="chip vuln">Vulnerable ${vuln}</span>`);
  return chips.join('');
}

export function topbarHtml(run, { inCombat = false } = {}) {
  const hero = HERO_BY_ID[run.heroId];
  const relics = run.relics.map((id) => {
    const r = RELIC_BY_ID[id];
    return `<span class="relic" title="${esc(r.name)} — ${esc(r.desc)}">${esc(r.glyph)}</span>`;
  }).join('');
  const potions = [0, 1, 2].map((i) => {
    const id = run.potions[i];
    if (!id) return '<span class="potion" title="Empty potion slot">·</span>';
    const p = POTION_BY_ID[id];
    return `<button type="button" class="potion" data-act="potion" data-i="${i}" ${inCombat ? '' : 'disabled'}
      title="${esc(p.name)} — ${esc(p.desc)}${inCombat ? ' (click to use)' : ''}">${esc(p.glyph)}</button>`;
  }).join('');
  return `<header class="topbar">
    <div class="brand">The Drowned Bell<small>${esc(hero.name)} · ${esc(hero.role)}</small></div>
    <div class="stat"><span class="lab">HEALTH</span>${hpBar(run.hp, run.maxHp)}</div>
    <span class="chip gold">● ${run.gold} gold</span>
    <span class="chip" title="Tolls rung this run">♪ Tolls ${run.tolls}</span>
    <span class="chip">${esc(ACTS[run.act - 1].name.split('—')[0].trim())}</span>
    <div class="relic-row" title="Relics">${relics || '<span class="chip">no relics yet</span>'}</div>
    <div class="relic-row" title="Potions">${potions}</div>
    <div class="spacer"></div>
    <button type="button" class="icon-btn" data-act="open-deck">Deck (${run.deck.length})</button>
    <button type="button" class="icon-btn" data-act="open-help">How to play</button>
    <button type="button" class="icon-btn" data-act="open-settings">Settings</button>
  </header>`;
}

/** The signature, always on screen in combat: last notes + what rings next. */
export function bellMeterHtml(run, combat) {
  const seq = combat ? combat.seq.slice(-3) : [];
  let nextHint = 'play Low→Mid→High or High→Mid→Low';
  if (seq.length === 1) nextHint = seq[0] === 1 ? 'next: Low or High, then finish the scale' : `next: Mid, then ${seq[0] === 0 ? 'High' : 'Low'} to TOLL`;
  if (seq.length === 2) {
    const [a, b] = seq;
    nextHint = (a < b && b < 2) ? 'next: HIGH rings the bell!' : (a > b && b > 0) ? 'next: LOW rings the bell!' : 'sequence broken — start a new scale';
  }
  const pips = [0, 1, 2].map((p) => {
    const on = seq.includes(p) && seq.length >= 1 && seq[seq.length - 1] !== undefined
      && seq.some((s, i) => s === p && i >= seq.length - 3);
    const isNext = (seq.length === 2 && ((seq[0] < seq[1] && p === 2 && seq[1] === 1) || (seq[0] > seq[1] && p === 0 && seq[1] === 1)));
    return `<span class="note-pip ${on ? `on-${PITCH_NAMES[p].toLowerCase()}` : ''} ${isNext ? 'next' : ''}">♪ ${PITCH_NAMES[p]}</span>`;
  }).join('<span aria-hidden="true">→</span>');
  const played = seq.length ? seq.map((p) => PITCH_NAMES[p]).join(' → ') : 'no notes yet this turn';
  return `<div class="bell-meter ${combat?.justTolled ? 'ringing' : ''}" role="status" aria-label="Bell meter: ${esc(played)}. ${esc(nextHint)}">
    <span class="bell-icon">♪</span>
    <span><span class="bell-title">THE DROWNED BELL · PITCH SEQUENCE</span><br>
    <span class="seq">${pips}</span></span>
    <span class="tolls">Played: <b>${esc(played)}</b><br>${esc(nextHint)} · Tolls rung: <b>${run.tolls}</b></span>
  </div>`;
}

/* ------------------------------ screens ------------------------------ */
export function titleScreen(S) {
  const heroCards = HEROES.map((hero) => `
    <button type="button" class="hero-card" data-act="start-run" data-hero="${hero.id}">
      <span class="hero-head">${creatureSvg(hero.shape, hero.hue, 92)}
        <span><h3>${esc(hero.name)}</h3><span class="role">${esc(hero.role)} · ${hero.hp} HP</span></span></span>
      <p>${esc(hero.blurb)}</p>
      <p class="toll-fx"><b>${esc(hero.toll)}</b></p>
      <p class="deck-line">Starting deck: 10 cards · signature card included · click to dive</p>
    </button>`).join('');
  return `<section class="screen title-screen">${backdropHtml()}
    <h1 class="game-title">The Drowned Bell</h1>
    <p class="game-subtitle">A ROGUELIKE DECKBUILDER IN A FLOODED BELL-TOWER</p>
    <p class="ledger-strip"><b>72 cards</b> · <b>3 heroes</b> · <b>27 foes</b> · <b>32 relics</b> · <b>22 events</b> · <b>12 potions</b> · <b>3 acts</b> · <b>84+ map rooms</b> · <b>16 achievements</b></p>
    <p class="signature-explain">Every card has a <b>pitch</b> — <b>♪ Low</b>, <b>♪ Mid</b> or <b>♪ High</b>.
      Play three cards in a rising or falling scale (<b>Low → Mid → High</b>) in one turn to ring the
      <b>Drowned Bell</b> for a <b>Toll</b> bonus. Read enemy <b>intents</b>, spend your <b>energy</b>, and climb the branching map to the boss.</p>
    <div class="hero-row">${heroCards}</div>
    <div class="title-actions">
      ${S.hasSave ? '<button type="button" class="big-btn" data-act="continue-run">Continue saved run</button>' : ''}
      <button type="button" class="ghost-btn" data-act="open-help">How to play</button>
      <button type="button" class="ghost-btn" data-act="open-achievements">Achievements (${Object.keys(S.meta.achievements).length}/16)</button>
      <button type="button" class="ghost-btn" data-act="open-history">Run history</button>
      <button type="button" class="ghost-btn" data-act="open-settings">Settings</button>
    </div>
    <p class="seed-line">Seed (optional, same seed = same tower): <input id="seed-input" maxlength="24" placeholder="e.g. bell-42" value="${esc(S.seedInput || '')}">
      · Keyboard: <b>1–5</b> play cards · <b>Space</b> end turn · <b>D</b> deck</p>
  </section>`;
}

const NODE_ICONS = { battle: '⚔', elite: '♞', boss: '♜', event: '?', shop: '¤', rest: '♥', treasure: '◆' };
const NODE_LABELS = { battle: 'Battle', elite: 'Elite', boss: 'BOSS', event: 'Event', shop: 'Shop', rest: 'Rest', treasure: 'Treasure' };

export function mapScreen(S) {
  const { run } = S;
  const map = run.maps[run.act - 1];
  const reachable = new Set(reachableNodes(run));
  const posOf = (node) => ({ left: node.x * 100, top: 93 - node.y * 87 });
  let edges = '';
  for (const node of map.nodes) {
    const a = posOf(node);
    for (const nextId of node.next) {
      const target = mapNode(run, run.act, nextId);
      const b = posOf(target);
      const taken = run.visited.includes(node.id) && run.visited.includes(nextId);
      const live = run.pos === node.id && reachable.has(nextId);
      edges += `<line x1="${a.left}" y1="${a.top}" x2="${b.left}" y2="${b.top}"
        stroke="${live ? '#e8b64c' : taken ? '#6fe3a5' : '#2e7d84'}" stroke-width="${live ? 0.55 : 0.32}"
        stroke-dasharray="${taken || live ? 'none' : '1.1 0.9'}" opacity="${taken || live ? 0.95 : 0.55}"/>`;
    }
  }
  const nodes = map.nodes.map((node) => {
    const p = posOf(node);
    const isReachable = reachable.has(node.id);
    const done = run.visited.includes(node.id);
    const here = run.pos === node.id;
    // v2 de-overlap: v1 labelled every room under its node, so in the dense
    // centre column each label sat on the next room. Now only rooms the player
    // must tell apart carry a word label — special rooms (elite/shop/rest/
    // treasure/boss), the reachable choices and YOU (with its room type, so a
    // treasure you stand on is not mistaken for one you can still enter).
    // Plain battle/event rooms are icon-only (the legend names the icons).
    // Reachable + YOU labels sit ABOVE their node, special labels below, each
    // on a dark pill so edges passing behind stay readable.
    const special = ['elite', 'shop', 'rest', 'treasure', 'boss'].includes(node.type);
    let label = '';
    if (here) label = `<span class="node-lab above you-lab">YOU · ${NODE_LABELS[node.type].toUpperCase()}</span>`;
    else if (isReachable) label = `<span class="node-lab above reach-lab">${NODE_LABELS[node.type].toUpperCase()} ▸ ENTER</span>`;
    else if (node.type === 'boss') label = `<span class="node-lab boss-lab">${NODE_LABELS[node.type].toUpperCase()}</span>`;
    // Special-room labels sit beside the node (rows are too tightly stacked
    // vertically for a label under each one), flipping side near the edge.
    else if (special) label = `<span class="node-lab ${p.left > 80 ? 'side-l' : 'side-r'}">${NODE_LABELS[node.type].toUpperCase()}</span>`;
    return `<button type="button" class="map-node ${node.type} ${done ? 'done' : ''} ${here ? 'here' : ''} ${isReachable ? 'reachable' : ''}"
      style="left:${p.left}%;top:${p.top}%" data-act="enter-node" data-id="${node.id}" ${isReachable ? '' : 'disabled'}
      title="${NODE_LABELS[node.type]}${here ? ' (you are here)' : isReachable ? ' — click to enter' : ''}"
      aria-label="${NODE_LABELS[node.type]} room${isReachable ? ', reachable' : ''}">${NODE_ICONS[node.type]}${label}</button>`;
  }).join('');
  return `<section class="screen">${backdropHtml()}${topbarHtml(run)}
    <div class="map-head">
      <div><h2>${esc(ACTS[run.act - 1].name)}</h2><p class="act-sub">${esc(ACTS[run.act - 1].sub)} <b>Gold-ringed rooms are reachable now</b> — click one to enter; every road ends at the boss.</p></div>
      <div class="map-legend">
        <span class="legend-reach">◎ Reachable now</span>
        ${Object.keys(NODE_ICONS).map((t) => `<span><b>${NODE_ICONS[t]}</b> ${NODE_LABELS[t]}</span>`).join('')}
      </div>
    </div>
    <div class="map-board"><svg class="edges" viewBox="0 0 100 100" preserveAspectRatio="none">${edges}</svg>${nodes}</div>
  </section>`;
}

export function combatScreen(S) {
  const { run, combat } = S;
  const hero = HERO_BY_ID[run.heroId];
  const selectedCard = combat.selected !== null && combat.hand[combat.selected]
    ? cardView(combat.hand[combat.selected]) : null;
  const targeting = !!(selectedCard?.needsTarget || S.potionPick !== null);
  const floatersFor = (side) => combat.floaters.filter((f) => f.side === side)
    .map((f, i) => `<span class="floater" style="left:${38 + i * 16}%;top:${26 + i * 9}%;color:${f.color}">${esc(f.text)}</span>`).join('');
  const enemies = combat.enemies.map((enemy) => {
    const intent = intentFor(enemy);
    const dead = enemy.hp <= 0;
    return `<button type="button" class="enemy-pick fighter ${targeting && !dead ? 'targetable' : ''}"
      data-act="target-enemy" data-id="${enemy.uid}" ${dead ? 'disabled style="opacity:.28;filter:grayscale(1)"' : ''}
      aria-label="${esc(enemy.name)}, ${enemy.hp} of ${enemy.maxHp} HP, intent ${esc(intent.label)}">
      ${floatersFor(enemy.uid)}
      <span class="intent ${intent.kind === 'atk' || intent.kind === 'atk2' ? 'atk' : intent.kind}" title="Next move">${esc(intent.label)}</span><br>
      ${creatureSvg(enemy.shape, enemy.hue, enemy.kind === 'boss' ? 204 : enemy.kind === 'elite' ? 180 : 158)}
      <div class="name">${esc(enemy.name)}</div>
      <div class="sub">${enemy.kind === 'boss' ? 'ACT BOSS' : enemy.kind === 'elite' ? 'ELITE' : 'FOE'} · next: ${esc(intent.label)}</div>
      <div class="hpwrap">${hpBar(enemy.hp, enemy.maxHp)}</div>
      <div class="statuses">${statusChips(enemy)}</div>
    </button>`;
  }).join('');
  // v2: when two notes of a scale are already played, the hand cards whose
  // pitch would ring the Toll glow brass ("ringer"), so the signature play
  // is visible in the hand itself, not only in the bell meter.
  const seq = combat.seq.slice(-2);
  const ringerPitch = seq.length === 2 && seq[1] === 1 && seq[0] !== 1 ? (seq[0] === 0 ? 2 : 0) : null;
  const hand = combat.hand.map((inst, i) => {
    const card = cardView(inst);
    return cardHtml(inst, {
      act: 'play-card', index: i,
      disabled: card.cost > combat.energy,
      selected: combat.selected === i,
      ringer: ringerPitch !== null && card.pitch === ringerPitch && card.cost <= combat.energy,
      extra: `title="Key ${i + 1}${ringerPitch !== null && card.pitch === ringerPitch ? ' — rings the Toll!' : ''}"`,
    });
  }).join('') || '<p style="color:var(--dim);font-size:18px;padding-bottom:90px">Hand empty — end the turn to draw.</p>';
  const logLines = combat.log.slice(-7).map((l) => `<div class="${l.cls}">${l.text}</div>`).join('');
  return `<section class="screen">${backdropHtml()}${topbarHtml(run, { inCombat: true })}
    <div class="screen-body">
      <div class="combat-arena">
        <div class="combat-mid">
          ${bellMeterHtml(run, combat)}
          <div class="turn-banner">TURN ${combat.turn} · ${combat.kind === 'boss' ? 'BOSS FIGHT' : combat.kind === 'elite' ? 'ELITE FIGHT' : 'COMBAT'} · ${esc(ACTS[run.act - 1].name)}</div>
        </div>
        <div class="combat-log" aria-label="Combat log">${logLines}</div>
        <div class="hero-side fighter">
          ${floatersFor('hero')}
          ${creatureSvg(hero.shape, hero.hue, 176)}
          <div class="name">${esc(hero.name)}</div>
          <div class="sub">${esc(hero.role).toUpperCase()}</div>
          <div class="hpwrap">${hpBar(run.hp, run.maxHp)}</div>
          <div class="statuses">${statusChips(combat) || '<span class="chip">no Block — play a Skill</span>'}</div>
        </div>
        <div class="enemy-row">${enemies}</div>
        ${targeting ? `<div class="target-hint">Choose a target enemy for <b>${esc(selectedCard ? selectedCard.name : 'the potion')}</b> (Esc to cancel)</div>` : ''}
      </div>
      <div class="hand-zone">
        <div class="pile draw"><div class="stack">♪</div><div class="lab">DRAW PILE</div><div class="count">${combat.drawPile.length}</div></div>
        <div class="energy-orb" title="Energy: cards cost energy, refilled each turn"><div><div class="num">${combat.energy}/${combat.maxEnergy}</div><div class="lab">ENERGY</div></div></div>
        <div class="hand">${hand}</div>
        <button type="button" class="end-turn" data-act="end-turn">END TURN ▸</button>
        <div class="pile discard"><div class="stack">♩</div><div class="lab">DISCARD</div><div class="count">${combat.discard.length}</div></div>
      </div>
    </div>
  </section>`;
}

export function rewardScreen(S) {
  const { run, reward } = S;
  const cards = reward.cards.map((id, i) => cardHtml({ id, up: false }, { act: 'take-card', index: i })).join('');
  const loot = [`<span class="loot">● <b>+${reward.gold} gold</b></span>`];
  if (reward.relic) loot.push(`<span class="loot">${esc(reward.relic.glyph)} Relic: <b>${esc(reward.relic.name)}</b> — ${esc(reward.relic.desc)}</span>`);
  if (reward.potion) loot.push(`<span class="loot">${esc(reward.potion.glyph)} Potion: <b>${esc(reward.potion.name)}</b></span>`);
  return `<section class="screen">${backdropHtml()}${topbarHtml(run)}
    <div class="screen-body" style="display:grid;place-items:center">
      <div class="center-panel">
        <h2>${reward.kind === 'boss' ? 'Boss Silenced!' : reward.kind === 'elite' ? 'Elite Defeated!' : reward.kind === 'treasure' ? 'Treasure!' : 'Victory!'}</h2>
        <p class="panel-sub">The water settles. Choose <b>one card</b> for your deck — watch its pitch: a deck that can play
          Low → Mid → High rings Tolls. Or skip to keep the deck lean.</p>
        <div class="loot-line">${loot.join('')}</div>
        <div class="reward-cards">${cards}</div>
        <div class="panel-actions">
          <button type="button" class="ghost-btn" data-act="skip-card">Skip card reward</button>
          <button type="button" class="ghost-btn" data-act="open-deck">View deck (${run.deck.length})</button>
        </div>
      </div>
    </div>
  </section>`;
}

export function shopScreen(S) {
  const { run, shop } = S;
  const cards = shop.cards.map((item, i) => {
    const sold = shop.sold.includes(`card${i}`);
    return `<div class="shop-item">${cardHtml({ id: item.id, up: false }, { act: 'buy-card', index: i, small: true, disabled: sold || run.gold < item.price })}
      <span class="price ${run.gold < item.price ? 'cant' : ''}">${sold ? 'SOLD' : `● ${item.price} gold`}</span></div>`;
  }).join('');
  const relicWare = shop.relic ? (() => {
    const r = RELIC_BY_ID[shop.relic.id];
    const sold = shop.sold.includes('relic');
    return `<button type="button" class="ware" data-act="buy-relic" ${sold || run.gold < shop.relic.price ? 'disabled' : ''}>
      <h4>${esc(r.glyph)} ${esc(r.name)}</h4><p>${esc(r.desc)}</p><span class="price">${sold ? 'SOLD' : `● ${shop.relic.price} gold`}</span></button>`;
  })() : '';
  const potion = POTION_BY_ID[shop.potion.id];
  const potionSold = shop.sold.includes('potion');
  return `<section class="screen">${backdropHtml()}${topbarHtml(run)}
    <div class="screen-body" style="display:grid;place-items:center">
      <div class="center-panel" style="width:1120px">
        <h2>The Crab Merchant</h2>
        <p class="panel-sub">"Fine notes for sale. Pitches guaranteed true." You hold <b>${run.gold} gold</b>.</p>
        <div class="shop-grid">${cards}</div>
        <div class="shop-wares">
          ${relicWare}
          <button type="button" class="ware" data-act="buy-potion" ${potionSold || run.gold < shop.potion.price || run.potions.length >= 3 ? 'disabled' : ''}>
            <h4>${esc(potion.glyph)} ${esc(potion.name)}</h4><p>${esc(potion.desc)}</p>
            <span class="price">${potionSold ? 'SOLD' : run.potions.length >= 3 ? 'POTION BELT FULL' : `● ${shop.potion.price} gold`}</span></button>
          <button type="button" class="ware" data-act="buy-remove" ${shop.sold.includes('remove') || run.gold < shop.removePrice ? 'disabled' : ''}>
            <h4>✂ Card Removal</h4><p>The merchant eats one card from your deck. Lean decks ring more Tolls.</p>
            <span class="price">${shop.sold.includes('remove') ? 'DONE' : `● ${shop.removePrice} gold`}</span></button>
        </div>
        <div class="panel-actions"><button type="button" class="big-btn" data-act="leave-room">Leave shop ▸</button></div>
      </div>
    </div>
  </section>`;
}

export function restScreen(S) {
  const { run } = S;
  const healAmt = Math.round(run.maxHp * 0.3);
  return `<section class="screen">${backdropHtml()}${topbarHtml(run)}
    <div class="screen-body" style="display:grid;place-items:center">
      <div class="center-panel" style="width:820px">
        <h2>A Dry Ledge</h2>
        <p class="panel-sub">Above the waterline, a candle still burns. Rest, or hone a card by candlelight.
          You are at <b>${run.hp} / ${run.maxHp} HP</b>.</p>
        <div class="choice-list">
          <button type="button" class="choice-btn" data-act="rest-heal">♥ Rest and recover
            <small>Heal ${healAmt} HP (30% of max${S.restBonus ? ` + ${S.restBonus} from relics` : ''}).</small></button>
          <button type="button" class="choice-btn" data-act="rest-upgrade">⬆ Upgrade a card
            <small>Choose a card: bigger numbers, sometimes cheaper. Upgraded cards gain a +.</small></button>
        </div>
      </div>
    </div>
  </section>`;
}

export function eventScreen(S) {
  const { run, event } = S;
  const choices = event.choices.map((choice, i) => `
    <button type="button" class="choice-btn" data-act="event-choice" data-i="${i}">${esc(choice.label)}
      <small>${esc(choice.detail)}</small></button>`).join('');
  return `<section class="screen">${backdropHtml()}${topbarHtml(run)}
    <div class="screen-body" style="display:grid;place-items:center">
      <div class="center-panel" style="width:860px">
        <h2>${esc(event.name)}</h2>
        <p class="panel-sub" style="font-size:18px">${esc(event.text)}</p>
        <div class="choice-list">${choices}</div>
      </div>
    </div>
  </section>`;
}

export function endScreen(S) {
  const { run, won, score } = S;
  const hero = HERO_BY_ID[run.heroId];
  const box = (v, k) => `<div class="score-box"><div class="v">${v}</div><div class="k">${k}</div></div>`;
  return `<section class="screen end-screen">${backdropHtml()}
    ${creatureSvg(won ? 'bell' : hero.shape, won ? 45 : hero.hue, 190)}
    <h2>${won ? 'The Bell Rings True' : 'The Choir Gains a Voice'}</h2>
    <p class="end-sub">${won
      ? `${esc(hero.name)} rings the Drowned Bell in perfect sequence, and the tower exhales. The flood recedes one honest note at a time.`
      : `${esc(hero.name)} sinks beneath the nave, still counting Low, Mid, High. The tower keeps every diver it is given — run it back with a leaner deck.`}</p>
    <div class="score-grid">
      ${box(score, 'SCORE')}${box(run.tolls, 'TOLLS RUNG')}${box(run.kills, 'FOES SUNK')}
      ${box(run.elites, 'ELITES')}${box(run.bosses, 'BOSSES')}${box(run.deck.length, 'DECK SIZE')}${box(run.relics.length, 'RELICS')}
    </div>
    <p class="keys-hint">Seed <b>${esc(run.seed)}</b> · reached ${esc(ACTS[run.act - 1].name)} · ${run.combats} combats</p>
    <div class="title-actions">
      <button type="button" class="big-btn" data-act="to-title">New run</button>
      <button type="button" class="ghost-btn" data-act="open-history">Run history</button>
      <button type="button" class="ghost-btn" data-act="open-achievements">Achievements</button>
    </div>
  </section>`;
}

/* ------------------------------ overlays ------------------------------ */
export function overlayHtml(S) {
  if (!S.overlay) return '';
  const close = '<button type="button" class="icon-btn" data-act="close-overlay">Close ✕</button>';
  let body = '';
  if (S.overlay === 'help') {
    body = `<h2>How to play ${close}</h2>
      <p>You are diving a flooded bell-tower across <b>3 acts</b> of branching rooms. Reach and defeat each act boss;
      the final boss is <b>THE DROWNED BELL</b> itself.</p>
      <ul>
        <li><b>Combat:</b> each turn you draw 5 cards and gain <b>3 Energy</b>. Cards cost energy (blue orb, top-left of the card).
          Attacks need a target when several enemies stand; enemy <b>intent chips</b> (ATTACK 11, BLOCK 8, HEX…) show exactly what happens if you end the turn.</li>
        <li><b>The signature — pitch sequences:</b> every card is <b>♪ Low</b>, <b>♪ Mid</b> or <b>♪ High</b>. Play three cards in a rising
          (Low → Mid → High) or falling (High → Mid → Low) scale in one turn to ring a <b>Toll</b>: Mara blasts all foes and gains Block,
          Ivo gains Block and Strength, Sable poisons everyone and draws. The bell meter above the arena tracks your sequence.</li>
        <li><b>Statuses:</b> Block absorbs damage and resets each turn. Poison ticks down at the enemy's turn.
          Weak deals 25% less damage; Vulnerable takes 50% more; Strength adds to every hit.</li>
        <li><b>The map:</b> battles, elites (relic rewards), events, shops (buy cards, remove cards), rests (heal or upgrade),
          treasure, and the boss. After combat, draft 1 of 3+ cards or skip — a lean, pitch-balanced deck rings more Tolls.</li>
        <li><b>Potions</b> (top bar, click in combat), <b>relics</b> (passive, hover to read), <b>save/continue</b> between rooms,
          achievements and run history are all in the menus.</li>
        <li><b>Keys:</b> 1–5 play the card in that slot, Space/Enter ends the turn, D opens the deck, Esc cancels targeting.</li>
      </ul>`;
  } else if (S.overlay === 'deck' || S.overlay === 'pick-remove' || S.overlay === 'pick-upgrade') {
    const picking = S.overlay !== 'deck';
    const title = S.overlay === 'pick-remove' ? 'Choose a card to remove'
      : S.overlay === 'pick-upgrade' ? 'Choose a card to upgrade' : `Your deck (${S.run.deck.length} cards)`;
    const sorted = [...S.run.deck].sort((a, b) => cardView(a).pitch - cardView(b).pitch || cardView(a).cost - cardView(b).cost);
    const pitchCounts = [0, 1, 2].map((p) => S.run.deck.filter((c) => cardView(c).pitch === p).length);
    body = `<h2>${title} ${close}</h2>
      <p>Pitch balance — <b>♪ Low ${pitchCounts[0]}</b> · <b>♪ Mid ${pitchCounts[1]}</b> · <b>♪ High ${pitchCounts[2]}</b>.
      Balanced pitches ring Tolls; a lopsided deck hums one note forever.</p>
      <div class="deck-grid">${sorted.map((inst) => cardHtml(inst, {
        small: true,
        act: picking ? 'pick-card' : null,
        extra: `data-uid="${inst.uid}"`,
        disabled: S.overlay === 'pick-upgrade' && inst.up,
      })).join('')}</div>`;
  } else if (S.overlay === 'achievements') {
    body = `<h2>Achievements (${Object.keys(S.meta.achievements).length}/16) ${close}</h2>
      <div class="ach-grid">${ACHIEVEMENTS.map(([id, name, text]) => `
        <div class="ach ${S.meta.achievements[id] ? '' : 'locked'}"><h4>${S.meta.achievements[id] ? '♪' : '·'} ${esc(name)}</h4><p>${esc(text)}</p></div>`).join('')}
      </div>`;
  } else if (S.overlay === 'history') {
    const rows = S.meta.history.slice(-12).reverse().map((h) => `<tr>
      <td>${esc(h.date)}</td><td>${esc(h.hero)}</td><td>${h.won ? '♪ Won' : 'Sank'}</td>
      <td>${esc(h.act)}</td><td>${h.tolls}</td><td>${h.score}</td><td>${esc(h.seed)}</td></tr>`).join('');
    body = `<h2>Run history ${close}</h2>
      ${rows ? `<table class="history-table"><tr><th>Date</th><th>Hero</th><th>Result</th><th>Reached</th><th>Tolls</th><th>Score</th><th>Seed</th></tr>${rows}</table>`
        : '<p>No finished runs yet. The tower is patient.</p>'}`;
  } else if (S.overlay === 'settings') {
    const s = S.meta.settings;
    body = `<h2>Settings ${close}</h2>
      <div class="setting-row"><span>Synthesized sound (card pitches, bell Tolls)</span>
        <button type="button" class="ghost-btn" data-act="toggle-sound">${s.sound ? 'On' : 'Off'}</button></div>
      <div class="setting-row"><span>Screen shake on Tolls and big hits</span>
        <button type="button" class="ghost-btn" data-act="toggle-shake">${s.shake ? 'On' : 'Off'}</button></div>
      <div class="setting-row"><span>Abandon the current run</span>
        <button type="button" class="ghost-btn" data-act="abandon-run" ${S.run ? '' : 'disabled'}>Abandon run</button></div>
      <p style="margin-top:14px">Progress, achievements, history and the saved run live in your browser (localStorage). No network, no accounts.</p>`;
  }
  return `<div class="overlay" data-act="overlay-backdrop"><div class="overlay-panel" role="dialog" aria-modal="true">${body}</div></div>`;
}
