// The screenshot scenes behind ?shot=title|play|win|loss. Each one plays the
// real rules forward from a fresh game with a fixed seed, both sides driven
// by the same dealer logic that plays a live game: the play scene stops
// mid-duel, the win scene lets a sharp player beat a sloppy Vex, and the
// loss scene does the reverse. The frame is what a real game looks like.

import { endTurn, startTurn } from './engine.js';
import { playTurn } from './ai.js';
import { render } from './render.js';

/** Play full rounds: the player, then Vex, then back to the player. */
function simulateRounds(state, rounds, playerSkill, foeSkill) {
  for (let round = 0; round < rounds && state.phase === 'play'; round += 1) {
    playTurn(state, 'player', playerSkill);
    if (state.phase !== 'play') break;
    endTurn(state);
    playTurn(state, 'foe', foeSkill);
    if (state.phase !== 'play') break;
    endTurn(state);
  }
}

/**
 * Set `state` to the named scene (title, play, win or loss; any other name
 * is the title) and draw it.
 */
export function stageShot(name, state) {
  if (name !== 'play' && name !== 'win' && name !== 'loss') {
    render(state);
    return;
  }
  state.phase = 'play';
  startTurn(state, 'player');
  if (name === 'play') {
    simulateRounds(state, 4, 1, 1);
  } else if (name === 'win') {
    simulateRounds(state, 60, 1, 0.4);
  } else {
    simulateRounds(state, 60, 0.4, 1);
  }
  render(state);
}
