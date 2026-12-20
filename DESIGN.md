# TALENTIME 41

The site introduces the festival, lets visitors explore CUSAT, and provides event information.

## Opening

Reference inspected in a browser: https://26.ragam.co.in/. Take its automatic transition, central identity, and moving full-screen composition. TALENTIME uses a street map in plum, rose, and sea glass, with moving traffic markers and a central stacked wordmark. No Enter gate. A static SVG image handles the full-bleed map texture; only the image transform and a few traffic dots animate. Overscan and decorative street blocks fill both edges throughout the drift. Keep campus geometry construction out of this opening. Progress covers asset readiness and the opening sequence, with a seven-second ceiling on slow assets and immediate Skip/Escape. Reduced motion bypasses it.

## Hero

Retain the illustrated CUSAT twin-tower building and separate portrait artwork. One primary action: Explore campus. Pointer movement and scrolling provide a small camera-like push.

## 3D campus

Three.js renders actual geometry with occlusion, shadows, recessed windows, framed openings, verandas, PBR roof tiles, segmented palm fronds, instanced textured trees, auditorium steps, and moving vehicles. Local OSM footprints and roads define the layout. No floating platform or satellite image plane. Explore in 3D enables dragging to look; wheel and touch scrolling always continue the tour. The room boards contain event details and an organizer contact link.

Architecture and landscaping are artistic approximations. A local plan provides a WebGL fallback.

## Building interiors

A continuous native page scroll approaches each building, enters its hallway, visits every event room, and returns outside before moving to the next location. Scrolling upward reverses the route. Room-to-room camera paths pass through the hallway. Short fades cover scene boundaries. The same renderer handles interiors and the campus. No modal, focus trap, or scroll lock is used for building entry. Event details live directly on the 3D board, with an accessible perspective-matched HTML layer for sharp text and a working contact link. There is no event popup. Native scroll progress drives a damped spring and eased corridor turns, with 240svh of page height per stop. Travel occupies the middle 84% of each interval, giving camera movement more than twice its previous scroll distance while retaining a reading pause at each room. Doors open with camera progress. Navigation buttons remain optional shortcuts.

SMS uses its veranda and rectangular bays as a basis for coffered ceilings, square piers, rose plaster and teal paneling. The Seminar Complex has a faceted acoustic canopy, lavender walls and cool stone floors. The Amenity Centre carries its terracotta gable into exposed timber trusses, louvered windows and tiled floors. Lobby geometry follows the same three identities. The event rooms have separate interview, boardroom, U-shaped workshop, computer lab, discussion circle, operations bench and pitch lounge layouts.

Interiors and venue groupings are conceptual previews, using existing event names. Do not invent workshop schedules.

## Tokens

Plum #292734, rose #f3b4cf, sea glass #6fc6c4, ivory #fff1e1, coral terracotta #e68c82 and lavender haze #b89ac8. The campus keeps its physical textures under sunset light: teal ground, plum roads and venue-specific plaster colors. Pricedown for the identity, Anton for the edition silhouette, Montserrat for controls and information.

## Copy and UX

Use names, actions, event categories, prizes, and registration status. No invented narratives or repeated slogans. State venue confirmation once. Keep navigation usable by keyboard and keep page scrolling available over the canvas, including while free exploration is enabled.

## Skills

Frontend-design for composition and interaction; stop-slop for copy. Existing imagegen artwork remains on the hero. Architecture is modeled locally; trees use an optimized CC0 model. Photographic PBR textures and environment lighting come from CC0 Poly Haven assets; no new image generation is used.

## Material treatment

Use real colour, normal and roughness maps at consistent world-space scale. Plaster, timber, concrete, terracotta tiles and asphalt should retain distinct surface responses. HDR reflections complement direct sunlight. Frames, sills, gutters, roof ridges and veranda columns are geometry, not painted marks. Interior floors, wood panels, acoustic slats and rounded furniture carry the same material detail. Texture loads settle before the first scene render to avoid repeated initial shadow-map updates.
