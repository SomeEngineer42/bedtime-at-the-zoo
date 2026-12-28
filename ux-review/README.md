# Can a 3-year-old tell what to do?

Pictures from a full game, judged blind by a fresh reviewer (a person or an AI agent) who then compares their guesses with the right answers.

1. Start the capture server (Python only, local to this computer), giving it a folder for the pictures:
   `python3 ux-review/serve.py "$PWD/zoo" /tmp/zoo-shots "$PWD/ux-review/cap.js"`
2. Open http://localhost:8790/ and run in the browser console:
   `(await import('/cap.js')).default('loop1', {star: 'bottomLeft', seed: 1})`
   `star` is the seat of the small child being judged. Change the seed for a different game.
   Use a new name each time, or empty the folder first, so old pictures never mix with new ones.
3. Give the reviewer `BRIEF.md` and the folder `/tmp/zoo-shots/loop1`. `key.json` holds the right answers: they open it last. Add a `notes.md` there with what the last round found and what changed.

If the child sits somewhere else, change the seat and piece in the brief.
