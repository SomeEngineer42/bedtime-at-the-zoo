#!/usr/bin/env python3
"""Pull the play log off the Board and summarize it.

  ./play-log.py            pull new rounds, then summarize everything pulled so far
  ./play-log.py --last 3   only summarize the newest 3 rounds
  ./play-log.py --file X   read saved log output instead of the Board
Rounds are kept in play-logs/rounds.jsonl on this computer.
"""
import argparse, base64, json, pathlib, re, subprocess, sys
here = pathlib.Path(__file__).resolve().parent
ap = argparse.ArgumentParser(); ap.add_argument('--file'); ap.add_argument('--last', type=int); a = ap.parse_args()
app = json.loads((here / 'board-app/board.config.json').read_text())['appId']

if a.file:
    text = pathlib.Path(a.file).read_text()
else:
    r = subprocess.run([str(here / 'board'), 'logs', app], capture_output=True, text=True)
    if r.returncode: print('Could not reach the Board:', (r.stderr or r.stdout).strip())
    text = r.stdout if not r.returncode else ''

parts = {}
for rid, i, n, chunk in re.findall(r'ZOO1 (\w+) (\d+)/(\d+) ([A-Za-z0-9+/=]+)', text):
    parts.setdefault((rid, int(n)), {})[int(i)] = chunk
store = here / 'play-logs/rounds.jsonl'; store.parent.mkdir(exist_ok=True)
rounds = {}
if store.exists():
    for line in store.read_text().splitlines():
        x = json.loads(line); rounds[x['id']] = x
new = 0
for (rid, n), p in parts.items():
    if len(p) != n: print(f'Round {rid} is incomplete in the log and was skipped.'); continue
    x = json.loads(base64.b64decode(''.join(p[i] for i in range(1, n + 1))))
    new += rid not in rounds
    if rid not in rounds or rounds[rid]['end'] == 'unfinished': rounds[rid] = x
rounds = sorted(rounds.values(), key=lambda x: x['at'])
store.write_text(''.join(json.dumps(x, ensure_ascii=False) + '\n' for x in rounds))
print(f'{new} new, {len(rounds)} rounds in total\n')
if not rounds: sys.exit('No rounds yet. A round is logged when it ends or someone quits; pull again after playing.')

WHAT = dict(find='finding animals', lead='leading them home', toy='fetching a toy', carry='carrying it home', tuck='tucking in', treat='drinks and snacks', dream='bad dreams', help='helping others', free='waiting with nothing to do')
for x in rounds[-(a.last or len(rounds)):]:
    print(f"{x['at'][:16].replace('T', ' ')} UTC  {x['end']}, {x['secs']:.0f}s, {x['asleep']}/{x['of']} asleep, {x['fps']} fps ({x['slow']} slow frames), {x['taps']} finger taps, {x['pauses']} pauses, voice {x.get('voice', '?')}")
    for e in x['events']:
        print(f"   {e['at']:>5.0f}s {e['what']} for {e['s']:.0f}s" + (' - caught, holding: ' + (', '.join(e['held']) or 'a finger') if e.get('caught') else ''))
    for e in x['errors']: print('   ERROR', e)
    for p in x['players']:
        t = sum(p['time'].values()) or 1
        print(f"   {p['name']} (level {p['level']}, {p['piece']}): " + ('done at %.0fs' % p['doneAt'] if p['doneAt'] is not None else 'not done')
              + '; ' + ', '.join(f'{100 * v / t:.0f}% {WHAT[k]}' for k, v in p['time'].items() if v / t >= .01)
              + f"; piece still {100 * p['still'] / t:.0f}%, off the table {100 * p['off'] / t:.0f}%; wrong toy {p['wrong']}x, lost an animal {p['lost']}x" + (f"; {p['treats']} drinks/snacks, {p['alone']} without help" if 'treats' in p else ''))
        for g in sorted(p['gaps'], key=lambda g: -g['s'])[:3]: print(f"      stuck {g['s']:.0f}s at {g['at']:.0f}s while {WHAT[g['doing']]}")
    print()
