import { afterEach, describe, expect, it, vi } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { estPerime, extraire, lireBandeaux } from "./ville-bandeaux";

const LE_24 = new Date("2026-12-24T10:00:00Z");
const PHYSIOMINS = `<style>.saito-topbar{}</style><div class="saito-topbar" id="saito-topbar" role="region"><ul>
<li class="saito-topbar__slide saito-topbar__slide--rating is-active" aria-label="1 / 2"><p><span class="saito-topbar__stars" aria-label="Note moyenne : 4,8 sur 5"><svg><path d="M1"/></svg></span>
<strong class="saito-topbar__score">4,8/5</strong> <span class="saito-topbar__text saito-topbar__text--long">Nos clients nous font confiance depuis 1985</span> <span class="saito-topbar__text saito-topbar__text--short">Clients satisfaits depuis 1985</span></p></li>
<li class="saito-topbar__slide saito-topbar__slide--promo"><div class="saito-topbar__content"><p>Offre 24 h -30&nbsp;% dès 75 € d&#039;achat avec le code <strong>PHS30</strong></p></div></li></ul></div>`;
const JOZZ = `<div id="wpfront-notification-bar" class="top"><div class="wpfront-message wpfront-div"> Dès 30 € d&rsquo;achat, une surprise vous attend ! </div></div>`;
const PUREDEN = `<div class="header-above-center header-col-center"><div class="header-text"><span>Dès 2 produits achetés, Soin Jeunesse offert ·</span> <a href="/x">Découvrir l’offre</a></div></div>`;

describe("bandeaux des sites", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("lit le texte de chaque bandeau, sans boutons ni doublon pour téléphone", () => {
    expect(extraire("physiomins", PHYSIOMINS, LE_24)).toEqual(["4,8/5 Nos clients nous font confiance depuis 1985", "Offre 24 h -30 % dès 75 € d'achat avec le code PHS30"]);
    expect(extraire("jozz", JOZZ, LE_24)).toEqual(["Dès 30 € d’achat, une surprise vous attend !"]);
    expect(extraire("pureden", PUREDEN, LE_24)).toEqual(["Dès 2 produits achetés, Soin Jeunesse offert"]);
  });

  it("n'affiche rien quand le bandeau a disparu du site", () => {
    expect(extraire("jozz", "<body><p>Dès 30 € d’achat</p></body>", LE_24)).toEqual([]);
    expect(extraire("senteurs", JOZZ, LE_24)).toEqual([]);
  });

  it("écarte une offre dont la date de fin est passée", () => {
    expect(estPerime("Jusqu’à -40 % jusqu’au 30 novembre 2026", LE_24)).toBe(true);
    expect(estPerime("Offert jusqu'au 24 décembre", LE_24)).toBe(false);
    expect(estPerime("Offert jusqu'au dimanche 20 décembre", LE_24)).toBe(true);
    expect(estPerime("Offert jusqu'au 5 janvier", LE_24)).toBe(false);
    expect(estPerime("Offert jusqu'au 1er août 2027", LE_24)).toBe(false);
    expect(estPerime("Une surprise vous attend", LE_24)).toBe(false);
  });

  it("garde les autres marques quand un site ne répond pas", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.stubGlobal("fetch", vi.fn(async (url: string) => (url.includes("jozz") ? new Response(JOZZ) : url.includes("pureden") ? new Response(PUREDEN) : new Response("", { status: 503 }))));
    const lus = await lireBandeaux();
    expect(lus.jozz).toHaveLength(1);
    expect(lus.pureden).toHaveLength(1);
    expect(lus).not.toHaveProperty("physiomins");
  });
});

describe("données des vitrines", () => {
  const lire = (f: string) => JSON.parse(readFileSync(`public/ville/catalogue/${f}`, "utf8"));
  const vitrines = lire("vitrines.json");
  const gamme = lire("gamme.json");

  it.each(["senteurs", "physiomins", "jozz", "pureden"])("%s : film, produits connus et phrases sans promotion", (b) => {
    const v = vitrines[b];
    expect(existsSync(`public/ville/ecrans/${b}.mp4`) && existsSync(`public/ville/ecrans/${b}.webp`)).toBe(true);
    const connus = new Set(gamme[b].produits.map((p: { id: string }) => p.id));
    const refs = [v.gauche.geant, v.droite.geant, ...[v.gauche.affiche, v.gauche.autour, v.droite.ecran, v.droite.autour].flat(2).flatMap((r: string) => r.split(" "))];
    expect(refs.filter((r: string) => !/^(\*\d|g:)/.test(r) && !connus.has(r))).toEqual([]);
    expect(v.messages.length).toBeGreaterThan(0);
    expect(v.messages.filter((m: string) => /€|offert|remise|promo|code|-\s?\d+\s?%/i.test(m))).toEqual([]);
  });
});
