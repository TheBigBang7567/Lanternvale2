# Current movement controls

- **Space** jumps by default (rebindable in Settings).
- WASD moves; Shift sprints; right mouse drag orbits the camera.
- **Dodge is removed:** no dodge input/button, backward dash, dodge stamina cost, dodge invulnerability, or required dodge lesson remains.
- Jump does **not** grant invulnerability. Enemy melee hits still use their existing range/deflection checks; jumping is not a renamed dodge.

Legacy settings with a dodge binding migrate to Space jump when read. Other valid settings survive; if another custom action used Space, it swaps onto the former jump key. Newly configured jump bindings remain rebindable. Old save files keep their tutorial stage IDs; a tutorial waiting only for a removed dodge goal advances on load. Original licensed animation assets remain untouched, including unused source dodge clips.

Historical design/milestone documents may describe dodge as it existed then; this control revision supersedes those descriptions for the current runtime.

Validation: 54 automated tests pass; production build passes with the pre-existing large-bundle warning. Added tests cover defaults, legacy/custom binding migration, settings persistence, contextual jump labels and tutorial resume without dodge requirements.

Combat refinement: jump and weapon/parry actions now require grounded, uncommitted state. Jump does not cancel an attack/recovery animation. Perfect deflection is optional in the defense lesson; ordinary parry/riposte remains sufficient. See [Region 01 audit](REGION01_AUDIT.md).
