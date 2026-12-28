export type Job = {
  company: string;
  role: string;
  place: string;
  dates: string;
  points: string[];
  tools: string;
  /** Its case study, whose cover plays beside the points. */
  slug?: string;
  /** Shown in place of a cover. */
  figure?: { value: string; label: string };
};

export const jobs: Job[] = [
  {
    company: "Pantech Dynamics",
    role: "Founding software engineer",
    place: "Abuja, Nigeria",
    dates: "Aug 2026 – Now",
    points: [
      "Built the console where customers run their servers, Kubernetes, storage, networking and billing.",
      "Built Orbits with the team: push a Git repository and get a live URL, with cloud sandboxes in the browser.",
      "Published feature flags and durable workflows for Orbits as npm packages.",
      "Built the company website, and worked on the Go CLI and status page.",
    ],
    tools: "Next.js, TypeScript, Go, NestJS",
    slug: "pantech",
  },
  {
    company: "PuntrrAI",
    role: "Founding software engineer",
    place: "Cape Town, South Africa",
    dates: "Nov 2024 – Now",
    points: [
      "Primary engineer on a sports app with 180K+ users, through 300+ builds on iOS and Android.",
      "Built the live match centre: commentary, line-ups, heatmaps, shot maps and AI predictions.",
      "Built Live Activities, the Dynamic Island and home screen widgets in Swift.",
      "Built the push campaign dashboard that replaced OneSignal's.",
    ],
    tools: "Flutter, Swift, Next.js, RevenueCat",
    slug: "puntrr",
  },
  {
    company: "AfroCharts",
    role: "Mobile app developer, contract",
    place: "Remote, USA",
    dates: "Nov 2023 – Sep 2024",
    points: [
      "Led the redesign of the music streaming app. Store ratings rose 30% and engagement 40%.",
      "Cut buffering by 25% with caching and a better connection to the backend.",
      "Shipped personal playlists and social sharing, which raised interaction by 20%.",
    ],
    tools: "Flutter, Dart, REST APIs",
    slug: "afrocharts",
  },
  {
    company: "MagicPitch.ai",
    role: "Software engineer",
    place: "Brooklyn, New York",
    dates: "May 2020 – Sep 2023",
    points: [
      "The only frontend engineer on a tool that writes and sends PR pitches with AI.",
      "Built the campaign dashboard, where people edit drafts, run follow-ups and track replies.",
      "Built sign-up and onboarding, including connecting Gmail and Outlook.",
      "Built pricing, checkout and upgrades, and the landing pages.",
    ],
    tools: "React, TypeScript, Redux",
    figure: { value: "1M+", label: "pitches sent through it" },
  },
];

export const education = {
  school: "University of Nigeria, Nsukka",
  degree: "BSc Computer Science, minor in Statistics",
  place: "Enugu, Nigeria",
  dates: "Expected Nov 2027",
};
