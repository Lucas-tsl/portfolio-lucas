# Sculpture des personnages : volumes en champ de distance, maillage, puis réduction, lissage et export GLB dans Blender.
import numpy as np, bpy, sys, math
from skimage.measure import marching_cubes
from scipy.interpolate import PchipInterpolator as PC
L=np.linalg.norm
def smin(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1); return b*(1-h)+a*h-k*h*(1-h)
def smax(a,b,k): return -smin(-a,-b,k)
def ell(p,c,r): q=(p-np.array(c)); r=np.array(r); k0=L(q/r,axis=-1); k1=L(q/r**2,axis=-1); return k0*(k0-1)/np.maximum(k1,1e-9)
def cap(p,a,b,ra,rb=None):
    a,b=np.array(a),np.array(b); rb=ra if rb is None else rb; d=b-a; t=np.clip(((p-a)@d)/(d@d),0,1); return L(p-a-t[...,None]*d,axis=-1)-(ra+(rb-ra)*t)
def rbox(p,c,h,r): q=np.abs(p-np.array(c))-np.array(h)+r; return L(np.maximum(q,0),axis=-1)+np.minimum(q.max(-1),0)-r
def prof(p,T,n=2.0,mod=None):
    T=np.array(sorted(T)); y=np.clip(p[...,1],T[0,0],T[-1,0]); a,b,c=(PC(T[:,0],T[:,i])(y) for i in(1,2,3))
    x,z=p[...,0],p[...,2]-c; k=(np.abs(x/a)**n+np.abs(z/b)**n)**(1/n)
    if mod is not None: k=k/(1+mod(np.arctan2(x,z),y))
    d=(k-1)*np.minimum(a,b); return smax(d,np.maximum(T[0,0]-p[...,1],p[...,1]-T[-1,0]),.012)
# ---- squelette (mètres, y vers le haut, z vers l'avant)
HIP=(.088,.91); KNEE=.485; SH=(.158,1.398); EL=.275; WR=.525; NECK=1.49; A=.45
def armspace(p,s):   # repère du bras : épaule à l'origine, bras vers -y (posture en A)
    q=p-np.array([s*SH[0],SH[1],-.008]); c,sn=math.cos(s*A),math.sin(s*A); return np.stack([q[...,0]*c+q[...,1]*sn,-q[...,0]*sn+q[...,1]*c,q[...,2]],-1)
plis=lambda p,f,a:a*np.sin(p[...,1]*f+2.2*np.sin(p[...,0]*23+p[...,2]*17))*np.sin(p[...,0]*31-p[...,2]*27+p[...,1]*9)
# ---- tête
TETE=[(1.499,.014,.014,.062),(1.508,.030,.034,.050),(1.527,.045,.060,.029),(1.553,.056,.077,.013),(1.58,.0635,.087,.004),(1.61,.0695,.092,0),(1.64,.073,.0945,-.003),(1.67,.074,.096,-.006),(1.70,.0675,.089,-.009),(1.722,.05,.068,-.011),(1.737,.02,.028,-.012)]
def crane(p,e=0):   # boîte crânienne ronde, visage par profils
    v=ell(p,(0,1.652,-.008),(.0755+e,.0865+e,.097+e)); b=prof(p,[t for t in TETE if t[0]<1.68],2.12)-e; return smin(v,b,.012)
def tete(p):
    q=p.copy(); q[...,0]=np.abs(q[...,0]); d=crane(p)
    d=smin(d,ell(q,(.040,1.588,.056),(.025,.024,.026)),.028); d=smin(d,ell(q,(.024,1.6440,.0800),(.022,.0060,.0085)),.020)
    d=smin(d,ell(q,(0,1.517,.070),(.017,.013,.013)),.018)
    d=smax(d,-ell(q,(.0315,1.6215,.1015),(.0185,.0105,.0120)),.012); d=smin(d,L(q-np.array([.0315,1.6205,.0762]),axis=-1)-.0128,.0025)
    n=cap(p,(0,1.636,.0865),(0,1.5855,.1055),.0052,.0088); n=smin(n,ell(q,(.0105,1.5815,.0965),(.0072,.0065,.010)),.007); d=smin(d,n,.009)
    d=smin(d,ell(p,(0,1.5595,.0865),(.0215,.0048,.0085)),.005); d=smin(d,ell(p,(0,1.5495,.0855),(.0185,.0060,.0092)),.004); d=smax(d,-ell(p,(0,1.5548,.0965),(.021,.0012,.006)),.002)
    o=ell(q,(.0745,1.607,-.006),(.0075,.0285,.0175)); o=smax(o,-ell(q,(.0835,1.611,-.002),(.0065,.017,.010)),.004); d=smin(d,o,.006)
    cou=prof(p,[(1.40,.066,.060,-.012),(1.45,.055,.054,-.014),(1.50,.050,.052,-.016),(1.55,.050,.054,-.018)]); return smin(d,cou,.022)
def mains(p):
    d=np.full(p.shape[:-1],9.)
    for s in(-1,1):
        q=armspace(p,s); q=q-np.array([0,-WR,.004]); m=q.copy(); m[...,0]*=s   # paume tournée vers le corps, pouce devant
        h=cap(m,(0,.05,0),(0,-.012,0),.0245,.023); h=smin(h,rbox(m,(0,-.05,.002),(.0135,.043,.036),.012),.018)
        for i,(z,l,w) in enumerate([(.029,.068,.0083),(.0105,.076,.0087),(-.0085,.070,.0083),(-.0265,.055,.0073)]):
            a=(-.001,-.088,z*1.0); b=(-.007,-.088-l*.5,z*1.04); c=(-.021,-.088-l*.93,z*1.02); h=smin(h,np.minimum(cap(m,a,b,w,w*.95),cap(m,b,c,w*.95,w*.8)),.005)
        h=smin(h,smin(cap(m,(-.004,-.022,.030),(-.012,-.056,.052),.0125,.0105),cap(m,(-.012,-.056,.052),(-.017,-.084,.056),.0100,.0080),.006),.010); d=np.minimum(d,h)
    return d
TF=[(.79,.196,.150,0),(.87,.186,.140,0),(.95,.162,.120,0),(1.04,.137,.103,.002),(1.13,.143,.107,.006),(1.23,.155,.112,.010),(1.33,.156,.104,.002),(1.40,.132,.084,-.008),(1.45,.088,.070,-.013),(1.485,.064,.063,-.013),(1.515,.061,.062,-.011)]
TH=[(.79,.190,.140,0),(.87,.184,.134,0),(.95,.166,.120,0),(1.04,.163,.118,.003),(1.13,.172,.122,.007),(1.23,.185,.127,.009),(1.33,.180,.116,.002),(1.40,.150,.092,-.008),(1.45,.098,.076,-.013),(1.485,.069,.067,-.013),(1.515,.066,.066,-.011)]
def haut(p,F):
    q=p.copy(); q[...,0]=np.abs(q[...,0]); d=prof(p,TF if F else TH,2.25)
    if F: d=smin(d,ell(q,(.066,1.245,.082),(.056,.056,.046)),.045)
    d=smin(d,cap(q,(.03,1.468,-.014),(.140,1.412,-.010),.030,.036 if F else .042),.035)
    for s in(-1,1):
        a=armspace(p,s); r=(.046,.042,.036,.033) if F else (.054,.049,.042,.037); m=cap(a,(0,-.022,0),(0,-EL,0),r[0],r[1]); m=smin(m,cap(a,(0,-EL,0),(0,-WR-.004,.004),r[1],r[3]),.03)
        m=m+plis(a,64,.0022)*np.exp(-((a[...,1]+EL)/.09)**2)+.0016*np.sin(a[...,1]*150)*np.exp(-((a[...,1]+WR-.04)/.05)**2); m=smin(m,cap(a,(0,-WR+.022,.004),(0,-WR-.006,.004),r[3]+.0035),.004); d=smin(d,m,.045)
    d=d+plis(p,38,.0026)*np.exp(-((p[...,1]-1.02)/.13)**2); y=p[...,1]
    d=smax(d,-rbox(p,(.012 if F else -.012,1.10,.14),(.0026,.36,.095),.001),.005)                                  # patte de boutonnage
    d=smin(d,smax(np.abs(prof(p,[(1.475,.070,.069,-.012),(1.50,.071,.071,-.011),(1.520,.073,.074,-.009)],2.1))-.0045,np.abs(y-1.497)-.020,.004),.006)   # col
    for x in(-1,1): d=smin(d,smax(np.abs(prof(p,TF if F else TH,2.25))-.006,rbox(p,(x*.105,.93,.1),(.042,.013,.09),.004),.003),.002)                       # rabats de poche
    return d
def jambe(q,R): 
    d=cap(q,(0,HIP[1],0),(0,KNEE,.006),R[0],R[1]); return smin(d,cap(q,(0,KNEE,.006),(0,.085,-.012),R[1],R[2]),.03)
def pantalon(p):
    d=prof(p,[(.80,.150,.106,0),(.88,.156,.110,0),(.97,.140,.100,0)])
    for s in(-1,1):
        q=p-np.array([s*HIP[0],0,0]); j=jambe(q,(.076,.061,.053)); j=smin(j,cap(q,(0,.13,-.010),(0,.062,-.004),.054,.060),.02); j=j+plis(q,52,.0032)*(np.exp(-((p[...,1]-KNEE)/.10)**2)+np.exp(-((p[...,1]-.12)/.08)**2)); d=smin(d,j,.028)
    return d
def jupe(p): return prof(p,[(.555,.222,.178,.004),(.66,.205,.162,.003),(.78,.178,.134,0),(.88,.160,.118,0),(.96,.138,.100,0)],2.1,lambda t,y:.035*np.cos(t*14)*np.clip((.9-y)/.33,0,1))
def collant(p):
    d=np.full(p.shape[:-1],9.)
    for s in(-1,1):
        q=p-np.array([s*HIP[0],0,0]); j=jambe(q,(.072,.050,.034)); j=smin(j,ell(q,(0,.355,-.016),(.046,.105,.050)),.03); d=np.minimum(d,j)
    return d
def chaussures(p,F):
    d=np.full(p.shape[:-1],9.)
    for s in(-1,1):
        q=p-np.array([s*(HIP[0]+.004),0,0]); u=smin(ell(q,(0,.043,.088),(.043,.040,.088)),ell(q,(0,.055,-.018),(.037,.055,.052)),.035); u=smin(u,cap(q,(0,.07,-.012),(0,.155 if F else .10,-.012),.042 if F else .046,.043 if F else .049),.03); u=smax(u,.014-q[...,1],.004)
        so=np.maximum(np.minimum(ell(q*np.array([1,0,1]),(0,0,.088),(.046,1,.092)),ell(q*np.array([1,0,1]),(0,0,-.018),(.040,1,.056)))-0,np.abs(q[...,1]-.0105)-.0105); so=np.minimum(so,np.maximum(rbox(q,(0,.0105,.04),(.036,.0105,.07),.006),-9)); d=np.minimum(d,np.minimum(u,so))
    return d
# ---- cheveux
def ligne(p,av,cote,ar): t=np.abs(np.arctan2(p[...,0],p[...,2]+.005)); return PC([0,.55,1.0,1.35,1.62,1.9,2.4,3.15],[av,av-.001,av-.012,cote+.030,cote,1.575,ar+.01,ar])(t)
meche=lambda p,f,a:a*np.sin(np.arctan2(p[...,0],p[...,2]+.02)*f+9*np.sin(p[...,1]*21))
def court(p,e=.0125,av=1.693,cote=1.615,ar=1.525): 
    q=p.copy(); d=np.minimum(crane(p,e),prof(p,[(1.50,.052,.055,-.017),(1.56,.056,.062,-.022)])-e)-.005*np.clip((p[...,1]-1.66)/.07,0,1)+meche(p,46,.0013); return smax(d,ligne(p,av,cote,ar)-p[...,1],.009)
def ch0(p): return court(p,.0115)
def ch1(p):
    d=court(p,.0150,1.698,1.62,1.5); l=prof(p,[(1.335,.074,.030,-.080),(1.40,.094,.046,-.066),(1.48,.098,.062,-.050),(1.56,.093,.080,-.034),(1.64,.090,.096,-.016),(1.69,.082,.094,-.012)],2.2)+meche(p,34,.0022); 
    l=smax(l,p[...,2]-(.028-.55*np.clip(1.50-p[...,1],0,1)),.014); return smin(d,l,.012)
def ch2(p): d=court(p,.0100,1.697,1.63,1.545); return smin(d,ell(p,(0,1.722,-.088),(.041,.037,.036))+.0016*np.sin(p[...,1]*330+p[...,0]*200),.010)
def ch3(p): d=court(p,.0100,1.694,1.622,1.53); return smin(d,ell(p,(.008,1.735,.030),(.058,.022,.056))+.0018*np.sin(p[...,0]*300+p[...,2]*60),.016)
def tablier(p,F):
    T=TF if F else TH; b=np.minimum(prof(p,T,2.25),9); 
    if F: q=p.copy(); q[...,0]=np.abs(q[...,0]); b=smin(b,ell(q,(.066,1.245,.082),(.056,.056,.046)),.045)
    b=smin(b,prof(p,[(.555,.228,.184,.004),(.66,.216,.173,.003),(.78,.206,.160,0),(.88,.190,.142,0),(.96,.160,.118,0)]),.05); y=p[...,1]; w=np.where(y>1.0,.095+.05*np.clip((1.12-y)/.12,0,1),.165); return smax(smax(np.abs(b-.010)-.0035,np.abs(p[...,0])-w,.006),np.maximum(np.maximum(.60-y,y-1.33),.02-p[...,2]),.006)
def echarpe(p): 
    r=np.sqrt(p[...,0]**2+((p[...,2]+.008)*1.02)**2); a=np.arctan2(p[...,0],p[...,2]); d=L(np.stack([r-.079,(p[...,1]-1.488-.012*np.cos(a+.6))*.72],-1),axis=-1)-.026+.0022*np.sin(a*9+p[...,1]*120)
    return smin(d,rbox(p-np.stack([0*r+.052,0*r,.0*r+.111+.0*r],-1),(0,1.378,0),(.026,.105,.009),.008)+.0018*np.sin(p[...,0]*260),.012)
BB={'tete':((-.10,1.38,-.13),(.10,1.76,.135)),'cheveux':((-.125,1.30,-.16),(.125,1.79,.13))}
def corps(p,F,bas): return np.minimum.reduce([haut(p,F),bas(p),tete(p)])
def mailler(f,bb,h):
    lo,hi=(np.array(v,float) for v in bb); n=np.ceil((hi-lo)/h).astype(int)+1; g=np.stack(np.meshgrid(*[lo[i]+h*np.arange(n[i]) for i in range(3)],indexing='ij'),-1); v,t,_,_=marching_cubes(f(g),0,spacing=(h,)*3); return v+lo,t
def ao(v,n,f): 
    o=np.zeros(len(v)); 
    for d in(.012,.03,.06,.11): o+=np.clip(d-f(v+n*d),0,None)/d*[1,.8,.6,.4][(.012,.03,.06,.11).index(d)]
    return np.clip(1-.42*o,.35,1)
# ---- poids du squelette : 0 corps, 1 tête, 2/3 bras-avant-bras gauche (x<0), 4/5 droit, 6/7 cuisse-tibia gauche, 8/9 droit
S=lambda x,a,b:np.clip((x-a)/(b-a),0,1)**2*(3-2*np.clip((x-a)/(b-a),0,1))
def poids(v,g):
    W=np.zeros((len(v),10)); W[:,0]=1
    if g in('tete','visage','cheveux'): t=S(v[:,1],1.455,1.515) if g!='cheveux' else S(v[:,1],1.36,1.50); W[:,1]=t; W[:,0]=1-t; return W
    if g in('haut','mains'):
        for i,s in((2,-1),(4,1)):
            a=armspace(v,s); rad=np.hypot(a[:,0],a[:,2]); w=S(-a[:,1],-.05,.07)*S(s*v[:,0],SH[0]-.05,SH[0]+.03)*(1-S(rad,.072,.105)*(-a[:,1]>.10)) if g=='haut' else (s*v[:,0]>0)*1.; e=S(-a[:,1],EL-.05,EL+.05); W[:,i]=w*(1-e); W[:,i+1]=w*e; W[:,0]-=w
        W[:,0]=np.clip(W[:,0],0,1)
    if g in('bas','collant','chaussures'):
        t=S(-v[:,1],-(HIP[1]+.03),-(HIP[1]-.10)); r=S(v[:,0],-.028,.028); k=S(-v[:,1],-(KNEE+.06),-(KNEE-.06)); 
        for i,w in((6,1-r),(8,r)): W[:,i]=t*w*(1-k); W[:,i+1]=t*w*k
        W[:,0]=1-t
    if g in('jupe','tablier'):
        t=.92*S(-v[:,1],-.90,-.66); r=S(v[:,0],-.10,.10); W[:,6]=t*(1-r); W[:,8]=t*r; W[:,0]=1-t
    if g=='haut': t=.8*S(-v[:,1],-.92,-.79)*W[:,0]*(v[:,2]>-.02); r=S(v[:,0],-.08,.08); W[:,6]=t*(1-r); W[:,8]=t*r; W[:,0]-=t
    return W/W.sum(1,keepdims=True)
