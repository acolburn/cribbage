// returns true if currentCount + card.value <= 31, otherwise false.
export function canPlayCard(card, currentCount) {
  return currentCount + card.value <= 31;
}

// if legal, returns currentCount + card.value; if not legal, returns
// currentCount unchanged (or throws/handles cleanly—returning currentCount
// unchanged is super safe and predictable).
export function getNextPeggingCount(currentCount, card) {
  if (canPlayCard(card, currentCount)) {
    return currentCount + card.value;
  } else {
    return currentCount;
  }
}
// sequence is the array of cards played in the current pegging round
// including the card just laid down (so sequence[sequence.length - 1]
// is the card that was just played).
// Returns { points, reasons } (for example, { points: 5, reasons: ['Fifteen for 2', 'Run of 3 for 3'] }).
export function scorePeggingPlay(sequence) {
  let points = 0;
  let reasons = [];
  if (sequence.length === 0) {
    return { points: 0, reasons: [] };
  }
  // running total: 2 pts for 15 or 31
  const runningTotal = sequence.reduce((total, card) => total + card.value, 0);
  if (runningTotal === 15) {
    points += 2;
    reasons.push("Fifteen for 2");
  }
  if (runningTotal === 31) {
    points += 2;
    reasons.push("Thirty one for 2");
  }
  // 2, 6, 12 pts for 2, 3, 4 of a kind
  const lastDiscard = sequence[sequence.length - 1].rank;
  let count = 1;
  for (let i = sequence.length - 2; i >= 0; i--) {
    if (sequence[i].rank === lastDiscard) count++;
    else break;
  }
  if (count === 4) {
    points += 12;
    reasons.push("Four of a kind for 12");
  } else if (count === 3) {
    points += 6;
    reasons.push("Three of a kind for 6");
  } else if (count === 2) {
    points += 2;
    reasons.push("Pair for 2");
  }
  // 3-7 pts for runs
  // work downwards from the longest possible slice down to 3 cards, min length for run
  for (let len = sequence.length; len >= 3; len--) {
    let isRun = true;
    // grab the last len cards
    const slice = sequence.slice(-len);
    // sort (a copy of) them, ascending; descending result would be same (duh)
    // order: includes J, Q, K
    const sorted = [...slice].sort((a, b) => a.order - b.order);
    // we're starting with the max number of cards, so if there's a run it'll be the largest possible one
    for (let i = 1; i < sorted.length; i++) {
      if (sorted[i].order - sorted[i - 1].order !== 1) {
        isRun = false;
        break;
      }
    }
    if (isRun) {
      points += len;
      reasons.push(`Run of ${len} for ${len}`);
      break; // so you don't also count shorter runs
    }
  }
  return { points, reasons };
}

// returns true if hand has at least one card playable under 31
// (reusing canPlayCard), otherwise false.
export function hasPlayableCard(hand, currentCount) {
  return hand.some((card) => canPlayCard(card, currentCount));
}

export function scoreGo(currentCount) {
  if (currentCount > 0 && currentCount < 31) {
    return { points: 1, reasons: ["Go / Last card for 1"] };
  } else {
    return { points: 0, reasons: [] };
  }
}
