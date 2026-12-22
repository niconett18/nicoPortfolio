import type { Metadata } from "next";
import ProjectsSection from "../../../components/sections/ProjectsSection";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Production e-commerce platforms, applied AI systems, distributed streaming pipelines, and hardware/network engineering builds.",
  alternates: { canonical: "/projects" },
};

export default function ProjectsPage() {
  return <ProjectsSection standalone />;
}
