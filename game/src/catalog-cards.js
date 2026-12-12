// catalog-cards.js — every card in The Drowned Bell.
// Each card carries a PITCH (0 Low, 1 Mid, 2 High). Playing three cards whose
// pitches rise (Low→Mid→High) or fall (High→Mid→Low) in one turn rings the
// Drowned Bell: that pitch-sequence Toll is the game's signature mechanic.
// Tuple: [id, name, cost, type A/S/P, rarity, pitch, effects, flavour, hero?]
// Effect keys the combat engine understands: dmg, hits, aoe, block, draw,
// energy, poison, weak, vuln, str, heal, loseHp, gold, exhaust, pwr:[kind,amt].

export const PITCH_NAMES = ['Low', 'Mid', 'High'];
export const PITCH_MARKS = ['♪̲', '♪', '♪̅'];
export const TYPE_NAMES = { A: 'Attack', S: 'Skill', P: 'Power' };

const RAW_CARDS = [
  // ---- starters: three per hero (the third is their signature card) ----
  ['bell-stroke', 'Bell Stroke', 1, 'A', 'starter', 1, { dmg: 6 }, 'The first note is always a question.', 'mara'],
  ['harbor-guard', 'Harbor Guard', 1, 'S', 'starter', 0, { block: 5 }, 'A shield of wet oak and habit.', 'mara'],
  ['first-toll', 'First Toll', 1, 'A', 'starter', 2, { dmg: 4, draw: 1 }, 'Mara rings before she thinks.', 'mara'],
  ['rivet-hammer', 'Rivet Hammer', 1, 'A', 'starter', 0, { dmg: 7 }, 'It has closed a thousand seams.', 'ivo'],
  ['hull-plate', 'Hull Plate', 1, 'S', 'starter', 1, { block: 7 }, 'Torn from a ship that argued back.', 'ivo'],
  ['keel-anchor', 'Keel Anchor', 1, 'S', 'starter', 0, { block: 4, str: 1 }, 'Plant your feet. Become geography.', 'ivo'],
  ['lantern-prick', 'Lantern Prick', 1, 'A', 'starter', 2, { dmg: 4, poison: 2 }, 'The wick is dipped in something green.', 'sable'],
  ['veil-of-ash', 'Veil of Ash', 1, 'S', 'starter', 1, { block: 4, draw: 1 }, 'What the fire kept, she wears.', 'sable'],
  ['grave-candle', 'Grave Candle', 1, 'S', 'starter', 0, { poison: 3 }, 'It burns downward, into the dark.', 'sable'],

  // ---- commons (27): the working deck ----
  ['tide-slap', 'Tide Slap', 1, 'A', 'common', 0, { dmg: 8 }, 'The sea has a backhand.'],
  ['gull-strike', 'Gull Strike', 0, 'A', 'common', 2, { dmg: 4 }, 'Fast, rude, gone.'],
  ['double-knell', 'Double Knell', 1, 'A', 'common', 1, { dmg: 4, hits: 2 }, 'Two notes, one bruise.'],
  ['barnacle-shell', 'Barnacle Shell', 1, 'S', 'common', 0, { block: 8 }, 'A thousand tiny tenants say no.'],
  ['rope-swing', 'Rope Swing', 1, 'A', 'common', 1, { dmg: 6, block: 3 }, 'Momentum is a kind of armour.'],
  ['salt-in-wound', 'Salt in the Wound', 1, 'S', 'common', 2, { vuln: 2 }, 'Cruel, but honest.'],
  ['undertow', 'Undertow', 1, 'S', 'common', 0, { weak: 2, block: 3 }, 'The floor of the sea pulls first.'],
  ['lantern-oil', 'Lantern Oil', 1, 'S', 'common', 1, { poison: 4 }, 'Do not drink the light.'],
  ['quick-breath', 'Quick Breath', 0, 'S', 'common', 1, { draw: 1 }, 'One lungful, stolen.'],
  ['brass-knuckles', 'Brass Knuckles', 1, 'A', 'common', 0, { dmg: 9 }, 'Cast from a melted chapel bell.'],
  ['fog-step', 'Fog Step', 1, 'S', 'common', 2, { block: 5, draw: 1 }, 'Be elsewhere, politely.'],
  ['harpoon-toss', 'Harpoon Toss', 2, 'A', 'common', 1, { dmg: 13 }, 'Aim for the singing part.'],
  ['net-and-hook', 'Net and Hook', 1, 'A', 'common', 0, { dmg: 5, weak: 1 }, 'Everything struggles the same way.'],
  ['choir-hum', 'Choir Hum', 1, 'S', 'common', 1, { block: 4, draw: 1 }, 'The drowned still harmonise.'],
  ['rusted-cutlass', 'Rusted Cutlass', 1, 'A', 'common', 2, { dmg: 7, poison: 1 }, 'Tetanus does the encore.'],
  ['ballast', 'Ballast', 2, 'S', 'common', 0, { block: 13 }, 'Sink on your own terms.'],
  ['spark-gap', 'Spark Gap', 0, 'S', 'common', 2, { energy: 1, exhaust: 1 }, 'A pocketful of lightning.'],
  ['eel-bite', 'Eel Bite', 1, 'A', 'common', 2, { dmg: 5, energy: 1 }, 'It bites, then apologises in volts.'],
  ['tide-pool', 'Tide Pool', 1, 'S', 'common', 0, { heal: 4, exhaust: 1 }, 'Small water, kind intentions.'],
  ['clapper-swing', 'Clapper Swing', 2, 'A', 'common', 1, { dmg: 10, aoe: 1 }, 'The bell objects to everyone.'],
  ['silt-cloud', 'Silt Cloud', 1, 'S', 'common', 0, { weak: 1, block: 6 }, 'Visibility is a rumour.'],
  ['pickpocket-gull', 'Pickpocket Gull', 1, 'A', 'common', 2, { dmg: 5, gold: 12 }, 'It only steals shiny apologies.'],
  ['second-wind', 'Second Wind', 1, 'S', 'common', 1, { draw: 2 }, 'Breathe like you mean it.'],
  ['anchor-drop', 'Anchor Drop', 2, 'A', 'common', 0, { dmg: 16, loseHp: 2 }, 'Gravity, weaponised.'],
  ['wax-seal', 'Wax Seal', 1, 'S', 'common', 1, { block: 6, heal: 2 }, 'Stamped: still alive.'],
  ['stingray-tail', 'Stingray Tail', 1, 'A', 'common', 2, { dmg: 6, vuln: 1 }, 'A signature in venom.'],
  ['low-chant', 'Low Chant', 1, 'S', 'common', 0, { str: 1, block: 3 }, 'The note you feel in your teeth.'],

  // ---- uncommons (24): build-around pieces ----
  ['resonant-blade', 'Resonant Blade', 1, 'A', 'uncommon', 1, { dmg: 8, draw: 1 }, 'It hums the next card for you.'],
  ['crescendo', 'Crescendo', 2, 'A', 'uncommon', 2, { dmg: 9, hits: 2 }, 'Louder. Louder. Gone.'],
  ['diminuendo', 'Diminuendo', 1, 'S', 'uncommon', 0, { weak: 3 }, 'Teach the storm to whisper.'],
  ['bell-foundry', 'Bell Foundry', 2, 'P', 'uncommon', 1, { pwr: ['toll', 3] }, 'Every Toll lands harder.'],
  ['iron-lungs', 'Iron Lungs', 1, 'P', 'uncommon', 0, { pwr: ['block', 3] }, 'Breathe in. Harden.'],
  ['venom-choir', 'Venom Choir', 2, 'P', 'uncommon', 2, { pwr: ['poison', 2] }, 'They sing in green.'],
  ['tide-engine', 'Tide Engine', 2, 'P', 'uncommon', 1, { pwr: ['energy', 1] }, 'The moon does the rowing.'],
  ['muscle-memory', 'Muscle Memory', 1, 'P', 'uncommon', 0, { pwr: ['str', 1] }, 'The body keeps the score.'],
  ['glass-harpoon', 'Glass Harpoon', 1, 'A', 'uncommon', 2, { dmg: 14, exhaust: 1 }, 'One perfect, shattering throw.'],
  ['whirlpool', 'Whirlpool', 2, 'A', 'uncommon', 0, { dmg: 8, aoe: 1, weak: 1 }, 'Everyone to the middle.'],
  ['saints-ribcage', "Saint's Ribcage", 2, 'S', 'uncommon', 1, { block: 16 }, 'Relic-grade posture.'],
  ['plague-lantern', 'Plague Lantern', 1, 'S', 'uncommon', 2, { poison: 3, aoe: 1 }, 'Light, but make it contagious.'],
  ['counterweight', 'Counterweight', 1, 'S', 'uncommon', 0, { block: 7, energy: 1 }, 'Balance is stored motion.'],
  ['echo-chamber', 'Echo Chamber', 1, 'S', 'uncommon', 1, { draw: 3, exhaust: 1 }, 'Your thoughts, returned with interest.'],
  ['siren-note', 'Siren Note', 1, 'S', 'uncommon', 2, { vuln: 2, weak: 1 }, 'Beautiful. Fatal. Beautiful.'],
  ['wreckers-axe', "Wrecker's Axe", 2, 'A', 'uncommon', 0, { dmg: 15, vuln: 1 }, 'It opens ships and arguments.'],
  ['triple-knell', 'Triple Knell', 2, 'A', 'uncommon', 1, { dmg: 5, hits: 3 }, 'Ding. Ding. Ding.'],
  ['undertakers-coat', "Undertaker's Coat", 1, 'S', 'uncommon', 0, { block: 6, heal: 3 }, 'Many pockets. All final.'],
  ['storm-glass', 'Storm Glass', 1, 'S', 'uncommon', 2, { draw: 1, energy: 1 }, 'The forecast says: now.'],
  ['barnacle-crown', 'Barnacle Crown', 1, 'P', 'uncommon', 1, { pwr: ['draw', 1] }, 'Royalty of the low tide.'],
  ['blood-tide', 'Blood Tide', 1, 'A', 'uncommon', 0, { dmg: 12, loseHp: 3 }, 'The sea accepts payment.'],
  ['mending-psalm', 'Mending Psalm', 2, 'S', 'uncommon', 1, { heal: 9, exhaust: 1 }, 'Verse two is the stitches.'],
  ['gale-force', 'Gale Force', 2, 'A', 'uncommon', 2, { dmg: 11, aoe: 1 }, 'Weather, delivered personally.'],
  ['deep-breath', 'Deep Breath', 0, 'S', 'uncommon', 0, { block: 4, draw: 1, exhaust: 1 }, 'Down where the pressure sings.'],

  // ---- rares (12): run-defining ----
  ['the-ninth-bell', 'The Ninth Bell', 3, 'A', 'rare', 1, { dmg: 12, aoe: 1, vuln: 1 }, 'There were only ever eight.'],
  ['leviathan-heart', 'Leviathan Heart', 2, 'P', 'rare', 0, { pwr: ['str', 2] }, 'It beats in a key of its own.'],
  ['cathedral-flood', 'Cathedral Flood', 3, 'A', 'rare', 0, { dmg: 20, aoe: 1, loseHp: 4 }, 'The nave fills. The choir swims.'],
  ['perfect-pitch', 'Perfect Pitch', 1, 'P', 'rare', 2, { pwr: ['toll', 5] }, 'Every sequence, flawless.'],
  ['saint-of-tides', 'Saint of Tides', 2, 'S', 'rare', 1, { block: 12, heal: 6, draw: 1 }, 'She walks the water backwards.'],
  ['kraken-grasp', 'Kraken Grasp', 2, 'A', 'rare', 0, { dmg: 7, hits: 3, weak: 1 }, 'Eight arms, no negotiation.'],
  ['aurora-venom', 'Aurora Venom', 2, 'S', 'rare', 2, { poison: 8, aoe: 1 }, 'Pretty colours. Ugly prognosis.'],
  ['bellwether', 'Bellwether', 1, 'S', 'rare', 1, { energy: 2, draw: 2, exhaust: 1 }, 'Follow the sound of advantage.'],
  ['abyssal-choir', 'Abyssal Choir', 3, 'P', 'rare', 0, { pwr: ['poison', 3] }, 'The deep has a hymnal.'],
  ['tempest-requiem', 'Tempest Requiem', 2, 'A', 'rare', 2, { dmg: 10, hits: 2, aoe: 1 }, 'A funeral with weather.'],
  ['unbreakable-hull', 'Unbreakable Hull', 2, 'P', 'rare', 0, { pwr: ['block', 6] }, 'The ship refuses, daily.'],
  ['final-toll', 'Final Toll', 3, 'A', 'rare', 2, { dmg: 30, exhaust: 1 }, 'One note ends the argument.'],
];

export const CARDS = RAW_CARDS.map(([id, name, cost, type, rarity, pitch, fx, flavor, hero]) => ({
  id, name, cost, type, rarity, pitch, fx, flavor, hero: hero || null,
}));
export const CARD_BY_ID = Object.fromEntries(CARDS.map((c) => [c.id, c]));
export const POOL_CARDS = CARDS.filter((c) => c.rarity !== 'starter');

const POWER_TEXT = {
  str: (n) => `At the start of your turn, gain <b>${n} Strength</b>.`,
  block: (n) => `At the start of your turn, gain <b>${n} Block</b>.`,
  poison: (n) => `At the start of your turn, apply <b>${n} Poison</b> to ALL enemies.`,
  draw: (n) => `At the start of your turn, draw <b>${n}</b> extra card${n > 1 ? 's' : ''}.`,
  energy: (n) => `At the start of your turn, gain <b>${n} Energy</b>.`,
  toll: (n) => `Your <b>Tolls</b> deal <b>+${n}</b> damage and grant <b>+${n}</b> Block.`,
};

/** Rules text generated from the effect table, so text can never lie. */
export function cardText(fx) {
  const parts = [];
  if (fx.dmg) parts.push(`Deal <b>${fx.dmg}</b> damage${fx.hits ? ` <b>${fx.hits}</b> times` : ''}${fx.aoe ? ' to <b>ALL</b> enemies' : ''}.`);
  if (fx.block) parts.push(`Gain <b>${fx.block} Block</b>.`);
  if (fx.poison) parts.push(`Apply <b>${fx.poison} Poison</b>${fx.aoe ? ' to ALL enemies' : ''}.`);
  if (fx.weak) parts.push(`Apply <b>${fx.weak} Weak</b>${fx.aoe ? ' to ALL enemies' : ''}.`);
  if (fx.vuln) parts.push(`Apply <b>${fx.vuln} Vulnerable</b>${fx.aoe ? ' to ALL enemies' : ''}.`);
  if (fx.str) parts.push(`Gain <b>${fx.str} Strength</b>.`);
  if (fx.draw) parts.push(`Draw <b>${fx.draw}</b> card${fx.draw > 1 ? 's' : ''}.`);
  if (fx.energy) parts.push(`Gain <b>${fx.energy} Energy</b>.`);
  if (fx.heal) parts.push(`Heal <b>${fx.heal} HP</b>.`);
  if (fx.gold) parts.push(`Gain <b>${fx.gold} gold</b>.`);
  if (fx.loseHp) parts.push(`Lose <b>${fx.loseHp} HP</b>.`);
  if (fx.pwr) parts.push(POWER_TEXT[fx.pwr[0]](fx.pwr[1]));
  if (fx.exhaust) parts.push('<b>Exhaust</b>.');
  return parts.join(' ');
}

/** An upgraded copy: bigger numbers, sometimes a cheaper cost. */
export function upgradedFx(card) {
  const fx = { ...card.fx };
  if (fx.dmg) fx.dmg += fx.hits ? 2 : 3;
  if (fx.block) fx.block += 3;
  if (fx.poison) fx.poison += 2;
  if (fx.weak) fx.weak += 1;
  if (fx.vuln) fx.vuln += 1;
  if (fx.heal) fx.heal += 3;
  if (fx.draw && card.cost >= 2) fx.draw += 1;
  if (fx.pwr) fx.pwr = [fx.pwr[0], fx.pwr[1] + 1];
  if (fx.loseHp) fx.loseHp = Math.max(0, fx.loseHp - 1);
  return fx;
}
export function upgradedCost(card) {
  return card.cost >= 3 ? card.cost - 1 : card.cost;
}

/** Resolve a deck instance {id, up} into a playable card view. */
export function cardView(inst) {
  const base = CARD_BY_ID[inst.id];
  if (!base) throw new Error(`unknown card ${inst.id}`);
  const fx = inst.up ? upgradedFx(base) : base.fx;
  return {
    ...base,
    up: !!inst.up,
    fx,
    cost: inst.up ? upgradedCost(base) : base.cost,
    name: base.name + (inst.up ? '+' : ''),
    text: cardText(fx),
    needsTarget: !!(fx.dmg || fx.poison || fx.weak || fx.vuln) && !fx.aoe,
  };
}

export function pitchLabel(pitch) {
  return `${PITCH_MARKS[pitch]} ${PITCH_NAMES[pitch]}`;
}
