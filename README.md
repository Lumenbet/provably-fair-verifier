# Provably fair verifier

One JavaScript file, no dependencies, that recomputes the result of a provably fair casino round from its seeds. It runs in a browser or in Node, offline.

**Use it without installing anything:** [cryptocasinolist.io/tools/provably-fair-verifier](https://cryptocasinolist.io/tools/provably-fair-verifier/). Nothing you paste leaves the page.

## What it verifies

| Game | Function | Result |
| --- | --- | --- |
| Dice | `PF.dice(hash)` | roll 0.00 to 99.99 |
| Limbo | `PF.limbo(hash, edge, max)` | multiplier |
| Coin Flip | `PF.coinflip(hash)` | `HEADS` or `TAILS` |
| Crash | `PF.crash(hash, edge)` | crash point for a round |
| Plinko | `PF.plinkoPath(hash, rows)` | left/right path, 8 to 16 rows |
| Mines | `PF.mines(hash, mines, tiles)` | mine positions |
| Keno | `PF.keno(hash, pool, count)` | drawn numbers |
| Baccarat | `PF.baccarat(hash)` | both hands, scores and winner |
| Prism | `PF.prism(hash)` | the safe slots on each of the 9 levels |
| Crashbomb | `PF.crashbomb(hash, edge)` | the multiplier the bomb was set to |
| Pool | `PF.pool(hash, totalPot)` | the winning position in the pot, in the currency's smallest unit |

These are all eleven of [Lumenbet](https://lumenbet.io/provably-fair)'s in-house games. The web page above has the first seven for now. Other casinos use the same idea with different formulas, so a round from another site will not match unless that site documents the same derivation.

## The scheme

```
commitment = SHA-256(serverSeed)                        shown to you before you bet
hash       = HMAC-SHA256(serverSeed, clientSeed:nonce)  one per bet
hash2      = HMAC-SHA256(serverSeed, clientSeed:nonce:1) extra bytes for Plinko over 8 rows and Keno
crash      = HMAC-SHA256(roundServerSeed, roundNumber)  one per shared Crash round
shared     = HMAC-SHA256(roundServerSeed, roundClientSeed:0)  one per Crashbomb or Pool round
```

Seeds are used as UTF-8 text exactly as displayed, not hex-decoded. The casino commits to `serverSeed` by showing its SHA-256 before play; you choose `clientSeed`; `nonce` counts your bets. When the server seed is revealed you can check the commitment and recompute every round you played with it.

## Use

Browser:

```html
<script src="pf.js"></script>
<script>
  const h = PF.roundHashes(serverSeed, clientSeed, nonce)
  console.log(PF.sha256(serverSeed))  // must equal the hash you were shown before betting
  console.log(PF.dice(h.hash))
</script>
```

Node:

```js
const { PF } = require('./pf.js')
const h = PF.roundHashes(serverSeed, clientSeed, 0)
PF.mines(h.hash, 3, 25)
```

## Tests

```
node test/test.js
```

`test/golden.json` and `test/golden-table.json` hold vectors produced by the casino's server code for fixed seed pairs, plus ten real Crashbomb rounds. The test recomputes every game for each nonce and compares. SHA-256 and HMAC are implemented in the file itself (FIPS 180-4), so the verifier does not depend on the page's crypto API.

## Why this exists

"Provably fair" is only worth something if a player can check a round without trusting the casino's own page. We run the casino, so don't take our word for this file either: it is short enough to read in one sitting, and SHA-256 and HMAC are standard, so you can check any step with another tool.

MIT licence. 18+. Gambling involves risk; play within your limits.
