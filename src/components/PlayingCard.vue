<script setup>
import { computed } from "vue";

const props = defineProps({
  card: { type: Object, required: true },
  faceDown: { type: Boolean, default: false },
  selected: { type: Boolean, default: false },
});

const faceCardImage = computed(() => {
  const imageMap = {
    J: "/cribbage/Jack.webp",
    Q: "/cribbage/Queen.webp",
    K: "/cribbage/King.webp",
  };
  return imageMap[props.card.rank] || "/Jack.webp";
});

const redSuit = computed(() => {
  return ["♥", "♦"].includes(props.card.suit);
});
</script>

<template>
  <div class="card" :class="{ 'face-down': faceDown, selected: selected }">
    <!-- Left upper corner -->
    <div class="left">
      <div class="rank" :class="{ red: redSuit }">
        {{ card.rank }}
      </div>
      <div class="suit" :class="{ red: redSuit }">
        {{ card.suit }}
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
        :class="{ red: redSuit }"
      >
        {{ card.suit }}
      </div>

      <!-- Face cards (J, Q, K) -->
      <img
        v-else
        :src="faceCardImage"
        :alt="`${card.rank} of ${card.suit}`"
        class="face-card-image"
      />
    </div>

    <!-- Bottom right corner  -->
    <div class="right">
      <div class="rank" :class="{ red: redSuit }">
        {{ card.rank }}
      </div>
      <div class="suit" :class="{ red: redSuit }">
        {{ card.suit }}
      </div>
    </div>

    <!-- Card back (shows when face down) -->
    <div v-if="faceDown" class="card-back"></div>
  </div>
</template>

<style scoped>
.card {
  box-sizing: border-box;
  width: 100%;
  max-width: 120px;
  aspect-ratio: 120/168;
  border: 1px solid #333;
  border-radius: 4px;
  background-color: white;
  position: relative;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

.selected {
  border: 4px solid limegreen;
  transform: translateY(-5px);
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
  border-radius: 3px;
}

.left {
  position: absolute;
  top: 0;
  left: 0;
  padding: 2px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
}

.right {
  position: absolute;
  bottom: 0;
  right: 0;
  padding: 2px;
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
  width: 75%;
  height: 75%;
}

.rank {
  font-weight: bold;
  font-size: 15px;
  font-family: sans-serif;
  line-height: 1;
}

.suit {
  font-size: 13px;
  line-height: 1;
}

/* Middle of cards empty on very small screens  */
.large-suit {
  font-size: 0px;
  line-height: 1;
}

.face-card-image {
  width: 0%;
  height: 0%;
  object-fit: contain;
}

@media (min-width: 400px) {
  .large-suit {
    font-size: 36px;
    line-height: 1;
  }

  .face-card-image {
    width: 70%;
    height: 70%;
    object-fit: contain;
  }
}

@media (min-width: 660px) {
  .card,
  .card-back {
    border-radius: 8px;
  }

  .left,
  .right {
    padding: 4px;
  }

  .rank {
    font-size: 20px;
  }

  .suit {
    font-size: 18px;
  }

  .large-suit {
    font-size: 52px;
  }
  .face-card-image {
    width: 90%;
    height: 90%;
  }
}

.red {
  color: #d32f2f;
}
</style>
