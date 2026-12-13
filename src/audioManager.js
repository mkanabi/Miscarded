// src/audioManager.js
// Two independent settings, both remembered between visits:
//  - music:   background music, only plays while waiting in the lobby (on by default, can be muted)
//  - effects: every sound effect, everywhere (on by default, can be turned off)
import sfx from './sfx';

const MUSIC_KEY = 'musicEnabled';
const SFX_KEY = 'sfxEnabled';

const readPref = (key) => typeof localStorage === 'undefined' || localStorage.getItem(key) !== 'false';
const writePref = (key, value) => localStorage.setItem(key, String(value));

class AudioManager {
  constructor() {
    this.backgroundMusic = new Audio('/assets/background-music.mp3');
    this.backgroundMusic.loop = true;
    this.backgroundMusic.volume = 0.08;
    this.buttonClickSound = new Audio('/assets/button-click.mp3');
    this.gameStartSound = new Audio('/assets/game-start.mp3');
    this.gameStartSound.volume = 0.06;
    this.failSound = new Audio('/assets/fail.mp3');
    this.failSound.volume = 0.06;

    this.musicEnabled = readPref(MUSIC_KEY);
    this.sfxEnabled = readPref(SFX_KEY);
    this.inLobby = false;
    this.ducked = false; // music briefly paused under a long effect
    this.duckTimer = null;
    this.listeners = new Set();

    // Browsers block audio until the first tap/key on the page. If something tried to play before
    // that (e.g. opening a QR join link straight into the lobby), start it on the first gesture.
    if (typeof document !== 'undefined') {
      const unlock = () => {
        sfx.unlock();
        this.syncMusic();
      };
      document.addEventListener('pointerdown', unlock);
      document.addEventListener('keydown', unlock);
    }
  }

  // ---- settings (the header buttons subscribe to changes) ----

  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  notify() {
    this.listeners.forEach((listener) => listener());
  }

  toggleMusic() {
    this.musicEnabled = !this.musicEnabled;
    writePref(MUSIC_KEY, this.musicEnabled);
    this.syncMusic();
    this.notify();
  }

  toggleSfx() {
    this.sfxEnabled = !this.sfxEnabled;
    writePref(SFX_KEY, this.sfxEnabled);
    if (this.sfxEnabled) {
      sfx.unlock();
      this.play('enabled');
    }
    this.notify();
  }

  // ---- music: only in the lobby ----

  enterLobby() {
    this.inLobby = true;
    this.syncMusic();
  }

  leaveLobby() {
    this.inLobby = false;
    this.syncMusic();
  }

  syncMusic() {
    const shouldPlay = this.musicEnabled && this.inLobby && !this.ducked;
    if (shouldPlay && this.backgroundMusic.paused) {
      this.backgroundMusic.play().catch(() => {
        /* Blocked until the first gesture – the unlock listener retries. */
      });
    } else if (!shouldPlay && !this.backgroundMusic.paused) {
      this.backgroundMusic.pause();
    }
    if (!this.musicEnabled || !this.inLobby) this.backgroundMusic.currentTime = 0;
  }

  // ---- sound effects ----

  // Synthesised effect from sfx.js: play('deal'), play('tick', 3), …
  play(name, ...args) {
    if (!this.sfxEnabled || typeof sfx[name] !== 'function') return;
    try {
      sfx[name](...args);
    } catch {
      /* Web Audio unavailable – ignore. */
    }
  }

  playSample(sound) {
    if (!this.sfxEnabled) return;
    sound.currentTime = 0;
    sound.play().catch(() => {});
  }

  // Longer samples briefly pause ("duck") the lobby music, then let it continue.
  playDucked(sound, resumeAfterMs) {
    if (!this.sfxEnabled) return;
    clearTimeout(this.duckTimer);
    this.ducked = true;
    this.syncMusic();
    this.playSample(sound);
    this.duckTimer = setTimeout(() => {
      this.ducked = false;
      this.syncMusic();
    }, resumeAfterMs);
  }

  playButtonClick() {
    this.playSample(this.buttonClickSound);
  }

  playGameStart() {
    this.playDucked(this.gameStartSound, 4000);
  }

  playFail() {
    this.playDucked(this.failSound, 1500);
  }

  // Lobby chime when the player count goes up or down (ignores the first load).
  playersChanged(previous, next) {
    if (previous === null || previous === undefined || previous === next) return;
    this.play(next > previous ? 'join' : 'leave');
  }
}

export default new AudioManager();
