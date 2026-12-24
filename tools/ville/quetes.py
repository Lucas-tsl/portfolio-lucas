"""Contrôle des quêtes et des mini-jeux dans le vrai jeu, sans carte graphique.
  python3 tools/ville/quetes.py acces       étoiles, portes de la course, pupitres et produits des énigmes : tout se rejoint à pied
  python3 tools/ville/quetes.py planche     captures de chaque jeu (ajouter « tel » pour un téléphone en paysage)"""
import sys
from commun import image, lancer, page, planche

# Parcours en largeur depuis le départ du joueur, sur une grille de 25 cm, avec les vrais obstacles du jeu.
ACCES = """noel=>{const G=__game,Q=G.quetes;G.settings.theme=noel?'noel':'hiver';G.applySettings();const p=.25,N=240,k=(i,j)=>i*N+j,vu=new Uint8Array(N*N),X=i=>(i-N/2)*p,I=x=>Math.round(x/p)+N/2,file=[[I(0),I(9)]];vu[k(...file[0])]=1;
 while(file.length){const[i,j]=file.pop();for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const u=i+a,w=j+b;if(u<0||w<0||u>=N||w>=N||vu[k(u,w)]||G.blocked(X(u),X(w)))continue;vu[k(u,w)]=1;file.push([u,w])}}
 const pres=(x,z,r)=>{const n=Math.ceil(r/p);for(let a=-n;a<=n;a++)for(let b=-n;b<=n;b++)if(Math.hypot(a,b)*p<=r&&vu[k(I(x)+a,I(z)+b)])return true;return false},R=[];
 Q.points.forEach((q,i)=>{if(!pres(q.x,q.z,.9))R.push('étoile '+i)});G.quetes.parcours.forEach(([x,z],i)=>{if(!pres(x,z,1))R.push('porte '+(i+1))});
 G.interactables.filter(o=>o.userData.kind==='quete').forEach(o=>{const v=o.getWorldPosition(G.player.pos.clone());if(!pres(v.x,v.z,2.6))R.push(o.userData.libelle)});
 for(const[b,L]of Object.entries(Q.donnees.enigmes))for(const e of L){const O=G.interactables.filter(o=>o.userData.kind==='product'&&o.userData.brand.id===b&&(e.ref.startsWith('g:')?o.userData.product.gid===e.ref.slice(2):o.userData.product.ref===e.ref));if(!O.some(o=>{const v=o.getWorldPosition(G.player.pos.clone());return pres(v.x,v.z,2)}))R.push('énigme '+b+' '+e.ref)}return R}"""

async def acces():
    async with page(taille=(480, 270)) as pg:
        for noel in (True, False): print("Noël" if noel else "Hiver", await pg.evaluate(ACCES, noel) or "tout est accessible")

async def vues(tel=""):
    F, T = [], (844, 390) if tel else (1120, 630)
    async with page(taille=T, tactile=bool(tel)) as pg:
        async def vue(js, ms=2600): await pg.evaluate(js); await pg.wait_for_timeout(ms); F.append(await image(pg))
        await vue("__game.quetes.emmener('chasse')"); await vue("__game.quetes.carnet()"); await vue("__game.quetes.ui.clore();__game.quetes.chasse.commencer()")
        for j in ("parfum", "teintes", "herbier", "commande", "course"):
            await vue(f"__game.quetes.ui.clore();__game.quetes.emmener('{j}')"); await vue(f"__game.quetes.lancer('{j}')")
        await vue("__game.quetes.ui.clore();__game.quetes.jeux.course.demarrer()", 5000)
    planche(F, 3, f"quetes{'-tel' if tel else ''}.jpg")

if __name__ == "__main__":
    A = sys.argv[1:]; F = {"acces": acces, "planche": vues}
    if not A or A[0] not in F: sys.exit(__doc__)
    lancer(F[A[0]](*A[1:]))
