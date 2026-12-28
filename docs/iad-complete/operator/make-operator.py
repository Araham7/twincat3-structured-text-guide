"""Makes ../IAD/operator-data.js: body, clothes, helmet, vest, weights of the bones, pictures, grip. python3 make-operator.py ../IAD/operator-data.js   MIT License."""
import sys,base64,io,struct
from base import *
from PIL import Image,ImageDraw,ImageFilter
import scipy.sparse as sp
from scipy.spatial import cKDTree
V,vt,F=obj(A+'3dobjs/base.obj');rng=np.random.default_rng(3)
# ---- the man: about 38 years, average build, 1.75 m
m='macrodetails/'
for race,r in(('caucasian',.55),('asian',.15),('african',.30)):
    for age,a in(('young',.74),('old',.26)): add(V,f'{m}{race}-male-{age}',r*a)
for age,a in(('young',.74),('old',.26)):
    for mus,b in(('averagemuscle',.8),('maxmuscle',.2)):
        add(V,f'{m}universal-male-{age}-{mus}-averageweight',a*b); add(V,f'{m}proportions/male-{age}-{mus}-averageweight-idealproportions',a*b*.45)
add(V,'head/head-oval',.25);add(V,'chin/chin-width-incr',.2)
body=[(tuple(v for v,_ in f),tuple(t for _,t in f)) for g,f in F if g=='body']
body=[(tuple(x-1 for x in a),tuple(x-1 for x in b)) for a,b in body]
ub=np.unique([x for a,_ in body for x in a])
k0=1.75/(V[ub,1].max()-V[ub,1].min());y0=V[ub,1].min();V=(V-[0,y0,0])*k0;S=k0
# ---- weights with the usual names
W0=json.load(open(A+'rigs/standard/weights.mixamo.json'))['weights'];R=json.load(open(A+'rigs/standard/rig.mixamo.json'))['bones'];G=json.load(open(A+'mesh_metadata/basemesh_vertex_groups.json'))
names=[];
def walk(p):
    for n,b in R.items():
        if b['parent']==p: names.append(n);walk(n)
walk('');sh=[n.split(':')[1] for n in names];par=[names.index(R[n]['parent']) if R[n]['parent'] else -1 for n in names]
def spot(h):
    if h['strategy']=='CUBE':
        g=G[h['cube_name']];i=[x for r in g for x in range(r[0],r[1]+1)];return V[i].mean(0)
    if h['strategy']=='VERTEX': return V[h['vertex_index']]
    return V[h['vertex_indices']].mean(0)
P0=np.array([spot(R[n]['head']) for n in names]);P1=np.array([spot(R[n]['tail']) for n in names])
WM=np.zeros((len(V),len(names)))
for n,l in W0.items():
    for i,w in l: WM[i,names.index(n)]=w
WM/=np.maximum(WM.sum(1,keepdims=True),1e-9)
print(sh);print(np.round(P0[[sh.index(x) for x in('Hips','Head','LeftArm','LeftForeArm','LeftHand','LeftHandMiddle1','LeftUpLeg','LeftLeg','LeftFoot','LeftToeBase')]],3))
# ---- parts: P, uv, w, tri(verts index, uv index)
parts={};hide=np.zeros(len(V),bool)
def cloth(n,extra=None):
    global hide
    d,T=clo(n);r=np.array(d['ref_vIdxs']);w=np.array(d['weights']);o=np.array(d['offsets']);P=(V[r]*w[...,None]).sum(1)+o*S;ww=(WM[r]*w[...,None]).sum(1);ww=np.maximum(ww,0);ww/=np.maximum(ww.sum(1,keepdims=True),1e-9)
    dv=d['metadata'].get('deleteVerts')
    if dv is not None:
        dv=np.array(dv)
        if dv.dtype==bool or len(dv)==len(V): hide|=dv.astype(bool)
        else: hide[dv.astype(int)]=True
    return P,np.array(d['uvs'][0]).reshape(-1,2),ww,T
suit=cloth('clothes/male_worksuit01/male_worksuit01');shoe=cloth('clothes/shoes03/shoes03');hair=cloth('hair/short04/short04');eye=cloth('eyes/Low-Poly/Low-Poly');brow=cloth('eyebrows/eyebrow001/eyebrow001')
print('hidden',hide.sum(),'ranges',suit[0].min(0),suit[0].max(0),shoe[0].min(0))
# ---- vest: rings around the chest, a little wider than everything under it; neck, arm holes and hem are cut in the picture (alpha)
from scipy.spatial import ConvexHull
from scipy.ndimage import gaussian_filter1d
ix=lambda *a:[sh.index(x) for x in a]
neckY=P0[sh.index('Neck')][1];hipY=P0[sh.index('Hips')][1];AR=[i for i,x in enumerate(sh) if 'Arm' in x or 'Hand' in x];bi=np.unique([x for q,_ in body for x in q])
cl=np.concatenate([V[bi],suit[0]]);cw=np.concatenate([WM[bi],suit[2]]);k=(cw[:,AR].sum(1)<.62)&(cl[:,1]>hipY-.17)&(cl[:,1]<neckY+.09)&(cw[:,sh.index('Head')]<.3);cl=cl[k];cw=cw[k]
hem=hipY-.105;Y0,Y1=hem-.02,neckY+.05;X0,X1=-.30,.30;NR,NA=74,96;ys=hem-.012+(Y1-.004-hem+.012)*np.linspace(0,1,NR)**.86;ang=np.arange(NA)/NA*2*np.pi;Rr=np.zeros((NR,NA))
for i,y in enumerate(ys):
    wd=.013
    while (np.abs(cl[:,1]-y)<wd).sum()<14: wd*=1.3
    m=cl[np.abs(cl[:,1]-y)<wd];q=m[:,[0,2]];h=q[ConvexHull(q).vertices]
    for j,t in enumerate(ang):
        d=np.array([np.sin(t),np.cos(t)]);best=0
        for e in range(len(h)):
            p,r=h[e],h[(e+1)%len(h)]-h[e];den=d[0]*r[1]-d[1]*r[0]
            if abs(den)<1e-12: continue
            tt=(p[0]*r[1]-p[1]*r[0])/den;uu=(p[0]*d[1]-p[1]*d[0])/den
            if tt>0 and -1e-9<=uu<=1+1e-9: best=max(best,tt)
        Rr[i,j]=best
Rs=gaussian_filter1d(gaussian_filter1d(Rr,1.6,axis=1,mode='wrap'),1.5,axis=0,mode='nearest');Rs=np.maximum(Rs,Rr)+.011+.012*np.clip((hipY+.10-ys)/.18,0,1)[:,None];Rs=gaussian_filter1d(gaussian_filter1d(Rs,1.1,axis=1,mode='wrap'),1.0,axis=0,mode='nearest')
Q=np.stack([Rs*np.sin(ang),np.repeat(ys[:,None],NA,1),Rs*np.cos(ang)],2).reshape(-1,3);n=len(Q);d,i=cKDTree(cl).query(Q,k=12);g=1/(d+.01);ww=(cw[i]*g[...,None]).sum(1)/g.sum(1)[:,None]
am=ww[:,AR].copy();ww[:,AR]*=.35
for s_ in('Left','Right'): ww[:,sh.index(s_+'Shoulder')]+=am[:,[k for k,i in enumerate(AR) if sh[i].startswith(s_)]].sum(1)*.65
for s_ in('Left','Right'): j=sh.index(s_+'UpLeg');ww[:,0]+=ww[:,j]*.45;ww[:,j]*=.55
ww/=ww.sum(1,keepdims=True);g=ww.reshape(NR,NA,-1);g=gaussian_filter1d(gaussian_filter1d(g,2.2,axis=1,mode='wrap'),1.8,axis=0,mode='nearest');ww=g.reshape(n,-1)
uvF=np.stack([(Q[:,0]-X0)/(X1-X0)*.5,(Q[:,1]-Y0)/(Y1-Y0)],1);vuv=np.concatenate([uvF,uvF+[.5,0]]);vT=[]
for i in range(NR-1):
    for j in range(NA):
        c=(j+.5)/NA*2*np.pi;o=0 if np.cos(c)>0 else n;f=[i*NA+j,i*NA+(j+1)%NA,(i+1)*NA+(j+1)%NA,(i+1)*NA+j];vT.append((f,[x+o for x in f]))
vest=(Q,vuv,ww,vT);print('vest half width',Rs.max(0)[[24,0,48]])
# body that can be seen: no body under clothes
skinf=[(list(a),list(b)) for a,b in body if not any(hide[list(a)])]
# ---- cut hair under the helmet
hc=P0[sh.index('Head')]
top=V[ub,1].max()
hP,hu,hw,hT=hair;hT=[t for t in hT if max(hP[t[0],1])<top-.062 and min(hP[t[0],1])>1.75-.170]
hair=(hP,hu,hw,hT);print('hair faces',len(hT),'top',top,'eyes y',eye[0][:,1].mean())
# ---- one list of corners per material
def weld(P,uv,w,T,sub=0):
    key={};pi=[];ui=[];tri=[]
    for a,b in T:
        q=[]
        for x,y in zip(a,b):
            k=(x,y)
            if k not in key: key[k]=len(pi);pi.append(x);ui.append(y)
            q.append(key[k])
        tri+=[q[0],q[1],q[2]]
        if len(q)==4: tri+=[q[0],q[2],q[3]]
    pi=np.array(pi);T3=np.array([t[:3] for t,_ in [(a,b) for a,b in T]]+[[t[0],t[2],t[3]] for t,_ in T if len(t)==4]);N=np.zeros_like(P);c=np.cross(P[T3[:,1]]-P[T3[:,0]],P[T3[:,2]]-P[T3[:,0]])
    for i in range(3): np.add.at(N,T3[:,i],c)
    N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-12)
    return P[pi],N[pi],uv[np.array(ui)],w[pi],np.array(tri)
mats={'skin':weld(V,vt,WM,skinf),'eye':weld(*eye),'brow':weld(*brow),'hair':weld(*hair),'suit':weld(*suit),'shoe':weld(*shoe),'vest':weld(*vest)}
for k,(a,b,c,d,t) in mats.items(): print(k,len(a),len(t)//3)
# ---- pictures
T=H+'skins/';im=lambda p,s=512:Image.open(p).convert('RGB').resize((s,s),Image.LANCZOS)
li=np.asarray(im(T+'middleage_caucasian_male/textures/middleage_lightskinned_male_diffuse.png'),float);dk=np.asarray(im(T+'young_african_male/textures/young_darkskinned_male_diffuse.png'),float)
mix=(li/255)**.60*(dk/255)**.40*255*np.array([1.04,1.02,.99]);lum=dk.mean(2);hm=np.clip((62-lum)/26,0,1);hm[:, :320]=0;hm=np.asarray(Image.fromarray((hm*255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.2)),float)/255
mix=mix*(1-hm[...,None])+hm[...,None]*np.array([26,21,19]);skin=Image.fromarray(np.clip(mix,0,255).astype('uint8')).resize((1024,1024),Image.BICUBIC).filter(ImageFilter.UnsharpMask(2.2,90,1))
b=H+'proxies/clothes/male_worksuit01/textures/male_worksuit01_';df=Image.open(b+'diffuse.png').convert('RGBA');ao=np.asarray(Image.open(b+'ao.png').convert('L'),float)/255
d=np.asarray(df.convert('RGB'),float);sat=(d.max(2)-d.min(2))/255;blue=np.clip((sat-.12)/.12,0,1)[...,None]
nav=(d*.45+d.mean(2,keepdims=True)*.55)*np.array([.33,.38,.47]);grey=np.array([176,181,184])*np.ones_like(d)*(.55+.45*np.asarray(Image.fromarray(d.mean(2).astype('uint8')).filter(ImageFilter.GaussianBlur(3)),float)[...,None]/255)
nz=np.asarray(Image.fromarray((rng.random((512,512))*255).astype('uint8')).resize((1024,1024)),float)/255-.5
sd=(nav*blue+grey*(1-blue))*(.35+.65*np.where(ao>0,ao,1))[...,None]
nmap=np.asarray(Image.open(b+'normal.png').convert('RGB').resize((512,512)),float);fold=1+.8*((nmap[...,0]-128)/128*.9+(nmap[...,1]-128)/128*.9);sd=sd*np.clip(fold,.6,1.4)[...,None]
suitT=np.asarray(Image.fromarray(np.clip(sd,0,255).astype('uint8')).resize((1024,1024),Image.BICUBIC),float)*(1+nz[...,None]*.10)
# vest picture 1024 x 1024: left half front, right half back
sz=1024;ve=Image.new('RGBA',(sz*2,sz*2),(0,0,0,0));dr=ImageDraw.Draw(ve);px=lambda x,back:((x-X0)/(X1-X0)*.5+(.5 if back else 0))*sz*2;py=lambda y:(1-(y-Y0)/(Y1-Y0))*sz*2
sho=P0[sh.index('LeftArm')];hx=sho[0]-.040;
def shape(back):
    o=[]
    top=Y1+.01;nk=.092
    o+=[(-.31,hem),(.31,hem),(.31,sho[1]-.165),(hx+.05,sho[1]-.150),(hx+.012,sho[1]-.10)]
    o+=[(hx-.012,sho[1]-.05),(hx-.012,sho[1]+.02),(hx+.004,top),(nk,top)]
    if back: o+=[(nk-.005,neckY+.012),(.04,neckY-.012),(-.04,neckY-.012),(-nk+.005,neckY+.012)]
    else: o+=[(nk-.004,neckY-.0),(.012,neckY-.20),(-.012,neckY-.20),(-nk+.004,neckY)]
    o+=[(-nk,top),(-hx-.004,top),(-hx+.012,sho[1]+.02),(-hx+.012,sho[1]-.05),(-hx-.012,sho[1]-.10),(-hx-.05,sho[1]-.150),(-.31,sho[1]-.165)]
    return [(px(x,back),py(y)) for x,y in o]
for bk in(False,True):
    q=shape(bk);dr.polygon(q,fill=(238,104,22,255));
    lay=Image.new('RGBA',ve.size,(0,0,0,0));d2=ImageDraw.Draw(lay);tape=(214,218,220,255);lime=(222,232,60,255)
    for yy in(hem+.075,hem+.235): d2.rectangle([px(-.31,bk),py(yy+.034),px(.31,bk),py(yy-.034)],fill=lime);d2.rectangle([px(-.31,bk),py(yy+.024),px(.31,bk),py(yy-.024)],fill=tape)
    for s in(-1,1):
        a,c=sorted((s*.088,s*.156));d2.rectangle([px(a,bk),py(Y1+.02),px(c,bk),py(hem+.269)],fill=lime);a,c=sorted((s*.098,s*.146));d2.rectangle([px(a,bk),py(Y1+.02),px(c,bk),py(hem+.255)],fill=tape)
    al=np.asarray(ve)[...,3].copy();half=np.zeros_like(al);half[:,(sz if bk else 0):(2*sz if bk else sz)]=1;la=np.asarray(lay).copy();la[...,3]=np.where((al>0)&(half>0),la[...,3],0);ve=Image.alpha_composite(ve,Image.fromarray(la));dr=ImageDraw.Draw(ve);dr.line(q+[q[0]],fill=(150,62,12,255),width=9)
    if not bk:
        dr.line([(px(0,0),py(neckY-.2)),(px(0,0),py(hem))],fill=(60,44,34,255),width=9);dr.line([(px(.008,0),py(neckY-.2)),(px(.008,0),py(hem))],fill=(170,70,14,255),width=3)
        dr.rectangle([px(.075,0),py(hem+.225-.0),px(.19,0),py(hem+.113)],outline=(160,66,14,255),width=5)
v=np.asarray(ve,float).copy();yy,xx=np.mgrid[0:2*sz,0:2*sz];mesh=1-.13*(((xx//5)+(yy//5))%2);orange=(v[...,0]>200)&(v[...,2]<90)&(v[...,1]<130);v[...,:3]*=np.where(orange,mesh,1)[...,None]
cr=np.asarray(Image.fromarray((rng.random((26,26))*255).astype('uint8')).resize((2*sz,2*sz),Image.BICUBIC),float)/255-.5;v[...,:3]*=(1+.20*cr)[...,None]
al=v[...,3];rgb=v[...,:3].copy();rgb[al==0]=(225,98,20);vestT=Image.fromarray(np.dstack([np.clip(rgb,0,255),al]).astype('uint8')).resize((1024,1024),Image.LANCZOS)
hairI=Image.open(H+'proxies/hair/short04/textures/short04_diffuse.png').convert('RGBA').resize((512,512));h=np.asarray(hairI,float).copy();g=h[...,:3].mean(2,keepdims=True);h[...,:3]=np.clip(g*.28,0,60)+np.array([10,8,7]);hairI=Image.fromarray(h.astype('uint8'))
br=np.asarray(Image.open(H+'proxies/eyebrows/eyebrow001/textures/eyebrow001.png').convert('RGBA').resize((256,256)),float).copy();br[...,:3]=[38,29,24];br[...,3]*=.8;browI=Image.fromarray(br.astype('uint8'))
eyeI=Image.open(H+'proxies/eyes/Low-Poly/textures/brown_eye.png').convert('RGB').resize((256,256));shoeI=Image.open(H+'proxies/clothes/shoes03/textures/shoes03_diffuse.png').convert('RGB').resize((512,512));sa=np.asarray(shoeI,float);shoeI=Image.fromarray(np.clip(sa*1.25+10,0,255).astype('uint8'))
pics={'skin':(skin,0),'suit':(Image.fromarray(np.clip(suitT,0,255).astype('uint8')),0),'vest':(vestT,1),'hair':(hairI,1),'brow':(browI,1),'eye':(eyeI,0),'shoe':(shoeI,0)}
pics['hat']=(Image.new('RGB',(8,8),(246,190,8)),0)
va=np.asarray(vestT)[...,3]>128
def under(p,m=.012):
    ok=p[1]>hem+.055
    for dx,dy in((0,0),(m,0),(-m,0),(0,m),(0,-m)):
        u=(p[0]+dx-X0)/(X1-X0)*.5+(0 if p[2]>0 else .5);v=1-(p[1]+dy-Y0)/(Y1-Y0)
        ok&=0<=v<1 and 0<=u<1 and va[int(v*1024),int(u*1024)]
    return ok
sP,sU,sW,sT=suit;arms=sW[:,ix('LeftArm','RightArm')].sum(1);cov=np.array([arms[i]<.62 and abs(sP[i][0])<.2 and under(sP[i]) for i in range(len(sP))]);n0=len(sT);sT=[t for t in sT if not all(cov[t[0]])];print('clothes under the vest',n0-len(sT));mats['suit']=weld(sP,sU,sW,sT)
rough={'hat':.46,'skin':.52,'suit':.86,'vest':.7,'hair':.6,'brow':.8,'eye':.12,'shoe':.42}
from grip import *
# helmet: shell with three ribs, brim longer in front, chin strap; one bone (head)
hd=V[ub];hd=hd[(hd[:,1]>eye[0][:,1].mean()+.02)];c0=(hd.min(0)+hd.max(0))/2;hw=(hd[:,0].max()-hd[:,0].min())/2;hz=(hd[:,2].max()-hd[:,2].min())/2;cy=eye[0][:,1].mean()+.047;print('head half',hw,hz,c0,cy)
rx,rz,ry=hw+.019,hz+.021,1.75-cy+.030
def shell():
    P=[];Tq=[];A,B=72,20
    for v in range(B+1):
        for u in range(A):
            a=u/A*2*np.pi;th=v/B*np.pi/2;s,c=np.sin(a),np.cos(a);x=s*np.sin(th);rib=1+.022*sum(np.exp(-((x-o)/.055)**2) for o in(0,.30,-.30))*np.clip((np.cos(th)+.05)*2.2,0,1);k=np.sin(th)**.93
            P.append([c0[0]+s*k*rx*rib,cy+np.cos(th)**.93*ry*rib,c0[2]+c*k*rz*rib])
    for v in range(B):
        for u in range(A): Tq.append([v*A+u,(v+1)*A+u,(v+1)*A+(u+1)%A,v*A+(u+1)%A])
    o=len(P);prof=[(0,0),(.35,.0015),(.8,-.001),(1,-.005),(.8,-.0055),(0,-.006)]
    for r,dy in prof:
        for u in range(A):
            a=u/A*2*np.pi;s,c=np.sin(a),np.cos(a);out=.009+.046*max(0,c*.5+.5)**2.6;P.append([c0[0]+s*(rx+r*out),cy+dy-.010*r*max(0,c)**2,c0[2]+c*(rz+r*out)])
    for v in range(len(prof)-1):
        for u in range(A): Tq.append([o+v*A+u,o+(v+1)*A+u,o+(v+1)*A+(u+1)%A,o+v*A+(u+1)%A])
    return np.array(P),Tq
hp,hq=shell();hw4=np.zeros((len(hp),len(sh)));hw4[:,sh.index('Head')]=1;mats['hat']=weld(hp,np.zeros((1,2)),hw4,[(q,[0]*4) for q in hq])
AT,TP=tpose(sh,par,P0,P1)
sm=mats['skin'];gx,GD,gp,gv=grip(sh,par,AT,TP,P0,sm[0],sm[3],sm[4],keep='grip.json')
loc={n:(GD[par[i]].T@GD[i]).ravel().round(5).tolist() for i,n in enumerate(sh) if n.startswith('LeftHand') and n!='LeftHand'}
D0=np.array([np.eye(3)]*len(sh));low=min(skin(mats['shoe'][0],mats['shoe'][3],AT,P0,D0,TP)[:,1].min(),9);TP=TP-[0,low,0];print('sole',low,'hips',TP[0])
# ---- write: numbers in one block, pictures as webp
out=[];off=0;info=[]
def put(a):
    global off
    b=a.tobytes();b+=b'\0'*(-len(b)%4);out.append(b);o=off;off+=len(b);return o
for k,(p,nn,uv,w,t) in mats.items():
    j=np.argsort(-w,1)[:,:4];wt=np.take_along_axis(w,j,1);wt/=wt.sum(1,keepdims=True);wi=np.round(wt*255).astype(int);wi[:,0]+=255-wi.sum(1);j=np.where(wi>0,j,0)
    buf=io.BytesIO();im_,a=pics[k];im_.save(buf,'WEBP',quality=88,method=6)
    info.append({'id':k,'n':len(p),'t':len(t),'p':put(np.round(p*10000).astype('<i2')),'no':put(np.round(nn*127).astype('i1')),'uv':put(np.round(np.clip(uv,-1,2)*16000).astype('<i2')),'j':put(j.astype('u1')),'w':put(wi.astype('u1')),'i':put(t.astype('<u2')),'a':a,'r':rough[k],'pic':'data:image/webp;base64,'+base64.b64encode(buf.getvalue()).decode()});print(k,'picture',len(buf.getvalue()))
data={'names':sh,'par':par,'pos':np.round(P0,5).tolist(),'T':np.round(TP,5).tolist(),'A':np.round(AT,6).reshape(-1,9).tolist(),'grip':loc,'bar':np.round(gx[:2],5).tolist(),'parts':info,'bin':base64.b64encode(b''.join(out)).decode()}
s=json.dumps(data,separators=(',',':'));dst=sys.argv[1];open(dst,'w').write("/* Operator of the running IAD: body, clothes and pictures from MakeHuman (CC0, makehumancommunity.org), changed; the safety vest is made for this project. Made by operator/make-operator.py. */\nwindow.IAD_OPERATOR="+s+";\n");print('file',len(s))
