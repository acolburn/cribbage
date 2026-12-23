<script setup>
import { ref } from "vue";
import PlayingCard from "./components/PlayingCard.vue";

import { useCribbageGame } from "./composables/useCribbageGame.js";

const {
  phase,
  deck,
  hands,
  peggingHands,
  crib,
  dealer,
  cutCard,
  peggingPile,
  peggingCount,
  statusMessage,
  countingResults,
  discardToCrib,
  startNewGame,
  startNextRound,
  playPeggingCard,
  scoreShow,
} = useCribbageGame();

const selectedCardIds = ref({ player1: [], player2: [] });

function handleStartNewGame() {
  // selectedCardIds cleared here, rather than useCribbageGame.js, because it's storing
  // values for cards player have clicked (not cards in hands or crib). It's UI-related.
  selectedCardIds.value = { player1: [], player2: [] };
  startNewGame();
}

function handleStartNextRound() {
  // selectedCardIds cleared here, rather than useCribbageGame.js, because it's storing
  // values for cards player have clicked (not cards in hands or crib). It's UI-related.
  if (startNextRound()) {
    selectedCardIds.value = { player1: [], player2: [] };
  }
}

function cardClick(card, playerKey) {
  // card.id identifies the card that was clicked, e.g., "K♥", "2♠"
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
  } else if (phase.value === "pegging") {
    playPeggingCard(playerKey, card.id);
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
    <!-- Player 2's hand -->
    <!-- One loop for during pegging ... -->
    <div v-if="phase === 'pegging'" class="hand">
      <PlayingCard
        v-for="card in peggingHands.player2"
        :card="card"
        :key="card.id"
        @click="cardClick(card, 'player2')"
      />
    </div>
    <!-- ... And another loop for the rest of the time   -->
    <div v-else class="hand">
      <PlayingCard
        v-for="card in hands.player2"
        :card="card"
        :key="card.id"
        @click="cardClick(card, 'player2')"
        :selected="selectedCardIds.player2.includes(card.id)"
      />
      <div
        v-if="crib.length === 4 && dealer === 'player2'"
        class="crib-marker crib-marker-in-hand"
      >
        CRIB
      </div>
    </div>
    <button
      v-if="selectedCardIds.player2.length === 2"
      @click="addToCrib('player2')"
    >
      Add to Crib
    </button>
    <!-- Center Section  -->
    <div class="cut-cards">
      <!-- Display cut card, facedown before the cut  -->
      <PlayingCard v-if="cutCard" class="cut-card" :card="cutCard" />
      <PlayingCard v-else class="cut-card" :card="deck[0]" :faceDown="true" />
      <!-- Display crib marker (after first discard)  -->
      <div v-if="crib.length === 2" class="crib-marker cut-card">CRIB</div>
      <!-- Display cards and count during pegging  -->
      <template v-if="phase === 'pegging'">
        <div class="pegging-pile">
          <PlayingCard
            v-for="(card, index) in peggingPile"
            :key="card.id"
            :card="card"
            class="pegging-card"
            :style="{ gridColumn: `${index + 1}/span 2` }"
          />
        </div>
        <div class="pegging-count">
          <div>Count: {{ peggingCount }}</div>
          <div>{{ statusMessage }}</div>
        </div>
      </template>
    </div>
    <!-- Status area below pegging area, still center  -->
    <div v-if="statusMessage.length > 0" class="status-message">
      {{ statusMessage }}
    </div>
    <button
      v-if="phase === 'counting' && !countingResults"
      class="score-hands-button"
      @click="scoreShow()"
    >
      Score Hands
    </button>
    <!-- Player 1's hand -->
    <!-- One loop for during pegging ... -->
    <div v-if="phase === 'pegging'" class="hand">
      <PlayingCard
        v-for="card in peggingHands.player1"
        :card="card"
        :key="card.id"
        @click="cardClick(card, 'player1')"
      />
    </div>
    <!-- ... And another for the rest of the time -->
    <div v-else class="hand">
      <PlayingCard
        v-for="card in hands.player1"
        :card="card"
        :key="card.id"
        @click="cardClick(card, 'player1')"
        :selected="selectedCardIds.player1.includes(card.id)"
      />
      <div
        v-if="crib.length === 4 && dealer === 'player1'"
        class="crib-marker crib-marker-in-hand"
      >
        CRIB
      </div>
    </div>
    <button
      v-if="selectedCardIds.player1.length === 2"
      @click="addToCrib('player1')"
    >
      Add to Crib
    </button>
    <button @click="handleStartNewGame">Start New Game</button>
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

.crib-marker {
  box-sizing: border-box;
  width: 100%;
  max-width: 120px;
  aspect-ratio: 120 / 168;
  border: 1px solid #333;
  border-radius: 4px;
  display: grid;
  place-items: center;
  background: repeating-linear-gradient(
    45deg,
    #1a5490 0 10px,
    #2a6ca8 10px 20px
  );
  color: white;
  font:
    bold 16px system-ui,
    sans-serif;
  text-shadow: 0 1px 3px #000;
}

.cut-cards .crib-marker {
  margin-left: 64px;
}

.crib-marker-in-hand {
  grid-column: 6;
}

.pegging-pile {
  /* expands to fill available space */
  flex: 1;
  /* can shrink when screen is narrow */
  min-width: 0;
  /* pile itself displayed as grid, ea card gets same space, grows/shrinks with available space  */
  display: grid;
  grid-template-columns: repeat(9, minmax(0, 1fr));
  /* aligns cards at the top  */
  align-items: start;
}

.pegging-card {
  /* keeps every card in same row, even though their columns overlap  */
  grid-row: 1;
}

.pegging-count {
  /* keeps the count from growing or shrinking  */
  /* pegging-pile fills available space, count ends up near right edge  */
  flex: none;
  color: #f5e7b8;
  font-weight: bold;
  /* allows white space on more than one line  */
  white-space: pre-line;
}

.status-message {
  border: 2px solid #f5e7b8;
  padding: 1em;
  border-radius: 4px;
  text-align: center;
  color: #f5e7b8;
  font-weight: bold;
  /* allows white space on more than one line  */
  white-space: pre-line;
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

.app-container .score-hands-button {
  align-self: center;
  min-height: 48px;
  margin: -8px 0;
  padding: 11px 36px;
  border: 2px solid #fff0b3;
  background: linear-gradient(#ffe9a3, #e6b94f);
  color: #3a2705;
  box-shadow:
    0 4px 8px rgba(0, 0, 0, 0.28),
    inset 0 1px 0 rgba(255, 255, 255, 0.6);
}
</style>
