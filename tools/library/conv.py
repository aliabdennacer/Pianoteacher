"""conv.py <path inside ftp> <id>: engraves one score as a single line and leaves id.svg and id.log."""
import sys,re,os,subprocess,lilypond
src,i=sys.argv[1:3]; S='/home/claude/mutopiaproject/mutopiaproject/ftp/'+src; LP=str(lilypond.executable()); B=os.path.dirname(LP)
env=dict(os.environ); s=open(S,encoding='utf-8',errors='replace').read()
open(i+'.src.ly','w').write(s)
cv=[f for f in os.listdir(B) if f.startswith('convert-ly')]
note=''
if cv:
    r=subprocess.run([os.path.join(B,cv[0]),'-e',i+'.src.ly'],capture_output=True,text=True); note=r.stderr[-300:] if r.returncode else ''
else: note='no convert-ly'
s=open(i+'.src.ly').read()
s=re.sub(r'\\version\s*"[^"]*"','',s); s=re.sub(r'#\(set-default-paper-size[^\n]*','',s); s=re.sub(r'#\(set-global-staff-size[^\n]*','',s)
tail=r'''
\header { title=##f subtitle=##f subsubtitle=##f composer=##f arranger=##f opus=##f piece=##f dedication=##f poet=##f meter=##f instrument=##f copyright=##f tagline=##f }
\paper { page-breaking = #ly:one-line-auto-height-breaking indent=0 short-indent=0 left-margin=2\mm right-margin=4\mm top-margin=1\mm bottom-margin=1\mm oddFooterMarkup=##f evenFooterMarkup=##f oddHeaderMarkup=##f evenHeaderMarkup=##f }
'''
open(i+'.ly','w').write('\\version "2.25.12"\n#(set-global-staff-size 20)\n\\include "/home/claude/w/ly/cap.ily"\n'+s+tail)
try: r=subprocess.run([LP,'-dno-point-and-click','--svg','-I',os.path.dirname(S),'-o',i,i+'.ly'],capture_output=True,text=True,timeout=300,errors='replace'); log=r.stderr; code=r.returncode
except subprocess.TimeoutExpired: log='timeout'; code=-9
open(i+'.log','w').write(log); print(i,'exit',code,note.strip()[:200])
