import SectionHeading from "../components/common/SectionHeading";
import ProjectExplorer from "../components/projects/ProjectExplorer";
import Section from "../components/common/Section";

export default function Projects({ selectedProject, onSelectProject }) {
  return (
    <Section id="work">
      <SectionHeading title="Work" className="mb-2" />
      <p className="lead html-projects-lead">Apps, web platforms and hardware projects. Pick one to see it on a phone or screen.</p>
      <ProjectExplorer selectedSlug={selectedProject} onSelectProject={onSelectProject} />
    </Section>
  );
}
