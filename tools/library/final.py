"""Packs every finished score into the app and writes the list, with a check against each MIDI file."""
import json,os,re,glob,sys,statistics as st,collections
import pack,mido
OUT=sys.argv[1] if len(sys.argv)>1 else '/home/claude/pianoteacher/app/src/main/assets/www/scores'
COMP=dict(x.split('=') for x in '''AbtF=Franz Abt;AdamA=Adolphe Adam;AlbenizIMF=Isaac Albéniz;AndreJ=Johann André;Anonymous=Anonymous;AscherJ=Joseph Ascher;BachCPE=Carl Philipp Emanuel Bach;BachJS=Johann Sebastian Bach;BeethovenLv=Ludwig van Beethoven;BendaJA=Jiří Antonín Benda;BlumenthalJ=Jacques Blumenthal;BrahmsJ=Johannes Brahms;BurgmullerJFF=Friedrich Burgmüller;ChopinFF=Frédéric Chopin;ClementiM=Muzio Clementi;CorneliusP=Peter Cornelius;CzernyC=Carl Czerny;DebussyC=Claude Debussy;DoaneWH=William Howard Doane;DvorakA=Antonín Dvořák;EmmettDD=Dan Emmett;FaureG=Gabriel Fauré;FischerJKF=Johann Caspar Ferdinand Fischer;FosterSC=Stephen Foster;FranzR=Robert Franz;FrobergerJJ=Johann Jakob Froberger;GiordanoG=Giuseppe Giordani;GottschalkLM=Louis Moreau Gottschalk;GounodC=Charles Gounod;GriegE=Edvard Grieg;HandelGF=George Frideric Handel;HaydnFJ=Joseph Haydn;HildachE=Eugen Hildach;HolstGT=Gustav Holst;HorsleyCE=Charles Edward Horsley;Hulak-ArtemovskyS=Semen Hulak-Artemovsky;HullahJ=John Hullah;HunterC=Charles Hunter;JoplinS=Scott Joplin;Kruetzer=Rodolphe Kreutzer;KuhlauF=Friedrich Kuhlau;LaloE=Édouard Lalo;LisztF=Franz Liszt;MajorJ=John Major;Mendelssohn-BartholdyF=Felix Mendelssohn;MercadanteS=Saverio Mercadante;MinkusLA=Ludwig Minkus;MorleyT=Thomas Morley;MozartWA=Wolfgang Amadeus Mozart;MuellerAE=August Eberhard Müller;MullenJW=John W. Mullen;MussorgskyM=Modest Mussorgsky;PeaseAH=Alfred H. Pease;PejacsevichD=Dora Pejačević;PleyelIJ=Ignaz Pleyel;PurcellH=Henry Purcell;RameauJP=Jean-Philippe Rameau;RiesF=Ferdinand Ries;Rimsky-KorsakovN=Nikolai Rimsky-Korsakov;RougetdeLisleCJ=Claude Joseph Rouget de Lisle;SardainL=L. Sardain;SatieE=Erik Satie;ScarlattiD=Domenico Scarlatti;SchubertF=Franz Schubert;SchumannR=Robert Schumann;ScriabinA=Alexander Scriabin;SousaJP=John Philip Sousa;Spagnoletti=Paolo Spagnoletti;StetsenkoK=Kyrylo Stetsenko;StraussJJ=Johann Strauss II;TallisT=Thomas Tallis;TchaikovskyPI=Pyotr Ilyich Tchaikovsky;Traditional=Traditional;TurpinT=Tom Turpin;VaccaiN=Nicola Vaccai;VerdiG=Giuseppe Verdi;WanhalJ=Johann Baptist Wanhal;Yaniewicz=Felix Yaniewicz;J. Kuhnau (1660-1722)=Johann Kuhnau'''.split(';'))
FAME=[('10-12-wfi','Étude in C minor, "Revolutionary"'),('chp-10-05','Étude in G flat, "Black Keys"'),('chp-10-01','Étude in C'),('10-02-i','Étude in A minor'),('op-10-09','Étude in F minor'),('25-02','Étude in F minor'),('op-25-01','Étude in A flat, "Aeolian Harp"'),('op-35-4','Sonata No. 2, finale'),('w10-h-moll','Waltz in B minor'),('28-4a','Prelude in E minor (second edition)'),('Chop-28-4/','Prelude in E minor'),('28-7/','Prelude in A'),('28-15','Prelude in D flat, "Raindrop"'),('28-20','Prelude in C minor'),('28-6','Prelude in B minor'),('gymnopedie_','') ]
def clean(s):
    s=s.replace('\\"','"').replace('\\textbf','').replace('\\large','').replace('~',' '); s=re.sub(r'[{}\\]','',s); s=re.sub(r"[`“”]|''",'"',s) if s.count('"')<2 and re.search('[“”]',s) else s.replace('“','"').replace('”','"')
    s=re.sub(r'\s+',' ',s).strip(' .,-')
    if len(s)>3 and s.upper()==s and re.search('[A-Z]{3}',s) and not re.match('(BWV|HWV|KV|WoO|RCT|D)\\b',s): s=' '.join(w.capitalize() if not re.fullmatch('[IVXLC]+[.,]?',w) else w for w in s.split())
    return s
def title(j):
    for k,v in FAME:
        if k in j['src'] and v: t=v; break
    else: t=clean(j['mt']) or clean(j['title'])
    if len(clean(j['title']))>len(t) and t in('Menuet','Minuet','Prelude','Aria','Waltz'): t=clean(j['title'])
    op=clean(j['op']); op=re.sub(r'^(Opus|O|op)\b\.?\s*','Op. ',op); op=re.sub(r'\s+N\s+',' No. ',op).replace('Nº','No. ').replace('№','No. ').replace('  ',' ').replace('N°','No. ')
    if op and re.search(r'\d',op) and len(op)<28 and op.lower() not in t.lower() and not re.search(re.escape(re.sub(r'\D+',' ',op).strip().split()[0])+r'\b',t): t+=', '+op
    if 'BWV816' in j['src']: t=clean(j['title'])+', BWV 816'
    for p,q in ((r'Six Partitas \(Clavierubung part I\): No\. (\d)',r'Partita No. \1'),('Keyboard partita in A minor','Partita No. 3 in A minor'),('Keyboard partita in E minor','Partita No. 6 in E minor'),('Das Wohltemperierte Clavier','Well-Tempered Clavier'),('Die Kunst der Fuge','The Art of Fugue'),('Praeludium','Prelude'),(r'\bFuga\b','Fugue'),('50 Melodische Übungsstücke','50 Melodic Studies'),(r'(BWV \d+)\s*-+\s*(Prelude|Fugue)',r'\1'),('Musicalisches Opfer|Musikalisches Opfer','Musical Offering'),(r', 1829-1869',''),('Nr\\.','No.'),(r'Op\.(?=\d)','Op. '),('Menuett N°2 f.*','Minuet No. 2, KV 2'),('Sonate Opus KV 331','Sonata KV 331')): t=re.sub(p,q,t)
    return t[:90]
ALIAS=[('etude','étude etude etüde study'),('etüde','étude etude study'),('étude','etude study'),('prael|prélude|præl','prelude'),('fuga','fugue'),('walzer|valse','waltz'),('menuet|menuett','minuet'),('sonat[ei]','sonata'),('lied|chanson','song'),('wohltemp','well tempered clavier'),('marche','march'),('clair de lune','moonlight'),('bayad','ballet'),('traviata','opera')]
def check(e,mids):
    """Share of our notes that the engraver's own MIDI also has, at the same time and pitch.
    Some files write a separate MIDI with every repeat played; then the opening must agree."""
    best=0; mine=e['mine']
    for f in mids:
        try: M=mido.MidiFile(f)
        except Exception: continue
        S=collections.defaultdict(list); first=None
        for tr in M.tracks:
            t=0
            for m in tr:
                t+=m.time
                if m.type=='note_on' and m.velocity: x=t/M.ticks_per_beat; S[m.note%12].append(x); first=x if first is None else min(first,x)
        if first is None: continue
        for k in S: S[k].sort()
        import bisect
        def share(ns,off):
            ok=0
            for tm,p,d,h in ns:
                a=S.get(p%12,[]); i=bisect.bisect_left(a,tm+off-.07); ok+=i<len(a) and a[i]<=tm+off+.07
            return ok/len(ns)
        for off in {0,round(first-mine[0][0],3)}:
            best=max(best,share(mine,off)); n=max(24,len(mine)//5)
            if len(mine)>60 and share(mine[:n],off)>=.97: best=max(best,.9)
    if best<.9 and not e['part']: best=max(best,min(.9,grams(mine,mids)))
    return best
def grams(mine,mids):
    '''Runs of six chords with their rhythm, found anywhere in the MIDI. Survives repeats being played out.'''
    def toks(ev):
        g=collections.defaultdict(set)
        for t,p in ev: g[round(t*24)].add(p%12)
        k=sorted(g); return [(tuple(sorted(g[a])),b-a) for a,b in zip(k,k[1:])]
    A=toks([(t,p) for t,p,*_ in mine]); top=0
    for f in mids:
        M=mido.MidiFile(f); ev=[]
        for tr in M.tracks:
            t=0
            for m in tr:
                t+=m.time
                if m.type=='note_on' and m.velocity: ev.append((t/M.ticks_per_beat,m.note))
        B=toks(ev); S={tuple(B[i:i+6]) for i in range(len(B)-5)}; cov=set()
        for i in range(len(A)-5):
            if tuple(A[i:i+6]) in S: cov.update(range(i,i+6))
        top=max(top,len(cov)/max(1,len(A)))
    return top
def level(e,bpm):
    m=e['mine']; on=sorted({x[0] for x in m}); dur=max(1,e['len']*60/bpm); nps=min(8,len(on)/dur); nt=min(14,len(m)/dur)
    sp=[];lp=[]
    for h in(0,1):
        g=collections.defaultdict(list)
        for tm,p,d,hh in m:
            if hh==h: g[tm].append(p)
        ks=sorted(g); sp+=[max(g[k])-min(g[k]) for k in ks if len(g[k])>1]; tops=[sum(g[k])/len(g[k]) for k in ks]; lp+=[abs(a-b) for a,b in zip(tops,tops[1:])]
    poly=len(m)/len(on); blk=sum(p%12 in(1,3,6,8,10) for _,p,_,_ in m)/len(m); wide=sum(s>=11 for s in sp)/max(1,len(on)); leap=st.mean(lp) if lp else 0
    return nps*.62+nt*.16+max(0,poly-1)*.8+blk*1.7+wide*2.2+leap*.13+min(1.2,e['bars']/90)
KNOWN=[(r'BWVAnh(113|114|115|116|118|120|126)',3),('BWVAnh',4),('BWV99|BWV92|BWV51|BWV45|BWV46|BWV26|BWV34',3),('BWV77|BWV78[0-6]',4),('BWV78[7-9]|BWV79|BWV80[01]',5),('BWV846/wtk1-prelude',4),(r'BWV8[4-7]\d.*(fug|b/)',6),(r'BWV8[4-7]\d',5),('BWV(1079|1080|903|910|82|83)',6),('BWV(80|81)',5),
 ('fur_Elise',4),('O49/',4),('O79/LVB_Sonate_79_2',4),('pathetique-2',5),('BeethovenLv/(O|WoO5)',6),('BurgmullerJFF/O100',3),('O36/sonatina',3),('Op_821',4),('O840',3),('gymnopedie',3),('SchumannR/O15',4),('TchaikovskyPI/O39',3),('JoplinS|TurpinT|HunterC',5),('KuhlauF',4),('Aylesford',3),('KV2/|K6deest',3),('KV(379|478|517|518|519|520|523)',5),('KV331_1_1',4),('KV331',5),('KV(309|457|397)',6),('HaydnFJ',5),('ChopinFF/(O10|O25|O35|O52|O66|B130|O45)',6),('Chop-28-(4|7|20|6)',4),('Chop-28-15',5),('ChopinFF',5),('Clair|Arabesque_1',5),('LisztF|ballade',6),('D899|D935',6),('D780',4),('O39/waltz-op39-15',4),('waltz-op39-10',4),('O118',6),('SousaJP|StraussJJ',5),('O46/02',3),('roi_de_la',4),('Troldtog|troldhaugen|dumka',6),('O37/',5),('danse|bayadere',4),('VaccaiN|AbtF',2),('sauvages|tambourin|plaintes',4),('pleyel|wanhal|muller-sic',3),('ScriabinA',6),('Traviata',4),('SchubertF/D(328|118|774)',6),('SchubertF/D733',5)]
MOVES={'BWV825':['Praeludium','Allemande','Corrente','Sarabande','Menuet I','Menuet II','Giga'],'BWV826':['Sinfonia','Allemande','Courante','Sarabande','Rondeaux','Capriccio'],'BWV829':['Praeambulum','Allemande','Corrente','Sarabande','Tempo di Minuetta','Passepied','Gigue'],'BWV827':['Fantasia','Allemande','Corrente','Sarabande','Burlesca','Scherzo','Gigue'],'BWV830':['Toccata','Allemande','Corrente','Air','Sarabande','Tempo di Gavotta','Gigue']}
J=json.load(open('jobs.json')); rows=[]; skip=[]; used=collections.Counter(); ents=[]
os.makedirs(OUT,exist_ok=True)
for f in glob.glob(OUT+'/*.js'): os.remove(f)
for j in J:
    i=j['id']
    if not os.path.exists(f'out/{i}.log'): skip.append((j,'not run')); continue
    if 1:
        try: r=pack.build(i,j,'out')
        except Exception as x: r='error '+repr(x)[:120]
    if isinstance(r,str): skip.append((j,r)); continue
    mids=glob.glob(f'out/{i}.midi')+glob.glob(f'out/{i}-*.midi'); keep=0
    for k,e in enumerate(r):
        if len(r)>1 and len(e['mine'])<40: continue
        acc=check(e,mids) if mids else None
        if acc is not None and acc<.9: skip.append((j,f'part {k+1}: only {acc:.0%} of notes match the MIDI')); continue
        keep+=1; ents.append((j,k,len(r),e,acc))
# the same music engraved twice (single movements next to the complete work): keep the first, with its movement name
seen={}; uni=[]; dup=0
for x in sorted(ents,key=lambda x:(x[2]==1,x[0]['id'])):
    h=(len(x[3]['mine']),tuple((round(a-x[3]['mine'][0][0],2),b) for a,b,*_ in x[3]['mine'][:80]))
    if h in seen: dup+=1; skip.append((x[0],'same music as '+seen[h])); continue
    seen[h]=x[0]['id']; uni.append(x)
ents=sorted(uni,key=lambda x:(x[0]['id'],x[1])); ents2=[]
for j,k,n,e,acc in ents:
    mv=next((v for q,v in MOVES.items() if q in j['src']),None); t=title(j)
    if mv and n==len(mv): t+=': '+mv[k]
    elif n>1: t+=f' ({k+1} of {n})'
    t=t; ents2.append([t,j,k,e,acc])
cnt=collections.Counter((x[0],x[1]['mc']) for x in ents2)
for x in ents2:
    if cnt[(x[0],x[1]['mc'])]>1:
        j=x[1]; extra=clean(j['piece']) or clean(j['sub']); 
        if extra and extra.lower() not in x[0].lower() and len(extra)<50: x[0]+=', '+extra
cnt=collections.Counter(); 
for x in ents2:
    k=(x[0],x[1]['mc']); cnt[k]+=1
    if cnt[k]>1: x[0]+=f' – {cnt[k]}'
mv=0
for t,j,k,e,acc in ents2:
    bpm=e['bpm']; 
    if not bpm or bpm<30: bpm=84
    bpm=round(min(220,bpm)); sid=j['id']+('' if k==0 else chr(97+k)); kw=' '.join(a for p,a in ALIAS if re.search(p,(t+' '+j['title']+' '+j['sub']).lower())); kw=(kw+' '+clean(j['sub'])+' '+clean(j['title']))[:90].strip()
    open(f'{OUT}/{sid}.js','w',encoding='utf-8').write(f'SCORE("{sid}",'+json.dumps(e['data'],separators=(',',':'),ensure_ascii=False).replace(' ',' ')+');'); mv+=e['moved']
    rows.append([sid,t,COMP.get(j['mc'],j['mc']),level(e,bpm),e['bars'],bpm,e['ts'][0],e['ts'][1],'C',e['hs'],e['part'],kw])
vs=sorted(r[3] for r in rows); 
CUT=[2.35,3.2,4.1,5.2,6.9]
json.dump([(r[0],r[1],r[2],round(r[3],2)) for r in rows],open('levels.json','w'),ensure_ascii=False)
src={j['id']:j['src'] for j in J}
for r in rows: r[3]=next((v for p,v in KNOWN if re.search(p,src[r[0][:4]])),None) or 1+sum(r[3]>c for c in CUT)
open(f'{OUT}/index.js','w',encoding='utf-8').write('/* Public-domain (CC0) scores from the Mutopia Project, engraved with LilyPond. Made by tools/library. */\nLIBRARY(['+',\n'.join(json.dumps(r,ensure_ascii=False,separators=(',',':')) for r in rows)+']);\n')
good=[a for *_,a in ents2 if a is not None]
print(len(rows),'pieces from',len({r[0][:4] for r in rows}),'files; left out',len(skip),'; match with MIDI min/median',min(good) if good else None,st.median(good) if good else None,'; no MIDI to check',sum(a is None for *_,a in ents2)); print(collections.Counter(r[3] for r in rows),'moved notes',mv)
json.dump([(j['id'],j['src'],w) for j,w in skip],open('skip.json','w'),indent=0)
