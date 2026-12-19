# Mechana Crossfire
A Godot 4 prototype for a landscape phone or a desktop keyboard. Pilot Hoverguard Titan through Foundry Ward. Cyan is Azure. Red is Ember.

## Start
Import this directory's project.godot in Godot 4.8, wait for the GLB import and press F5. Tap any setup row to cycle it. Deploy puts you on Azure. Watch Bots runs both squads automatically. Local PvP uses a shared keyboard and a full-map view with bots filling empty slots. There is no online matchmaking.

On Android, a Godot editor with project access can open the source. Android and Web presets are included for export with matching templates. The GitHub workflow targets Godot 4.5.1 on Linux. The Android artifact uses an ephemeral debug key, so a later test APK may require uninstalling a prior debug build. It is not a store release. Serve the Web artifact over HTTP, for example with python3 -m http.server 8080 in its extracted directory.

## Controls
Drag the lower left to move. Hold Fire for the nearest enemy within 13.5 units with a clear shot. Drive transforms into a fast hovercraft. Switch back to Mech before firing. Jump evades shots, Dash surges along the current direction and Pulse grants three seconds of shielding and hits nearby enemies at level two. Use Map for a tactical view. Pause returns to Setup or resumes play.

|Action|Player 1|Player 2|
|---|---|---|
|Move|W A S D|Arrow keys|
|Fire|F or Space|K|
|Transform|G|L|
|Dash|H|J|
|Jump|R|I|
|Pulse|T|O|
|Map / pause|M / Esc|Shared|

## Match rules
* Control awards points each second for owned sectors. Occupy an empty ring for 2.4 seconds to take it. A full enemy sector needs twice that time. Contested rings stop scoring. Eliminations award five points.
* Skirmish awards elimination points and allows rebuilding. Reach the score limit or lead on time.
* Royale has a shrinking amber boundary, lower weapon damage and no respawn. The counters show surviving units. The last team alive wins. Ties on time are draws.
* Green repairs 55 HP, gold boosts damage for eight seconds, purple reduces incoming weapon damage for seven seconds. Pickups activate automatically. The item counter records collections.
* XP resets each match. Hits, objectives, pickups and eliminations build toward six levels. Each level adds 14 max HP and 12% of base weapon power. Vanguard is balanced, Bastion has more armor, and Strider is fastest. The second human pilots Bastion.

## Creator changes
Edit rules.json before launching. Keep three sector coordinates in open streets inside x ±29 and z ±17. Use positive numbers for timers, capture radius, XP and damage. The menu values for squad size, limits and timers are in arena.gd and their labels are in hud.gd. city.gd builds the streets, cover and pathfinding grid. Titan.glb is a mobile reduction of the supplied Hoverguard Titan with baked procedural transforms and no turntable rotation. The variants share that base. Motion uses selected portions of the source animation. Arm and panel clipping is possible. The pickup counter and upgrades last for the current round only.

## Test
From this folder run the following commands.

    godot --headless --editor --import
    godot --headless -s tests/run.gd
    godot --headless -s tests/touch.gd

The tests exercise combat simulations, capture, contest, recapture, cover, repair, transformations, progression and local player allocation. A headless run does not measure mobile frame rate or check the physical touch screen.
