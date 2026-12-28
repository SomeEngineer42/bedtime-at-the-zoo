# Can a 3-year-old tell what to do?

Pictures from a full game, judged blind by a fresh reviewer (a person or an AI agent) who then compares their guesses with the right answers.

1. Start the capture server (Python only, local to this computer), giving it a folder for the pictures:
   `python3 ux-review/serve.py "$PWD/zoo" /tmp/zoo-shots "$PWD/ux-review/cap.js"`
2. Open http://localhost:8790/ and run in the browser console:
   `(await import('/cap.js')).default('loop1', {star: 'bottomLeft', seed: 1})`
   `star` is the seat of the small child being judged. Change the seed for a different game.
   Use a new name each time, or empty the folder first, so old pictures never mix with new ones.
3. Give `BRIEF.md` and the folder `/tmp/zoo-shots/loop1` to three reviewers who don't see each other's answers. `key.json` holds the right answers: they open it last.
   A moment's score is the middle one of the three. It passes when every moment's middle score is 9 or more.

If the child sits somewhere else, change the seat and piece in the brief.

## Results so far

The bar (every moment's middle score is 9 or more) has not been reached yet. Loops 9 to 20 used three reviewers each:

| Loop | 9 | 10 | 11 | 12 | 13 | 14 | 15 | 16 | 17 | 18 | 19 | 20 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Moments below 9 | 9 | 5 | 5 | 4 | 3 | 6 | 2 | 2 | 3 | 1 | 3 | 4 |
| Moments in all | 24 | 24 | 23 | 23 | 23 | 23 | 23 | 23 | 23 | 23 | 23 | 23 |

- Every blind guess was right from loop 10 on. Every moment below 9 has been an 8 since loop 11.
- An unchanged picture can move by a point: the two rubbing moments were the same in loops 18 and 19 and went from 9 to 8.
- After loop 20 these are at 8: rubbing the blanket, the bad dream, the owl's warning and the owl watching.
- Still asked for by all three in loop 20: at the owl's warning, show the figure letting go of its piece before its hands go up. Earlier versions of that (loops 13 to 16) were at 8 too.
- Reviewers judge pictures. Real children decide.
