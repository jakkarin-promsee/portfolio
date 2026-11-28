import { Link } from "react-router-dom";
import type { Project } from "../../data/projects";
import { RepoIcon } from "../icons/RepoIcon";
import { categoryLabel, localePath, translated, useLocale } from "../../i18n/locale";
import { thaiRepositoryCopy } from "../../i18n/repositoryTh";

export function PinnedCard({ project }: { project: Project }) {
  const locale = useLocale();
  return (
    <article className="pinned-card">
      <div className="pinned-top">
        <RepoIcon />
        <Link to={localePath(`/repositories/${project.slug}`, locale)}>{project.title}</Link>
        <span className="public-pill">{translated("Public", "สาธารณะ", locale)}</span>
      </div>
      <p>{locale === "th" ? thaiRepositoryCopy[project.slug]?.description ?? project.description : project.description}</p>
      <div className="pinned-bottom">
        <span className="language-dot" style={{ background: project.color }} />
        {project.language}
        <span className="pinned-category">{categoryLabel(project.category, locale)}</span>
      </div>
    </article>
  );
}
