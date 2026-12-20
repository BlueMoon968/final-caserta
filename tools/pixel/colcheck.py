# colcheck.py map.png solid.png out.png [k]  -> art with red tint on solid tiles + grid
import sys, numpy as np
from PIL import Image, ImageDraw
art=Image.open(sys.argv[1]).convert('RGBA'); sol=Image.open(sys.argv[2]).convert('RGB'); k=int(sys.argv[4]) if len(sys.argv)>4 else 2
w,h=sol.size; ov=Image.new('RGBA',art.size,(0,0,0,0)); d=ImageDraw.Draw(ov)
S=np.asarray(sol)
for y in range(h):
    for x in range(w):
        if S[y,x,0]>128: d.rectangle([x*16,y*16,x*16+15,y*16+15],fill=(255,0,0,80))
art.alpha_composite(ov); big=art.resize((art.width*k,art.height*k),Image.NEAREST); d=ImageDraw.Draw(big)
for x in range(w+1): d.line([(x*16*k,0),(x*16*k,big.height)],fill=(255,255,0,90))
for y in range(h+1): d.line([(0,y*16*k),(big.width,y*16*k)],fill=(255,255,0,90))
for x in range(0,w,5): d.text((x*16*k+2,2),str(x),fill=(255,255,0))
for y in range(0,h,5): d.text((2,y*16*k+2),str(y),fill=(255,255,0))
big.save(sys.argv[3])
