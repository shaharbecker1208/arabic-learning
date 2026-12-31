"""Record everything that is missing, until the free daily requests run out. Usage: recall.py recordings LINES_PER_REQUEST MODEL,MODEL"""
import os,subprocess,sys,time,re,datetime,threading
PY=sys.executable;D=os.path.abspath(sys.argv[1]);N=int(sys.argv[2]);M=sys.argv[3].split(',')
log=open(D+'/all.log','a');off={}
def say(*a):print(datetime.datetime.utcnow().strftime('%H:%M:%S'),*a,file=log,flush=True)
def work(groups):
    bad=0;size=N
    for g in groups:
        while True:
            m=next((x for x in M if off.get(x,0)<time.time()),None)
            if not m:
                if all(v>1e18 for v in off.values()):say(g,'all models done for today');return
                time.sleep(10);continue
            r=subprocess.run([PY,'tools/record.py',D,g,str(size),m],capture_output=True,text=True,cwd=os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
            t='\n'.join(l for l in (r.stdout+r.stderr).splitlines() if 'Warning' not in l)
            if 'nothing left' in t:break
            if 'HTTP 429' in t:
                day='PerDay' in t;off[m]=9e18 if day else time.time()+62;say(g,m,'429','day' if day else 'minute',re.findall(r'"quotaValue": "(\d+)"',t));continue
            ok=re.search(r'\d+ lines.*',t);say(g,m,size,ok[0] if ok else t[-160:].replace('\n',' '))
            if ok:bad=0;size=N
            else:
                bad+=1;size=max(15,size*2//3);time.sleep(5)
                if bad>8:say(g,'giving up');return
T=[threading.Thread(target=work,args=(g,)) for g in (['f','f2'],['m','m2'])];[t.start() for t in T];[t.join() for t in T];say('END')
