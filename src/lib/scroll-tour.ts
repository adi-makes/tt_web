import { CHAPTERS } from "./story";

export const TOUR_STOP_SCROLL_VH = 240;

export type TourStop = {
  chapter: number;
  room: number | null;
  interior: boolean;
};
export const TOUR_STOPS: TourStop[] = CHAPTERS.flatMap((chapter, index) => {
  const outside: TourStop = { chapter: index, room: null, interior: false };
  if (index < 1 || index > 3) return [outside];
  const hall: TourStop = { chapter: index, room: null, interior: true };
  return [
    outside,
    hall,
    ...chapter.events.map((_, room) => ({
      chapter: index,
      room,
      interior: true,
    })),
    hall,
    outside,
  ];
});
export function tourFrame(progress: number) {
  const position = Math.max(0, Math.min(1, progress)) * (TOUR_STOPS.length - 1);
  const index = Math.floor(position);
  // Keep the reading pause, but spread travel across most of the longer stop.
  const fraction = Math.max(0, Math.min(1, (position - index - 0.08) / 0.84));
  const blend =
    fraction * fraction * fraction * (fraction * (fraction * 6 - 15) + 10);
  const next = Math.min(index + 1, TOUR_STOPS.length - 1);
  return {
    from: TOUR_STOPS[index],
    to: TOUR_STOPS[next],
    blend,
    index: blend < 0.5 ? index : next,
  };
}
export const chapterStop = (chapter: number) =>
  TOUR_STOPS.findIndex((stop) => stop.chapter === chapter);
export const roomStop = (chapter: number, room: number | null) =>
  TOUR_STOPS.findIndex(
    (stop) => stop.chapter === chapter && stop.interior && stop.room === room,
  );
