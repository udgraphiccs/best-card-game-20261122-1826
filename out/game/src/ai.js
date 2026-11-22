// Vex, the Hollow Dealer — the opponent. Each card is scored by what it is
// worth right now: hurt is worth most, and a killing blow is worth everything.
// The dealer plays the best affordable card, then looks again, until nothing
// worth playing is left. `skill` 1 plays sharp; lower skill sometimes passes
// on a good card, which is how the screenshot scenes steer a win or a loss.

import { playBlocker, playCard } from './engine.js';

/** What one card is worth to `side` in this exact position. */
export function scoreCard(state, side, card, skill) {
  const keeper = state[side];
  const rival = state[side === 'player' ? 'foe' : 'player'];
  let value = 0;
  if (card.damage) {
    value += card.damage * 1.0;
    if (card.damage >= rival.life + rival.shield) value += 100;
  }
  if (card.shield) value += card.shield * 0.7;
  if (card.heal) value += Math.min(card.heal, keeper.maxLife - keeper.life) * 0.6;
  if (card.draw) value += card.draw * 1.6;
  if (card.mana) value += card.mana * 1.2;
  if (card.poison) value += card.poison * 2.2;
  // A card that costs more than the hurt it does is a bad deal on its own.
  value -= card.cost * 0.35;
  // A sloppy dealer sometimes leaves a good card in hand.
  if (skill < 1 && state.rand() > skill) value *= 0.4;
  return value;
}

/**
 * The best card `side` can play now, or null when nothing is worth it.
 * Cards worth less than 1 are held for a later turn.
 */
export function chooseCard(state, side, skill = 1) {
  const keeper = state[side];
  let best = null;
  let bestValue = 1;
  for (const card of keeper.hand) {
    if (playBlocker(state, side, card)) continue;
    const value = scoreCard(state, side, card, skill);
    if (value > bestValue) {
      bestValue = value;
      best = card;
    }
  }
  return best;
}

/** Play a whole turn for `side`: keep playing the best card until none is left. */
export function playTurn(state, side, skill = 1) {
  const played = [];
  for (let guard = 0; guard < 12; guard += 1) {
    const card = chooseCard(state, side, skill);
    if (!card) break;
    played.push(...playCard(state, side, card));
    if (state.phase === 'over') break;
  }
  return played;
}
