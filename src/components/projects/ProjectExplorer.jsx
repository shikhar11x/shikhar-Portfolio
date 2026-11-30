import { useEffect, useRef, useState } from "react";
import { useGSAP, gsap } from "../../animations/gsapConfig";
import { revealOnScroll } from "../../animations/animationHelpers";
import useReducedMotion from "../../hooks/useReducedMotion";
import { portfolioProjects, projectFilters } from "../../data/portfolioProjects";

function MonitorPreview({ project, src }) {
  const liveLink = project.links.find(([, url]) => /vercel/i.test(url));
  const host = liveLink ? new URL(liveLink[1]).host : `${project.slug}.dev`;

  return (
    <div className="mon">
      <div className="bar">
        <i />
        <i />
        <i />
        <span>{host}</span>
      </div>
      <div className="s">
        <img src={src} alt={`${project.title} desktop screenshot`} />
      </div>
    </div>
  );
}

function PhonePreview({ project, src, className = "" }) {
  return (
    <div className={`ph ${className}`}>
      <div className="s">
        <img src={src} alt={`${project.title} mobile screenshot`} />
      </div>
    </div>
  );
}

export default function ProjectExplorer({ selectedSlug, onSelectProject }) {
  const root = useRef(null);
  const stage = useRef(null);
  const reduced = useReducedMotion();
  const [filter, setFilter] = useState("all");
  const [monitorIndex, setMonitorIndex] = useState(0);
  const [phoneIndex, setPhoneIndex] = useState(0);

  const visibleProjects = portfolioProjects.filter(
    (project) => filter === "all" || project.filters.includes(filter)
  );
  const project =
    visibleProjects.find((item) => item.slug === selectedSlug) ??
    visibleProjects[0] ??
    portfolioProjects[0];
  const hasMonitor = project.monitorScreens.length > 0;
  const hasPhone = project.phoneScreens.length > 0;
  const currentMonitor =
    project.monitorScreens[monitorIndex % Math.max(project.monitorScreens.length, 1)];
  const currentPhone =
    project.phoneScreens[phoneIndex % Math.max(project.phoneScreens.length, 1)];

  useEffect(() => {
    if (
      selectedSlug &&
      filter !== "all" &&
      !visibleProjects.some((item) => item.slug === selectedSlug)
    ) {
      setFilter("all");
    }
  }, [filter, selectedSlug]);

  useGSAP(
    () => {
      if (reduced) return;
      revealOnScroll("[data-project-reveal]", { scope: root.current, y: 22 });
    },
    { scope: root, dependencies: [reduced] }
  );

  useGSAP(
    () => {
      if (reduced || !stage.current) return;
      gsap.fromTo(
        stage.current,
        { autoAlpha: 0, y: 10 },
        { autoAlpha: 1, y: 0, duration: 0.3, ease: "power2.out" }
      );
    },
    {
      scope: root,
      dependencies: [project.slug, monitorIndex, phoneIndex, reduced],
    }
  );

  const selectProject = (nextProject) => {
    setMonitorIndex(0);
    setPhoneIndex(0);
    onSelectProject(nextProject.slug);
  };

  const selectFilter = (nextFilter) => {
    setFilter(nextFilter);
    const nextProjects = portfolioProjects.filter(
      (item) => nextFilter === "all" || item.filters.includes(nextFilter)
    );
    if (!nextProjects.some((item) => item.slug === selectedSlug)) {
      selectProject(nextProjects[0]);
    }
  };

  const selectScreenshot = (screenshot) => {
    if (screenshot.monitor) {
      setMonitorIndex(project.monitorScreens.indexOf(screenshot.src));
    } else {
      setPhoneIndex(project.phoneScreens.indexOf(screenshot.src));
    }
  };

  const renderStage = () => {
    if (hasMonitor && hasPhone) {
      return (
        <div className="duo">
          <MonitorPreview project={project} src={currentMonitor} />
          <PhonePreview project={project} src={currentPhone} className="over" />
        </div>
      );
    }

    if (hasMonitor) {
      return (
        <div className="solo">
          <MonitorPreview project={project} src={currentMonitor} />
        </div>
      );
    }

    if (hasPhone) {
      const previous = project.phoneScreens[phoneIndex - 1];
      const next = project.phoneScreens[phoneIndex + 1];
      return (
        <div className="trio">
          {previous ? (
            <button
              type="button"
              className="phone-side-button"
              onClick={() => setPhoneIndex(phoneIndex - 1)}
              aria-label={`Previous ${project.title} screenshot`}
            >
              <PhonePreview project={project} src={previous} className="side" />
            </button>
          ) : (
            <div className="ph ghost" aria-hidden="true" />
          )}
          <PhonePreview project={project} src={currentPhone} className="mid" />
          {next ? (
            <button
              type="button"
              className="phone-side-button"
              onClick={() => setPhoneIndex(phoneIndex + 1)}
              aria-label={`Next ${project.title} screenshot`}
            >
              <PhonePreview project={project} src={next} className="side" />
            </button>
          ) : (
            <div className="ph ghost" aria-hidden="true" />
          )}
        </div>
      );
    }

    return <div className="soon">No screenshots are available for this project.</div>;
  };

  return (
    <div className="html-project-explorer" ref={root}>
      <div className="html-project-filters" role="group" aria-label="Filter projects" data-project-reveal>
        {projectFilters.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={filter === item.id}
            onClick={() => selectFilter(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="html-project-grid">
        <div className="html-project-list" role="group" aria-label="Projects" data-project-reveal>
          {visibleProjects.map((item) => (
            <button
              key={item.slug}
              type="button"
              className={`html-project-item ${item.slug === project.slug ? "is-selected" : ""}`}
              aria-pressed={item.slug === project.slug}
              onClick={() => selectProject(item)}
            >
              <span>{item.title}</span>
              <small>{item.platform}</small>
            </button>
          ))}
        </div>

        <div className="html-project-detail">
          <div className="html-project-stage glass" ref={stage} aria-live="polite">
            {renderStage()}
            {project.screenshots.length > 1 && (
              <div className="th" aria-label={`${project.title} screenshots`}>
                {project.screenshots.map((screenshot, index) => {
                  const activeIndex = screenshot.monitor ? monitorIndex : phoneIndex;
                  const screenshotIndex = screenshot.monitor
                    ? project.monitorScreens.indexOf(screenshot.src)
                    : project.phoneScreens.indexOf(screenshot.src);
                  return (
                    <button
                      key={screenshot.src}
                      type="button"
                      className={`${screenshot.monitor ? "w" : ""} ${activeIndex === screenshotIndex ? "on" : ""}`}
                      aria-label={screenshot.label}
                      aria-pressed={activeIndex === screenshotIndex}
                      onClick={() => selectScreenshot(screenshot)}
                    >
                      <img src={screenshot.src} alt="" loading="lazy" />
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="html-project-info" data-project-reveal>
            <h3>
              {project.title}
              <small>{project.platform}</small>
            </h3>
            <div>
              <p>{project.description}</p>
              <p className="html-project-tech">{project.technologies.join(", ")}</p>
            </div>
            <div className="html-project-links">
              {project.links.map(([label, url], index) => (
                <a
                  key={url}
                  className={`btn ${index === 0 ? "btn-lime" : ""}`}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {label}
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
