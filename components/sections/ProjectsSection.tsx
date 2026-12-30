"use client";

import { useState } from "react";
import Image, { getImageProps } from "next/image";
import { projects, type Project } from "../../lib/projects";
import Pulled from "../motion/Pulled";
import ProjectModal from "../projects/ProjectModal";
import TileVideo from "../projects/TileVideo";
import { useProjectDialog } from "../projects/useProjectDialog";
import SectionHead from "../ui/SectionHead";

type Category = "All" | Project["type"];

const inCategory = (category: Category) =>
  projects.filter((p) => category === "All" || p.type === category);

const CATEGORIES = (
  ["All", "Client", "Academic", "Hackathon", "Personal", "Community"] satisfies Category[]
).map((name) => ({ name, count: inCategory(name).length }));

/** How many pictures at the start are large: the highlight, and one more if the rest would leave a gap. */
const largeCount = (list: Project[]) => {
  const lead = list[0]?.highlight ? 1 : 0;
  return lead + ((list.length - lead) % 2);
};

const LARGE = "(min-width: 768px) 88vw, 100vw";
const SMALL = "(min-width: 768px) 43vw, 100vw";

/** Starts loading a category's large first picture, so choosing it doesn't open on an empty space. */
function warm(category: Category) {
  const list = inCategory(category);
  if (largeCount(list) === 0) return;
  const { props } = getImageProps({ src: list[0].image!, alt: "", fill: true, sizes: LARGE });
  const image = new window.Image();
  image.sizes = LARGE;
  image.srcset = props.srcSet ?? "";
}

/** Every project as a picture. A category hides the rest, and what stays is pulled into place again. */
export default function ProjectsSection({ standalone = false }: { standalone?: boolean }) {
  const { selected, open, close } = useProjectDialog();
  const [category, setCategory] = useState<Category>("All");
  /** Counts the visitor's choices, so the first view arrives by scrolling and later ones by themselves. */
  const [choices, setChoices] = useState(0);

  const shown = inCategory(category);
  const large = largeCount(shown);

  const choose = (next: Category) => {
    if (next === category) return;
    setCategory(next);
    setChoices((n) => n + 1);
  };

  return (
    <section
      id="projects"
      className={`section work${standalone ? " section--page" : ""}`}
      data-tone="dark"
    >
      <div className="container">
        <SectionHead title="Work" level={standalone ? "h1" : "h2"} />

        <div className="categories" role="group" aria-label="Show projects by category">
          {CATEGORIES.map(({ name, count }) => (
            <button
              key={name}
              type="button"
              className="category"
              aria-pressed={name === category}
              onPointerEnter={() => warm(name)}
              onFocus={() => warm(name)}
              onClick={() => choose(name)}
            >
              <span className="category-name">{name}</span>{" "}
              <span className="category-count">{count}</span>
            </button>
          ))}
        </div>
        <p className="sr-only" aria-live="polite">
          {choices > 0 && `${shown.length} ${shown.length === 1 ? "project" : "projects"} shown`}
        </p>

        <div className="tiles">
          {shown.map((p, i) => {
            const isLarge = i < large;
            return (
              <article
                key={`${choices}-${p.id}`}
                className={`tile${isLarge ? " tile--large" : ""}`}
                data-pull-host
              >
                <Pulled
                  mode="scroll"
                  enterAfter={choices > 0 ? Math.min(i, 3) * 70 : undefined}
                  seed={i * 1.7 + 1}
                  className="tile-image"
                >
                  <Image
                    src={p.image!}
                    alt=""
                    fill
                    sizes={isLarge ? LARGE : SMALL}
                    loading={choices > 0 && i === 0 ? "eager" : "lazy"}
                  />
                  {p.highlight && p.demo && <TileVideo src={p.demo} />}
                </Pulled>
                <h3 className="tile-name">
                  <button type="button" onClick={() => open(p)}>
                    {p.name}
                  </button>
                </h3>
                <p className="tile-short">{p.short}</p>
              </article>
            );
          })}
        </div>
      </div>

      <ProjectModal project={selected} onClose={close} />
    </section>
  );
}
