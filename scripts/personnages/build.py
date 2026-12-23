import os; os.chdir(os.path.dirname(os.path.abspath(__file__)))
exec(open('sculpt.py').read())
bpy.ops.wm.read_factory_settings(use_empty=True)
c=bpy.context
P=[ # nom, fonction, boîte, pas, triangles visés, groupe de poids, champ d'occlusion
('tete',tete,BB['tete'],.0024,2300,'tete',lambda p:np.minimum(tete(p),haut(p,1))),
('mains',mains,((-.50,.70,-.07),(.50,1.02,.10)),.0028,1500,'mains',mains),
('hautF',lambda p:haut(p,1),((-.62,.76,-.17),(.62,1.55,.17)),.0050,2700,'haut',lambda p:np.minimum(haut(p,1),tete(p))),
('hautH',lambda p:haut(p,0),((-.62,.76,-.17),(.62,1.55,.17)),.0050,2700,'haut',lambda p:np.minimum(haut(p,0),tete(p))),
('pantalon',pantalon,((-.2,.03,-.15),(.2,1.0,.15)),.0052,1300,'bas',lambda p:np.minimum(pantalon(p),haut(p,0))),
('jupe',jupe,((-.27,.53,-.22),(.27,.99,.22)),.0060,1100,'jupe',lambda p:np.minimum(jupe(p),haut(p,1))),
('collant',collant,((-.18,.06,-.10),(.18,.80,.10)),.0050,800,'collant',lambda p:np.minimum(collant(p),jupe(p))),
('chaussuresF',lambda p:chaussures(p,1),((-.16,-.01,-.09),(.16,.22,.20)),.0040,900,'chaussures',lambda p:np.minimum(chaussures(p,1),p[...,1])),
('chaussuresH',lambda p:chaussures(p,0),((-.16,-.01,-.09),(.16,.17,.20)),.0040,900,'chaussures',lambda p:np.minimum(chaussures(p,0),p[...,1])),
('cheveux0',ch0,BB['cheveux'],.0030,1100,'cheveux',lambda p:np.minimum(ch0(p),tete(p))),
('cheveux1',ch1,BB['cheveux'],.0032,1500,'cheveux',lambda p:np.minimum(ch1(p),tete(p))),
('cheveux2',ch2,BB['cheveux'],.0030,1300,'cheveux',lambda p:np.minimum(ch2(p),tete(p))),
('cheveux3',ch3,BB['cheveux'],.0030,1200,'cheveux',lambda p:np.minimum(ch3(p),tete(p))),
('tablierF',lambda p:tablier(p,1),((-.19,.57,0),(.19,1.36,.24)),.0040,900,'tablier',lambda p:tablier(p,1)),
('tablierH',lambda p:tablier(p,0),((-.19,.57,0),(.19,1.36,.24)),.0040,900,'tablier',lambda p:tablier(p,0)),
('echarpe',echarpe,((-.13,1.20,-.13),(.13,1.55,.15)),.0036,900,'fixe',lambda p:np.minimum(echarpe(p),haut(p,1))),
]
if len(sys.argv)>1 and sys.argv[1]!='tout': P=[x for x in P if x[0] in sys.argv[1].split(',')]
def objet(nom,v,t,g,champ,uv=None):
    me=bpy.data.meshes.new(nom); me.from_pydata(v.tolist(),[],t.tolist()); me.update(); o=bpy.data.objects.new(nom,me); c.collection.objects.link(o); return o
def finir(o,g,champ):
    me=o.data; v=np.empty(len(me.vertices)*3); me.vertices.foreach_get('co',v); v=v.reshape(-1,3); h=.0015; n=np.stack([champ(v+np.eye(3)[i]*h)-champ(v-np.eye(3)[i]*h) for i in range(3)],-1); n/=np.maximum(L(n,axis=1,keepdims=True),1e-9)
    a=ao(v,n,champ); at=me.color_attributes.new('Col','FLOAT_COLOR','POINT'); at.data.foreach_set('color',np.column_stack([a,a,a,np.ones(len(a))]).ravel()); me.color_attributes.active_color=at
    W=poids(v,g); 
    for i in range(10):
        vg=o.vertex_groups.new(name=f'b{i}'); 
        for j in np.where(W[:,i]>.004)[0]: vg.add([int(j)],float(W[j,i]),'REPLACE')
    for p in me.polygons: p.use_smooth=True
    return v,W
tot=0
for nom,f,bb,h,nt,g,champ in P:
    v,t=mailler(f,bb,h); o=objet(nom,v,t,g,champ); c.view_layer.objects.active=o
    m=o.modifiers.new('r','DECIMATE'); m.ratio=min(1,nt/len(t)); bpy.ops.object.modifier_apply(modifier='r'); finir(o,g,champ); tot+=len(o.data.polygons); print(nom,len(t),'->',len(o.data.polygons),flush=True)
    if nom=='tete':   # calque du visage : même surface, décollée de 0,5 mm, dépliée de face pour y peindre yeux et bouche
        me=o.data; V=np.array([x.co[:] for x in me.vertices]); N=np.array([x.normal[:] for x in me.vertices]); T=[p.vertices[:] for p in me.polygons]
        T=[q for q in T if all(V[i][2]>.022 and 1.498<V[i][1]<1.688 and N[i][2]>.12 for i in q)]; ids=sorted({i for q in T for i in q}); r={i:k for k,i in enumerate(ids)}
        vv=V[ids]+N[ids]*.0006; fo=objet('visage',vv,np.array([[r[i] for i in q] for q in T]),'visage',None); fm=fo.data; ul=fm.uv_layers.new(name='UVMap')
        for l in fm.loops: x=vv[l.vertex_index]; ul.data[l.index].uv=((x[0]+.075)/.15,(x[1]-1.50)/.18)
        finir(fo,'visage',tete)
print('total',tot)
# armature minimale (le squelette animé est reconstruit dans le jeu, aux mêmes articulations)

ar=bpy.data.armatures.new('sq'); ao_=bpy.data.objects.new('sq',ar); c.collection.objects.link(ao_); c.view_layer.objects.active=ao_; bpy.ops.object.mode_set(mode='EDIT')
def bras(s,d): x,y=0,-d; k=s*A; return (s*SH[0]+math.sin(k)*d,SH[1]-math.cos(k)*d,-.008)
J=[(0,HIP[1],0),(0,NECK,-.012),bras(-1,0),bras(-1,EL),bras(1,0),bras(1,EL),(-HIP[0],HIP[1],0),(-HIP[0],KNEE,.006),(HIP[0],HIP[1],0),(HIP[0],KNEE,.006)]
for i,j in enumerate(J): b=ar.edit_bones.new(f'b{i}'); b.head=j; b.tail=(j[0],j[1]+.05,j[2])
bpy.ops.object.mode_set(mode='OBJECT')
for o in list(bpy.data.objects):
    if o.type=='MESH': m=o.modifiers.new('a','ARMATURE'); m.object=ao_; o.parent=ao_
bpy.ops.export_scene.gltf(filepath='../../public/ville/modeles/personnages.glb',export_format='GLB',export_yup=False,export_animations=False,export_materials='NONE',export_vertex_color='ACTIVE',export_all_influences=False,export_skins=True,export_apply=False)
