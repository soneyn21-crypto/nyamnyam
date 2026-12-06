exec(open('mock.py').read().split('shots=[')[0])
def board2(cols,rows,place,title,S=2,vis=None):
    W,H=int(296*1.03*S),int(290*1.03*S);cw,ch=W/cols,H/rows
    img=Image.new('RGBA',(W+40,H+70),(255,240,214,255));d=ImageDraw.Draw(img)
    d.rounded_rectangle((20,50,20+W,50+H),18,fill=(255,253,245))
    for r in range(rows):
        for c in range(cols):d.rounded_rectangle((20+c*cw+3,50+r*ch+3,20+(c+1)*cw-3,50+(r+1)*ch-3),10,fill=(250,244,232))
    order=sorted(place,key=lambda p:p[2])  # 위쪽 줄 먼저 → 아래 줄이 앞에
    for k,x,y,w,h,*sc in order:
        bx,by,bw,bh=20+x*cw,50+y*ch,w*cw,h*ch
        if w*h>1:d.rounded_rectangle((bx+3,by+3,bx+bw-3,by+bh-3),14,outline=(200,150,255),width=4,fill=(245,236,255))
        s=int(min(bw,bh)*.98*(sc[0] if sc else 1));u=unit(k,s);img.alpha_composite(u,(int(bx+(bw-s)/2),int(by+bh-s)))
    d.text((20,14),title,fill=(120,70,40),font=F);return img
a=board2(6,4,[('u63',0,0,2,2),('u59',2,0,2,1),('u62',4,0,2,1),('u53',2,1,2,1),('u54',4,1,1,1),('u41',5,1,1,1)]+[(k,x,y,1,1) for k,(x,y) in zip(['u40','u42','u35','u37','u52','u48','u49','u50','u39','u11','u24','u26'],[(0,2),(1,2),(2,2),(3,2),(4,2),(5,2),(0,3),(1,3),(2,3),(3,3),(4,3),(5,3)])],'E: 24 cells (6x4) rule A - taegeuk 2x2, gaecheon 2x1, cheonsang 2x1')
b=board2(5,4,[('u63',0,0,1,1,1.65),('u64',1,0,1,1,1.65),('u59',2,0,1,1,1.45),('u62',3,0,1,1,1.45),('u53',4,0,1,1,1.3)]+[(k,x,y,1,1) for k,(x,y) in zip(['u54','u41','u40','u42','u35','u37','u52','u48','u49','u50','u39','u11','u24','u26','u28'],[(0,1),(1,1),(2,1),(3,1),(4,1),(0,2),(1,2),(2,2),(3,2),(4,2),(0,3),(1,3),(2,3),(3,3),(4,3)])],'F: 20 cells, visual size only (occupy 1 cell, drawn 1.3~1.65x)')
a.convert('RGB').save('mock_E.png');b.convert('RGB').save('mock_F.png')
W=a.width+b.width+10;S=Image.new('RGB',(W,max(a.height,b.height)),'white');S.paste(a.convert('RGB'),(0,0));S.paste(b.convert('RGB'),(a.width+10,0));S.save('mock_EF.png');S.thumbnail((1400,900));S.save('/tmp/mockEF.png')
