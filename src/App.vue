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

// const player1Hand = ref([]);
// const player2Hand = ref([]);
const deck = ref([]);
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

// Helper matching your { id, suit, rank, order, value } shape
// const c = (rank, order, value, suit = "S") => ({
//   id: `${rank}-${suit}-${order}-${Math.random().toString(36).slice(2, 6)}`,
//   suit,
//   rank,
//   order,
//   value,
// });

// // Common cards
// const c3 = c("3", 3, 3, "H");
// const c4 = c("4", 4, 4, "C");
// const c5 = c("5", 5, 5, "D");
// const c6 = c("6", 6, 6, "S");
// const c10 = c("10", 10, 10, "H");
// const cJ = c("J", 11, 10, "C");
// const cQ = c("Q", 12, 10, "D");
// const cK = c("K", 13, 10, "S");

function dealNewHand() {
  deck.value = createDeck();
  deck.value = shuffleDeck(deck.value);
  const dealt = dealHands(deck.value);
  // player1Hand.value = dealt.player1Hand;
  // player2Hand.value = dealt.player2Hand;
  peggingHands.value = {
    player1: dealt.player1Hand,
    player2: dealt.player2Hand,
  };
  deck.value = dealt.remainingDeck;
  //   console.log(scorePeggingPlay([c3, c4, c("4", 4, 4, "H")]));
  //   console.log(scorePeggingPlay([c("2", 2, 2, "S"), c4, c5]));
}

dealNewHand();
</script>

<template>
  <div class="app-container">
    <header class="topbar">
      <h1>Cribbage</h1>
    </header>
    <div class="hand">
      <PlayingCard
        v-for="card in peggingHands.player2"
        :card="card"
        :key="card.id"
      />
    </div>
    <div class="cut-cards">
      <PlayingCard class="cut-card" :card="deck[0]" :faceDown="true" />
      <PlayingCard class="cut-card" :card="deck[0]" />
    </div>
    <div class="hand">
      <PlayingCard
        v-for="card in peggingHands.player1"
        :card="card"
        :key="card.id"
      />
    </div>
    <button @click="dealNewHand">Deal New Hand</button>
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
  /* centers container itself; important once screen>max-width */
  /* align-self: center; */
  width: 100%;
  max-width: 720px;
  gap: 8px;
}

.cut-cards .cut-card {
  width: calc((100% - 20px) / 6);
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
