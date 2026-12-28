// A shared table for play-test agents: runs the real game code without a screen, in lockstep turns.
// node table.mjs [game.html]   POST /<table>/<player> {do:[],say,feel,fun,note}   GET /<table>/<player>   GET /<table>/log
import { readFileSync, appendFileSync } from "node:fs";
import http from "node:http";
const html = readFileSync(process.argv[2] || "tested-version.html", "utf8");
const code = html.slice(html.indexOf("<script>") + 8, html.lastIndexOf("</script>"));
const TURN = 4, DT = 1 / 30, GATES = ["circle", "star", "triangle", "square"];
// Assumed bodies: s before a hand starts, px/s hand speed, px of aim error (screen is 1920 wide)
const BODY = { 3: [1.2, 550, 45], 4: [0.9, 750, 32], 6: [0.6, 1050, 18], adult: [0.35, 1700, 7] };
const TABLES = {
  family: { hands: 5, players: { maya: [3, 60, 420], leo: [4, 420, 1060], ava: [6, 1900, 548], sam: ["adult", 860, 20], alex: ["adult", 860, 1070] } },
  kids: { hands: 3, players: { maya: [3, 60, 420], leo: [4, 600, 1060], ava: [6, 1900, 548] } },
};
const stub = () => { const f = function () {}, m = {}; return new Proxy(f, { get: (t, k) => k in m ? m[k] : k === Symbol.toPrimitive ? () => 0 : (m[k] = k === "dataset" ? {} : stub()), set: (t, k, v) => (m[k] = v, true), apply: () => stub() }); };
function game(hands, heard) {
  const els = {}, on = {};
  const el = (id) => els[id] ??= Object.assign(stub(), { hidden: false, textContent: "", getBoundingClientRect: () => ({ left: 0, top: 0, width: 1920, height: 1080 }), addEventListener: (n, f) => { if (id === "c") on[n] = f; } });
  const win = { claude: { hot: { data: { hands } } } }, noop = () => {}, store = {};
  const document = Object.assign(stub(), { getElementById: el, createElement: () => stub(), querySelectorAll: () => [], hidden: false });
  const env = { window: win, document, matchMedia: () => ({ matches: false }), localStorage: { getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = v; } }, addEventListener: noop, requestAnimationFrame: noop, devicePixelRatio: 1,
    speechSynthesis: { cancel: noop, speak: (u) => heard.push(u.t) }, SpeechSynthesisUtterance: function (t) { this.t = t; } };
  new Function(...Object.keys(env), code)(...Object.values(env));
  const ev = (n) => (id, x, y) => on[n]({ pointerId: id, clientX: x, clientY: y, preventDefault() {} });
  return { zoo: win.zoo, el, down: ev("pointerdown"), move: ev("pointermove"), up: ev("pointerup") };
}
const near = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
class Table {
  constructor(name, cfg) {
    Object.assign(this, { name, cfg, heard: [], chat: [], events: [], round: 0, turn: 0, waiting: new Map(), log: [], over: true });
    this.file = `log-${name}-${new Date().toISOString().replace(/[:.]/g, "-")}.jsonl`;
    this.g = game(cfg.hands, this.heard); this.P = {}; let i = 0;
    for (const [n, [age, x, y]] of Object.entries(cfg.players)) { i++;
      this.P[n] = { n, age, body: BODY[age], fresh: [], stats: null, hands: [1, 2].map((h) => ({ id: i * 10 + h, x, y, sx: x, sy: y, down: false, held: null, q: [], cur: null, wait: 0 })) }; }
  }
  start() { this.round++; this.over = false; this.g.el("go").onclick(); this.g.zoo.play?.(); this.prev = null; this.clock = 0;
    const seen = {}; this.names = new Map(this.S.animals.map((a) => [a, a.sp + (seen[a.sp] = (seen[a.sp] || 0) + 1)]));
    for (const p of Object.values(this.P)) { p.stats = { active: 0, holding: 0, idle: 0, owl: 0, total: 0, taps: 0, fed: 0, toys: 0, splashes: 0, grabs: {}, heldFor: {}, useful: 0, missed: 0 }; p.hands.forEach((h) => Object.assign(h, { down: false, held: null, q: [], cur: null, x: h.sx, y: h.sy })); }
    this.need = { snack: 0, guide: 0, gates: 0, bridge: 0, total: 0 }; this.events.push(`Round ${this.round} starts. The animals are out!`); }
  get S() { return this.g.zoo.S; }
  find(t) { const S = this.S; if (t && typeof t === "object") return t; t = String(t);
    if (/^-?\d+[, ]+-?\d+$/.test(t)) { const [x, y] = t.split(/[, ]+/).map(Number); return { x, y }; }
    for (const [a, n] of this.names) if (n === t) return a;
    if (S.pieces[t]) return S.pieces[t];
    const i = GATES.indexOf(t); if (i >= 0) return { x: 1150, y: 108 + i * 238 + 107 };
    if (t.startsWith("star")) { const s = S.stars[+t.slice(4) - 1]; if (s) return s; }
    if (t === "elephant" && S.ele) return S.ele;
    return { ball: { x: 1765, y: 185 }, bear: { x: 1765, y: 335 }, boat: { x: 1765, y: 765 }, blanket: { x: 1765, y: 915 } }[t] || null; }
  drop(h) { if (h.down) { this.g.up(h.id, h.x, h.y); h.down = false; } h.held = null; }
  act(p, h) { // one tick of one hand; returns true when it moved or touched something
    if (h.wait > 0) { h.wait -= DT; return !!h.busy; } h.busy = false;
    if (!h.cur) { if (!h.q.length) return false; h.cur = h.q.shift(); h.err = null; }
    const c = h.cur, done = (m) => { if (m) p.fresh.push(m); h.cur = null; }, [, speed, aim] = p.body, S = this.S;
    if (c.a === "wait") { h.wait = Math.min(8, +c.s || 1); return done(), false; }
    if (c.a === "release") { this.drop(h); return done(), true; }
    if (c.a === "aim") { if (h.held !== "key") return done("You aren't holding the purple ship."), false;
      const i = GATES.indexOf(c.t), k = S.pieces.key; if (i < 0) return done(`No gate called ${c.t}.`), false;
      const an = Math.atan2(108 + i * 238 + 107 - k.y, 1590 - k.x); c.to = { x: k.x + Math.cos(an) * 110, y: k.y + Math.sin(an) * 110 }; }
    const o = c.to || this.find(c.t); if (!o) return done(`You looked for "${c.t}" but it isn't there.`), false;
    h.err ??= { x: (Math.random() * 2 - 1) * aim, y: (Math.random() * 2 - 1) * aim };
    const big = c.a === "push", tx = o.x + h.err.x * (big ? 2 : 1), ty = o.y + h.err.y, d = Math.hypot(tx - h.x, ty - h.y), s = speed * DT * (h.held === "lantern" || h.held === "snack" ? .6 : 1);
    if ((c.a === "tap" || c.a === "grab" || (big && !h.pushing)) && h.down) this.drop(h);
    if (d > s) { h.x += (tx - h.x) / d * s; h.y += (ty - h.y) / d * s; if (h.down) this.g.move(h.id, h.x, h.y); return true; }
    h.x = tx; h.y = ty; if (h.down) this.g.move(h.id, h.x, h.y);
    if (big) { if (!h.down) { this.g.down(h.id, h.x, h.y); h.down = true; h.held = "elephant"; h.pushing = true; } if (S.phase !== "elephant") { h.pushing = false; this.drop(h); return done(); } return true; }
    if (c.a === "tap") { const n = S.berries.length, lit = S.stars.filter((q) => q.lit).length; this.g.down(h.id, h.x, h.y); const got = this.g.zoo.contacts.get(h.id); this.g.up(h.id, h.x, h.y); p.stats.taps++;
      const fresh = S.berries.slice(n); fresh.forEach((b) => b.who = p); if (S.berries.length === n && n === 16) S.berries.at(-1).who = p;
      p.fresh.push(S.stars.filter((q) => q.lit).length > lit ? "You lit a star! Ding!" : fresh.length ? "A berry plopped down where you tapped." : got?.piece ? `You bumped the ${got.piece} piece.` : "Your tap made a little sparkle or splash, nothing else."); h.wait = .3; h.busy = true; return done(), true; }
    if (c.a === "grab") { const n = S.berries.length; this.g.down(h.id, h.x, h.y); h.down = true; const k = this.g.zoo.contacts.get(h.id); h.held = k?.piece || k?.toy || null; S.berries.slice(n).forEach((b) => b.who = p);
      if (h.held) { p.stats.grabs[h.held] = (p.stats.grabs[h.held] || 0) + 1; if (h.held !== c.t) p.fresh.push(`You reached for ${c.t} but got ${h.held}.`); }
      else { p.stats.missed++; const by = S.pieces[c.t]?.by; const who = by != null && this.owner(by); p.fresh.push(who ? `${who} is already holding ${c.t}.` : `You didn't get hold of ${c.t}.`); this.drop(h); } return done(), true; }
    if (c.a === "move" || c.a === "aim") { if (!h.down) p.fresh.push("Your hand moved, but it wasn't holding anything."); return done(), true; }
    done(`Unknown action ${c.a}.`); return false; }
  owner(id) { return Object.values(this.P).find((p) => p.hands.some((h) => h.id === id))?.n; }
  tick() { const S0 = this.S;
    const moved = {}; for (const p of Object.values(this.P)) moved[p.n] = p.hands.map((h) => this.act(p, h));
    const n0 = S0.berries.length; this.g.zoo.step(DT); const S = this.S; this.clock += DT; S.berries.forEach((b) => { if (!b.who) { const p = Object.values(this.P).find((p) => p.hands.some((h) => h.held === "snack")); if (p) b.who = p; } });
    for (const p of Object.values(this.P)) { const st = p.stats; st.total += DT;
      if (S.owl) { st.owl += DT; } else if (moved[p.n].some(Boolean)) st.active += DT; else if (p.hands.some((h) => h.held)) st.holding += DT; else st.idle += DT;
      for (const h of p.hands) { if (h.held && h.down && !this.g.zoo.contacts.get(h.id)?.piece && S.pieces[h.held]) { h.held = null; }
        if (h.held) st.heldFor[h.held] = (st.heldFor[h.held] || 0) + DT;
        if (/^b[01]$/.test(h.held || "") && S.animals.some((a) => a.cross || (a.x > 760 && a.x < 960 && a.st !== "splash"))) st.useful += DT; } }
    if (S.phase === "play" && !S.owl) { const A = S.animals, N = this.need, y = (k, v) => { if (v) N[k] += DT; }; N.total += DT;
      y("snack", A.some((a) => a.st === "roam" && !a.fed)); y("guide", A.some((a) => a.fed && (a.st === "roam" || a.st === "follow"))); y("gates", A.some((a) => a.key || a.st === "pen")); y("bridge", A.some((a) => a.stuck || a.cross || (a.x > 760 && a.x < 960))); }
    const now = S.animals.map((a) => ({ st: a.st, fed: a.fed, stuck: a.stuck, key: a.key })), E = this.events;
    if (this.prev) S.animals.forEach((a, i) => { const o = this.prev[i], n = this.names.get(a), c = now[i];
      if (c.fed && !o.fed) { E.push(`${n} ate a berry. Hearts!`); const b = S0.berries.filter((b) => b.eaten && b.who)[0] || [...S0.berries].filter((b) => b.who).sort((p, q) => near(p, a) - near(q, a))[0]; if (b?.who) b.who.stats.fed++; }
      if (c.st !== o.st) { if (c.st === "follow") E.push(`${n} is following the lantern.`); if (c.st === "splash") E.push(`SPLASH! ${n} fell in the river because the bridge folded.`); if (c.st === "enter") E.push(`${n} ran into the ${GATES[a.k]} pen.`);
        if (c.st === "sleep") { E.push(`${n} got the right toy and fell asleep. Zzz.`); if (this.giver) this.giver.stats.toys++; } if (o.st === "sleep" && c.st === "pen") E.push(`${n} woke up!`); if (o.st === "follow" && c.st === "roam") E.push(`${n} stopped following.`); }
      if (c.stuck && !o.stuck) E.push(`${n} is stuck at the river and wants a bridge.`); if (c.key && !o.key) E.push(`${n} is waiting at the closed ${GATES[a.k]} gate.`); });
    this.prev = now; void n0; }
  run() { const S = this.S; let t = 0; const ph = S.phase, owl = !!S.owl, lim = owl ? 9 : TURN; this.events = []; this.heard.length = 0; const said = this.chat; this.chat = []; this.said = said;
    while (t < lim) { // toy givers are found from who lets go
      const holders = Object.values(this.P).filter((p) => p.hands.some((h) => ["ball", "bear", "boat", "blanket"].includes(h.held) && h.cur?.a !== "move")); const letting = holders.find((p) => p.hands.some((h) => ["ball", "bear", "boat", "blanket"].includes(h.held) && (h.cur?.a === "release" || (!h.cur && h.q[0]?.a === "release")))); if (letting) this.giver = letting;
      this.tick(); t += DT; if (this.S.owl?.caught && !this.told) { this.told = true; this.events.push("The owl saw a hand on the table! It giggles: Hee hee hee!"); }
      if (!!this.S.owl !== owl || this.S.phase !== ph || (this.S.phase === "won" && this.S.end < 0) || !this.g.el("panel").hidden) break; }
    if (this.S.phase === "won" || this.S.phase === "party") while (this.g.el("panel").hidden) { this.g.zoo.step(DT); }
    if (!this.S.owl) this.told = false;
    if (!this.g.el("panel").hidden) { this.over = true; this.events.push(`ROUND OVER. The screen says: "${this.g.el("title").textContent}. ${this.g.el("msg").textContent}"`);
      const res = { type: "round", round: this.round, result: this.S.phase, secs: +this.S.t.toFixed(1), wall: +this.clock.toFixed(1), asleep: this.S.naps, of: this.S.animals.length, need: this.need, stats: Object.fromEntries(Object.values(this.P).map((p) => [p.n, p.stats])) }; this.write(res); }
    this.write({ type: "turn", round: this.round, turn: this.turn, t: +this.S.t.toFixed(1), phase: this.S.phase, owl: !!this.S.owl, events: this.events, heard: [...this.heard] }); }
  write(o) { this.log.push(o); appendFileSync(this.file, JSON.stringify(o) + "\n"); }
  view(p) { const S = this.S, L = [], held = (id) => id == null ? "nobody" : this.owner(id) || "nobody";
    if (!this.round || this.over) { L.push(...this.events, "", this.round >= 2 ? "That was the last round. Playing is finished: write your answers now." : `Round ${this.round + 1} is about to start. Send {"ready":true} when you're ready.`); return L.join("\n"); }
    L.push(`Round ${this.round}, ${S.t.toFixed(0)} s on the clock; the moon is ${Math.round(S.t / 180 * 100)}% across the sky.`);
    if (this.said?.length) L.push("People said: " + this.said.join("  |  ")); if (this.heard.length) L.push("The game says out loud: " + this.heard.join("  |  "));
    if (this.events.length) L.push("Since last turn: " + this.events.join(" ")); if (p.fresh.length) L.push("Your hands: " + p.fresh.join(" ")); p.fresh = [];
    L.push("");
    if (S.owl) { L.push('A giant owl swoops down with its eyes shut. The screen shows a hand icon and "Hands up!" on every side. Its eyes will open in about two seconds and then it looks around the table.'); }
    else if (S.phase === "elephant") L.push(`The elephant blocks the meadow at ${S.ele.x | 0},${S.ele.y | 0}. ${this.cfg.hands} hand pictures float over it, ${S.ele.n} lit up. It has to go to the purple cushion on the right.`);
    else if (S.phase === "stars") L.push("The elephant is asleep. Eight big stars glow around the table: " + S.stars.map((s, i) => `star${i + 1} at ${s.x},${s.y}${s.lit ? " (lit)" : ""}`).join("; "));
    else { L.push("Animals:"); for (const a of S.animals) { const n = this.names.get(a), where = a.st === "pen" || a.st === "sleep" || a.st === "enter" ? `in the ${GATES[a.k]} pen` : a.st === "splash" ? "in the river, wet" : a.x < 760 ? "left meadow" : a.x > 960 ? "right bank, by the pens" : "on a bridge";
        const b = a.st === "sleep" ? "asleep" : a.st === "pen" ? (a.see > 0 ? `awake, thinking of a ${a.toy}` : 'awake, bubble shows "?"') : a.st === "splash" ? "paddling out" : !a.fed ? "hungry, thinking of berries" : a.key ? "thinking of the purple ship (gate is closed)" : a.stuck ? "thinking of a bridge" : a.st === "follow" ? "following the lantern" : "fed, wandering";
        L.push(`- ${n} (${GATES[a.k]} badge) ${where}, at ${a.x | 0},${a.y | 0}: ${b}`); }
      L.push(`Pieces: ` + [["snack", "pink snack robot"], ["lantern", "yellow lantern robot"], ["b0", "orange robot, top bridge"], ["b1", "orange ship, bottom bridge"], ["key", "purple gate ship"]].map(([k, n]) => `${k} = ${n} at ${S.pieces[k].x | 0},${S.pieces[k].y | 0}, held by ${held(S.pieces[k].by)}`).join("; "));
      L.push(`Bridges: top is ${S.bridges[0].p > .9 ? "UP" : "folded"}, bottom is ${S.bridges[1].p > .9 ? "UP" : "folded"}. Open gate: ${S.gate < 0 ? "none" : GATES[S.gate]}. Berries on the ground: ${S.berries.length ? S.berries.map((b) => `${b.x | 0},${b.y | 0}`).join(" ") : "none"}. Toy shelf on the right: ball, bear, boat, blanket.`); }
    L.push(`Your hands: 1 ${p.hands[0].held ? "holding " + p.hands[0].held : "empty"}, 2 ${p.hands[1].held ? "holding " + p.hands[1].held : "empty"}.`); return L.join("\n"); }
  submit(p, m, reply) { const old = this.waiting.get(p.n); if (old) old.reply("You already sent this turn; this one replaces it."); this.waiting.set(p.n, { m, reply }); clearTimeout(this.timer);
    if (this.waiting.size === Object.keys(this.P).length) this.go(); else this.timer = setTimeout(() => this.go(), 240000); }
  go() { clearTimeout(this.timer); const W = this.waiting; this.waiting = new Map();
    if (!this.round || this.over) { if (this.round < 2) { this.start(); this.said = []; } }
    else { this.turn++; for (const p of Object.values(this.P)) { const m = W.get(p.n)?.m; this.write({ type: "player", round: this.round, turn: this.turn, t: +this.S.t.toFixed(1), who: p.n, late: !m, ...m }); if (!m) continue;
        if (m.say) this.chat.push(`${p.n}: "${m.say}"`);
        const acts = Array.isArray(m.do) ? m.do.slice(0, 8) : []; for (const i of [1, 2]) { const mine = acts.filter((x) => (x.hand || 1) === i); if (!mine.length) continue; const h = p.hands[i - 1]; h.cur = null; h.pushing = false; h.wait = p.body[0] * (.8 + Math.random() * .4); h.q = mine.map((x) => ({ a: x.a, t: x.t, s: x.s })); } }
      this.run(); }
    for (const [n, w] of W) w.reply(this.view(this.P[n])); }
}
const T = Object.fromEntries(Object.entries(TABLES).map(([n, c]) => [n, new Table(n, c)]));
export { T, Table, TABLES };
if (!process.env.NOSERVE) http.createServer((q, r) => { const [, t, n] = q.url.split("/"), tb = T[t], send = (s, c = 200) => { r.writeHead(c, { "content-type": "text/plain" }); r.end(s + "\n"); };
  if (!tb) return send("no such table", 404); if (n === "log") return send(JSON.stringify(tb.log)); const p = tb.P[n]; if (!p) return send("no such player", 404);
  if (q.method === "GET") return send(tb.view(p)); let b = ""; q.on("data", (d) => b += d); q.on("end", () => { let m; try { m = JSON.parse(b); } catch (e) { return send("That wasn't valid JSON, nothing happened: " + e.message, 400); } tb.submit(p, m, send); }); }).listen(8771, "0.0.0.0", () => console.log("table ready"));
