import { BookOpen, ExternalLink } from "lucide-react";
import type { ReactNode } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import type { Project } from "../../data/projects";
import { repositoryOverviewMedia, type OverviewMedia } from "../../data/repositoryOverviewMedia";
import { localePath, translated, useLocale } from "../../i18n/locale";
import { thaiRepositoryCopy } from "../../i18n/repositoryTh";

const overviewFiles = import.meta.glob("../../content/repository-overviews/*/OVERVIEW*.md", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;

const mediaMarker = "<!-- overview-media -->";

function sourceUrl(project: Project, path: string) {
  const encodedPath = path.split("/").map(encodeURIComponent).join("/");
  return `${project.repositoryUrl}/blob/${project.sourceCommit ?? "HEAD"}/${encodedPath}`;
}

function YouTubeVideo({ media }: { media: Extract<OverviewMedia, { kind: "youtube" }> }) {
  return (
    <div className="repository-overview-video-frame">
      <iframe
        src={`https://www.youtube-nocookie.com/embed/${media.videoId}?autoplay=1&mute=1&playsinline=1`}
        title="Rebirth gameplay showcase"
        loading="eager"
        allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; web-share"
        referrerPolicy="strict-origin-when-cross-origin"
        allowFullScreen
      />
    </div>
  );
}

function MediaFigure({ project, media, index }: { project: Project; media: OverviewMedia; index: number }) {
  const locale = useLocale();
  const translation = locale === "th" ? thaiRepositoryCopy[project.slug]?.media[index] : undefined;
  return (
    <figure className={`repository-overview-figure repository-overview-figure-${media.kind}`}>
      {media.kind === "image" ? (
        <a href={media.src} target="_blank" rel="noopener noreferrer" aria-label={translated(`Open full-size image: ${media.alt}`, `เปิดภาพขนาดเต็ม: ${translation?.alt ?? media.alt}`, locale)}>
          <img src={media.src} alt={translation?.alt ?? media.alt} loading="lazy" />
        </a>
      ) : media.kind === "video" ? (
        <div className="repository-overview-video-frame">
          <video src={media.src} poster={media.poster} controls preload="none" playsInline aria-label={translated("ChronoForge FPGA showcase", "วิดีโอ ChronoForge บน FPGA", locale)}>
            <a href={media.fallbackUrl}>{translated("Watch the ChronoForge showcase", "ชมวิดีโอ ChronoForge", locale)}</a>
          </video>
        </div>
      ) : (
        <YouTubeVideo media={media} />
      )}
      <figcaption>
        <span>{translation?.caption ?? media.caption}</span>
        {media.kind === "youtube" ? (
          <a href={media.fallbackUrl} target="_blank" rel="noopener noreferrer">{translated("Watch on YouTube", "ชมบน YouTube", locale)} <ExternalLink size={12} aria-hidden="true" /></a>
        ) : (
          <a href={sourceUrl(project, media.sourcePath)} target="_blank" rel="noopener noreferrer">{media.sourceLabel ?? translated("View source", "ดูต้นฉบับ", locale)} <ExternalLink size={12} aria-hidden="true" /></a>
        )}
      </figcaption>
    </figure>
  );
}

export function RepositoryOverview({ project }: { project: Project }) {
  const locale = useLocale();
  const overviewFile = `../../content/${project.overviewPath}`;
  const thaiFile = overviewFile.replace(/OVERVIEW\.md$/, "OVERVIEW.th.md");
  const content = locale === "th" ? overviewFiles[thaiFile] ?? overviewFiles[overviewFile] : overviewFiles[overviewFile];
  const [beforeMedia, afterMedia] = (content ?? "").split(mediaMarker);
  const media = repositoryOverviewMedia[project.slug] ?? [];
  const markdownComponents = {
    a: ({ href, children }: { href?: string; children?: ReactNode }) => (
      <a href={href?.startsWith("/") ? localePath(href, locale) : href}>{children}</a>
    ),
  };

  return (
    <section className="readme-box detail-readme repository-overview" id="overview">
      <div className="readme-bar">
        <BookOpen size={16} aria-hidden="true" />
        <strong>OVERVIEW.md</strong>
      </div>
      <div className="markdown-body repository-overview-body">
        {locale === "th" && !overviewFiles[thaiFile] && <p className="readme-translation-note">เนื้อหาโปรเจกต์นี้ยังเป็นภาษาอังกฤษ ฉบับไทยกำลังจัดทำ</p>}
        {!content ? (
          <p>OVERVIEW.md is not available for this project yet.</p>
        ) : (
          <>
            <div className="repository-overview-lead"><ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>{beforeMedia}</ReactMarkdown></div>
            {media.length > 0 && (
              <div className={`repository-overview-media${media.length > 1 ? " repository-overview-media-grid" : ""}`}>
                {media.map((item, index) => <MediaFigure key={item.kind === "youtube" ? item.videoId : item.src} project={project} media={item} index={index} />)}
              </div>
            )}
            {afterMedia && <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>{afterMedia}</ReactMarkdown>}
          </>
        )}
      </div>
    </section>
  );
}
