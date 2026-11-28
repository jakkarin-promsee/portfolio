import { renderToReadableStream } from "react-dom/server.browser";
import { StaticRouter } from "react-router-dom/server";
import App from "./App";
import { projects } from "./data/projects";
import { localeFromPath, stripLocale } from "./i18n/locale";
import { thaiRepositoryCopy } from "./i18n/repositoryTh";

const englishRoutes = [
  "/",
  "/repositories",
  "/journey",
  ...projects.map((project) => `/repositories/${project.slug}`),
];
export const prerenderRoutes = [...englishRoutes, ...englishRoutes.map((route) => `/th${route}`)];

export async function renderPage(path: string) {
  const locale = localeFromPath(path);
  const barePath = stripLocale(path);
  const project = projects.find((item) => barePath === `/repositories/${item.slug}`);
  const title = project ? `${project.title} · Jakkarin Promsee` :
    barePath === "/repositories" ? `${locale === "th" ? "โปรเจกต์" : "Repositories"} · Jakkarin Promsee` :
    barePath === "/journey" ? `${locale === "th" ? "เส้นทาง" : "Journey"} · Jakkarin Promsee` :
    "Jakkarin Promsee · Portfolio";
  const description = (locale === "th" && project ? thaiRepositoryCopy[project.slug]?.description : undefined) ?? project?.description ??
    (barePath === "/journey"
      ? "The research path, projects, and decisions behind Jakkarin Promsee's work."
      : "Jakkarin Promsee's projects, research, and experiments.");

  const stream = await renderToReadableStream(<StaticRouter location={path}><App /></StaticRouter>);
  await stream.allReady;

  return {
    html: await new Response(stream).text(),
    title,
    description,
  };
}
