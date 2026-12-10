#!/usr/bin/env python3
"""Original motion-composite cinematics for the six campaign prologue scenes.
Uses only checked-in game art and generated geometric lighting/score. No network assets."""
import argparse, io, math, random, subprocess, tempfile, wave
from array import array
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter
import cairosvg

ROOT=Path(__file__).resolve().parents[1]
PLAY=ROOT/"play"
W,H,FPS,DURATION=960,540,24,7
L=Image.Resampling.LANCZOS
TAU=2*math.pi

def clamp(x): return max(0,min(1,x))
def smooth(x): x=clamp(x); return x*x*(3-2*x)
def load(name): return Image.open(PLAY/name).convert("RGBA")
def crop_atlas(im,cols,rows,col,row):
    x,y=im.width/cols,im.height/rows
    return im.crop((round(col*x),round(row*y),round((col+1)*x),round((row+1)*y)))
def cover(im,zoom=1,px=.5,py=.5):
    scale=max(W/im.width,H/im.height)*zoom
    ww,hh=max(W,round(im.width*scale)),max(H,round(im.height*scale))
    big=im.resize((ww,hh),L)
    x,y=round((ww-W)*clamp(px)),round((hh-H)*clamp(py))
    return big.crop((x,y,x+W,y+H)).convert("RGB")
def tint(im,color,amount): return Image.blend(im,Image.new("RGB",im.size,color),clamp(amount))
def paste_sprite(im,sp,x,y,size,flip=False,opacity=1):
    h=max(1,round(size)); w=max(1,round(sp.width*h/sp.height))
    sp=sp.resize((w,h),L)
    if flip: sp=sp.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
    if opacity<1:
        sp.putalpha(sp.getchannel("A").point(lambda a:round(a*clamp(opacity))))
    im.paste(sp,(round(x-w/2),round(y-h)),sp)
def glow(im,center,radius,color,intensity=.7):
    x,y=center; r=max(1,round(radius))
    box=(max(0,round(x-r)),max(0,round(y-r)),min(W,round(x+r)),min(H,round(y+r)))
    if box[2]<=box[0] or box[3]<=box[1]: return
    side=max(2,2*r); small=Image.new("L",(64,64))
    d=ImageDraw.Draw(small)
    for k in range(31,-1,-1):
        a=round(180*intensity*(1-k/32)**2)
        d.ellipse((32-k,32-k,32+k,32+k),fill=a)
    mask=small.resize((side,side),Image.Resampling.BILINEAR)
    left,top=round(x-r),round(y-r)
    mask=mask.crop((box[0]-left,box[1]-top,box[2]-left,box[3]-top))
    im.paste(color,box,mask)
def portal(im,cx,cy,rx,ry,t,color,other=None,open_=1):
    op=smooth(open_); rx=max(1,int(rx*op)); ry=max(1,int(ry*op))
    if op<.02:return
    glow(im,(cx,cy),max(rx,ry)*1.7,color,.65)
    bb=(round(cx-rx),round(cy-ry),round(cx+rx),round(cy+ry))
    mask=Image.new("L",(2*rx,2*ry));ImageDraw.Draw(mask).ellipse((0,0,2*rx-1,2*ry-1),fill=230)
    if other is not None:
        pic=other.resize((2*rx,2*ry),L).convert("RGB")
    else:
        pic=Image.new("RGB",(2*rx,2*ry),(13,35,48))
    im.paste(pic,(bb[0],bb[1]),mask)
    d=ImageDraw.Draw(im,"RGBA")
    for i in range(3):
        b=(bb[0]-i*6,bb[1]-i*6,bb[2]+i*6,bb[3]+i*6)
        d.ellipse(b,outline=(*color,210-i*48),width=max(1,3-i))
    for i in range(9):
        a=t*.9+i*TAU/9
        x=cx+(rx+15)*math.cos(a);y=cy+(ry+9)*math.sin(a)
        d.ellipse((x-2.5,y-2.5,x+2.5,y+2.5),fill=(255,230,166,215))
    for i in range(3):
        start=(t*45+i*120)%360
        d.arc((bb[0]-11,bb[1]-9,bb[2]+11,bb[3]+9),start,start+64,fill=(255,238,185,200),width=2)
def sparks(im,t,seed,color,amount=35,region=(0,0,1,1)):
    rng=random.Random(seed);d=ImageDraw.Draw(im,"RGBA")
    x0,y0,x1,y1=region
    for i in range(amount):
        x=(x0+rng.random()*(x1-x0))*W
        base=rng.random();v=rng.uniform(.045,.15)
        y=(y0+((base-t*v)%1)*(y1-y0))*H
        x+=math.sin(t*.8+i)*14
        a=round(35+145*(.5+.5*math.sin(t*2+i)))
        r=rng.choice((1,1.5,2,2.5))
        d.ellipse((x-r,y-r,x+r,y+r),fill=(*color,a))
def beam(im,p1,p2,color,power):
    power=clamp(power)
    d=ImageDraw.Draw(im,"RGBA")
    for w,a in [(17,20),(7,80),(2,220)]:
        d.line((p1,p2),fill=(*color,int(a*power)),width=max(1,round(w*W/960)))
def shadow(im,x,y,r,alpha=100):
    d=ImageDraw.Draw(im,"RGBA");d.ellipse((x-r,y-r*.2,x+r,y+r*.2),fill=(12,24,22,alpha))
def crack(im,t,power):
    d=ImageDraw.Draw(im,"RGBA");power=clamp(power)
    cx,cy=W*.56,H*.15;pts=[(cx,cy)]
    for i in range(1,9):
        pts.append((cx+math.sin(i*2.4)*W*.042,cy+i*H*.074))
    visible=max(2,min(len(pts),int(2+power*8)))
    for width,a in [(22,30),(9,95),(3,240)]:
        d.line(pts[:visible],fill=(183,120,255,a),width=max(1,int(width*W/960)),joint="curve")
    for i in range(2,visible-1):
        x,y=pts[i];sgn=(-1)**i
        d.line([(x,y),(x+sgn*W*.055,y+H*.028),(x+sgn*W*.095,y-H*.011)],fill=(232,192,255,150),width=2)
    glow(im,(cx,cy+H*.23),H*.25,(137,87,229),.38*power)
def wax(im,t,x,y,size):
    d=ImageDraw.Draw(im,"RGBA")
    a=smooth((t-2.2)/1.4)
    if a<=0:return
    r=size*(1.18-.18*a)
    glow(im,(x,y),r*2,(197,151,84),.32*a)
    pts=[(x+math.cos(i*TAU/30)*r*(1+.045*math.sin(i*2.9)),y+math.sin(i*TAU/30)*r*(1+.045*math.sin(i*2.9))) for i in range(30)]
    d.polygon(pts,fill=(25,25,34,int(245*a)))
    d.ellipse((x-r*.8,y-r*.8,x+r*.8,y+r*.8),outline=(180,142,88,int(225*a)),width=3)
    d.polygon([(x,y-r*.59),(x+r*.35,y),(x,y+r*.59),(x-r*.35,y)],outline=(205,165,101,int(235*a)),width=2)
    d.line((x-r*.5,y,x+r*.5,y),fill=(205,165,101,int(235*a)),width=2)
def vignette(im,t,scene):
    d=ImageDraw.Draw(im,"RGBA")
    bar=round(H*.055);d.rectangle((0,0,W,bar),fill=(8,14,18,255));d.rectangle((0,H-bar,W,H),fill=(8,14,18,255))
    f=min(1,t/.45,(DURATION-t)/.35)
    if f<1: im=tint(im,(8,14,18),1-clamp(f))
    return im
def make_assets():
    raw=cairosvg.svg2png(url=str(PLAY/"story-worldtree.svg"),output_width=960,output_height=540)
    hero=Image.open(ROOT/"beta/a/hero_f_pat.webp").convert("RGBA")
    guards=load("guardian-actions.webp")
    food=load("actor-b2.webp")
    foes=load("enemy-sprites.webp")
    act=load("actions.webp")
    return {"tree":Image.open(io.BytesIO(raw)).convert("RGBA"),"wide":load("wide.webp"),"hall":load("hall.webp"),
            "edge":load("field-edge.webp"),"orchard":load("field-orchard.webp"),
            "regions":[load("field-2.webp"),load("field-6.webp"),load("field-9.webp")],
            "hero":[crop_atlas(hero,4,2,i,0) for i in range(4)],
            "guard":[crop_atlas(guards,2,4,i,0) for i in range(2)],
            "food":[crop_atlas(food,4,4,3,2),crop_atlas(food,4,4,1,1),crop_atlas(food,4,4,2,1)],
            "enemy":[crop_atlas(foes,15,18,i,0) for i in range(3)],
            "sigils":[crop_atlas(act,4,4,i%4,i//4) for i in [10,12,4,8,7,2,14,0]]}
def render(scene,t,a):
    p=t/DURATION
    if scene==0:
        im=cover(a["tree"],1.02+.055*smooth(p))
        for i,(cx,cy,rx,ry) in enumerate([(.18,.39,.06,.13),(.82,.37,.06,.13),(.5,.48,.082,.17)]):
            portal(im,W*cx,H*cy,W*rx,H*ry,t,(125,218,191),a["regions"][i],(t-.5-i*.7)/1.5)
        for i in range(3):
            q=smooth((t-2-i*.5)/1.1)
            beam(im,(W*(.18+i*.32),H*.51),(W*.5,H*.83),(220,198,125),q*.65)
        sparks(im,t,11,(235,216,155),42)
    elif scene==1:
        im=tint(cover(a["wide"],1.03+.07*smooth(p),.62,.45),(28,22,53),.32+.22*smooth((t-1)/3))
        crack(im,t,smooth((t-.45)/2.5))
        portal(im,W*.57,H*.43,W*.085,H*.23,t,(192,148,250),a["tree"],(t-1.7)/2.5)
        sparks(im,t,22,(220,174,255),38)
    elif scene==2:
        im=tint(cover(a["hall"],1.015+.03*smooth(p),.24,.5),(35,26,22),.13)
        x0,y0=W*.76,H*.47
        glow(im,(x0,y0),H*.33,(237,192,100),.65)
        for i,sp in enumerate(a["sigils"]):
            q=smooth((t-.4-i*.28)/.8)
            if q<=0:continue
            angle=-TAU*.25+i*TAU/8
            x=x0+math.cos(angle)*W*.134;y=y0+math.sin(angle)*H*.235
            beam(im,(x0,y0),(x,y),(249,205,117),q*.75)
            d=ImageDraw.Draw(im,"RGBA");r=H*.056
            d.ellipse((x-r,y-r,x+r,y+r),fill=(23,56,46,int(q*220)),outline=(231,200,135,int(q*230)),width=2)
            paste_sprite(im,sp,x,y+r*.67,H*.085,opacity=q)
        wax(im,t,x0,y0,H*.067)
        sparks(im,t,31,(252,206,123),18,(.53,.15,.98,.85))
    elif scene==3:
        im=cover(a["edge"],1.035+.035*smooth(p))
        portal(im,W*.72,H*.43,W*.105,H*.24,t,(131,221,191),a["tree"],(t-.6)/2)
        x=W*(.19+.22*smooth((t-.2)/3.4));y=H*.79+math.sin(t*8)*H*.006
        shadow(im,x,y,H*.11)
        pose=0 if t<2.6 else 1 if t<3.1 else 2 if t<4 else 0
        paste_sprite(im,a["hero"][pose],x,y,H*.37)
        for i,sp in enumerate(a["food"]):
            q=smooth((t-3.4-i*.35)/.8)
            if q>0:
                fx=W*(.52+i*.095);fy=H*(.83-.025*i)+math.sin(t*4+i)*H*.009
                glow(im,(fx,fy-H*.09),H*.14,(245,213,129),.55*q)
                paste_sprite(im,sp,fx,fy,H*.20*q,opacity=q)
        sparks(im,t,41,(245,217,143),22,(.2,.15,.95,.86))
    elif scene==4:
        im=tint(cover(a["edge"],1.04+.07*smooth(p),.85,.5),(26,31,36),.47)
        for i in range(3):
            q=smooth((t-.6-i*.2)/2.8)
            x=W*(.08+.34*q+i*.14);y=H*(.77-.08*i)
            shadow(im,x,y,H*.075)
            paste_sprite(im,a["enemy"][int(t*5)%2],x,y,H*.21,opacity=.82)
        wax(im,t,W*.78,H*.42,H*.12)
        sparks(im,t,51,(215,169,108),15)
    else:
        im=cover(a["orchard"],1.02+.025*smooth(p))
        hero_x=W*(.22+.07*smooth((t-1.1)/1.2));hero_y=H*.78
        attack=smooth((t-2.5)/.4)*(1-smooth((t-3.65)/.45))
        pose=0 if t<2.4 else 1 if t<2.8 else 2 if t<3.2 else 3 if t<3.65 else 0
        shadow(im,hero_x,hero_y,H*.09);paste_sprite(im,a["hero"][pose],hero_x,hero_y,H*.34)
        for i,sp in enumerate(a["food"]):
            x=W*(.13+.13*i)+W*.045*attack;y=H*(.86-.025*i)+math.sin(t*6+i)*H*.005
            shadow(im,x,y,H*.065);paste_sprite(im,sp,x,y,H*.17)
        rush=smooth((t-2.9)/.6)*(1-smooth((t-4.1)/.6))
        gx=W*(.44+.18*rush);gy=H*.68-H*.055*rush
        shadow(im,gx,gy,H*.07);paste_sprite(im,a["guard"][int(rush>.15)],gx,gy,H*.23)
        for i in range(3):
            q=smooth((t-.45)/2.1);retreat=smooth((t-3.65)/1.5)
            x=W*(.88-.18*q+.22*retreat+i*.085);y=H*(.74-i*.08)
            shadow(im,x,y,H*.07);paste_sprite(im,a["enemy"][2 if 3.3<t<3.8 else int(t*5)%2],x,y,H*.21,flip=True,opacity=1-retreat*.45)
        if attack>0:
            glow(im,(W*.61,H*.49),H*.20,(251,202,119),attack*.75)
            d=ImageDraw.Draw(im,"RGBA")
            for j in range(4):
                d.arc((W*.34+j*8,H*.22+j*10,W*.72-j*8,H*.83-j*10),-70,70,fill=(255,222,156,int(150*attack)),width=3)
        sparks(im,t,61,(250,216,130),25)
    return vignette(im,t,scene)
def score(path,scene):
    # Original synthesized cinematic pad, soft pulse and resolved chime.
    rate=24000;out=array("h");rng=random.Random(800+scene)
    roots=[55,49,65.406,58.27,49,65.406];root=roots[scene]
    for i in range(round(rate*DURATION)):
        t=i/rate;env=min(1,t/.8,(DURATION-t)/.65);env=clamp(env)
        s=0.19*math.sin(TAU*root*t)+0.08*math.sin(TAU*root*2*t+.3)
        for n,f in enumerate((root*1.5,root*2.01,root*2.997,root*4)):
            s+=.048*math.sin(TAU*f*t+.65*math.sin(t*(.7+n*.2)))*(.65+.35*math.sin(t*.7+n))
        beat=t%1.75;s+=.07*math.sin(TAU*(44*beat-3*beat*beat))*math.exp(-beat*8)
        cue=t-(3.0 if scene in (1,4,5) else 2.6)
        if cue>=0:s+=.13*math.sin(TAU*root*6*cue)*math.exp(-cue*2.8)+.035*(rng.random()*2-1)*math.exp(-cue*4)
        out.append(round(max(-.92,min(.92,s*env*.65))*32767))
    with wave.open(str(path),"wb") as wav:
        wav.setnchannels(1);wav.setsampwidth(2);wav.setframerate(rate);wav.writeframes(out.tobytes())
def main():
    global W,H,FPS
    p=argparse.ArgumentParser();p.add_argument("--preview",action="store_true");p.add_argument("--scene",type=int,choices=range(1,7));args=p.parse_args()
    if args.preview:W,H,FPS=480,270,12
    a=make_assets()
    for scene in ([args.scene-1] if args.scene else range(6)):
        target=PLAY/("story-prologue-%02d.mp4"%(scene+1))
        with tempfile.TemporaryDirectory() as tmp:
            audio=Path(tmp)/"score.wav";score(audio,scene)
            cmd=["ffmpeg","-hide_banner","-loglevel","error","-y","-f","rawvideo","-pix_fmt","rgb24","-s",f"{W}x{H}","-r",str(FPS),"-i","-","-i",str(audio),"-c:v","libx264","-preset","fast","-crf","23","-pix_fmt","yuv420p","-c:a","aac","-b:a","80k","-movflags","+faststart","-threads","2","-shortest",str(target)]
            proc=subprocess.Popen(cmd,stdin=subprocess.PIPE)
            try:
                for frame in range(FPS*DURATION):proc.stdin.write(render(scene,frame/FPS,a).tobytes())
            finally:
                proc.stdin.close()
            if proc.wait()!=0:raise RuntimeError("encode failed "+str(target))
        print(target.name,target.stat().st_size,flush=True)
if __name__=="__main__":main()
