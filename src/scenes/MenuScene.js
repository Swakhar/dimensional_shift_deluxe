// src/scenes/MenuScene.js
import { ALL_LEVELS } from '../levels/levels.js';
import { Storage } from '../utils/storage.js';

export default class MenuScene extends Phaser.Scene {
  constructor(){ super('Menu'); }

  create(){
    const w = this.scale.width, h = this.scale.height;
    this.add.text(w/2, 70, 'Dimensional Shift', { fontSize: '48px', fontFamily: 'sans-serif', color: '#e9eef5'}).setOrigin(0.5);
    this.add.text(w/2, 110, 'Rotate across dimensions to solve each puzzle', { fontSize: '18px', color:'#9bb1c9'}).setOrigin(0.5);

    const grid = this.add.container();
    const cols = 5;
    const cellW = 160, cellH = 90;
    const marginX = (w - cols*cellW)/2;
    const marginY = 160;
    const completed = Storage.getCompleted();

    ALL_LEVELS.forEach((lvl, i) => {
      const row = Math.floor(i/cols);
      const col = i%cols;
      const x = marginX + col*cellW + cellW/2;
      const y = marginY + row*cellH + cellH/2;

      const card = this.add.rectangle(x, y, cellW-14, cellH-14, 0x17202a, 1).setStrokeStyle(2, 0x2b3b4f);
      const label = this.add.text(x, y-16, `Level ${i+1}`, { fontSize:'20px', color:'#e9eef5'}).setOrigin(0.5);
      const size = `${lvl.gridSize}×${lvl.gridSize}`;
      const diff = lvl.gridSize <= 8 ? 'Easy' : (lvl.gridSize<=10?'Medium':'Hard');
      const meta = this.add.text(x, y+10, `${size} • ${diff}`, { fontSize:'14px', color:'#9bb1c9'}).setOrigin(0.5);

      const check = completed.includes(i) ? '✓' : '';
      const tag = this.add.text(x+cellW/2-36, y-cellH/2+12, check, { fontSize:'20px', color:'#62e8c2' }).setOrigin(0.5);

      card.setInteractive({ useHandCursor:true }).on('pointerup', () => {
        this.scene.start('Game', { levelIndex: i });
      });

      grid.add([card, label, meta, tag]);
    });

    // Tiny legend
    this.add.text(w/2, h-28, 'Progress saves automatically • Works with mouse/keyboard or touch', { fontSize:'14px', color:'#738aac'}).setOrigin(0.5);
  }
}
