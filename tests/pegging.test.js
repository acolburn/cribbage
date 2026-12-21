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

test("discarding starts pegging and legal plays update count, turn and score", () => {
  const { app, state } = game();
  try {
    state.hands = {
      player1: cards("AS", "2S", "10H", "3S", "4S", "5S"),
      player2: cards("AH", "2H", "5D", "3H", "4H", "6H"),
    };
    state.deck = cards("9C");
    state.discardToCrib("player1", ["AS", "2S"]);
    state.discardToCrib("player2", ["AH", "2H"]);

    assert.equal(state.phase, "pegging");
    assert.equal(state.turn, "player2");
    assert.match(state.statusMessage, /starts pegging/);
    state.playPeggingCard("player2", "5D");
    assert.equal(state.peggingCount, 5);
    assert.equal(state.peggingPile[0].id, "5D");
    assert.equal(state.turn, "player1");
    assert.match(state.statusMessage, /5D/);
    state.playPeggingCard("player1", "10H");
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
    preparePegging(state, ["10H", "KH"], ["10S", "9S", "KS"]);
    state.playPeggingCard("player2", "10S");
    state.playPeggingCard("player1", "10H");
    state.playPeggingCard("player2", "9S");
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
    preparePegging(state, ["QH", "AH", "2H"], ["10S", "KS", "2S"]);
    state.playPeggingCard("player2", "10S");
    state.playPeggingCard("player1", "QH");
    state.playPeggingCard("player2", "KS");
    assert.equal(state.turn, "player1");
    state.playPeggingCard("player1", "AH");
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
      player1: cards("4H", "2H", "3H", "8S"),
      player2: cards("10S", "2S", "3S", "8H"),
    };
    state.crib = cards("AC", "5C", "7D", "KD");
    state.cutCard = cards("9C")[0];
    preparePegging(state, ["4H"], ["10S"]);
    state.playPeggingCard("player2", "10S");
    state.playPeggingCard("player1", "4H");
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
