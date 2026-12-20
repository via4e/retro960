Digger – Classic Arcade Remake

1. Game Concept
Create a fully playable remake of the legendary 1983 arcade game Digger, inspired by its original DOS/PC version.
The game should faithfully recreate the original experience: underground maze exploration, digging tunnels, collecting gold, avoiding dangerous enemies, and surviving increasingly challenging levels.
The result should feel like playing the original Digger game on a vintage computer, while featuring smooth controls, polished animations, responsive gameplay, and modern technical quality.
Main objective: Collect all the gold in each underground level while avoiding or eliminating enemies. Reach the required score and survive to advance to the next level.

2. Visual Style and Atmosphere
Game use retro tribute concept 960, described in common960.md, please use it concept in high priority. 
Dark underground backgrounds.
Colorful underground tunnels and dirt blocks.
Bright yellow and golden treasure.
Colorful monsters with distinctive animations.
Pixel-perfect sprites and animations.
Limited but vibrant color palette.
Smooth movement without losing the original pixel-art appearance.
The game should resemble the original Digger rather than a modern 3D mining game.

3. Main Character – Digger
The player controls a small underground mining character.

Features:

Character can move in four directions: up, down, left, and right.
Digger automatically digs tunnels through the earth.
Existing tunnels can be traversed freely.
Character collects gold bags by touching them.
Character can collect bonuses and power-ups.
Character has a limited number of lives.
Character can shoot enemies using a temporary weapon.
Animations:

Walking and digging animations.
Turning animations.
Shooting animation.
Death animation.
Victory or level-completion animation.
Movement must be responsive and precise.

4. Enemies
Implement the original enemy types:

Nobbins
Small, colorful underground monsters.
Move through tunnels to chase the player.
Can transform into Hobbin monsters.
Have recognizable walking animations.
Hobbins
Larger and more dangerous enemies.
Can move through dirt and tunnels.
Actively pursue the player.
Require more attention and strategic movement.
Enemy AI should become progressively more challenging.

Enemies should:

Search for the player.
Navigate the underground tunnel system.
Avoid getting stuck.
Change direction when necessary.
Increase their aggression as the level progresses.
5. Gold Bags and Treasure
Gold bags are essential gameplay objects.

Scatter gold bags throughout each level.
Gold bags should be clearly visible.
Player collects gold by touching bags.
Gold bags can fall when their supporting ground is removed.
Falling bags can crush enemies.
Bags should have appropriate falling and impact animations.
Gold collection increases the player's score.
Include classic arcade scoring:

Gold collected: points.
Enemies eliminated: bonus points.
Multiple enemies eliminated: increasing rewards.
6. Weapon and Combat System
Digger should have a special weapon that allows the player to defend against monsters.

Press the fire button to shoot.
Projectiles travel in the direction the player is facing.
Weapons have limited availability or cooldown.
Enemies hit by projectiles are temporarily neutralized or eliminated according to the original mechanics.
Shooting should have a recognizable retro visual effect.
The weapon must not make the game too easy.

7. Level Design
Create procedurally generated or handcrafted underground levels inspired by the original game.

Each level should contain:

A network of underground tunnels.
Multiple dirt sections.
Gold bags in strategic positions.
Enemy starting locations.
Open spaces and narrow passages.
Increasing difficulty.
Progression:

Level 1: Introduction, relatively few enemies.
Level 2: More enemies and complex tunnel layouts.
Level 3: Increased enemy speed.
Level 4: More complicated underground structures.
Subsequent levels: Increasing difficulty, enemy count, and movement speed.
Every level should remain playable and fair.

8. Gameplay Rules
The player starts with three lives.
Colliding with an enemy causes the player to lose a life.
When all lives are lost, the game ends.
Collect all required gold to complete the level.
Enemies become more dangerous over time.
The player can use falling gold bags strategically to eliminate monsters.
Completing a level awards bonus points.
The game should save the highest score locally.
9. User Interface
Create a classic arcade HUD at the top of the screen.

Display:

Current score.
High score.
Remaining lives.
Current level.
Remaining gold.
Game status.
Include these screens:

Main Menu

Digger logo.
Start Game.
Instructions.
Sound settings.
High Scores.
Pause Menu

Resume.
Restart Level.
Return to Main Menu.
Game Over

Final score.
High score.
Restart button.
Main Menu button.
Level Complete

Completion animation.
Bonus points.
Next Level button.
10. Sound and Music
Use authentic retro arcade-inspired sound effects.

Include:

Classic electronic background music.
Digging sound.
Gold collection sound.
Enemy movement sounds.
Shooting sound.
Enemy elimination sound.
Player death sound.
Level completion sound.
Game over sound.
Use synthesized 8-bit-style audio. The sound should create a nostalgic arcade atmosphere.

Allow the player to enable or disable music and sound effects independently.

11. Controls
Support both keyboard and touch controls.

Keyboard:

Arrow keys / WASD: Movement.
Space: Shoot.
Escape: Pause.
Enter: Confirm menu selection.
Mobile:

Virtual directional pad.
Dedicated shooting button.
Pause button.
Controls must be responsive, with no noticeable input delay.

12. Technical Requirements
Build the game as a complete, playable application.

Preferred implementation:

HTML5, CSS3 and Javascript.
Canvas rendering or an appropriate 2D game engine.
Requirements:

Stable 60 FPS target.
Consistent collision detection.
Smooth sprite animations.
Efficient enemy AI.
Reliable level progression.
Local high-score storage.
No unnecessary loading screens.
No external services required for basic gameplay.
Organize the code into separate modules for:

Player.
Enemies.
Level generation.
Collision detection.
Gold and collectibles.
Weapons.
Sound management.
UI and menus.
Game state management.

13. Important Gameplay Details
Authenticity is extremely important.

Do not turn Digger into a generic mining game.

Preserve the recognizable original gameplay loop:

Enter an underground maze.
Dig tunnels.
Collect gold bags.
Avoid Nobbins and Hobbins.
Shoot enemies when necessary.
Use falling gold bags as traps.
Collect the remaining treasure.
Advance to the next level.
The game should be challenging but fair. Enemy behavior should create tension, and players should need to plan their movements rather than simply run around collecting gold.

14. Final Quality Requirements
The finished game must:

After start screen, be immediately playable.
Include complete gameplay rather than just a visual prototype.
Have functional menus and buttons.
Include multiple levels.
Have working enemy AI.
Include functional shooting and collision systems.
Include scoring, lives, and level progression.
Support keyboard and mobile controls.
Preserve the nostalgic appearance and atmosphere of the original Digger.
Final vision: Deliver a faithful, polished, nostalgic remake of the classic Digger arcade game. It should feel like the original 1983 game brought back to life, with the same addictive gameplay, recognizable characters, underground mazes, golden treasure, and retro arcade atmosphere.

My recommendation: The most important part is preserving the original tunnel-digging mechanics, Nobbin/Hobbin enemy behavior, and falling gold bags. These three elements are what make Digger distinctive rather than just another mining game.


