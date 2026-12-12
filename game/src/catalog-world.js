// catalog-world.js — heroes, foes, relics, events, potions, achievements.
// The flooded bell-tower has three acts: the Sunken Nave, the Organ Loft and
// the Belfry Deep. Every foe telegraphs its next move as an intent chip.

export const ACTS = [
  { name: 'Act I — The Sunken Nave', sub: 'Pews drift like slow boats. Something rings below.', hue: 190 },
  { name: 'Act II — The Organ Loft', sub: 'Pipes breathe seawater. The hymns have teeth.', hue: 265 },
  { name: 'Act III — The Belfry Deep', sub: 'The Drowned Bell itself is awake, and listening.', hue: 18 },
];

export const HEROES = [
  {
    id: 'mara', name: 'Mara', role: 'The Belldiver', hp: 72, hue: 42, shape: 'diver',
    blurb: 'A salvage diver who rings the tower bells by hand, one drowned note at a time. Balanced, brave, and always counting the sequence.',
    toll: 'TOLL: deal 8 damage to ALL enemies and gain 6 Block.',
    deck: ['bell-stroke', 'bell-stroke', 'bell-stroke', 'bell-stroke', 'harbor-guard', 'harbor-guard', 'harbor-guard', 'harbor-guard', 'first-toll', 'first-toll'],
  },
  {
    id: 'ivo', name: 'Ivo', role: 'The Wreckwright', hp: 84, hue: 205, shape: 'wright',
    blurb: 'A shipwright who rivets himself into his own hull. Slow to start, then an avalanche of iron, Block and Strength.',
    toll: 'TOLL: gain 10 Block and 1 Strength.',
    deck: ['rivet-hammer', 'rivet-hammer', 'rivet-hammer', 'rivet-hammer', 'hull-plate', 'hull-plate', 'hull-plate', 'hull-plate', 'keel-anchor', 'keel-anchor'],
  },
  {
    id: 'sable', name: 'Sable', role: 'The Lantern Nun', hp: 64, hue: 140, shape: 'nun',
    blurb: 'She tends the green lanterns of the drowned choir. Fragile, patient, and her Poison does the praying for her.',
    toll: 'TOLL: apply 4 Poison to ALL enemies and draw 2 cards.',
    deck: ['lantern-prick', 'lantern-prick', 'lantern-prick', 'lantern-prick', 'veil-of-ash', 'veil-of-ash', 'veil-of-ash', 'veil-of-ash', 'grave-candle', 'grave-candle'],
  },
];
export const HERO_BY_ID = Object.fromEntries(HEROES.map((h) => [h.id, h]));

// [id, name, act, hp, shape, hue, kind, intent pattern, flavour]
const RAW_ENEMIES = [
  // Act I — the Sunken Nave
  ['pew-crab', 'Pew Crab', 1, 34, 'crab', 14, 'normal', [['atk', 7], ['block', 6], ['atk', 9]], 'It genuflects, then pinches.'],
  ['hymn-jelly', 'Hymn Jelly', 1, 28, 'jelly', 300, 'normal', [['hex', 'weak'], ['atk', 6], ['atk', 8]], 'It pulses in 4/4 time.'],
  ['candle-wisp', 'Candle Wisp', 1, 24, 'wisp', 45, 'normal', [['atk', 8], ['atk', 5], ['buff', 2]], 'A flame that refused the water.'],
  ['silt-eel', 'Silt Eel', 1, 38, 'eel', 160, 'normal', [['atk', 6], ['atk2', 4], ['block', 5]], 'Half rope, half grudge.'],
  ['collection-clam', 'Collection Clam', 1, 44, 'clam', 35, 'normal', [['block', 9], ['atk', 10], ['block', 7]], 'It passes itself around.'],
  ['urchin-usher', 'Urchin Usher', 1, 32, 'urchin', 275, 'normal', [['atk', 7], ['hex', 'vuln'], ['atk', 9]], 'Seats you. Permanently.'],
  ['drowned-acolyte', 'Drowned Acolyte', 1, 52, 'wisp', 190, 'elite', [['buff', 2], ['atk', 11], ['hex', 'weak'], ['atk', 13]], 'Still serving. Still soaking.'],
  ['brass-choirboy', 'Brass Choirboy', 1, 58, 'bell', 42, 'elite', [['atk2', 5], ['block', 10], ['atk', 14]], 'Cast, not born. Sings in dents.'],
  ['mother-of-pews', 'Mother of Pews', 1, 94, 'clam', 20, 'boss', [['atk', 11], ['block', 10], ['atk2', 6], ['hex', 'vuln'], ['atk', 14]], 'She keeps every seat filled.'],
  // Act II — the Organ Loft
  ['pipe-serpent', 'Pipe Serpent', 2, 56, 'serpent', 150, 'normal', [['atk', 11], ['hex', 'weak'], ['atk2', 6]], 'It lives in the lowest stop.'],
  ['stop-knob-golem', 'Stop-Knob Golem', 2, 68, 'bell', 210, 'normal', [['block', 12], ['atk', 14], ['buff', 2]], 'Pull it and something happens.'],
  ['reed-ray', 'Reed Ray', 2, 48, 'ray', 185, 'normal', [['atk2', 6], ['atk', 12], ['block', 8]], 'It glides on a held note.'],
  ['fugue-jellies', 'Fugue Jellies', 2, 44, 'jelly', 320, 'normal', [['hex', 'vuln'], ['atk', 10], ['atk', 12]], 'One theme, many stings.'],
  ['bellows-crab', 'Bellows Crab', 2, 62, 'crab', 8, 'normal', [['atk', 12], ['buff', 3], ['atk', 15]], 'It breathes for the whole organ.'],
  ['lantern-angler', 'Lantern Angler', 2, 54, 'lantern', 50, 'normal', [['poison', 3], ['atk', 11], ['hex', 'weak']], 'The light is the hook.'],
  ['organist-ghost', 'The Organist', 2, 86, 'wisp', 255, 'elite', [['atk2', 7], ['hex', 'vuln'], ['atk', 16], ['block', 12]], 'Ten fingers. No hands.'],
  ['counterpoint-eel', 'Counterpoint Eel', 2, 80, 'eel', 175, 'elite', [['atk', 13], ['atk', 13], ['buff', 2], ['atk2', 8]], 'It answers every note you play.'],
  ['the-great-organ', 'The Great Organ', 2, 134, 'bell', 265, 'boss', [['atk2', 7], ['block', 14], ['hex', 'weak'], ['atk', 17], ['buff', 3]], 'Ten thousand pipes. One opinion.'],
  // Act III — the Belfry Deep
  ['clapper-hound', 'Clapper Hound', 3, 74, 'serpent', 28, 'normal', [['atk', 15], ['atk2', 8], ['atk', 17]], 'It fetches the tolling.'],
  ['abyss-urchin', 'Abyss Urchin', 3, 66, 'urchin', 290, 'normal', [['hex', 'vuln'], ['atk', 14], ['block', 12]], 'A star that fell the wrong way.'],
  ['toll-wraith', 'Toll Wraith', 3, 70, 'wisp', 220, 'normal', [['hex', 'weak'], ['atk', 16], ['poison', 4]], 'It counts your remaining notes.'],
  ['pressure-ray', 'Pressure Ray', 3, 78, 'ray', 200, 'normal', [['block', 14], ['atk2', 9], ['atk', 18]], 'The deep, folded flat.'],
  ['foundry-brute', 'Foundry Brute', 3, 96, 'crab', 16, 'normal', [['atk', 17], ['buff', 3], ['atk', 21]], 'It casts bells and grudges.'],
  ['green-lantern', 'Green Lantern', 3, 64, 'lantern', 130, 'normal', [['poison', 5], ['hex', 'vuln'], ['atk', 13]], 'Sable will not speak of it.'],
  ['bell-ringer', 'The Bell-Ringer', 3, 118, 'bell', 40, 'elite', [['atk', 18], ['block', 16], ['atk2', 10], ['buff', 3]], 'Arms like ropes. Grip like law.'],
  ['choir-of-wrecks', 'Choir of Wrecks', 3, 108, 'clam', 240, 'elite', [['hex', 'weak'], ['atk2', 9], ['heal', 10], ['atk', 19]], 'Every ship that ever sank, singing.'],
  ['the-drowned-bell', 'THE DROWNED BELL', 3, 188, 'bell', 45, 'boss', [['atk', 16], ['atk2', 9], ['hex', 'vuln'], ['block', 18], ['atk', 21], ['buff', 3]], 'Ring it true, or join the choir.'],
];
export const ENEMIES = RAW_ENEMIES.map(([id, name, act, hp, shape, hue, kind, pattern, flavor]) => ({
  id, name, act, hp, shape, hue, kind, pattern, flavor,
}));
export const ENEMY_BY_ID = Object.fromEntries(ENEMIES.map((e) => [e.id, e]));

// [id, name, glyph, description, hook, amount] — hooks are wired in the engine.
const RAW_RELICS = [
  ['brass-earplug', 'Brass Earplug', '◎', 'Start each combat with 6 Block.', 'combatBlock', 6],
  ['divers-lamp', "Diver's Lamp", '✦', 'Draw 1 extra card on the first turn of combat.', 'firstDraw', 1],
  ['pocket-bell', 'Pocket Bell', '♪', 'Your Tolls grant +4 extra Block.', 'tollBlock', 4],
  ['tuning-fork', 'Tuning Fork', 'Ψ', 'Your Tolls deal +4 extra damage to ALL enemies.', 'tollDamage', 4],
  ['salt-cake', 'Salt Cake', '▣', 'Heal 4 HP after each combat.', 'healAfter', 4],
  ['gilded-rope', 'Gilded Rope', '§', 'Gain 25% more gold from combat.', 'goldPct', 25],
  ['iron-keel', 'Iron Keel', '⚓', 'Start each combat with 1 Strength.', 'combatStr', 1],
  ['echo-shell', 'Echo Shell', '◐', 'Draw 1 card whenever you ring a Toll.', 'tollDraw', 1],
  ['merchants-mark', "Merchant's Mark", '¤', 'Shop prices are 20% lower.', 'shopPct', 20],
  ['warm-blanket', 'Warm Blanket', '▤', 'Resting heals 12 extra HP.', 'restHeal', 12],
  ['second-heart', 'Second Heart', '♥', 'Gain 12 Max HP when picked up.', 'maxHp', 12],
  ['venom-vial', 'Venom Vial', '♧', 'Your Poison applications add +1 stack.', 'poisonPlus', 1],
  ['wide-net', 'Wide Net', '▦', 'Card rewards offer 1 extra choice.', 'rewardPlus', 1],
  ['half-kept-shield', 'Half-Kept Shield', '⛨', 'Keep half your Block at end of turn.', 'keepBlock', 1],
  ['metronome', 'Metronome', '◬', 'Gain 1 Energy on the first turn of combat.', 'firstEnergy', 1],
  ['choir-ribbon', 'Choir Ribbon', '♡', 'Heal 3 HP whenever you ring a Toll.', 'tollHeal', 3],
  ['anchor-charm', 'Anchor Charm', '⚓', 'Start each combat with 10 Block.', 'combatBlock', 10],
  ['storm-compass', 'Storm Compass', '✧', 'Draw 1 extra card every turn.', 'turnDraw', 1],
  ['ember-lantern', 'Ember Lantern', '✺', 'Start each combat with 2 Strength.', 'combatStr', 2],
  ['pearl-ledger', 'Pearl Ledger', '▥', 'Gain 40% more gold from combat.', 'goldPct', 40],
  ['saints-toe', "Saint's Toe", '†', 'Heal 7 HP after each combat.', 'healAfter', 7],
  ['deep-lungs', 'Deep Lungs', '◍', 'Gain 16 Max HP when picked up.', 'maxHp', 16],
  ['resonance-stone', 'Resonance Stone', '◆', 'Your Tolls deal +7 extra damage to ALL enemies.', 'tollDamage', 7],
  ['silk-gloves', 'Silk Gloves', '✂', 'Card removal at shops is free.', 'freeRemove', 1],
  ['captains-key', "Captain's Key", '⚷', 'Gain 1 Energy every turn.', 'turnEnergy', 1],
  ['wax-ear', 'Wax Ear', '◖', 'Weak applied to you lasts 1 turn less.', 'weakResist', 1],
  ['glass-eye', 'Glass Eye', '◉', 'Start each combat: apply 2 Vulnerable to ALL enemies.', 'combatVuln', 2],
  ['toxic-incense', 'Toxic Incense', '♨', 'Start each combat: apply 3 Poison to ALL enemies.', 'combatPoison', 3],
  ['lucky-doubloon', 'Lucky Doubloon', '●', 'Gain 90 gold when picked up.', 'goldNow', 90],
  ['bell-rope', 'Bell Rope', '⌇', 'Your Tolls grant +8 extra Block.', 'tollBlock', 8],
  ['second-bell', 'Second Bell', '♫', 'Draw 2 cards whenever you ring a Toll.', 'tollDraw', 2],
  ['heart-of-the-tower', 'Heart of the Tower', '⬢', 'Gain 1 Energy every turn and Tolls heal 4 HP.', 'heart', 1],
];
export const RELICS = RAW_RELICS.map(([id, name, glyph, desc, hook, amt]) => ({ id, name, glyph, desc, hook, amt }));
export const RELIC_BY_ID = Object.fromEntries(RELICS.map((r) => [r.id, r]));

// [id, name, glyph, description, combat effects]
const RAW_POTIONS = [
  ['fire-flask', 'Fire Flask', '✹', 'Deal 20 damage to an enemy.', { dmg: 20 }],
  ['iron-tonic', 'Iron Tonic', '⛨', 'Gain 14 Block.', { block: 14 }],
  ['swift-elixir', 'Swift Elixir', '≋', 'Draw 3 cards.', { draw: 3 }],
  ['storm-draught', 'Storm Draught', '⚡', 'Gain 2 Energy.', { energy: 2 }],
  ['giants-brew', "Giant's Brew", '⬆', 'Gain 2 Strength.', { str: 2 }],
  ['venom-flask', 'Venom Flask', '♧', 'Apply 7 Poison to ALL enemies.', { poison: 7, aoe: 1 }],
  ['weakening-mist', 'Weakening Mist', '☁', 'Apply 2 Weak to ALL enemies.', { weak: 2, aoe: 1 }],
  ['cracking-salt', 'Cracking Salt', '✦', 'Apply 2 Vulnerable to ALL enemies.', { vuln: 2, aoe: 1 }],
  ['healing-broth', 'Healing Broth', '♥', 'Heal 14 HP.', { heal: 14 }],
  ['bell-oil', 'Bell Oil', '♪', 'Gain 1 Energy and draw 2 cards.', { energy: 1, draw: 2 }],
  ['bomb-keg', 'Bomb Keg', '✸', 'Deal 12 damage to ALL enemies.', { dmg: 12, aoe: 1 }],
  ['ghost-ink', 'Ghost Ink', '◐', 'Gain 8 Block and draw 2 cards.', { block: 8, draw: 2 }],
];
export const POTIONS = RAW_POTIONS.map(([id, name, glyph, desc, fx]) => ({ id, name, glyph, desc, fx }));
export const POTION_BY_ID = Object.fromEntries(POTIONS.map((p) => [p.id, p]));

// [id, name, text, choices:[label, detail, effects]]
// Effects: gold, hp (lose), heal, maxHp, card:'random'|'rare', remove, upgrade, relic, potion.
const RAW_EVENTS = [
  ['singing-statue', 'The Singing Statue', 'A marble saint hums a Low note, waiting for an answer.', [
    ['Hum the Mid note', 'Gain a random card.', { card: 'random' }],
    ['Hum the High note', 'Lose 6 HP, gain a relic.', { hp: 6, relic: 1 }],
    ['Walk away', 'Nothing happens.', {}],
  ]],
  ['wrecked-purse', 'A Wrecked Purse', 'Coins spill from a purse that still smells of the surface.', [
    ['Take the coins', 'Gain 65 gold.', { gold: 65 }],
    ['Leave an offering', 'Lose 20 gold, heal 10 HP.', { gold: -20, heal: 10 }],
  ]],
  ['mirror-pool', 'The Mirror Pool', 'Your reflection plays a card you do not own.', [
    ['Reach in', 'Upgrade a random card.', { upgrade: 1 }],
    ['Break the surface', 'Remove a card from your deck.', { remove: 1 }],
  ]],
  ['drowned-library', 'Drowned Library', 'Waterlogged hymnals, one dry page each.', [
    ['Read the dry pages', 'Gain a random card.', { card: 'random' }],
    ['Sell the bindings', 'Gain 45 gold.', { gold: 45 }],
  ]],
  ['bell-founders-ghost', "The Bell-Founder's Ghost", '"One more casting," he begs. "Lend me your warmth."', [
    ['Lend warmth', 'Lose 8 HP, gain a relic.', { hp: 8, relic: 1 }],
    ['Refuse politely', 'Heal 5 HP.', { heal: 5 }],
  ]],
  ['tide-shrine', 'Tide Shrine', 'Shells arranged in a rising scale: Low, Mid, High.', [
    ['Pray in sequence', 'Heal 12 HP.', { heal: 12 }],
    ['Pray for strength', 'Gain 4 Max HP.', { maxHp: 4 }],
  ]],
  ['gambling-gull', 'The Gambling Gull', 'It shuffles three shells with unsettling skill.', [
    ['Bet 40 gold', 'Win 90 gold or lose the bet (50/50).', { gamble: 40 }],
    ['Decline', 'The gull shrugs, somehow.', {}],
  ]],
  ['organ-pipe-cache', 'Organ-Pipe Cache', 'Something rattles inside the great pipe.', [
    ['Reach inside', 'Gain a potion and 30 gold.', { potion: 1, gold: 30 }],
    ['Blow the pipe', 'Lose 5 HP, gain a rare card.', { hp: 5, card: 'rare' }],
  ]],
  ['confessional', 'The Confessional', 'A voice behind the grate knows your deck by heart.', [
    ['Confess a card', 'Remove a card from your deck.', { remove: 1 }],
    ['Ask absolution', 'Heal 9 HP.', { heal: 9 }],
  ]],
  ['pearl-oyster', 'The Pearl Oyster', 'It opens. The pearl is the size of a plum.', [
    ['Take the pearl', 'Gain 80 gold.', { gold: 80 }],
    ['Feed it a secret', 'Gain 6 Max HP.', { maxHp: 6 }],
  ]],
  ['choir-rehearsal', 'Choir Rehearsal', 'Ghosts practise a rising scale, forever almost in tune.', [
    ['Join the scale', 'Upgrade a random card.', { upgrade: 1 }],
    ['Conduct them', 'Gain a random card.', { card: 'random' }],
  ]],
  ['rusted-vault', 'Rusted Vault', 'The lock is a bell. The key is a note.', [
    ['Ring Low-Mid-High', 'Gain a relic.', { relic: 1 }],
    ['Force it', 'Lose 10 HP, gain 110 gold.', { hp: 10, gold: 110 }],
  ]],
  ['kindly-wreck', 'The Kindly Wreck', 'A beached skiff with dry blankets and a kettle.', [
    ['Rest aboard', 'Heal 14 HP.', { heal: 14 }],
    ['Strip the brass', 'Gain 55 gold.', { gold: 55 }],
  ]],
  ['echo-well', 'The Echo Well', 'Shout a pitch; the well shouts back a better one.', [
    ['Shout Low', 'Gain a random card.', { card: 'random' }],
    ['Shout High', 'Lose 4 HP, upgrade a random card.', { hp: 4, upgrade: 1 }],
  ]],
  ['saints-finger', "Saint's Finger", 'It points, always, at the next room.', [
    ['Take it', 'Gain a relic, lose 5 HP.', { relic: 1, hp: 5 }],
    ['Bury it', 'Heal 8 HP and gain 25 gold.', { heal: 8, gold: 25 }],
  ]],
  ['flooded-observatory', 'Flooded Observatory', 'A telescope aimed down, at the deepest dark.', [
    ['Look down', 'Gain a rare card, lose 7 HP.', { card: 'rare', hp: 7 }],
    ['Chart the currents', 'Gain 50 gold.', { gold: 50 }],
  ]],
  ['mending-nuns', 'The Mending Nuns', 'They stitch sails, wounds and arguments.', [
    ['Accept stitches', 'Heal 16 HP.', { heal: 16 }],
    ['Trade a card', 'Remove a card, gain a random card.', { remove: 1, card: 'random' }],
  ]],
  ['bell-metal-market', 'Bell-Metal Market', 'A crab merchant weighs your shadow, approvingly.', [
    ['Sell your shadow', 'Gain 95 gold, lose 4 Max HP.', { gold: 95, maxHp: -4 }],
    ['Buy a trinket', 'Lose 45 gold, gain a relic.', { gold: -45, relic: 1 }],
  ]],
  ['silent-bell', 'The Silent Bell', 'A bell with no clapper. It waits for a voice.', [
    ['Lend your voice', 'Lose 6 HP, gain a rare card.', { hp: 6, card: 'rare' }],
    ['Listen to the silence', 'Heal 7 HP, gain a potion.', { heal: 7, potion: 1 }],
  ]],
  ['tide-clock', 'The Tide Clock', 'Its hands move with the water, not the hour.', [
    ['Wind it forward', 'Gain 5 Max HP.', { maxHp: 5 }],
    ['Wind it back', 'Heal 12 HP.', { heal: 12 }],
  ]],
  ['wreckers-lantern', "Wrecker's Lantern", 'A false light that lured ships. It still glows.', [
    ['Take the lantern', 'Gain a potion and a random card.', { potion: 1, card: 'random' }],
    ['Douse it', 'Gain 40 gold.', { gold: 40 }],
  ]],
  ['final-rehearsal', 'Final Rehearsal', 'Your own ghost practises the last Toll.', [
    ['Practise together', 'Upgrade a random card and heal 6 HP.', { upgrade: 1, heal: 6 }],
    ['Watch and learn', 'Gain a random card.', { card: 'random' }],
  ]],
];
export const EVENTS = RAW_EVENTS.map(([id, name, text, choices]) => ({
  id, name, text,
  choices: choices.map(([label, detail, fx]) => ({ label, detail, fx })),
}));
export const EVENT_BY_ID = Object.fromEntries(EVENTS.map((e) => [e.id, e]));

export const ACHIEVEMENTS = [
  ['first-toll', 'First Toll', 'Ring the Drowned Bell once.'],
  ['toll-ten', 'Bell-Ringer', 'Ring 10 Tolls in one run.'],
  ['toll-twentyfive', 'Voice of the Tower', 'Ring 25 Tolls in one run.'],
  ['elite-slayer', 'Elite Slayer', 'Defeat an elite foe.'],
  ['boss-slayer', 'Act Breaker', 'Defeat an act boss.'],
  ['bell-silenced', 'The Bell, Silenced', 'Win a run: defeat THE DROWNED BELL.'],
  ['rich', 'Pearl Rich', 'Hold 300 gold at once.'],
  ['big-deck', 'Deep Repertoire', 'Hold a deck of 25 cards.'],
  ['lean-deck', 'One Perfect Note', 'Win a combat with a deck of 12 or fewer cards.'],
  ['poisoner', 'Green Choir', 'Have 20 Poison on one enemy.'],
  ['untouchable', 'Dry Feet', 'Win a combat taking no damage.'],
  ['collector', 'Reliquary', 'Hold 8 relics at once.'],
  ['upgrader', 'Tempered', 'Upgrade 5 cards in one run.'],
  ['big-hit', 'Crescendo!', 'Deal 40+ damage with one card.'],
  ['survivor', 'Still Breathing', 'Win a combat at 5 HP or less.'],
  ['all-heroes', 'Three Voices', 'Start a run with each of the three heroes.'],
];
