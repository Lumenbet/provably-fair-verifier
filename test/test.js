// Checks pf.js against golden vectors generated from the casino server code.
// Run: node test/test.js
var load = typeof require !== "undefined"
  ? function (p) { return require("fs").readFileSync(require("path").join(__dirname, "..", p), "utf8"); }
  : LOAD;
var root = {};
(new Function("window", load("pf.js")))(root);
var PF = root.PF, g = JSON.parse(load("test/golden.json")), fails = 0, checks = 0;
function eq(name, got, want) {
  checks++;
  if (JSON.stringify(got) !== JSON.stringify(want)) { fails++; console.log("FAIL " + name + ": got " + JSON.stringify(got) + " want " + JSON.stringify(want)); }
}
eq("sha256", PF.sha256(g.serverSeed), g.sha256);
g.rounds.forEach(function (r) {
  var h = PF.roundHashes(g.serverSeed, g.clientSeed, r.nonce), n = "nonce " + r.nonce + " ";
  eq(n + "hash", h.hash, r.hash);
  eq(n + "hash2", h.hash2, r.hash2);
  eq(n + "dice", PF.dice(h.hash), r.dice);
  eq(n + "limbo", PF.limbo(h.hash, 0.02, 1000), r.limbo);
  eq(n + "coin", PF.coinflip(h.hash), r.coin);
  eq(n + "plinko8", PF.plinkoPath(h.hash, 8), r.plinko8);
  eq(n + "plinko16", PF.plinkoPath(h.hash + h.hash2, 16), r.plinko16);
  eq(n + "mines3", PF.mines(h.hash, 3, 25), r.mines3);
  eq(n + "mines24", PF.mines(h.hash, 24, 25), r.mines24);
  eq(n + "keno", PF.keno(h.hash + h.hash2, 40, 10), r.keno);
});
var ch = PF.hmacSha256(g.serverSeed, String(g.crash.round));
eq("crash hash", ch, g.crash.hash);
eq("crash point", PF.crash(ch, 0.03), g.crash.point);

var t = JSON.parse(load(typeof process !== "undefined" && process.env.PF_VECTORS || "test/golden-table.json"));
t.rounds.forEach(function (r) {
  var h = PF.roundHashes(t.serverSeed, t.clientSeed, r.nonce).hash, n = "nonce " + r.nonce + " ", b = PF.baccarat(h);
  eq(n + "hash", h, r.hash);
  eq(n + "baccarat", [b.player, b.banker, b.playerScore, b.bankerScore], [r.baccarat.player, r.baccarat.banker, r.baccarat.playerScore, r.baccarat.bankerScore]);
  eq(n + "prism", PF.prism(h), r.prism);
  eq(n + "crashbomb", Math.round(PF.crashbomb(h, 0.02) * 10000), Number(r.crashbombBps));
  r.pool.forEach(function (p) { eq(n + "pool " + p[0], PF.pool(h, p[0]), p[1]); });
});
// Real finished Crashbomb rounds, as published on lumenbet.io
t.crashbombRounds.forEach(function (r) {
  var n = "crashbomb round " + r.roundNumber + " ";
  eq(n + "commitment", PF.sha256(r.serverSeed), r.serverSeedHash);
  eq(n + "bomb", Math.round(PF.crashbomb(PF.roundHashes(r.serverSeed, r.clientSeed, 0).hash, r.houseEdgeBps / 10000) * 10000), Number(r.bombMultiplierBps));
});

console.log(checks + " checks, " + fails + " failed");
if (fails && typeof process !== "undefined") process.exit(1);
