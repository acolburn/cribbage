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
