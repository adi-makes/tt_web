# TALENTIME 41

A GTA-inspired festival website for SMS CUSAT, built with Next.js, React, TypeScript, Framer Motion, and Three.js.

## Run

```bash
npm ci
npm run dev
```

Open http://localhost:3000.

```bash
npm run lint
npx tsc --noEmit
npm run build
npm start
```

## Experience

- Automatic opening: an animated campus street map, moving route markers, central festival logo, and progress. It transitions after assets settle and the short opening sequence completes; Skip and Escape remain available. Reduced motion bypasses it. Slow or failed assets cannot trap visitors.
- GTA-style desktop and portrait artwork based on the actual CUSAT administrative building, with pointer and scroll motion.
- A real-time Three.js campus scene: mapped footprints, textured facades and roofs, palms, textured trees with distance-based detail, stepped auditorium seating, road lights, shadows, and moving vehicles.
- One continuous scroll route through the campus, entrances, lobbies, all seven event rooms, and back outside. Scroll upward to reverse the journey. Navigation buttons are optional shortcuts.
- A local interactive campus plan remains available without WebGL. The map needs no satellite imagery service.
- Explore in 3D allows dragging to look around. Wheel and vertical touch gestures always scroll the page; scrolling resumes the tour. Only the intro and actual dialogs lock page scrolling.
- Event names, categories, prizes, registration status and organizer contact appear directly on the room boards. There is no event popup.
- Spring-smoothed camera progress, eased corridor turns and scroll-driven doors follow native page scrolling, with extra distance at each stop to read the boards. Reduced motion bypasses camera interpolation.
- Three venue architectures: SMS veranda and coffered rooms, faceted Seminar Complex spaces, and timber-gabled Amenity halls. All seven event rooms have different furniture layouts, with their plaster palette carried onto the exterior.
- Seven event rooms use the existing festival programme. Room layouts and assignments are conceptual, not official workshop schedules.
- Optional ambient sound, keyboard navigation, and replay.

The map is a stylized architectural interpretation. Building heights, materials, roofs, and vegetation are approximate; the geography comes from OpenStreetMap.

## Edit

- `src/components/world/Arrival.tsx`: automatic opening and lightweight image animation. The 3D campus mounts only when needed, after the intro.
- `public/assets/campus-intro-map.svg`: static map artwork derived from the local OSM extract.
- `src/lib/scroll-tour.ts`: the 22 exterior, lobby, and room stops.
- `src/components/world/EventBoard.tsx`: accessible event details projected onto each 3D board, with the same content in the non-WebGL fallback.
- `src/components/world/prepared-model.ts`: shared loader for prepared geometry.
- `src/components/world/campus-asset.ts` and `interior-asset.ts`: runtime model loading and instancing.
- `src/components/world/interior-scene.ts`: authored room geometry, used by the asset preparation script.
- `src/components/world/materials.ts`: photographic PBR maps, world-space UVs, and HDR environment lighting.
- `public/assets/pbr/sources.json`: CC0 material sources.
- `src/components/world/StoryExperience.tsx`: hero, tour UI, event details, menu, and contact.
- `src/components/world/CampusWorld.tsx`: Three.js renderer, camera, picking, controls, and fallback.
- `src/components/world/campus-scene.ts`: authored exterior geometry, used by the asset preparation script.
- `src/lib/story.ts`: tour locations and related competitions.
- `src/lib/venue-design.ts`: shared exterior/interior venue palettes and lighting colors.
- `src/lib/festival.ts`: event names, categories, prizes, and contact.
- `src/data/campus.json`: local OpenStreetMap extract.
- `src/app/globals.css`: styling and responsive layouts.

See [DESIGN.md](DESIGN.md), [ARTWORK.md](ARTWORK.md), and [DATA_SOURCES.md](DATA_SOURCES.md). Attribution is available at `/credits`.

## Content status

Confirm dates, prizes, eligibility, official venues, and registration details with the organizers before publishing. No registration or payment backend exists. Contact links open the visitor’s mail app. Related events in the tour are navigation groupings, not confirmed venue assignments.

## Prepared models and performance

The site uses one WebGL renderer. Campus and interior scenes share texture objects and HDR lighting; rooms are cached and prepared ahead of the scroll route. Static shadow maps are reused, vehicles are instanced, and offscreen scenes do not render. Camera movement follows display refresh; small ambient vehicle movement updates at 10 Hz while the camera is still. Texture resolution, geometry detail, and the canvas pixel-ratio cap are retained.

Geometry is prepared as indexed float buffers with lossless gzip compression, so visitors do not run the procedural geometry constructors. The assets are committed in `public/assets/pbr/`. Regenerate after editing geometry, material definitions, signs, or event names:

1. Run `npm run dev` in another terminal.
2. Install the optional authoring tool: `npm install --no-save --package-lock=false playwright`, then `npx playwright install chromium`.
3. Run `node scripts/bake-models.mjs`. Set `CHROMIUM_EXECUTABLE` if using an existing Chromium binary, or `BAKE_BASE_URL` for a different local port.

The script temporarily mounts the authoring page and removes it when finished. It is not included in the production routes. `scripts/bake-campus-page.tsx` is the exporter source. Run `npm run build` after regeneration.
