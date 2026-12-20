import Link from "next/link";
export const metadata = { title: "Credits | TALENTIME 41" };
export default function CreditsPage() {
  return (
    <main className="credits-page">
      <Link href="/">← Back to TALENTIME</Link>
      <h1>Photo & map credits</h1>
      <h2>CUSAT hero artwork</h2>
      <p>
        <a href="https://commons.wikimedia.org/wiki/File:CUSAT_Administrative_block.jpg">
          CUSAT Administrative block
        </a>{" "}
        by Ganesh Mohan T, photographed in November 2023. Licensed under{" "}
        <a href="https://creativecommons.org/licenses/by-sa/4.0/">
          CC BY-SA 4.0
        </a>
        . The hero illustrations were generated using this photograph as the
        architectural reference. They add painted sunset lighting, characters,
        and stylized landscape details. The desktop and portrait adaptations are
        distributed under CC BY-SA 4.0.
      </p>
      <h2>Campus map</h2>
      <p>
        Building footprints and roads ©{" "}
        <a href="https://www.openstreetmap.org/copyright">
          OpenStreetMap contributors
        </a>
        , under the Open Database License. The 3D scene follows the mapped
        footprints and roads. Building heights, roof details, landscaping, and
        traffic are artistic approximations, not a surveyed digital twin.
        Interior rooms and furnishings are conceptual previews; they do not
        represent confirmed room assignments. The tour does not establish
        official event venues or provide walking directions.
      </p>
      <h2>3D materials</h2>
      <p>
        Photographic plaster, timber, roof tiles, concrete, grass, bark,
        asphalt, foliage, the Island Tree 01 model, and environment lighting
        from <a href="https://polyhaven.com">Poly Haven</a>, released under{" "}
        <a href="https://polyhaven.com/license">CC0</a>. Textures were resized
        and converted for the web; the foliage atlas was adapted into leaf
        clusters. Architecture and furnishings are modeled in Three.js.
      </p>
      <h2>Event information</h2>
      <p>
        Dates, venues, eligibility, and registration details await confirmation
        from the organizing team.
      </p>
    </main>
  );
}
