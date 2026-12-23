# BLUUNBI — Abandoned Warehouse Combat (Standalone)

This is a separate standalone build copied from the BLUUNBI ROOM game source. It starts directly in **Abandoned Warehouse** combat mode after the Start Game button is pressed.

## Included
- The warehouse combat environment and its procedural 3D scene construction.
- Player character model, third-person follow camera, movement and camera-stick controls.
- Mobile on-screen controls and desktop keyboard/mouse controls inherited from the main game.
- Dodge, jump/action interactions, aiming/shooting, weapon selection, ammo, health and enemy waves.
- Player progression, level/XP, kills, RAM and cash wallet HUD.
- Existing enemy, reward, combat feedback, audio and runtime performance systems.
- The original start screen and game HUD, adapted for a warehouse-only launch.

## Controls
- **Move:** left virtual joystick (touch) / WASD or arrow keys (keyboard).
- **Look:** right virtual joystick (touch) / mouse look (desktop).
- **Shoot:** SHOOT button (touch) / mouse click (desktop).
- **Dodge:** on-screen dodge controls / configured keyboard controls.
- **Weapons:** use the in-game weapon selector.
- **Start:** press START GAME; the game deploys directly into the warehouse.

## Run locally
Open this folder with a static web server (recommended) because the game uses JavaScript ES modules:
- macOS/Linux: `python3 -m http.server 8000`
- Then visit `http://localhost:8000`.

The game uses the same Three.js module/import setup as the source project. An internet connection may be required for CDN-hosted libraries.

## Source relationship
This package is a standalone copy of the current BLUUNBI ROOM codebase with the startup destination fixed to the Abandoned Warehouse. It does not modify the main game. The code still contains shared systems used by the source game; the UI hides other destination buttons so the packaged experience is warehouse-focused.

## Important
This is a development build. Please test on the recipient's target phone/computer before treating it as a release. No claim is made that every device/browser combination has been visually tested.
