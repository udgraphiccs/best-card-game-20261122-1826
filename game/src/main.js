// Starfall Pact — boot and input. Deals the game, takes clicks and keys,
// and runs Vex's turn one card at a time so the table reads like a duel.
// A `?shot=` query stages a screenshot scene instead of a fresh title.

import { endTurn, newGame, playCard, startTurn } from './engine.js';
import { render } from './render.js';
import { chooseCard } from './ai.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : (Date.now() % 2147483647);
const shot = params.get('shot');

let state = newGame(seed);
let foeBusy = false;

function sleep(milliseconds) {
  return new Promise((resolve) => window.setTimeout(resolve, milliseconds));
}

/** Start a fresh duel from the title screen. */
function startGame() {
  state.phase = 'play';
  startTurn(state, 'player');
  render(state);
}

/** Deal a brand-new game (same seed family, fresh shuffle) and start it. */
function restart() {
  state = newGame((seed + Math.floor(Math.random() * 100000)) % 2147483647);
  foeBusy = false;
  startGame();
}

/** Vex plays its turn, one card at a time, then hands the table back. */
async function runFoeTurn() {
  foeBusy = true;
  render(state);
  await sleep(650);
  while (state.phase === 'play' && state.active === 'foe') {
    const card = chooseCard(state, 'foe', 1);
    if (!card) break;
    playCard(state, 'foe', card);
    render(state);
    await sleep(700);
  }
  foeBusy = false;
  if (state.phase === 'play') {
    endTurn(state);
    render(state);
  }
}

/** The player ends their turn; Vex takes the table. */
function playerEndsTurn() {
  if (foeBusy || state.phase !== 'play' || state.active !== 'player') return;
  endTurn(state);
  render(state);
  if (state.phase === 'play' && state.active === 'foe') void runFoeTurn();
}

/** Play the card with this uid from the player's hand, if the rules allow. */
function tryPlay(uid) {
  if (foeBusy || state.phase !== 'play' || state.active !== 'player') return;
  const card = state.player.hand.find((held) => held.uid === uid);
  if (!card) return;
  playCard(state, 'player', card);
  render(state);
}

document.getElementById('play-button').addEventListener('click', startGame);
document.getElementById('again-button').addEventListener('click', restart);
document.getElementById('end-turn').addEventListener('click', playerEndsTurn);
document.getElementById('player-hand').addEventListener('click', (event) => {
  const card = event.target.closest('.card');
  if (card) tryPlay(card.dataset.uid);
});

window.addEventListener('keydown', (event) => {
  if (event.key >= '1' && event.key <= '7') {
    const card = state.player.hand[Number(event.key) - 1];
    if (card) tryPlay(card.uid);
  } else if (event.key === ' ' || event.key === 'Enter') {
    event.preventDefault();
    if (state.phase === 'title') startGame();
    else if (state.phase === 'over') restart();
    else playerEndsTurn();
  } else if (event.key === 'r' || event.key === 'R') {
    if (state.phase !== 'title') restart();
  }
});

if (shot) {
  stageShot(shot, state);
} else {
  render(state);
}
