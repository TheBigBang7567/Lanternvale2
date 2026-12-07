# Active runtime migration: Unity C# → Babylon.js JavaScript

The user explicitly requested replacing C# rather than retaining a parallel Unity runtime. Removed all `.cs`/`.asmdef` files under project Scripts and Tests, including old scaffolds and signature combat. Asset source files and historical licensing/research documentation are retained. Git history preserves removed source.

## New architecture
- `web/main.js`: Babylon scene and actual playable encounter lifecycle, input, animation and feedback.
- `web/combat.js`: counter-window rules, parry eligibility, Judgment gates and five counter disciplines.
- `web/combat.test.js`: deterministic rule tests.
- `web/assets.test.js`: Babylon NullEngine imports actual GLBs and checks expected clip names/counts.
- Vite root application builds to `dist`; GLB URL imports are fingerprinted and copied into the deployment automatically. No Unity/glTFast import step is used.

## Semantic differences from C# prototype
The single-opponent browser slice uses simulation-time impact schedules rather than Unity Animation Events. Multi-hit daggers have two scheduled impacts, greatsword one slower heavier impact, spear an early longer-range thrust, staff a spellcast-family impact, bow a close-range unarmed-family counter. No claim that those are completed authored weapon-specific motions.

Judgment is deliberately limited to an explicit training-proxy toggle: threshold 25%, parry-generated 3-second vulnerability, range 3.2m, 50 power, 1.5-second release and 3-second total sequence. During the sequence normal player/enemy attack updates are suspended; a single guarded impact applies damage. Reset restores power/camera/state. There are no asynchronous damage timers left behind. Losing focus pauses simulation. No real boss was substituted or approved.

## Not ported
Generic chest/door/inventory contracts, dynamic equipment sockets, pooling, full animation-controller authoring and multi-enemy/multi-boss content remain future JavaScript work. Character customization and kill tracking are out of scope. No persistent save or multiplayer backend. See README for active controls and launch steps. Historical Unity documents do not describe active capabilities.

## Validation in this environment
- Six Node tests passed, including real GLB imports in Babylon NullEngine (76 player clips, 95 enemy clips).
- Vite production build passed; it reports a large main-chunk warning (~6.3 MB uncompressed) and ships ~8.5 MB of source GLBs. Bundle/asset optimization remains future work.
- Production preview starts on port 4173, bound to 0.0.0.0.
- Attempted a Chromium/Playwright render/input smoke test, but the browser could not launch because the environment lacks `libnspr4.so`. **No successful WebGL rendering/input test is claimed.** Temporary browser packages were not added to project dependencies.
