# native.py in.png out.png ROWS COLS CELL [--ncol N] [--maxh H] [--pitch P]
# Like slice_sheet.py, but reads each sprite at the image generator's OWN pixel grid:
# the pitch (source pixels per art pixel) and phase are found from colour edges (Fourier score),
# so faces and 1px outlines survive instead of being resampled across grid lines.
import sys, numpy as np
from PIL import Image
from collections import deque
a=sys.argv; src,dst=a[1],a[2]; R,C,CELL=map(int,a[3:6])
opt=lambda k,d,t=float: t(a[a.index(k)+1]) if k in a else d
ncol=opt('--ncol',20,int); MAXH=opt('--maxh',CELL-2,int); FP=opt('--pitch',0.0)
im=Image.open(src).convert('RGBA'); A=np.asarray(im).astype(np.int32); h,w=A.shape[:2]
bg=A[0,0,:3]
if A[:,:,3].min()<128: fgm=A[:,:,3]>=128
else:
    near=np.abs(A[:,:,:3]-bg).sum(2)<60; vis=np.zeros((h,w),bool); q=deque()
    for x in range(w):
        for y in (0,h-1):
            if near[y,x] and not vis[y,x]: vis[y,x]=1; q.append((y,x))
    for y in range(h):
        for x in (0,w-1):
            if near[y,x] and not vis[y,x]: vis[y,x]=1; q.append((y,x))
    while q:
        y,x=q.popleft()
        for dy,dx in ((1,0),(-1,0),(0,1),(0,-1)):
            ny,nx=y+dy,x+dx
            if 0<=ny<h and 0<=nx<w and near[ny,nx] and not vis[ny,nx]: vis[ny,nx]=1; q.append((ny,nx))
    fgm=~vis
S=8; gh,gw=(h+S-1)//S,(w+S-1)//S
pad=np.zeros((gh*S,gw*S),bool); pad[:h,:w]=fgm; cg=pad.reshape(gh,S,gw,S).any((1,3))
dg=cg.copy(); dg[1:]|=cg[:-1]; dg[:-1]|=cg[1:]; dg[:,1:]|=cg[:,:-1]; dg[:,:-1]|=cg[:,1:]
lab=np.zeros((gh,gw),int); n=0; boxes=[]
for sy in range(gh):
    for sx in range(gw):
        if dg[sy,sx] and not lab[sy,sx]:
            n+=1; q=deque([(sy,sx)]); lab[sy,sx]=n; ys=[];xs=[];cnt=0
            while q:
                y,x=q.popleft(); ys.append(y); xs.append(x); cnt+=cg[y,x]
                for dy,dx in ((1,0),(-1,0),(0,1),(0,-1)):
                    ny,nx=y+dy,x+dx
                    if 0<=ny<gh and 0<=nx<gw and dg[ny,nx] and not lab[ny,nx]: lab[ny,nx]=n; q.append((ny,nx))
            if cnt*S*S>2000:
                y0,y1,x0,x1=min(ys)*S,(max(ys)+1)*S,min(xs)*S,(max(xs)+1)*S
                m=fgm[y0:y1,x0:x1]; yy=np.where(m.any(1))[0]; xx=np.where(m.any(0))[0]
                boxes.append([y0+yy[0],x0+xx[0],y0+yy[-1]+1,x0+xx[-1]+1,cnt])
boxes.sort(key=lambda b:-b[4]); boxes=boxes[:R*C]
if len(boxes)<R*C: print('WARN found',len(boxes))
boxes.sort(key=lambda b:(b[0]+b[2])/2)
rows=[sorted(boxes[r*C:(r+1)*C],key=lambda b:b[1]) for r in range(R)]

def edges(sub,m,axis):
    # strength of colour change between neighbouring source pixels, summed along the other axis
    d=np.abs(np.diff(sub[:,:,:3],axis=axis)).sum(2)
    mm=(m[:,1:]|m[:,:-1]) if axis==1 else (m[1:]|m[:-1])
    e=((d>48)&mm).sum(0 if axis==1 else 1).astype(float)
    return e
def score(e,p):
    x=np.arange(len(e))+1.0   # edge between x-1 and x sits at x
    z=(e*np.exp(2j*np.pi*x/p)).sum(); return abs(z)/max(e.sum(),1), (np.angle(z)/(2*np.pi)*p)%p
def best_pitch(e):
    ps=np.arange(5.0,16.0,0.02); sc=np.array([score(e,p)[0] for p in ps])
    top=sc.max(); cand=ps[sc>=top*0.92]; return cand.max(), top
# pitch: one spectrum summed over every sprite and both axes (phase may differ per sprite)
sig=[]
for row in rows:
    for (y0,x0,y1,x1,_) in row:
        sub=A[y0:y1,x0:x1]; m=fgm[y0:y1,x0:x1]
        for ax in (1,0): sig.append(edges(sub,m,ax))
ps=np.arange(5.0,16.0,0.02)
spec=np.array([sum(score(e,p_)[0]*e.sum() for e in sig)/max(sum(e.sum() for e in sig),1) for p_ in ps])
top=spec.max(); cand=ps[spec>=top*0.93]
# harmonic guard: p/2 scores like p, so prefer the largest candidate
P=FP or float(cand.max())
print('pitch %.2f (score %.2f)'%(P,top))
def cuts(e,L,P):
    # dynamic programming: cut positions on strong colour edges, spacing close to P
    lo,hi=max(2,int(P*0.7)),int(np.ceil(P*1.35))
    ee=np.zeros(L+1); ee[1:len(e)+1]=e; ee=ee/max(ee.max(),1)
    sm=ee.copy(); sm[1:]=np.maximum(sm[1:],ee[:-1]*.6)  # transitions are often 2px wide
    best=np.full(L+1,-1e9); prev=np.zeros(L+1,int)
    for x in range(0,hi+1): best[x]=sm[x]-0.02*abs(x-P/2)   # first cut may fall anywhere in the first cell
    for x in range(1,L+1):
        for s_ in range(lo,hi+1):
            y=x-s_
            if y<0: break
            v=best[y]+sm[x]-0.04*(s_-P)**2
            if v>best[x]: best[x]=v; prev[x]=y
    x=int(np.argmax(best[L-hi:L+1]))+L-hi; out=[x]
    while x>0 and prev[x]>0 and prev[x]<x: x=prev[x]; out.append(x)
    out.append(0); out=sorted(set(out))
    if out[-1]<L: out.append(L)
    return out
def sample(P):
    sprites=[]
    for row in rows:
        out_row=[]
        for (y0,x0,y1,x1,_) in row:
            y0-=3;x0-=3;y1+=3;x1+=3
            sub=A[y0:y1,x0:x1].copy(); m=fgm[y0:y1,x0:x1]; sub[~m]=0
            cx=cuts(edges(sub,m,1),sub.shape[1],P); cy=cuts(edges(sub,m,0),sub.shape[0],P)
            o=np.zeros((len(cy)-1,len(cx)-1,4),np.uint8)
            for j in range(len(cy)-1):
                for i in range(len(cx)-1):
                    a0,a1=cy[j],cy[j+1]; b0,b1=cx[i],cx[i+1]
                    if a1-a0<3 or b1-b0<3: continue
                    ya,yb=a0+(a1-a0)//4, a1-(a1-a0)//4; xa,xb=b0+(b1-b0)//4, b1-(b1-b0)//4
                    blk=sub[ya:max(yb,ya+1),xa:max(xb,xa+1)].reshape(-1,4); mm=m[ya:max(yb,ya+1),xa:max(xb,xa+1)].reshape(-1)
                    if mm.mean()<.5: continue
                    blk=blk[mm]; q=blk[:,:3]>>3; key=(q[:,0]<<10)|(q[:,1]<<5)|q[:,2]
                    v,cn=np.unique(key,return_counts=True); o[j,i,:3]=blk[key==v[cn.argmax()]][:,:3].mean(0); o[j,i,3]=255
            # drop degenerate (too thin) rows/cols that stayed empty inside the sprite
            keepr=[j for j in range(o.shape[0]) if cy[j+1]-cy[j]>=3]; keepc=[i for i in range(o.shape[1]) if cx[i+1]-cx[i]>=3]
            o=o[keepr][:,keepc]
            ys=np.where(o[:,:,3].any(1))[0]; xs=np.where(o[:,:,3].any(0))[0]
            o=o[ys[0]:ys[-1]+1, xs[0]:xs[-1]+1]; out_row.append(o)
        sprites.append(out_row)
    return sprites
sprites=sample(P)
for _ in range(4):
    hmax=max(s_.shape[0] for r in sprites for s_ in r); wmax=max(s_.shape[1] for r in sprites for s_ in r)
    kk=max(hmax/MAXH,wmax/CELL)
    if kk<=1: break
    P=P*kk*1.01; print('too big (%dx%d), resampling at pitch %.2f'%(wmax,hmax,P)); sprites=sample(P)
hmax=max(s.shape[0] for r in sprites for s in r); wmax=max(s.shape[1] for r in sprites for s in r)
print('native sprite size up to %dx%d'%(wmax,hmax))
k=max(1.0,hmax/MAXH,wmax/CELL)
out=Image.new('RGBA',(C*CELL,R*CELL),(0,0,0,0))
for r,row in enumerate(sprites):
    for c,o in enumerate(row):
        spr=Image.fromarray(o,'RGBA')
        if k>1: spr=spr.resize((max(1,round(o.shape[1]/k)),max(1,round(o.shape[0]/k))),Image.NEAREST)
        out.paste(spr,(c*CELL+(CELL-spr.width)//2, r*CELL+CELL-spr.height-1),spr)
if k>1: print('WARN downscaled by %.2f'%k)
rgb=out.convert('RGB'); al=out.split()[3]
pq=rgb.quantize(colors=ncol,method=Image.Quantize.FASTOCTREE,kmeans=4,dither=Image.Dither.NONE).convert('RGB')
res=Image.merge('RGBA',(*pq.split(),al)); d=np.asarray(res).copy(); d[d[:,:,3]==0]=0
Image.fromarray(d).save(dst); print('ok',dst)
