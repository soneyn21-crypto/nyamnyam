"""Read unmodified game definitions in fresh, unsaved browser contexts."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def catalog():
    root = Path(__file__).resolve().parents[2]
    with ThreadingHTTPServer(('127.0.0.1', 0), partial(Quiet, directory=str(root))) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        url = f'http://127.0.0.1:{server.server_port}/'
        b = pw.chromium.launch(executable_path=which('chromium'))
        p = b.new_page()
        p.goto(url)
        legacy = p.evaluate('()=>({U,MT,BOSS,REMAKE,RRNG})')
        p.goto(url+'play/')
        p.wait_for_selector('#boot', state='detached', timeout=45000)
        live = p.evaluate(r"""()=>{
          const ids=new Set([...collectionLab.list.map(x=>x.id),...Object.keys(foodEvolutionHQ07)]);
          const entries=[];
          for(const id of ids){
            const r=dish(id);
            if(!r||r.id!==id)continue;
            const forms=[1,3,6].map(grade=>{
              const u={id,grade,bonus:0,collectionBoost:1};
              const range=unitRange(u);
              const html=summonedArt(r,grade);
              const file=html.match(/url\(['"]?([^)'"]+\.webp)/)?.[1];
              return {grade,name:foodMonsterName(id,grade),asset:file?'play/'+file:null,
                range:unitIdentity.size(range),rangeBand:unitIdentity.band(range),
                attack:+attackPower(u).toFixed(2)};
            });
            entries.push({id,role:r.role,skill:r.skill||r.profile?.kind,forms});
          }
          return entries;
        }""")
        b.close()
        server.shutdown()
        return live, legacy
