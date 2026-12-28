"""T pose of the bones and the grip on the handle: a rod of 39 mm along the knuckles. The angles of the fingers are searched so that the skin touches the rod but does not go into it."""
import numpy as np
from scipy.optimize import minimize
from scipy.spatial.transform import Rotation as Ro
R_BAR=.0196
def frame(d,ref):
    x=d/np.linalg.norm(d);z=ref-x*(ref@x);z/=np.linalg.norm(z);return np.stack([x,np.cross(z,x),z],1)
def tpose(sh,par,P0,P1):
    ix={n:i for i,n in enumerate(sh)};A=np.array([np.eye(3)]*len(sh));Zf=np.array([0,0,1.])
    for s,q in(('Left',1),('Right',-1)):
        X=np.array([q,0,0.]);p=lambda n:P0[ix[s+n]]
        up=p('ForeArm')-p('Arm');fo=p('Hand')-p('ForeArm');tgt=frame(X,Zf);bend=fo/np.linalg.norm(fo)-up/np.linalg.norm(up)
        A[ix[s+'Arm']]=tgt@frame(up,bend).T
        hd=p('HandMiddle1')-p('Hand');kn=p('HandIndex1')-p('HandPinky1');Ah=tgt@frame(hd,kn).T;A[ix[s+'Hand']]=Ah
        # the forearm takes half of the twist between elbow and hand
        r0=-up-fo*(-up@fo)/(fo@fo);fu=frame(fo,bend+fo/np.linalg.norm(fo)*0+up/np.linalg.norm(up)*-.0);k=kn-fo*(kn@fo)/(fo@fo);a=fu[:,2];b=k/np.linalg.norm(k);A[ix[s+'ForeArm']]=tgt@frame(fo,a+b).T
        print(s,'twist elbow to hand, degrees',np.degrees(np.arccos(np.clip(a@b,-1,1))))
        for f in('Index','Middle','Ring','Pinky'):
            for j in(1,2,3):
                n=ix[s+f'Hand{f}{j}'];e=P0[ix[s+f'Hand{f}{j+1}']] if j<3 else P1[n];A[n]=tgt@frame(e-P0[n],kn).T
        for j in(1,2,3): A[ix[s+f'HandThumb{j}']]=Ah
        dn=lambda v:np.stack([np.cross(-v/np.linalg.norm(v)*-1,Zf),v/np.linalg.norm(v),Zf],1)
        def lf(v,fw):
            y=-v/np.linalg.norm(v);z=fw-y*(fw@y);z/=np.linalg.norm(z);return np.stack([np.cross(y,z),y,z],1)
        ft=p('ToeBase')-p('Foot');fw=np.array([ft[0],0,ft[2]]);fw/=np.linalg.norm(fw);tg=np.eye(3)
        A[ix[s+'UpLeg']]=tg@lf(p('Leg')-p('UpLeg'),(fw+2*Zf)/3).T;A[ix[s+'Leg']]=tg@lf(p('Foot')-p('Leg'),(2*fw+Zf)/3).T
        F=np.stack([np.cross([0,1,0],fw),[0,1,0],fw],1);A[ix[s+'Foot']]=F.T;A[ix[s+'ToeBase']]=F.T
    T=np.zeros_like(P0)
    for i,pa in enumerate(par): T[i]=P0[i]*[0,1,1] if pa<0 else T[pa]+A[pa]@(P0[i]-P0[pa])
    return A,T
def skin(P,w,A,P0,D,p):
    M=np.einsum('bij,bjk->bik',D,A);t=p-np.einsum('bij,bj->bi',M,P0);return np.einsum('vb,bij,vj->vi',w,M,P)+w@t
FN=('Index','Middle','Ring','Pinky')
def grip(sh,par,A,T,P0,P,w,tri,keep=None):
    """left hand. Hand frame of the T pose: fingers +X, index side +Z, palm -Y. Rod along Z."""
    ix={n:i for i,n in enumerate(sh)};H=ix['LeftHand'];hb=[i for i,n in enumerate(sh) if n.startswith('LeftHand')];use=w[:,hb].sum(1)>.5
    Pv=P[use];wv=w[use];dom=np.array([sh[i] for i in wv.argmax(1)]);o=T[H]
    def fk(x):
        D=np.array([np.eye(3)]*len(sh));p=T.copy();q=x[2:]
        for k,f in enumerate(FN):
            sp=q[k*4]
            for j in range(3):
                b=ix[f'LeftHand{f}{j+1}'];D[b]=D[par[b]]@Ro.from_euler('YZ' if j==0 else 'Z',[sp,-q[k*4+1]] if j==0 else -q[k*4+1+j]).as_matrix()
        b=ix['LeftHandThumb1'];D[b]=Ro.from_rotvec(q[16:19]).as_matrix()
        ax=thA
        for j in(1,2): b=ix[f'LeftHandThumb{j+1}'];D[b]=D[par[b]]@Ro.from_rotvec(ax*q[18+j]).as_matrix()
        for b in hb:
            if b!=H:p[b]=p[par[b]]+D[par[b]]@(T[b]-T[par[b]])
        return D,p
    # axis the thumb bends about: across the thumb, seen from its nail
    t1,t2,t3=[T[ix[f'LeftHandThumb{j}']] for j in(1,2,3)];d=t3-t2;d/=np.linalg.norm(d);thA=np.cross(d,[0,-1,0]);thA/=np.linalg.norm(thA)
    fid=np.array([next((k for k,f in enumerate(FN+('Thumb',)) if f in n),5) for n in dom]);seg=np.array([int(n[-1]) if n[-1].isdigit() else 0 for n in dom])
    def dist(x):
        D,p=fk(x);v=skin(Pv,wv,A,P0,D,p)-o;return np.hypot(v[:,0]-x[0],v[:,1]-x[1])-R_BAR,v
    lim=lambda a,lo,hi:np.maximum(0,lo-a)**2+np.maximum(0,a-hi)**2
    def loss(x):
        d,v=dist(x);e=4000*np.sum(np.minimum(0,d+.0008)**2)
        for k in range(5):
            for s in(1,2,3):
                m=(fid==k)&(seg==s)
                if m.any(): e+=(1200 if k<4 else 900)*np.sort(np.maximum(d[m],-.001))[:6].mean()**2
        m=(fid==5);e+=1500*np.sort(np.maximum(d[m],-.001))[:20].mean()**2
        q=x[2:]
        for k in range(4):
            a=q[k*4+1:k*4+4];e+=lim(a[0],.3,1.45)*2+lim(a[1],.5,1.75)*2+lim(a[2],.2,1.15)*2+.03*(a[1]-1.35*a[2]-.25)**2+.3*(q[k*4]-(.05,.0,-.04,-.09)[k])**2
        for k in range(3): e+=.12*np.sum((q[k*4+1:k*4+4]-q[k*4+5:k*4+8])**2)
        # thumb: under the rod, tip towards the first joints of the index finger
        th=v[(fid==4)&(seg==3)].mean(0);ang=np.arctan2(th[1]-x[1],th[0]-x[0]);e+=.10*(ang-np.radians(-62))**2+6*(th[2]-(T[ix['LeftHandIndex1']]-o)[2]-.004)**2*20
        e+=.02*np.sum(q[16:19]**2)+lim(q[19],0,.8)+lim(q[20],0,1.0);return e
    import os,json
    known=keep and os.path.exists(keep)
    x0=np.array([.082,-.040]+[.05,.9,1.2,.7,0,.9,1.2,.7,-.04,.9,1.2,.7,-.09,.95,1.2,.7]+[0,0,0,.3,.4]);best=None
    for th in[] if known else([0,0,0],[.7,0,0],[.9,.5,0],[.6,-.6,-.3],[1.2,.3,-.4]):
        x=x0.copy();x[18:21]=th;r=minimize(loss,x,method='Powell',options=dict(maxiter=14,xtol=1e-4,ftol=1e-7));r=minimize(loss,r.x,method='L-BFGS-B',options=dict(maxiter=120))
        if best is None or r.fun<best.fun:best=r
        print('  search',np.round(r.fun,5))
    x=np.array(json.load(open(keep))) if known else best.x
    if keep and not known: json.dump(list(x),open(keep,'w'))
    d,v=dist(x);print('deepest skin in the rod, mm',round(d.min()*1000,2),'points deeper than 1 mm',int((d<-.001).sum()),'of',len(d));print({f:[round(float(d[(fid==k)&(seg==s)].min()*1000),1) for s in(1,2,3) if ((fid==k)&(seg==s)).any()] for k,f in enumerate(FN+('Thumb','palm'))},'palm',round(float(d[fid==5].min()*1000),1));print(np.round(x,3))
    D,p=fk(x);return x,D,p,v
