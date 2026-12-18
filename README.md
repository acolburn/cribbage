## Game State Reference

All reactive state variables live in the main Vue component via `ref()`.

### Who & When

| Variable | Values                                                            | Purpose                                                                     |
| :------- | :---------------------------------------------------------------- | :-------------------------------------------------------------------------- |
| `phase`  | `"idle"`, `"discarding"`, `"pegging"`, `"counting"`, `"gameOver"` | Controls which actions players are allowed to take right now.               |
| `dealer` | `"player1"` or `"player2"`                                        | Fixed for the entire round; identifies who owns the `crib` and counts last. |
| `turn`   | `"player1"` or `"player2"`                                        | Alternates during play; identifies whose input is accepted right now.       |

### Scoreboard

| Variable        | Values                              | Purpose                                                                    |
| :-------------- | :---------------------------------- | :------------------------------------------------------------------------- |
| `scores`        | `{ player1: 0, player2: 0 }`        | Match totals. Only `addPoints()` mutates this.                             |
| `winner`        | `null`, `"player1"`, or `"player2"` | Stops gameplay immediately when a player reaches 121 points.               |
| `statusMessage` | `string`                            | Short message describing the most recent event (e.g., `"Fifteen for 2!"`). |

### Cards

| Variable       | Values                               | Purpose                                                                         |
| :------------- | :----------------------------------- | :------------------------------------------------------------------------------ |
| `hands`        | `{ player1: [...], player2: [...] }` | Each player's untouched 4 kept cards. Used only during **Counting**.            |
| `peggingHands` | `{ player1: [...], player2: [...] }` | A copy of the 4 kept cards that shrinks as cards are played during **Pegging**. |
| `crib`         | `[...]` (0–4 cards)                  | The dealer's bonus hand, counted last.                                          |
| `cutCard`      | card object or `null`                | The shared starter card flipped after both players discard.                     |

### Pegging Table

| Variable       | Values                     | Purpose                                                              |
| :------------- | :------------------------- | :------------------------------------------------------------------- |
| `peggingPile`  | `[...]`                    | Cards played in the current sequence toward 31. Cleared on 31 or Go. |
| `peggingCount` | `number` (`0`–`31`)        | Running sum of `peggingPile`. Reset to `0` on 31 or Go.              |
| `lastPlayedBy` | `"player1"` or `"player2"` | Tracks who earns the 1-point Go or last card bonus.                  |

### Counting

| Variable          | Values            | Purpose                                                                                              |
| :---------------- | :---------------- | :--------------------------------------------------------------------------------------------------- |
| `countingResults` | `object` / `null` | Stores the score breakdowns for the non-dealer's hand, dealer's hand, and crib to display in the UI. |
