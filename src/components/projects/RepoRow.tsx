import { Link } from "react-router-dom";
import { FileText } from "lucide-react";
import type { Project } from "../../data/projects";
import { githubRepositoryAbout } from "../../data/githubRepositoryAbout";
import { localePath, translated, useLocale } from "../../i18n/locale";
import { thaiRepositoryCopy } from "../../i18n/repositoryTh";

export function RepoRow({ project }: { project: Project }) {
  const locale = useLocale();
  const { topics } = githubRepositoryAbout(project.slug);
  return (
    <article className="repo-row">
      <div className="repo-row-main">
        <div className="repo-title-line">
          <Link to={localePath(`/repositories/${project.slug}`, locale)}>{project.title}</Link>
          <span className="public-pill">{translated("Public", "สาธารณะ", locale)}</span>
        </div>
        <p className="repo-description">{locale === "th" ? thaiRepositoryCopy[project.slug]?.description ?? project.description : project.description}</p>
        <div className="topics">
          {topics.map((topic) => (
            <span key={topic}>{topic}</span>
          ))}
        </div>
        <div className="repo-meta">
          {project.language && <span>
            <i className="language-dot" style={{ background: project.color }} />
            {project.language}
          </span>}
          {project.license && <span>
            <FileText size={14} />
            {project.license}
          </span>}
          {project.sourceSnapshot && <span>{translated("Source snapshot", "ข้อมูลต้นฉบับ ณ", locale)}: {project.sourceSnapshot}</span>}
        </div>
      </div>
    </article>
  );
}
