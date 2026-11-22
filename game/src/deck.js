// The deck: two copies of every card, shuffled, drawn from the top.
// When the deck runs out, the discard pile is shuffled back in.

import { CARDS, DECK_COPIES } from './config.js';
import { shuffle } from './random.js';

/** A fresh 32-card deck, shuffled with `rand`. Cards are plain data objects. */
export function buildDeck(rand) {
  const deck = [];
  for (const card of CARDS) {
    for (let copy = 0; copy < DECK_COPIES; copy += 1) {
      deck.push({ ...card, uid: `${card.id}-${copy}` });
    }
  }
  return shuffle(deck, rand);
}

/**
 * Draw `count` cards from `side`'s deck into its hand (up to the hand cap),
 * reshuffling the discard pile when the deck runs dry. Returns how many
 * cards were actually drawn.
 */
export function drawCards(side, count, rand) {
  let drawn = 0;
  for (let n = 0; n < count; n += 1) {
    if (side.hand.length >= 7) break;
    if (side.deck.length === 0) {
      if (side.discard.length === 0) break;
      side.deck = shuffle(side.discard.splice(0), rand);
    }
    side.hand.push(side.deck.pop());
    drawn += 1;
  }
  return drawn;
}
