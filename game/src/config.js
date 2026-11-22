// Starfall Pact — card and table constants.
// Every card belongs to one of four aspects. An aspect is a suit: a colour, a
// glyph and a flavour, told apart by colour and shape, never by text alone.

export const START_LIFE = 30;
export const START_MANA = 3;
export const MAX_MANA = 10;
export const OPENING_HAND = 4;
export const MAX_HAND = 7;
export const DECK_COPIES = 2;
export const RESONANCE_BONUS = 2;
export const POISON_TURNS = 2;

export const ASPECTS = {
  ember: { name: 'Ember', glyph: '🔥', colour: '#e5484d', dark: '#7f1d1d', text: '#ffd7d7' },
  tide: { name: 'Tide', glyph: '💧', colour: '#3e9bff', dark: '#123a6b', text: '#d7e9ff' },
  thorn: { name: 'Thorn', glyph: '🌿', colour: '#46a758', dark: '#173f22', text: '#d9f2dd' },
  gale: { name: 'Gale', glyph: '⚡', colour: '#f5b83d', dark: '#6b4d08', text: '#ffefc4' },
};

// A card is one line of rules: cost to play, and one effect object.
// damage: hurt the rival. shield: block that much hurt. heal: restore life.
// draw: take cards. mana: gain mana this turn. poison: hurt at the rival's
// next turns. A card with more than one field does all of them, in that order.
export const CARDS = [
  { id: 'cinder-spark', name: 'Cinder Spark', aspect: 'ember', cost: 1, damage: 2, text: 'Deal 2 damage.' },
  { id: 'flame-lash', name: 'Flame Lash', aspect: 'ember', cost: 2, damage: 4, text: 'Deal 4 damage.' },
  { id: 'wildfire', name: 'Wildfire', aspect: 'ember', cost: 5, damage: 9, text: 'Deal 9 damage.' },
  { id: 'ember-imp', name: 'Ember Imp', aspect: 'ember', cost: 2, damage: 3, draw: 1, text: 'Deal 3 damage. Draw a card.' },
  { id: 'deep-ward', name: 'Deep Ward', aspect: 'tide', cost: 2, shield: 6, text: 'Gain 6 shield.' },
  { id: 'moonwell', name: 'Moonwell', aspect: 'tide', cost: 3, heal: 7, text: 'Restore 7 life.' },
  { id: 'riptide', name: 'Riptide', aspect: 'tide', cost: 3, damage: 4, shield: 3, text: 'Deal 4 damage. Gain 3 shield.' },
  { id: 'stillwater', name: 'Stillwater', aspect: 'tide', cost: 1, draw: 2, text: 'Draw 2 cards.' },
  { id: 'bramble-snare', name: 'Bramble Snare', aspect: 'thorn', cost: 2, damage: 3, poison: 2, text: 'Deal 3 damage. Poison 2.' },
  { id: 'thornmail', name: 'Thornmail', aspect: 'thorn', cost: 2, damage: 2, shield: 4, text: 'Deal 2 damage. Gain 4 shield.' },
  { id: 'rootbind', name: 'Rootbind', aspect: 'thorn', cost: 4, damage: 6, poison: 3, text: 'Deal 6 damage. Poison 3.' },
  { id: 'spore-bloom', name: 'Spore Bloom', aspect: 'thorn', cost: 1, heal: 3, draw: 1, text: 'Restore 3 life. Draw a card.' },
  { id: 'swift-gust', name: 'Swift Gust', aspect: 'gale', cost: 1, damage: 2, mana: 1, text: 'Deal 2 damage. Gain 1 mana.' },
  { id: 'stormcall', name: 'Stormcall', aspect: 'gale', cost: 4, damage: 7, text: 'Deal 7 damage.' },
  { id: 'zephyr-step', name: 'Zephyr Step', aspect: 'gale', cost: 2, draw: 2, mana: 1, text: 'Draw 2 cards. Gain 1 mana.' },
  { id: 'lightning-vow', name: 'Lightning Vow', aspect: 'gale', cost: 6, damage: 12, text: 'Deal 12 damage.' },
];

export const FOE_NAME = 'Vex, the Hollow Dealer';
export const PLAYER_NAME = 'You, the Pactkeeper';
export const GAME_TITLE = 'Starfall Pact';
