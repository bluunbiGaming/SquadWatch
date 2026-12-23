# Gun Mechanics — Authoritative Combat Baseline

This folder is a preserved, reusable copy of the BLUUNBI Abandoned Warehouse combat game.

## Purpose
Use this project as the baseline for future BLUUNBI gun games. Preserve the feel and implementation patterns of its third-person player movement, follow camera, mobile joystick controls, camera-look controls, dodge movement, combat controls, weapon selection, aiming/shooting, enemies, combat HUD, and runtime systems.

## Files
- `index.html` — standalone warehouse game entry page and interface.
- `game.js` — complete game implementation, warehouse scene, player, movement/camera, combat and progression systems.
- `runtime-systems.js` — shared runtime support.
- `style.css` — game presentation styles.
- `favicon.svg` — game icon.

## Preservation rules
- Treat this copy as a reference baseline, not a replacement for the repository's root game.
- Keep future changes to the main game separate unless explicitly requested.
- When adapting the mechanics into another gun game, retain the established control feel and third-person camera behavior.
- Test desktop and mobile after changes; this copy has not been newly device-tested as part of this save.

## Run locally
Serve this folder using a static web server (for example, `python3 -m http.server 8000`) and open the folder path in a browser. An internet connection may be required for the Three.js CDN dependency.
