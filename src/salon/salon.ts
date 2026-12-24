// Le salon de la ville : un Durable Object par salon, qui relie en direct les visiteurs présents.
//
// Rien n'est enregistré : pseudos, positions et messages ne vivent que le temps de la connexion.
// Seule exception, pour qu'un visiteur exclu ne revienne pas aussitôt : une empreinte illisible de son
// adresse, salée au hasard chaque jour et effacée au bout de 15 minutes.
//
// Coût : tout tient dans l'offre gratuite. Quand personne ne bouge, l'objet s'endort (hibernation) sans
// couper les connexions, et les positions partent en un seul paquet par dixième de seconde.

import { DurableObject } from "cloudflare:workers";
import {
  Debit, PORTEE_CHAT, PORTEE_VOIX, RAYON_FONTAINE,
  lireApparence, lireGeste, lirePosition, lireProduit, lireSignal, modererMessage, modererPseudo,
  type Position,
} from "./regles";

export interface EnvSalon {
  SALON: DurableObjectNamespace<Salon>;
  /** « ferme » coupe le multijoueur sans nouvelle version du site. */
  VILLE_SALON?: string;
  /** Relais de la voix (Cloudflare Realtime TURN), facultatif. */
  TURN_KEY_ID?: string;
  TURN_KEY_API_TOKEN?: string;
}

const PLACES = 24;               // par salon
const PAR_ADRESSE = 4;           // connexions par adresse : une famille, pas une armée de robots
const CADENCE = 100;             // ms entre deux paquets de positions
const TAILLE_MAX = 16_000;       // une négociation vocale fait 2 à 6 ko
const MUET = 60_000;
const EXCLU = 15 * 60_000;
const SIGNALEMENTS = 3;          // personnes différentes qui doivent signaler un visiteur
const FEU_FENETRE = 6_000;
const FEU_REPOS = 90_000;
const SILENCE = 90_000;          // sans signe de vie, une connexion est considérée comme perdue

/** Ce qui survit au sommeil de l'objet, attaché à chaque connexion. */
type Fiche = Position & {
  id: string; name: string; h: string; a: number[] | null; r: string | null; voice: boolean; abs: boolean; muet: number;
};
/** Ce qui peut se perdre sans dommage. */
type Memoire = {
  tout: Debit; chat: Debit; geste: Debit; look: Debit; signal: Debit; voix: Debit;
  dernier: string; dernierT: number; fautes: number; applaudi: number; depuis: number;
};
type Securite = { jour: string; sel: string; exclus: Record<string, number> };

export class Salon extends DurableObject<EnvSalon> {
  private fiches = new Map<WebSocket, Fiche>();
  private memoires = new Map<WebSocket, Memoire>();
  private bouges = new Set<WebSocket>();
  private envoiPrevu = false;
  private securite: Securite = { jour: "", sel: "", exclus: {} };
  private plaintes = new Map<string, Set<string>>();
  private dernierFeu = 0;
  private ice: { liste: unknown[]; fin: number } | null = null;

  constructor(ctx: DurableObjectState, env: EnvSalon) {
    super(ctx, env);
    // « ping » est répondu sans réveiller l'objet : gratuit
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair("ping", "pong"));
    for (const ws of ctx.getWebSockets()) {
      const f = ws.deserializeAttachment() as Fiche | null;
      if (f) this.fiches.set(ws, f);
    }
    ctx.blockConcurrencyWhile(async () => {
      this.securite = (await ctx.storage.get<Securite>("securite")) ?? this.securite;
    });
  }

  async fetch(req: Request): Promise<Response> {
    if (req.headers.get("Upgrade") !== "websocket") return new Response(null, { status: 426 });
    this.oublierPerdus();
    if (this.ctx.getWebSockets().length >= PLACES) return new Response("plein", { status: 409 });
    const h = await this.empreinte(req.headers.get("CF-Connecting-IP") ?? "local");
    if ((this.securite.exclus[h] ?? 0) > Date.now()) return new Response("exclu", { status: 403 });
    if (this.ctx.getWebSockets(h).length >= PAR_ADRESSE) return new Response("trop de connexions", { status: 429 });
    const { 0: client, 1: serveur } = new WebSocketPair();
    this.ctx.acceptWebSocket(serveur, [h]);
    // Une connexion qui ne se présente pas ne garde pas une place
    setTimeout(() => { if (!this.fiches.has(serveur)) this.fermer(serveur, 4000, "sans présentation"); }, 10_000);
    return new Response(null, { status: 101, webSocket: client });
  }

  async webSocketMessage(ws: WebSocket, brut: string | ArrayBuffer): Promise<void> {
    const t = Date.now();
    const mem = this.memoire(ws, t);
    if (typeof brut !== "string" || brut.length > TAILLE_MAX) return this.fermer(ws, 4002, "message refusé");
    if (!mem.tout.prendre(t)) {
      if (++mem.fautes > 200) this.fermer(ws, 4002, "trop de messages");
      return;
    }
    let m: Record<string, unknown>;
    try { m = JSON.parse(brut); } catch { return; }
    if (!m || typeof m !== "object") return;
    const f = this.fiches.get(ws);
    if (!f) { if (m.t === "hello") await this.accueillir(ws, m); return; }

    switch (m.t) {
      case "pos": {
        const p = lirePosition(m);
        if (p) { Object.assign(f, p); this.bouges.add(ws); this.prevoirEnvoi(); }
        break;
      }
      case "chat": this.chat(ws, f, mem, m.text, t); break;
      case "geste": {
        const g = lireGeste(m.g);
        if (!g || !mem.geste.prendre(t)) break;
        this.diffuser({ t: "geste", id: f.id, g }, ws);
        if (g === "bravo") this.applaudir(f, mem, t);
        break;
      }
      case "montre": {
        const r = m.r === null ? null : lireProduit(m.r);
        if (r === f.r || !mem.look.prendre(t)) break;
        f.r = r; this.garder(ws, f); this.diffuser({ t: "montre", id: f.id, r }, ws);
        break;
      }
      case "look": {
        const a = lireApparence(m.a);
        if (!a || !mem.look.prendre(t)) break;
        f.a = a; this.garder(ws, f); this.diffuser({ t: "look", id: f.id, a }, ws);
        break;
      }
      case "absent":
        if (f.abs === !!m.on || !mem.look.prendre(t)) break;
        f.abs = !!m.on; this.garder(ws, f); this.diffuser({ t: "absent", id: f.id, on: f.abs }, ws);
        break;
      case "voice": {
        if (f.voice === !!m.on || !mem.voix.prendre(t)) break;
        const on = !!m.on;
        if (on) this.diffuser({ t: "ice", ice: await this.relais() });
        if (this.fiches.get(ws) !== f) break; // parti pendant l'attente du relais
        f.voice = on; this.garder(ws, f); this.diffuser({ t: "voice", id: f.id, on }, ws);
        break;
      }
      case "signal": {
        const data = lireSignal(m.data), cible = this.trouver(m.to);
        if (!data || !cible || !mem.signal.prendre(t)) break;
        const [autre, g] = cible;
        if ((f.voice || g.voice || data.fin) && Math.hypot(f.x - g.x, f.z - g.z) < PORTEE_VOIX) this.envoyer(autre, { t: "signal", from: f.id, data });
        break;
      }
      case "signaler": await this.signaler(f, m.id); break;
    }
  }

  webSocketClose(ws: WebSocket): void { this.partir(ws); }
  webSocketError(ws: WebSocket): void { this.partir(ws); }

  /** Efface les exclusions terminées : aucune empreinte ne reste au-delà. */
  async alarm(): Promise<void> {
    const t = Date.now();
    for (const [h, fin] of Object.entries(this.securite.exclus)) if (fin <= t) delete this.securite.exclus[h];
    await this.garderSecurite();
  }

  /* ---------- Arrivée et départ ---------- */

  private async accueillir(ws: WebSocket, m: Record<string, unknown>) {
    const autres = [...this.fiches.values()];
    let id: string;
    do id = String(1 + Math.floor(Math.random() * 1e6)); while (autres.some((f) => f.id === id));
    const p = lirePosition(m) ?? { x: 0, z: 9, gy: 0, yaw: 0, seat: 0 as const };
    const f: Fiche = {
      ...p, id, name: modererPseudo(m.name, new Set(autres.map((o) => o.name.toLowerCase()))),
      h: this.ctx.getTags(ws)[0] ?? "", a: lireApparence(m.a), r: null, voice: false, abs: false, muet: 0,
    };
    this.fiches.set(ws, f);
    this.garder(ws, f);
    this.diffuser({ t: "join", ...this.publique(f) }, ws);
    const ice = autres.some((o) => o.voice) ? await this.relais() : undefined;
    this.envoyer(ws, { t: "welcome", v: 2, id, name: f.name, ice, players: [...this.fiches.values()].filter((o) => o !== f).map((o) => this.publique(o)) });
  }

  /** Ce que les autres visiteurs voient : ni l'empreinte, ni l'état de modération. */
  private publique({ id, name, x, z, gy, yaw, seat, a, r, voice, abs }: Fiche) {
    return { id, name, x, z, gy, yaw, seat, a, r, voice, abs };
  }

  private partir(ws: WebSocket) {
    const f = this.fiches.get(ws);
    this.fiches.delete(ws); this.memoires.delete(ws); this.bouges.delete(ws);
    if (f) { this.plaintes.delete(f.id); this.diffuser({ t: "leave", id: f.id }); }
  }

  private fermer(ws: WebSocket, code: number, raison: string) {
    this.partir(ws);
    try { ws.close(code, raison); } catch { /* déjà fermée */ }
  }

  /** Onglet tué, réseau coupé : la connexion reste ouverte de notre côté sans plus répondre. */
  private oublierPerdus() {
    const t = Date.now();
    for (const [ws] of this.fiches) {
      const vu = Math.max(this.ctx.getWebSocketAutoResponseTimestamp(ws)?.getTime() ?? 0, this.memoires.get(ws)?.depuis ?? 0);
      if (vu && t - vu > SILENCE) this.fermer(ws, 4001, "sans nouvelles");
    }
  }

  /* ---------- Envois ---------- */

  private envoyer(ws: WebSocket, m: unknown) {
    try { ws.send(typeof m === "string" ? m : JSON.stringify(m)); } catch { /* en cours de fermeture */ }
  }

  private diffuser(m: unknown, sauf?: WebSocket) {
    const s = JSON.stringify(m);
    for (const ws of this.fiches.keys()) if (ws !== sauf) this.envoyer(ws, s);
  }

  /** Les positions reçues pendant un dixième de seconde partent ensemble : un message par visiteur au lieu de vingt. */
  private prevoirEnvoi() {
    if (this.envoiPrevu) return;
    this.envoiPrevu = true;
    setTimeout(() => {
      this.envoiPrevu = false;
      const lot = [...this.bouges].flatMap((ws) => {
        const f = this.fiches.get(ws);
        if (!f) return [];
        this.garder(ws, f);
        return [[f.id, f.x, f.z, f.gy, f.yaw, f.seat]];
      });
      this.bouges.clear();
      if (lot.length && this.fiches.size > 1) this.diffuser({ t: "lot", s: Date.now(), p: lot });
    }, CADENCE);
  }

  private garder(ws: WebSocket, f: Fiche) { ws.serializeAttachment(f); }

  private trouver(id: unknown): [WebSocket, Fiche] | undefined {
    return [...this.fiches].find(([, f]) => f.id === id);
  }

  private memoire(ws: WebSocket, t: number): Memoire {
    let m = this.memoires.get(ws);
    if (!m) {
      m = {
        tout: new Debit(60, 25), chat: new Debit(4, 0.5), geste: new Debit(3, 0.8), look: new Debit(6, 1), signal: new Debit(120, 15), voix: new Debit(4, 0.3),
        dernier: "", dernierT: 0, fautes: 0, applaudi: 0, depuis: t,
      };
      this.memoires.set(ws, m);
    }
    m.depuis = t;
    return m;
  }

  /* ---------- Chat et modération ---------- */

  private chat(ws: WebSocket, f: Fiche, mem: Memoire, brut: unknown, t: number) {
    const dire = (text: string) => this.envoyer(ws, { t: "sys", text });
    if (f.muet > t) return dire(`Vous êtes en sourdine encore ${Math.ceil((f.muet - t) / 1000)} s.`);
    const faute = (raison: string) => {
      if (++mem.fautes < 3) return dire(raison);
      mem.fautes = 0; f.muet = t + MUET; this.garder(ws, f);
      dire(`${raison} Vous êtes en sourdine pendant une minute.`);
    };
    if (!mem.chat.prendre(t)) return faute("Doucement : attendez quelques secondes entre deux messages.");
    const { texte, refus } = modererMessage(brut);
    if (refus === "vide") return;
    if (refus === "haine") { mem.fautes++; return faute("Message refusé : pas de propos haineux ni de menaces."); }
    const cle = texte.toLowerCase();
    if (cle === mem.dernier && t - mem.dernierT < 30_000) return faute("Message déjà envoyé.");
    mem.dernier = cle; mem.dernierT = t;
    let lu = 0;
    for (const [autre, g] of this.fiches) {
      if (autre === ws || Math.hypot(f.x - g.x, f.z - g.z) > PORTEE_CHAT) continue;
      this.envoyer(autre, { t: "chat", id: f.id, name: f.name, x: f.x, z: f.z, text: texte });
      lu++;
    }
    this.envoyer(ws, { t: "echo", text: texte, lu });
  }

  private async signaler(de: Fiche, id: unknown) {
    const cible = this.trouver(id);
    if (!cible || cible[1] === de || cible[1].h === de.h) return;
    const [ws, f] = cible;
    const voix = this.plaintes.get(f.id) ?? new Set<string>();
    voix.add(de.h); this.plaintes.set(f.id, voix);
    if (voix.size < SIGNALEMENTS) return;
    this.securite.exclus[f.h] = Date.now() + EXCLU;
    this.fermer(ws, 4003, "exclu");
    await this.garderSecurite();
  }

  /* ---------- Feu d'artifice : au moins deux visiteurs applaudissent ensemble près de la fontaine ---------- */

  private applaudir(f: Fiche, mem: Memoire, t: number) {
    if (Math.hypot(f.x, f.z) > RAYON_FONTAINE) return;
    mem.applaudi = t;
    if (t - this.dernierFeu < FEU_REPOS) return;
    const avec = [...this.fiches].filter(([ws, g]) => Math.hypot(g.x, g.z) <= RAYON_FONTAINE && t - (this.memoires.get(ws)?.applaudi ?? 0) < FEU_FENETRE).map(([, g]) => g.name);
    if (avec.length < 2) return;
    this.dernierFeu = t;
    this.diffuser({ t: "feu", g: Math.floor(Math.random() * 1e9), avec: avec.slice(0, 4) });
  }

  /* ---------- Empreintes et relais de la voix ---------- */

  private async empreinte(ip: string): Promise<string> {
    const jour = new Date().toISOString().slice(0, 10);
    if (this.securite.jour !== jour) {
      this.securite = { jour, sel: crypto.randomUUID(), exclus: {} };
      await this.garderSecurite();
    }
    // IPv6 : un abonné dispose de tout un bloc /64, on ne regarde que celui-ci
    const base = ip.includes(":") ? bloc64(ip) : ip;
    const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(this.securite.sel + base));
    return [...new Uint8Array(d).slice(0, 12)].map((b) => b.toString(16).padStart(2, "0")).join("");
  }

  private async garderSecurite() {
    await this.ctx.storage.put("securite", this.securite);
    const fins = Object.values(this.securite.exclus);
    if (fins.length) await this.ctx.storage.setAlarm(Math.min(...fins) + 1000);
  }

  private async relais(): Promise<unknown[]> {
    const { TURN_KEY_ID: cle, TURN_KEY_API_TOKEN: jeton } = this.env;
    if (!cle || !jeton) return [];
    if (this.ice && this.ice.fin > Date.now()) return this.ice.liste;
    try {
      const r = await fetch(`https://rtc.live.cloudflare.com/v1/turn/keys/${cle}/credentials/generate-ice-servers`, {
        method: "POST", headers: { Authorization: `Bearer ${jeton}`, "Content-Type": "application/json" },
        body: JSON.stringify({ ttl: 4 * 3600 }), signal: AbortSignal.timeout(2500),
      });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const { iceServers } = (await r.json()) as { iceServers: unknown };
      this.ice = { liste: Array.isArray(iceServers) ? iceServers : [iceServers], fin: Date.now() + 2 * 3600_000 };
      return this.ice.liste;
    } catch (e) {
      console.warn("salon : relais de la voix indisponible", e instanceof Error ? e.message : e);
      return [];
    }
  }
}

function bloc64(ip: string): string {
  const [debut, fin] = ip.split("::");
  const a = debut ? debut.split(":") : [];
  const b = fin ? fin.split(":") : [];
  const tout = fin === undefined ? a : [...a, ...Array<string>(Math.max(0, 8 - a.length - b.length)).fill("0"), ...b];
  return tout.slice(0, 4).map((g) => g.replace(/^0+(?=.)/, "").toLowerCase()).join(":");
}
