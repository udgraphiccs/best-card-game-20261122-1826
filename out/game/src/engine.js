// Starfall Pact — the rules. Two pactkeepers duel with cards: spend mana to
// play a card, hurt the rival, shield yourself, heal, draw or poison. The
// first keeper whose life reaches 0 loses. Playing two cards of the same
// aspect in one turn strikes a Resonance: the second card is +2 stronger.

import {
  ASPECTS, FOE_NAME, MAX_HAND, MAX_MANA, OPENING_HAND, PLAYER_NAME,
  POISON_TURNS, RESONANCE_BONUS, START_LIFE, START_MANA,
} from './config.js';
import { buildDeck, drawCards } from './deck.js';
import { makeRandom } from './random.js';

function freshSide(name, rand) {
  return {
    name,
    life: START_LIFE,
    maxLife: START_LIFE,
    shield: 0,
    mana: START_MANA,
    maxMana: START_MANA,
    deck: buildDeck(rand),
    hand: [],
    discard: [],
    poison: { amount: 0, turns: 0 },
  };
}

/** A new game, shuffled with `seed`. Hands are dealt; the player opens. */
export function newGame(seed) {
  const rand = makeRandom(seed);
  const state = {
    seed,
    rand,
    phase: 'title',
    turn: 1,
    active: 'player',
    player: freshSide(PLAYER_NAME, rand),
    foe: freshSide(FOE_NAME, rand),
    playedAspects: new Set(),
    log: ['The pact is sealed. Two keepers, one table.'],
    winner: null,
    lastPlay: null,
    stats: { turns: 0, cardsPlayed: 0, damageDealt: 0 },
  };
  drawCards(state.player, OPENING_HAND, rand);
  drawCards(state.foe, OPENING_HAND, rand);
  return state;
}

/** Begin a side's turn: mana grows and refills, poison bites, one card drawn. */
export function startTurn(state, side) {
  const keeper = state[side];
  keeper.maxMana = Math.min(MAX_MANA, START_MANA + state.turn - 1);
  keeper.mana = keeper.maxMana;
  state.playedAspects = new Set();
  if (keeper.poison.turns > 0) {
    keeper.life = Math.max(0, keeper.life - keeper.poison.amount);
    keeper.poison.turns -= 1;
    addLog(state, `${keeper.name} suffers ${keeper.poison.amount} poison.`);
  }
  drawCards(keeper, 1, state.rand);
  state.stats.turns += 1;
  checkWinner(state);
}

export function otherSide(side) {
  return side === 'player' ? 'foe' : 'player';
}

export function addLog(state, line) {
  state.log.push(line);
  if (state.log.length > 6) state.log.splice(0, state.log.length - 6);
}

/** Shield soaks hurt first; what is left comes off life. */
function dealDamage(state, target, amount) {
  const keeper = state[target];
  const soaked = Math.min(keeper.shield, amount);
  keeper.shield -= soaked;
  const hurt = amount - soaked;
  keeper.life = Math.max(0, keeper.life - hurt);
  return { soaked, hurt };
}

/** Can `side` play `card` right now? Returns a reason string, or null. */
export function playBlocker(state, side, card) {
  if (state.phase !== 'play') return 'the game is not in play';
  if (state.active !== side) return 'it is not your turn';
  if (!state[side].hand.some((held) => held.uid === card.uid)) return 'not in hand';
  if (state[side].mana < card.cost) return 'not enough mana';
  return null;
}

/**
 * Play a card from `side`'s hand. Resonance: a second card of an aspect
 * already played this turn is +2 to its damage, shield and healing.
 * Returns the lines the table should announce.
 */
export function playCard(state, side, card) {
  const blocker = playBlocker(state, side, card);
  if (blocker) return [`${state[side].name} cannot play ${card.name}: ${blocker}.`];
  const keeper = state[side];
  const rival = state[otherSide(side)];
  const resonance = state.playedAspects.has(card.aspect) ? RESONANCE_BONUS : 0;
  keeper.mana -= card.cost;
  keeper.hand = keeper.hand.filter((held) => held.uid !== card.uid);
  keeper.discard.push(card);
  state.playedAspects.add(card.aspect);
  state.stats.cardsPlayed += 1;
  state.lastPlay = { by: side, card, resonance };
  const aspect = ASPECTS[card.aspect];
  const lines = [`${keeper.name} plays ${card.name}${resonance ? ' — RESONANCE +2!' : ''}.`];
  if (card.damage) {
    const amount = card.damage + resonance;
    const result = dealDamage(state, otherSide(side), amount);
    state.stats.damageDealt += result.hurt;
    lines.push(`${aspect.glyph} ${amount} damage to ${rival.name}${result.soaked ? ` (${result.soaked} soaked by shield)` : ''}.`);
  }
  if (card.shield) {
    keeper.shield += card.shield + resonance;
    lines.push(`${aspect.glyph} ${keeper.name} gains ${card.shield + resonance} shield.`);
  }
  if (card.heal) {
    const healed = Math.min(keeper.maxLife - keeper.life, card.heal + resonance);
    keeper.life += healed;
    lines.push(`${aspect.glyph} ${keeper.name} restores ${healed} life.`);
  }
  if (card.draw) {
    const drawn = drawCards(state[side], card.draw, state.rand);
    lines.push(`${aspect.glyph} ${keeper.name} draws ${drawn} card${drawn === 1 ? '' : 's'}.`);
  }
  if (card.mana) {
    keeper.mana += card.mana;
    lines.push(`${aspect.glyph} ${keeper.name} gains ${card.mana} mana.`);
  }
  if (card.poison) {
    rival.poison = { amount: card.poison, turns: POISON_TURNS };
    lines.push(`${aspect.glyph} ${rival.name} is poisoned (${card.poison} a turn).`);
  }
  for (const line of lines) addLog(state, line);
  checkWinner(state);
  return lines;
}

/** Hand the turn over; the other keeper's turn starts. */
export function endTurn(state) {
  if (state.phase !== 'play') return;
  state.active = otherSide(state.active);
  if (state.active === 'player') state.turn += 1;
  startTurn(state, state.active);
  addLog(state, `${state[state.active].name}'s turn — ${state.turn}.`);
}

/** Set the winner and close the game when a keeper's life reaches 0. */
export function checkWinner(state) {
  if (state.phase === 'over') return;
  if (state.foe.life <= 0) {
    state.winner = 'player';
    state.phase = 'over';
    addLog(state, 'Vex falls. The pact is yours!');
  } else if (state.player.life <= 0) {
    state.winner = 'foe';
    state.phase = 'over';
    addLog(state, 'The pactkeeper falls. Vex claims the table.');
  }
}

export { MAX_HAND };
