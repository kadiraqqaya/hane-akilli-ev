# Hane evi: modelleme + Cycles ışık pişirme + GLB. Ölçüler three.js ekseninde (x sağ, y yukarı, z öne).
# blender -b --factory-startup -P ev.py -- <cikti> [onizleme|tam]
import bpy,bmesh,math,random,sys,json,os
from mathutils import Matrix,Vector
CIK,NE=sys.argv[sys.argv.index('--')+1:][:2]; os.makedirs(CIK,exist_ok=True); random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene
RENK=dict(duvar=('#f3f0ea',.9),dis=('#e9e6df',.9),beton=('#d3d4d1',.9),lacivert=('#22355a',.6),ahsap1=('#b98a5e',.6),ahsap2=('#c4966a',.6),ahsap3=('#ad7f54',.6),mese1=('#d8b48a',.65),mese2=('#dfbf98',.65),mese3=('#cfa97d',.65),ceviz=('#7d553a',.5),
 karo=('#dfe6e8',.35),karo2=('#8fb3b5',.35),derz=('#b9c3c6',.9),petrol=('#1c7479',.75),petrolacik=('#9cc3c1',.9),gul=('#d79a8f',.9),krem=('#efe5d5',.95),beyaz=('#fbfbf9',.4),cim=('#8bab7c',1),cim2=('#9dba8b',1),yaprak=('#4b8a5f',.9),yaprak2=('#6aa274',.9),agac=('#5f8a68',1),agac2=('#76a07a',1),tas=('#c4c7c4',1),
 metal=('#b4bdc6',.35),siyah=('#1b2234',.4),panel=('#17305e',.25),hali=('#e3bd6c',1),hali2=('#f0dcb0',1),kumas=('#33496f',.95),kumas2=('#40588a',.95),kitap=('#c9584a',.8),araba=('#e8ecee',.25),lastik=('#20242e',.9),camkoyu=('#2b3b52',.2),toprak=('#7b5e48',1),su=('#9fcbd6',.1))
def srgb(h): c=[int(h[i:i+2],16)/255 for i in (1,3,5)]; return [x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in c]
MAT={}
for i,(k,(h,r)) in enumerate(RENK.items()):
    m=bpy.data.materials.new(k); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(*srgb(h),1); b.inputs['Roughness'].default_value=r; b.inputs['Metallic'].default_value=.0; MAT[k]=(i,m)
OB={}   # ad -> (bmesh, pivot)
def hedef(ad,p=(0,0,0)):
    if ad not in OB: OB[ad]=(bmesh.new(),Vector((p[0],-p[2],p[1])))
    return ad
hedef('kabuk'); hedef('esya')
def koy(b,m,p,r=(0,0,0),t='esya'):
    M=Matrix.Translation((p[0],-p[2],p[1]))@Matrix.Rotation(r[1],4,'Z')@Matrix.Rotation(r[0],4,'X')@Matrix.Rotation(-r[2],4,'Y')
    M=Matrix.Translation(-OB[t][1])@M; b.transform(M)
    for f in b.faces: f.material_index=MAT[m][0]; f.smooth=True
    me=bpy.data.meshes.new('t'); b.to_mesh(me); b.free(); OB[t][0].from_mesh(me); bpy.data.meshes.remove(me)
def kutu(w,h,d,m,x,y,z,t='esya',r=(0,0,0),k=.012,s=2):
    b=bmesh.new(); bmesh.ops.create_cube(b,size=1); bmesh.ops.scale(b,vec=(w,d,h),verts=b.verts); k=min(k,w*.49,h*.49,d*.49)
    if k>.001: bmesh.ops.bevel(b,geom=b.edges[:],offset=k,segments=s,profile=.5,affect='EDGES',clamp_overlap=True)
    koy(b,m,(x,y,z),r,t)
def sil(r1,r2,h,m,x,y,z,t='esya',r=(0,0,0),n=24,k=.008):   # r1 üst, r2 alt
    b=bmesh.new(); bmesh.ops.create_cone(b,cap_ends=True,segments=n,radius1=r2,radius2=r1,depth=h)
    k=min(k,h*.4,max(r1,r2)*.4)
    if k>.001: bmesh.ops.bevel(b,geom=[e for e in b.edges if len(e.link_faces)==2 and e.calc_face_angle(0)>.9],offset=k,segments=2,affect='EDGES',clamp_overlap=True)
    koy(b,m,(x,y,z),r,t)
def kure(R,m,x,y,z,t='esya',o=(1,1,1),r=(0,0,0),b0=2,pur=0):
    b=bmesh.new(); bmesh.ops.create_icosphere(b,subdivisions=b0,radius=R)
    for v in b.verts:
        if pur: v.co*=1+random.uniform(-pur,pur)
    bmesh.ops.scale(b,vec=(o[0],o[2],o[1]),verts=b.verts); koy(b,m,(x,y,z),r,t)
def simit(R,q,m,x,y,z,t='esya',r=(0,0,0),n=32):
    b=bmesh.new(); g=[[b.verts.new(((R+q*math.cos(v))*math.cos(u),(R+q*math.cos(v))*math.sin(u),q*math.sin(v))) for v in [j*math.tau/8 for j in range(8)]] for u in [i*math.tau/n for i in range(n)]]
    for i in range(n):
        for j in range(8): b.faces.new((g[i][j],g[(i+1)%n][j],g[(i+1)%n][(j+1)%8],g[i][(j+1)%8]))
    koy(b,m,(x,y,z),r,t)
def levha(pts,kal,m,x,y,z,t='esya',r=(0,0,0),k=.01):   # yan profil (z,y) x yönünde uzatılır
    b=bmesh.new(); f=b.faces.new([b.verts.new((-kal/2,-a,c)) for a,c in pts]); e=bmesh.ops.extrude_face_region(b,geom=[f]); bmesh.ops.translate(b,vec=(kal,0,0),verts=[v for v in e['geom'] if isinstance(v,bmesh.types.BMVert)]); bmesh.ops.recalc_face_normals(b,faces=b.faces)
    if k: bmesh.ops.bevel(b,geom=b.edges[:],offset=k,segments=3,affect='EDGES',clamp_overlap=True)
    koy(b,m,(x,y,z),r,t)
# --- bahçe
K='kabuk'
kutu(20.6,.5,9.6,'beton',1.6,-.42,.9,K,k=.16,s=4); kutu(20.2,.14,9.2,'cim',1.6,-.12,.9,K,k=.05)
for i in range(6): kutu(.95,.06,.6,'tas',-5.2+i*1.25,-.04,3.7+(i%2)*.16,K,k=.03)
for i in range(4):
    for j in range(6): kutu(1.03,.06,1.03,'tas',5.65+i*1.06,-.045,-1.9+j*1.06,K,k=.015)
for i in range(170):
    x,z=random.uniform(-8.2,11.4),random.uniform(-3.4,5.3)
    if (-6.4<x<9.8 and z<2.9) or (-5.8<x<1.8 and 3.3<z<4.3): continue
    for a in range(3): sil(.002,.014,random.uniform(.07,.15),'cim2',x+random.uniform(-.05,.05),-.01,z+random.uniform(-.05,.05),K,(random.uniform(-.4,.4),0,random.uniform(-.4,.4)),4,0)
def agac(x,z,k):
    sil(.06*k,.11*k,1.5*k,'ceviz',x,.7*k,z,K,(0,0,.04))
    for i in range(9): a=i*2.4; q=.42*k*(i%3>0); kure((.34+.2*random.random())*k,('agac','agac2')[i%2],x+math.cos(a)*q,(1.55+i*.13)*k,z+math.sin(a)*q,K,b0=2,pur=.07)
agac(-7.6,-1.7,1.5); agac(-7.5,3.1,.85); agac(10.7,-2.3,1.35); agac(10.6,4.1,.7)
for x,z,q in [(-6.9,1.2,.36),(-7.2,.7,.46),(-6.8,.1,.3),(10.6,1.2,.4),(10.8,1.9,.32),(4.9,3.6,.33),(5.0,4.2,.24),(2.9,4.6,.28),(-6.6,4.8,.3)]: kure(q,'agac2',x,q*.55,z,K,b0=2,pur=.06)
# --- kabuk: alt salon -6..-1.2, mutfak -1.2..2.6, banyo 2.6..5 | üst yatak -6..-2, calisma -2..1.2, teras
D=4.4; Z=-2.2
kutu(11.3,.16,4.7,'dis',-.5,-.01,0,K); kutu(11.3,.26,4.7,'dis',-.5,2.85,0,K); kutu(7.6,.24,4.9,'dis',-2.4,5.75,.05,K,k=.03)
kutu(7.7,.2,.12,'lacivert',-2.4,5.95,2.47,K); kutu(7.7,.2,.12,'lacivert',-2.4,5.95,-2.37,K); [kutu(.12,.2,4.95,'lacivert',x,5.95,.05,K) for x in (-6.2,1.4)]
def arka(x0,x1,y0,y1,m,pen):
    wx,wy,w,h=pen; l,r=wx-w/2,wx+w/2; a,b=wy-h/2,wy+h/2
    for X0,X1,Y0,Y1 in ((x0,l,y0,y1),(r,x1,y0,y1),(l,r,y0,a),(l,r,b,y1)):
        if X1-X0>.01: kutu(X1-X0,Y1-Y0,.1,m,(X0+X1)/2,(Y0+Y1)/2,Z+.02,K,k=0); kutu(X1-X0,Y1-Y0,.08,'dis',(X0+X1)/2,(Y0+Y1)/2,Z-.07,K,k=0)
PEN=dict(salon=(-4.75,1.6,1.7,1.3),mutfak=(.05,1.75,1.15,.95),banyo=(3.05,1.95,.6,.7),yatak=(-2.95,4.55,1.4,1.25),calisma=(-.35,4.65,1.35,1.05))
arka(-6,-1.2,.07,2.72,'petrolacik',PEN['salon']); arka(-1.2,2.6,.07,2.72,'krem',PEN['mutfak']); arka(2.6,5,.07,2.72,'karo2',PEN['banyo'])
arka(-6,-2,2.98,5.63,'gul',PEN['yatak']); arka(-2,1.2,2.98,5.63,'krem',PEN['calisma'])
kutu(.18,5.8,4.7,'dis',-6.08,2.85,0,K); kutu(.18,2.75,4.7,'dis',5.08,1.4,0,K); kutu(.18,2.75,4.7,'dis',1.28,4.3,0,K)
kutu(.03,2.62,D,'petrolacik',-5.98,1.4,0,K,k=0); kutu(.03,2.62,D,'gul',-5.98,4.3,0,K,k=0)
kutu(.12,2.65,2.7,'duvar',-1.2,1.4,-.85,K); kutu(.12,2.65,3.5,'duvar',2.6,1.4,-.45,K); kutu(.12,2.65,3.7,'duvar',-2,4.3,-.35,K)
for x0,x1,y,ms in ((-6,-1.2,.09,('ahsap1','ahsap2','ahsap3')),(-6,-2,2.99,('mese1','mese2','mese3')),(-2,1.2,2.99,('mese1','mese2','mese3')),(1.38,5,2.98,('mese1','mese3','ahsap2'))):
    n=round((x1-x0)/.2); g=(x1-x0)/n
    for i in range(n):
        z=Z+.05
        while z<2.2: L=min(random.uniform(.9,1.9),2.2-z); kutu(g-.006,.03,L-.006,random.choice(ms),x0+g*(i+.5),y,z+L/2,K,k=.003,s=1); z+=L
def karo(x0,x1,q,m1,m2):
    n=round((x1-x0)/q); g=(x1-x0)/n; kutu(x1-x0,.02,D,'derz',(x0+x1)/2,.08,0,K,k=0)
    for i in range(n):
        for j in range(round(D/q)): kutu(g-.012,.03,q-.012,m1 if (i+j)%2 else m2,x0+g*(i+.5),.09,Z+q*(j+.5),K,k=.003,s=1)
karo(-1.14,2.54,.55,'karo','karo'); karo(2.66,5,.275,'karo','beyaz')
for x0,x1,y in ((-6,-1.26,.16),(-1.14,2.54,.16),(-6,-2.06,3.06),(-1.94,1.2,3.06)): kutu(x1-x0,.1,.02,'beyaz',(x0+x1)/2,y,Z+.085,K,k=.004)
# pencereler: sabit kasa + dışa açılan kanat + kıvrımlı perde + petek
def pencere(o,perde):
    x,y,w,h=PEN[o]; z=Z-.02
    for s in (-1,1): kutu(.05,h+.1,.2,'beyaz',x+s*(w/2),y,z,K); kutu(w+.1,.05,.2,'beyaz',x,y+s*(h/2),z,K)
    kutu(w+.2,.035,.3,'beyaz',x,y-h/2-.03,z+.1,K); kutu(.035,h,.06,'beyaz',x,y,z,K)
    for s,n in ((-1,'l'),(1,'r')):
        a=hedef(f'{o}_kanat_{n}',(x+s*(w/2-.03),y,z-.03)); q=w/2-.05; cx=x+s*(w/4)
        for u in (-1,1): kutu(.045,h-.06,.05,'beyaz',cx+u*(q/2-.02),y,z-.03,a); kutu(q,.045,.05,'beyaz',cx,y+u*(h/2-.05),z-.03,a)
        kutu(.02,.12,.03,'metal',cx-s*(q/2-.02),y-.05,z+.01,a)
        c=hedef(f'{o}_cam_{n}',(x+s*(w/2-.03),y,z-.03)); kutu(q-.05,h-.12,.008,'su',cx,y,z-.03,c,k=0)
        if perde:
            p=hedef(f'{o}_perde_{n}',(x+s*(w/2+.18),y+h/2+.14,Z+.22)); L=w/2+.2; H=h+.42; b=bmesh.new(); N=56; J=6
            g=[[b.verts.new((-s*L*i/N,-(.032*math.sin(i/N*math.tau*7)*(1+.35*j/J)),-H*j/J)) for j in range(J+1)] for i in range(N+1)]
            for i in range(N):
                for j in range(J): b.faces.new((g[i][j],g[i+1][j],g[i+1][j+1],g[i][j+1]))
            koy(b,perde,(x+s*(w/2+.18),y+h/2+.14,Z+.22),(0,0,0),p)
    if perde: sil(.013,.013,w+.6,'metal',x,y+h/2+.16,Z+.22,K,(0,0,math.pi/2),12,0); [kure(.028,'metal',x+s*(w/2+.3),y+h/2+.16,Z+.22,K) for s in (-1,1)]
for o,p in (('salon','krem'),('mutfak','beyaz'),('banyo',''),('yatak','beyaz'),('calisma','petrolacik')): pencere(o,p)
def petek(o,x,y,w,h,z=Z+.15):
    a=hedef(f'{o}_petek',(x,y,z)); n=round(w/.085); g=w/n
    for i in range(n): kutu(g-.016,h,.07,'beyaz',x-w/2+g*(i+.5),y,z,a,k=.02,s=2)
    for s in (-1,1): kutu(w,.045,.05,'beyaz',x,y+s*(h/2-.05),z,a,k=.015)
    sil(.022,.022,.07,'metal',x+w/2+.03,y+h/2-.05,z,a,(0,0,math.pi/2),12); sil(.03,.03,.07,'beyaz',x+w/2+.085,y+h/2-.05,z,a,(0,0,math.pi/2),14)
    sil(.012,.012,y-h/2,'metal',x-w/2+.06,(y-h/2)/2+.02,z,a,n=8,k=0) if y<2 else None
petek('salon',-4.75,.5,1.5,.58); petek('mutfak',-.88,1.15,.42,1.7); petek('yatak',-2.95,3.42,1.2,.58); petek('calisma',.78,3.42,.62,.58)
a=hedef('banyo_petek',(4.5,1.75,Z+.12)); [kutu(.03,1.05,.03,'beyaz',4.5+s*.26,1.8,Z+.13,a) for s in (-1,1)]; [sil(.013,.013,.52,'beyaz',4.5,1.34+i*.115,Z+.13,a,(0,0,math.pi/2),10,0) for i in range(9)]
def klima(o,x,y):
    kutu(1.0,.29,.22,'beyaz',x,y,Z+.18,k=.05,s=4); kutu(.9,.012,.15,'siyah',x,y-.14,Z+.19); a=hedef(f'{o}_klima_kanat',(x,y-.14,Z+.25)); kutu(.88,.014,.09,'beyaz',x,y-.145,Z+.25,a,k=.004); a=hedef(f'{o}_klima_isik',(x+.4,y-.04,Z+.295)); kutu(.07,.016,.01,'beyaz',x+.4,y-.04,Z+.293,a,k=0)
klima('salon',-2.55,2.42); klima('yatak',-4.75,5.3)
# --- lambalar
LAM=dict(salon=(-3.5,2.0,.35),mutfak=(.65,1.98,.75),banyo=(3.75,2.5,.2),yatak=(-4.0,4.95,.5),calisma=(-.4,4.95,.3))
def sarkit(o,x,y,z,tav,R=.24):
    sil(.006,.006,tav-y,'siyah',x,(tav+y)/2,z,n=6,k=0); sil(.05,.05,.025,'lacivert',x,tav-.01,z)
    b=bmesh.new(); pr=[(.03,.13),(.05,.12),(R*.6,.06),(R,-.07),(R-.012,-.07),(R*.57,.045),(.03,.1)]; N=32; g=[[b.verts.new((q*math.cos(i*math.tau/N),q*math.sin(i*math.tau/N),u)) for q,u in pr] for i in range(N)]
    for i in range(N):
        for j in range(len(pr)-1): b.faces.new((g[i][j],g[(i+1)%N][j],g[(i+1)%N][j+1],g[i][j+1]))
    koy(b,'lacivert',(x,y,z)); a=hedef(f'{o}_ampul',(x,y,z)); kure(.07,'beyaz',x,y-.02,z,a)
sarkit('salon',*LAM['salon'],2.72,.3); sarkit('mutfak',.15,1.98,.75,2.72,.19); sarkit('mutfak',1.15,1.98,.75,2.72,.19); sarkit('yatak',*LAM['yatak'],5.63,.28); sarkit('calisma',*LAM['calisma'],5.63,.24)
sil(.2,.2,.05,'beyaz',3.75,2.69,.2); a=hedef('banyo_ampul',(3.75,2.65,.2)); sil(.17,.17,.03,'beyaz',3.75,2.655,.2,a)
def bitki(x,y,z,k=1,m='beyaz',n=11):
    sil(.17*k,.12*k,.3*k,m,x,y+.15*k,z); sil(.15*k,.15*k,.02*k,'toprak',x,y+.295*k,z)
    for i in range(n):
        a=i*2.4; L=(.42+.3*random.random())*k; e=.35+.5*random.random(); b=bmesh.new(); S=7; ro=[]
        for j in range(S+1):
            u=j/S; w=.075*k*math.sin(math.pi*min(1,u*.93+.07))**.8; r=L*u*math.sin(e+u*.7); h=L*u*math.cos(e+u*.5)*1.25; ro.append([b.verts.new((r,s*w,h+abs(s)*.012)) for s in (-1,0,1)])
        for j in range(S):
            for q in (0,1): b.faces.new((ro[j][q],ro[j+1][q],ro[j+1][q+1],ro[j][q+1]))
        koy(b,('yaprak','yaprak2')[i%2],(x,y+.29*k,z),(0,a,0))
# --- salon
kutu(3.0,.02,2.3,'hali',-3.7,.115,.45,k=.008); kutu(2.7,.022,2.0,'hali2',-3.7,.117,.45,k=.008); [kutu(2.7,.024,.05,'hali',-3.7,.118,-.3+i*.5,k=.004) for i in range(4)]
def koltuk(x,z,L,ry,m,m2,kol=True):
    c,s=math.cos(ry),math.sin(ry); q=lambda w,h,d,mm,a,y,b,k=.06,rx=0: kutu(w,h,d,mm,x+a*c+b*s,y,z-a*s+b*c,r=(rx,ry,0),k=k,s=4)
    q(L-.06,.2,.8,m,0,.3,0); n=max(1,round(L/.8)); w=(L-.36)/n
    for i in range(n): q(w-.015,.18,.66,m2,-L/2+.18+w*(i+.5),.47,.07,.07); q(w-.03,.46,.2,m2,-L/2+.18+w*(i+.5),.74,-.27,.09,-.16)
    q(L-.04,.62,.16,m,0,.53,-.36,.07); [q(.18,.42,.86,m,u*(L/2-.09),.43,0,.07) for u in (-1,1)]; [q(.05,.12,.05,'ceviz',u*(L/2-.12),.15,v*.34,.01) for u in (-1,1) for v in (-1,1)]
koltuk(-5.4,.35,2.4,math.pi/2,'kumas','kumas2'); koltuk(-2.05,1.0,.95,-math.pi*.72,'petrol','petrol')
for z,m,r in ((-.45,'gul',.2),(-.1,'hali2',-.1),(1.1,'petrolacik',.15)): kutu(.42,.4,.15,m,-5.38,.76,z,r=(-.35,math.pi/2,r),k=.07,s=4)
sil(.5,.5,.045,'mese1',-3.7,.46,.4,n=40); [sil(.018,.026,.36,'ceviz',-3.7+math.cos(a)*.32,.28,.4+math.sin(a)*.32,r=(math.sin(a)*.18,0,-math.cos(a)*.18),n=10) for a in (.5,2.6,4.7)]
kutu(.3,.03,.21,'kitap',-3.85,.5,.3,r=(0,.4,0)); kutu(.26,.03,.19,'krem',-3.84,.53,.31,r=(0,.2,0)); sil(.05,.04,.09,'beyaz',-3.5,.53,.52); sil(.09,.05,.07,'petrol',-3.62,.52,.1)
kutu(2.1,.38,.42,'mese2',-2.55,.37,Z+.32); [kutu(.68,.32,.02,'mese1',-3.24+i*.69,.37,Z+.54,k=.006) for i in range(3)]; [kutu(.05,.1,.05,'siyah',-2.55+s*.95,.14,Z+.32) for s in (-1,1)]
kutu(1.62,.94,.045,'siyah',-2.55,1.37,Z+.13,k=.012); a=hedef('salon_tv',(-2.55,1.37,Z+.157)); kutu(1.57,.885,.006,'siyah',-2.55,1.375,Z+.157,a,k=0)
kutu(.95,.07,.09,'siyah',-2.55,.6,Z+.4,k=.02); kutu(.3,.05,.2,'beyaz',-1.75,.59,Z+.3); sil(.07,.05,.18,'gul',-3.4,.65,Z+.3)
bitki(-1.72,.1,-1.7,.85,'krem',12); bitki(-5.7,.1,-1.8,1.1,'gul')
kutu(.75,.52,.03,'ceviz',-5.95,1.75,.35,r=(0,math.pi/2,0)); kutu(.66,.43,.035,'hali2',-5.948,1.75,.35,r=(0,math.pi/2,0)); kutu(.42,.56,.03,'ceviz',-5.95,1.77,-.45,r=(0,math.pi/2,0)); kutu(.34,.48,.035,'petrol',-5.948,1.77,-.45,r=(0,math.pi/2,0))
a=hedef('salon_robot',(-2.6,.11,1.75)); sil(.17,.17,.075,'beyaz',-2.6,.155,1.75,a,n=32); sil(.05,.05,.03,'siyah',-2.6,.205,1.72,a); kutu(.2,.03,.04,'siyah',-2.6,.15,1.9,a)
kutu(.28,.3,.06,'beyaz',-1.31,.28,1.0,r=(0,math.pi/2,0)) if 0 else None
# --- mutfak
def dolap(x,w,m='petrol',y=.5,h=.72): kutu(w-.01,h,.56,m,x,y,Z+.36,k=.006); kutu(w-.03,h-.03,.022,m,x,y,Z+.65,k=.006); kutu(w*.4,.014,.025,'metal',x,y+h/2-.08,Z+.672)
kutu(2.2,.1,.5,'siyah',.52,.13,Z+.34); dolap(-.33,.5); dolap(.72,.42)
kutu(.6,.72,.56,'metal',.21,.5,Z+.36,k=.006); a=hedef('mutfak_bulasik_kapi',(.21,.16,Z+.65)); kutu(.58,.7,.03,'metal',.21,.5,Z+.655,a,k=.01); kutu(.4,.02,.03,'siyah',.21,.76,Z+.685,a)
kutu(.66,.72,.5,'siyah',1.27,.5,Z+.33,k=.006); a=hedef('mutfak_firin_ic',(1.27,.45,Z+.59)); kutu(.5,.36,.01,'siyah',1.27,.44,Z+.6,a,k=0)
a=hedef('mutfak_firin_kapi',(1.27,.17,Z+.65)); [kutu(.62,.07,.03,'metal',1.27,y,Z+.65,a) for y in (.205,.655)]; [kutu(.07,.5,.03,'metal',1.27+s*.275,.43,Z+.65,a) for s in (-1,1)]; sil(.012,.012,.5,'metal',1.27,.655,Z+.7,a,(0,0,math.pi/2),10,0)
kutu(.64,.12,.03,'metal',1.27,.79,Z+.65); [sil(.022,.022,.03,'siyah',1.05+i*.11,.79,Z+.68,r=(math.pi/2,0,0)) for i in range(5)]
kutu(2.24,.045,.66,'beyaz',.52,.89,Z+.4,k=.01); kutu(2.2,.36,.02,'karo2',.52,1.09,Z+.09)
kutu(.6,.012,.5,'siyah',1.27,.917,Z+.38); a=hedef('mutfak_ocak',(1.27,.926,Z+.38)); [simit(r,.008,'siyah',1.27+u,.926,Z+.38+v,a) for u,v,r in ((-.15,-.11,.085),(.15,-.11,.07),(-.15,.13,.065),(.15,.13,.09))]
sil(.11,.105,.14,'gul',1.12,1.0,Z+.27); sil(.115,.115,.02,'metal',1.12,1.08,Z+.27)
kutu(.5,.012,.36,'metal',.05,.918,Z+.38); kutu(.42,.014,.28,'siyah',.05,.92,Z+.38); sil(.013,.013,.32,'metal',.05,1.07,Z+.16); sil(.012,.012,.18,'metal',.05,1.23,Z+.24,r=(math.pi/2,0,0),n=10)
kutu(.62,.34,.36,'metal',1.27,2.0,Z+.27,k=.02); kutu(.26,.55,.26,'metal',1.27,2.42,Z+.22); 
kutu(.2,.32,.28,'siyah',-.42,1.08,Z+.3,k=.03); a=hedef('mutfak_kahve',(-.42,1.02,Z+.45)); sil(.035,.03,.07,'beyaz',-.42,.97,Z+.47,a); kutu(.05,.012,.01,'beyaz',-.42,1.18,Z+.445,a,k=0); kutu(.18,.02,.14,'metal',-.42,.925,Z+.46)
kutu(.84,2.02,.62,'metal',2.1,1.13,Z+.38,k=.02); a=hedef('mutfak_dolap_ic',(2.1,1.45,Z+.69)); kutu(.76,1.16,.008,'beyaz',2.1,1.5,Z+.694,a,k=0)
for y in (1.1,1.42,1.74): kutu(.74,.015,.05,'metal',2.1,y,Z+.72)
for i,(x,y,m) in enumerate([(1.85,1.18,'kitap'),(2.0,1.17,'yaprak'),(2.25,1.19,'hali'),(1.9,1.5,'beyaz'),(2.1,1.51,'gul'),(2.3,1.5,'petrol'),(1.95,1.82,'hali2'),(2.2,1.82,'kitap')]): sil(.045,.05,.13,m,x,y,Z+.73,n=12)
a=hedef('mutfak_buzdolabi_kapi',(2.5,1.5,Z+.76)); kutu(.82,1.22,.05,'metal',2.1,1.5,Z+.79,a,k=.02); sil(.013,.013,.7,'siyah',1.76,1.45,Z+.85,a,n=10,k=0)
kutu(.82,.72,.05,'metal',2.1,.5,Z+.73,k=.02); sil(.013,.013,.4,'siyah',2.1,.78,Z+.79,r=(0,0,math.pi/2),n=10,k=0)
kutu(1.7,.78,.62,'mese2',.65,.5,.75); [kutu(.4,.68,.02,'mese1',.02+i*.42,.5,1.065) for i in range(4)]; kutu(1.95,.055,.86,'beyaz',.65,.92,.78,k=.012)
for x in (.2,.65,1.1): sil(.18,.18,.06,'gul',x,.7,1.5,k=.025); [sil(.013,.016,.58,'ceviz',x+math.cos(q)*.13,.4,1.5+math.sin(q)*.13,r=(math.sin(q)*.13,0,-math.cos(q)*.13),n=8,k=0) for q in (.8,2.4,3.9,5.5)]; simit(.14,.008,'metal',x,.3,1.5,n=20)
sil(.19,.1,.09,'petrol',.95,.99,.72); [kure(.05,m,.95+u,1.04,.72+v) for u,v,m in ((-.05,0,'hali'),(.05,.03,'kitap'),(.01,-.06,'yaprak2'),(.0,.06,'hali'))]; kutu(.36,.025,.24,'ceviz',.25,.96,.78,r=(0,.3,0)); kutu(.2,.07,.09,'ahsap2',.25,1.0,.78,r=(0,.3,0),k=.03,s=3)
bitki(-.95,.1,1.75,.7,'gul',8) if 0 else None
# --- banyo
kutu(.36,.4,.5,'beyaz',3.05,.3,Z+.42,k=.09,s=5); kutu(.38,.05,.48,'beyaz',3.05,.5,Z+.43,k=.02); kutu(.38,.42,.18,'beyaz',3.05,.72,Z+.19,k=.04,s=3)
kutu(.72,.42,.44,'ceviz',3.78,.55,Z+.32); [kutu(.34,.36,.02,'ahsap3',3.78+s*.175,.55,Z+.545) for s in (-1,1)]; kutu(.76,.05,.48,'beyaz',3.78,.79,Z+.33); sil(.2,.13,.1,'beyaz',3.78,.86,Z+.34); sil(.17,.17,.01,'su',3.78,.908,Z+.34); sil(.012,.012,.24,'metal',3.78,.93,Z+.14)
simit(.3,.015,'hali',3.78,1.6,Z+.1,r=(math.pi/2,0,0),n=40); a=hedef('banyo_ayna',(3.78,1.6,Z+.09)); sil(.29,.29,.012,'su',3.78,1.6,Z+.09,a,(math.pi/2,0,0),40,0)
kutu(.62,.85,.58,'beyaz',4.55,.54,Z+.38,k=.02); kutu(.6,.11,.01,'metal',4.55,.89,Z+.675); sil(.03,.03,.03,'siyah',4.45,.89,Z+.68,r=(math.pi/2,0,0)); simit(.2,.026,'metal',4.55,.52,Z+.68,r=(math.pi/2,0,0),n=36)
a=hedef('banyo_ekran',(4.68,.89,Z+.683)); kutu(.14,.045,.006,'siyah',4.68,.89,Z+.683,a,k=0)
sil(.185,.185,.02,'siyah',4.55,.52,Z+.66,r=(math.pi/2,0,0),n=32); a=hedef('banyo_tambur',(4.55,.52,Z+.675)); [kutu(.03,.13,.02,'metal',4.55+math.cos(q)*.11,.52+math.sin(q)*.11,Z+.675,a,(0,0,q+math.pi/2)) for q in (0,2.09,4.19)]; [kure(R,m,4.55+u,.52+v,Z+.68,a,(1,1,.3)) for u,v,R,m in ((-.06,-.08,.07,'kitap'),(.05,-.1,.065,'petrolacik'),(0,-.05,.06,'hali'),(.09,-.03,.05,'kumas2'))]
a=hedef('banyo_kapak',(4.55,.52,Z+.7)); sil(.18,.16,.05,'su',4.55,.52,Z+.7,a,(math.pi/2,0,0),32,.012)
b=bmesh.new(); N=40; pr=[(0,.1),(.55,.1),(.72,.2),(.82,.58),(.86,.6),(.82,.62),(.77,.58),(.66,.24),(.5,.2),(0,.2)]; g=[[b.verts.new((q*math.cos(i*math.tau/N),q*.46*math.sin(i*math.tau/N),u)) for q,u in pr[1:-1]] for i in range(N)]
for i in range(N):
    for j in range(len(pr)-3): b.faces.new((g[i][j],g[(i+1)%N][j],g[(i+1)%N][j+1],g[i][j+1]))
koy(b,'beyaz',(3.85,0,.95)); b=bmesh.new(); bmesh.ops.create_cone(b,cap_ends=True,segments=40,radius1=1,radius2=1,depth=.03); bmesh.ops.scale(b,vec=(.74,.34,1),verts=b.verts); koy(b,'su',(3.85,.47,.95))
sil(.014,.014,.8,'metal',4.78,.5,.95); sil(.012,.012,.16,'metal',4.71,.9,.95,r=(0,0,math.pi/2),n=10); kutu(.9,.025,.55,'petrolacik',3.7,.12,-.35,k=.01); kutu(.3,.5,.05,'gul',2.71,1.5,.2,r=(0,math.pi/2,0),k=.02); bitki(2.95,.1,1.7,.75,'krem',9)
# --- yatak
F=3.005
kutu(1.85,.22,2.15,'ceviz',-4.75,F+.2,-.98,k=.03); kutu(1.75,.24,2.05,'beyaz',-4.75,F+.42,-.98,k=.08,s=5); kutu(1.84,.17,1.4,'petrol',-4.75,F+.5,-.62,k=.08,s=5); kutu(1.86,.12,.35,'petrolacik',-4.75,F+.56,-1.15,k=.05,s=4); kutu(2.05,.95,.1,'ceviz',-4.75,F+.55,Z+.12,k=.04)
for i in range(6): kutu(.3,.8,.05,'gul',-5.6+i*.34,F+.62,Z+.19,k=.03,s=3) if 0 else kutu(.32,.72,.06,'krem',-5.6+i*.34,F+.64,Z+.19,k=.035,s=3)
for s in (-1,1): kutu(.72,.2,.42,'beyaz',-4.75+s*.42,F+.64,-1.62,r=(.35,0,0),k=.09,s=5)
kutu(.42,.38,.16,'gul',-4.75,F+.7,-1.36,r=(-.4,0,.1),k=.07,s=4)
for x in (-5.82,-3.62): kutu(.36,.4,.4,'mese1',x,F+.28,Z+.32,k=.02); kutu(.32,.16,.02,'mese2',x,F+.37,Z+.53)
sil(.05,.07,.18,'beyaz',-3.62,F+.57,Z+.3); sil(.1,.13,.16,'krem',-3.62,F+.74,Z+.3); kutu(.16,.03,.22,'kitap',-5.82,F+.5,Z+.3,r=(0,.2,0)); kutu(2.6,.022,1.3,'krem',-4.75,F+.012,.75,k=.008); kutu(2.4,.024,1.1,'petrolacik',-4.75,F+.013,.75,k=.008)
kutu(1.2,.72,.42,'mese2',-2.32,F+.42,.6,r=(0,-math.pi/2,0)); [kutu(.55,.3,.02,'mese1',-2.55,F+.26+j*.34,.6+s*.29,r=(0,-math.pi/2,0)) for s in (-1,1) for j in (0,1)]; bitki(-2.3,F+.78,.9,.6,'beyaz',9); kutu(.5,.7,.03,'ceviz',-2.08,F+1.45,.35,r=(0,math.pi/2,0)); kutu(.42,.62,.035,'hali2',-2.083,F+1.45,.35,r=(0,math.pi/2,0))
# --- calisma
kutu(1.6,.045,.72,'ceviz',-.35,F+.75,Z+.46); [kutu(.05,.73,.6,'siyah',-.35+s*.72,F+.37,Z+.46) for s in (-1,1)]; kutu(.42,.5,.5,'mese1',.18,F+.47,Z+.46); [kutu(.38,.14,.02,'mese2',.18,F+.31+j*.16,Z+.72) for j in range(3)]
kutu(.78,.46,.035,'siyah',-.45,F+1.17,Z+.33); a=hedef('calisma_monitor',(-.45,F+1.17,Z+.35)); kutu(.74,.42,.004,'siyah',-.45,F+1.17,Z+.35,a,k=0); kutu(.05,.2,.05,'metal',-.45,F+.87,Z+.3); kutu(.24,.015,.18,'metal',-.45,F+.78,Z+.32)
kutu(.4,.018,.13,'beyaz',-.45,F+.785,Z+.58); kutu(.06,.022,.09,'beyaz',-.12,F+.785,Z+.58); sil(.04,.035,.09,'gul',-1.0,F+.82,Z+.5); sil(.1,.12,.03,'lacivert',.3,F+.79,Z+.32); sil(.01,.01,.4,'lacivert',.3,F+.98,Z+.32,r=(0,0,.2),n=8); sil(.04,.09,.12,'lacivert',.2,F+1.18,Z+.36,r=(.3,0,-.6))
kutu(.52,.09,.5,'petrol',-.4,F+.5,-.75,r=(0,.35,0),k=.04,s=4); kutu(.48,.58,.08,'petrol',-.31,F+.86,-.52,r=(-.12,.35,0),k=.04,s=4); sil(.025,.03,.32,'metal',-.4,F+.3,-.75); [kutu(.28,.03,.05,'siyah',-.4+math.cos(q)*.14,F+.09,-.75+math.sin(q)*.14,r=(0,-q,0)) for q in [i*1.257 for i in range(5)]]; [kure(.03,'siyah',-.4+math.cos(q)*.28,F+.05,-.75+math.sin(q)*.28) for q in [i*1.257 for i in range(5)]]
for s in (-1,1): kutu(.03,2.05,.32,'mese1',-1.52+s*.38,F+1.03,Z+.26)
for j in range(6):
    y=F+.06+j*.395; kutu(.76,.028,.32,'mese1',-1.52,y,Z+.26); x=-1.86
    while j<5 and x<-1.28-(j%2)*.16: w=random.uniform(.028,.05); h=random.uniform(.2,.29); kutu(w-.003,h,.2,random.choice(['kitap','petrol','hali','krem','gul','lacivert','petrolacik','beyaz']),x+w/2,y+.014+h/2,Z+.27,k=.004,s=1); x+=w
    if j%2 and j<5: sil(.05,.06,.14,'hali',-1.24,y+.09,Z+.28)
kutu(1.9,.022,1.4,'gul',-.3,F+.012,.45,k=.008); kutu(1.7,.024,1.2,'krem',-.3,F+.013,.45,k=.008); bitki(.85,F,.9,1.05,'petrol',12)
a=hedef('calisma_vantilator',(.86,F+.95,.02)) if 0 else None
# --- teras
for i in range(9): sil(.013,.013,.85,'metal',1.55+i*.42,3.42,2.24,n=8,k=0)
for i in range(11): sil(.013,.013,.85,'metal',5.02,3.42,-2.1+i*.43,n=8,k=0)
kutu(3.75,.045,.07,'ceviz',3.2,3.86,2.24); kutu(.07,.045,4.5,'ceviz',5.02,3.86,0)
for x in (1.6,4.8): [kutu(.1,2.2,.1,'ceviz',x,4.08,z) for z in (-2.0,.9)]
for z in (-2.0,.9): kutu(3.5,.12,.08,'ceviz',3.2,5.2,z)
for i in range(11): kutu(.06,.1,3.3,'ahsap1',1.7+i*.3,5.3,-.55)
def sezlong(x): kutu(.66,.1,1.25,'mese2',x,3.24,-.1); kutu(.6,.12,1.2,'beyaz',x,3.33,-.1,k=.05,s=4); kutu(.6,.12,.75,'beyaz',x,3.52,-.95,r=(-.6,0,0),k=.05,s=4); kutu(.66,.05,.75,'mese2',x,3.45,-.98,r=(-.6,0,0)); [kutu(.05,.22,.05,'mese2',x+u*.28,3.1,-.1+v*.5) for u in (-1,1) for v in (-1,1)]
sezlong(2.45); sezlong(3.95); sil(.24,.24,.035,'mese1',3.2,3.38,-.4); sil(.03,.12,.36,'siyah',3.2,3.18,-.4); sil(.03,.025,.11,'hali',3.2,3.45,-.4); bitki(4.65,F,-1.8,1.35,'gul',13); bitki(1.75,F,1.8,.9,'krem'); bitki(4.65,F,1.85,.8,'petrol')
# --- çatı
for i in range(4):
    x=-5.05+i*1.62; kutu(1.5,.05,2.7,'metal',x,6.42,-.1,r=(.36,0,0),k=.012)
    for a0 in range(3):
        for b0 in range(6): u=-.46+a0*.46; v=-1.08+b0*.43; kutu(.43,.012,.4,'panel',x+u,6.42+.032-math.sin(.36)*v,-.1+math.cos(.36)*v,r=(.36,0,0),k=.004,s=1)
    [kutu(.05,.95,.05,'metal',x+s*.6,6.36,-1.2) for s in (-1,1)]; [kutu(.05,.2,.05,'metal',x+s*.6,5.96,1.02) for s in (-1,1)]
kutu(.75,.55,.32,'beyaz',.95,6.15,-1.7,k=.03) ; simit(.19,.012,'siyah',.85,6.15,-1.53,r=(math.pi/2,0,0)); simit(.11,.01,'siyah',.85,6.15,-1.53,r=(math.pi/2,0,0))
# --- sundurma, araç, şarj
kutu(4.5,.16,5.2,'dis',7.4,2.85,.1,K,k=.03); [kutu(.14,2.8,.14,'lacivert',9.5,1.38,z,K) for z in (-2.3,2.5)]
for i in range(20): kutu(.035,2.7,.09,'ahsap1',5.35+i*.21,1.38,-2.42,K)
CX=7.45
govde=[(-1.95,.38),(-2.02,.7),(-1.92,.93),(-1.2,1.0),(1.05,.98),(1.85,.84),(2.05,.66),(2.02,.36)]; levha(govde,1.78,'araba',CX,0,.3,k=.09)
tavan=[(-1.5,.96),(-1.02,1.38),(-.3,1.47),(.35,1.42),(1.18,.95)]; levha(tavan,1.5,'camkoyu',CX,0,.3,k=.07); levha([(-1.0,1.4),(-.3,1.5),(.35,1.45),(.42,1.41),(-.3,1.45),(-1.04,1.36)],1.42,'araba',CX,0,.3,k=.012)
[kutu(1.56,.5,.07,'araba',CX,1.17,.3+z,r=(rx,0,0),k=.02) for z,rx in ((-.3,0),)]
for sx in (-1,1):
    for z in (-1.3,1.28):
        q=(CX+sx*.8,.36,.3+z); sil(.35,.35,.24,'lastik',*q,r=(0,0,math.pi/2),n=36,k=.04); sil(.23,.23,.26,'metal',*q,r=(0,0,math.pi/2),n=28); [kutu(.27,.05,.36,'siyah',q[0],q[1],q[2],r=(i*math.pi/5,0,0)) for i in range(5)]
    kutu(.42,.09,.06,'beyaz',CX+sx*.62,.76,2.28,r=(0,sx*.12,0),k=.03,s=3); kutu(.12,.1,.2,'araba',CX+sx*.95,1.02,.98,k=.04,s=3); kutu(.02,.02,.16,'metal',CX+sx*.9,.82,.1)
kutu(1.3,.08,.05,'siyah',CX,.5,2.32); kutu(.5,.11,.02,'beyaz',CX,.42,2.35)
kutu(.14,.5,.3,'beyaz',5.24,1.35,.9,k=.04,s=3); a=hedef('garaj_sarj',(5.32,1.48,.9)); kutu(.012,.04,.16,'beyaz',5.318,1.48,.9,a,k=0); simit(.13,.018,'siyah',5.33,1.12,.9,r=(0,math.pi/2,0))
b=bmesh.new(); R0=.016; N=26; ro=[]
for i in range(N+1):
    u=i/N; x=5.33+(CX-.9-5.33)*u; y=1.02-1.75*u*(1-u)*1.05-.22*u; z=.9+(-.75-.9+.3)*u; ro.append([b.verts.new((x,-z+R0*math.cos(q),max(y,.05)+R0*math.sin(q))) for q in [j*math.tau/6 for j in range(6)]])
for i in range(N):
    for j in range(6): b.faces.new((ro[i][j],ro[i+1][j],ro[i+1][(j+1)%6],ro[i][(j+1)%6]))
koy(b,'siyah',(0,0,0))
# --- nesneleri oluştur
NES={}
for ad,(b,p) in OB.items():
    bmesh.ops.recalc_face_normals(b,faces=b.faces) if ad in ('kabuk','esya') else None
    me=bpy.data.meshes.new(ad); b.to_mesh(me); b.free(); [me.materials.append(m) for _,m in MAT.values()]; o=bpy.data.objects.new(ad,me); o.location=p; sc.collection.objects.link(o); NES[ad]=o
    w=o.modifiers.new('wn','WEIGHTED_NORMAL'); w.keep_sharp=False
print('NESNE',len(NES),'UCGEN',sum(len(p.vertices)-2 for o in NES.values() for p in o.data.polygons))
# --- ışık
sc.render.engine='CYCLES'; pr=bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type='OPTIX'; pr.get_devices(); [setattr(d,'use',d.type=='OPTIX') for d in pr.devices]; sc.cycles.device='GPU'; sc.cycles.use_denoising=True; sc.cycles.denoiser='OPTIX'
sc.view_settings.view_transform='Standard'; W=bpy.data.worlds.new('w'); sc.world=W; W.use_nodes=True; bg=W.node_tree.nodes['Background']
sun=bpy.data.objects.new('gunes',bpy.data.lights.new('gunes','SUN')); sc.collection.objects.link(sun)
MOD=dict(sabah=((9,11,12),'#fff0d8',3.6,.02,'#e4eef6',1.3),aksam=((-13,6,11),'#ff9d66',2.9,.05,'#dfb9c4',.8),gece=((7,12,10),'#8fb0ff',.42,.08,'#3c5490',.34))
def mod(k):
    p,c,g,a,s,si=MOD[k]; sun.hide_render=False; sun.data.energy=g; sun.data.color=srgb(c); sun.data.angle=a; v=Vector((p[0],-p[2],p[1])); sun.rotation_euler=v.to_track_quat('Z','Y').to_euler(); bg.inputs[0].default_value=(*srgb(s),1); bg.inputs[1].default_value=si
ISIK={}
def nokta(o,x,y,z,g,r=.09): l=bpy.data.lights.new(o,'POINT'); l.energy=g; l.shadow_soft_size=r; n=bpy.data.objects.new('L_'+o,l); n.location=(x,-z,y); sc.collection.objects.link(n); n.hide_render=True; ISIK.setdefault(o,[]).append(n)
nokta('salon',-3.5,1.86,.35,75); nokta('mutfak',.15,1.86,.75,36); nokta('mutfak',1.15,1.86,.75,36); nokta('banyo',3.75,2.5,.2,55,.14); nokta('yatak',-4.0,4.8,.5,65); nokta('calisma',-.4,4.8,.3,60)
l=bpy.data.lights.new('tv','AREA'); l.shape='RECTANGLE'; l.size=1.5; l.size_y=.85; l.energy=38; n=bpy.data.objects.new('L_tv',l); n.location=(-2.55,-(Z+.2),1.37); n.rotation_euler=(math.pi/2,0,0); sc.collection.objects.link(n); n.hide_render=True; ISIK['tv']=[n]
SAB=[NES['kabuk'],NES['esya']]; CAM=[o for k,o in NES.items() if '_cam_' in k]
if NE=='onizleme':
    for o in CAM: o.hide_render=True
    for k,o in NES.items():
        if '_perde_' in k: o.scale.x=.3
    cam=bpy.data.objects.new('k',bpy.data.cameras.new('k')); sc.collection.objects.link(cam); sc.camera=cam; cam.data.sensor_width=36
    def bak(p,a,fov):
        P=Vector((p[0],-p[2],p[1])); A=Vector((a[0],-a[2],a[1])); cam.location=P; cam.rotation_euler=(P-A).to_track_quat('Z','Y').to_euler(); cam.data.angle=math.radians(fov)
    sc.render.film_transparent=False; sc.cycles.samples=48; sc.render.resolution_x=1200; sc.render.resolution_y=800; mod('sabah')
    G=dict(ev=((9.5,8.4,27),(1.4,2.6,0),42),salon=((-1.6,2.3,7.4),(-3.6,1.2,-.6),42),mutfak=((2.2,2.4,7),(.8,1.2,-.6),36),banyo=((4.4,2.3,6),(3.8,1.1,-.6),34),yatak=((-2.9,5.2,7),(-4.0,4.1,-.6),38),calisma=((.3,5.2,6.6),(-.4,4.2,-.6),34))
    for k,v in G.items(): bak(*v); sc.render.filepath=os.path.join(CIK,f'o-{k}.png'); bpy.ops.render.render(write_still=True)
    sys.exit()
# --- UV + pişirme
for k,o in NES.items():
    bpy.context.view_layer.objects.active=o; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.ops.object.modifier_apply(modifier='wn')
    if o in SAB: o.data.uv_layers.new(name='isik'); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(60),island_margin=.0012,area_weight=0,correct_aspect=True,scale_to_bounds=False); bpy.ops.object.mode_set(mode='OBJECT')
    if '_perde_' in k: o.scale.x=.3
    if o in CAM or k in ('mutfak_buzdolabi_kapi','salon_robot','banyo_kapak'): o.hide_render=True
import numpy as np
BOY=3072 if NE=='tam' else 1024; sc.cycles.samples=256 if NE=='tam' else 32; sc.render.bake.margin=6; OL={}
def pis(ad):
    for o in SAB:
        im=bpy.data.images.new(ad+o.name,BOY,BOY,float_buffer=True,alpha=False)
        for _,m in MAT.values():
            nt=m.node_tree; n=nt.nodes.get('bk') or nt.nodes.new('ShaderNodeTexImage'); n.name='bk'; n.image=im; nt.nodes.active=n
        bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active=o
        bpy.ops.object.bake(type='DIFFUSE',pass_filter={'DIRECT','INDIRECT'},margin=6,use_clear=True)
        v=np.empty(BOY*BOY*4,np.float32); im.pixels.foreach_get(v); v=v.reshape(-1,4); s=float(np.percentile(v[:,:3].max(1),99.7)); v[:,:3]=np.sqrt(np.clip(v[:,:3]/s,0,1)); v[:,3]=1; OL[f'{ad}_{o.name}']=round(s,4)
        im2=bpy.data.images.new('c',BOY,BOY,alpha=False); im2.colorspace_settings.name='Non-Color'; im2.pixels.foreach_set(v.ravel()); im2.filepath_raw=os.path.join(CIK,f'{ad}_{o.name}.png'); im2.file_format='PNG'; im2.save(); bpy.data.images.remove(im); bpy.data.images.remove(im2); print('PISTI',ad,o.name,s,flush=True)
for k in MOD: mod(k); pis(k)
sun.hide_render=True; bg.inputs[1].default_value=0
for k,(h,_) in RENK.items(): c=srgb(h); g=.3*c[0]+.59*c[1]+.11*c[2]; MAT[k][1].node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(g,g,g,1)
for ad,od in (('alt',('salon','mutfak','banyo')),('ust',('yatak','calisma','tv'))):
    for o,L in ISIK.items():
        for n in L: n.hide_render=o not in od; n.data.color=[1.0 if o in od and od.index(o)==i else 0.0 for i in range(3)]
    pis(ad)
for k,(h,_) in RENK.items(): MAT[k][1].node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(*srgb(h),1)
for _,m in MAT.values(): m.node_tree.nodes.remove(m.node_tree.nodes['bk'])
for o in NES.values(): o.scale.x=1
json.dump(OL,open(os.path.join(CIK,'olcek.json'),'w')); bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in NES.values()]
bpy.ops.export_scene.gltf(filepath=os.path.join(CIK,'ev.glb'),export_format='GLB',use_selection=True,export_yup=True,export_apply=False,export_materials='EXPORT',export_image_format='NONE')
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(CIK,'ev.blend'))
