"""Second attempt: converts every sub-file as well and replaces commands that no longer exist."""
import sys,re,os,shutil,subprocess,lilypond
src,i=sys.argv[1:3]; F='/home/claude/mutopiaproject/mutopiaproject/ftp/'+src; LP=str(lilypond.executable()); B=os.path.dirname(LP); D=f'/home/claude/w/ly/tmp/{i}'
shutil.rmtree(D,ignore_errors=True); shutil.copytree(os.path.dirname(F),D)
def balanced(s,name):
    while True:
        m=re.search(r'#\('+name,s)
        if not m: return s
        k=m.start()+1; n=0; q=False
        while k<len(s):
            c=s[k]; n+=(c=='(')-(c==')'); k+=1
            if n==0: break
        s=s[:m.start()]+s[k:]
def patch(s):
    s=re.sub(r"(?m)^\s*=\s*##[ft]\s*$",'',s); s=re.sub(r'\\compress(Full|Empty)\w*','\\\\compressMMRests',s) if False else s.replace('\\compressFullBarRests','\\set Score.skipBars = ##t ').replace('\\expandFullBarRests','\\set Score.skipBars = ##f ')
    s=re.sub(r"#\(set-octavation\s+(-?\d+)\)",r'\\ottava #\1 ',s)
    for a,b in (('\\sustainDown','\\sustainOn'),('\\sustainUp','\\sustainOff'),('\\setTextDecresc',''),('\\setTextCresc',''),('\\setTextDim',''),('\\setHairpinCresc',''),('\\setHairpinDecresc',''),('\\fermataMarkup','\\fermata')): s=re.sub(re.escape(a)+r'(?![A-Za-z])',lambda m:b,s)
    s=re.sub(r'\\applyMusic\s+#unfold-repeats',r'\\unfoldRepeats',s); s=re.sub(r'(?m)^(\s*)\\(context|new)\s+Voice\s*=\s*"?\w+"?\s*$','',s); s=re.sub(r'(#-?\d+)(?=[\\|])',r'\1 ',s); s=re.sub(r'(?m)^\s*(tagline|copyright)\s*=\s*"[^\n]*\+[^\n]*$','',s); s=re.sub(r'([\w>\d.~\'\\,])-\|',r'\1-!',s)
    s=re.sub(r'[-^_]?\\deprecated(dim|cresc|end\w*)','',s)
    for n in ('override-auto-beam-setting','revert-auto-beam-setting','set-default-paper-size','set-global-staff-size','layout-set-staff-size','ly:set-option','set-paper-size'): s=balanced(s,n)
    s=re.sub(r"\\(override|set|once)\s[^\n]*(number-visibility|beamSettings|autoBeamSettings)[^\n]*",'',s); return s
old=False
for r,_,fs in os.walk(D):
    for f in fs:
        if not re.search(r'\.i?ly$',f): continue
        p=os.path.join(r,f); t=open(p,encoding='utf-8',errors='replace').read(); old|='old-relative' in t
        if not re.search(r'\\version',t):
            v=re.search(r'\\version\s*"([^"]*)"',open(F,errors='replace').read()); t='\\version "%s"\n'%(v[1] if v else '2.10.0')+t
        open(p,'w').write(t); subprocess.run([os.path.join(B,'convert-ly'),'-e',p],capture_output=True); s=patch(open(p,errors='replace').read()); open(p,'w').write(re.sub(r'\\version\s*"[^"]*"','',s))
m=os.path.join(D,os.path.basename(F)); s=open(m).read()
if old: open(i+'.log','w').write('old-relative'); print(i,'exit old-relative'); sys.exit()
tail=re.search(r"tail=r'''(.*?)'''",open('/home/claude/w/ly/conv.py').read(),re.S)[1]
open(os.path.join(D,i+'_main.ly'),'w').write('\\version "2.25.12"\n#(set-global-staff-size 20)\n\\include "/home/claude/w/ly/cap.ily"\n'+s+tail)
for f in os.listdir('.'):
    if re.match(i+r'(-\d+)?\.(svg|midi|log)$',f): os.remove(f)
try: r=subprocess.run([LP,'-dno-point-and-click','--svg','-I',D,'-o',i,os.path.join(D,i+'_main.ly')],capture_output=True,text=True,timeout=400,errors='replace'); log,code=r.stderr,r.returncode
except subprocess.TimeoutExpired: log,code='timeout',-9
open(i+'.log','w').write(log); print(i,'retry exit',code)
