// Filtre de confort du miroir : lisse la peau, repose les traits et adoucit la lumière, pour se sentir à l'aise pendant l'essai.
// Il ne change ni la forme du visage ni la couleur de peau, et l'écran rappelle que ce n'est pas l'effet des produits.
export const CONFORT = {
  naturel:{ nom:'Naturel', v:{ lisse:.45, repos:.35, eclat:.25, lumiere:'douce' } },
  rajeunissant:{ nom:'Rajeunissant', v:{ lisse:.8, repos:.9, eclat:.4, lumiere:'douce' } },
  eclat:{ nom:'Coup d’éclat', v:{ lisse:.4, repos:.4, eclat:.9, lumiere:'studio' } },
  zoom:{ nom:'Peau de pêche', v:{ lisse:1, repos:.5, eclat:.4, lumiere:'rosee' } },
};
export const LUMIERES = {
  naturelle:{ nom:'Naturelle', rvb:[1, 1, 1], douceur:0 }, douce:{ nom:'Douce', rvb:[1.01, 1, .985], douceur:.12 }, studio:{ nom:'Studio', rvb:[1.03, 1.03, 1.03], douceur:.24 },
  doree:{ nom:'Dorée', rvb:[1.07, 1.0, .88], douceur:.14 }, rosee:{ nom:'Rosée', rvb:[1.05, .985, 1.0], douceur:.14 },
};
export const CRANS = { lisse:'Peau lissée', repos:'Traits reposés (ridules, cernes)', eclat:'Éclat' };
const DEFAUT = { actif:false, prereglage:'naturel', ...CONFORT.naturel.v }, borne = v => Math.min(1, Math.max(0, +v || 0));
export function propre(o) { const f = { ...DEFAUT, ...(o && typeof o === 'object' ? o : {}) }; return { actif:f.actif === true, prereglage:CONFORT[f.prereglage] ? f.prereglage : null, lisse:borne(f.lisse), repos:borne(f.repos), eclat:borne(f.eclat), lumiere:LUMIERES[f.lumiere] ? f.lumiere : 'naturelle' }; }
export function lireFiltre() { try { return propre(JSON.parse(localStorage.getItem('jozz-filtre') || 'null')); } catch { return propre(null); } }
export function garderFiltre(f) { try { localStorage.setItem('jozz-filtre', JSON.stringify(f)); } catch {} }
export const vueFiltres = f => `<div class="ftete"><button class="inter" role="switch" aria-checked="${f.actif}" data-bascule data-f="b"><i></i>Filtre ${f.actif ? 'activé' : 'désactivé'}</button><button class="fx" data-fermer aria-label="Fermer les filtres">×</button></div>
  <div class="puces">${Object.entries(CONFORT).map(([k, p]) => `<button data-pre="${k}" data-f="p${k}" aria-pressed="${f.actif && f.prereglage === k}">${p.nom}</button>`).join('')}</div>
  ${Object.entries(CRANS).map(([k, n]) => `<label class="reglage">${n}<input type="range" data-cran="${k}" data-f="c${k}" min="0" max="1" step=".05" value="${f[k]}" ${f.actif ? '' : 'disabled'}></label>`).join('')}
  <p class="ftitre">Lumière</p><div class="puces">${Object.entries(LUMIERES).map(([k, l]) => `<button data-lum="${k}" data-f="l${k}" aria-pressed="${f.actif && f.lumiere === k}">${l.nom}</button>`).join('')}</div>
  <p class="fnote">Le filtre embellit l’image, ce n’est pas l’effet des produits. Pour choisir une teinte, préférez la lumière naturelle.</p>`;
