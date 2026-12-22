export function createDeck() {
  const suits = ["♠", "♥", "♦", "♣"];
  const ranks = [
    "A",
    "2",
    "3",
    "4",
    "5",
    "6",
    "7",
    "8",
    "9",
    "10",
    "J",
    "Q",
    "K",
  ];

  const deck = [];
  for (let suit of suits) {
    for (let rank of ranks) {
      const _order = ranks.indexOf(rank) + 1; // 1, 2, 3, etc.
      deck.push({
        id: rank + suit,
        suit: suit,
        rank: rank,
        order: _order,
        value: _order < 10 ? _order : 10, // J,Q,K count as 10
      });
    }
  }

  return deck;
}

// Fisher-Yates shuffle algorithm
export function shuffleDeck(deck) {
  const _deck = [...deck];
  for (let i = _deck.length - 1; i > 0; i--) {
    let j = Math.floor(Math.random() * (i + 1)); // random index from 0 to i
    // from https://javascript.info/task/shuffle
    // swap elements array[i] and array[j]
    // we use "destructuring assignment" syntax to achieve that
    [_deck[i], _deck[j]] = [_deck[j], _deck[i]];
  }
  return _deck;
}

export function dealHands(deck) {
  const player1Hand = deck.slice(0, 6);
  const player2Hand = deck.slice(6, 12);
  const remainingDeck = deck.slice(12);
  return { player1Hand, player2Hand, remainingDeck };
}
