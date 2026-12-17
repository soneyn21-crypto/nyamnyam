"""Disposable, isolated playtest on a trusted home network only."""
import os, socket, tempfile
from pathlib import Path
from aiohttp import web
from server import app_for

if __name__=='__main__':
    with tempfile.TemporaryDirectory() as tmp:
        os.environ['LEAGUE_DEV']='1'
        os.environ['LEAGUE_PROXY']='0'
        with socket.socket(socket.AF_INET,socket.SOCK_DGRAM) as sock:
            try:
                sock.connect(('192.0.2.1',80))
                ip=sock.getsockname()[0]
            except OSError:
                ip='127.0.0.1'
        print('같은 와이파이에서 접속하세요. 종료하면 리그 테스트 기록이 사라집니다.')
        web.run_app(app_for(Path(tmp)/'guest.sqlite'),host=ip,port=8091)
