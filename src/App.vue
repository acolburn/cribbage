<script setup>
import PlayingCard from "./components/PlayingCard.vue";
</script>

<template>
  <div class="hand">
    <PlayingCard :card="{ rank: 'K', suit: 'H' }" :selected="false" />
    <PlayingCard :card="{ rank: '6', suit: 'C' }" :selected="true" />
    <PlayingCard :card="{ rank: 'A', suit: 'D' }" :selected="false" />
    <PlayingCard :card="{ rank: '10', suit: 'S' }" :selected="false" />
    <PlayingCard :card="{ rank: 'J', suit: 'S' }" :selected="false" />
    <PlayingCard
      :card="{ rank: 'J', suit: 'S' }"
      :selected="false"
      :face-down="true"
    />
  </div>
</template>

<style scoped>
.hand {
  display: flex;
}
</style>
