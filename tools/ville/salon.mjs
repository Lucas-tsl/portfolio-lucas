// Vérifie le salon multijoueur de bout en bout, avec de vraies connexions, dans le moteur Cloudflare local.
//   npm run cf:build && npx wrangler dev --local --port 8787      (autre terminal ; --local : sans compte Cloudflare, les vendeurs IA répondent alors depuis le catalogue)
//   node tools/ville/salon.mjs [http://localhost:8787]    environ 30 secondes
import assert from "node:assert/strict";

const BASE = new URL(process.argv[2] ?? "http://localhost:8787");
const ADRESSE = `ws://${BASE.host}/ville/salon`;
const attendre = (ms) => new Promise((r) => setTimeout(r, ms));
let n = 0, ipSuivante = 1;
const lot = Math.floor(Math.random() * 250);   // adresses neuves à chaque lancement : les limites du précédent ne gênent pas
const adresse = () => `10.${lot}.0.${ipSuivante++}`;
const code = () => Array.from({ length: 10 }, () => "abcdefghijklmnopqrstuvwxyz0123456789"[Math.floor(Math.random() * 36)]).join("");

function ouvrir({ salon, ip = adresse(), origine = BASE.origin } = {}) {
  return new Promise((ok) => {
    const ws = new WebSocket(ADRESSE + (salon ? `?code=${salon}` : ""), { headers: { Origin: origine, "CF-Connecting-IP": ip } });
    const c = { ws, recus: [], ferme: null, dire: (m) => ws.send(typeof m === "string" ? m : JSON.stringify(m)), tous: (t) => c.recus.filter((m) => m.t === t) };
    c.recevoir = async (t, ms = 2000) => { for (let i = 0; i < ms / 20; i++) { const m = c.tous(t).at(-1); if (m) return m; await attendre(20); } throw new Error(`« ${t} » jamais reçu`); };
    ws.onmessage = (e) => c.recus.push(e.data === "pong" ? { t: "pong" } : JSON.parse(e.data));
    ws.onclose = (e) => { c.ferme = e.code; ok(null); };
    ws.onerror = () => ok(null);
    ws.onopen = () => ok(c);
  });
}
async function entrer(name, o = {}) {
  const c = await ouvrir(o); assert(c, `${name} n'a pas pu entrer`);
  c.dire({ t: "hello", name, x: 0, z: 9, gy: 0, yaw: 0, ...o.hello }); c.moi = await c.recevoir("welcome"); return c;
}
const partir = (...cs) => cs.forEach((c) => c.ws.close());
async function essai(titre, f) { await f(); n++; console.log(`✓ ${titre}`); }

await essai("deux visiteurs se voient arriver, bouger et partir", async () => {
  const salon = code(), a = await entrer("Zoé", { salon }), b = await entrer("Zoé", { salon });
  assert.equal(a.moi.name, "Zoé"); assert.equal(b.moi.name, "Zoé 2");
  assert.equal(b.moi.players[0].id, a.moi.id); assert.equal((await a.recevoir("join")).name, "Zoé 2");
  assert(!("h" in b.moi.players[0]) && !("muet" in b.moi.players[0]), "aucune donnée interne ne sort");
  for (let i = 0; i < 10; i++) { a.dire({ t: "pos", x: i / 10, z: 9, gy: 0, yaw: 0, seat: 0 }); await attendre(20); }
  await attendre(300);
  const lots = b.tous("lot"); assert(lots.length >= 1 && lots.length <= 5, `${lots.length} paquets pour 10 positions`);
  assert.deepEqual(lots.at(-1).p[0], [a.moi.id, .9, 9, 0, 0, 0]);
  partir(a); assert.equal((await b.recevoir("leave")).id, a.moi.id); partir(b);
});
await essai("un message ne part qu'aux visiteurs à portée, déjà modéré", async () => {
  const salon = code(), a = await entrer("A1", { salon }), b = await entrer("B1", { salon }), loin = await entrer("C1", { salon, hello: { x: 28, z: -28 } });
  a.dire({ t: "chat", text: "salut connard, va sur www.pirate.test" });
  assert.equal((await b.recevoir("chat")).text, "salut ***, va sur [lien masqué]"); assert.equal((await a.recevoir("echo")).lu, 1);
  await attendre(200); assert.equal(loin.tous("chat").length, 0); partir(a, b, loin);
});
await essai("l'insistance met en sourdine", async () => {
  const salon = code(), a = await entrer("A2", { salon }), b = await entrer("B2", { salon });
  for (let i = 0; i < 12; i++) a.dire({ t: "chat", text: `message ${i}` });
  await attendre(400); assert.equal(b.tous("chat").length, 4); assert.match(a.tous("sys").at(-1).text, /sourdine/); partir(a, b);
});
await essai("gestes, produit, personnage et absence sont transmis, le reste est ignoré", async () => {
  const salon = code(), a = await entrer("A3", { salon }), b = await entrer("B3", { salon });
  a.dire({ t: "geste", g: "danse" }); a.dire({ t: "geste", g: "<img>" }); a.dire({ t: "montre", r: "jozz/gsatin-silk.3" }); a.dire({ t: "look", a: [1, 2, 3, 4, 3, 2, 1] }); a.dire({ t: "absent", on: true });
  a.dire({ t: "montre", r: "un texte libre" }); a.dire("pas du JSON"); a.dire("null"); a.dire("[]");
  assert.equal((await b.recevoir("geste")).g, "danse"); assert.equal(b.tous("montre")[0].r, "jozz/gsatin-silk.3"); assert.deepEqual((await b.recevoir("look")).a, [1, 2, 3, 4, 3, 2, 1]); assert((await b.recevoir("absent")).on);
  await attendre(150); assert.equal(b.tous("geste").length, 1); a.dire("ping"); await a.recevoir("pong"); partir(a, b);
});
await essai("applaudir à deux près de la fontaine lance le feu d'artifice, seul non", async () => {
  const salon = code(), a = await entrer("A4", { salon }), b = await entrer("B4", { salon });
  a.dire({ t: "geste", g: "bravo" }); await attendre(200); assert.equal(a.tous("feu").length, 0);
  b.dire({ t: "geste", g: "bravo" }); const f = await a.recevoir("feu"); assert.deepEqual(f.avec.sort(), ["A4", "B4"]); assert.equal((await b.recevoir("feu")).g, f.g); partir(a, b);
});
await essai("la négociation vocale ne passe que si l'un des deux a ouvert son micro", async () => {
  const salon = code(), a = await entrer("A5", { salon }), b = await entrer("B5", { salon }), s = { t: "signal", to: b.moi.id, data: { desc: { type: "offer", sdp: "v=0" } } };
  a.dire(s); await attendre(200); assert.equal(b.tous("signal").length, 0);
  a.dire({ t: "voice", on: true }); await b.recevoir("voice"); a.dire(s); assert.equal((await b.recevoir("signal")).from, a.moi.id); partir(a, b);
});
await essai("trois signalements d'adresses différentes excluent, une seule personne ne le peut pas", async () => {
  const salon = code(), ip = adresse(), x = await entrer("Troll", { salon, ip }), v = [];
  for (let i = 0; i < 3; i++) v.push(await entrer(`T${i}`, { salon }));
  for (let i = 0; i < 5; i++) v[0].dire({ t: "signaler", id: x.moi.id }); await attendre(200); assert.equal(x.ferme, null);
  v[1].dire({ t: "signaler", id: x.moi.id }); v[2].dire({ t: "signaler", id: x.moi.id }); await attendre(300);
  assert.equal(x.ferme, 4003); assert.equal(await ouvrir({ salon, ip }), null, "l'exclu ne revient pas"); partir(...v);
});
await essai("autre site, code invalide et cinquième connexion d'une même adresse sont refusés", async () => {
  assert.equal(await ouvrir({ origine: "https://pirate.test" }), null); assert.equal(await ouvrir({ salon: "../x" }), null);
  const salon = code(), ip = adresse(), v = []; for (let i = 0; i < 4; i++) v.push(await entrer(`M${i}`, { salon, ip }));
  assert.equal(await ouvrir({ salon, ip }), null); partir(...v);
});
await essai("les salons privés sont étanches, et un salon plein en ouvre un autre", async () => {
  const p = await entrer("Privé", { salon: code() }), v = await Promise.all(Array.from({ length: 27 }, (_, i) => entrer(`P${i}`)));
  const vus = v.map((c) => c.moi.players.length + 1 + c.tous("join").length); assert(Math.max(...vus) <= 24, "24 visiteurs au plus par salon");
  assert(v.every((c) => !c.moi.players.some((q) => q.name === "Privé"))); partir(p, ...v);
});
await essai("un message trop gros ferme la connexion", async () => {
  const a = await entrer("Gros", { salon: code() }); a.dire("x".repeat(20_000)); await attendre(300); assert.equal(a.ferme, 4002);
});
await essai("après le sommeil de l'objet, les visiteurs sont toujours là", async () => {
  const salon = code(), a = await entrer("A9", { salon, hello: { x: 3, z: 4 } }), b = await entrer("B9", { salon });
  await attendre(14_000); a.dire({ t: "geste", g: "salut" }); assert.equal((await b.recevoir("geste")).id, a.moi.id);
  const c = await entrer("C9", { salon }); assert.deepEqual(c.moi.players.map((p) => p.name).sort(), ["A9", "B9"]); assert.equal(c.moi.players.find((p) => p.name === "A9").x, 3); partir(a, b, c);
});
console.log(`${n} vérifications réussies`); process.exit(0);
