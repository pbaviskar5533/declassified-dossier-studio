#!/usr/bin/env python3
"""Forced alignment: align.py audio.wav script.txt out.json  -> [{word,start,end}] seconds (10ms resolution).
Script words are used as-is (so captions match the script exactly), timestamps come from the audio.
Spoken overrides (placeholders like X/Y/Z) are in spoken.json next to script.txt: {"X":"x","Y":"why"}"""
import sys, os, re, json, wave, subprocess, tempfile
from pocketsphinx import Decoder, get_model_path
wav, scr, out = sys.argv[1:4]
mp = get_model_path()
d = Decoder(hmm=os.path.join(mp,'en-us/en-us'), lm=os.path.join(mp,'en-us/en-us.lm.bin'),
            dict=os.path.join(mp,'en-us/cmudict-en-us.dict'), samprate=16000, loglevel='FATAL')
over = {}
p = os.path.join(os.path.dirname(scr),'spoken.json')
if os.path.exists(p): over = json.load(open(p, encoding='utf-8'))
text = open(scr, encoding='utf-8').read()
disp = re.findall(r"[A-Za-z0-9][A-Za-z0-9'’.-]*", text.replace('(', ' ').replace(')', ' '))
disp = [w.rstrip('.-') for w in disp]
toks, owner = [], []
for i, w in enumerate(disp):
    s = over.get(w, w).lower().replace('’', "'")
    for t in s.split():
        toks.append(t); owner.append(i)
def _approx_arpabet(word: str) -> str:
    g2p = {
        'a': 'AH', 'b': 'B', 'c': 'K', 'd': 'D', 'e': 'EH', 'f': 'F', 'g': 'G',
        'h': 'HH', 'i': 'IH', 'j': 'JH', 'k': 'K', 'l': 'L', 'm': 'M', 'n': 'N',
        'o': 'AO', 'p': 'P', 'q': 'K', 'r': 'R', 's': 'S', 't': 'T', 'u': 'UH',
        'v': 'V', 'w': 'W', 'x': 'K S', 'y': 'IY', 'z': 'Z',
    }
    phones = [g2p[ch] for ch in word.lower() if ch in g2p]
    return ' '.join(phones) if phones else 'AH'

unk = sorted(set(t for t in toks if d.lookup_word(t) is None))
if unk:
    print('AUTO-PHONEME OOV:', unk)
    for idx_u, t in enumerate(unk):
        d.add_word(t, _approx_arpabet(t), idx_u == len(unk) - 1)
with tempfile.TemporaryDirectory() as td:
    tmp = os.path.join(td, '_al16.wav')
    subprocess.run(['ffmpeg','-y','-v','error','-i',wav,'-ar','16000','-ac','1',tmp], check=True)
    with wave.open(tmp, 'rb') as wf:
        dur_sec = wf.getnframes() / float(wf.getframerate())
        raw = wf.readframes(wf.getnframes())
d.set_align_text(' '.join(toks))
d.start_utt(); d.process_raw(raw, full_utt=True); d.end_utt()
segs = [(s.word, s.start_frame, s.end_frame) for s in d.seg() if s.word not in ('<s>','</s>','<sil>','[NOISE]','[SPEECH]') ]
if len(segs) != len(toks):
    print('FALLBACK PROPORTIONAL ALIGN:', len(segs), '!=', len(toks))
    weights = [max(1, len(w)) for w in disp]
    tot = float(sum(weights))
    cur_t = 0.0
    res = []
    for w, wt in zip(disp, weights):
        span = dur_sec * (wt / tot)
        res.append({'word': w, 'start': round(cur_t, 3), 'end': round(cur_t + span, 3)})
        cur_t += span
else:
    words = {}
    for (w, a, b), o in zip(segs, owner):
        st, en = a/100, (b+1)/100
        if o in words: words[o][2] = en
        else: words[o] = [disp[o], st, en]
    res = [{'word': v[0], 'start': round(v[1],3), 'end': round(v[2],3)} for k, v in sorted(words.items())]
with open(out,'w', encoding='utf-8') as f: json.dump(res, f, indent=1)
print(f'{len(res)} words aligned, last end {res[-1]["end"]}s')
