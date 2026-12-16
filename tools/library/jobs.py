import os,re,json
R='/home/claude/mutopiaproject/mutopiaproject/ftp/'; rows=json.load(open('/home/claude/w/idx.json')); J=[]; seen={}; drop=[]
def g(s,k):
    m=re.search(r'\b%s\s*=\s*"((?:[^"\\]|\\.)*)"'%k,s); return m.group(1) if m else ''
for p,*_ in sorted(rows):
    s=open(R+p,encoding='utf-8',errors='replace').read(); d=os.path.dirname(p); base=os.path.basename(p)[:-3]; main=p
    if not re.search(r'\\score|\\book|\\include',s) or base=='header':
        c=[f for f in os.listdir(R+d) if f.endswith('.ly') and f!=os.path.basename(p) and re.search(r'\\score|\\book',open(R+d+'/'+f,errors='replace').read())]
        folder=os.path.basename(os.path.dirname(d)) if d.endswith('-lys') else os.path.basename(d)
        c.sort(key=lambda f:(f[:-3]!=folder,len(f)))
        if c: main=d+'/'+c[0]
    key=re.sub(r'(-let|-a4|letter-|a4-)(?=[^/]*\.ly$)|/(letter|a4)-','/',main)
    if key in seen: drop.append([p,'same score, other paper size or header file']); continue
    i='s%03d'%len(J); seen[key]=i
    J.append(dict(id=i,src=main,meta=p,title=g(s,'title'),mt=g(s,'mutopiatitle'),sub=g(s,'subtitle'),piece=g(s,'piece'),comp=g(s,'composer'),mc=g(s,'mutopiacomposer'),op=g(s,'opus') or g(s,'mutopiaopus'),inst=g(s,'mutopiainstrument'),style=g(s,'style'),lic=g(s,'license')))
json.dump(J,open('jobs.json','w'),indent=0,ensure_ascii=False); json.dump(drop,open('drop.json','w'))
print(len(J),'jobs',len(drop),'duplicates'); import collections; print(collections.Counter(j['inst'] for j in J).most_common(40)); print([j['src'] for j in J if j['src']!=j['meta']][:12])
