"""Owner-only development preview, with saves outside the static directory."""
import os
from pathlib import Path
from aiohttp import web
from server import app_for

if __name__=='__main__':
    os.environ['LEAGUE_DEV']='1'
    os.environ['LEAGUE_PROXY']='0'
    web.run_app(app_for(Path('/workspace/chef-preview.sqlite')),host='0.0.0.0',port=3000)
