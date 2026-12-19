# Mechana Crossfire • Browser edition
The browser build reuses the original Hoverguard Titan GLB and Foundry Ward browser gameplay. It is separate from the Godot executable.
 
Run: from this directory, start an HTTP server (for example, `python3 -m http.server 8080`) and open its root URL. Do not open this split build as a file:// page. No CDN, sign-in, or build step is required for a local run.
 
Tap **Deploy**. Drag the joystick and hold **Fire**, or use WASD/F. **Drive / Mech** (G) changes form. H dashes, R jumps, T pulses, M toggles the map, and Esc pauses. Play solo with bots or select local PvP in Match Settings (two keyboards are not required). There is no online matchmaking.
 
The renderer badge identifies WebGL, reduced-resolution WebGL, or the 2D compatibility view. The latter can be used if the device rejects WebGL or falls below the frame-rate threshold. Asset downloads are local; missing Titan source falls back to sprites when available.
 
The GitHub feature branch contains the engine source and the browser app under Mechana/web. Main and repository Pages configuration were not changed.
