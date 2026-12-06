# 거대 신수 배치 모형 그림 (실제 유닛 그림 사용, 게임과 분리)
from PIL import Image,ImageDraw,ImageFont
A='/home/claude/fruit/a/'
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',13)
try:FK=ImageFont.truetype('/home/claude/fruit/a/f.woff2',15)
except:FK=F
def unit(k,sz):
    im=Image.open(A+f'us_{k}.webp').convert('RGBA');im=im.crop((0,0,im.width//4,im.height//2));return im.resize((sz,sz),Image.LANCZOS)
def board(cols,rows,place,title,S=2):
    W,H=int(296*1.03*S),int(290*1.03*S);cw,ch=W/cols,H/rows
    img=Image.new('RGBA',(W+40,H+70),(255,240,214,255));d=ImageDraw.Draw(img)
    d.rounded_rectangle((20,50,20+W,50+H),18,fill=(255,253,245))
    for r in range(rows):
        for c in range(cols):d.rounded_rectangle((20+c*cw+3,50+r*ch+3,20+(c+1)*cw-3,50+(r+1)*ch-3),10,fill=(250,244,232))
    for k,x,y,w,h in place:
        bx,by,bw,bh=20+x*cw,50+y*ch,w*cw,h*ch
        if w*h>1:d.rounded_rectangle((bx+3,by+3,bx+bw-3,by+bh-3),14,outline=(200,150,255),width=4,fill=(245,236,255))
        s=int(min(bw,bh)*.98);u=unit(k,s);img.alpha_composite(u,(int(bx+(bw-s)/2),int(by+(bh-s)/2)))
    d.text((20,14),title,fill=(120,70,40),font=F)
    return img
shots=[
 board(5,4,[('u63',0,0,2,2),('u64',3,0,2,2),('u41',2,0,1,1),('u45',2,1,1,1),('u40',0,2,1,1),('u42',1,2,1,1),('u35',2,2,1,1),('u37',3,2,1,1),('u52',4,2,1,1),('u48',0,3,1,1),('u49',1,3,1,1),('u50',2,3,1,1),('u39',3,3,1,1),('u11',4,3,1,1)],'A: 20 cells (5x4) - two 2x2 giants + 12 units  [cell 61x75 px]'),
 board(5,4,[('u59',0,0,2,2),('u53',2,0,2,2),('u44',0,2,2,2),('u55',2,2,2,2),('u41',4,0,1,1),('u45',4,1,1,1),('u40',4,2,1,1),('u42',4,3,1,1)],'B: 20 cells - Four Symbols as 2x2 (only 4 cells left)'),
 board(6,5,[('u59',0,0,2,2),('u53',4,0,2,2),('u44',0,3,2,2),('u55',4,3,2,2),('u63',2,1,2,2)]+[(k,x,y,1,1) for (k,(x,y)) in zip(['u41','u45','u40','u42','u35','u37','u52','u48','u49','u50'],[(2,0),(3,0),(0,2),(1,2),(4,2),(5,2),(2,3),(3,3),(2,4),(3,4)])],'C: 30 cells (6x5) - Four Symbols + center giant  [cell 51x60 px]'),
 board(8,5,[('u63',0,0,2,2),('u64',6,0,2,2)]+[(k,x,y,1,1) for k,(x,y) in zip(['u41','u45','u40','u42','u35','u37','u52','u48','u49','u50','u11','u24','u26','u28','u29','u33'],[(2,0),(3,0),(4,0),(5,0),(2,1),(3,1),(4,1),(5,1),(0,2),(1,2),(2,2),(3,2),(4,2),(5,2),(6,2),(7,2)])],'D: 40 cells (8x5) - 1-cell units become 37px (below 44px touch)'),
]
for i,s in enumerate(shots):s.convert('RGB').save(f'/home/claude/diag/giant/mock_{"ABCD"[i]}.png')
W=max(s.width for s in shots);H=sum(s.height+10 for s in shots)
S=Image.new('RGB',(W,H),'white');y=0
for s in shots:S.paste(s.convert('RGB'),(0,y));y+=s.height+10
S.save('/home/claude/diag/giant/mock_all.png');print(S.size)
