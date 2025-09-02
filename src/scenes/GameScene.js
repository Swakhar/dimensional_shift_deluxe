// src/scenes/GameScene.js
import { Storage } from '../utils/storage.js';
import { ALL_LEVELS } from '../levels/levels.js';
import { addTouchControls } from '../ui/controls.js';

// Simple synth beeps using WebAudio
class Beeper {
  constructor(){
    this.ctx = typeof AudioContext !== 'undefined' ? new AudioContext() : (typeof webkitAudioContext !== 'undefined' ? new webkitAudioContext() : null);
  }
  play(freq=440, time=0.07, gain=0.06){
    if(!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    osc.connect(g);
    g.gain.value = gain;
    g.connect(this.ctx.destination);
    const now = this.ctx.currentTime;
    osc.start(now);
    osc.stop(now + time);
  }
}

export default class GameScene extends Phaser.Scene {
  constructor(){ super('Game'); }
  init(data){
    this.levelIndex = data.levelIndex ?? 0;
  }
  create(){
    this.beeper = new Beeper();

    // Load level
    this.level = ALL_LEVELS[this.levelIndex];
    this.gridSize = this.level.gridSize;
    this.tileSize = Math.floor(Math.min(this.scale.width, this.scale.height-60) / this.gridSize);
    this.boardOffsetX = (this.scale.width - this.gridSize*this.tileSize)/2;
    this.boardOffsetY = (this.scale.height - this.gridSize*this.tileSize)/2 + 10;

    this.levels = this.level.slices.map(rows => rows.slice()); // 4 slices
    this.player = { x: this.level.start.x, y: this.level.start.y, w: this.level.start.w };
    this.exit = this.level.exit;

    // Input
    this.cursors = this.input.keyboard.createCursorKeys();
    this.keyQ = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.Q);
    this.keyE = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E);
    this.canRotate = true;

    // Graphics
    this.board = this.add.graphics();
    this.preview = this.add.graphics();

    // UI
    const topY = 16;
    this.title = this.add.text(this.scale.width/2, topY, `Level ${this.levelIndex+1} — ${this.gridSize}×${this.gridSize}`, { fontSize:'20px', color:'#e9eef5'}).setOrigin(0.5,0);
    this.info  = this.add.text(16, topY, '', { fontSize:'14px', color:'#9bb1c9'});
    this.hint  = this.add.text(this.scale.width-16, topY, 'Q/E rotate', { fontSize:'14px', color:'#738aac'}).setOrigin(1,0);

    addTouchControls(this);

    this.drawLevel();
  }

  isWall(x, y, w){
    if(x<0 || y<0 || x>=this.gridSize || y>=this.gridSize) return true;
    return this.levels[w][y][x] === '#';
  }
  canRotateTo(targetW){
    return !this.isWall(this.player.x, this.player.y, targetW);
  }

  update(time, delta){
    let didSomething = false;

    // Movement
    const move = (dx, dy) => {
      const nx = this.player.x + dx, ny = this.player.y + dy;
      if(!this.isWall(nx, ny, this.player.w)){
        this.player.x = nx; this.player.y = ny; didSomething = true; this.beeper.play(600,0.04,0.02);
      } else { this.beeper.play(220,0.04,0.02); }
    };
    if (Phaser.Input.Keyboard.JustDown(this.cursors.left))  move(-1, 0);
    if (Phaser.Input.Keyboard.JustDown(this.cursors.right)) move( 1, 0);
    if (Phaser.Input.Keyboard.JustDown(this.cursors.up))    move( 0,-1);
    if (Phaser.Input.Keyboard.JustDown(this.cursors.down))  move( 0, 1);

    // Rotation
    if(this.keyQ.isDown && this.canRotate){
      const w = (this.player.w + this.levels.length - 1) % this.levels.length;
      if(this.canRotateTo(w)){ this.player.w = w; didSomething = true; this.beeper.play(760,0.05,0.03); }
      else { this.beeper.play(180,0.05,0.03); this.hintFlash('Blocked'); }
      this.canRotate = false;
    }
    if(this.keyE.isDown && this.canRotate){
      const w = (this.player.w + 1) % this.levels.length;
      if(this.canRotateTo(w)){ this.player.w = w; didSomething = true; this.beeper.play(840,0.05,0.03); }
      else { this.beeper.play(180,0.05,0.03); this.hintFlash('Blocked'); }
      this.canRotate = false;
    }
    if(!this.keyQ.isDown && !this.keyE.isDown){ this.canRotate = true; }

    if(didSomething){
      this.drawLevel();
      this.checkWin();
    }
  }

  hintFlash(text){
    this.hint.setText(text);
    this.tweens.add({ targets:this.hint, alpha:0.2, yoyo:true, duration:120, repeat:1, onComplete:()=>{
      this.hint.setAlpha(1); this.hint.setText('Q/E rotate');
    }});
  }

  drawLevel(){
    const t = this.tileSize;
    this.board.clear();
    this.preview.clear();

    // Theming: distinct background pattern per dimension
    const palettes = [
      { bg1:0x14202e, bg2:0x0f1720, wall:0x3e6aa1, exit:0x62e8c2, grid:0x223040 },
      { bg1:0x231a1e, bg2:0x1a1215, wall:0xa14d3e, exit:0xf2a65a, grid:0x2d2226 },
      { bg1:0x17251a, bg2:0x0f1a12, wall:0x3ea15a, exit:0xaef78e, grid:0x223027 },
      { bg1:0x241c2d, bg2:0x1a1422, wall:0x7a56b3, exit:0xd2a6ff, grid:0x2b2036 },
    ];
    const theme = palettes[this.player.w % palettes.length];

    // Tiles
    const slice = this.levels[this.player.w];
    for(let y=0;y<this.gridSize;y++){
      for(let x=0;x<this.gridSize;x++){
        const sx = this.boardOffsetX + x*t;
        const sy = this.boardOffsetY + y*t;
        const isDark = ((x + y) % 2 === 0);
        this.board.fillStyle(isDark ? theme.bg1 : theme.bg2).fillRect(sx, sy, t, t);
        if(slice[y][x] === '#'){
          this.board.fillStyle(theme.wall).fillRect(sx+4, sy+4, t-8, t-8);
        }
      }
    }

    // Grid lines
    this.board.lineStyle(1, theme.grid, 0.9);
    for(let i=0;i<=this.gridSize;i++){
      this.board.beginPath().moveTo(this.boardOffsetX + i*t, this.boardOffsetY).lineTo(this.boardOffsetX + i*t, this.boardOffsetY + this.gridSize*t).strokePath();
      this.board.beginPath().moveTo(this.boardOffsetX, this.boardOffsetY + i*t).lineTo(this.boardOffsetX + this.gridSize*t, this.boardOffsetY + i*t).strokePath();
    }

    // Exit marker (always drawn in its own dimension)
    if(this.player.w === this.exit.w){
      const ex = this.boardOffsetX + this.exit.x*t + 8;
      const ey = this.boardOffsetY + this.exit.y*t + 8;
      this.board.fillStyle(theme.exit).fillRect(ex, ey, t-16, t-16);
    }

    // Player
    const px = this.boardOffsetX + this.player.x*t + t/2;
    const py = this.boardOffsetY + this.player.y*t + t/2;
    this.board.fillStyle(0xffd261).fillCircle(px, py, t/3);

    // Rotation preview arcs (logic-only indicator)
    const r = t/2.2;
    const prevW = (this.player.w + this.levels.length - 1) % this.levels.length;
    const nextW = (this.player.w + 1) % this.levels.length;
    const okPrev = !this.isWall(this.player.x, this.player.y, prevW);
    const okNext = !this.isWall(this.player.x, this.player.y, nextW);
    this.preview.lineStyle(4, okPrev ? 0x62e8c2 : 0xff4d4f).beginPath().arc(px, py, r, Math.PI/2, Math.PI*1.5).strokePath();
    this.preview.lineStyle(4, okNext ? 0x62e8c2 : 0xff4d4f).beginPath().arc(px, py, r, -Math.PI/2, Math.PI/2).strokePath();

    // Mini HUD for (x,y) across dimensions
    const box=12, gap=4, startX=this.scale.width- (box*4+gap*3) - 12, startY= this.title.y + 30;
    for(let w=0; w<4; w++){
      const x=startX + w*(box+gap), y=startY;
      const ok = !this.isWall(this.player.x, this.player.y, w);
      this.preview.fillStyle(ok?0x62e8c2:0xff4d4f).fillRect(x,y,box,box);
      if(w===this.player.w) this.preview.lineStyle(2,0xffffff).strokeRect(x-1,y-1,box+2,box+2);
    }

    // Info
    this.info.setText(`Dim ${this.player.w+1}/4  •  (${this.player.x},${this.player.y})`);
  }

  checkWin(){
    if(this.player.w===this.exit.w && this.player.x===this.exit.x && this.player.y===this.exit.y){
      this.beeper.play(880,0.09,0.05);
      this.time.delayedCall(120, ()=> this.beeper.play(990,0.09,0.05));
      this.time.delayedCall(240, ()=> this.beeper.play(1180,0.12,0.05));
      // Save progress
      Storage.markCompleted(this.levelIndex);
      // Win banner
      const rect = this.add.rectangle(this.scale.width/2, this.scale.height/2, 420, 160, 0x0b1220, 0.95).setStrokeStyle(2,0x2b3b4f);
      const txt1 = this.add.text(rect.x, rect.y-26, 'Level Complete!', { fontSize:'32px', color:'#e9eef5'}).setOrigin(0.5);
      const txt2 = this.add.text(rect.x, rect.y+16, 'Click or Press Enter to continue', { fontSize:'16px', color:'#9bb1c9'}).setOrigin(0.5);
      const cont = ()=> this.scene.start('Menu');
      rect.setInteractive().once('pointerup', cont);
      this.input.keyboard.once('keydown-ENTER', cont);
    }
  }
}
