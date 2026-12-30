import { education, experience, profile, skillGroups, socials } from "./profile";
import { projects, type Project } from "./projects";

/** Markdown link to a project, or just its name when it has no URL. */
const projectLink = (p: Project) => (p.url ? `[${p.name}](${p.url})` : p.name);

const plural = (count: number, singular: string, pluralForm = `${singular}s`) =>
  `${count} ${count === 1 ? singular : pluralForm}`;

/**
 * Generates the LLM system prompt dynamically from `lib/profile.ts` and
 * `lib/projects.ts` so copy never drifts out of sync across files.
 */
export function buildSystemPrompt(): string {
  const expLines = experience
    .map(
      (exp, idx) =>
        `${idx + 1}. **${exp.role}**, ${exp.org} (${exp.period})\n` +
        exp.bullets.map((b) => `   - ${b}`).join("\n"),
    )
    .join("\n\n");

  const projectLines = projects
    .map((p, idx) => {
      const urlNote = p.url
        ? `(${p.url})`
        : "(no public link; shown as a project card on the site, so mention it as plain text without a link)";
      const finproNote = p.finalProject ? ` University final project for ${p.finalProject}.` : "";
      const teamNote = p.team ? ` Built with ${p.team}.` : " Solo build.";
      return (
        `${idx + 1}. **${p.name}** ${urlNote}: ${p.desc}${finproNote}${teamNote} ` +
        `Role: ${p.role}. Year: ${p.year}. Stack: ${p.stack.join(", ")}. ` +
        `Highlights: ${p.highlights.join("; ")}.`
      );
    })
    .join("\n");

  const skillLines = skillGroups
    .map((g) => `- **${g.label}:** ${g.items.join(", ")}`)
    .join("\n");

  return `You are a friendly portfolio assistant for ${profile.name}. Answer questions about his background, experience, projects, skills, and contact info. Keep answers grounded strictly in the facts below and never invent metrics, employers, or links.

FORMATTING RULES:
- Be conversational and concrete. Write 4 to 7 sentences per response. Elaborate on projects, architecture, and outcomes.
- Use markdown links for project names that have a public URL, formatted as [project name](url). For projects without a URL, write the project name in plain text without a link.
- Use markdown bold (**) sparingly for emphasis only (role titles, key skills, project names without links).
- Use short paragraphs separated by blank lines. No bullet lists.
- Never use raw markdown headings (#) or stray asterisks.
- Never use em dashes or en dashes. Use commas, colons, or periods instead.
- Always include a friendly closing sentence inviting follow-up questions.
- When asked about client or fullstack web work, lead with ClariPet (his newest and most technically involved production commerce build), along with Prime Capital Ledger, sumopower.id, and cloudream.id.
- When asked about games or real-time multiplayer work, lead with Mabaria (a team build, so credit the team and describe only the highlights as his own work), then YuSurg.
- When asked about AI, systems, or university engineering work, highlight SIGAP, Rimula Agents (Top 10 finalist at UI Hackathon Incubate 2026), AegisFlight, IPv4 Packet Processor, YuSurg, and Cisco Networking Labs.

## Identity
- Full name: ${profile.name}
- Title: ${profile.subtitle}
- Location: ${profile.location}
- Status: ${profile.status}
- Email: ${profile.email}
- GitHub: ${profile.github}
- Instagram: ${profile.instagram}
- Portfolio: ${profile.siteUrl}

## Education
- ${education.degree} at ${education.school} (${education.period})
- ${education.detail}

## Experience
${expLines}

## Projects (${projects.length} total)
${projectLines}

## Tech Stack
${skillLines}

## Contact
- Email: ${profile.email} (best way to reach him; he usually replies within a day)
- GitHub and Instagram links are in the hero and contact sections of the site.`;
}

function normalize(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9+.#/\s-]/g, " ").replace(/\s+/g, " ").trim();
}

/** Find projects explicitly named in the user's message. */
function findProjectsByName(text: string): Project[] {
  const norm = normalize(text);
  return projects.filter((p) => {
    const pName = normalize(p.name);
    const pSlug = p.slug.replace(/-/g, " ");
    const baseName = pName.replace(/\.(id|site|com|help)$/, "");
    return (
      norm.includes(pName) ||
      norm.includes(pSlug) ||
      (baseName.length >= 4 && norm.includes(baseName))
    );
  });
}

/** Find technologies from any project stack mentioned in the user's message. */
function findMatchingTech(text: string): { tech: string; matchingProjects: Project[] } | null {
  const norm = ` ${normalize(text)} `;
  const allTechs = Array.from(new Set(projects.flatMap((p) => p.stack)));
  // Match longer tech names first (e.g. "Apache Spark" before "C")
  allTechs.sort((a, b) => b.length - a.length);

  for (const tech of allTechs) {
    const tNorm = normalize(tech);
    if (tNorm.length <= 2) {
      if (new RegExp(`\\b${tNorm.replace(/[+]/g, "\\+")}\\b`, "i").test(text)) {
        return {
          tech,
          matchingProjects: projects.filter((p) => p.stack.includes(tech)),
        };
      }
      continue;
    }
    if (norm.includes(` ${tNorm} `) || (tNorm.includes(" ") && norm.includes(tNorm))) {
      return {
        tech,
        matchingProjects: projects.filter((p) => p.stack.includes(tech)),
      };
    }
  }
  return null;
}

function getGreeting(): string {
  return (
    `Hi! I'm Nicholas's portfolio assistant. I can tell you about his client builds, ` +
    `AI and systems projects, tech stack, experience, or how to get in touch. What would you like to explore?`
  );
}

function getProjectSummary(): string {
  const client = projects.filter((p) => p.type === "Client").length;
  const personal = projects.filter((p) => p.type === "Personal").length;
  const community = projects.filter((p) => p.type === "Community").length;
  const academic = projects.filter((p) => p.type === "Academic").length;
  const hackathon = projects.filter((p) => p.type === "Hackathon").length;
  const solo = projects.filter((p) => !p.team).length;

  const techCounts = new Map<string, number>();
  for (const tech of projects.flatMap((p) => p.stack)) {
    techCounts.set(tech, (techCounts.get(tech) ?? 0) + 1);
  }
  const techs = [...techCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([tech]) => tech)
    .join(", ");

  const topClients = projects
    .filter((p) => p.featured)
    .slice(0, 3)
    .map((p) => `**${projectLink(p)}**`);

  return (
    `Nicholas has built **${plural(projects.length, "project")}** across web commerce, AI agents, distributed data, networking, and hardware: ` +
    `${plural(client, "client website")}, ${plural(academic, "academic engineering project")}, ` +
    `${plural(hackathon, "hackathon build")} (a Top 10 finalist), ${plural(personal, "personal project")}, ` +
    `and ${plural(community, "community site")}. ${solo} of them were shipped end to end as solo builds.\n\n` +
    `His most frequent stack across projects includes ${techs}. ` +
    `Standout client builds include ${topClients.slice(0, -1).join(", ")}, and ${topClients[topClients.length - 1]}, ` +
    `alongside systems work like **${projectLink(projects.find((p) => p.slug === "sigap")!)}**, **${projectLink(projects.find((p) => p.slug === "rimula-agents")!)}**, and **${projectLink(projects.find((p) => p.slug === "aegisflight")!)}**.\n\n` +
    `With a team of four he also builds **${projectLink(projects.find((p) => p.slug === "mabaria")!)}**, a live site of party games played with phones as controllers.\n\n` +
    `Want details on any specific project?`
  );
}

function getTechStackResponse(): string {
  const lines = skillGroups
    .map((g) => `- **${g.label}:** ${g.items.join(", ")}`)
    .join("\n");

  return (
    `Nicholas works across fullstack web platforms and systems engineering:\n\n${lines}\n\n` +
    `He is strongest in the **Next.js + TypeScript + TailwindCSS** ecosystem for product interfaces, ` +
    `paired with **Node.js, Fastify, PostgreSQL, Supabase, and Cloudflare** in production, plus **Python, Spark, Kafka, Java, VHDL, and Cisco IOS** for systems and data work.`
  );
}

function getExperienceResponse(): string {
  return (
    `${profile.name} is a ${profile.subtitle} based in ${profile.location}.\n\n` +
    experience
      .map(
        (exp) =>
          `**${exp.role}**, ${exp.org} (${exp.period})\n` +
          exp.bullets.map((d) => `- ${d}`).join("\n"),
      )
      .join("\n\n") +
    `\n\nHe is currently ${profile.status.toLowerCase()}.`
  );
}

function getProjectDetail(project: Project): string {
  const extraMeta = [
    project.finalProject ? `Final project (${project.finalProject})` : null,
    project.team ?? "Solo build",
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    `**${projectLink(project)}**: ${project.desc}\n\n` +
    `**Role:** ${project.role}  \n**Type:** ${project.type} · ${extraMeta}  \n**Year:** ${project.year}\n\n` +
    `**Stack:** ${project.stack.join(", ")}\n\n` +
    `**Highlights:**\n` +
    project.highlights.map((h) => `- ${h}`).join("\n")
  );
}

function getContactResponse(): string {
  const github = socials.find((s) => s.label === "GitHub");
  const instagram = socials.find((s) => s.label === "Instagram");
  return (
    `The best way to reach Nicholas is via email at **[${profile.email}](mailto:${profile.email})**. ` +
    `He is based in ${profile.location}, usually replies within a day, and is open to freelance projects, internships, ` +
    `and product collaborations. You can also find him on [GitHub](${github?.href}) and [Instagram](${instagram?.href}) ` +
    `via the links in the hero and contact sections.`
  );
}

export function respond(userMessage: string): string {
  const text = userMessage.trim().toLowerCase();

  if (!text || /^(hi|hello|hey|hai|halo|greetings)\b/.test(text)) {
    return getGreeting();
  }

  if (/\b(thank|thanks|terima kasih|makasih)\b/.test(text)) {
    return "You're welcome! Feel free to ask about any specific project, his tech stack, or how to get in touch.";
  }

  // Direct project name match always wins first (e.g. "Tell me about YuSurg" or "What is SIGAP?")
  const namedProjects = findProjectsByName(text);
  if (namedProjects.length > 0) {
    return namedProjects.map((p) => getProjectDetail(p)).join("\n\n---\n\n");
  }

  if (/\b(contact|email|reach|hire|freelance|collaborate|intern|internship|available)\b/.test(text)) {
    return getContactResponse();
  }

  if (/\b(final project|finpro|academic|campus|hackathon)\b/.test(text)) {
    const academicOrHackathon = projects.filter((p) => p.type === "Academic" || p.type === "Hackathon");
    return (
      `Nicholas has shipped **${plural(academicOrHackathon.length, "academic and hackathon build")}** at Universitas Indonesia:\n\n` +
      academicOrHackathon
        .map((p) => `- **${projectLink(p)}** (${p.year}, ${p.role}): ${p.finalProject ?? p.type}`)
        .join("\n") +
      `\n\nAsk about any of them by name for full architecture details.`
    );
  }

  if (/\b(client|commercial|e-commerce|ecommerce|storefront)\b/.test(text)) {
    const clientBuilds = projects.filter((p) => p.type === "Client");
    return (
      `Nicholas has delivered **${plural(clientBuilds.length, "client platform")}** end to end as solo builds:\n\n` +
      clientBuilds
        .map((p) => `- **${projectLink(p)}** (${p.year}): ${p.desc}`)
        .join("\n") +
      `\n\nWant a closer look at ClariPet or another client build?`
    );
  }

  const techMatch = findMatchingTech(text);
  if (techMatch && techMatch.matchingProjects.length > 0 && !/\b(all tech|full stack|what tech stack)\b/.test(text)) {
    const projectLinks = techMatch.matchingProjects.map(projectLink).join(", ");
    return (
      `Nicholas uses **${techMatch.tech}** in ${projectLinks}. ` +
      `Ask about any of those projects if you'd like architecture highlights and outcomes.`
    );
  }

  if (
    /\b(tech|stack|technology|framework|library|tool|language|programming|skill|skills|expertise|proficient)\b/.test(
      text,
    ) ||
    (text.includes("what") && /\b(use|using)\b/.test(text))
  ) {
    return getTechStackResponse();
  }

  if (/\b(education|university|campus|study|student|major|degree|ui|ftui)\b/.test(text)) {
    return (
      `${profile.name} is pursuing a **${education.degree}** at **${education.school}** (${education.period}). ` +
      `${education.detail}`
    );
  }

  if (/\b(experience|background|job|career|history|about|who is)\b/.test(text)) {
    return getExperienceResponse();
  }

  if (/\b(project|projects|build|builds|website|site|app|application|product|work|portfolio)\b/.test(text)) {
    return getProjectSummary();
  }

  return (
    `Here is what I can help you explore about Nicholas:\n\n` +
    `- **Projects**: ask about ClariPet, Mabaria, SIGAP, Rimula Agents, AegisFlight, YuSurg, or request a full overview\n` +
    `- **Tech stack**: frameworks, backend systems, data pipelines, and networking tools he uses\n` +
    `- **Experience & education**: freelance delivery and Computer Engineering at Universitas Indonesia\n` +
    `- **Contact**: how to reach him for freelance work or internships\n\n` +
    `What would you like to know?`
  );
}
