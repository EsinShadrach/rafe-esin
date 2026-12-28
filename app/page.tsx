import { HeroSection } from "~/components/hero-section";
import { NavBar } from "~/components/nav-bar";
import ExpertiseSection from "./_components/expertise-section";
import { FeaturedWork } from "./_components/featured-work";
import { LatestWriting } from "./_components/latest-writing";
import { WorkFilm } from "./_components/work-film/work-film";
import { TestimonialsSection } from "./_components/testimonials-section";

export default function Home() {
  return (
    <main className="container">
      <NavBar />
      <HeroSection />
      <WorkFilm />
      <ExpertiseSection />
      <FeaturedWork />
      <TestimonialsSection />
      <LatestWriting />
      <div className="mb-36" />
    </main>
  );
}
