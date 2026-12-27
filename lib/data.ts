export const SITE_URL = "https://cyberutsavlumbini.butwalhacks.com";
export const REGISTER_URL = "https://registration.cyberutsav.com/butwal";
export const CONTACT_EMAIL = "contact@butwalhacks.com";
/** Code of Conduct reports only. Everything else goes to CONTACT_EMAIL. */
export const CONDUCT_EMAIL = "conduct@butwalhacks.com";
export const GITHUB_URL = "https://github.com/Prarambha369/Butwal-Hacks";

/** Confirmed Butwal round dates (ISO for structured data, plus display text). */
export const EVENT_START = "2027-01-15";
export const EVENT_END = "2027-01-17";
export const EVENT_DATES = "Jan 15–17, 2027";

/** Registration link tagged with UTM params so sign-ups can be attributed to the CTA that drove them. */
export function registerUrl(placement: string) {
  const params = new URLSearchParams({
    utm_source: "cyberutsavlumbini.butwalhacks.com",
    utm_medium: "website",
    utm_campaign: "lumbini_registration",
    utm_content: placement,
  });
  return `${REGISTER_URL}?${params}`;
}

/** Short, answer-first facts. Shown on the page and reused in structured data / llms.txt. */
export const keyFacts = [
  { label: "What", value: "Free 3-day student hackathon — Lumbini Provincial Chapter of CyberUtsav" },
  { label: "Where", value: "Lumbini World School, Tilottama-13, Madhawaliya, Butwal, Nepal" },
  { label: "When", value: "January 15–17, 2027 (3 days)" },
  { label: "Who", value: "High school, A-Level and Bachelor's students, and recent graduates" },
  { label: "Team", value: "3 members per team" },
  { label: "Bring", value: "Your own laptop (required), charger and any hardware your project needs" },
  { label: "Cost", value: "Free — Rs. 0 registration" },
  { label: "Capacity", value: "Up to 150 participants" },
  { label: "Round", value: "Selection round: the winning team goes straight to the Grand Finale in Kathmandu" },
];

export const tracks = [
  {
    id: "cybersecurity",
    title: "Cybersecurity",
    description: "Digital defense, secure systems, and threat monitoring.",
    examples: ["Phishing awareness", "Secure login systems", "Threat monitoring tools"],
    icon: "shield",
  },
  {
    id: "ai-ml",
    title: "AI / ML",
    description: "Machine learning, data, chatbots, and intelligent automation.",
    examples: ["Chatbots and copilots", "Prediction dashboards", "Computer vision tools"],
    icon: "terminal",
  },
  {
    id: "iot",
    title: "IoT & Hardware",
    description: "Sensor-based projects, smart devices, and hardware builds.",
    examples: ["Smart agriculture", "Health monitoring", "Automation devices"],
    icon: "globe",
  },
  {
    id: "web",
    title: "Web Development",
    description: "Full-stack platforms, APIs, dashboards, and community tools.",
    examples: ["SaaS prototypes", "Community platforms", "Data dashboards"],
    icon: "users",
  },
  {
    id: "social",
    title: "Social Impact",
    description: "Technology for education, health, environment, and accessibility.",
    examples: ["EdTech solutions", "Health access tools", "Climate and civic tech"],
    icon: "heart",
  },
  {
    id: "open",
    title: "Open Innovation",
    description: "Any creative technology project that solves a real problem.",
    examples: ["Creative tools", "FinTech concepts", "Unusual experiments"],
    icon: "sparkles",
  },
];

export const hostCityDetails = [
  { label: "City", value: "Butwal" },
  { label: "Province", value: "Lumbini" },
  { label: "Round", value: "Selection round" },
  { label: "Date", value: "Jan 15 – Jan 17, 2027" },
  { label: "Venue", value: "Lumbini World School" },
  { label: "Registration", value: "Open now" },
];

export const timeline = [
  {
    phase: "Phase 1",
    title: "Online Workshops",
    description: "Hackathon basics, idea building, Git/GitHub, and pitching. Dates not announced yet.",
    ask: "Ask the organizers",
  },
  {
    phase: "Phase 2",
    title: "City Rounds",
    description: "3-day hackathons with 13 total hours of project building.",
  },
  {
    phase: "Phase 3",
    title: "Grand Finale",
    description: "Winning teams from the city rounds compete at the national Grand Finale in Kathmandu, February 19–21, 2027.",
  },
];

export const steps = [
  { step: "01", title: "Register", description: "Form a team of 3 members" },
  { step: "02", title: "Choose Track", description: "Pick your track and draft your idea" },
  { step: "03", title: "Build", description: "Develop your project in the Butwal round" },
  { step: "04", title: "Present", description: "Pitch your final product to the jury" },
];

/** Official CyberUtsav 3.0 city-round schedule (cyberutsav.com/schedule), with the Butwal dates. */
export const dailySchedule = [
  {
    day: "Day 1",
    date: "Fri, Jan 15",
    iso: "2027-01-15",
    title: "Opening & Build Sprint",
    items: [
      { time: "09:00 – 09:30", what: "Registration & check-in" },
      { time: "09:30 – 10:30", what: "Opening ceremony & event overview" },
      { time: "10:30 – 10:55", what: "High tea" },
      { time: "11:00 – 17:00", what: "Hackathon sprint — 6 hours", highlight: true },
      { time: "13:00 – 14:00", what: "Lunch served during the build" },
    ],
  },
  {
    day: "Day 2",
    date: "Sat, Jan 16",
    iso: "2027-01-16",
    title: "Build & Mentorship",
    items: [
      { time: "09:00 – 09:30", what: "Check-in" },
      { time: "09:30 – 09:55", what: "High tea" },
      { time: "10:00 – 17:00", what: "Hackathon continues — 7 hours", highlight: true },
      { time: "13:00 – 14:00", what: "Lunch served during the build" },
    ],
  },
  {
    day: "Day 3",
    date: "Sun, Jan 17",
    iso: "2027-01-17",
    title: "Judging & Results",
    items: [
      { time: "09:00 – 09:30", what: "Check-in" },
      { time: "09:30 – 10:00", what: "High tea" },
      { time: "10:00 – 13:00", what: "Judging begins", highlight: true },
      { time: "13:00 – 14:00", what: "Lunch" },
      { time: "14:00 – 16:00", what: "Judging continues" },
      { time: "16:00 – 16:30", what: "Networking break" },
      { time: "16:30 – 17:30", what: "Winning team announced", highlight: true },
    ],
  },
];

export const faqs = [
  {
    question: "What is CyberUtsav Lumbini?",
    answer:
      "CyberUtsav Lumbini is a free, 3-day student hackathon in Butwal, Nepal, running January 15–17, 2027. It is the Lumbini Provincial Chapter of CyberUtsav, Nepal's largest student hackathon series organized by Tech Gurkha Digital Services, and is co-organized by ButwalHacks. It is a selection round: the winning team goes straight to the Grand Finale in Kathmandu.",
  },
  {
    question: "How do I register for CyberUtsav Lumbini?",
    answer:
      "Register online at registration.cyberutsav.com/butwal. It is free. Register as a team of 3: one team leader and two members. Have your team name, project idea and track ready, and each member's name, phone number, email, school, grade and age. There is no fixed closing date: registration stays open until all 150 places are full.",
    register: true,
  },
  {
    question: "What do I do after I register?",
    answer:
      "Keep January 15–17, 2027 free and work on your idea with your team. Come to Lumbini World School on Friday, January 15: check-in opens at 9:00 AM. Bring your own laptop and charger, and any hardware your project needs. High tea and lunch are served on all three days.",
  },
  {
    question: "Is it free to participate?",
    answer: "Yes. CyberUtsav Lumbini is completely free — there is no registration fee.",
  },
  {
    question: "Who can participate?",
    answer:
      "High school, A-Level and Bachelor's students can participate, and so can recent graduates. Every team must have exactly 3 members.",
  },
  {
    question: "When and where is CyberUtsav Lumbini?",
    answer:
      "CyberUtsav Lumbini takes place January 15–17, 2027, at Lumbini World School, Tilottama-13, Madhawaliya, Butwal, Lumbini Province, Nepal.",
  },
  {
    question: "How long is the hackathon?",
    answer:
      "The Butwal round runs for 3 days on-site, January 15–17, 2027: a 6-hour build sprint on Day 1, a 7-hour sprint on Day 2 (13 hours of building in total), and judging plus the results on Day 3.",
  },
  {
    question: "What is the daily schedule?",
    answer:
      "Each day starts with check-in at 9:00 AM. Day 1 (Jan 15) has the opening ceremony and a 6-hour build sprint from 11:00 AM to 5:00 PM. Day 2 (Jan 16) is a 7-hour sprint from 10:00 AM to 5:00 PM. Day 3 (Jan 17) is judging from 10:00 AM, a networking break, and the winning team announced from 4:30 to 5:30 PM.",
  },
  {
    question: "Is food provided?",
    answer: "Yes. High tea and lunch are served on all three days — lunch is served while the hackathon continues.",
  },
  {
    question: "What should I bring?",
    answer: "Your own laptop (required) and charger, any hardware your project needs, and your usual personal things.",
  },
  {
    question: "Is there internet and power at the venue?",
    answer: "Yes. WiFi Nepal provides the internet at the venue, and power strips are provided.",
  },
  {
    question: "How many participants can join?",
    answer: "CyberUtsav Lumbini is limited to a maximum of 150 participants (50 teams of 3).",
  },
  {
    question: "What are the competition tracks?",
    answer:
      "There are 6 tracks: Cybersecurity, AI/ML, IoT & Hardware, Web Development, Social Impact, and Open Innovation.",
  },
  {
    question: "What do the winners get?",
    answer:
      "This is a selection round. The winning team from Butwal goes straight to the CyberUtsav Grand Finale in Kathmandu. No prizes are given at this round. The Grand Finale is on February 19–21, 2027. The national organizers plan to sponsor the winning team's trip to Kathmandu, including travel and accommodation.",
  },
  {
    question: "What is not announced yet?",
    answer:
      "The dates of the online workshops, and whether you can join without a full team. Email the organizers to ask.",
  },
  {
    question: "Is CyberUtsav Lumbini the same as CyberUtsav 3.0?",
    answer:
      "No. CyberUtsav 3.0 is the current edition of the national CyberUtsav series. CyberUtsav Lumbini is one provincial chapter of it — a regional selection round held in Butwal whose winning team goes on to the national Grand Finale in Kathmandu.",
  },
];

export const countries = [
  "Nepal",
  "India",
  "Bangladesh",
  "UAE",
  "USA",
  "UK",
  "Australia",
  "Japan",
  "Germany",
  "Canada",
  "Other",
];

export const interests = [
  "Cybersecurity",
  "AI / ML",
  "IoT & Hardware",
  "Web Development",
  "Social Impact",
  "Open Innovation",
];

export const teamRoles = [
  "Team Leader",
  "Member",
];

export const team = [
  {
    name: "Prarambha Bashyal",
    role: "Butwal Regional Lead",
    org: "Butwal Chapter",
    initials: "PB",
    color: "var(--red)",
    photo: "/photos/Prarambha.webp",
    github: null,
    linkedin: null,
  },
  {
    name: "Hardik Chapagain",
    role: "Content & Communications Lead",
    org: "Butwal Chapter",
    initials: "HC",
    color: "var(--purple)",
    photo: "/photos/Hardik.webp",
    github: null,
    linkedin: null,
  },
  {
    name: "Rabin Chudali",
    role: "Strategy & Volunteer Lead",
    org: "Butwal Chapter",
    initials: "RC",
    color: "var(--mint)",
    photo: "/photos/Rabin.webp",
    github: null,
    linkedin: null,
  },
  {
    name: "Basanta Aryal",
    role: "Sponsorship & Partnerships Lead",
    org: "Butwal Chapter",
    initials: "BA",
    color: "var(--purple)",
    photo: "/photos/Basanta.webp",
    github: null,
    linkedin: null,
  },
  {
    name: "Saksham Gyawali",
    role: "Design & Branding Lead",
    org: "Butwal Chapter",
    initials: "SG",
    color: "var(--red)",
    photo: "/photos/Saksham.webp",
    github: null,
    linkedin: null,
  },
  {
    name: "Sangam Kunwar Rana",
    role: "Logistics & Venue Lead",
    org: "Butwal Chapter",
    initials: "SK",
    color: "var(--mint)",
    photo: "/photos/Sangam.webp",
    github: null,
    linkedin: null,
  },
];
