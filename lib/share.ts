import type { Metadata } from "next";
import type { StaticImageData } from "next/image";
import about from "~/public/og/about.jpg";
import afrocharts from "~/public/og/afrocharts.jpg";
import anda from "~/public/og/anda.jpg";
import contact from "~/public/og/contact.jpg";
import herSafeSpace from "~/public/og/her-safe-space.jpg";
import home from "~/public/og/home.jpg";
import ogabuzz from "~/public/og/ogabuzz.jpg";
import orbits from "~/public/og/orbits.jpg";
import pantech from "~/public/og/pantech.jpg";
import playcope from "~/public/og/playcope.jpg";
import projects from "~/public/og/projects.jpg";
import puntrr from "~/public/og/puntrr.jpg";
import saveCircle from "~/public/og/savecircle.jpg";

/**
 * Where a shared link's picture is loaded from, so it has to be an address that
 * works. Not VERCEL_PROJECT_PRODUCTION_URL: that names any domain attached to
 * the project, even one nobody has registered.
 */
export const SITE = process.env.VERCEL
  ? "https://rafe-esin.vercel.app"
  : "https://rafe-esin.cv";

/**
 * What a link looks like in a chat or a feed, 1200 × 630. JPEGs well under
 * 300 KB, because WhatsApp leaves heavy ones out.
 */
const pictures: Record<string, { image: StaticImageData; alt: string }> = {
  home: {
    image: home,
    alt: "A wall of app screens above the name Rafe Esin, software engineer: mobile, web and cloud",
  },
  projects: { image: projects, alt: "A slice of the artwork from each of nine projects" },
  about: { image: about, alt: "The number 12,145 made of dots, one per GitHub contribution" },
  contact: { image: contact, alt: "A stamped postcard that starts: Hi Shadrach, we have a role you'd love" },
  puntrr: { image: puntrr, alt: "PuntrrAI following a live match on a phone, 1–3" },
  pantech: { image: pantech, alt: "Pantech Dynamics: a data hall in Abuja" },
  "her-safe-space": { image: herSafeSpace, alt: "HerSafeSpace's assistant answering with three steps" },
  anda: { image: anda, alt: "Anda: friends in three rooms watching the same film" },
  afrocharts: { image: afrocharts, alt: "AfroCharts: Africa on a record" },
  orbits: { image: orbits, alt: "Orbits: a planet lit green as a site goes live" },
  ogabuzz: { image: ogabuzz, alt: "OgaBuzz: news sections on a printing roller" },
  savecircle: { image: saveCircle, alt: "SaveCircle: eight friends saving in a circle" },
  playcope: { image: playcope, alt: "Playcope: a football over the words endless football" },
};

/** A page's title and description, and how it looks when it's shared. */
export function share({
  title,
  description,
  path,
  picture = "home",
  type = "website",
}: {
  title: string;
  description: string;
  path: string;
  /** Which picture above. */
  picture?: string;
  type?: "website" | "article";
}): Metadata {
  const { image, alt } = pictures[picture] ?? pictures.home!;
  const images = [
    { url: image.src, width: image.width, height: image.height, alt, type: "image/jpeg" },
  ];
  return {
    title,
    description,
    openGraph: {
      type,
      url: path,
      title,
      description,
      siteName: "Shadrach Rafe Esin",
      locale: "en_US",
      images,
    },
    twitter: {
      card: "summary_large_image",
      site: "@rsty_rafe",
      creator: "@rsty_rafe",
      title,
      description,
      images,
    },
  };
}
