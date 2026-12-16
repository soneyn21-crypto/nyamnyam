"""월드 31~40 원본과 compact 맵의 길 정렬 검사. Python 3 + Pillow + numpy.
python play/tools/check_map_paths.py [play/map2-31.webp ...] [--tolerance 1.5]
좌표는 가장자리에서 길 중심까지의 백분율. 월드 1 돌판과의 상대 이동을 측정한다.
서로 다른 문양이나 낮은 신뢰도는 검토 대상으로 남긴다. 이미지를 수정하지 않는다.
"""
import argparse
from pathlib import Path
import sys
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
SIZE = (800, 600)
# 기준 맵의 돌판 중심 픽셀과 기획상 도로 중심은 약간 다르므로 기준점에서 보정한다.
MARKS = (("top",400,145,1,1,23.6),("bottom",400,495,1,-1,18.2),
         ("left",133,315,0,1,16.7),("right",667,315,0,-1,16.7))

def read(path):
    with Image.open(path) as im:
        im.load()
        if abs(im.width/im.height/(4/3)-1) > .01:
            raise ValueError(f"4:3 비율 확인 필요 {im.size}")
        return np.array(im.convert('L').resize(SIZE,Image.Resampling.LANCZOS),dtype=np.float32)

def check(image,ref,tolerance):
    result=[]
    for name,x,y,axis,sign,target in MARKS:
        patch=ref[y-18:y+18,x-20:x+20]
        template=patch-patch.mean()
        source=image[y-72:y+72,x-84:x+84]
        windows=np.lib.stride_tricks.sliding_window_view(source,patch.shape)
        # 한 줄씩 연산해 메모리 사용량을 제한한다.
        scores=[]
        for row in windows:
            centered=row-row.mean(axis=(1,2),keepdims=True)
            denom=np.sqrt((centered**2).sum((1,2))*(template**2).sum())
            scores.append((centered*template).sum((1,2))/np.maximum(denom,1e-6))
        scores=np.array(scores)
        j,i=np.unravel_index(scores.argmax(),scores.shape)
        dx,dy=int(i)-64,int(j)-54
        delta=sign*(dx,dy)[axis]*100/SIZE[axis]
        confidence=scores[j,i]
        status='REVIEW' if confidence<.65 or abs(dx)==64 or abs(dy)==54 else ('FAIL' if abs(delta)>tolerance else 'PASS')
        result.append((name,status,target+delta,confidence))
    return result

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('files',nargs='*',type=Path)
    parser.add_argument('--tolerance',type=float,default=1.5,help='허용 오차, 퍼센트포인트')
    args=parser.parse_args()
    if not 0<=args.tolerance<=5:parser.error('허용 오차는 0~5')
    ref=read(ROOT/'map2-1.webp')
    files=args.files or [base/f'map2-{i}.webp' for i in range(31,41) for base in (ROOT,ROOT/'compact')]
    ok=True
    for path in files:
        if not path.is_file():
            print(path,'MISSING');ok=False;continue
        try:
            result=check(read(path),ref,args.tolerance)
        except (OSError,ValueError) as e:
            print(path,'ERROR',e);ok=False;continue
        print(path,' '.join(f'{side}={pos:.2f}%({score:.2f},{status})' for side,status,pos,score in result))
        ok=ok and all(item[1]=='PASS' for item in result)
    return 0 if ok else 1

if __name__=='__main__':
    sys.exit(main())
