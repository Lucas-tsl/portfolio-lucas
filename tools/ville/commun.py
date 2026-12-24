"""Ouvre la ville ou le miroir dans un navigateur sans écran. Prérequis : pip install playwright pillow ; playwright install chromium."""
import asyncio, functools, http.server, io, os, pathlib, threading
from contextlib import asynccontextmanager
from PIL import Image
from playwright.async_api import async_playwright

RACINE = pathlib.Path(__file__).resolve().parents[2]
SORTIE = pathlib.Path(os.environ.get("SORTIE", RACINE / ".captures")); SORTIE.mkdir(exist_ok=True)
CHROMIUM = os.environ.get("CHROMIUM")   # chemin d'un Chromium déjà installé, facultatif

class Muet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass

def servir():
    s = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Muet, directory=str(RACINE / "public")))
    threading.Thread(target=s.serve_forever, daemon=True).start(); return f"http://localhost:{s.server_port}"

@asynccontextmanager
async def page(chemin="/ville/index.html", taille=(1120, 630), tactile=False):
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=CHROMIUM, args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
        pg = await b.new_page(viewport={"width": taille[0], "height": taille[1]}, has_touch=tactile, is_mobile=tactile); pg.on("pageerror", lambda e: print("ERREUR", str(e)[:400]))
        await pg.goto(servir() + chemin)
        if "ville" in chemin:
            await pg.wait_for_function("window.__game && !document.getElementById('start').classList.contains('hidden')", timeout=120000)
            await pg.evaluate("__game.start()"); await pg.wait_for_timeout(1200)
        yield pg
        await b.close()

async def image(pg): return Image.open(io.BytesIO(await pg.screenshot(type="jpeg", quality=88))).convert("RGB")

def planche(images, colonnes, nom, largeur=640):
    H = round(images[0].height * largeur / images[0].width); S = Image.new("RGB", (largeur * colonnes, H * -(-len(images) // colonnes)))
    for i, im in enumerate(images): S.paste(im.resize((largeur, H)), (i % colonnes * largeur, i // colonnes * H))
    S.save(SORTIE / nom); print(SORTIE / nom)

lancer = asyncio.run
