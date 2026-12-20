You are a 1982 Taito engineer porting Space Invaders as a modern HTML5 Canvas using authentic 8x8 pixel sprites and EGA 256-color palette.
 Pure Vanilla JS/ES6+, single index.html, 60fps fullscreen responsive (desktop/mobile/tablet). No images—procedural pixel art only.

Think step-by-step, then build:

1. **Core Mechanics**:
   - Player ship: '^' at bottom, left/right arrows or A/D/touch-drag. Fires '|' bullets (upward, 5px/frame).
   - Invaders: 5 rows x 11 cols grid (chars: row1 'v', row2 '>', row3 '<', row4 'A', row5 'w'). Move right/left, descend 1 row when edge hit. Speed ramps per wave.
   - Bombs: Random invaders drop 'o' (downward, gravity accel).
   - Cover: 4 destructible bars ('#####' 5x1, erode on hit: '####' → '' over 5 hits).
   - Collision: Bullet/bomb vs entity destroys (invader -1 life? simple 1-hit). Player hit = life-- (3 lives).
   - Waves: 5 waves, +1 row/col per wave. Boss wave 6: giant 'M' mother ship.
   - Scoring: Invader 10pts, bomb block 50, cover hit 5, wave clear 1000 bonus.

2. **256-Color EGA Palette System (Authentic 80s)**

```js
const EGA_PALETTE = [
  0:'#000000', 1:'#0000AA', 2:'#00AA00', 3:'#00AAAA', 4:'#AA0000', 5:'#AA00AA',
  6:'#AA5500', 7:'#AAAAAA', 8:'#555555', 9:'#5555FF',10:'#55FF55',11:'#55FFFF',
  12:'#FF5555',13:'#FF55FF',14:'#FFFF55',15:'#FFFFFF',
  // 16-255: Smooth gradients (dark→bright ramps)
  16:'#111100',17:'#222200',18:'#333300',19:'#444400',20:'#555500', /*...*/ 255:'#FFFFFF'
];
function getColor(index) { return EGA_PALETTE[Math.max(0, Math.min(255, index))] || '#000000'; }

3. **Screens & States**:
   - Start: "SPACE INVADERS" title ASCII art, "Press SPACE to Start", high score tease.
   - Game: Core loop.
   - Game Over: Final score, "New High!" if beaten, restart prompt.
   - State machine: 'menu' | 'playing' | 'paused' | 'gameover'.

4. **Tech & Architecture** (Modular SRP):
   - GameLoop: requestAnimationFrame, deltaTime-normalized updates.
   - Classes:
     | Class | Responsibilities |
     |-------|------------------|
     | Player | pos, vel, fire(), update(), render(ctx) |
     | InvaderGrid | invaders[][], move(), dropBomb(), update(), render() |
     | Bullet/Bomb | pos, vel, active, update(), render(), checkCollisions() |
     | Cover | bars[4][hits], erode(), render() |
     | ParticleSystem | particles[], spawnExplosion(), update/render |
     | Game | state, score, lives, wave, ui.render(), localStorage sync |
   - Input: keydown/up (arrows/space), touch/mouse for mobile.
   - Audio: Web Audio beeps (sine wave: pew=800Hz, boom=200Hz).

5. **Full-Screen Responsive**:
   - <canvas id="game" style="position:fixed;top:0;left:0;width:100vw;height:100vh;">
   - Resize handler: canvas.width/height = window.inner*, ctx.scale(ratio).
   - Monospace font ensures char grids align perfectly.

6. **Edge/Perf**:
   - No invaders left → next wave.
   | Wave | Invaders | Speed Mult | Bonus |
   |------|----------|------------|-------|
   | 1    | 5x11     | 1x         | -     |
   | 2-5  | +1 row   | 1.2x       | 500   |
   | 6    | Mother   | 0.8x       | 1000  |
   - FPS cap, object pool for bullets/particles (reuse array).
   - localStorage: {highScore: num}, update on gameover.

7. **Testing**:
   - Survive wave 1-3, destroy cover fully, mobile touch, resize no glitches.
   - Zero console errors, <5ms/frame.

Output ONLY the COMPLETE, commented index.html code. Make it brutally addictive: escalating speed, perfect ASCII fidelity to original, silky collisions. Ready to save/open in browser—test waves 1-6 mentally!
