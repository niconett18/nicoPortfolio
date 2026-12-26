"use client";

import { useCallback, useEffect, useState } from "react";
import { projects, type Project } from "../../lib/projects";

function findByParam(param: string | null): Project | null {
  if (!param) return null;
  const key = param.trim().toLowerCase();
  return projects.find((p) => p.slug.toLowerCase() === key || String(p.id) === key) ?? null;
}

function syncUrl(slug: string | null) {
  const url = new URL(window.location.href);
  if (slug) url.searchParams.set("project", slug);
  else url.searchParams.delete("project");
  window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
}

/** Which project the dialog shows, kept in step with shareable `?project=<slug>` links. */
export function useProjectDialog() {
  const [selected, setSelected] = useState<Project | null>(null);

  const open = useCallback((project: Project) => {
    setSelected(project);
    syncUrl(project.slug);
  }, []);

  const close = useCallback(() => {
    setSelected(null);
    syncUrl(null);
  }, []);

  useEffect(() => {
    const fromUrl = () => {
      setSelected(findByParam(new URLSearchParams(window.location.search).get("project")));
    };
    fromUrl();
    window.addEventListener("popstate", fromUrl);
    return () => window.removeEventListener("popstate", fromUrl);
  }, []);

  return { selected, open, close };
}
