// Regarder de près sans prendre le produit : on se penche vers ce qu'on vise, on se baisse si c'est bas, et le regard se resserre.
// Clic droit maintenu, molette, touche F, ou bouton loupe au doigt.
import * as THREE from 'three';

export function creerLoupe({ camera, settings, player, afficher }) {
  let k = 0, niveau = 0, tenu = false, serre = 0, serreBut = 0, D = 2, vu = -1; const dir = new THREE.Vector3(), P = new THREE.Vector3(), oeil = new THREE.Vector3(), E = new THREE.Euler(0, 0, 0, 'YXZ');
  const but = () => Math.max(niveau, tenu ? .68 : 0);
  return {
    get k() { return k; }, get but() { return but(); }, facteur:() => camera.fov / settings.fov,
    tenir(v) { tenu = v; }, molette(d) { niveau = Math.max(0, Math.min(1, but() - Math.sign(d) * Math.min(.22, Math.abs(d) * .0018))); if (niveau < .04) niveau = 0; tenu = false; },
    bascule() { niveau = but() > .2 ? 0 : .68; tenu = false; }, lacher() { niveau = 0; tenu = false; },
    /** Cadre de conversation, de 0 à 1 : le champ se resserre, sans se pencher. */
    serrer(v) { serreBut = v; },
    vise(point) { if (point) { const d = point.distanceTo(player.pos); D += (Math.min(3.2, d) - D) * .25; } else D += (3 - D) * .06; },
    /** À appeler une fois la caméra posée aux yeux du visiteur. */
    appliquer(dt, marche, premiere) {
      if (marche && niveau) niveau = Math.max(0, niveau - dt * 1.6);   // en marchant, on se redresse
      k += (but() - k) * Math.min(1, dt * 7); if (k < .002) k = 0;
      serre += (serreBut - serre) * Math.min(1, dt * 4); if (serre < .002) serre = 0;
      const f = settings.fov * Math.pow(22 / settings.fov, k * .82) * (1 - .3 * serre); if (Math.abs(camera.fov - f) > .02) { camera.fov = f; camera.updateProjectionMatrix(); }
      const n = Math.round(k * 20); if (n !== vu) { vu = n; afficher(k, settings.fov * (1 - .3 * serre) / f); }
      if (!k || !premiere) return;
      oeil.copy(camera.position); dir.set(0, 0, -1).applyEuler(E.set(player.pitch, player.yaw, 0)); P.copy(oeil).addScaledVector(dir, D);
      const proche = Math.max(0, 1 - Math.max(0, D - 1.9) / 1.0), a = k * proche, baisse = Math.max(0, Math.min(.62, oeil.y - (P.y + .16))) * a, avance = Math.max(0, Math.min(.42, D - .62)) * a, h = Math.hypot(dir.x, dir.z) || 1;
      camera.position.x += dir.x / h * avance; camera.position.z += dir.z / h * avance; camera.position.y -= baisse;
      camera.rotation.x = Math.atan2(P.y - camera.position.y, Math.max(.05, Math.hypot(P.x - camera.position.x, P.z - camera.position.z)));   // le point visé reste sous le réticule
    },
  };
}
