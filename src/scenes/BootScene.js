// src/scenes/BootScene.js
import { Storage } from '../utils/storage.js';

export default class BootScene extends Phaser.Scene {
  constructor(){ super('Boot'); }
  preload(){
    // Generate tiny beep samples via WebAudio at runtime (no external assets).
    // We'll just prepare nothing here; sounds created in GameScene using AudioContext.

    // Minimal loading bar
    const w = this.scale.width, h = this.scale.height;
    const g = this.add.graphics();
    const barW = Math.min(400, w*0.5), barH = 10;
    const x = (w-barW)/2, y = h*0.6;
    this.load.on('progress', p => {
      g.clear();
      g.fillStyle(0x1e2a3a, 1).fillRoundedRect(x, y, barW, barH, 5);
      g.fillStyle(0x62e8c2, 1).fillRoundedRect(x, y, barW*p, barH, 5);
    });
  }
  create(){
    // Ensure storage defaults
    Storage.init();
    this.scene.start('Menu');
  }
}
