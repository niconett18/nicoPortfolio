"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Code2,
  Globe,
  Maximize2,
  Play,
  Search,
  X,
} from "lucide-react";
import { EASE_OUT, TAB_INDICATOR_TRANSITION } from "../../lib/animations";
import { projects, type Project } from "../../lib/projects";
import useReducedMotion from "../../lib/useReducedMotion";
import FadeIn from "../motion/FadeIn";
import ProjectModal from "../projects/ProjectModal";
import ProjectThumb from "../projects/ProjectThumb";
import SectionHead from "../ui/SectionHead";
import { TechList } from "../ui/TechIcon";

type Filter = {
  id: string;
  label: string;
  match: (p: Project) => boolean;
};

const TYPE_ORDER: Project["type"][] = ["Client", "Hackathon", "Academic", "Personal", "Community"];

const ALL_FILTERS: Filter[] = [
  { id: "all", label: "All projects", match: () => true },
  { id: "featured", label: "Featured", match: (p) => p.featured },
  ...TYPE_ORDER.map((type) => ({
    id: type.toLowerCase(),
    label: type,
    match: (p: Project) => p.type === type,
  })),
  { id: "finpro", label: "Final projects", match: (p) => Boolean(p.finalProject) },
];

/** Only offer filters that match at least one project. */
const FILTERS = ALL_FILTERS.filter((f) => projects.some(f.match));

const isGithub = (url: string) => /github\.com/i.test(url);

function matchesQuery(p: Project, q: string) {
  if (!q) return true;
  const haystack = [
    p.name,
    p.slug,
    p.desc,
    p.role,
    p.type,
    p.year,
    p.finalProject ?? "",
    p.team ?? "",
    ...p.stack,
  ]
    .join(" ")
    .toLowerCase();
  return q
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((term) => haystack.includes(term));
}

function findProjectByParam(param: string | null): Project | null {
  if (!param) return null;
  const key = param.trim().toLowerCase();
  return projects.find((p) => p.slug.toLowerCase() === key || String(p.id) === key) ?? null;
}

function syncProjectUrlParam(slug: string | null) {
  if (typeof window === "undefined") return;
  const url = new URL(window.location.href);
  if (slug) {
    url.searchParams.set("project", slug);
  } else {
    url.searchParams.delete("project");
  }
  const next = `${url.pathname}${url.search}${url.hash}`;
  window.history.replaceState(null, "", next);
}

function ProjectRow({
  project,
  index,
  reduce,
  onOpen,
}: {
  project: Project;
  index: number;
  reduce: boolean;
  onOpen: (p: Project) => void;
}) {
  const open = () => onOpen(project);
  const hasDemo = Boolean(project.demo || project.video);
  return (
    <motion.li
      className="proj"
      initial={reduce ? { opacity: 0 } : { opacity: 0, y: 10 }}
      animate={{
        opacity: 1,
        y: 0,
        transition: {
          duration: reduce ? 0.14 : 0.3,
          ease: EASE_OUT,
          delay: reduce ? 0 : Math.min(index, 7) * 0.038,
        },
      }}
    >
      <button
        type="button"
        className="proj-thumb"
        onClick={open}
        aria-label={`Open ${project.name} details`}
      >
        <ProjectThumb project={project} />
        {hasDemo && (
          <span className="proj-thumb-badge" aria-hidden="true">
            <Play size={11} strokeWidth={2.2} />
            Demo
          </span>
        )}
      </button>

      <div className="proj-meta">
        <p className="proj-when">
          <span>{project.year}</span>
          <span className="status-dot" aria-hidden="true" />
          <span>{project.status}</span>
        </p>
        <h3 className="proj-title">
          <button type="button" onClick={open}>
            <span className="proj-title-text">{project.name}</span>
            <ArrowUpRight
              size={16}
              strokeWidth={1.85}
              className="proj-title-arrow"
              aria-hidden="true"
            />
          </button>
        </h3>
        <p className="proj-org">
          {project.type} · {project.role}
        </p>
        {(project.finalProject || project.team) && (
          <p className="proj-note">
            {project.finalProject ? `Final project · ${project.finalProject}` : project.team}
          </p>
        )}
      </div>

      <div className="proj-detail">
        <p className="proj-desc">{project.desc}</p>
        <TechList items={project.stack} className="proj-stack" />
        <div className="proj-actions">
          {project.url && (
            <a
              href={project.url}
              target="_blank"
              rel="noopener noreferrer"
              className="icon-btn"
              aria-label={
                isGithub(project.url)
                  ? `View ${project.name} source on GitHub`
                  : `Visit ${project.name}`
              }
              title={isGithub(project.url) ? "Source code" : "Visit site"}
            >
              {isGithub(project.url) ? (
                <Code2 size={17} strokeWidth={1.75} />
              ) : (
                <Globe size={17} strokeWidth={1.75} />
              )}
              <span className="icon-btn-label" aria-hidden="true">
                {isGithub(project.url) ? "Source" : "Visit site"}
              </span>
            </a>
          )}
          <button
            type="button"
            className="icon-btn"
            onClick={open}
            aria-label={hasDemo ? `Watch ${project.name} demo` : `Open ${project.name} details`}
            title={hasDemo ? "Watch demo" : "Details"}
          >
            {hasDemo ? (
              <Play size={16} strokeWidth={1.75} />
            ) : (
              <Maximize2 size={16} strokeWidth={1.75} />
            )}
            <span className="icon-btn-label" aria-hidden="true">
              {hasDemo ? "Watch demo" : "Details"}
            </span>
          </button>
        </div>
      </div>
    </motion.li>
  );
}

export default function ProjectsSection({ standalone = false }: { standalone?: boolean }) {
  const [selected, setSelected] = useState<Project | null>(null);
  const [filterId, setFilterId] = useState(standalone ? "all" : "featured");
  const [query, setQuery] = useState("");
  const searchId = useId();
  const searchInputRef = useRef<HTMLInputElement>(null);
  const reduce = useReducedMotion();

  const openProject = useCallback((project: Project) => {
    setSelected(project);
    syncProjectUrlParam(project.slug);
  }, []);

  const closeProject = useCallback(() => {
    setSelected(null);
    syncProjectUrlParam(null);
  }, []);

  useEffect(() => {
    const syncFromUrl = () => {
      const param = new URLSearchParams(window.location.search).get("project");
      const found = findProjectByParam(param);
      setSelected(found);
    };
    syncFromUrl();
    window.addEventListener("popstate", syncFromUrl);
    return () => window.removeEventListener("popstate", syncFromUrl);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (document.documentElement.classList.contains("modal-open")) return;
      e.preventDefault();
      searchInputRef.current?.focus();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const trimmedQuery = query.trim();
  const filter = FILTERS.find((f) => f.id === filterId) ?? FILTERS[0];
  const searchExpandsAll = trimmedQuery.length > 0 && filter.id === "featured";

  const visible = useMemo(
    () =>
      projects.filter(
        (p) => (searchExpandsAll || filter.match(p)) && matchesQuery(p, trimmedQuery),
      ),
    [filter, searchExpandsAll, trimmedQuery],
  );

  const clientCount = projects.filter((p) => p.type === "Client").length;
  const finproCount = projects.filter((p) => p.finalProject).length;
  const hiddenArchiveCount = projects.length - visible.length;
  const listKey = searchExpandsAll ? "search-all" : filter.id;

  return (
    <section id="projects" className="section">
      <div className="container">
        <SectionHead
          title="Designed and built"
          titleMuted="end to end."
          lead="Production platforms for real clients alongside applied AI, distributed systems, networking, and hardware builds."
          level={standalone ? "h1" : "h2"}
          aside={
            <div className="search">
              <Search size={16} strokeWidth={1.75} aria-hidden="true" />
              <label className="sr-only" htmlFor={searchId}>
                Search all projects
              </label>
              <input
                ref={searchInputRef}
                id={searchId}
                type="search"
                placeholder="Search all projects"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              {trimmedQuery ? (
                <button
                  type="button"
                  className="search-clear"
                  onClick={() => {
                    setQuery("");
                    searchInputRef.current?.focus();
                  }}
                  aria-label="Clear search"
                >
                  <X size={14} strokeWidth={2} />
                </button>
              ) : (
                <kbd className="search-kbd" aria-hidden="true">
                  /
                </kbd>
              )}
            </div>
          }
        />

        <FadeIn>
          <div className="tabs tabs--ruled" role="group" aria-label="Filter projects">
            {FILTERS.map((f) => {
              const active = !searchExpandsAll && f.id === filter.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  aria-pressed={active}
                  className={`tab tab--animated${active ? " is-active" : ""}`}
                  onClick={() => setFilterId(f.id)}
                >
                  <span>{f.label}</span>
                  <span className="tab-count">{projects.filter(f.match).length}</span>
                  {active && (
                    <motion.span
                      layoutId="projects-filter-underline"
                      className="tab-indicator"
                      transition={reduce ? { duration: 0 } : TAB_INDICATOR_TRANSITION}
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </div>

          <p className="proj-count" aria-live="polite">
            {visible.length} {visible.length === 1 ? "project" : "projects"}
            {trimmedQuery && ` matching "${trimmedQuery}"`}
            {searchExpandsAll && " across all builds"}
            <span className="proj-count-meta">
              {" "}
              · {clientCount} client platforms · {finproCount} final projects
            </span>
          </p>

          {visible.length > 0 ? (
            <>
              <ul key={listKey} className="proj-list">
                {visible.map((p, index) => (
                  <ProjectRow
                    key={p.id}
                    project={p}
                    index={index}
                    reduce={reduce}
                    onOpen={openProject}
                  />
                ))}
              </ul>

              {!standalone && filter.id === "featured" && !trimmedQuery && hiddenArchiveCount > 0 && (
                <div className="proj-archive-bar">
                  <p className="proj-archive-copy">
                    Showing {visible.length} featured client platforms ·{" "}
                    <span>
                      {hiddenArchiveCount} more builds across AI agents, Spark streaming,
                      networking, and VHDL
                    </span>
                  </p>
                  <div className="proj-archive-actions">
                    <button type="button" className="btn" onClick={() => setFilterId("all")}>
                      Show all {projects.length} projects
                    </button>
                    <Link href="/projects" className="proj-archive-link">
                      Full archive
                      <ArrowRight
                        size={14}
                        strokeWidth={1.75}
                        className="btn-icon-right"
                        aria-hidden="true"
                      />
                    </Link>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="proj-empty">
              <p>
                No projects match{trimmedQuery ? ` "${trimmedQuery}"` : ""}
                {!searchExpandsAll && filter.id !== "all" ? ` in ${filter.label}` : ""}.
              </p>
              <div className="proj-empty-actions">
                {!searchExpandsAll && filter.id !== "all" && trimmedQuery && (
                  <button type="button" className="btn" onClick={() => setFilterId("all")}>
                    Search all {projects.length} projects
                  </button>
                )}
                <button
                  type="button"
                  className="link-btn"
                  onClick={() => {
                    setQuery("");
                    setFilterId("all");
                  }}
                >
                  Reset filters
                </button>
              </div>
            </div>
          )}
        </FadeIn>
      </div>

      <ProjectModal project={selected} onClose={closeProject} />
    </section>
  );
}
