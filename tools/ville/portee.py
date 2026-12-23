"""Vérifie que chaque produit en rayon peut être visé et pris par un visiteur debout. Sort en erreur sinon.
  python3 tools/ville/portee.py"""
import json, sys
from commun import lancer, page

JS="""()=>{const g=__game,cam=g.camera,V=cam.position.constructor,Q=cam.quaternion.constructor;window.requestAnimationFrame=()=>0;let n=0,ok=0,ko=[];
 g.shelves.filter(o=>o.parent&&(o.parent.userData.rayon||o.userData.product.gid)).forEach(o=>{n++;const w=new V(),q=new Q(),y0=new V();o.getWorldPosition(w);o.parent.getWorldQuaternion(q);let s=o;while(s.parent&&s.parent.parent)s=s.parent;s.getWorldPosition(y0);const d=new V(0,0,1).applyQuaternion(q),t=new V(1,0,0).applyQuaternion(q);let hit=0,libre=0;
  for(const r of [1.0,1.3,1.6,.8])for(const m of [0,.3,-.3,.6,-.6]){if(hit)break;const x=w.x+d.x*r+t.x*m,z=w.z+d.z*r+t.z*m;if(g.blocked(x,z))continue;libre=1;cam.position.set(x,y0.y+1.65,z);for(const h of [.04,.08,.02,.12]){cam.lookAt(w.x,w.y+h,w.z);cam.updateMatrixWorld(true);if(g.pick(0,0)===o){hit=1;break}}}
  hit?ok++:ko.push(o.userData.brand.id+' '+o.userData.product.name+(libre?'':' (pas de place)'))});return JSON.stringify({n,ok,ko:ko.slice(0,40),oublis:g.garnir.oublis})}"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path="/opt/pw-browsers/chromium-1243/chrome-linux64/chrome",args=["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--ignore-gpu-blocklist"]); pg=await b.new_page(viewport={"width":1280,"height":720}); pg.on('pageerror',lambda e:print('PAGE',e))
    await pg.goto('http://localhost:8765/ville/index.html'); await pg.wait_for_function("window.__game && !document.getElementById('start').classList.contains('hidden')",timeout=240000); await pg.evaluate("__game.start()"); await pg.wait_for_timeout(1500); print(await pg.evaluate(JS)); await b.close()

async def principal():
    async with page() as pg: r = json.loads(await pg.evaluate(JS))
    print(f"{r['ok']} produits attrapables sur {r['n']}"); [print("  hors de portée :", k) for k in r["ko"]]; [print("  pas de place en rayon :", k) for k in r.get("oublis") or []]
    return not r["ko"]

sys.exit(0 if lancer(principal()) else 1)
