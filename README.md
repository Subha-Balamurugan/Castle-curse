# G0441: Castle Curse

A complete 2D fantasy HTML5 Canvas browser game where you explore a cursed medieval castle, purify four ancient magical objects in each level, evade patrolling arcane blockers, and break the ancient curse.

---

## Game Overview

- **Game ID:** G0441
- **Game Title:** Castle Curse
- **Genre:** Fantasy / 2D Top-Down Adventure
- **Difficulty:** Easy
- **Core Mechanic:** Approach and activate four distinct magical objects (**Ancient Crystal**, **Cursed Rune**, **Mystic Orb**, and **Sacred Relic**) in each level to shatter the ancient curse.

### Game Objectives

An ancient curse has overtaken a mysterious medieval castle. Explore each hall, locate all four glowing magical artifacts, activate them before time runs out in the cursed chambers, and restore peace to the realm.

---

## Features

- **Atmospheric Fantasy Visuals:** Procedural pixel-art-inspired stone walls, cobblestones, royal carpets, flickering torches, arcane banners, animated hero sprites, distinct magical relics, and curse-breaking particle animations.
- **Two Complete Playable Levels:**
  - **Level 1 – The Forgotten Hall:** Single-screen training hall with no countdown timer and no moving obstacles so players can learn movement and object activation freely.
  - **Level 2 – The Cursed Chambers:** Unlocked after completing Level 1; features a darker crypt aesthetic, four patrolling magical blockers on visible rune tracks, and a 120-second countdown timer.
- **Full Menu & State Management:** Main Menu, Level Selection (with lock/unlock and completion badges), How to Play / Instructions (sections A–G), Settings, Credits, Pause Menu, Level Completed, Game Over, and Final Victory screens.
- **In-Game HUD & Toolbar:** Displays Game ID & Title, current level name, 0/4 to 4/4 activation pips & counter, score, countdown timer, Pause/Resume, Restart, Sound toggle, Help, and Main Menu buttons.
- **Procedural Audio Engine:** Real-time Web Audio API fantasy music and sound effects with separate SFX toggle, Music toggle, and Master Volume slider (unlocked safely on user interaction).
- **Persistent Progress:** Unlocks, completed status, best scores, and audio preferences are stored automatically in `localStorage`.
- **Responsive & GitHub Pages Ready:** Scales cleanly across desktop and laptop viewports using relative paths and zero external runtime dependencies.

---

## Level Descriptions

### Level 1 – The Forgotten Hall
- **Difficulty:** Easy
- **Timer:** None (Explore freely)
- **Hazards:** None
- **Objective:** Activate the Ancient Crystal, Cursed Rune, Mystic Orb, and Sacred Relic to break the first seal and unlock Level 2.

### Level 2 – The Cursed Chambers
- **Difficulty:** Easy
- **Timer:** 120 seconds
- **Hazards:** 4 moving magical blockers patrolling predictable corridor and nexus paths (touching a blocker repels you and deducts 10 seconds).
- **Objective:** Evade the moving blockers and activate all four magical objects before the timer reaches zero to achieve Final Victory.

---

## Controls

| Action | Keyboard | On-Screen |
| :--- | :--- | :--- |
| Move Up | `W` or `Arrow Up` | `↑ W` button |
| Move Down | `S` or `Arrow Down` | `↓ S` button |
| Move Left | `A` or `Arrow Left` | `← A` button |
| Move Right | `D` or `Arrow Right` | `D →` button |
| Activate Magical Object | `E` | `Activate (E)` button or click nearby object |
| Pause / Resume | `ESC` | `Pause` / `Resume` button |
| Restart Level | `R` | `Restart` button |

---

## Technologies Used

- **HTML5** & **HTML5 Canvas** (2D rendering context)
- **CSS3** (responsive layout, fantasy theming, HUD & modal overlays)
- **Vanilla JavaScript** (`requestAnimationFrame` delta-time loop, collision detection, state machine)
- **Web Audio API** (synthesized music & sound effects)
- **LocalStorage** (persistent progress & user settings)

---

## How to Run the Game

1. **Direct Browser Launch:** Open `index.html` directly in any modern web browser (Chrome, Edge, Firefox, Safari).
2. **VS Code Live Server:** Right-click `index.html` and select **Open with Live Server**.
3. **Local Python Server:**
   ```bash
   python -m http.server 8000
   ```
   Then open `http://localhost:8000` in your browser.
4. **GitHub Pages:** Push the repository to GitHub and enable **Settings → Pages → Deploy from branch (`main` / root)**. All paths are relative and work out of the box.

---

## Project Structure

```text
.
├── index.html   # Semantic UI structure, canvas stage, HUD, and menus
├── style.css    # Medieval fantasy theme and responsive aspect-ratio styling
├── audio.js     # Web Audio API music & SFX synthesizer
├── sprites.js   # Procedural pixel-art sprite and tile generator
├── game.js      # Core engine, levels, collisions, states, and persistence
└── README.md    # Documentation
```

---

## Screenshots

- *Main Menu* — Atmospheric castle backdrop with animated magical particles and navigation controls.
- *Level 1: The Forgotten Hall* — Torchlit castle hall with four glowing magical objects and HUD progress tracker.
- *Level 2: The Cursed Chambers* — Arcane crypt chambers featuring patrolling magical blockers and countdown timer.
- *Final Victory* — Curse-breaking celebration with score breakdown and level completion badges.

*(Capture and add screenshots to a `screenshots/` folder once deployed or played locally if desired.)*

---

## Credits

- **Project ID:** G0441
- **Title:** Castle Curse
- **Design & Development:** Original 2D HTML5 Canvas game implementation using Vanilla JavaScript, CSS3, procedural pixel graphics, and Web Audio synthesis.

- Update 1

- Update 2

- Update 3

- Update 4

- Update 5

- Update 6

- Update 7

- Update 8

- Update 9

- Update 10

- Update 11

- Update 12

- Update 13

- Update 14

- Update 15

- Update 16

- Update 17

- Update 18

- Update 19

- Update 20

- Update 21

- Update 22

- Update 23

- Update 24

- Update 25
