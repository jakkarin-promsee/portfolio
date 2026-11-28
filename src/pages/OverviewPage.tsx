import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, BookOpen, ChevronDown } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";
import rehypeSanitize from "rehype-sanitize";
import rehypeSlug from "rehype-slug";
import { ProfileLayout } from "../components/layout/ProfileLayout";
import { profile } from "../data/profile";
import { projects } from "../data/projects";
import { otherPins, researchPins, type OverviewPin } from "../data/overview";
import { thaiOtherPins, thaiResearchPins } from "../data/overviewTh";
import type { JourneyRepository } from "../data/journey";
import profileReadme from "../../docs/profile-readme-draft.md?raw";
import extendedReadme from "../content/profile-readme-extend.md?raw";
import thaiProfileReadme from "../content/profile-readme.th.md?raw";
import thaiExtendedReadme from "../content/profile-readme-extend.th.md?raw";
import { localePath, translated, useLocale } from "../i18n/locale";

const portfolioOrigin = "https://jakkarin-promsee.vercel.app";
const catalogSlugs = new Set(projects.map((project) => project.slug));

function ProfileMarkdown({ children }: { children: string }) {
  const locale = useLocale();
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      rehypePlugins={[rehypeRaw, rehypeSanitize, rehypeSlug]}
      components={{
        a: ({ href, children: linkChildren, ...props }) => {
          const destination = href === `${portfolioOrigin}/` ? "#readme-extend" : href ?? "#";
          if (destination.startsWith("/") && !destination.startsWith("//")) {
            return <Link to={localePath(destination, locale)}>{linkChildren}</Link>;
          }
          if (destination.startsWith(`${portfolioOrigin}/repositories/`)) {
            const url = new URL(destination);
            return <Link to={`${localePath(url.pathname, locale)}${url.search}${url.hash}`}>{linkChildren}</Link>;
          }
          return <a href={destination} {...props}>{linkChildren}</a>;
        },
        img: ({ src, alt, ...props }) => (
          <img src={src} alt={alt ?? ""} loading="lazy" {...props} />
        ),
      }}
    >
      {children}
    </ReactMarkdown>
  );
}

function RepositoryLink({ repository }: { repository: JourneyRepository }) {
  const locale = useLocale();
  if (catalogSlugs.has(repository.slug)) {
    return (
      <Link to={localePath(`/repositories/${repository.slug}`, locale)}>
        {repository.title} <ArrowRight size={14} aria-hidden="true" />
      </Link>
    );
  }

  return (
    <a href={repository.repositoryUrl} target="_blank" rel="noopener noreferrer">
      {repository.title} <ArrowUpRight size={14} aria-hidden="true" />
    </a>
  );
}

function Pin({ pin }: { pin: OverviewPin }) {
  return (
    <article className="overview-pin">
      <span className="journey-feature-label">{pin.label}</span>
      <div className="overview-pin-content">
        <div>
          <h3>{pin.title}</h3>
          <p>{pin.story}</p>
        </div>
        <ul className="journey-feature-highlights">
          {pin.highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}
        </ul>
      </div>
      <div className="overview-pin-links journey-side-links">
        {pin.repositories.map((repository) => (
          <RepositoryLink repository={repository} key={repository.slug} />
        ))}
        {pin.action && (
          <a href={pin.action.url} target="_blank" rel="noopener noreferrer">
            {pin.action.label} <ArrowUpRight size={14} aria-hidden="true" />
          </a>
        )}
      </div>
    </article>
  );
}

export function OverviewPage() {
  const locale = useLocale();
  const [readmeExpanded, setReadmeExpanded] = useState(false);

  return (
    <ProfileLayout>
      <div className="overview-page">
        <section className="readme-box overview-readme" aria-label="GitHub profile README">
          <div className="readme-bar">
            <BookOpen size={16} aria-hidden="true" />
            <span>{profile.handle}</span>
            <span className="bar-muted">/ {locale === "th" ? "README.th.md" : "README.md"}</span>
          </div>
          <div
            className={`overview-readme-preview${readmeExpanded ? " is-expanded" : ""}`}
            id="profile-readme-content"
            onFocusCapture={() => setReadmeExpanded(true)}
          >
            <div className="markdown-body rendered-markdown overview-profile-markdown">
              <ProfileMarkdown>{locale === "th" ? thaiProfileReadme : profileReadme}</ProfileMarkdown>
            </div>
          </div>
          <button
            className="overview-readme-toggle"
            type="button"
            aria-controls="profile-readme-content"
            aria-expanded={readmeExpanded}
            onClick={() => setReadmeExpanded((value) => !value)}
          >
            {readmeExpanded ? translated("Show less", "ย่อ", locale) : translated("Show more", "อ่านต่อ", locale)}
            <ChevronDown size={16} aria-hidden="true" />
          </button>
        </section>

        <section className="readme-box overview-extended-readme" id="readme-extend" aria-label="Extended profile README">
          <div className="readme-bar">
            <BookOpen size={16} aria-hidden="true" />
            <span>{profile.handle}</span>
            <span className="bar-muted">/ {locale === "th" ? "README-EXTEND.th.md" : "README-EXTEND.md"}</span>
          </div>
          <div className="markdown-body rendered-markdown overview-extend-markdown">
            <ProfileMarkdown>{locale === "th" ? thaiExtendedReadme : extendedReadme}</ProfileMarkdown>
          </div>
        </section>

        <nav className="overview-deeper" aria-label={translated("Explore more of the portfolio", "สำรวจเพิ่มเติม", locale)}>
          <div className="overview-deeper-grid">
            <Link className="overview-deeper-card" to={localePath("/journey", locale)}>
              <span>{translated("THE DECISIONS", "เบื้องหลังการตัดสินใจ", locale)}</span>
              <strong>{translated("Follow the journey", "อ่านเส้นทางความคิด", locale)} <ArrowRight size={17} aria-hidden="true" /></strong>
              <p>{translated("Read the questions, failed hypotheses, and experiments that changed my direction step by step.", "อ่านว่าคำถามและผลการทดลองแต่ละช่วงเปลี่ยนทิศทางของผมอย่างไร", locale)}</p>
            </Link>
            <Link className="overview-deeper-card" to={localePath("/repositories", locale)}>
              <span>{translated("THE PROJECTS", "ตัวงาน", locale)}</span>
              <strong>{translated("Explore repositories", "สำรวจโปรเจกต์", locale)} <ArrowRight size={17} aria-hidden="true" /></strong>
              <p>{translated("Browse all complete repositories for project context, results, and their original READMEs.", "ดูบริบท วิธีทำ ผลลัพธ์ และ README ของทั้ง 28 โปรเจกต์", locale)}</p>
            </Link>
          </div>
        </nav>

        <section className="overview-pinned" aria-label={translated("Selected work", "งานที่เลือกมาเล่า", locale)}>
          <p className="eyebrow">{translated("SELECTED WORK", "งานที่เลือกมาเล่า", locale)}</p>

          <section className="overview-pin-group" aria-labelledby="overview-research-heading">
            <div className="journey-section-heading">
              <div>
                <h2 id="overview-research-heading">{translated("Research path", "เส้นทางวิจัย", locale)}</h2>
                <p>{translated("Selected experiments and detours, from recent work back to the first math questions.", "งานทดลองและทางแยกที่เลือกมาเล่า ไล่จากงานล่าสุดกลับไปถึงคำถามแรกเรื่องคณิตศาสตร์", locale)}</p>
              </div>
            </div>
            <div className="overview-pin-list">
              {(locale === "th" ? thaiResearchPins : researchPins).map((pin) => <Pin pin={pin} key={pin.title} />)}
            </div>
          </section>

          <section className="overview-pin-group" aria-labelledby="overview-other-heading">
            <div className="journey-section-heading">
              <div>
                <h2 id="overview-other-heading">{translated("What I've done", "งานสายอื่นที่ผมทำ", locale)}</h2>
                <p>{translated("Products, tools, applied ML, and games built for their own reasons.", "ผลิตภัณฑ์ เครื่องมือ งาน applied ML และเกมที่แต่ละชิ้นมีเหตุผลของตัวเอง", locale)}</p>
              </div>
            </div>
            <div className="overview-pin-list">
              {(locale === "th" ? thaiOtherPins : otherPins).map((pin) => <Pin pin={pin} key={pin.title} />)}
            </div>
          </section>
        </section>
      </div>
    </ProfileLayout>
  );
}
