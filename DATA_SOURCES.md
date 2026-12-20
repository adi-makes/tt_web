# Campus geography

`src/data/campus.json` contains building footprints, roads, and recreational areas derived from OpenStreetMap data. © OpenStreetMap contributors, available under the [Open Database License (ODbL)](https://www.openstreetmap.org/copyright). The derived database is distributed under the same license.

Source: OpenStreetMap API 0.6 map bounding box `76.325,10.039,76.332,10.047`, retrieved on 2026-12-20. Ways returned by the API include nodes outside that bounding box. The local extract keeps 79 buildings, 85 road segments, and 15 recreational areas around CUSAT's main campus.

Processing converts latitude/longitude to local scene coordinates centered on 10.0435 N, 76.3270 E. Building footprints and names come from the source data. The current scene uses these footprints for modeled buildings and the fallback plan. Heights and architectural detail are approximations. The story route is a narrative sequence, not a walking-directions service. Story locations do not confirm official festival venue assignments.

Official context:

- https://www.cusat.ac.in/sms
- https://sms.cusat.ac.in/contact-us/

The opening key art is a fictional campus-inspired illustration and is documented separately in `ARTWORK.md`.

## Hero artwork source photograph

“CUSAT Administrative block” by Ganesh Mohan T, 2 November 2023, from https://commons.wikimedia.org/wiki/File:CUSAT_Administrative_block.jpg. Original: https://upload.wikimedia.org/wikipedia/commons/9/9b/CUSAT_Administrative_block.jpg. Licensed under CC BY-SA 4.0: https://creativecommons.org/licenses/by-sa/4.0/.

The source copy is saved as `public/assets/cusat-administration.webp`. The image-generation tool adapted it into `public/assets/cusat-gta-hero.webp` and `public/assets/cusat-gta-mobile.webp`, with added characters, painted sunset lighting, and stylized landscape details. The adaptations remain under CC BY-SA 4.0. Attribution appears on the hero and full credits at `/credits`. Prompts are recorded in ARTWORK.md.

The earlier fictional-campus illustration remains as a style reference; it is no longer displayed in the opening.

## Current 3D scene

Three.js renders local geometry derived from the OSM extract. Footprints and road paths retain their mapped positions. Building heights, facade textures, pitched roofs, trees, palms, cars, and auditorium details are artistic approximations. This is an interactive stylized model, not a surveyed or photogrammetric digital twin.

No satellite tiles or external map services are used. Surface textures and environment lighting are local CC0 assets from Poly Haven. Canvas is used for room and entrance signs. The automatic opening uses the same local footprints and roads as an animated street map. A static campus plan remains available when WebGL is unavailable.

## Interior scenes and opening map

`public/assets/campus-intro-map.svg` derives from the same OSM extract. It is a static image for compositor-based opening motion. Repeating decorative street blocks extend the opening composition beyond the mapped campus; those edge details are illustrative, not surveyed geography. Three.js geometry is deferred until the campus is requested. Interior floor plans, furnishings, and doors are original conceptual models; no surveyed building interior is claimed. Room labels use the existing event list and do not confirm workshop schedules or room assignments.

## Physical materials

`public/assets/pbr/sources.json` records the source for each material. Poly Haven distributes these assets under [CC0](https://polyhaven.com/license). The set includes painted plaster, roof tiles, concrete, wood planks, wood flooring, grass, palm bark, asphalt, a photographic leaf atlas, and the Venice Sunset HDR environment. Colour, OpenGL normal, and roughness maps were downloaded at 1K and converted to WebP. The leaf atlas was cropped and masked for interior plants. Campus trees use Poly Haven’s `island_tree_01` model, optimized from 1.6 million into two levels of detail: approximately 43,200 triangles nearby and 4,100 at a distance with glTF Transform 4.5.1 and Meshoptimizer 1.3.0. Foliage is deterministically sampled at 1/20 (near) and 1/80 (far) density and enlarged for canopy coverage before simplification; branches and trunk are simplified separately, with 512px WebP textures. The two variants share materials in `campus-trees.glb` and are instanced across the landscape; camera distance selects the detail level. No external texture requests are made at runtime.

Building walls use geometric window openings, recessed glazing, frames, sills, cornices, roof overhangs and entry details. Interior models use the same material system, with rounded furniture edges and timber acoustic panels. Building and interior models are built in Three.js; there is no Blender project or surveyed interior model in this repository.

## Prepared runtime geometry

The exterior and three interiors are exported from their authored Three.js scenes into indexed float buffers and compressed losslessly as `campus-geometry.bin.gz` and `interior-1/2/3.bin.gz`. Identical vertices are welded; no model simplification or texture downscaling is applied by this export. Original material parameters, normals, UVs, and movable door groups are retained. Signs are exported as lossless WebP images. The preparation source and command are documented in README.md.
