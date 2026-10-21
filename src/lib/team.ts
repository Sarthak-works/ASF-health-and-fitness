/* Shared by the homepage team section and the SEO landing pages. */

/* Specialisation groups. These become the filter pills (with live counts). */
export const GROUPS = [
  { id: "senior", label: "Senior Coaches" },
  { id: "corporate", label: "Corporate Wellness" },
  { id: "expert", label: "Expert Coaches" },
  { id: "nutrition", label: "Nutrition" },
  { id: "mental", label: "Mental Well-being" },
] as const;

export type GroupId = (typeof GROUPS)[number]["id"];

export interface Member {
  name: string;
  role: string;
  src: string;
  group?: GroupId; // optional: the founder card only shows under "All"
}

/* Flow Team (Leo, Isha, Gokul) has been removed. The founder is now the first
   card in the team list and appears only under the "All" filter. */
export const TEAM: Member[] = [
  {
    name: "Akshay Sahu",
    role: "Founder / CMO, ASF Coaching",
    src: "/Akshay.jpeg",
    // no group, so he appears first under "All" and in no other filter
  },
  {
    name: "Hoyam Ahmed",
    role: "Fitness Coach",
    src: "/coach-hoyam.webp",
    group: "senior",
  },
  {
    name: "Mohammed Hasnain",
    role: "Strength Coach",
    src: "/coach-hasnain.webp",
    group: "senior",
  },
  {
    name: "Rakesh",
    role: "Corporate Coach",
    src: "/Rakesh.jpg",
    group: "corporate",
  },
  {
    name: "Karthik Jadhav",
    role: "Performance Coach",
    src: "/coach-karthik.webp",
    group: "expert",
  },
  {
    name: "Dileef Thahir",
    role: "Elite Trainer",
    src: "/coach-dileef.webp",
    group: "expert",
  },
  { name: "Aniket", role: "Coach", src: "/coach-aniket.webp", group: "expert" },
  { name: "Sujal", role: "Coach", src: "/coach-sujal.webp", group: "expert" },
  {
    name: "Harsha Nachane",
    role: "Clinical Nutritionist",
    src: "/harsha.jpeg",
    group: "nutrition",
  },
  {
    name: "Sangeeta",
    role: "Psychologist",
    src: "/sangeeta.jpeg",
    group: "mental",
  },
];
