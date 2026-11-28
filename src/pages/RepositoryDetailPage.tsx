import { Link, useParams } from "react-router-dom";
import { ArrowLeft, BookOpen, ExternalLink, Github, Globe2, Link2 } from "lucide-react";
import { TopicList } from "../components/projects/TopicList";
import { RepositoryOverview } from "../components/projects/RepositoryOverview";
import { RepositoryReadme } from "../components/projects/RepositoryReadme";
import { githubRepositoryAbout } from "../data/githubRepositoryAbout";
import { projects } from "../data/projects";
import { profile } from "../data/profile";
import { categoryLabel, localePath, translated, useLocale } from "../i18n/locale";
import { thaiRepositoryCopy } from "../i18n/repositoryTh";

export function RepositoryDetailPage() {
  const locale = useLocale();
  const { slug } = useParams();
  const project = projects.find((item) => item.slug === slug);

  if (!project) {
    return (
      <main className="missing">
        <h1>{translated("Repository not found", "ไม่พบโปรเจกต์นี้", locale)}</h1>
        <Link to={localePath("/repositories", locale)}><ArrowLeft size={16} aria-hidden="true" /> {translated("Back to repositories", "กลับไปหน้าโปรเจกต์", locale)}</Link>
      </main>
    );
  }
  const githubAbout = githubRepositoryAbout(project.slug);
  const thaiCopy = locale === "th" ? thaiRepositoryCopy[project.slug] : undefined;
  const demoLabel = thaiCopy?.demoLabel ?? project.demo?.label;
  const sourceSnapshot = locale === "th" && project.sourceSnapshot
    ? new Intl.DateTimeFormat("th-TH-u-ca-gregory", { day: "numeric", month: "short", year: "numeric" }).format(new Date(project.sourceSnapshot))
    : project.sourceSnapshot;

  return (
    <>
      <nav className="repo-nav" aria-label="Repository navigation">
        <div className="repo-nav-inner">
          <a href="#overview" className="repo-nav-active"><BookOpen size={16} aria-hidden="true" /> {translated("Overview", "ภาพรวม", locale)}</a>
          <a href="#readme" className="repo-nav-link"><BookOpen size={16} aria-hidden="true" /> README</a>
          <Link to={localePath("/repositories", locale)} className="repo-nav-link"><ArrowLeft size={16} aria-hidden="true" /> {translated("All repositories", "โปรเจกต์ทั้งหมด", locale)}</Link>
        </div>
      </nav>

      <div className="repo-title-wrap">
        <div className="repo-heading-line">
          <div className="repo-title-identity">
            <img src={profile.avatar} alt="" />
            <h1>{project.title}</h1>
            <span className="public-pill">{translated("Public", "สาธารณะ", locale)}</span>
          </div>
          <div className="hero-actions">
            {project.demo && (
              <a href={project.demo.url} target="_blank" rel="noopener noreferrer">
                <Globe2 size={16} aria-hidden="true" /> {demoLabel} <ExternalLink size={14} aria-hidden="true" />
              </a>
            )}
            <a href={project.repositoryUrl} target="_blank" rel="noopener noreferrer">
              <Github size={16} aria-hidden="true" /> <span>{translated("View on GitHub", "ดูบน GitHub", locale)}</span> <ExternalLink size={14} aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>

      <main className="detail-layout">
        <div className="detail-overview-grid">
          <div className="detail-primary">
            <RepositoryOverview project={project} />
          </div>
          <aside className="detail-sidebar">
            <h2>{translated("About", "เกี่ยวกับโปรเจกต์", locale)}</h2>
            <p>{thaiCopy?.about ?? githubAbout.description}</p>
            {project.demo && (
              <a className="sidebar-site-link" href={project.demo.url} target="_blank" rel="noopener noreferrer">
                <Link2 size={16} aria-hidden="true" /> {demoLabel} <ExternalLink size={12} aria-hidden="true" />
              </a>
            )}
            <TopicList topics={githubAbout.topics} />
            <div className="sidebar-rule" />
            <h3>{translated("Details", "รายละเอียด", locale)}</h3>
            <dl>
              <div><dt>{translated("Category", "หมวด", locale)}</dt><dd>{categoryLabel(project.category, locale)}</dd></div>
              {project.language && <div>
                <dt>{translated("Main language", "ภาษาหลัก", locale)}</dt>
                <dd><i className="language-dot" style={{ background: project.color }} />{project.language}</dd>
              </div>}
              {project.status && <div><dt>{translated("Status", "สถานะ", locale)}</dt><dd>{thaiCopy?.status ?? project.status}</dd></div>}
              {project.license && <div><dt>{translated("License", "สัญญาอนุญาต", locale)}</dt><dd>{project.license}</dd></div>}
              {sourceSnapshot && <div><dt>{translated("Source snapshot", "ข้อมูลต้นฉบับ ณ", locale)}</dt><dd>{sourceSnapshot}</dd></div>}
            </dl>
            {project.related && (
              <>
                <div className="sidebar-rule" />
                <h3>{translated("Related repositories", "โปรเจกต์ที่เกี่ยวข้อง", locale)}</h3>
                <div className="detail-related-repositories">
                  {project.related.map((related) => (
                    <Link key={related.url} to={localePath(`/repositories/${new URL(related.url).pathname.split("/").pop()}`, locale)}>
                      {related.label}
                    </Link>
                  ))}
                </div>
              </>
            )}
            <div className="sidebar-rule" />
            <a className="sidebar-github" href={project.repositoryUrl} target="_blank" rel="noopener noreferrer">
              <Github size={17} aria-hidden="true" /> {translated("Open repository", "เปิด repository", locale)} <ExternalLink size={14} aria-hidden="true" />
            </a>
          </aside>
        </div>
        <RepositoryReadme project={project} />
      </main>
    </>
  );
}
