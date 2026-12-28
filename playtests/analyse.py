# python3 analyse.py log-family-<time>.jsonl ...
import json,sys,collections as C
for t in sys.argv[1:]:
    L=[json.loads(l) for l in open(t)]
    for r in(1,2):
        R=next(x for x in L if x['type']=='round' and x['round']==r); N=R['need']
        print(f"\n== {t} round {r}: {R['result']} clock {R['secs']}s, table time {R['wall']}s, asleep {R['asleep']}/{R['of']}"); print('  job had work, % of play time:',{k:round(100*v/N['total']) for k,v in N.items() if k!='total'},'play',round(N['total']))
        for n,s in R['stats'].items():
            P=[x for x in L if x['type']=='player' and x['round']==r and x['who']==n]; f=C.Counter(x.get('feel') for x in P); fun=[x['fun'] for x in P if x.get('fun')]
            print(f"  {n:5} active {100*s['active']/s['total']:.0f}% holding {100*s['holding']/s['total']:.0f}% idle {100*s['idle']/s['total']:.0f}% owl {100*s['owl']/s['total']:.0f}% | taps {s['taps']} fed {s['fed']} toys {s['toys']} missed {s['missed']} usefulBridge {s['useful']:.1f}s | held",{k:round(v,1) for k,v in s['heldFor'].items()},'| feel',dict(f),f"fun {sum(fun)/len(fun):.2f} lo {min(fun)}",'late',sum(x['late'] for x in P))
        # fun by what they were mostly holding is in the notes; show low points
    print('\nLOW / waiting / bored:')
    for x in L:
        if x['type']=='player' and (x.get('fun',5)<=2 or x.get('feel') in('waiting','bored')): print(f"  r{x['round']} t{x['turn']} {x['t']}s {x['who']} {x.get('feel')} {x.get('fun')}: {x.get('note')}")
    print('\nEVENTS'); 
    for x in L:
        if x['type']=='turn' and any(k in ' '.join(x['events']) for k in('SPLASH','owl','woke')): print('  ',x['round'],x['turn'],x['t'],x['events'])
    for x in L:
        if x['type']=='player' and x.get('do') and any(a.get('t') in('b0','b1') and a['a']=='grab' for a in x['do']): print('   bridge grab',x['round'],x['turn'],x['who'],x.get('say'))
