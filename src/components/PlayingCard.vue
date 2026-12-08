<script setup>
const props = defineProps({
  card: { type: Object, required: true },
  faceDown: { type: Boolean, default: false },
  selected: { type: Boolean, default: false },
});

const getSuitSymbol = (suit) => {
  const symbols = { H: "♥", D: "♦", C: "♣", S: "♠" };
  return symbols[suit] || suit;
};

const getFaceCardImage = (rank) => {
  const imageMap = {
    J: "/Jack.webp",
    Q: "/Queen.webp",
    K: "/King.webp",
  };
  return imageMap[rank] || "/Jack.webp";
};

const isRedSuit = (suit) => ["H", "D"].includes(suit);
</script>

<template>
  <div class="card" :class="{ 'face-down': faceDown, selected: selected }">
    <!-- Left upper corner -->
    <div class="left">
      <div class="rank" :class="{ red: isRedSuit(card.suit) }">
        {{ card.rank }}
      </div>
      <div class="suit" :class="{ red: isRedSuit(card.suit) }">
        {{ getSuitSymbol(card.suit) }}
      </div>
    </div>
    <!-- Center -->
    <div class="center">
      <!-- Number cards (A-10): large suit symbol -->
      <div
        v-if="
          ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10'].includes(
            card.rank,
          )
        "
        class="large-suit"
        :class="{ red: isRedSuit(card.suit) }"
      >
        {{ getSuitSymbol(card.suit) }}
      </div>

      <!-- Face cards (J, Q, K) -->
      <img
        v-else
        :src="getFaceCardImage(card.rank)"
        :alt="`${card.rank} of ${card.suit}`"
        class="face-card-image"
      />
    </div>

    <!-- Bottom right corner  -->
    <div class="right">
      <div class="rank" :class="{ red: isRedSuit(card.suit) }">
        {{ card.rank }}
      </div>
      <div class="suit" :class="{ red: isRedSuit(card.suit) }">
        {{ getSuitSymbol(card.suit) }}
      </div>
    </div>

    <!-- Card back (shows when face down) -->
    <div v-if="faceDown" class="card-back"></div>
  </div>
</template>

<style scoped>
.card {
  width: 120px;
  height: 168px;
  border: 1px solid #333;
  border-radius: 8px;
  background-color: white;
  position: relative;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

.card-back {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: linear-gradient(
    45deg,
    #1a5490 25%,
    #2a6ca8 25%,
    #2a6ca8 50%,
    #1a5490 50%,
    #1a5490 75%,
    #2a6ca8 75%,
    #2a6ca8
  );
  background-size: 20px 20px;
  border-radius: 8px;
  border: 2px solid #333;
}

.left {
  position: absolute;
  top: 0;
  left: 0;
  padding: 4px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
}

.right {
  position: absolute;
  bottom: 0;
  right: 0;
  padding: 4px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  transform: rotate(180deg);
}

.center {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100px;
  height: 130px;
}

.rank {
  font-weight: bold;
  font-size: 20px;
  font-family: sans-serif;
  line-height: 1;
}

.suit {
  font-size: 18px;
  line-height: 1;
}

.large-suit {
  font-size: 52px;
  line-height: 1;
}

.face-card-image {
  width: 95%;
  height: 95%;
  object-fit: contain;
}
.red {
  color: #d32f2f;
}
</style>
