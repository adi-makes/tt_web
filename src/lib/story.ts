export type Chapter = {
  id: string;
  label: string;
  location: string;
  building: string;
  point: [number, number];
  events: string[];
};
export const CHAPTERS: Chapter[] = [
  {
    id: "campus",
    label: "Campus",
    location: "CUSAT, Kochi",
    building: "",
    point: [0, 0],
    events: [],
  },
  {
    id: "sms",
    label: "SMS",
    location: "School of Management Studies",
    building: "381274148",
    point: [3.956, 3.047],
    events: ["the-chief", "boardroom-clash"],
  },
  {
    id: "seminar",
    label: "Seminar",
    location: "Seminar Complex",
    building: "1221435821",
    point: [-13.998, -1.345],
    events: ["marketing-mayhem", "finance-fracas", "hr-horizon"],
  },
  {
    id: "amenity",
    label: "Amenity",
    location: "Amenity Centre",
    building: "381274144",
    point: [11.755, 5.61],
    events: ["ops-odyssey", "startup-sprint"],
  },
  {
    id: "after-hours",
    label: "After hours",
    location: "Open-air auditorium",
    building: "381274154",
    point: [4.933, 10.343],
    events: [],
  },
  {
    id: "events",
    label: "All events",
    location: "Events",
    building: "",
    point: [0, 0],
    events: [
      "the-chief",
      "boardroom-clash",
      "marketing-mayhem",
      "finance-fracas",
      "hr-horizon",
      "ops-odyssey",
      "startup-sprint",
    ],
  },
];
