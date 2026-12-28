import type { StaticImageData } from "next/image";
import afrocharts from "~/public/projects/covers/afrocharts.jpg";
import anda from "~/public/projects/covers/anda.jpg";
import herSafeSpace from "~/public/projects/covers/hersafespace.jpg";
import ogabuzz from "~/public/projects/covers/ogabuzz.jpg";
import orbits from "~/public/projects/covers/orbits.jpg";
import pantech from "~/public/projects/covers/pantech.jpg";
import playcope from "~/public/projects/covers/playcope.jpg";
import puntrr from "~/public/projects/covers/puntrr.jpg";
import saveCircle from "~/public/projects/covers/savecircle.jpg";
import hssChat from "~/public/projects/shots/hss-chat.webp";
import hssReport from "~/public/projects/shots/hss-report.webp";
import hssSos from "~/public/projects/shots/hss-sos.webp";
import hssVault from "~/public/projects/shots/hss-vault.webp";
import pantechConsole from "~/public/projects/shots/pantech-console.webp";
import pantechReady from "~/public/projects/shots/pantech-ready.webp";
import pantechSite from "~/public/projects/shots/pantech-site.webp";
import puntrrHome from "~/public/projects/shots/puntrr-home.webp";
import puntrrMatch from "~/public/projects/shots/puntrr-match.webp";
import puntrrPot from "~/public/projects/shots/puntrr-pot.webp";
import puntrrSlip from "~/public/projects/shots/puntrr-slip.webp";
import saveAmount from "~/public/projects/shots/savecircle-amount.webp";
import saveDetails from "~/public/projects/shots/savecircle-circle.webp";
import saveHome from "~/public/projects/shots/savecircle-home.webp";
import saveUpdates from "~/public/projects/shots/savecircle-updates.webp";

export type Platform = "Web" | "Mobile";

export type Shot = { src: StaticImageData; alt: string };

export type Project = {
  slug: string;
  title: string;
  /** What sort of product it is, in two or three words. */
  kind: string;
  /** Short line used on cards and as the detail-page subtitle. */
  summary: string;
  platforms: Platform[];
  /** Wide cover, 16:9. */
  image: StaticImageData;
  /** One fact shown beside the title on home page cards. */
  highlight?: string;
  /** What the product is, in two labels under the home page card. */
  about?: [string, string];
  /**
   * Optional screen recording for the home page reel, as a path under
   * /public — e.g. "/projects/videos/puntrr.mp4" (H.264 MP4, no audio track
   * needed, ~16:10 to match the frame). Until it's set, the reel shows
   * `image` instead.
   */
  video?: string;
  /** Shown on the home page in the featured layout. */
  featured: boolean;
  /** Body copy for the detail page, one string per paragraph. */
  body: string[];
  /** One hard problem, told next to its demo (components/exhibits). */
  problem?: { title: string; body: string[] };
  /** Four more things I built, one per grid column. */
  builds?: { title: string; text: string }[];
  /** App screens, one per grid column, on a panel of the product's colour. */
  phones?: { tint: string; shots: Shot[] };
  /** Desktop screens: the first runs full width, the rest in pairs. */
  screens?: { tint: string; shots: Shot[] };
  /** Main technologies, most important first. */
  stack: string[];
  /** Live site, App Store, repo, case study. */
  links: { label: string; href: string }[];
  /** e.g. "2024" or "2024 – Present". */
  year: string;
  /** Role on the project. */
  role: string;
  /** How much of it is mine, counted from the repository. */
  share?: string;
};

// The first three featured projects make up the home page's Selected Work.
export const projects: Project[] = [
  {
    slug: "puntrr",
    title: "PuntrrAI",
    kind: "Live sports",
    summary:
      "A sports analytics app with live match data and AI predictions, used by 180K+ people.",
    platforms: ["Mobile", "Web"],
    image: puntrr,
    highlight: "180K+ users",
    about: ["Live sports analytics", "AI match predictions"],
    featured: true,
    body: [
      "I'm the founding engineer on Puntrr, a Flutter app for iOS and Android. It has shipped more than 300 builds, and nearly all of the app's code is mine.",
      "The work runs from Swift extensions on the lock screen to the dashboard the social team sends pushes from. The hard part is the same everywhere: keeping live match data correct, and the app smooth, while a game is on.",
    ],
    problem: {
      title: "Where a player really played",
      body: [
        "The match feed sends about 50 touches for each player, and nothing about how they add up. So the app works the heat out itself: every touch counts its close neighbours, and that count sets its colour and strength.",
        "The touches are drawn into one layer that is blurred once. That costs far less than blurring 50 circles, and it reads as one map instead of a page of dots. The pitch above runs the app's own maths, moved from Dart to the browser. Move your cursor over it and you're the player.",
      ],
    },
    builds: [
      {
        title: "Scores on the lock screen",
        text: "Live Activities and the Dynamic Island in Swift, with a match clock that ticks on its own, plus home-screen widgets for live scores and the pick of the day.",
      },
      {
        title: "A feed that scrolls",
        text: "Charts in the feed used to be live web pages. Now each one is drawn once and saved as a picture, so scrolling only ever moves images.",
      },
      {
        title: "The match centre",
        text: "Live commentary, lineups, shot maps and player stats for football and basketball, and a lineup builder where you drag players around the pitch.",
      },
      {
        title: "Push, without OneSignal",
        text: "A Next.js dashboard for the social team: choose who gets a push, preview it on a phone, schedule it, then see who tapped.",
      },
    ],
    phones: {
      tint: "#1f55f5",
      shots: [
        { src: puntrrHome, alt: "Puntrr's home screen with today's matches" },
        { src: puntrrMatch, alt: "Win probability and picks for a match" },
        { src: puntrrPot, alt: "Pot, the assistant, suggesting picks" },
        { src: puntrrSlip, alt: "A generated slip with two matches" },
      ],
    },
    stack: ["Flutter", "Swift", "Next.js", "RevenueCat", "Sentry", "Shorebird"],
    links: [{ label: "Visit site", href: "https://puntrr.ai" }],
    year: "2024 – Present",
    role: "Founding engineer",
    share: "95% of the app's commits",
  },
  {
    slug: "pantech",
    title: "Pantech Dynamics",
    kind: "Cloud platform",
    summary:
      "A cloud platform built and hosted in Africa: virtual machines, Kubernetes, storage and networking.",
    platforms: ["Web"],
    image: pantech,
    highlight: "Founding engineer",
    about: ["Cloud infrastructure", "Owned & hosted in Africa"],
    featured: true,
    body: [
      "Pantech Dynamics runs a cloud on hardware it owns in Africa. I'm a founding engineer there, and the top contributor to its console, where teams run their machines, networks, storage, domains and billing.",
      "I also built much of the marketing site, including the 3D server on its home page, and worked on the Go CLI and the public status page.",
    ],
    problem: {
      title: "Reading a screen made of pixels",
      body: [
        "When a server won't start, you open its screen in the browser to see why. That screen arrives as a picture, so you can't select the error, copy it or make it bigger.",
        "The console turns it back into text. It cuts each frame into character cells, reads every cell as a 9 by 16 pattern of dots, and looks that pattern up in the machine's own font. The screen above does this live: move across it, and each cell is read as you pass.",
      ],
    },
    builds: [
      {
        title: "Billing you can follow",
        text: "Top-ups, card payments, invoices broken down by meter and by resource, and a forecast of how long the balance will last.",
      },
      {
        title: "Roles that hold",
        text: "Owners, admins and viewers only see the controls the API will let them use, so nobody finds out by hitting an error.",
      },
      {
        title: "Networks in plain words",
        text: "VPCs, subnets, static IPs and security groups, with an explanation where the platform only returns an error code.",
      },
      {
        title: "Two-factor and CLI sign-in",
        text: "Sign in with an authenticator app, then approve the command line from the console instead of pasting keys into it.",
      },
    ],
    screens: {
      tint: "#dfe4f5",
      shots: [
        { src: pantechSite, alt: "Pantech's home page with a 3D server" },
        { src: pantechConsole, alt: "A server's screen, open in the console" },
        { src: pantechReady, alt: "The end of onboarding: create your first VM" },
      ],
    },
    stack: ["Next.js", "TypeScript", "Go", "React", "Three.js"],
    links: [{ label: "Visit site", href: "https://pantechdynamics.com" }],
    year: "2026 – Present",
    role: "Founding engineer",
    share: "Top contributor to the console",
  },
  {
    slug: "her-safe-space",
    title: "HerSafeSpace",
    kind: "Women's safety",
    summary:
      "Support for women facing online abuse in West Africa: an AI assistant, SOS alerts, incident reports and a secure vault.",
    platforms: ["Mobile"],
    image: herSafeSpace,
    highlight: "7 languages",
    about: ["Tackling gender-based violence", "SOS, legal help & AI support"],
    featured: true,
    body: [
      "HerSafeSpace supports women facing online harassment, stalking, image-based abuse and threats. I built the app, for iOS and Android.",
      "Kemi, its AI assistant, helps people work out what to do next in English, French, Hausa, Igbo, Pidgin, Swahili or Yoruba. The rest of the app is there for what comes after: reporting it, getting legal help, keeping evidence, and calling on people you trust.",
    ],
    problem: {
      title: "One alert, whatever the signal",
      body: [
        "SOS has to work on a bad connection, and that is exactly where a simple retry goes wrong. If the server's reply gets lost, the app can't tell whether the alert went out. Sending it again could text everyone twice.",
        "So every attempt carries the same ID, and the server acts on an ID once. The app keeps trying for ten seconds. If it still can't get through, it opens a text message with her location already in it, which only needs phone signal.",
      ],
    },
    builds: [
      {
        title: "SOS within reach",
        text: "A home-screen widget on iOS and Android, a Control Center button, and shaking the phone all start the same alert.",
      },
      {
        title: "A vault for evidence",
        text: "Screenshots and files, encrypted behind Face ID and a PIN that is separate from the login.",
      },
      {
        title: "Talk to a lawyer",
        text: "Real-time chat with read receipts and attachments. Conversations are kept in memory while the app is open, never saved to the phone.",
      },
      {
        title: "Kemi asks first",
        text: "Before a message reaches the AI provider, the app says what will be sent and who receives it, then asks.",
      },
    ],
    phones: {
      tint: "#9825f8",
      shots: [
        { src: hssChat, alt: "Kemi answering a question about shared photos" },
        { src: hssSos, alt: "The SOS button and trusted contacts" },
        { src: hssReport, alt: "The form for reporting an incident" },
        { src: hssVault, alt: "Choosing a PIN for the vault" },
      ],
    },
    stack: ["Flutter", "Swift", "Kotlin"],
    links: [{ label: "Visit site", href: "https://hersafespace-gbv.org" }],
    year: "2026",
    role: "Mobile app developer",
    share: "98% of the app's commits",
  },
  {
    slug: "orbits",
    title: "Orbits",
    kind: "Developer tools",
    summary:
      "Connect a Git repository and get a live URL in seconds, running in Africa.",
    platforms: ["Web"],
    image: orbits,
    featured: false,
    body: [
      "Orbits builds and deploys a Git repository to a live URL. Connect it once, and every push goes out on its own to servers in Abuja.",
      "I built much of the web app, wrote most of its Go CLI and starter templates, and worked on the backend that finds the app in a repository, builds it and serves it.",
    ],
    builds: [
      {
        title: "Import",
        text: "Bring a repository from GitHub, GitLab or Bitbucket. In a monorepo, pick the app and the right package manager is found for you.",
      },
      {
        title: "Sandboxes",
        text: "A cloud machine when you need one, with a live terminal in the browser and a preview link to share.",
      },
      {
        title: "Flags and workflows",
        text: "Feature flags, and jobs that carry on from the last finished step. Both ship as npm packages.",
      },
      {
        title: "Analytics",
        text: "Privacy-first page views and Core Web Vitals, switched on per project.",
      },
    ],
    stack: ["Next.js", "TypeScript", "Go", "NestJS"],
    links: [{ label: "Visit site", href: "https://orbits.africa" }],
    year: "2026 – Present",
    role: "Founding engineer",
    share: "Over half the web app's commits",
  },
  {
    slug: "savecircle",
    title: "SaveCircle",
    kind: "Group savings",
    summary:
      "An app for saving money together: groups contribute on a schedule and take turns collecting.",
    platforms: ["Mobile"],
    image: saveCircle,
    featured: false,
    body: [
      "SaveCircle puts a familiar way of saving into an app. A group agrees on an amount and a schedule, everyone pays in, and each round one member collects.",
      "I built the Flutter app: creating and joining circles, approving members, tracking rounds and slots, payment reminders, and starting a circle again when it ends.",
    ],
    phones: {
      tint: "#8b2bea",
      shots: [
        { src: saveHome, alt: "SaveCircle's home screen with two circles" },
        { src: saveAmount, alt: "Choosing how much each member contributes" },
        { src: saveDetails, alt: "A circle's round, schedule and progress" },
        { src: saveUpdates, alt: "Contribution reminders and updates" },
      ],
    },
    stack: ["Flutter", "Dart", "Shorebird"],
    links: [{ label: "Visit site", href: "https://savecircle.app" }],
    year: "2024 – 2026",
    role: "Mobile app developer",
    share: "99% of the app's commits",
  },
  {
    slug: "anda",
    title: "Anda",
    kind: "Real-time video",
    summary:
      "Watch parties in the browser: join a room by code and see the same film at the same moment.",
    platforms: ["Web"],
    image: anda,
    featured: false,
    body: [
      "Friends join a room by code and watch films together, with chat, reactions, and voice and video calls.",
      "I built all of it, from the player to the server, and it runs on one very small machine.",
    ],
    builds: [
      {
        title: "Staying in sync",
        text: "A Go server keeps every player at the same moment over WebSockets, and hands the controls on when the host leaves.",
      },
      {
        title: "Waiting for each other",
        text: "When someone's connection stalls, the room pauses for them and picks up together.",
      },
      {
        title: "Slow connections",
        text: "FFmpeg repackages each film for streaming, with a 480p version, a choice of audio tracks, and subtitles.",
      },
      {
        title: "Under 500 MB",
        text: "The whole stack fits in less than half the memory of a server with one CPU core and 1 GB.",
      },
    ],
    stack: ["Go", "Next.js", "WebSockets", "LiveKit", "FFmpeg"],
    links: [
      { label: "Visit site", href: "https://anda.102-211-122-192.sslip.io" },
    ],
    year: "2026",
    role: "Solo project",
  },
  {
    slug: "afrocharts",
    title: "AfroCharts",
    kind: "Music streaming",
    summary:
      "A streaming app for African music, with charts, playlists and artists by country.",
    platforms: ["Mobile"],
    image: afrocharts,
    featured: false,
    body: [
      "AfroCharts streams African music: top charts, new releases, albums, podcasts and radio.",
      "I led the redesign of the app in Flutter. Its store rating went up 30% and engagement 40%.",
    ],
    builds: [
      {
        title: "Less buffering",
        text: "Caching, and better handling of the connection to the server, cut buffering times by 25%.",
      },
      {
        title: "Playlists and sharing",
        text: "Personalised playlists and sharing with friends. People used the app 20% more once they shipped.",
      },
      {
        title: "A player that matches",
        text: "The player takes its colours from each album cover, and keeps going on the lock screen and over AirPlay.",
      },
      {
        title: "Browse by country",
        text: "A map of Africa you can pan and zoom, as a way into the music from each country.",
      },
    ],
    stack: ["Flutter", "Dart"],
    links: [{ label: "Visit site", href: "https://www.afrocharts.com" }],
    year: "2023 – 2024",
    role: "Mobile app developer",
    share: "Led the redesign",
  },
  {
    slug: "ogabuzz",
    title: "OgaBuzz",
    kind: "News",
    summary:
      "A news app with personalised headlines and local reporting for Nigeria.",
    platforms: ["Mobile"],
    image: ogabuzz,
    featured: false,
    body: [
      "OgaBuzz is a news app for Nigeria, with a front page built around the topics you follow.",
      "I built the app in Flutter: the For You feed, top and international headlines, topic tabs, posts, and comments with replies and reactions.",
    ],
    stack: ["Flutter", "Dart"],
    links: [{ label: "Visit site", href: "https://www.ogabuzz.com" }],
    year: "2024 – 2025",
    role: "Mobile app developer",
    share: "96% of the app's commits",
  },
  {
    slug: "playcope",
    title: "Playcope",
    kind: "Marketing site",
    summary: "The website for the company behind Puntrr.",
    platforms: ["Web"],
    image: playcope,
    featured: false,
    body: [
      "Playcope is the company behind Puntrr, and its site has to say so to football fans in a few seconds.",
      "I built it: the home page and its scroll animations, the moving wall of leagues, the video player and the SEO.",
    ],
    stack: ["Next.js", "React"],
    links: [{ label: "Visit site", href: "https://www.playcope.com" }],
    year: "2025 – 2026",
    role: "Web developer",
    share: "96% of the site's commits",
  },
];

export function getProject(slug: string): Project | undefined {
  return projects.find((project) => project.slug === slug);
}

export const featuredProjects = projects.filter((project) => project.featured);
