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
  let order = hand.map((card) => card.rank);
  // count cut card in valuing hand
  order.push(cutCard.rank);
  // count how many of each rank present
  // for a hand like [5,8,J,J,5] counts is {5:2, 8:1, J:2}
  const counts = order.reduce((frequency, rank) => {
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
  let values = hand.map((card) => card.value);
  // count cut card in scoring
  values.push(cutCard.value);
  let points = 0;

  // Check every possible pair
  for (let i = 0; i < values.length; i++) {
    for (let j = i + 1; j < values.length; j++) {
      if (values[i] + values[j] === 15) {
        points += 2;
      }
    }
  }

  // Check every possible 3-card combo
  for (let i = 0; i < values.length; i++) {
    for (let j = i + 1; j < values.length; j++) {
      for (let k = j + 1; k < values.length; k++) {
        if (values[i] + values[j] + values[k] === 15) {
          points += 2;
        }
      }
    }
  }

  // Check every possible 4-card combo
  for (let i = 0; i < values.length; i++) {
    for (let j = i + 1; j < values.length; j++) {
      for (let k = j + 1; k < values.length; k++) {
        for (let l = k + 1; l < values.length; l++) {
          if (values[i] + values[j] + values[k] + values[l] === 15) {
            points += 2;
          }
        }
      }
    }
  }

  // Check every possible 5-card combo
  for (let i = 0; i < values.length; i++) {
    for (let j = i + 1; j < values.length; j++) {
      for (let k = j + 1; k < values.length; k++) {
        for (let l = k + 1; l < values.length; l++) {
          for (let m = l + 1; m < values.length; m++) {
            if (
              values[i] + values[j] + values[k] + values[l] + values[m] ===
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

// helper for scoreRuns()
function isRun(cards) {
  for (let i = 0; i < cards.length - 1; i++) {
    if (cards[i + 1] - cards[i] !== 1) {
      return false;
    }
  }

  return true;
}

// helper for 4 card runs
function checkFourCardRuns(cards) {
  let points = 0;
  // leave out one card at a time to create all 4-card possibilities
  const fourCardGroups = [
    cards.slice(1, 5),
    cards.slice(0, 1).concat(cards.slice(2, 5)),
    cards.slice(0, 2).concat(cards.slice(3, 5)),
    cards.slice(0, 3).concat(cards.slice(4, 5)),
    cards.slice(0, 4),
  ];
  for (let group of fourCardGroups) {
    if (isRun(group)) {
      points += 4;
    }
  }
  return points;
}

// helper for 3 card runs
function checkThreeCardRuns(cards) {
  let points = 0;
  // leave out cards two at a time to create all 3-card possibilities
  // array positions are 0, 1, 2, 3, 4
  // Note: cards[0] gives single number, need array for concat(), hence [cards[0]] notation
  const threeCardGroups = [
    cards.slice(2, 5), //skip0,1
    [cards[1], cards[3], cards[4]], //skip0,2
    [cards[1], cards[2], cards[4]], //skip0,3
    [cards[1], cards[2], cards[3]], //skip0,4
    [cards[0], cards[3], cards[4]], //skip1,2
    [cards[0], cards[2], cards[4]], //skip1,3
    [cards[0], cards[2], cards[3]], //skip1,4
    [cards[0], cards[1], cards[4]], //skip2,3
    [cards[0], cards[1], cards[3]], //skip2,4
    cards.slice(0, 3), //skip3,4
  ];
  for (let group of threeCardGroups) {
    if (isRun(group)) {
      points += 3;
    }
  }

  return points;
}

export function scoreRuns(hand, cutCard) {
  let points = 0;
  let order = hand.map((card) => card.order);
  // count cut card in valuing hand
  order.push(cutCard.order);
  // sort order, low to high
  order.sort((a, b) => a - b);

  // Check for five card run
  if (isRun(order)) {
    return 5;
  }

  // Check four card runs
  points = checkFourCardRuns(order);
  if (points > 0) {
    return points;
  }

  // Check three card runs
  points = checkThreeCardRuns(order);
  if (points > 0) {
    return points;
  }

  return points; // make it this far means points=0
}

export function scoreHand(hand, cutCard, isCrib = false) {
  let total = 0;
  const explanation = [];

  const addCategory = (category, points) => {
    if (points > 0) {
      total += points;
      explanation.push({ category, points });
    }
  };
  addCategory("Nobs", scoreNobs(hand, cutCard));
  addCategory(
    isCrib ? "Dealer Flush" : "Flush",
    scoreFlush(hand, cutCard, isCrib),
  );
  addCategory("Pairs", scorePairs(hand, cutCard));
  addCategory("Fifteens", scoreFifteens(hand, cutCard));
  addCategory("Runs", scoreRuns(hand, cutCard));

  return { total, explanation };
}
