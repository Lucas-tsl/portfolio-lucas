# Main droite du joueur (vue 1re personne) : paume vers le bas, doigts vers -z, poignet à l'origine, en mètres.
# python scripts/personnages/main_joueur.py  ->  public/ville/modeles/main.glb et main.json (articulations)
import os, json; os.chdir(os.path.dirname(os.path.abspath(__file__)))
src=open('sculpt.py').read(); exec(src[:src.index('# ---- squelette')])
from scipy.spatial import cKDTree
def lisse(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
V=np.array; U=lambda v:V(v)/L(V(v))
DOIGTS=[ # base, direction, longueurs, rayons ; index, majeur, annulaire, auriculaire
 ((-.0262,.0015,-.0930),(-.07,0,-1),(.044,.026,.0215),(.0102,.0092,.0083,.0068)),((-.0045,.0035,-.0975),(-.005,0,-1),(.049,.030,.0225),(.0104,.0094,.0085,.0070)),
 ((.0168,.0020,-.0925),(.055,0,-1),(.045,.028,.0225),(.0099,.0089,.0080,.0067)),((.0362,-.0020,-.0825),(.13,0,-1),(.035,.021,.0195),(.0088,.0079,.0071,.0060))]
POUCE=[V((-.0200,-.0100,-.0220)),V((-.0455,-.0190,-.0520)),V((-.0640,-.0235,-.0815)),V((-.0745,-.0265,-.1080))]; RP=(.0150,.0118,.0108,.0082)
CH=[]
for b,d,l,r in DOIGTS:
    d=U(d); p=[V(b)]; [p.append(p[-1]+d*x) for x in l]; CH.append((p,r))
CH.append((POUCE,RP))
aplati=lambda p,c,k:(p-c)*V([1,k,1])+c
def doigt(p,ch):
    P,r=ch; d=9.
    for i in range(3): e=cap(p,P[i],P[i+1]-(U(P[i+1]-P[i])*r[3]*.85 if i==2 else 0),r[i],r[i+1]); d=e if i==0 else smin(d,e,.004)
    for i in (1,2): d=smin(d,ell(p,P[i]+V((0,.0012,0)),(r[i]*1.0,r[i]*.97,.0070)),.004)             # articulations un peu plus larges
    t=P[3]-U(P[3]-P[2])*r[3]*1.6; d=smin(d,ell(p,t-V((0,.0018,0)),(r[3]*.98,r[3]*.86,.0095)),.004)     # pulpe
    return d
def ongle(p,ch):   # plaque de l'ongle : (distance, repère) pour la creuser et la colorer
    P,r=ch; ax=U(P[3]-P[2]); c=P[3]-ax*r[3]*1.05+V((0,r[3]*.60,0)); cote=U(np.cross(ax,(0,1,0))); q=p-c; u,v,w=q@cote,q[...,1],q@ax; return smax(np.abs(u)-r[3]*.74,np.abs(w)-.0062,.003),v,w
def corps(p):
    d=rbox(p,(.0045,-.0005,-.0520),(.0405,.0118,.0460),.0112); d=smin(d,ell(p,(.0040,.0040,-.066),(.040,.0125,.036)),.012)
    d=smin(d,ell(p,(-.0235,-.0115,-.0400),(.0180,.0145,.0330)),.012); d=smin(d,ell(p,(.0290,-.0085,-.0380),(.0150,.0135,.0370)),.012)       # paume : base du pouce et tranche
    q=p*V([1,1.36,1]); d=smin(d,smax(cap(q,(.002,0,.10),(.002,0,-.012),.0285,.0275)/1.16,p[...,2]-.027,.012),.022)                                                          # poignet ovale
    for (P,r) in CH[:4]:
        d=smin(d,cap(p,(P[0][0]*.32,.0125,-.010),P[0]+V((0,.0066,.004)),.0022,.0030),.0065); d=smin(d,ell(p,P[0]+V((0,.0048,.0015)),(.0098,.0082,.0105)),.0065)   # tendons et têtes des métacarpiens
    return smax(d,-ell(p,(.004,-.0215,-.058),(.017,.0075,.026)),.010)                                                                               # creux de la paume
def main(p):
    d=np.full(p.shape[:-1],9.)
    for c in CH[:4]: d=np.minimum(d,doigt(p,c))
    d=smin(corps(p),d,.0075); d=smin(d,doigt(p,CH[4]),.011)
    d=smin(d,cap(p,(-.027,-.006,-.074),(-.041,-.014,-.050),.0060,.0075),.012)                                                                       # peau entre pouce et index
    for c in CH: m,v,w=ongle(p,c); d=np.where(m<.0012,np.maximum(d,-(np.maximum(m,-.0004)+.0007)*(v>0)-1*(v<=0)),d)
    return d
def manche(p):   # profil le long de l'avant-bras : poignet en maille, puis manche qui s'évase
    z=p[...,2]; q=p-V((.002,-.001,0)); a=np.arctan2(q[...,1]*1.12,q[...,0]); r=np.hypot(q[...,0],q[...,1]*1.12)
    R=PC([.004,.034,.040,.075,.088,.100,.16,.28,.50,.86],[.0325,.0335,.0350,.0358,.0372,.0440,.0480,.0545,.0660,.0800])(np.clip(z,.004,.86))
    maille=np.exp(-((z-.044)/.034)**4); R=R+.0009*np.sin(a*44)*maille+.0026*np.sin(z*88+2.2*np.sin(a*2+z*17))*np.sin(a*1.5+z*11)*lisse(.095,.15,z)
    d=(r-R)*.9; return smax(d,np.maximum(.012-z,z-.84),.007)
bpy.ops.wm.read_factory_settings(use_empty=True); c=bpy.context
def mailler(f,lo,hi,h):
    ax=[np.arange(a,b,h) for a,b in zip(lo,hi)]; G=np.stack(np.meshgrid(*ax,indexing='ij'),-1); F=np.concatenate([f(s) for s in np.array_split(G,12)]); v,t,_,_=marching_cubes(F,0,spacing=(h,)*3); return v+V(lo),t
def poids(v):
    W=np.zeros((len(v),16)); D=np.stack([np.min([cap(v,P[i],P[i+1],1e-4) for i in range(3)],0)/r[0] for P,r in CH],1); k=D.argmin(1)
    for f,(P,r) in enumerate(CH):
        m=k==f; q=v[m]; pouce=f==4; j=1+f*3; s=np.zeros((m.sum(),3)); larg=[(.020,.012),(.009,.009),(.0055,.0055)] if pouce else [(.013,.009),(.0062,.0062),(.0048,.0048)]
        for i in range(3): s[:,i]=lisse(-larg[i][0],larg[i][1],(q-P[i])@U(P[i+1]-P[i]))
        lat=1-lisse(1.25,2.3,D[m,f]) if not pouce else 1-lisse(1.2,2.0,D[m,f]); s*=lat[:,None]
        w=np.zeros((m.sum(),16)); w[:,0]=1-s[:,0]; w[:,j]=s[:,0]*(1-s[:,1]); w[:,j+1]=s[:,0]*s[:,1]*(1-s[:,2]); w[:,j+2]=s[:,0]*s[:,1]*s[:,2]; W[m]=w
    # adoucit la frontière entre deux doigts voisins, sur la paume seulement
    T=cKDTree(v); d,i=T.query(v,24); pal=W[:,0]>.12; W2=W.copy()
    for _ in range(6): W2[pal]=W2[i[pal]].mean(1)
    return W2/W2.sum(1,keepdims=True)
def ombre(v,n,f):
    o=np.zeros(len(v)); 
    for h in (.003,.007,.014): o+=np.clip(h-f(v+n*h),0,None)/h
    return np.clip(1-o*.30,.35,1)
def objet(nom,f,lo,hi,h,nt,peau):
    v,t=mailler(f,lo,hi,h); me=bpy.data.meshes.new(nom); me.from_pydata(v.tolist(),[],t.tolist()); me.update(); o=bpy.data.objects.new(nom,me); c.collection.objects.link(o); c.view_layer.objects.active=o
    m=o.modifiers.new('r','DECIMATE'); m.ratio=min(1,nt/len(t)); bpy.ops.object.modifier_apply(modifier='r'); me=o.data; v=V([x.co[:] for x in me.vertices]); e=.0009
    n=np.stack([f(v+np.eye(3)[i]*e)-f(v-np.eye(3)[i]*e) for i in range(3)],-1); n/=np.maximum(L(n,axis=1)[:,None],1e-9); a=ombre(v,n,f); col=np.repeat(a[:,None],3,1)
    if peau:
        rouge=np.zeros(len(v))
        for P,r in CH:
            for i in range(4): rouge+= (.55 if i in (0,1) else .35 if i==2 else .8)*np.exp(-(L(v-P[i],axis=1)/(r[min(i,3)]*1.5))**2)
        paume=lisse(.1,-.6,n[:,1])*.28; k=np.clip(rouge+paume,0,1)[:,None]; col=col*(1+k*(V((1.0,.70,.64))-1))
        for (P,r) in CH:   # plis de flexion, dessus et dessous
            for i in (1,2): ax=U(P[i+1]-P[i]); s=(v-P[i])@ax; pr=L(v-P[i],axis=1)<r[i]*1.5; col*= (1-.22*pr*np.exp(-(s/.0011)**2)-.10*pr*np.exp(-((np.abs(s)-.0034)/.0009)**2)*(n[:,1]>0))[:,None]
        for (x0,z0,x1,z1) in ((-.036,-.074,.030,-.058),(-.030,-.066,.022,-.040),(-.030,-.064,-.010,-.016)):   # lignes de la main
            u=V((x1-x0,z1-z0)); w=v[:,[0,2]]-V((x0,z0)); t=np.clip(w@u/(u@u),0,1); d=L(w-t[:,None]*u,axis=1); col*=(1-.20*(n[:,1]<-.2)*np.exp(-(d/.0016)**2))[:,None]
        for ch in CH: m,vv,w=ongle(v,ch); z=(m<.0004)&(vv>-.002); col[z]=a[z,None]*np.where(w[z,None]>.0044,V((1.12,1.10,1.06)),np.where(w[z,None]<-.0040,V((1.08,.94,.92)),V((1.04,.76,.74)))); b=(np.abs(m-.0004)<.0007)&(vv>-.003); col[b]*=V((.80,.66,.62))
        W=poids(v)
    else: W=np.zeros((len(v),16)); W[:,0]=1
    at=me.color_attributes.new('Col','FLOAT_COLOR','POINT'); at.data.foreach_set('color',np.column_stack([np.clip(col,0,1.2)/1.2,np.ones(len(v))]).ravel()); me.color_attributes.active_color=at
    for i in range(16):
        g=o.vertex_groups.new(name=f'b{i:02d}')
        for j in np.where(W[:,i]>.004)[0]: g.add([int(j)],float(W[j,i]),'REPLACE')
    for p in me.polygons: p.use_smooth=True
    print(nom,len(t),'->',len(me.polygons)); return o
O=[objet('main',main,(-.092,-.046,-.215),(.066,.030,.075),.00115,9000,True),objet('manche',manche,(-.095,-.085,.0),(.095,.085,.845),.0034,3000,False)]
J=[[0,0,0]]+[P[i].tolist() for P,_ in CH for i in range(3)]
ar=bpy.data.armatures.new('sq'); ao_=bpy.data.objects.new('sq',ar); c.collection.objects.link(ao_); c.view_layer.objects.active=ao_; bpy.ops.object.mode_set(mode='EDIT')
for i,j in enumerate(J): b=ar.edit_bones.new(f'b{i:02d}'); b.head=j; b.tail=(j[0],j[1]+.02,j[2])
bpy.ops.object.mode_set(mode='OBJECT')
for o in O: m=o.modifiers.new('a','ARMATURE'); m.object=ao_; o.parent=ao_
S='../../public/ville/modeles/'; bpy.ops.export_scene.gltf(filepath=S+'main.glb',export_format='GLB',export_yup=False,export_animations=False,export_materials='NONE',export_vertex_color='ACTIVE',export_all_influences=False,export_skins=True)
json.dump({'articulations':[[round(x,5) for x in j] for j in J],'bouts':[[round(float(x),5) for x in P[3]] for P,_ in CH]},open(S+'main.json','w')); print(os.path.getsize(S+'main.glb'))
