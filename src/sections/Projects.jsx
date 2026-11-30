import SectionHeading from "../components/common/SectionHeading";
import ProjectExplorer from "../components/projects/ProjectExplorer";

export default function Projects({ selectedProject, onSelectProject }) {
  return (
    <section id="work" className="section border-t border-line">
      <div className="container-x">
        <SectionHeading title="Work" className="html-projects-title mb-2" />
        <p className="lead html-projects-lead">Apps, web platforms and hardware projects. Pick one to see it on a phone or screen.</p>
        <ProjectExplorer selectedSlug={selectedProject} onSelectProject={onSelectProject} />
      </div>
    </section>
  );
}
