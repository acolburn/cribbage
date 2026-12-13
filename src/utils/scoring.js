// returns 1 if hand contains a card with rank === "J"
// and suit === cutCard.suit, otherwise 0
function scoreNobs(hand, cutCard) {
  if (hand.some((card) => card.rank === "J" && card.suit === cutCard.suit)) {
    return 1;
  } else {
    return 0;
  }
  // alt: return hand.some((card) => card.rank === "J" && card.suit === cutCard.suit) ? 1 : 0;
}

// returns 5 if all 4 cards in hand AND cutCard share the same suit;
// returns 4 if all 4 cards in hand share the same suit and !isCrib;
// otherwise returns 0.
function scoreFlush(hand, cutCard, isCrib = false) {
  const testSuit = hand[0].suit;
  if (hand.every((card) => card.suit === cutCard.suit)) {
    return 5;
  } else if (hand.every((card) => card.suit === testSuit) && !isCrib) {
    return 4;
  } else {
    return 0;
  }
}

// Note rank of each card in hand+cutCard
// Count frequency of each card, award pts when 2, 3, or 4 of rank present
export function scorePairs(hand, cutCard) {
  let handRanks = hand.map((card) => card.rank);
  // count cut card in valuing hand
  handRanks.push(cutCard.rank);
  // count how many of each rank present
  // for a hand like [5,8,J,J,5] counts is {5:2, 8:1, J:2}
  const counts = handRanks.reduce((frequency, rank) => {
    frequency[rank] = (frequency[rank] || 0) + 1;
    return frequency;
  }, {});
  // award points for frequencies of 2 (pair), 3 (triplet), 4
  // value associated with each key in counts represents how often
  // card is repeated in hand
  let points = 0;
  for (const rank in counts) {
    // for loop interates through keys in an object
    // counts is the object, rank represents each key, counts[rank] is value
    if (counts[rank] === 4) {
      points += 12;
    } else if (counts[rank] === 3) {
      points += 6;
    } else if (counts[rank] === 2) {
      points += 2;
    }
  }
  return points;
}

export function scoreFifteens(hand, cutCard) {
  let handValues = hand.map((card) => card.value);
  // count cut card in scoring
  handValues.push(cutCard.value);
  let points = 0;

  // Check every possible pair
  for (let i = 0; i < handValues.length; i++) {
    for (let j = i + 1; j < handValues.length; j++) {
      if (handValues[i] + handValues[j] === 15) {
        points += 2;
      }
    }
  }

  // Check every possible 3-card combo
  for (let i = 0; i < handValues.length; i++) {
    for (let j = i + 1; j < handValues.length; j++) {
      for (let k = j + 1; k < handValues.length; k++) {
        if (handValues[i] + handValues[j] + handValues[k] === 15) {
          points += 2;
        }
      }
    }
  }

  // Check every possible 4-card combo
  for (let i = 0; i < handValues.length; i++) {
    for (let j = i + 1; j < handValues.length; j++) {
      for (let k = j + 1; k < handValues.length; k++) {
        for (let l = k + 1; l < handValues.length; l++) {
          if (
            handValues[i] + handValues[j] + handValues[k] + handValues[l] ===
            15
          ) {
            points += 2;
          }
        }
      }
    }
  }

  // Check every possible 5-card combo
  for (let i = 0; i < handValues.length; i++) {
    for (let j = i + 1; j < handValues.length; j++) {
      for (let k = j + 1; k < handValues.length; k++) {
        for (let l = k + 1; l < handValues.length; l++) {
          for (let m = l + 1; m < handValues.length; m++) {
            if (
              handValues[i] +
                handValues[j] +
                handValues[k] +
                handValues[l] +
                handValues[m] ===
              15
            ) {
              points += 2;
            }
          }
        }
      }
    }
  }

  return points;
}
