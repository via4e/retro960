# Create Classic Arkanoid Retro Game

## Context
You are an expert Canvas game developer. Build a complete standalone Arkanoid clone using pure Vanilla JavaScript. Must work in any modern browser. 

## Canvas
- Fixed full HD resolution 1920x1080
- Each game pixel is a block of 4 physical pixels arranged in a square.
- The gaming resolution in gaming pixels is 960x540, proportional to physical 1920x1080

## Style
- Retro pixel art graphics
- 256 colors
- The palette is reminiscent of 80s arcade games.

## Game Description
Classic breakout-style arcade: Player controls a horizontal paddle (Vaus) at screen bottom to bounce a ball and destroy all bricks in patterned formations. Clear all bricks to advance levels. Ball speed increases gradually. Multi-hit bricks and indestructible bricks add challenge.

## Characters/Objects
- **Paddle (Vaus)**: Horizontal bar (80x15px) at bottom, moves left/right.
- **Ball**: Small circle/square (8x8px), constant motion bouncing off walls/paddle/bricks.
- **Bricks**: Grid formation (8x6 rows), located at the top of the screen, it takes up approximately 80% of the space in width.
  Bricks have various colors/types:
  * Single-hit (most common)
  * Multi-hit (2-3 hits, change color)
  * Indestructible (gray, can't destroy)
- **Power-ups**: Capsules dropping from special bricks (extend paddle, slow ball, extra ball, laser).
- **Enemies**: Occasional floating obstacles that move.
  * They appear and disappear. After disappearing, at least 30 seconds pass before they reappear.
  * Destroyed by laser beam when it hits
  * They hit the ball in a random direction
  * One enemy at the first level, starting from the second level there can be two enemies, starting from the 4th level there can be 3

## Game Goals (Win Criteria)
- Destroy ALL destructible bricks in current level pattern.
- Advance to next level with new brick formation.
- High score based on bricks + bonuses + speed clears.
- localStorage for high score persistence.

## Lose Conditions
- Ball falls below paddle 3 times (3 lives).
- The game ends when the last life is lost.
- The life counter decreases by one when a life is lost.
- The ball respawn on paddle when a life is lost.

## Gameplay Mechanics
### Start screen controls
- Space bar start the game

### Game controls
- Left/Right arrow keys or A/D: move paddle horizontally.
- Spacebar: launch ball from paddle (if caught).
- Catch mode: hold ball on paddle to aim launch angle.

### Physics & Game Loop
- requestAnimationFrame with delta-time normalization (60fps fixed timestep).
- Ball physics: 30-45-60° bounce angles off paddle (position on paddle determines angle).
- Paddle collision: ball reflects based on hit position (center=straight, edges=angled).
- Brick collision: destroy on hit, drop power-up (20% chance), multi-hit bricks take 2-3 hits.
- Walls: top/left/right bounce ball, bottom = lose life.
- Brick spawning: predefined patterns per level, advance when all destructible cleared.

### Visual Style (Pixel Art)
- Canvas 1920x1080, scaled 4x for retro crispness (image-rendering: pixelated).
- Brick grid: colorful palette (red/orange/yellow/green/blue/purple).
- A background of stars, smoothly flying into the distance. Each star is a few pixels.
- Paddle: silver/gray metallic Vaus ship look.
- Ball: glowing white/yellow circle with trail effect.
- Power-ups: colored capsules falling slowly with letter codes (E=extend, S=slow, etc.).
- Level number, score, lives counter in pixel font.

### Audio
- For audio effects use *.wav samples. Store audio files in separate folder. Find free samples and use it for:
  * Brick hit (pitch by brick type)
  * Power-up catch
  * Ball bounce (high/low pitch)
  * Life lost (low tone)

## Technical Requirements
- Use modern javascript, choose ecmascript ES10.
- Generate readable, beauty formatted, well-commented, modular code. 
- Use vite bundler. We must compile bundle for local launch ability.
- All code in folder 'js', all styles in folder 'css', all sounds in folder 'audio'
- The game must run locally without using servers, by open index.html in browser, as well as work when uploaded to the Internet.
- Ball states: LAUNCHED (free), ATTACHED (on paddle), CAUGHT (manual launch).
- Power-up states: SPAWNED, FALLING, CAUGHT, EXPIRED.
- Level progression: 8+ predefined brick patterns, increasing complexity.
- Level patterns looks like brick and empty space ornament.
- Use fulfill with bricks pattern for first level.
- Collision: circle-rect for ball, AABB for paddle/power-ups.
- Responsive canvas centering.