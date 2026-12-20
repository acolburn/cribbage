<script setup>
import { ref } from "vue";
import PlayingCard from "./components/PlayingCard.vue";
import { createDeck, shuffleDeck, dealHands } from "./utils/deck.js";
import { scoreHand } from "./utils/scoring.js";
import {
  canPlayCard,
  getNextPeggingCount,
  scorePeggingPlay,
  hasPlayableCard,
  scoreGo,
} from "./utils/pegging.js";

const deck = ref(createDeck());
const dealer = ref("player1");
const turn = ref("player1");
const scores = ref({ player1: 0, player2: 0 });
const winner = ref(null);
const statusMessage = ref("");
const phase = ref("idle");
const hands = ref({ player1: [], player2: [] }); // hands kept by player, for counting
const peggingHands = ref({ player1: [], player2: [] }); // hands that shrink during pegging
const crib = ref([]);
const cutCard = ref(null);
const peggingPile = ref([]);
const peggingCount = ref(0);
const lastPlayedBy = ref(null);
const countingResults = ref(null);
const selectedCardIds = ref({ player1: [], player2: [] });

function startNewGame() {
  // reset game level state
  scores.value = { player1: 0, player2: 0 };
  winner.value = null;
  dealer.value = "player1";
  // deal new round
  dealRound();
}

// Used at the start of every round. Phase switches to "discarding". Dealer previously set to "player1"
// (the dealer stays fixed for the whole round). hands.player1 and hands.player2 each hold 6 cards.
// crib, cutCard, peggingPile, and peggingCount are all completely empty / 0.
function dealRound() {
  // reset all round specific piles and flags
  crib.value = [];
  cutCard.value = null;
  peggingPile.value = [];
  peggingCount.value = 0;
  lastPlayedBy.value = null;
  countingResults.value = null;
  selectedCardIds.value = { player1: [], player2: [] };
  // shuffle and deal fresh deck
  // store the new hands
  dealNewHands();
  phase.value = "discarding";
  turn.value = "player1";
  statusMessage.value = "Discard 2 cards to the crib";
}

function dealNewHands() {
  const newDeck = createDeck();
  deck.value = shuffleDeck(newDeck);
  const dealt = dealHands(deck.value);
  hands.value = {
    player1: dealt.player1Hand,
    player2: dealt.player2Hand,
  };
  deck.value = dealt.remainingDeck;
}

// inputs: playerKey ("player1" or "player2"), points (number), and
// reason (a short message like "Fifteen for 2!")
function addPointsToPlayerScore(playerKey, points, reason) {
  if (points <= 0 || winner.value) {
    return false;
  }
  // add points to player score, display message
  scores.value[playerKey] += points;
  statusMessage.value = reason;
  // check whether game is now over
  if (scores.value[playerKey] >= 121) {
    winner.value = playerKey;
    phase.value = "gameOver";
    return true;
  }
  return false;
}

// input playerKey ("player1" or "player2") and an array of 2 card IDs (cardIds)
// note that cardIds are strings used to ID cards ("KH", "6C", etc.), but not card objects themselves
// Player 1 picks 2 cards from their 6-card hand. Those 2 cards leave hands.player1 (now 4 cards) and
// land in crib (now 2 cards). Player 2 picks 2 cards from their 6-card hand.
// Those 2 cards leave hands.player2 (now 4 cards) and land in crib (now 4 cards).
// Because crib just hit 4 cards, three things happen automatically: Each player's 4 kept cards
// are copied into peggingHands (so hands stays untouched with 4 cards for counting later,
// while peggingHands can shrink during play). One card is flipped into cutCard.
// If it's a Jack, addPointsToPlayerScore gives 2 points to dealer ("player1") and checks if they
// hit 121. phase switches to "pegging", and turn is set to the non-dealer ("player2").
function discardToCrib(playerKey, cardIds) {
  // make sure player discarding 2 cards, and only discard once
  if (
    phase.value !== "discarding" ||
    cardIds.length !== 2 ||
    hands.value[playerKey].length !== 6
  ) {
    return;
  }
  // push card objects to crib
  // and remove card objects from hand
  const hand = hands.value[playerKey];
  let i = hand.findIndex((card) => card.id === cardIds[0]);
  if (i !== -1) {
    crib.value.push(hand[i]);
    hand.splice(i, 1);
  }
  i = hand.findIndex((card) => card.id === cardIds[1]);
  if (i !== -1) {
    crib.value.push(hand[i]);
    hand.splice(i, 1);
  }

  // do this once crib is complete, i.e., 2nd player discard
  if (crib.value.length === 4) {
    // Copy the 4 remaining cards from each hand into peggingHands.value.
    peggingHands.value = {
      player1: [...hands.value["player1"]],
      player2: [...hands.value["player2"]],
    };

    // Draw/flip cutCard.value from deck.value.
    cutCard.value = deck.value[0];

    // Check His Heels
    if (cutCard.value.rank === "J") {
      if (addPointsToPlayerScore(dealer.value, 2, "His Heels for 2!")) {
        // game is over
        return;
      }
    }

    // Switch phase.value to "pegging" and set turn.value to the non-dealer
    phase.value = "pegging";
    turn.value = dealer.value === "player1" ? "player2" : "player1";
    statusMessage.value =
      cutCard.value.rank === "J"
        ? `His Heels for 2! ${turn.value} starts pegging.`
        : `${turn.value} starts pegging.`;
  }
}

// peggingPile and peggingCount are the cards played on the table as players count up toward 31.
// Player 2 plays a card: it leaves peggingHands.player2, joins peggingPile, increases peggingCount, and sets lastPlayedBy to "player2".
// If that card makes a 15, pair, run, or 31, addPointsToPlayerScore immediately updates scores and checks for 121.
// Players keep taking turns swapping turn back and forth:
// If the count hits 31 (or neither player can play under 31): peggingCount resets to 0 and peggingPile clears to empty,
// and lastPlayedBy gets the Go/last-card point (unless 31 was already scored). Anyone still holding cards in peggingHands starts counting up from 0 again.
// If one player can't play but the other still can: statusMessage says "Opponent says Go" and turn stays
// with the player who can still play.
// When both peggingHands.player1 and peggingHands.player2 are empty (all 8 cards have been played),
// the last player gets 1 point (if the count wasn't already 31) and phase switches to "counting".
function playPeggingCard(playerKey, cardId) {
  // 1. Validate the turn and card:
  // Return early if it's not the pegging phase or it's not the player's turn
  if (phase.value !== "pegging" || playerKey !== turn.value) {
    return;
  }
  // Find the card object in peggingHand. Return early if not found or can't be played legally
  const i = peggingHands.value[playerKey].findIndex(
    (card) => card.id === cardId,
  );
  if (
    i === -1 ||
    !canPlayCard(peggingHands.value[playerKey][i], peggingCount.value)
  ) {
    return;
  }
  // 2. Play the card & update count:
  // Remove card from peggingHand
  const [removedCard] = peggingHands.value[playerKey].splice(i, 1);
  // push it onto peggingPile
  peggingPile.value.push(removedCard);
  // update peggingCount
  peggingCount.value += removedCard.value;
  // set lastPlayedBy = playerKey.
  lastPlayedBy.value = playerKey;
  statusMessage.value = `${playerKey} played ${removedCard.id}.`;
  // 3. Score the play:
  // Calculate points earned
  const { points, reasons } = scorePeggingPlay(peggingPile.value);
  // If any points were earned, add them to player's score
  if (points > 0) {
    if (addPointsToPlayerScore(playerKey, points, reasons.join(", "))) {
      return; // return if game over
    }
  }
  // 4. If all 8 cards have been played (End of Pegging):
  if (
    peggingHands.value.player1.length === 0 &&
    peggingHands.value.player2.length === 0
  ) {
    // award point for last card (assuming it's not 31, which was already scored), move to counting phase
    if (peggingCount.value !== 31) {
      const { points, reasons } = scoreGo(peggingCount.value);
      if (
        addPointsToPlayerScore(lastPlayedBy.value, points, reasons.join(", "))
      ) {
        return;
      }
    }
    phase.value = "counting";
    scoreShow();
    if (!winner.value) {
      statusMessage.value = "Counting complete.";
    }
    return;
  }
  // 5. Handle turn switching, "31" resets, and "Go":
  const opponent = playerKey === "player1" ? "player2" : "player1";
  // if total's 31
  if (peggingCount.value === 31) {
    // reset the count
    peggingCount.value = 0;
    peggingPile.value = [];
    // it's opponent turn if they still have cards
    turn.value = peggingHands.value[opponent].length > 0 ? opponent : playerKey;
  }
  //total's not 31; if opponent can play, it's their turn
  else if (hasPlayableCard(peggingHands.value[opponent], peggingCount.value)) {
    turn.value = opponent;
  }
  // total's not 31; if opponent can't play, and player can, it's player's turn
  else if (hasPlayableCard(peggingHands.value[playerKey], peggingCount.value)) {
    turn.value = playerKey;
    statusMessage.value += " Opponent says Go.";
  }

  // finally, if neither player can play, pegging sequence starts again
  else {
    const { points, reasons } = scoreGo(peggingCount.value);
    if (
      addPointsToPlayerScore(lastPlayedBy.value, points, reasons.join(", "))
    ) {
      return;
    }
    peggingCount.value = 0;
    peggingPile.value = [];
    turn.value = peggingHands.value[opponent].length > 0 ? opponent : playerKey;
  }
}

// counting the hands after pegging play done
function scoreShow() {
  const dlr = dealer.value;
  const nonDlr = dlr === "player1" ? "player2" : "player1";
  // reset from old rounds
  countingResults.value = {
    nonDealer: null,
    dealer: null,
    crib: null,
  };
  // score non-dealer's hand; scoreHand() returns total, explanation for the points
  const nonDealerResult = scoreHand(hands.value[nonDlr], cutCard.value, false);
  countingResults.value.nonDealer = {
    player: nonDlr,
    ...nonDealerResult, // keeps both total and explanation together, e.g., {player:nonDlr, total:2, explanation:["15 for 2"]}
  };
  // end game immediately if non-dealer's got enough points
  if (
    addPointsToPlayerScore(
      nonDlr,
      nonDealerResult.total,
      `Hand for ${nonDealerResult.total}`,
    )
  ) {
    return;
  }

  // score dealer's hand (same pattern as non-dealer)
  const dealerResult = scoreHand(hands.value[dlr], cutCard.value, false);
  countingResults.value.dealer = {
    player: dlr,
    ...dealerResult,
  };
  if (
    addPointsToPlayerScore(
      dlr,
      dealerResult.total,
      `Hand for ${dealerResult.total}`,
    )
  ) {
    return;
  }
  // score crib
  const cribResult = scoreHand(crib.value, cutCard.value, true);
  countingResults.value.crib = {
    player: dlr,
    ...cribResult,
  };
  if (
    addPointsToPlayerScore(
      dlr,
      cribResult.total,
      `Crib for ${cribResult.total}`,
    )
  ) {
    return;
  }
  // Don't want to automatically move to the next phase, so players have time to read explanation before moving on
  // startNextRound() is button handler for when you're ready to move on
}

function startNextRound() {
  // if the game's over, move on
  if (winner.value) {
    return;
  }
  // switch dealer
  dealer.value = dealer.value === "player1" ? "player2" : "player1";
  dealRound();
}

function cardClick(card, playerKey) {
  // card.id identifies the card that was clicked,e.g., "KH", "2S"
  // Clicking selects card for crib (only) during discarding phase & while player's hand still has 6 cards
  if (phase.value === "discarding" && hands.value[playerKey].length === 6) {
    // identify the playerKey for the hand the selected cards are from
    const selectedHand = selectedCardIds.value[playerKey];

    // add (or remove) selected card from selectedCardIds array
    if (selectedHand.includes(card.id)) {
      selectedCardIds.value[playerKey] = selectedHand.filter(
        (id) => id !== card.id,
      );
    } else {
      // don't let them add more than two cards for crib
      if (selectedHand.length >= 2) return;
      selectedCardIds.value[playerKey] = [...selectedHand, card.id];
    }
  }
}

function addToCrib(playerKey) {
  // playerKey is 'player1' or 'player2'
  discardToCrib(playerKey, selectedCardIds.value[playerKey]);
  // clearing array also makes button disappear
  selectedCardIds.value[playerKey] = [];
}
</script>

<template>
  <div class="app-container">
    <header class="topbar">
      <h1>Cribbage</h1>
    </header>
    <div class="hand">
      <PlayingCard
        v-for="card in hands.player2"
        :card="card"
        :key="card.id"
        @click="cardClick(card, 'player2')"
        :selected="selectedCardIds.player2.includes(card.id)"
      />
    </div>
    <button
      v-if="selectedCardIds.player2.length === 2"
      @click="addToCrib('player2')"
    >
      Add to Crib
    </button>
    <div class="cut-cards">
      <PlayingCard class="cut-card" :card="deck[0]" :faceDown="true" />
      <PlayingCard v-if="cutCard" class="cut-card" :card="cutCard" />
      <div v-else class="cut-card cut-card-placeholder"></div>
    </div>
    <div class="hand">
      <PlayingCard
        v-for="card in hands.player1"
        :card="card"
        :key="card.id"
        @click="cardClick(card, 'player1')"
        :selected="selectedCardIds.player1.includes(card.id)"
      />
    </div>
    <button
      v-if="selectedCardIds.player1.length === 2"
      @click="addToCrib('player1')"
    >
      Add to Crib
    </button>
    <button @click="startNewGame">Start New Game</button>
  </div>
</template>

<style scoped>
.app-container {
  box-sizing: border-box;
  min-height: 100vh;
  background: radial-gradient(#1f6b3a 0%, #145229 55%, #0a3018 100%);
  padding: 8px;
  display: flex;
  flex-direction: column;
  gap: 24px;
}
.topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.5rem;
  position: relative;
  z-index: 1;
}

.topbar h1 {
  margin: 0;
  font-size: clamp(1.1rem, 2.5vw, 1.7rem);
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: #f5e7b8;
}
.hand {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  max-width: 720px;
  gap: 4px;
}

/* cut-card classes designed so cards will be same size as those in hands,
centered, with a small gap between them */
.cut-cards {
  display: flex;
  /* centers card inside container: */
  justify-content: start;
  width: 100%;
  max-width: 720px;
  gap: 8px;
}

.cut-cards .cut-card {
  width: calc((100% - 20px) / 6);
}

.cut-card-placeholder {
  box-sizing: border-box;
  max-width: 120px;
  aspect-ratio: 2.5 / 3.5;
  border: 2px dashed rgba(245, 231, 184, 0.35);
  border-radius: 6px;
  display: grid;
  place-items: center;
}

.app-container button {
  padding: 11px 28px;
  border: 0;
  border-radius: 999px;
  background: linear-gradient(#7fb8e0, #3a7fb5);
  color: #04202f;
  font:
    600 18px/1.5 system-ui,
    -apple-system,
    "Segoe UI",
    sans-serif;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
  cursor: pointer;
  transition: filter 0.12s;
}

.app-container button:hover {
  filter: brightness(1.05);
}
</style>
