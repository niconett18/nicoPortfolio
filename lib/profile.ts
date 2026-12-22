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
  location: "Jakarta, Indonesia",
  email: "nicholasedmund18@gmail.com",
  github: "https://github.com/niconett18",
  instagram: "https://www.instagram.com/niconet18/",
  siteUrl: "https://niconet.my.id",
  status: "Available for freelance & internships",
};

export const about = {
  headline: "Minimalist by design.",
  headlineMuted: "Maximalist in performance.",
  lead:
    "Computer Engineering student at Universitas Indonesia, building sharp, high-performance web applications and distributed systems with precision engineering and modern tooling.",
  body:
    "Engineering scalable products at the intersection of resilient backend architecture, applied AI workflows, and restrained frontend execution.",
  facts: [
    {
      label: "Focus",
      value: "Next.js & TypeScript web platforms, backend systems, and applied AI workflows.",
    },
    {
      label: "Education",
      value: "Computer Engineering",
      meta: "Universitas Indonesia · expected 2028",
    },
    {
      label: "Currently",
      value: "Shipping production client commerce platforms and building distributed systems.",
    },
  ],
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
      "Designed and developed ClariPet, Prime Capital Ledger, sumopower.id, and cloudream.id from scratch, covering UI/UX, frontend, backend, payments, shipping, and deployment.",
      "Managed full project lifecycle: client requirements gathering, architecture, implementation, security hardening, and domain/hosting setup.",
      "Delivered all client platforms as solo builds, owning code quality, performance, and production handover end to end.",
    ],
  },
  {
    role: "Vice Head of Creative Marketing",
    org: "EXERCISE FTUI, Universitas Indonesia",
    period: "Feb 2025 to Present",
    startYear: "2025",
    bullets: [
      "Promoted from Creative Marketing Staff based on strong performance; now mentor junior staff and oversee event promotions.",
      "Lead the creative team in digital marketing strategy, content planning, copywriting, and branding campaigns.",
    ],
  },
];

export const education = {
  degree: "B.Eng. in Computer Engineering",
  school: "Universitas Indonesia, Depok",
  period: "2024 to 2028",
  current: true,
  detail:
    "Focused on software engineering, distributed data pipelines, computer networks, and digital hardware design alongside active client work.",
};

export const skillGroups = [
  {
    label: "Frontend",
    items: ["Next.js", "React", "TypeScript", "TailwindCSS", "Vite", "Framer Motion"],
  },
  {
    label: "Backend & Data",
    items: [
      "Node.js",
      "Fastify",
      "Express",
      "FastAPI",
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
    label: "Systems & Design",
    items: ["Python", "Java", "C", "C++", "VHDL", "Figma", "UI/UX"],
  },
];

export const socials = [
  { label: "Email", value: "nicholasedmund18@gmail.com", href: "mailto:nicholasedmund18@gmail.com" },
  { label: "GitHub", value: "github.com/niconett18", href: "https://github.com/niconett18" },
  { label: "Instagram", value: "instagram.com/niconet18", href: "https://www.instagram.com/niconet18/" },
] as const;
