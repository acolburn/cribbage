<script setup>
import { ref } from "vue";
import PlayingCard from "./components/PlayingCard.vue";

import { useCribbageGame } from "./composables/useCribbageGame.js";

const {
  phase,
  deck,
  hands,
  crib,
  dealer,
  cutCard,
  discardToCrib,
  startNewGame,
  startNextRound,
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
      <!-- Player 2's hand -->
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
    <div class="cut-cards">
      <PlayingCard class="cut-card" :card="deck[0]" :faceDown="true" />
      <PlayingCard v-if="cutCard" class="cut-card" :card="cutCard" />
      <div v-else class="cut-card cut-card-placeholder"></div>
      <div v-if="crib.length === 2" class="crib-marker cut-card">CRIB</div>
    </div>
    <div class="hand">
      <PlayingCard
        v-for="card in hands.player1"
        :card="card"
        :key="card.id"
        @click="cardClick(card, 'player1')"
        :selected="selectedCardIds.player1.includes(card.id)"
      />
      <!-- Player 1's hand -->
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
