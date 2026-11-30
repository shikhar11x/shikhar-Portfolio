import ProjectLink from "../common/ProjectLink";

export default function ProjectCard({ project, active }) {
  const { title, subtitle, category, glyph, description, note, technologies, image, github, demo, caseStudy, preview } = project;
  const handlePointerMove = (event) => {
    if (event.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width;
    const y = (event.clientY - bounds.top) / bounds.height;
    event.currentTarget.style.setProperty("--tilt-x", `${((x - 0.5) * 10).toFixed(2)}deg`);
    event.currentTarget.style.setProperty("--tilt-y", `${((0.5 - y) * 8).toFixed(2)}deg`);
    event.currentTarget.style.setProperty("--pointer-x", `${(x * 100).toFixed(1)}%`);
    event.currentTarget.style.setProperty("--pointer-y", `${(y * 100).toFixed(1)}%`);
  };
  const resetTilt = (event) => {
    event.currentTarget.style.setProperty("--tilt-x", "0deg");
    event.currentTarget.style.setProperty("--tilt-y", "0deg");
  };

  return (
    <article
      data-panel
      data-project-card
      className={`project-card project-card--${preview.theme} ${active ? "is-active" : ""} group relative flex shrink-0 snap-start flex-col overflow-hidden border border-line p-5 sm:p-6`}
      onPointerMove={handlePointerMove}
      onPointerLeave={resetTilt}
      onPointerCancel={resetTilt}
    >
      <div className={`project-art project-art--${preview.theme}`} aria-hidden="true">
        {image && <img src={image} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-35" />}
        <span className="project-art__orbit project-art__orbit--back" />
        <span className="project-art__orbit project-art__orbit--front" />
        <div className={`project-device project-device--${preview.device}`}>
          <div className="project-device__screen">
            <div className="project-device__top"><span className="project-device__brand">{glyph}<i>.</i></span><span>{preview.context}</span><span className="project-device__dots">•••</span></div>
            <div className="project-device__heading">
              <span className="project-device__mark">{glyph}</span>
              <span><strong>{preview.title}</strong><small>{preview.detail}</small></span>
            </div>
            <div className={`project-device__tiles project-device__tiles--${preview.device}`}>
              {preview.tiles.map((tile, index) => (
                <span key={tile}><i>{String(index + 1).padStart(2, "0")}</i><b>{tile}</b><small>{preview.device === "phone" ? "Tap to explore" : "Ready to open"}</small></span>
              ))}
            </div>
            <div className="project-device__footer"><span className="project-device__live" /> Designed to feel effortless <span>↗</span></div>
          </div>
        </div>
        <span className="project-art__badge"><i /> {technologies[0]} <span>×</span> {technologies[1]}</span>
        <span className="project-art__tag">{category}</span>
      </div>

      <div className="project-card__body relative">
        <span className="project-category">{category}</span>
        <h3 className="display mb-2 text-[clamp(2.5rem,5vw,3.8rem)] leading-[0.95] transition-colors duration-300 group-hover:text-lime">{title}</h3>
        {subtitle && <p className="m-0 mb-3 text-ink">{subtitle}</p>}
        <p className="m-0 max-w-lg text-sm leading-relaxed text-mute sm:text-base">{description}</p>
        {note && <p className="m-0 mt-3 border-l-2 border-lime pl-3 text-sm text-ink">{note}</p>}
        <ul className="mt-4 flex flex-wrap gap-2" style={{ listStyle: "none", margin: "1rem 0 0", padding: 0 }} aria-label="Technologies">
          {technologies.map((t) => (
            <li key={t} className="rounded-full border border-line bg-bg/40 px-3 py-0.5 text-[0.72rem] text-ink/80">{t}</li>
          ))}
        </ul>
        <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
          <ProjectLink href={demo} label="View project" srLabel={title} />
          <ProjectLink href={github} label="GitHub" srLabel={`repository for ${title}`} />
          <ProjectLink href={caseStudy} label="Case study" srLabel={title} />
        </div>
      </div>
    </article>
  );
}
