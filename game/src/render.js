// Starfall Pact — the table as the player sees it. render() rebuilds the
// visible table from the state: keepers and their life, the hands, the mana
// crystals, the log, and the title and end screens. Cards are plain DOM, so
// they slide, lift on hover and snap into place with CSS alone.

import { ASPECTS } from './config.js';
import { playBlocker } from './engine.js';

function keeperInfo(keeper, isFoe) {
  const percent = Math.max(0, Math.round((keeper.life / keeper.maxLife) * 100));
  const badges = [];
  if (keeper.shield > 0) badges.push(`🛡️ ${keeper.shield} shield`);
  if (keeper.poison.turns > 0) badges.push(`☠️ poison ${keeper.poison.amount} / turn`);
  badges.push(`📚 ${keeper.deck.length} in deck`);
  return `
    <div class="keeper-name">${keeper.name} <span class="tag">${isFoe ? 'RIVAL' : 'PACTKEEPER'}</span></div>
    <div class="lifebar"><div class="fill" style="width:${percent}%"></div><span>❤️ ${keeper.life} / ${keeper.maxLife}</span></div>
    <div class="badges">${badges.map((badge) => `<span class="badge">${badge}</span>`).join('')}</div>`;
}

/** The number a card leads with, and what that number means. */
function mainNumber(card) {
  if (card.damage) return { value: card.damage, label: 'Damage' };
  if (card.shield) return { value: card.shield, label: 'Shield' };
  if (card.heal) return { value: card.heal, label: 'Heal' };
  if (card.draw) return { value: card.draw, label: 'Draw' };
  return { value: card.mana, label: 'Mana' };
}

/** One face-up card. `index` is its key on the keyboard (1-based). */
export function cardElement(card, { playable, index } = {}) {
  const aspect = ASPECTS[card.aspect];
  const main = mainNumber(card);
  const element = document.createElement('div');
  element.className = `card aspect-${card.aspect}${playable ? ' playable' : ''}${playable === false ? ' unaffordable' : ''}`;
  element.dataset.uid = card.uid;
  element.innerHTML = `
    <div class="cost" title="Cost">${card.cost}</div>
    <div class="glyph" title="${aspect.name}">${aspect.glyph}</div>
    <div class="card-name">${card.name}</div>
    <div class="power">${main.value}</div>
    <div class="power-label">${main.label}</div>
    <div class="rule">${card.text}</div>`;
  return element;
}

function cardBackElement() {
  const element = document.createElement('div');
  element.className = 'card-back';
  element.textContent = '✦';
  return element;
}

/** Rebuild the whole visible table from `state`. */
export function render(state) {
  const player = state.player;
  const foe = state.foe;

  document.getElementById('foe-info').innerHTML = keeperInfo(foe, true);
  document.getElementById('player-info').innerHTML = keeperInfo(player, false);

  const turnPill = document.getElementById('turn-pill');
  if (state.phase === 'over') {
    turnPill.textContent = state.winner === 'player' ? '🏆 VICTORY' : '💀 DEFEAT';
  } else if (state.phase === 'title') {
    turnPill.textContent = '✦ THE TABLE AWAITS ✦';
  } else {
    turnPill.textContent = state.active === 'player'
      ? `TURN ${state.turn} — YOUR MOVE`
      : `TURN ${state.turn} — VEX IS THINKING…`;
  }

  const foeHand = document.getElementById('foe-hand');
  foeHand.replaceChildren();
  for (let i = 0; i < foe.hand.length; i += 1) foeHand.appendChild(cardBackElement());
  document.getElementById('foe-count').textContent = `VEX'S HAND · ${foe.hand.length} CARDS`;

  const playerHand = document.getElementById('player-hand');
  playerHand.replaceChildren();
  player.hand.forEach((card, index) => {
    const playable = state.phase === 'play' && state.active === 'player' && !playBlocker(state, 'player', card);
    playerHand.appendChild(cardElement(card, { playable, index: index + 1 }));
  });

  const crystals = document.getElementById('mana-crystals');
  crystals.replaceChildren();
  const total = Math.max(player.maxMana, player.mana);
  for (let i = 0; i < total; i += 1) {
    const dot = document.createElement('div');
    dot.className = `crystal${i < player.mana ? ' full' : ' spent'}`;
    crystals.appendChild(dot);
  }
  document.getElementById('mana-label').textContent = `MANA ${player.mana} / ${player.maxMana}`;
  const played = [...state.playedAspects].map((aspect) => ASPECTS[aspect].name).join(' or ');
  document.getElementById('resonance-note').textContent = played
    ? `✦ Resonance live: a second ${played} card is +2 this turn`
    : '✦ Resonance: a second card of one aspect in a turn is +2';

  const log = document.getElementById('log');
  log.replaceChildren();
  for (const line of state.log) {
    const row = document.createElement('div');
    row.textContent = line;
    log.appendChild(row);
  }

  const endTurn = document.getElementById('end-turn');
  endTurn.disabled = !(state.phase === 'play' && state.active === 'player');
  endTurn.textContent = state.active === 'player' ? 'End Turn ⏎' : 'Vex is playing…';

  document.getElementById('title-screen').classList.toggle('hidden', state.phase !== 'title');
  const endScreen = document.getElementById('end-screen');
  endScreen.classList.toggle('hidden', state.phase !== 'over');
  if (state.phase === 'over') {
    const won = state.winner === 'player';
    document.getElementById('end-title').textContent = won ? 'VICTORY' : 'DEFEAT';
    document.getElementById('end-title').className = `big-result ${won ? 'win' : 'loss'}`;
    document.getElementById('end-subtitle').textContent = won
      ? 'Vex falls. The pact — and the table — are yours.'
      : 'Vex claims the pact. Shuffle up and deal again.';
    document.getElementById('end-stats').innerHTML =
      `Turns played: <b>${state.turn}</b> &nbsp;·&nbsp; Cards played: <b>${state.stats.cardsPlayed}</b>` +
      ` &nbsp;·&nbsp; Damage dealt: <b>${state.stats.damageDealt}</b>` +
      ` &nbsp;·&nbsp; Your life: <b>${player.life}</b> &nbsp;·&nbsp; Vex's life: <b>${foe.life}</b>`;
  }

  const status = document.getElementById('status');
  if (status) status.textContent = state.log[state.log.length - 1] ?? '';
}
