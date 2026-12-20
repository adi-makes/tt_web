export const FESTIVAL = {
  name: "TALENTIME",
  edition: "41",
  institution: "School of Management Studies, CUSAT",
  email: "talentime@cusat.ac.in",
  dates: "Dates to be announced",
  directions:
    "https://www.google.com/maps/search/?api=1&query=School+of+Management+Studies+CUSAT+Kochi",
};
export type FestivalEvent = {
  id: string;
  title: string;
  category: string;
  prize: string;
};
export const EVENTS: FestivalEvent[] = [
  {
    id: "the-chief",
    title: "THE CHIEF",
    category: "Best manager",
    prize: "50,000",
  },
  {
    id: "boardroom-clash",
    title: "BOARDROOM CLASH",
    category: "Best management team",
    prize: "40,000",
  },
  {
    id: "marketing-mayhem",
    title: "MARKETING MAYHEM",
    category: "Marketing",
    prize: "25,000",
  },
  {
    id: "finance-fracas",
    title: "FINANCE FRACAS",
    category: "Finance",
    prize: "25,000",
  },
  {
    id: "hr-horizon",
    title: "HR HORIZON",
    category: "Human resources",
    prize: "25,000",
  },
  {
    id: "ops-odyssey",
    title: "OPS ODYSSEY",
    category: "Operations",
    prize: "25,000",
  },
  {
    id: "startup-sprint",
    title: "STARTUP SPRINT",
    category: "Entrepreneurship",
    prize: "35,000",
  },
];
