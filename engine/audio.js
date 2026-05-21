/**
 * @file audio.js
 * @description Gestionnaire de sons procéduraux via Web Audio API.
 *   Singleton `audio` — appeler audio.init() au premier input utilisateur
 *   (politique autoplay), puis audio.play(soundName) pour déclencher un son.
 * @dependencies aucune
 */
class AudioManager {
  constructor() {
    this._ctx = null;
  }

  init() {
    if (this._ctx) return;
    try { this._ctx = new (window.AudioContext || window.webkitAudioContext)(); }
    catch { /* pas de support */ }
  }

  play(name) {
    if (!this._ctx) return;
    if (this._ctx.state === 'suspended') this._ctx.resume();
    switch (name) {
      case 'jump':        this._jump();        break;
      case 'coin':        this._coin();        break;
      case 'block':       this._block();       break;
      case 'stomp':       this._stomp();       break;
      case 'mushroom':    this._mushroom();    break;
      case 'star':        this._star();        break;
      case 'powerUp':     this._powerUp();     break;
      case 'hurt':        this._hurt();        break;
      case 'die':         this._die();         break;
      case 'shellKick':   this._shellKick();   break;
      case 'brickBreak':  this._brickBreak();  break;
      case 'oneUp':       this._oneUp();       break;
      case 'timeWarning': this._timeWarning(); break;
    }
  }

  // D1 — Saut
  _jump() {
    const { now, osc, gain } = this._node('square', 0.3);
    osc.frequency.setValueAtTime(200, now);
    osc.frequency.linearRampToValueAtTime(600, now + 0.08);
    gain.gain.linearRampToValueAtTime(0, now + 0.12);
    osc.start(now); osc.stop(now + 0.12);
  }

  // D2 — Pièce
  _coin() {
    const ctx = this._ctx; const now = ctx.currentTime;
    for (const [t, f, d] of [[0, 660, 0.06], [0.06, 880, 0.08]]) {
      const o = ctx.createOscillator(); const g = ctx.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(f, now + t);
      g.gain.setValueAtTime(0.4, now + t); g.gain.linearRampToValueAtTime(0, now + t + d);
      o.connect(g); g.connect(ctx.destination); o.start(now + t); o.stop(now + t + d);
    }
  }

  // D3 — Bloc frappé
  _block() {
    const { now, osc, gain } = this._node('sawtooth', 0.2);
    osc.frequency.setValueAtTime(150, now);
    osc.frequency.linearRampToValueAtTime(80, now + 0.06);
    gain.gain.linearRampToValueAtTime(0, now + 0.06);
    osc.start(now); osc.stop(now + 0.06);
  }

  // D4 — Stomp Goomba
  _stomp() {
    const { now, osc, gain } = this._node('square', 0.35);
    osc.frequency.setValueAtTime(300, now);
    osc.frequency.linearRampToValueAtTime(100, now + 0.1);
    gain.gain.linearRampToValueAtTime(0, now + 0.1);
    osc.start(now); osc.stop(now + 0.1);
  }

  // Champignon (collecte) — bonus sur Super Mario déjà grand
  _mushroom() {
    const ctx = this._ctx; const now = ctx.currentTime;
    for (const [t, f] of [[0, 330], [0.06, 392], [0.12, 494], [0.18, 587]]) {
      const o = ctx.createOscillator(); const g = ctx.createGain();
      o.type = 'square'; o.frequency.setValueAtTime(f, now + t);
      g.gain.setValueAtTime(0.3, now + t); g.gain.linearRampToValueAtTime(0, now + t + 0.055);
      o.connect(g); g.connect(ctx.destination); o.start(now + t); o.stop(now + t + 0.06);
    }
  }

  // Étoile
  _star() {
    const ctx = this._ctx; const now = ctx.currentTime;
    for (const [t, f] of [[0, 660], [0.07, 880], [0.14, 1100], [0.21, 880]]) {
      const o = ctx.createOscillator(); const g = ctx.createGain();
      o.type = 'square'; o.frequency.setValueAtTime(f, now + t);
      g.gain.setValueAtTime(0.22, now + t); g.gain.linearRampToValueAtTime(0, now + t + 0.06);
      o.connect(g); g.connect(ctx.destination); o.start(now + t); o.stop(now + t + 0.06);
    }
  }

  // A3 — Transformation champignon (sweep ascendant)
  _powerUp() {
    const { now, osc, gain } = this._node('square', 0.4);
    osc.frequency.setValueAtTime(150, now);
    osc.frequency.linearRampToValueAtTime(600, now + 0.4);
    gain.gain.setValueAtTime(0.4, now);
    gain.gain.linearRampToValueAtTime(0, now + 0.4);
    osc.start(now); osc.stop(now + 0.4);
  }

  // A4 — Dégât (SUPER → SMALL)
  _hurt() {
    const { now, osc, gain } = this._node('square', 0.4);
    osc.frequency.setValueAtTime(400, now);
    osc.frequency.linearRampToValueAtTime(100, now + 0.3);
    gain.gain.setValueAtTime(0.4, now);
    gain.gain.linearRampToValueAtTime(0, now + 0.3);
    osc.start(now); osc.stop(now + 0.3);
  }

  // A4 — Mort (SMALL touché)
  _die() {
    const ctx = this._ctx; const now = ctx.currentTime;
    for (const [t, f] of [[0, 440], [0.12, 494], [0.24, 220], [0.36, 175], [0.48, 150]]) {
      const o = ctx.createOscillator(); const g = ctx.createGain();
      o.type = 'square'; o.frequency.setValueAtTime(f, now + t);
      g.gain.setValueAtTime(0.35, now + t); g.gain.linearRampToValueAtTime(0, now + t + 0.1);
      o.connect(g); g.connect(ctx.destination); o.start(now + t); o.stop(now + t + 0.11);
    }
  }

  // B1 — Koopa carapace lancée
  _shellKick() {
    const { now, osc, gain } = this._node('square', 0.5);
    osc.frequency.setValueAtTime(180, now);
    osc.frequency.linearRampToValueAtTime(60, now + 0.05);
    gain.gain.linearRampToValueAtTime(0, now + 0.05);
    osc.start(now); osc.stop(now + 0.05);
  }

  // C3 — Destruction brique
  _brickBreak() {
    const { now, osc, gain } = this._node('sawtooth', 0.35);
    osc.frequency.setValueAtTime(200, now);
    osc.frequency.linearRampToValueAtTime(50, now + 0.08);
    gain.gain.setValueAtTime(0.35, now);
    gain.gain.linearRampToValueAtTime(0, now + 0.08);
    osc.start(now); osc.stop(now + 0.08);
  }

  // 1-UP
  _oneUp() {
    const ctx = this._ctx; const now = ctx.currentTime;
    for (const [t, f] of [[0, 523], [0.08, 659], [0.16, 784], [0.24, 1047]]) {
      const o = ctx.createOscillator(); const g = ctx.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(f, now + t);
      g.gain.setValueAtTime(0.4, now + t); g.gain.linearRampToValueAtTime(0, now + t + 0.075);
      o.connect(g); g.connect(ctx.destination); o.start(now + t); o.stop(now + t + 0.08);
    }
  }

  // Time warning
  _timeWarning() {
    const { now, osc, gain } = this._node('square', 0.3);
    osc.frequency.setValueAtTime(440, now);
    gain.gain.setValueAtTime(0.3, now);
    gain.gain.linearRampToValueAtTime(0, now + 0.08);
    osc.start(now); osc.stop(now + 0.08);
  }

  _node(type, initialGain) {
    const ctx  = this._ctx; const now = ctx.currentTime;
    const osc  = ctx.createOscillator(); const gain = ctx.createGain();
    osc.type = type; gain.gain.setValueAtTime(initialGain, now);
    osc.connect(gain); gain.connect(ctx.destination);
    return { now, osc, gain };
  }
}

export const audio = new AudioManager();
