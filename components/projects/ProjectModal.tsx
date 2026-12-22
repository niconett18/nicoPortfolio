"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useDragControls } from "framer-motion";
import { ArrowUpRight, Check, ChevronLeft, ChevronRight, Link2, X } from "lucide-react";
import { EASE_DRAWER, EASE_IN, EASE_OUT, ICON_MORPH_VARIANTS } from "../../lib/animations";
import type { Project } from "../../lib/projects";
import { useFocusTrap } from "../../lib/useFocusTrap";
import useMediaQuery from "../../lib/useMediaQuery";
import useReducedMotion from "../../lib/useReducedMotion";
import { useScrollLock } from "../../lib/useScrollLock";
import { TechList } from "../ui/TechIcon";

function primaryLabel(p: Project) {
  if (p.linkLabel) return p.linkLabel;
  if (p.video) return "Play the game";
  return "Visit site";
}

function ProjectGallery({
  gallery,
  projectName,
}: {
  gallery: NonNullable<Project["gallery"]>;
  projectName: string;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(0);
  const total = gallery.length;

  const goToSlide = (nextIdx: number) => {
    const clamped = Math.max(0, Math.min(total - 1, nextIdx));
    setIndex(clamped);
    const track = trackRef.current;
    if (!track) return;
    track.scrollTo({
      left: clamped * track.clientWidth,
      behavior: reduce ? "auto" : "smooth",
    });
  };

  const handleScroll = () => {
    const track = trackRef.current;
    if (!track || track.clientWidth === 0) return;
    const current = Math.round(track.scrollLeft / track.clientWidth);
    if (current !== index && current >= 0 && current < total) {
      setIndex(current);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (total <= 1) return;
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      goToSlide(index - 1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      goToSlide(index + 1);
    }
  };

  return (
    <div className="pm-gallery-wrap">
      <div
        ref={trackRef}
        className="pm-gallery"
        tabIndex={total > 1 ? 0 : -1}
        aria-label={`${projectName} screenshots (${index + 1} of ${total})`}
        onScroll={handleScroll}
        onKeyDown={handleKeyDown}
      >
        {gallery.map((shot, i) => (
          <figure key={shot.src}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={shot.src}
              alt={shot.caption}
              loading={i === 0 ? "eager" : "lazy"}
              decoding="async"
            />
            <figcaption>
              <span>{shot.caption}</span>
              {total > 1 && (
                <span className="pm-gallery-count" aria-hidden="true">
                  {String(i + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
                </span>
              )}
            </figcaption>
          </figure>
        ))}
      </div>

      {total > 1 && (
        <>
          <button
            type="button"
            className="pm-gallery-nav pm-gallery-nav--prev"
            onClick={() => goToSlide(index - 1)}
            disabled={index === 0}
            aria-label="Previous screenshot"
          >
            <ChevronLeft size={16} strokeWidth={2} />
          </button>
          <button
            type="button"
            className="pm-gallery-nav pm-gallery-nav--next"
            onClick={() => goToSlide(index + 1)}
            disabled={index === total - 1}
            aria-label="Next screenshot"
          >
            <ChevronRight size={16} strokeWidth={2} />
          </button>
        </>
      )}
    </div>
  );
}

/** Demo area: recorded demo, then video, then screenshot gallery, then a single screenshot. */
function ProjectMedia({ project }: { project: Project }) {
  const reduce = useReducedMotion();
  const clip = project.demo ?? project.video;

  if (clip) {
    return (
      <video
        key={clip}
        className="pm-video"
        src={clip}
        poster={project.image}
        title={project.imageAlt}
        autoPlay={!reduce}
        muted
        loop
        playsInline
        controls
        preload="metadata"
      />
    );
  }

  if (project.gallery) {
    return <ProjectGallery key={project.id} gallery={project.gallery} projectName={project.name} />;
  }

  if (project.image) {
    /* eslint-disable-next-line @next/next/no-img-element */
    return <img className="pm-image" src={project.image} alt={project.imageAlt} decoding="async" />;
  }

  return null;
}

function CopyProjectLinkButton({ slug }: { slug: string }) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    },
    [],
  );

  const handleCopy = async () => {
    try {
      const url = new URL(window.location.href);
      url.searchParams.set("project", slug);
      url.hash = "";
      await navigator.clipboard.writeText(url.toString());
      setCopied(true);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked in non-HTTPS contexts
    }
  };

  return (
    <button
      type="button"
      className="btn pm-share-btn"
      onClick={handleCopy}
      aria-label={copied ? "Project link copied" : "Copy shareable project link"}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={copied ? "copied" : "copy"}
          className="btn-morph-inner"
          variants={ICON_MORPH_VARIANTS}
          initial="initial"
          animate="animate"
          exit="exit"
        >
          {copied ? (
            <>
              <Check size={15} strokeWidth={1.9} aria-hidden="true" />
              Copied link
            </>
          ) : (
            <>
              <Link2 size={15} strokeWidth={1.75} aria-hidden="true" />
              Copy link
            </>
          )}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}

const subscribeNoop = () => () => {};

function useIsClient() {
  return useSyncExternalStore(subscribeNoop, () => true, () => false);
}

export default function ProjectModal({
  project,
  onClose,
}: {
  project: Project | null;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const dragControls = useDragControls();
  const isMobile = useMediaQuery("(max-width: 699px)");
  const reduce = useReducedMotion();
  const isClient = useIsClient();

  useScrollLock(Boolean(project));
  useFocusTrap(dialogRef, Boolean(project), onClose, { initialFocusRef: closeButtonRef });

  useEffect(() => {
    if (!project) return;
    const shell = document.querySelector<HTMLElement>(".site-shell");
    shell?.setAttribute("inert", "");
    return () => {
      shell?.removeAttribute("inert");
    };
  }, [project]);

  const meta = project
    ? [
        project.year,
        project.type,
        project.finalProject ? "Final project" : null,
        project.team ?? "Solo build",
      ].filter(Boolean)
    : [];

  if (!isClient) return null;

  const sheetEnter = isMobile
    ? { opacity: 1, y: 0, scale: 1, transition: { duration: reduce ? 0.14 : 0.34, ease: EASE_DRAWER } }
    : { opacity: 1, y: 0, scale: 1, transition: { duration: reduce ? 0.14 : 0.26, ease: EASE_OUT } };

  const sheetInitial = isMobile
    ? { opacity: reduce ? 0 : 1, y: reduce ? 0 : "100%", scale: 1 }
    : { opacity: 0, y: reduce ? 0 : 14, scale: reduce ? 1 : 0.96 };

  const sheetExit = isMobile
    ? { opacity: reduce ? 0 : 1, y: reduce ? 0 : "100%", scale: 1, transition: { duration: reduce ? 0.12 : 0.24, ease: EASE_DRAWER } }
    : { opacity: 0, y: reduce ? 0 : 8, scale: reduce ? 1 : 0.98, transition: { duration: 0.16, ease: EASE_IN } };

  return createPortal(
    <AnimatePresence>
      {project && (
        <motion.div
          key={project.id}
          className="pm-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, transition: { duration: 0.2, ease: EASE_OUT } }}
          exit={{ opacity: 0, transition: { duration: 0.16, ease: EASE_IN } }}
          onClick={onClose}
        >
          <motion.div
            ref={dialogRef}
            className="pm"
            role="dialog"
            aria-modal="true"
            aria-labelledby="pm-title"
            initial={sheetInitial}
            animate={sheetEnter}
            exit={sheetExit}
            drag={isMobile && !reduce ? "y" : false}
            dragControls={dragControls}
            dragListener={false}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0.04, bottom: 0.55 }}
            onDragEnd={(_, info) => {
              if (info.offset.y > 90 || info.velocity.y > 360) {
                onClose();
              }
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {isMobile && (
              <div
                className="pm-drag-bar"
                onPointerDown={(e) => dragControls.start(e)}
                aria-hidden="true"
              >
                <span className="pm-handle" />
              </div>
            )}

            <button
              ref={closeButtonRef}
              type="button"
              className="pm-close"
              onClick={onClose}
              aria-label="Close project details"
            >
              <X size={17} strokeWidth={1.75} />
            </button>

            {(project.demo || project.video || project.gallery || project.image) && (
              <div className="pm-media">
                <ProjectMedia project={project} />
              </div>
            )}

            <div className="pm-body">
              <p className="pm-meta">
                <span className="status-dot" aria-hidden="true" />
                <span>{project.status}</span>
                {meta.map((m) => (
                  <span key={m as string}>
                    <span className="pm-meta-sep" aria-hidden="true">
                      ·
                    </span>
                    {m}
                  </span>
                ))}
              </p>
              <h3 id="pm-title" className="pm-title">
                {project.name}
              </h3>
              <p className="pm-role">{project.role}</p>
              {project.finalProject && <p className="pm-course">{project.finalProject}</p>}

              <p className="pm-desc">{project.desc}</p>

              <h4 className="eyebrow pm-label">Highlights</h4>
              <ul className="pm-list">
                {project.highlights.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>

              <h4 className="eyebrow pm-label">Stack</h4>
              <TechList items={project.stack} className="pm-stack" />

              <div className="pm-actions">
                {project.url && (
                  <a
                    href={project.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn--solid"
                  >
                    {primaryLabel(project)}
                    <ArrowUpRight
                      size={15}
                      strokeWidth={1.75}
                      className="btn-icon-diag"
                      aria-hidden="true"
                    />
                  </a>
                )}
                <CopyProjectLinkButton key={project.slug} slug={project.slug} />
                <button type="button" className="btn" onClick={onClose}>
                  Close
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
