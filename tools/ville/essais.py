"""Essais des coffrets et palettes : sort chaque article de chaque coffret, touche les teintes des palettes, signale ce qui casse.
  python3 tools/ville/essais.py planche 8490,13440,10582     planche : le coffret, puis chaque article sorti, ouvert, avec son échantillon
  python3 tools/ville/essais.py tout                         parcourt tous les coffrets et palettes, sans image"""
import sys
from commun import image, lancer, page, planche

OUVRIR = "r=>{const B=__game.BRANDS.find(b=>b.catalogue.get(r));if(!B)return null;__game.openInspect({userData:{product:B.catalogue.get(r),brand:B}});return __game.ESSAIS.etat}"

async def en_planche(refs="8490,13440"):
    async with page() as pg:
        F = []
        for r in refs.split(","):
            e = await pg.evaluate(OUVRIR, r)
            if not e: print(r, "introuvable"); continue
            await pg.wait_for_timeout(2500); F.append(await image(pg))
            for i in range(len(e["articles"])):
                await pg.evaluate("i=>__game.ESSAIS.choisir(i)", i); await pg.wait_for_timeout(4200); F.append(await image(pg))
            await pg.evaluate("document.getElementById('insClose').click()"); await pg.wait_for_timeout(300)
        planche(F, 4, "essais.jpg", 560)

async def tout():
    async with page() as pg:
        print(await pg.evaluate("""async o=>{const f=eval(o),R=[],lire=u=>fetch(u).then(r=>r.json()),C=await lire('catalogue/coffrets.json'),M=await lire('catalogue/maquillage.json');let n=0;
          for(const r of [...Object.keys(C),...Object.keys(M.palettes)]){const e=f(r);if(!e){R.push(r+' absent');continue}if(!e.articles.length){R.push(r+' sans essai');continue}
            for(let i=0;i<e.articles.length;i++)for(let t=0;t<Math.max(1,e.articles[i].teintes);t++){try{__game.ins.busy=false;__game.ESSAIS.choisir(i,t);n++;const b=__game.PRESENTOIR.emprise(),q=b.max.y-b.min.y;if(!(q>.005&&q<.5))R.push(r+' '+e.articles[i].nom+' taille '+q)}catch(x){R.push(r+' '+e.articles[i].nom+' '+x.message)}}}
          return n+' essais\\n'+R.join('\\n')}""", OUVRIR))

if __name__ == "__main__":
    A = sys.argv[1:]; F = {"planche": en_planche, "tout": tout}
    if not A or A[0] not in F: sys.exit(__doc__)
    lancer(F[A[0]](*A[1:]))
