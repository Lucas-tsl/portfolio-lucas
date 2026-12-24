"""Planches de contrôle, à regarder après chaque changement visuel.
  python3 tools/ville/voir.py boutiques [senteurs,jozz,…] [fond,caisse,coin,gauche,entree,facade,vitrine-g,vitrine-d]
  python3 tools/ville/voir.py deballer 428,162,16294        produits emballés, ouverts (identifiants du catalogue)
  python3 tools/ville/voir.py loupe jozz fond                à l'œil nu, puis de près
  python3 tools/ville/voir.py passants                       gestes et expressions"""
import sys
from commun import image, lancer, page, planche

VUES = {"snacks": (3.9, -1.2, 6.4, 1.2, -1.2), "sacs": (-4.6, -.3, -6.6, 1.25, -.3), "etal": (-2.3, 2.9, -2.3, 1.05, .6), "fond": (-1.2, 3.2, -2.5, 1.6, -4), "caisse": (-3.4, -1.35, -3.8, 1.4, -3.8), "arriere": (-1.75, -4.3, -4, 1.35, -5.6), "coin": (3.2, -2.3, 5.75, 1.35, -4.75), "gauche": (-1.2, 1.6, -6, 2.3, 1.2), "entree": (0, 5.2, 0, 1.9, -3), "facade": (2.5, 14, 0, 2.6, 6), "vitrine-g": (-5.1, 7.6, -4.5, 1.6, 5.6), "vitrine-d": (4.4, 7.8, 4.25, 1.6, 5.6)}
PLACER = """([b,v])=>{const G=__game,B=G.BRANDS.find(q=>q.id===b),c=Math.cos(B.rot),s=Math.sin(B.rot),W=(x,z)=>[B.pos[0]+x*c+z*s,B.pos[1]-x*s+z*c],[px,pz]=W(v[0],v[1]),[tx,tz]=W(v[2],v[4]),P=G.player;
 P.pos.x=px;P.pos.z=pz;P.yaw=Math.atan2(px-tx,pz-tz);P.pitch=Math.atan2(v[3]-1.65,Math.hypot(tx-px,tz-pz))}"""

async def boutiques(marques="senteurs,physiomins,jozz,pureden", vues="fond,caisse,coin,gauche"):
    V = vues.split(","); F = []
    async with page() as pg:
        print(await pg.evaluate("'appels de dessin '+__game.renderer.info.render.calls+', triangles '+__game.renderer.info.render.triangles"))
        for m in marques.split(","):
            for v in V: await pg.evaluate(PLACER, [m, VUES[v]]); await pg.wait_for_timeout(1600); F.append(await image(pg))
    planche(F, len(V), "boutiques.jpg")

async def deballer(refs="428,162,203,134,52591,13048,16294"):
    F = []
    async with page() as pg:
        for r in refs.split(","):
            await pg.evaluate("r=>__game.openInspect(__game.shelves.find(o=>o.userData.product.ref==r||o.userData.product.gid==r))", r); await pg.wait_for_timeout(1300)
            await pg.locator("#insActions button").first.click(); await pg.wait_for_timeout(5500); F.append(await image(pg))
            await pg.evaluate("document.getElementById('insClose').click()"); await pg.wait_for_timeout(700)
    planche(F, 3, "deballer.jpg")

async def loupe(marques="senteurs,physiomins,jozz,pureden", vues="fond,gauche"):
    """Le même rayon à l'œil nu, puis en regardant de près (clic droit)."""
    V = vues.split(","); F = []
    async with page() as pg:
        for m in marques.split(","):
            for v in V:
                await pg.evaluate(PLACER, [m, VUES[v]]); await pg.evaluate("__game.player.pitch-=.10"); await pg.wait_for_timeout(1500); F.append(await image(pg))
                await pg.evaluate("__game.LOUPE.tenir(true)"); await pg.wait_for_timeout(2600); F.append(await image(pg)); await pg.evaluate("__game.LOUPE.tenir(false)"); await pg.wait_for_timeout(1500)
    planche(F, 4, "loupe.jpg")

async def passants():
    F = []
    async with page() as pg:
        for i, e in enumerate(["marche", "telephone", "vitrine", "salut", "joie", "surprise"]):
            await pg.evaluate("""([e,i])=>{const G=__game,k=G.walkers[i%4],P=G.player;k.suite=k.salue=99;k.reste=30;k.etat=e==='marche'?'marche':['telephone','vitrine'].includes(e)?e:'photo';if(e==='salut')k.signe=20;if(i>3)G.humeur(k.p,e,30);
              clearInterval(window.__suivi);const d=i>3?1:2.4;window.__suivi=setInterval(()=>{const r=k.g.rotation.y+(i>3?.15:.8);P.pos.x=k.g.position.x+Math.sin(r)*d;P.pos.z=k.g.position.z+Math.cos(r)*d;P.yaw=r;P.pitch=i>3?0:-.2},15)}""", [e, i])
            await pg.wait_for_timeout(3000); F.append(await image(pg))
    planche(F, 3, "passants.jpg")

if __name__ == "__main__":
    A = sys.argv[1:]; F = {"boutiques": boutiques, "deballer": deballer, "loupe": loupe, "passants": passants}
    if not A or A[0] not in F: sys.exit(__doc__)
    lancer(F[A[0]](*A[1:]))
