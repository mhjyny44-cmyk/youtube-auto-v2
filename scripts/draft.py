#!/usr/bin/env python3
"""draft.py <project> : no recording yet? Reads script.txt (one spoken line per row) and writes a silent vo.wav, timings.json and env.json
with natural reading times, so the pictures can be planned and previewed. Replace it with align.py as soon as the real voice exists."""
import sys, json, numpy as np, soundfile as sf, re
P = sys.argv[1].rstrip('/') + '/'; t = .1; T = []
for i, l in enumerate([x.strip() for x in open(P + 'script.txt', encoding='utf8') if x.strip()]):
    n = len(re.sub(r'[^\w\u0600-\u06ff]', '', l)); d = max(.7, n / 12.5); T.append(dict(id=f'p{i+1}', start=round(t, 3), end=round(t + d, 3), text=l)); t += d + (.42 if re.search(r'(\.\.\.|…|؟|\?)$', l) else .26)
D = int(np.ceil((t + .5) * 30)) / 30; sf.write(P + 'vo.wav', np.zeros(int(D * 48000)), 48000); json.dump(dict(duration=D, phrases=T), open(P + 'timings.json', 'w'), ensure_ascii=False, indent=1)
e = np.zeros(int(D * 30) + 2)
for x in T:
    for f in range(int(x['start'] * 30), int(x['end'] * 30)): e[f] = .35 + .6 * abs(np.sin(f * 1.1))
json.dump([round(float(v), 3) for v in e], open(P + 'env.json', 'w')); print('duration', D, len(T), 'lines'); [print(x['id'], x['start'], x['end'], x['text']) for x in T]
