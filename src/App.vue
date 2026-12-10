<script setup>
import PlayingCard from "./components/PlayingCard.vue";
import { createDeck, shuffleDeck, dealHands } from "./utils/deck.js";
import { ref } from "vue";

const player1Hand = ref([]);
const player2Hand = ref([]);
const deck = ref([]);

function dealNewHand() {
  let _deck = createDeck();
  _deck = shuffleDeck(_deck);
  const dealt = dealHands(_deck);
  player1Hand.value = dealt.player1Hand;
  player2Hand.value = dealt.player2Hand;
  deck.value = dealt.remainingDeck;
}

dealNewHand();
</script>

<template>
  <div class="app-container">
    <div class="hand">
      <PlayingCard v-for="card in player2Hand" :card="card" :key="card.id" />
    </div>
    <div class="hand">
      <PlayingCard class="cut-card" :card="deck[0]" />
    </div>
    <div class="hand">
      <PlayingCard v-for="card in player1Hand" :card="card" :key="card.id" />
    </div>
    <button @click="dealNewHand">Deal New Hand</button>
  </div>
</template>

<style scoped>
.app-container {
  padding: 8px;
  display: flex;
  flex-direction: column;
  gap: 24px;
}
.hand {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  max-width: 720px;
  gap: 4px;
}
.cut-card {
  grid-column: 1 / -1;
  justify-self: center;
  width: calc(100% / 6);
}
</style>
