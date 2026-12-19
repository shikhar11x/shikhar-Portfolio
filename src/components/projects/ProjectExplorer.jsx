import { useEffect, useState } from "react";
import { GitCommitHorizontal, Star } from "lucide-react";
import { portfolioProjects, projectFilters } from "../../data/portfolioProjects";
import Reveal from "../common/Reveal";
import Button from "../common/Button";
import Tag from "../common/Tag";

function GitHubActivity({ repositoryUrl }) {
  const [activity, setActivity] = useState(null);
  const [loading, setLoading] = useState(true);
  const [unavailable, setUnavailable] = useState(false);
  const repository = new URL(repositoryUrl).pathname.split("/").filter(Boolean).pop();

  useEffect(() => {
    const controller = new AbortController();
    let isCurrent = true;
    setActivity(null);
    setLoading(true);
    setUnavailable(false);

    fetch(`/api/github/project?repo=${encodeURIComponent(repository)}`, {
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok) throw new Error(`GitHub activity request failed (${response.status})`);
        return response.json();
      })
      .then((data) => {
        if (
          !Number.isInteger(data.stars) ||
          !Number.isInteger(data.commitCount) ||
          !Array.isArray(data.commits)
        ) {
          throw new Error("GitHub activity response was incomplete");
        }
        if (!isCurrent) return;
        setActivity(data);
        setLoading(false);
      })
      .catch((error) => {
        if (!isCurrent || error.name === "AbortError") return;
        setUnavailable(true);
        setLoading(false);
      });

    return () => {
      isCurrent = false;
      controller.abort();
    };
  }, [repository]);

  return (
    <div className="project-github-activity" aria-live="polite">
      {loading && <p role="status">Loading GitHub stars and recent commits…</p>}
      {unavailable && (
        <p role="status">Live GitHub activity is unavailable right now. Use the repository link for full history.</p>
      )}
      {activity && (
        <>
          <div className="project-github-stars">
            <span><Star aria-hidden="true" size={16} /> {activity.stars.toLocaleString()} stars</span>
            <span>
              <GitCommitHorizontal aria-hidden="true" size={16} />
              {activity.commitCount.toLocaleString()} commits
            </span>
          </div>
          {activity.commits.length > 0 ? (
            <ul>
              {activity.commits.map((commit) => {
                const date = commit.date ? new Date(commit.date) : null;
                const formattedDate =
                  date && !Number.isNaN(date.getTime())
                    ? date.toLocaleDateString(undefined, { month: "short", day: "numeric" })
                    : null;
                return (
                  <li key={commit.sha}>
                    <a href={commit.url} target="_blank" rel="noopener noreferrer" title={commit.message}>
                      {commit.message}
                    </a>
                    {formattedDate && <time dateTime={commit.date}>{formattedDate}</time>}
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="project-github-empty">No commits to show yet.</p>
          )}
        </>
      )}
    </div>
  );
}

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
  const [filter, setFilter] = useState("all");
  const [monitorIndex, setMonitorIndex] = useState(0);
  const [phoneIndex, setPhoneIndex] = useState(0);

  const filteredProjects = portfolioProjects.filter(
    (project) => filter === "all" || project.filters.includes(filter)
  );
  const visibleFeaturedProjects = filteredProjects.filter((item) => item.featured);
  const visibleMoreProjects = filteredProjects.filter((item) => !item.featured);
  const visibleProjects = [...visibleFeaturedProjects, ...visibleMoreProjects];
  const project =
    visibleProjects.find((item) => item.slug === selectedSlug) ??
    visibleFeaturedProjects[0] ??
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
      selectProject(
        nextProjects.find((item) => item.featured) ?? nextProjects[0]
      );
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
    <div className="html-project-explorer">
      <Reveal className="html-project-filters" role="group" aria-label="Filter projects">
        {projectFilters.map((item) => (
          <Button
            key={item.id}
            type="button"
            variant={filter === item.id ? "primary" : "ghost"}
            aria-pressed={filter === item.id}
            onClick={() => selectFilter(item.id)}
          >
            {item.label}
          </Button>
        ))}
      </Reveal>

      <div className="html-project-grid">
        <Reveal className="html-project-list" role="group" aria-label="Projects">
          {visibleFeaturedProjects.map((item) => (
            <button
              key={item.slug}
              type="button"
              className={`html-project-item ${item.slug === project.slug ? "is-selected" : ""}`}
              aria-pressed={item.slug === project.slug}
              onClick={() => selectProject(item)}
            >
              <span>{item.title}</span>
              <Tag>{item.platform}</Tag>
            </button>
          ))}
          {visibleMoreProjects.length > 0 && (
            <details className="html-project-more">
              <summary>More projects on GitHub ({visibleMoreProjects.length})</summary>
              <div className="html-project-more-list">
                {visibleMoreProjects.map((item) => (
                  <button
                    key={item.slug}
                    type="button"
                    className={`html-project-item ${item.slug === project.slug ? "is-selected" : ""}`}
                    aria-pressed={item.slug === project.slug}
                    onClick={() => selectProject(item)}
                  >
                    <span>{item.title}</span>
                    <Tag>{item.platform}</Tag>
                  </button>
                ))}
                <a href="https://github.com/shikhar11x" target="_blank" rel="noopener noreferrer">
                  Browse all repositories
                </a>
              </div>
            </details>
          )}
        </Reveal>

        <div className="html-project-detail">
          <div className="html-project-stage glass" aria-live="polite">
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

          <Reveal className="html-project-info" staggerIndex={1}>
            <h3>
              {project.title}
              <Tag>{project.platform}</Tag>
            </h3>
            <div>
              <p>{project.shortDescription}</p>
              <div className="html-project-tech">
                {project.techStack.map((technology) => <Tag key={technology} variant="subtle">{technology}</Tag>)}
              </div>
              {[
                ["My role", project.role],
                ["Challenge", project.challenge],
                ["Solution", project.solution],
                ["Result", project.result],
              ].some(([, value]) => value) && (
                <dl className="html-project-highlights">
                  {[
                    ["My role", project.role],
                    ["Challenge", project.challenge],
                    ["Solution", project.solution],
                    ["Result", project.result],
                  ]
                    .filter(([, value]) => value)
                    .map(([label, value]) => (
                      <div key={label}>
                        <dt>{label}</dt>
                        <dd>{value}</dd>
                      </div>
                    ))}
                </dl>
              )}
            </div>
            <div className="html-project-links">
              {project.links.map(([label, url], index) => (
                <Button
                  key={url}
                  className="project-action"
                  variant={index === 0 ? "primary" : "secondary"}
                  href={url}
                >
                  {label}
                </Button>
              ))}
              {project.githubUrl && <GitHubActivity repositoryUrl={project.githubUrl} />}
            </div>
          </Reveal>
        </div>
      </div>
    </div>
  );
}
