# BLUUNBI ROOM / SquadWatch — Master Game Recovery Guide

**Project:** BLUUNBI ROOM — Sky Base (repository: `bluunbiGaming/SquadWatch`)  
**Live browser build:** https://bluunbigaming.github.io/SquadWatch/  
**Main source branch:** `main`  
**Known-good checkpoint:** `known-good/working-game-2026-12-21`  
**Checkpoint commit:** `1dd4459e20ff280f14a1734412b754a331620866`

This guide records the current source layout, implemented systems, controls, world travel, recovery steps, and the larger design direction. It is intended to help restore or continue the project if the original working copy or conversation is lost.

---

## 1. Get the game back

### Fastest restore
1. Open the GitHub repository: https://github.com/bluunbiGaming/SquadWatch
2. Open the **Code** menu and choose **Download ZIP** to download the complete repository as it exists on the selected branch.
3. To restore the last known-good version from before the three combat-world update, switch the branch selector from `main` to `known-good/working-game-2026-12-21`, then use **Code → Download ZIP**.
4. Extract the ZIP. Keep the folder structure intact.
5. To publish changes, upload/commit the files to the repository's `main` branch. GitHub Pages serves the published site from the repository configuration.

### Browser address
https://bluunbigaming.github.io/SquadWatch/

The browser ZIP archive for the current `main` branch is:
https://github.com/bluunbiGaming/SquadWatch/archive/refs/heads/main.zip

The checkpoint archive is:
https://github.com/bluunbiGaming/SquadWatch/archive/refs/heads/known-good/working-game-2026-12-21.zip

GitHub creates these ZIP archives from the repository branches. They are source backups, not a separate installer.

---

## 2. Project files

| File | Purpose |
|---|---|
| `index.html` | Main page, game interface, HUD, phone, transporter/world selector, menus, controls, and styling embedded in the page. |
| `game.js` | Main Three.js game logic: scene construction, player, home base, outdoor areas, combat worlds, enemies, shooting, progression, interactions, and animation loop. |
| `style.css` | Additional stylesheet. The current page also contains substantial inline CSS in `index.html`. |
| `favicon.svg` | Browser tab icon. |
| `README.md` | Short repository readme. |
| `.github/workflows/validate.yml` | GitHub Actions workflow that runs a JavaScript syntax check on `game.js`. |
| `GAME_MASTER_RECOVERY_GUIDE.md` | This project and recovery guide. |

### Main technology
- Browser-based 3D game using **Three.js 0.160.0** loaded as an ES module from jsDelivr.
- JavaScript modules run directly in the browser.
- HTML/CSS provide the menus, touch controls, HUD, and overlays.
- GitHub Pages hosts the playable browser build.

Keep the Three.js import in `game.js` available unless the project is deliberately migrated to a locally bundled dependency.

---

## 3. Current game structure and experience

### Home base
The home base is the player's safe room / sky-base hub. The player can walk around and approach interactive furniture and stations. The home is built by `buildHouse()` and its connected environment systems.

Current home-base systems represented in the source include:
- A furnished room with interactive stations and room objects.
- Player character with seated and lying/resting poses.
- Chairs that can be approached and used with the **SIT DOWN** interaction.
- Beds that can be approached and used with **LAY DOWN**.
- **GET UP / STAND UP** to leave furniture.
- A companion dog that is updated by `updateHouseDog(dt)`.
- A transporter that opens the world selector.
- Interactive desktop/computer screens; tapping a monitor while seated can open its matching desktop view.
- Phone interface with player development, settings, and recovery options.
- HUD showing money, RAM, player level, XP progress, and level-track progress.
- A day/night cycle; the in-game day is advanced in the animation loop.

### Player movement and camera
- Mobile on-screen movement joystick: left side.
- Mobile camera-look joystick: right side when available.
- Dragging on the 3D view also changes camera yaw.
- Keyboard movement is supported with WASD and arrow keys.
- Space activates the attack input while a mission is active.
- The camera follows the player and uses bounds to reduce clipping in the home area.
- The game includes recovery snapshots; the phone's **RECOVER GAME** action can return the player to a recent safe position while retaining game progress.

### Phone and desktop
The in-game phone has:
- **PLAYER DEVELOPMENT** — opens the development/progression desktop.
- **SETTINGS** — opens settings.
- **RECOVER GAME** — restores a recent safe position.

The three computer monitors are individually clickable while the player is seated. Their desktop tabs are opened through `showDesktop(tab)`.

### Progression and rewards
The source includes player level and XP progression, HUD updates, money and RAM counters, enemy kills, and rewards. XP is granted through `gainPlayerXp(amount)`; `updateHud()` refreshes the visible status. Enemy combat is handled by the mission/enemy update and shooting systems.

---

## 4. Worlds and transporter

The transporter is positioned in the open floor aisle on the door-facing side of the computer desk, between the desk and the room door. Its portal pod, overhead halo, and lights are moved together. When the player walks within interaction range, the on-screen action button appears with the label **TRAVEL TO OTHER WORLDS**; pressing it opens the world selector in `index.html`. The selector currently contains these destinations:

1. **Earth City District** — existing city destination.
2. **Mars — Red Dunes** — red rocky desert / mining-outpost style combat environment.
3. **Neptune — Frozen Frontier** — icy blue environment with frozen structures and crystal-like formations.
4. **Abandoned Warehouse** — industrial combat environment with cargo and warehouse structures.

The three separate combat stages are built by `buildCombatWorld(id)`. The current combat destination is entered with `enterCombatWorld(id)` and returned from with `returnFromCombatWorld()`. Each combat stage has a return-home pad near its spawn point. The return interaction is handled by `updateCombatActionPrompt()` and the action button.

The Earth City destination uses its own systems:
- `buildEarthCity()`
- `enterEarthCity()`
- `returnFromEarthCity()`
- `updateEarthCity(dt)`
- `updateCityActionPrompt()`

The sky/outdoor transition and mission route use:
- `buildSkyBalcony()`
- `enterSkyDeck()`
- `startMissionJump()`
- `launchMissionWorld()`
- `buildOutside()`
- `updateSkyActionPrompt()`

**Important world-separation rule:** the home base is the hub. A combat destination must be a separate environment, not a model or duplicate of the entire stage dropped into the bedroom. When returning, restore the home base and player state.

---

## 5. Combat systems

The current code includes:
- Enemy spawning through `spawnEnemy(big)`.
- Player firing through `shoot()`.
- Enemy movement/attacks and mission wave updates through `updateEnemies(dt)`.
- Projectile movement and hit detection through `updateShots(dt)`.
- Mission-only attack input and combat HUD.
- Ammo and reload handling in the animation loop.
- Kill/reward/progression updates connected to the existing enemy logic.

Keep combat updates separate from home-base interactions. The indoor home should not accidentally expose the outdoor attack control.

---

## 6. Key source functions

The main code is in `game.js`. Important entry points and systems include:

| Function | Responsibility |
|---|---|
| `makePerson()` | Builds the player character rig. |
| `buildHouse()` | Constructs the home base and its interactive objects. |
| `buildSkyBalcony()` | Builds the sky-base outdoor area. |
| `buildEarthCity()` | Builds the Earth City destination. |
| `buildCombatWorld(id)` | Builds Mars, Neptune, or warehouse combat environment. |
| `enterCombatWorld(id)` / `returnFromCombatWorld()` | Travel into and out of a combat stage. |
| `spawnEnemy(big)` | Creates a normal or larger enemy. |
| `shoot()` | Fires a player projectile and handles ammo. |
| `updateEnemies(dt)` / `updateShots(dt)` | Updates combat actors and projectiles. |
| `gainPlayerXp(amount)` | Adds XP and processes level progression. |
| `updateHud()` | Refreshes player status and currency display. |
| `startGame()` | Starts the playable game state. |
| `movePerson(obj,dt)` | Handles character movement. |
| `updateHouseDog(dt)` | Updates the home-base dog companion. |
| `showDesktop(tab)` / `showStation(kind)` | Opens computer and station interfaces. |
| `captureRecoverySnapshot(now)` / `recoverToSafeCheckpoint()` | Captures and restores recent safe player positions. |
| `animate(now)` | Main render/update loop. |

---

## 7. How to continue development safely

Use this sequence before every substantial update:

1. **Inspect the current repository and branch.** Confirm the latest working state before editing.
2. **Create a checkpoint first.** Create a new branch from the current working commit, named clearly with the date and purpose. Do not overwrite the existing December 21 checkpoint.
3. **Make one coherent update batch.** Avoid replacing the whole game or removing unrelated working features.
4. **Preserve existing IDs and event wiring.** If an HTML button or control is renamed, update its JavaScript lookup and event handler together.
5. **Run checks.** At minimum run `node --check game.js` (or the repository's GitHub Actions syntax workflow), inspect the relevant HTML IDs, and verify that new event handlers are wired.
6. **Playtest in a real browser.** Static syntax checks do not prove the game works in the browser. Test starting, moving, camera controls, transporter travel, combat, returning home, and mobile layout when relevant.
7. **Commit and publish only after checks.** If a test fails, fix it before calling the update complete.
8. **Keep a short update log.** Record what changed, which files changed, what was tested, and anything not yet tested.

Never say a browser playtest passed unless it was actually performed.

---

## 8. Known-good checkpoint and restore strategy

The user-confirmed working build from before the three separate combat worlds was saved as:

- Branch: `known-good/working-game-2026-12-21`
- Commit: `1dd4459e20ff280f14a1734412b754a331620866`
- Branch page: https://github.com/bluunbiGaming/SquadWatch/tree/known-good/working-game-2026-12-21

Use this branch as the recovery reference if a future update breaks the current build. The current `main` branch contains the later Mars, Neptune, and Abandoned Warehouse combat-world work. A branch is a recoverable reference, but it is not an immutable archive; do not force-push or delete it.

---

## 9. Long-term design blueprint

The broader BLUUNBI ROOM vision is a persistent, browser-based 3D personal-room and social-life simulation. The home base is the player's personal space, with the ability to physically walk around rather than navigating everything through flat menus.

Long-term systems requested for the project include:
- Third-person character movement and camera, with natural body/head/eye orientation.
- Deep character customization: face, hair, skin tone, outfits, and shoes.
- Expandable room/home layouts, themes, furniture placement, and room upgrades.
- RAM as the central in-game currency, earned from missions, mini-games, daily activities, achievements, and events.
- RAM spending on furniture, electronics, clothing, pets, food, decorations, collectibles, and room upgrades.
- Collectible/trophy displays and unlockable items.
- Pet companions and more interactive home life.
- BLUUNBI EATS food ordering through the phone or computer.
- Visitors and relationship/social systems that grow as the home improves.
- Separate combat destinations and mission environments accessed from the transporter.
- Long-term levels, achievements, unlocks, and a reason to return to the game over time.

This section is the design direction, not a claim that every listed feature is already complete in the current build. Before implementing any future system, inspect the current source and distinguish existing functionality from planned functionality.

---

## 10. Troubleshooting

### A blank screen or script load error
- Confirm `index.html` loads `game.js` as a module.
- Check the browser console for the exact file and line number.
- Check `game.js` syntax with `node --check game.js`.
- If the page is showing a cached old version, refresh after the new GitHub Pages deployment has finished. If necessary, increment the query-string version on the module script in `index.html` after a code update.

### The transporter does not open a destination
- Confirm the transporter interactable is registered in `buildHouse()`.
- Confirm the selector and buttons exist in `index.html`.
- Confirm the corresponding click handlers are registered in `game.js`.
- Confirm the world builder and enter/return functions are present.

### A world appears inside the house
- Check that the combat world is built in its own group and that the home-base visibility is switched off on entry.
- Check that the world-return path restores the home base.
- Do not add combat world geometry directly to the home-base scene without a separate world root.

### Mobile controls are stuck
- Check pointer-up, pointer-cancel, lost-pointer-capture, and window blur handlers.
- Preserve the joystick reset functions and the separate camera control state.
- Test after changing any control overlay or responsive CSS.

### A recent update breaks the game
- Stop adding features.
- Return to the last known-good checkpoint branch.
- Compare the broken branch with the checkpoint to identify the change that caused the failure.
- Reapply only the safe parts of the update, then rerun checks and browser tests.

---

## 11. Current verification note

The recent three-world update was checked for JavaScript syntax and for the presence/wiring of the four transporter destination buttons. Those checks passed. A complete live browser playtest of every destination was not performed as part of that update. Perform the browser test before treating every world interaction as fully verified.


## 12. Drone Builder machine update

- The home-base Drone Builder is mounted on the left wall between the Companion Pod and Gear Armor station.
- Its walk-up interaction is registered as `droneBuilder` and opens the Drone Builder desktop panel.
- The machine currently provides a visual fabrication bay and blueprint preview for Scout, Support, and Combat drones.
- Drone crafting, RAM costs, deployment, and active drone behavior are not implemented yet; the panel clearly identifies these as future gameplay systems.
- The machine is built in `buildHouse()` in `game.js`. The module cache version is updated in `index.html`.


## 13. Gear Armor wall alignment update

- The Gear Armor station is aligned to the same left-wall mounting line as the Companion Pod and Drone Builder.
- Its sign is sized to match the other wall-machine signs and vertically aligned with the neighboring machines.
- The existing Gear Armor walk-up interaction, upgrade panel, and floor marker remain in place.


## 14. Mobile touch-control stability update (2026-12-22)
- Movement joystick now captures one pointer at a time, prevents default touch gestures while dragging, and resets on pointer-up, pointer-cancel, or lost pointer capture.
- Camera joystick resets consistently on all pointer-release paths.
- Large camera swipe deltas are clamped to reduce accidental rapid spins after a finger slips.
- Touch scrolling is prevented inside the game surface, and held movement/camera input is cleared when the page becomes hidden.
- This update preserves the existing workstation, transporter, combat worlds, Drone Builder, and Gear Armor alignment.


## 15. Master save and stability pass (2026-12-22)

- Recovery branch: `master-save-2026-12-22`. This branch preserves the source state before the stability/performance pass. Do not force-push or delete it.
- Stability work is being applied to `main` after the recovery branch was created.
- Performance work includes adaptive mobile rendering quality, a lower mobile pixel-ratio cap, reduced mobile shadow workload on low-power devices, throttled animated TV canvas updates, no full-scene light scan per frame, reduced per-frame temporary vector allocations in combat/camera calculations, and explicit disposal of transient/world graphics resources.
- Mobile city traffic/resident scenes use a smaller resident count to reduce draw calls on touch devices.
- GitHub Actions now runs the JavaScript syntax check and an HTML smoke test for duplicate IDs, required game controls, and the versioned module script.
- Static checks do not replace browser playtesting. Test the home base, menus, phone scrolling, all transporter destinations, combat firing/dodging, return travel, and iPhone orientation/resume behavior before calling the game fully verified.
