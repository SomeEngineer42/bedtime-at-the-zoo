# Bedtime at the Zoo

- `zoo/index.html`: the whole game. Open it in a browser, or edit it; both versions use this file.
- `zoo/playtest.js`: simulated players used for testing. Tuning numbers (levels, events, speeds) are at the top of the script in `index.html`.
- `board-app/`: turns the game into a Board app (`src/board.js` connects real pieces). Has a devcontainer.
- `pack-for-board.sh`: builds `board-app/bedtime-at-the-zoo.webapp.zip`.

## Put it on your Board
Board and computer need to be on the same Wi-Fi. Nothing gets installed on the computer; Board Connect runs in a container.
1. Once: download **Arcade** from https://dev.board.fun/downloads into Downloads, and run `./pack-for-board.sh` (again after any change to the game).
2. Once: turn the Board on, run `./board pair`, and tap **Approve** on the Board. If it isn't found, use the address from Settings > System > Pair a computer: `./board pair <address>`.
3. `./board install board-app/bedtime-at-the-zoo.webapp.zip --launch`
4. Pick who is playing, tap the stars to set each person's level, then everyone puts a piece on the spot with their name. The piece sets their color. If a color is wrong, press "Wrong colors?" in the game's menu.

`./board --help` lists the rest, such as `./board screenshot` and `./board status`. The pairing token is in `board-tool/config`: don't share that folder.

## Play log
The game records each round: how long it took, how each player spent their time, where they got stuck, toy mix-ups, animals that wandered off and whether anyone helped them, owl catches, speed, errors, and whether the Board can speak the instructions ("voice works" or "voice silent"). The Board prints each round to its log when it ends or someone quits, but does not keep a copy after the game closes.
Run `./play-log.py` to pull new ones and print a summary (`--last 3` for the newest three). They collect in `play-logs/rounds.jsonl` and include the players' profile names; nothing is sent anywhere else. Pull soon after playing: the Board's log may drop older lines.

Keep `board-app/board.config.json`: it is the app's identity on the Board.

## Play-tests

`playtests/` holds the agent play-test: `table.mjs` runs the real game rules without a screen so several players can share a round, `HOWTO.md` is what players were told, `transcript-*.jsonl` is every turn each player took and what they saw. New sessions write a `log-<table>-<time>.jsonl`; `python3 analyse.py <log>` prints its numbers. The first session's raw logs were lost, so its measured numbers survive only in the report. `tested-version.html` is the game exactly as they played it. `table.mjs` only understands that five-jobs game, not the current one. `five-jobs-version.html` is the last five-jobs version, with the setup phase.

## Spoken lines
Board has no speech of its own, so the lines are sound files. `./make-voice.sh` builds them into `zoo/voice.js` in a container, using recordings from `voice/family` where there are any and a computer voice elsewhere (Piper with the LJSpeech voice, made from public domain recordings). The lines are in `voice/lines.json`. `TODO.md` lists what to record before publishing.

## License
[MIT](LICENSE)
