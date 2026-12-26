/**
 * Profile content shared across the site, metadata, JSON-LD, and AI assistant.
 * Edit copy here in one place; never use em or en dashes in visitor-facing strings.
 */

export const profile = {
  name: "Nicholas Edmund Tanaka",
  shortName: "Nicholas Edmund",
  monogram: "NE",
  title: "Fullstack Developer",
  subtitle: "Fullstack Developer & Computer Engineering Student",
  intro: "I design, build, and run websites for Indonesian businesses.",
  location: "Jakarta, Indonesia",
  email: "nicholasedmund18@gmail.com",
  github: "https://github.com/niconett18",
  instagram: "https://www.instagram.com/niconet18/",
  siteUrl: "https://niconet.my.id",
  status: "Available for freelance & internships",
};

export const about = {
  headline: "About me",
  lead:
    "On client projects I do the whole job: requirements, design, frontend, backend, payments, shipping, and hosting.",
  body:
    "University work has taken me further down the stack. So far I have built streaming pipelines on Spark and Kafka, an AI triage worker, Cisco networks, and part of a packet processor in VHDL.",
};

export type Experience = {
  role: string;
  org: string;
  period: string;
  /** Year shown in the timeline gutter. */
  startYear: string;
  bullets: string[];
};

export const experience: Experience[] = [
  {
    role: "Freelance Web Developer",
    org: "Independent",
    period: "2024 to Present",
    startYear: "2024",
    bullets: [
      "Designed and built ClariPet, Prime Capital Ledger, sumopower.id, and cloudream.id from scratch, covering UI/UX, frontend, backend, payments, shipping, and deployment.",
      "Gathered the requirements, planned the architecture, hardened the security, and set up the domains and hosting.",
      "Worked solo on every client site, up to and including the handover.",
    ],
  },
  {
    role: "Vice Head of Creative Marketing",
    org: "EXERCISE FTUI, Universitas Indonesia",
    period: "Feb 2025 to Present",
    startYear: "2025",
    bullets: [
      "Promoted from Creative Marketing Staff. I now mentor junior staff and oversee event promotions.",
      "I lead the creative team on digital marketing, content planning, copywriting, and branding campaigns.",
    ],
  },
];

export const education = {
  degree: "B.Eng. in Computer Engineering",
  school: "Universitas Indonesia, Depok",
  period: "2024 to 2028",
  current: true,
  detail:
    "Software engineering, distributed data pipelines, computer networks, and digital hardware design, alongside client work.",
};

export const skillGroups = [
  {
    label: "Frontend & Design",
    items: ["Next.js", "React", "TypeScript", "TailwindCSS", "Vite", "Framer Motion", "Figma", "UI/UX"],
  },
  {
    label: "Backend & Data",
    items: [
      "Node.js",
      "Fastify",
      "Express",
      "FastAPI",
      "Python",
      "Java",
      "Spring Boot",
      "PostgreSQL",
      "Supabase",
      "Apache Spark",
      "Apache Kafka",
      "Apache Cassandra",
      "REST APIs",
    ],
  },
  {
    label: "Infra & Networking",
    items: ["Cloudflare", "Docker", "Linux", "Vercel", "Git", "CI/CD", "Cisco IOS", "Ansible"],
  },
  {
    label: "Hardware & Low Level",
    items: ["C", "C++", "VHDL"],
  },
];

export const socials = [
  { label: "Email", value: "nicholasedmund18@gmail.com", href: "mailto:nicholasedmund18@gmail.com" },
  { label: "GitHub", value: "github.com/niconett18", href: "https://github.com/niconett18" },
  { label: "Instagram", value: "instagram.com/niconet18", href: "https://www.instagram.com/niconet18/" },
] as const;
