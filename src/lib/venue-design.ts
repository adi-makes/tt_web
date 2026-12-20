// Materials follow the exterior architecture; interiors remain conceptual event spaces.
export const VENUE_DESIGNS = {
  1: {
    wall: "#efb9b8",
    floor: "#dfc4b2",
    timber: "#a47560",
    trim: "#ffe5c6",
    seat: "#438b86",
    accent: "#ee9cba",
    sky: "#ffe1df",
    fill: "#9bd4d0",
  },
  2: {
    wall: "#bca8d8",
    floor: "#b8c9d4",
    timber: "#89759d",
    trim: "#ede3fa",
    seat: "#75609e",
    accent: "#97d8d8",
    sky: "#e4dbff",
    fill: "#9ccde5",
  },
  3: {
    wall: "#eed0a9",
    floor: "#cc927f",
    timber: "#b27c58",
    trim: "#f9dfb7",
    seat: "#388d89",
    accent: "#75c7bc",
    sky: "#ffdfbb",
    fill: "#8bcac3",
  },
} as const;
export function venueDesign(chapter: number) {
  return (
    VENUE_DESIGNS[chapter as keyof typeof VENUE_DESIGNS] ?? VENUE_DESIGNS[1]
  );
}
