// src/ui/controls.js
export function addTouchControls(scene){
  // On-screen rotate buttons
  const w = scene.scale.width, h = scene.scale.height;
  const btnSize = 52, pad = 14;
  const left = scene.add.rectangle(pad+btnSize/2, h - pad - btnSize/2, btnSize, btnSize, 0x17202a).setStrokeStyle(2,0x2b3b4f);
  const right = scene.add.rectangle(pad*2+btnSize+btnSize/2, h - pad - btnSize/2, btnSize, btnSize, 0x17202a).setStrokeStyle(2,0x2b3b4f);
  const ltxt = scene.add.text(left.x, left.y, 'Q', { fontSize:'18px', color:'#e9eef5'}).setOrigin(0.5);
  const rtxt = scene.add.text(right.x, right.y, 'E', { fontSize:'18px', color:'#e9eef5'}).setOrigin(0.5);
  ;[left,right].forEach(b=> b.setScrollFactor(0).setDepth(10).setInteractive({useHandCursor:true}));
  ltxt.setDepth(11); rtxt.setDepth(11);

  left.on('pointerdown', ()=> { scene.keyQ.isDown = true; });
  left.on('pointerup',   ()=> { scene.keyQ.isDown = false; });
  right.on('pointerdown',()=> { scene.keyE.isDown = true; });
  right.on('pointerup',  ()=> { scene.keyE.isDown = false; });

  // Swipe to move
  let startX=0, startY=0, swiping=false;
  scene.input.on('pointerdown', (p)=>{ startX=p.x; startY=p.y; swiping=true; });
  scene.input.on('pointerup', (p)=>{
    if(!swiping) return; swiping=false;
    const dx = p.x - startX, dy = p.y - startY;
    const absx = Math.abs(dx), absy=Math.abs(dy);
    if(Math.max(absx,absy) < 24) return;
    if(absx > absy){
      // left/right
      const evt = new KeyboardEvent('keydown', { key: dx<0 ? 'ArrowLeft' : 'ArrowRight' });
      document.dispatchEvent(evt);
    } else {
      const evt = new KeyboardEvent('keydown', { key: dy<0 ? 'ArrowUp' : 'ArrowDown' });
      document.dispatchEvent(evt);
    }
  });
}
