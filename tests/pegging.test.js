import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { createRenderer, createSSRApp, ssrContextKey, proxyRefs } from "vue";
import { renderToString } from "vue/server-renderer";
import { createServer } from "vite";
import { createDeck } from "../src/utils/deck.js";
import { useCribbageGame } from "../src/composables/useCribbageGame.js";

let server;
let component;
const renderer = createRenderer({
  createComment: () => ({}),
  insert: () => {},
  remove: () => {},
  parentNode: () => null,
  nextSibling: () => null,
});
const deck = createDeck();
const cards = (...ids) => ids.map((id) => deck.find((card) => card.id === id));

test("deck uses suit symbols for suit values and card IDs", () => {
  const suits = ["♠", "♥", "♦", "♣"];
  assert.deepEqual([...new Set(deck.map((card) => card.suit))], suits);
  assert.equal(new Set(deck.map((card) => card.id)).size, 52);
  for (const card of deck) {
    assert.ok(suits.includes(card.suit));
    assert.ok(card.id.endsWith(card.suit));
  }
});

before(async () => {
  server = await createServer({
    appType: "custom",
    server: { middlewareMode: true },
    logLevel: "error",
  });
  ({ default: component } = await server.ssrLoadModule("/src/App.vue"));
});

after(async () => {
  await server?.close();
});

function game() {
  const app = renderer.createApp({ ...component, render: () => null });
  app.provide(ssrContextKey, {});
  app.mount({});
  const state = proxyRefs(useCribbageGame());
  state.startNewGame();
  return { app, state };
}

function preparePegging(state, player1, player2) {
  state.phase = "pegging";
  state.turn = "player2";
  state.peggingHands = {
    player1: cards(...player1),
    player2: cards(...player2),
  };
}

test("initial screen renders the cut-card placeholder without warnings", async () => {
  const app = createSSRApp(component);
  const warnings = [];
  app.config.warnHandler = (message) => warnings.push(message);
  const html = await renderToString(app);
  assert.match(html, /class="cut-card cut-card-placeholder"/);
  assert.deepEqual(warnings, []);
});

for (const order of [
  ["player2", "player1"],
  ["player1", "player2"],
]) {
  test(`discarding ${order.join(" then ")} renders both pegging hands`, async () => {
    const app = createSSRApp({
      ...component,
      setup(props, context) {
        const bindings = component.setup(props, context);
        bindings.handleStartNewGame();
        for (const player of order) {
          bindings.selectedCardIds.value[player] = bindings.hands.value[player]
            .slice(0, 2)
            .map((card) => card.id);
          bindings.addToCrib(player);
        }
        return bindings;
      },
    });
    const warnings = [];
    app.config.warnHandler = (message) => warnings.push(message);

    const html = await renderToString(app);
    const hands = html.split('<div class="hand"');
    assert.equal(hands.length, 3);
    hands[1] = hands[1].split('<div class="cut-cards"')[0];
    for (const hand of hands.slice(1)) {
      assert.equal((hand.match(/class="card(?:\s|")/g) || []).length, 4);
    }
    assert.match(html, /Count: 0\/31/);
    assert.doesNotMatch(html, /Add to Crib/);
    assert.deepEqual(warnings, []);
  });
}

test("discarding starts pegging and legal plays update count, turn and score", () => {
  const { app, state } = game();
  try {
    state.hands = {
      player1: cards("A♠", "2♠", "10♥", "3♠", "4♠", "5♠"),
      player2: cards("A♥", "2♥", "5♦", "3♥", "4♥", "6♥"),
    };
    state.deck = cards("9♣");
    state.discardToCrib("player1", ["A♠", "2♠"]);
    state.discardToCrib("player2", ["A♥", "2♥"]);

    assert.equal(state.phase, "pegging");
    assert.equal(state.turn, "player2");
    assert.match(state.statusMessage, /starts pegging/);
    state.playPeggingCard("player2", "5♦");
    assert.equal(state.peggingCount, 5);
    assert.equal(state.peggingPile[0].id, "5♦");
    assert.equal(state.turn, "player1");
    assert.match(state.statusMessage, /5♦/);
    state.playPeggingCard("player1", "10♥");
    assert.equal(state.peggingCount, 15);
    assert.equal(state.scores.player1, 2);
    assert.match(state.statusMessage, /Fifteen for 2/);
    assert.equal(state.turn, "player2");
  } finally {
    app.unmount();
  }
});

test("Go awards one point and resets the sequence", () => {
  const { app, state } = game();
  try {
    preparePegging(state, ["10♥", "K♥"], ["10♠", "9♠", "K♠"]);
    state.playPeggingCard("player2", "10♠");
    state.playPeggingCard("player1", "10♥");
    state.playPeggingCard("player2", "9♠");
    assert.equal(state.scores.player2, 1);
    assert.match(state.statusMessage, /Go/);
    assert.equal(state.peggingCount, 0);
    assert.equal(state.peggingPile.length, 0);
    assert.equal(state.turn, "player1");
  } finally {
    app.unmount();
  }
});

test("31 scores two without an extra Go point and resets the sequence", () => {
  const { app, state } = game();
  try {
    preparePegging(state, ["Q♥", "A♥", "2♥"], ["10♠", "K♠", "2♠"]);
    state.playPeggingCard("player2", "10♠");
    state.playPeggingCard("player1", "Q♥");
    state.playPeggingCard("player2", "K♠");
    assert.equal(state.turn, "player1");
    state.playPeggingCard("player1", "A♥");
    assert.equal(state.scores.player1, 2);
    assert.match(state.statusMessage, /Thirty one/);
    assert.equal(state.peggingCount, 0);
    assert.equal(state.peggingPile.length, 0);
    assert.equal(state.turn, "player2");
  } finally {
    app.unmount();
  }
});

test("last card is scored before counting the hands", () => {
  const { app, state } = game();
  try {
    state.hands = {
      player1: cards("4♥", "2♥", "3♥", "8♠"),
      player2: cards("10♠", "2♠", "3♠", "8♥"),
    };
    state.crib = cards("A♣", "5♣", "7♦", "K♦");
    state.cutCard = cards("9♣")[0];
    preparePegging(state, ["4♥"], ["10♠"]);
    state.playPeggingCard("player2", "10♠");
    state.playPeggingCard("player1", "4♥");
    assert.equal(state.phase, "counting");
    assert.equal(state.statusMessage, "Counting complete.");
    assert.equal(
      state.scores.player1,
      1 + state.countingResults.dealer.total + state.countingResults.crib.total,
    );
    assert.equal(state.scores.player2, state.countingResults.nonDealer.total);
  } finally {
    app.unmount();
  }
});
