// Reçoit le son du micro et le passe à ecoute.js par paquets de 2 048 échantillons. Rien n'est gardé ici.
class Capteur extends AudioWorkletProcessor {
  constructor() { super(); this.tampon = new Float32Array(2048); this.n = 0; }
  process([entree]) {
    const voie = entree && entree[0]; if (!voie) return true;
    for (let i = 0; i < voie.length; i++) {
      this.tampon[this.n++] = voie[i];
      if (this.n === this.tampon.length) { this.port.postMessage(this.tampon, [this.tampon.buffer]); this.tampon = new Float32Array(2048); this.n = 0; }
    }
    return true;
  }
}
registerProcessor('capteur-micro', Capteur);
