import Edge from "../../components/motion/Edge";
import HashScrollHandler from "../../components/nav/HashScrollHandler";
import AboutSection from "../../components/sections/AboutSection";
import ContactSection from "../../components/sections/ContactSection";
import ExperienceSection from "../../components/sections/ExperienceSection";
import HeroSection from "../../components/sections/HeroSection";
import ProjectsSection from "../../components/sections/ProjectsSection";

export default function HomePage() {
  return (
    <>
      <HashScrollHandler />
      <HeroSection />
      <ProjectsSection />
      <Edge to="light" />
      <AboutSection />
      <ExperienceSection />
      <Edge to="dark" />
      <ContactSection />
    </>
  );
}
