<script setup>
import PlayingCard from "./components/PlayingCard.vue";
</script>

<template>
  <PlayingCard :card="{ rank: 'K', suit: 'H' }" :selected="false" />
  <PlayingCard :card="{ rank: '6', suit: 'C' }" :selected="false" />
  <PlayingCard :card="{ rank: 'A', suit: 'D' }" :selected="false" />
  <PlayingCard :card="{ rank: '10', suit: 'S' }" :selected="false" />
  <PlayingCard :card="{ rank: 'Q', suit: 'H' }" :selected="false" />
  <PlayingCard :card="{ rank: 'J', suit: 'S' }" :selected="false" />
  <PlayingCard
    :card="{ rank: 'J', suit: 'S' }"
    :selected="false"
    :face-down="true"
  />
</template>
