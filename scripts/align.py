#!/usr/bin/env python3
"""align.py <project> <voiceover.(wav|mp3|m4a)> [lang=ar] : use the creator's own recording.
Copies it (untouched timing) to vo.wav, splits it at natural pauses, transcribes each phrase with Whisper small, writes timings.json.
If <project>/script.txt exists (one spoken line per row) every line also gets a start and end, even when Whisper is not installed."""
import sys,os,json,subprocess as sp,numpy as np,soundfile as sf
P=sys.argv[1].rstrip('/')+'/'; lang=sys.argv[3] if len(sys.argv)>3 else 'ar'; os.makedirs(P,exist_ok=True)
sp.run(['ffmpeg','-y','-v','error','-i',sys.argv[2],'-ac','1','-ar','48000',P+'vo.wav'],check=True); y,sr=sf.read(P+'vo.wav',dtype='float32')
w=int(.02*sr); r=np.array([np.sqrt((y[i:i+w]**2).mean()) for i in range(0,len(y)-w,w)]); th=max(.004,np.percentile(r,90)*.09); on=r>th; seg=[];s=None;gap=0
for i,v in enumerate(on):
    if v: s=i if s is None else s; gap=0
    elif s is not None:
        gap+=1
        if gap*.02>=.16: seg.append((s*.02,(i-gap+1)*.02)); s=None
if s is not None: seg.append((s*.02,len(on)*.02))
seg=[(a,b) for a,b in seg if b-a>.12]
d=os.environ.get('POV_MODELS',os.path.expanduser('~/pov-models'))+'/sherpa-onnx-whisper-small/'; out=[]; R=None
try:
    import sherpa_onnx; from scipy import signal
    assert os.path.exists(d+'small-encoder.int8.onnx')
    R=sherpa_onnx.OfflineRecognizer.from_whisper(encoder=d+'small-encoder.int8.onnx',decoder=d+'small-decoder.int8.onnx',tokens=d+'small-tokens.txt',language=lang,num_threads=2,tail_paddings=500); z=signal.resample_poly(y,1,3).astype(np.float32)
except Exception as e: print('Whisper is not available (%s): phrases get times but no text. Match them to the script by length and pauses.'%type(e).__name__)
for k,(a,b) in enumerate(seg):
    h=''
    if R:
        st=R.create_stream()
        try: st.set_option('max_tokens_per_second','25')
        except Exception: pass
        st.accept_waveform(16000,z[int(max(0,a-.05)*16000):int((b+.12)*16000)]); R.decode_stream(st); h=st.result.text.strip()
    out.append(dict(id=f'p{k+1}',start=round(a,3),end=round(b,3),heard=h)); print(out[-1])
# script lines -> times: spoken length of each line against spoken time, snapped to the nearest phrase start
lines=[]
if os.path.exists(P+'script.txt') and seg:
    import re; L=[l.strip() for l in open(P+'script.txt',encoding='utf8') if l.strip()]; n=np.array([max(1,len(re.sub(r'[^\w\u0600-\u06ff]','',l))) for l in L],float); c=np.concatenate([[0],np.cumsum(n)/n.sum()]); S=np.array([b-a for a,b in seg]); cs=np.concatenate([[0],np.cumsum(S)/S.sum()]); A=np.array([a for a,b in seg]); B=np.array([b for a,b in seg])
    def real(u):   # share of the spoken time -> seconds in the recording
        k=int(min(len(seg)-1,np.searchsorted(cs,u,side='right')-1)); return A[k]+(u-cs[k])/(cs[k+1]-cs[k])*S[k]
    if len(seg)>=len(L):   # enough pauses: give every line a run of whole phrases, judged by length, by the pauses its punctuation asks for, and by the heard words
        import difflib; W=lambda s:re.sub(r'[^\w]','',re.sub(r'[\u064b-\u0652\u0640]','',s)).replace('أ','ا').replace('إ','ا').replace('آ','ا').replace('ة','ه').replace('ى','ي')
        H=[W(x['heard']) for x in out]; has=any(H); X=[W(l) for l in L]; want=[1+len(re.findall(r'(?:\.{2,}|[،,;؛:…؟?!.])(?=\s*\S)',l)) for l in L]; rate=S.sum()/n.sum(); m,q=len(L),len(seg); INF=1e9
        def cost(i,a,b):
            t=S[a:b].sum(); v=abs(np.log(t/(n[i]*rate)))*.6+abs(b-a-want[i])*.35
            return v+(3*(1-difflib.SequenceMatcher(None,X[i],''.join(H[a:b]),autojunk=False).ratio()) if has else 0)
        G=np.full((m+1,q+1),INF); K=np.zeros((m+1,q+1),int); G[0,0]=0
        for i in range(m):
            for b in range(i+1,q-(m-1-i)+1):
                for a in range(max(i,b-9),b):
                    if G[i,a]<INF:
                        v=G[i,a]+cost(i,a,b)
                        if v<G[i+1,b]: G[i+1,b]=v; K[i+1,b]=a
        if G[m,q]<INF:
            cut=[q]
            for i in range(m,0,-1): cut.append(K[i,cut[-1]])
            st=[float(A[k]) for k in cut[::-1][:-1]]
        else: st=[float(A[int(round(k))]) for k in np.linspace(0,q-1,m)]
    else:
        st=[float(A[0])]
        for i in range(1,len(L)):
            g=real(c[i]); k=int(np.argmin(abs(A-g)))
            if abs(A[k]-g)<.45 and A[k]>st[-1]+.25: st.append(float(A[k]))
            else: st.append(float(max(st[-1]+.25,g)))
    for i,l in enumerate(L):
        e=st[i+1] if i+1<len(L) else float(B[-1]); q=B[(B<=e+.01)&(B>st[i])] if i+1<len(L) else B[B>st[i]]; lines.append(dict(id=f'L{i+1}',start=round(st[i],3),end=round(float(q[-1]) if len(q) else e,3),text=l))
    print('lines:'); [print(x['id'],x['start'],x['end'],x['text']) for x in lines]
D=np.ceil((len(y)/sr)*30)/30; json.dump(dict(duration=float(D),phrases=out,lines=lines),open(P+'timings.json','w'),ensure_ascii=False,indent=1); print('duration',D,'phrases',len(out),'- correct the "heard" text against the script; never move the times')
# env.json: how loud the voice is on every video frame, 0-1 (use it for talking mouths)
n=sr/30; e=np.array([np.sqrt((y[int(i*n):int((i+1)*n)]**2).mean()) if int(i*n)<len(y) else 0 for i in range(int(round(D*30))+2)]); json.dump([round(float(min(1,(q/max(1e-6,np.percentile(e,85)))**.8)),3) for q in e],open(P+'env.json','w'))
