# Before publishing

- [ ] **Record the 41 spoken lines with real people.** The game uses a computer voice for now.
- [ ] Get an OK from everyone whose voice is used. A published game is public, so decide first whether the kids' voices should be in it.
- [ ] Listen to every line on the Board, with the game's other sounds.
- [ ] Play a full family game with the recorded voices.

## How to record

1. Record each line as its own file, on a phone, in a quiet room. Leave a short pause before and after. Silence is trimmed and loudness evened out for you.
2. Name each file after the line, such as `owl.m4a` or `orange robot.m4a`, and put it in `voice/family/`. Phone formats (m4a, mp3, wav, ogg) all work.
3. Run `./make-voice.sh`. It uses your recordings and keeps the computer voice for any line you haven't done, so you can do a few at a time. It also lists what's left.
4. Run `./pack-for-board.sh`, then install the game again (see README).

To change what a line says, just say something different. Keep it short, because the game waits for one line to finish before the next.

## Players' pieces (8)

Said just before another line, as in "Orange robot! ... Rub the blanket!"

| Done | File name | Say | When |
|---|---|---|---|
| [ ] | `yellow robot` | Yellow robot! | Calls that player, before another line |
| [ ] | `purple robot` | Purple robot! | Calls that player, before another line |
| [ ] | `orange robot` | Orange robot! | Calls that player, before another line |
| [ ] | `pink robot` | Pink robot! | Calls that player, before another line |
| [ ] | `yellow ship` | Yellow spaceship! | Calls that player, before another line |
| [ ] | `purple ship` | Purple spaceship! | Calls that player, before another line |
| [ ] | `orange ship` | Orange spaceship! | Calls that player, before another line |
| [ ] | `pink ship` | Pink spaceship! | Calls that player, before another line |

## Everything else (33)

| Done | File name | Say | When |
|---|---|---|---|
| [ ] | `setup` | Pick a robot or a spaceship, and put it on your spot! | Setup screen |
| [ ] | `which` | Which piece is that? Tap the picture. | A piece the game doesn't know |
| [ ] | `ready` | Everybody's ready! Press play. | All pieces are down |
| [ ] | `start` | The animals are out! Follow your dots. | The round begins |
| [ ] | `find` | Go and find your animal! | Stuck: finding an animal |
| [ ] | `home` | Take your animal home! | Stuck: leading it home |
| [ ] | `want-both` | Wait! Your animal wants a drink and a snack! | An animal runs off |
| [ ] | `want-drink` | Wait! Your animal wants a drink of water! | An animal runs off |
| [ ] | `want-snack` | Wait! Your animal wants a snack! | An animal runs off |
| [ ] | `away` | Your animal wandered off. Go and get it! | Stuck: a runaway animal |
| [ ] | `to-river` | Take your animal to the river for a drink. | Stuck: it's thirsty |
| [ ] | `to-tree` | Take your animal to an apple tree for a snack. | Stuck: it's hungry |
| [ ] | `toy-ball` | Your animal wants the ball. | Stuck: which toy |
| [ ] | `toy-bear` | Your animal wants the teddy bear. | Stuck: which toy |
| [ ] | `toy-boat` | Your animal wants the boat. | Stuck: which toy |
| [ ] | `toy-blanket` | Your animal wants the blanket. | Stuck: which toy |
| [ ] | `toy-home` | Take the toy home! | Stuck: carrying a toy |
| [ ] | `more` | One more thing! | It wants a second toy |
| [ ] | `rub` | Rub the blanket! | Time to tuck in |
| [ ] | `dream` | Your animal had a bad dream. Give it a pat! | A bad dream |
| [ ] | `visitor` | A visitor for you! | Taking in someone's animal |
| [ ] | `help` | Can you help a friend? Follow your dots. | Finished, now helping |
| [ ] | `done` | All your animals are asleep! | Finished |
| [ ] | `owl` | Owl! Hands on your head! | Owl arrives |
| [ ] | `giggle` | Hee hee hee! | Owl catches someone (giggle!) |
| [ ] | `again` | One more try! Hands on your head! | Owl's second try |
| [ ] | `cloud` | A cloud! Everybody rub it away! | Cloud arrives |
| [ ] | `moon` | Hello again, moon! | Cloud is gone |
| [ ] | `elephant` | Oh no, the elephant! Pieces off the table, and everybody push! | Elephant, several players |
| [ ] | `elephant-one` | Oh no, the elephant! Push! | Elephant, one player |
| [ ] | `sleepy` | The elephant is getting sleepy. | Elephant walks by itself |
| [ ] | `stars` | Goodnight, elephant. Tap the stars! | Elephant is in bed |
| [ ] | `party` | Silly sleepover! | Time ran out |
