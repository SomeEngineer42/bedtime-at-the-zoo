// Connects the game (window.zoo) to a real Board. In a normal browser this does nothing.
import "@fontsource/baloo-2/latin-500.css";
import "@fontsource/baloo-2/latin-700.css";
import "@fontsource/baloo-2/latin-800.css";
import { Board, BoardContactPhase as Phase, BoardContactType as Type, BoardPlayerType as Kind } from "@board.fun/web-sdk";

if (Board.isOnDevice) {
  const { zoo } = window;
  zoo.real.attach();
  // about this device, for finding out why something is missing (warnings are the only lines Board's log keeps)
  console.warn(`ZOO start, rounds kept ${zoo.logs.length}, spoken lines ${Object.keys(zoo.LINES).length}, can: ${Object.keys(window.BoardSDK).join(" ") || "?"}`);
  zoo.printLogs(); // earlier rounds too, because the device only keeps recent output
  // Who's playing comes from Board: its profiles and guests, with their own avatars.
  const roster = async () => {
    const players = Board.session.getPlayers().filter((p) => p.type !== Kind.AI);
    if (!players.length) return;
    zoo.setRoster(await Promise.all(players.map(async (p) => ({
      id: p.type === Kind.Guest ? `guest-${p.sessionId}` : p.playerId,
      name: p.name,
      url: await Board.avatar.forPlayer(p).then((u) => (console.warn(`ZOO picture: ${String(u).slice(0, 22)} (${String(u).length})`), u)).catch((e) => (console.warn(`ZOO picture failed: ${e.message}`), null)),
    }))));
  };
  zoo.addPlayer = () => Board.session.presentAddPlayer().then((added) => added && roster()).catch(console.error);
  // This Board forgets a web page's own storage every time the game starts, so levels, seats and moved-in animals go in one Board save.
  const VERSION = "1", LABEL = "Zoo levels and seats";
  let saved = null, timer = 0, busy = false;
  const store = async () => {
    if (busy) return void (timer = setTimeout(store, 1000));
    busy = true;
    try {
      const data = new TextEncoder().encode(JSON.stringify({ ...zoo.mem, map: {} }));
      if (saved) await Board.save.update(saved, LABEL, data, 0, VERSION);
      else saved = (await Board.save.create(LABEL, data, 0, VERSION)).id;
    } catch (e) { console.warn(`ZOO saving failed: ${e.message}`); }
    busy = false;
  };
  // never let a save that gets no answer hold up the player list
  let late = false;
  const soon = (p) => Promise.race([p, new Promise((r) => setTimeout(() => { late = true; r(); }, 3000))]);
  const recall = async () => {
    try {
      const newest = (await Board.save.list()).sort((a, b) => b.updatedAt - a.updatedAt)[0];
      if (newest) {
        const old = JSON.parse(new TextDecoder().decode(await Board.save.load(newest.id)));
        saved = newest.id;
        if (!late) zoo.remember(old);
      }
      console.warn(`ZOO remembered: ${newest ? `${zoo.mem.wins} wins, ${Object.keys(zoo.mem.lv).length} levels` : "nothing yet"}`);
      zoo.onKeep = () => { clearTimeout(timer); timer = setTimeout(store, 1500); };
    } catch (e) { console.warn(`ZOO remembering failed: ${e.message}`); }
  };
  const whenReady = (tries = 40) => {
    if (Board.session.isReady() && Board.session.areServicesReady()) soon(recall()).then(roster).catch(console.error);
    else if (tries) setTimeout(whenReady, 250, tries - 1);
  };
  whenReady();
  Board.input.subscribe((contacts) => {
    zoo.real.frame(contacts.filter((c) => c.type !== Type.Blob)
      .map((c) => ({ ...c, ended: c.phase === Phase.Ended || c.phase === Phase.Canceled })));
  });
  Board.application.onPause(() => zoo.pause());
  Board.application.onResume(() => zoo.resume());
  Board.pause.setContext({
    gameName: "Bedtime at the Zoo",
    offerSaveOption: false,
    customButtons: [
      { id: "restart", title: "Start over", icon: "circular_arrow" },
      { id: "pieces", title: "Set up again", icon: "square" },
      { id: "menu", title: "Change players", icon: "left_arrow" },
    ],
  });
  Board.pause.onResult((r) => {
    if (r.action === "quit" || r.action === "save_and_quit") {
      zoo.closeLog("left");
      Board.application.quit();
    }
    else if (r.customButtonId === "restart") zoo.restart();
    else if (r.customButtonId === "pieces") zoo.lobby();
    else if (r.customButtonId === "menu") zoo.menu();
  });
}
