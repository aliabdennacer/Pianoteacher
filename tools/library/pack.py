"""Turns one engraved score into a compact file: the drawing, every note to play, and bar positions."""
import sys,re,json,os,math,glob
import xml.etree.ElementTree as ET
NS='{http://www.w3.org/2000/svg}'
def mul(a,b): return (a[0]*b[0]+a[2]*b[1],a[1]*b[0]+a[3]*b[1],a[0]*b[2]+a[2]*b[3],a[1]*b[2]+a[3]*b[3],a[0]*b[4]+a[2]*b[5]+a[4],a[1]*b[4]+a[3]*b[5]+a[5])
def mat(s):
    m=(1,0,0,1,0,0)
    for f,a in re.findall(r'(\w+)\(([^)]*)\)',s or ''):
        v=[float(x) for x in re.split(r'[ ,]+',a.strip())]
        if f=='translate': m=mul(m,(1,0,0,1,v[0],v[1] if len(v)>1 else 0))
        elif f=='scale': m=mul(m,(v[0],0,0,v[1] if len(v)>1 else v[0],0,0))
        elif f=='rotate':
            r=math.radians(v[0]); c,s2=math.cos(r),math.sin(r); t=(1,0,0,1,0,0)
            if len(v)==3: t=(1,0,0,1,v[1],v[2])
            m=mul(m,mul(t,(c,s2,-s2,c,0,0)));
            if len(v)==3: m=mul(m,(1,0,0,1,-v[1],-v[2]))
        elif f=='matrix': m=mul(m,tuple(v))
    return m
def path_bake(d,m):
    """Applies a matrix to an absolute M/L/C path."""
    out=[]
    for c,a in re.findall(r'([MLCZz])([^MLCZz]*)',d):
        v=[float(x) for x in re.findall(r'-?[\d.]+(?:e-?\d+)?',a)]
        out.append(c.upper()+' '.join('%g %g'%(round(m[0]*v[i]+m[2]*v[i+1]+m[4],2),round(m[1]*v[i]+m[3]*v[i+1]+m[5],2)) for i in range(0,len(v)-1,2)))
    return ''.join(out)
def draw(svg):
    root=ET.parse(svg).getroot(); W,H=[float(x) for x in root.get('viewBox').split()[2:]]
    G={}; glyph=[]; uses=[]; heads={}; rects=[]; frees=[]; texts=[]
    def walk(e,m,n):
        m=mul(m,mat(e.get('transform'))); i=e.get('id') or ''
        if re.fullmatch(r'n\d+',i): n=int(i[1:]); heads.setdefault(n,[])
        t=e.tag.replace(NS,'')
        cc=(e.get('color') or '')+' '+(e.get('fill') or ''); w=re.findall(r'rgba?\(([\d.]+)%?, *([\d.]+)%?, *([\d.]+)%?',cc)
        if (w and min(map(float,w[0]))>=90) or 'white' in cc or '#fff' in cc.lower(): return  # white boxes only hide things in print
        if t=='path':
            d=e.get('d') or ''; sw=float(e.get('stroke-width') or 0); s=m[0]
            if e.get('stroke-width') is None and abs(m[1])<1e-9 and m[3]==-m[0]:
                k=(d,round(s,5)); gi=G.get(k)
                if gi is None: gi=G[k]=len(glyph); glyph.append([d,round(s,5)])
                (heads[n] if n else uses).append([gi,round(m[4],2),round(m[5],2)])
            elif re.search(r'[a-bd-km-yA-BD-KN-Y]',d): frees.append([path_abs(d,m),round(sw,2),0 if e.get('fill')=='none' else 1])
            else: frees.append([path_bake(d,m),round(sw,2),0 if e.get('fill')=='none' else 1])
        elif t=='rect': rects.append([round(m[4]+float(e.get('x',0)),2),round(m[5]+float(e.get('y',0)),2),round(float(e.get('width',0)),2),round(float(e.get('height',0)),2)])
        elif t=='line':
            p=[float(e.get(k,0)) for k in('x1','y1','x2','y2')]; a=(m[0]*p[0]+m[2]*p[1]+m[4],m[1]*p[0]+m[3]*p[1]+m[5]); b=(m[0]*p[2]+m[2]*p[3]+m[4],m[1]*p[2]+m[3]*p[3]+m[5]); sw=float(e.get('stroke-width') or .1)
            if abs(a[1]-b[1])<1e-6: rects.append([round(min(a[0],b[0]),2),round(a[1]-sw/2,2),round(abs(b[0]-a[0]),2),round(sw,2)])
            else: frees.append(['M%g %gL%g %g'%tuple(round(x,2) for x in a+b),round(sw,2),0])
        elif t in('polygon','polyline'):
            v=[float(x) for x in re.split(r'[ ,]+',e.get('points').strip())]; frees.append([path_bake('M'+' '.join(map(str,v[:2]))+'L'+' '.join(map(str,v[2:]))+('Z' if t=='polygon' else ''),m),round(float(e.get('stroke-width') or 0),2),1 if t=='polygon' else 0])
        elif t=='text':
            s=''.join(e.itertext()).strip('\n'); 
            if s.strip(): texts.append([round(m[4],2),round(m[5],2),round(float(e.get('font-size') or 2)*abs(m[0] or m[1]),2),(1 if 'italic' in (e.get('font-style') or '') else 0)+(2 if 'bold' in (e.get('font-weight') or '') else 0),s])
            return
        elif t in('style','defs'): return
        for c in e: walk(c,m,n)
    walk(root,(1,0,0,1,0,0),0); return W,H,glyph,uses,heads,rects,frees,texts
def path_abs(d,m):
    """Glyph-like relative path: m l h v c s z, made absolute, then baked."""
    out=[];x=y=sx=sy=0;lc=None
    for c,a in re.findall(r'([a-zA-Z])([^a-zA-Z]*)',d):
        v=[float(q) for q in re.findall(r'-?\d*\.?\d+',a)]; C=c.upper(); r=c.islower(); i=0
        if C=='Z': out.append('Z'); x,y=sx,sy; continue
        while i<len(v):
            ox,oy=(x,y) if r else (0,0)
            if C in'ML': x,y=ox+v[i],oy+v[i+1]; out.append(('M' if C=='M' and i==0 else 'L')+f'{x} {y}'); i+=2; lc=None; 
            elif C=='H': x=ox+v[i]; out.append(f'L{x} {y}'); i+=1; lc=None
            elif C=='V': y=oy+v[i]; out.append(f'L{x} {y}'); i+=1; lc=None
            elif C=='C': p=[ox+v[i],oy+v[i+1],ox+v[i+2],oy+v[i+3],ox+v[i+4],oy+v[i+5]]; out.append('C'+' '.join(map(str,p))); lc=(p[2],p[3]); x,y=p[4],p[5]; i+=6
            elif C=='S': p=[ox+v[i],oy+v[i+1],ox+v[i+2],oy+v[i+3]]; q=(2*x-lc[0],2*y-lc[1]) if lc else (x,y); out.append('C'+' '.join(map(str,[*q,*p]))); lc=(p[0],p[1]); x,y=p[2],p[3]; i+=4
            else: raise ValueError('path '+c)
            if C=='M' and i==2: sx,sy=x,y
    return path_bake(''.join(out),m)
F=r'(-?[\d.]+(?:e-?\d+)?)'
def notes(log):
    N={int(a):tuple(map(float,r)) for a,*r in re.findall(r'@N (\d+) '+' '.join([F]*7)+r' (\d)'.replace(' (\\d)',r' (\d)'),log)} if 0 else {}
    for m in re.finditer(r'@N (\d+) '+' '.join([F]*6)+r' (\d)',log): N[int(m[1])]=[float(m[k]) for k in range(2,8)]+[int(m[8])]
    T=[tuple(float(x) for x in m) for m in re.findall(r'@T '+' '.join([F]*5),log)]
    B=[(float(a),float(g),float(x)) for a,g,x in re.findall(r'@B '+' '.join([F]*3),log)]
    S=[(float(t),int(a),int(b)) for t,_,a,b in re.findall(r'@S '+F+' '+F+r' \((\d+) \. (\d+)\)',log)]
    return N,T,B,S

def tempo(mid):
    try:
        import mido; 
        for tr in mido.MidiFile(mid).tracks:
            for m in tr:
                if m.type=='set_tempo': return mido.tempo2bpm(m.tempo)
    except Exception: pass
    return None
def build(i,job,outdir):
    """Returns a list of (entry, data) for each movement in the file."""
    log=open(f'{outdir}/{i}.log',errors='replace').read(); N,T,B,S=notes(log)
    pages=[f'{outdir}/{i}.svg'] if os.path.exists(f'{outdir}/{i}.svg') else sorted(glob.glob(f'{outdir}/{i}-*.svg'),key=lambda f:int(re.search(r'-(\d+)\.svg$',f)[1]))
    if not pages: return 'no engraving'
    mids=[f'{outdir}/{i}.midi']+sorted(glob.glob(f'{outdir}/{i}-*.midi')); res=[]; bpm0=next((b for b in map(tempo,mids) if b),None); why='no notes'
    # reports come in page order for bars and ties: cut them where time jumps back to the start
    # a page that carries on where the last one stopped belongs to the same piece: join them side by side
    grp=[]
    for pg in pages:
        d=list(draw(pg)); ids=[n for n in d[4] if n in N]
        if not ids: continue
        t0=min(N[n][0] for n in ids); t1=max(N[n][0] for n in ids)
        if grp and t0>1e-6 and t0>=grp[-1]['t1']-1e-6: join(grp[-1]['d'],d); grp[-1]['ids']+=ids; grp[-1]['t1']=t1
        else: grp.append(dict(d=d,ids=ids,t1=t1))
    for G in grp:
        ids=G['ids']
        if len(ids)<12: why='too few notes'; continue
        if len(grp)>1:
            seg=log[log.find(f'@N {min(ids)} '):log.find(f'@N {max(ids)} ')+200]; _,T1,B1,S1=notes(seg); S1=S1 or S
        else: T1,B1,S1=T,B,S
        e=one(job,N,T1,B1,S1,*G['d'],ids,bpm0)
        if isinstance(e,str): why=e
        else: res.append(e)
    return res or why
def one(job,N,T,B,S,W,H,g,u,h,r,f,t,ids,bpm):
    # staves from top to bottom; tiny ones (ossias) join the nearest
    ys={}
    for n in ids: ys[round(N[n][5],1)]=ys.get(round(N[n][5],1),0)+1
    st=sorted([y for y,c in ys.items() if y>-900],reverse=True); mg=[]
    for y in st:
        if mg and abs(mg[-1]-y)<3: continue
        mg.append(y)
    big=[y for y in mg if sum(c for q,c in ys.items() if abs(q-y)<3)>=max(4,len(ids)*.01)]
    if not big: return 'no staves'
    inst=job['inst'].lower(); solo=not re.search(r'voice|violin|flute|clarinet|cello|trumpet|choir|orchestra|ensemble|horn|satb',inst); k=len(big); part=''
    if k==1: hand={big[0]:0}
    elif k==2: hand={big[0]:0,big[1]:1}
    elif solo and k==3: hand={big[0]:0,big[1]:0,big[2]:1}
    elif solo and k==4: hand={big[0]:0,big[1]:1,big[2]:2,big[3]:2}; part='second pianist'
    elif k<=12: hand={y:2 for y in big}; hand[big[-2]]=0; hand[big[-1]]=1; part='voice' if re.search('voice|choir|satb',inst) else 'other instruments'
    else: return 'too many staves'
    H0=lambda y: hand[min(big,key=lambda q:abs(q-y))]
    rd=lambda x: round(x*4,4)
    ev={}; own={}; order=sorted(ids,key=lambda n:(N[n][0],N[n][2]))
    for n in order:
        tm,gr,p,d,x,y,tr=N[n]
        if abs(gr)>1e-9 or tr: continue
        key=(rd(tm),int(round(p)),H0(y)); 
        if key in ev: ev[key][0]=max(ev[key][0],d*4); ev[key][1].append(n)
        else: ev[key]=[d*4,[n]]
    ties={}
    for tl,gl,tr,gr,p in T:
        if abs(gl)<1e-9 and abs(gr)<1e-9: ties.setdefault((rd(tr),int(p)),[]).append(rd(tl))
    for key in sorted(ev,key=lambda q:q[0]):
        for tl in ties.get(key[:2],[]):
            src=next((q for q in own.get((tl,key[1]),[]) if q[2]==key[2]),None) or (own.get((tl,key[1])) or [None])[0] or ((tl,key[1],key[2]) if (tl,key[1],key[2]) in ev else None)
            if src and src in ev and src!=key and key in ev:
                ev[src][0]=max(ev[src][0],key[0]-src[0]+ev[key][0]); ev[src][1]+=ev[key][1]; del ev[key]; own.setdefault((key[0],key[1]),[]).append(src); break
    # bars; an upbeat becomes a short first bar counted from the end
    bt=sorted({rd(b) for b,gg,x in B if abs(gg)<1e-9}); end=max(q[0]+v[0] for q,v in ev.items())
    S0=S[0] if S else (0,4,4); bl=S0[1]*4/S0[2]; bt=[b for b in bt if b>1e-6 and b<end-1e-3]; first=bt[0] if bt else bl
    sh=round(bl-first,4) if 1e-3<first<bl-1e-3 else 0; bars=[0]+[round(b+sh,4) for b in bt]
    k2=[bars[0]]
    for b in bars[1:]:
        if b-k2[-1]>=min(.5,bl/2)-1e-6: k2.append(b)
    bars=k2+[round(max(end+sh,k2[-1]+.25),4)]
    if len(bars)>2 and bars[-1]-bars[-2]<bl and sh==0: bars[-1]=round(max(bars[-1],bars[-2]+min(bl,bars[-2]-bars[-3] if len(bars)>2 else bl)),4)
    # a movement cut out of a longer file starts at its own first bar
    t0=min(q[0] for q in ev)+sh; i0=max(i for i,b in enumerate(bars) if b<=t0+1e-6)
    if i0>2: cut=bars[i0]; bars=[round(b-cut,4) for b in bars[i0:]]; sh=round(sh-cut,4)
    # fit to 61 keys
    fit={}; moved=0
    for (tm,p,hd),(d,hs) in ev.items():
        q=p
        while q<36: q+=12
        while q>96: q-=12
        moved+=q!=p and hd<2; kk=(tm,q)
        if kk in fit:
            o=fit[kk]; o[0]=max(o[0],d); o[2]+=hs; o[1]=min(o[1],hd)
        else: fit[kk]=[d,hd,list(hs)]
    L=sorted((tm,p,d,hd,hs) for (tm,p),(d,hd,hs) in fit.items())
    mine=[l for l in L if l[3]<2]
    if len(mine)<12: return 'too few piano notes'
    # cut a key that is struck again while still held
    nx={}
    for q in range(len(L)-1,-1,-1):
        tm,p,d,hd,hs=L[q]
        if p in nx and tm+d>nx[p]: L[q]=(tm,p,max(.05,nx[p]-tm),hd,hs)
        nx[p]=tm
    pid={n for l in L for n in l[4]}; hh=[[c for n in l[4] for c in h.get(n,[])] for l in L]; hh=[[v for c in a for v in c] for a in hh]
    uses=[v for c in u for v in c]+[v for n in h if n not in pid for c in h[n] for v in c]
    xs={}
    for n in ids:
        if abs(N[n][1])<1e-9 and not N[n][6] and h[n]: tt=rd(N[n][0]); x=h[n][0][1]+.6; xs[tt]=min(xs.get(tt,1e9),x)
    X=[]; last=-1e9
    for tt in sorted(xs):
        if xs[tt]>last+.05: X.append((tt,xs[tt])); last=xs[tt]
    X.append((max(end,X[-1][0]+.25),max(W-2,last+2)))
    nn=[]; pt=0
    for tm,p,d,hd,hs in L:
        a=round((tm+sh)*1000); nn+=[a-pt,max(50,round(d*1000)),p,hd]; pt=a
    # frame the drawing around the staves you read; the voice stays visible when there is only one extra staff
    lines=sorted({q[1]+q[3]/2 for q in r if q[2]>15 and q[3]<.2}); grp=[]
    for y in lines:
        if grp and y-grp[-1][-1]<1.3: grp[-1].append(y)
        else: grp.append([y])
    grp=[q for q in grp if len(q)>=4]; show=[q for q in big if k<=3 or hand[q]<2]; box=[]
    for y0 in show:
        m=sorted(h[n][0][2] for n in ids if h[n] and abs(N[n][5]-y0)<3)
        if m and grp: q=min(grp,key=lambda q:abs(sum(q)/len(q)-m[len(m)//2])); box+=[q[0],q[-1]]
    if not box: return 'no staff lines'
    ya,yb=min(box),max(box); hy=[c[2] for n in ids for c in h[n]]+[c[2] for c in u]; inn=[y for y in hy if ya-11<=y<=yb+11]; y0=min([ya-3.5]+[y-2 for y in inn]); y1=max([yb+3.5]+[y+2 for y in inn]); y0=max(y0,ya-11); y1=min(y1,yb+11)
    data=dict(y=round(y0,2),s=[round(W,1),round(y1-y0,1)],g=g,u=uses,h=hh,r=[v for q in r for v in q],f=f,t=t,x=[v for tt,x in X for v in (round((tt+sh)*1000),round(x,2))],b=[round(b*1000) for b in bars],n=nn)
    return dict(data=data,bars=len(bars)-1,ts=[S0[1],S0[2]],hs=''.join(c for c,v in(('R',0),('L',1)) if any(l[3]==v for l in L)),part=part if any(l[3]==2 for l in L) else '',bpm=bpm,mine=[(l[0],l[1],l[2],l[3]) for l in L if l[3]<2],moved=moved,stav=k,len=end)

def tops(d):
    ls=sorted({q[1]+q[3]/2 for q in d[5] if q[2]>15 and q[3]<.2}); return ls[0] if ls else 0
def join(A,B):
    """Adds drawing B to the right of A, with the staves at the same height."""
    W,H,g,u,h,r,f,t=A; dx=W; dy=tops(A)-tops(B); n=len(g); g+=B[2]
    u+=[[a+n,round(x+dx,2),round(y+dy,2)] for a,x,y in B[3]]
    for k,v in B[4].items(): h[k]=[[a+n,round(x+dx,2),round(y+dy,2)] for a,x,y in v]
    r+=[[round(x+dx,2),round(y+dy,2),w,q] for x,y,w,q in B[5]]
    f+=[[path_bake(p,(1,0,0,1,dx,dy)),sw,fl] for p,sw,fl in B[6]]; t+=[[round(x+dx,2),round(y+dy,2),z,st,tx] for x,y,z,st,tx in B[7]]
    A[0]=W+B[0]
