import type { Metadata } from "next";
import ProjectsSection from "../../../components/sections/ProjectsSection";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Client e-commerce sites, AI tools, streaming data pipelines, and network and hardware projects by Nicholas Edmund Tanaka.",
  alternates: { canonical: "/projects" },
};

export default function ProjectsPage() {
  return <ProjectsSection standalone />;
}
