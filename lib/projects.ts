import type { StaticImageData } from "next/image";
import playcopeWeb from "~/public/projects/playcope-web.png";
import puntrrWeb from "~/public/projects/puntrr-web.png";
import saveCircleWeb from "~/public/projects/savecircle-web.png";

export type Platform = "Web" | "Mobile";

export type Project = {
  slug: string;
  title: string;
  /** Short line used on cards and as the detail-page subtitle. */
  summary: string;
  /** Domain tags rendered as the dot-separated strip. */
  tags: string[];
  platforms: Platform[];
  image: StaticImageData;
  /** Shown on the home page in the featured layout. */
  featured: boolean;
  /** TODO: fill in — body copy for the detail page, one string per paragraph. */
  body: string[];
  /** TODO: fill in — technologies actually used. */
  stack: string[];
  /** TODO: fill in — live site, App Store, repo, case study… */
  links: { label: string; href: string }[];
  /** TODO: fill in — e.g. "2024" or "2024 — Present". */
  year: string;
  /** TODO: fill in — your role on the project. */
  role: string;
};

export const projects: Project[] = [
  {
    slug: "puntrr",
    title: "Puntrr",
    summary:
      "Sports prediction platform pairing machine learning models with readable match analysis.",
    tags: ["Sports", "AI Predictions", "Machine Learning", "Analysis"],
    platforms: ["Web", "Mobile"],
    image: puntrrWeb,
    featured: true,
    body: [],
    stack: [],
    links: [],
    year: "",
    role: "",
  },
  {
    slug: "playcope",
    title: "Playcope",
    summary:
      "Sports data ecosystem covering aggregation, labeling, and downstream delivery.",
    tags: ["Sports", "Data Ecosystem", "Data Aggregation", "Data Labeling"],
    platforms: ["Web"],
    image: playcopeWeb,
    featured: true,
    body: [],
    stack: [],
    links: [],
    year: "",
    role: "",
  },
  {
    slug: "savecircle",
    title: "SaveCircle",
    summary:
      "Fintech product for collaborative saving, investment, and financial planning.",
    tags: ["Finance", "FinTech", "Investment & Planning"],
    platforms: ["Web", "Mobile"],
    image: saveCircleWeb,
    featured: true,
    body: [],
    stack: [],
    links: [{ label: "Visit site", href: "https://savecircle.app" }],
    year: "",
    role: "",
  },
  // TODO: unused images sitting in public/projects/ — add entries once you fill
  // in the details: afrochart.png, lit-pad.png, ogabuzz.png, ipad-1.png,
  // puntrr-preview.png, save_circle.jpeg
];

export function getProject(slug: string): Project | undefined {
  return projects.find((project) => project.slug === slug);
}

export const featuredProjects = projects.filter((project) => project.featured);
