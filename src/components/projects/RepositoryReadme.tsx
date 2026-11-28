import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";
import rehypeSanitize from "rehype-sanitize";
import rehypeSlug from "rehype-slug";
import { BookOpen } from "lucide-react";
import type { Project } from "../../data/projects";
import { projects } from "../../data/projects";
import { localePath, translated, useLocale } from "../../i18n/locale";

const readmeFiles = import.meta.glob("../../markdown-metadata/*/README.md", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;
const thaiReadmeFiles = import.meta.glob("../../content/repository-readmes/*/README.th.md", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;

// GFM treats pipes inside table cells as separators, even inside inline code.
// Escape them for rendering while keeping the README snapshot byte-for-byte intact.
function prepareReadmeForDisplay(markdown: string) {
  return markdown.replace(/^\s*\|[^\r\n]*$/gm, (row) =>
    row.replace(/(`+)(.*?)\1/g, (code) =>
      code.replace(/(?<!\\)\|/g, "\\|"),
    ),
  );
}

function resolveRepositoryUrl(project: Project, path: string, raw: boolean) {
  if (path.startsWith("#")) return path;
  if (/^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(path)) return path;

  const [, relativePath, suffix] = path.match(/^([^?#]*)(.*)$/) ?? ["", path, ""];
  const siblingRole = relativePath.match(/^\.\.\/(client|server)\/README\.md$/i)?.[1];
  if (!raw && siblingRole) {
    const sibling = project.related?.find(({ url }) => url.endsWith(`-${siblingRole}`));
    if (sibling) return `/repositories/${new URL(sibling.url).pathname.split("/").pop()}${suffix}`;
  }
  const normalized = relativePath.replace(/^(?:\.\/|\/)+/, "");
  const repositoryPath = new URL(project.repositoryUrl).pathname.replace(/^\/+|\/+$/g, "");
  const sourceRef = project.sourceCommit ?? "HEAD";
  const root = raw
    ? `https://raw.githubusercontent.com/${repositoryPath}/${sourceRef}/`
    : `${project.repositoryUrl}/blob/${sourceRef}/`;
  const encodedPath = normalized.split("/").map((segment) => {
    try {
      return encodeURIComponent(decodeURIComponent(segment));
    } catch {
      return encodeURIComponent(segment);
    }
  }).join("/");
  return `${root}${encodedPath}${suffix}`;
}

export function RepositoryReadme({ project }: { project: Project }) {
  const locale = useLocale();
  const readmeFile = `../../${project.readmePath}`;
  const thaiReadmeFile = `../../content/repository-readmes/${project.slug}/README.th.md`;
  const translatedReadme = locale === "th" ? thaiReadmeFiles[thaiReadmeFile] : undefined;
  const content = translatedReadme ?? readmeFiles[readmeFile];
  const unityProject = project.slug === "Era-Odyssey" && translatedReadme
    ? projects.find((item) => item.slug === "Unity-EraOdesey")
    : undefined;
  const unityReadme = unityProject
    ? thaiReadmeFiles[`../../content/repository-readmes/${unityProject.slug}/README.th.md`]
    : undefined;
  const renderMarkdown = (sourceProject: Project, markdown: string) => (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      rehypePlugins={[rehypeRaw, rehypeSanitize, rehypeSlug]}
      components={{
        a: ({ href, children }) => (
          <a href={resolveRepositoryUrl(sourceProject, href ?? "", false)}>{children}</a>
        ),
        img: ({ src, alt }) => (
          <img src={resolveRepositoryUrl(sourceProject, src ?? "", true)} alt={alt ?? ""} loading="lazy" />
        ),
      }}
    >
      {prepareReadmeForDisplay(markdown)}
    </ReactMarkdown>
  );

  return (
    <section className="readme-box detail-readme repository-readme" id="readme">
      <div className="readme-bar">
        <BookOpen size={16} />
        <strong>{translatedReadme ? "README.th.md" : "README.md"}</strong>
      </div>
      <div className="markdown-body rendered-markdown">
        {translatedReadme && <p className="readme-translation-note">ฉบับแปลสำหรับ portfolio จาก README ของ source snapshot · <a href={`${project.repositoryUrl}/blob/${project.sourceCommit ?? "HEAD"}/README.md`} target="_blank" rel="noopener noreferrer">อ่านต้นฉบับภาษาอังกฤษ</a></p>}
        {locale === "th" && !translatedReadme && <p className="readme-translation-note">{translated("", "README ของโปรเจกต์นี้ยังเป็นต้นฉบับภาษาอังกฤษ", locale)} · <a href={localePath(`/repositories/${project.slug}`, "en")}>English page</a></p>}
        {!content ? (
          <p>README.md is not available for this project yet.</p>
        ) : (
          <>
            {renderMarkdown(project, content)}
            {unityProject && unityReadme && (
              <>
                <h2>เอกสารเกม Unity</h2>
                <p className="readme-translation-note">ส่วนนี้เป็นฉบับแปลของเอกสารเทคนิคที่คัดลอกไว้ใน README ของเว็บ ลิงก์ไฟล์ชี้ไปยัง repository เกมต้นทาง</p>
                {renderMarkdown(unityProject, unityReadme.replace(/^# [^\n]+\n/, ""))}
              </>
            )}
          </>
        )}
      </div>
    </section>
  );
}
