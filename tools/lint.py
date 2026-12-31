"""Checks the course text before anything is recorded: every word has a meaning, nothing new appears in a game, no word is taught twice."""
import sys,re;sys.path.insert(0,__file__.rsplit('/',1)[0])
from content import U,LISTEN,CENTRAL,GLOSS,WAYS,MF
W=r"[A-Za-z0-9'$]+";G={};
for u in U:
  for i,fs,n,a in u['words']:
    for f,g in fs:G.setdefault(f,(i,u['id']))
bad=0
def ts(t):
    ws=re.findall(W,t);o=[];i=0
    while i<len(ws):
        for n in(2,1):
            k=' '.join(ws[i:i+n])
            if k in G or k in GLOSS:break
        else:
            global bad;bad+=1;print('NOGLOSS',ws[i],'|',t);k=ws[i];n=1
        o.append(k);i+=n
    return o
taught=set();met=set();ids=set()
for u in U:
    for w in u['words']:
        if w[0] in ids:print('DUP id',w[0],u['id'])
        ids.add(w[0]);taught.add(w[0])
    seen=[f for w in u['words'] for f,g in w[1]]
    for f in seen:
        if G[f][1]!=u['id']:print('RETAUGHT',f,u['id'],'was',G[f])
    gl=[w[1][0][1] for w in u['words']]
    if len(set(gl))<len(gl):print('same gloss',u['id'])
    for t in [s[0] for s in u['sents']]+[l[2] for l in u['call']['lines']]:
        for k in ts(t):met.add(G[k][0] if k in G else k)
    def chk(n,L):
        said=[k for l in L['lines'] for k in ts(l[2])]
        for k in said:
            i=G[k][0] if k in G else None
            if not((i in taught) or (i or k) in met or k in('daana','saami','w','bitaksi')):print('NEW in game',n,k)
        for p in L['pick']:
            c=sum(G.get(k,[0])[0]==p for k in said)
            if p not in taught or c<2:print('PICK',n,p,c)
        if len(L['pick'])!=6:print('6?',n)
    if u['id'] in LISTEN:chk(u['id'],LISTEN[u['id']])
    for k,v in WAYS.items():
        if v and v[-1]==u['id'] and k in CENTRAL:chk('##'+k,CENTRAL[k])
print(len(U),'units',sum(len(u['words'])for u in U),'words')
