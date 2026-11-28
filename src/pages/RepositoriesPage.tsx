import { useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import { ChevronDown, Search } from "lucide-react";
import { ProfileLayout } from "../components/layout/ProfileLayout";
import { RepoRow } from "../components/projects/RepoRow";
import { projects } from "../data/projects";
import { githubRepositoryAbout } from "../data/githubRepositoryAbout";
import { categoryLabel, translated, useLocale } from "../i18n/locale";
import { thaiRepositoryCopy } from "../i18n/repositoryTh";

const categories = [
  {
    name: "Research",
    description: "Experiments in learning, perception, and bio-inspired computing.",
  },
  {
    name: "Hardware",
    description: "Digital designs and interactive systems built close to the circuit.",
  },
  {
    name: "Full stack",
    description: "End-to-end web applications for learning and everyday use.",
  },
  {
    name: "Systems",
    description: "Developer tools, automation, and knowledge workflows.",
  },
  {
    name: "Applications",
    description: "Interactive apps and websites built around a concrete use.",
  },
  {
    name: "Games",
    description: "Playable worlds, combat systems, and experiments in game behavior.",
  },
  {
    name: "Design",
    description: "Physical design proposals and the research behind them.",
  },
] as const;

export function RepositoriesPage() {
  const locale = useLocale();
  const location = useLocation();
  const initial = new URLSearchParams(location.search).get("q") ?? "";
  const [query, setQuery] = useState(initial);
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState("Name");
  const [view, setView] = useState("Category");
  const activeQuery = query.trim();
  useEffect(() => {
    setQuery(new URLSearchParams(location.search).get("q") ?? "");
  }, [location.search]);
  const filtered = useMemo(() => {
    const normalizeSearch = (text: string) => text.toLowerCase().replace(/[-_]+/g, " ");
    const q = normalizeSearch(query.trim());
    const rows = projects.filter((p) => {
      if (category !== "All" && p.category !== category) return false;
      if (!q) return true;
      const githubAbout = githubRepositoryAbout(p.slug);
      return normalizeSearch([
        p.title,
        p.slug,
        p.description,
        thaiRepositoryCopy[p.slug]?.description ?? "",
        githubAbout.description,
        ...githubAbout.topics,
      ].join(" ")).includes(q);
    });
    const byName = (a: (typeof rows)[number], b: (typeof rows)[number]) =>
      a.title.localeCompare(b.title, undefined, { sensitivity: "base" });
    const snapshotTime = (project: (typeof rows)[number]) =>
      Date.parse(project.sourceSnapshot ?? "") || 0;
    const bySnapshot = (a: (typeof rows)[number], b: (typeof rows)[number]) =>
      snapshotTime(a) - snapshotTime(b) || byName(a, b);
    if (sort === "Name") rows.sort(byName);
    if (sort === "Newest snapshot") rows.sort((a, b) => snapshotTime(b) - snapshotTime(a) || byName(a, b));
    if (sort === "Oldest snapshot") rows.sort(bySnapshot);
    return rows;
  }, [query, category, sort]);
  return (
    <ProfileLayout>
      <div className="repositories-page">
        <div className="repo-toolbar">
          <label className="repo-filter">
            <Search size={16} />
            <input
              aria-label={translated("Find a repository", "ค้นหาโปรเจกต์", locale)}
              placeholder={translated("Find a repository...", "ค้นหาโปรเจกต์...", locale)}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
          <label className="select-wrap">
            <span>{translated("Category:", "หมวด:", locale)}</span>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              aria-label={translated("Filter by category", "กรองตามหมวด", locale)}
            >
              {["All", ...categories.map(({ name }) => name)].map(
                (x) => (
                  <option key={x} value={x}>{x === "All" ? translated("All", "ทั้งหมด", locale) : categoryLabel(x, locale)}</option>
                ),
              )}
            </select>
            <ChevronDown size={14} />
          </label>
          <label className="select-wrap">
            <span>{translated("Sort:", "เรียงตาม:", locale)}</span>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              aria-label={translated("Sort repositories", "เรียงโปรเจกต์", locale)}
            >
              {["Name", "Newest snapshot", "Oldest snapshot"].map((x) => (
                <option key={x} value={x}>{x === "Name" ? translated("Name", "ชื่อ", locale) : x === "Newest snapshot" ? translated(x, "ข้อมูลต้นฉบับใหม่สุด", locale) : translated(x, "ข้อมูลต้นฉบับเก่าสุด", locale)}</option>
              ))}
            </select>
            <ChevronDown size={14} />
          </label>
          <div className="view-switch" aria-label={translated("Repository view", "รูปแบบรายการโปรเจกต์", locale)}>
            <button
              type="button"
              className={view === "List" ? "selected" : ""}
              onClick={() => setView("List")}
            >
              {translated("List", "รายการ", locale)}
            </button>
            <button
              type="button"
              className={view === "Category" ? "selected" : ""}
              onClick={() => setView("Category")}
            >
              {translated("By category", "ตามหมวด", locale)}
            </button>
          </div>
        </div>
        <div className={`repo-list ${view === "Category" ? "repo-list-grouped" : ""}`}>
          {filtered.length ? (
            view === "List" ? (
              filtered.map((project) => (
                <RepoRow key={project.slug} project={project} />
              ))
            ) : (
              categories.map(({ name: group, description }) => {
                const matches = filtered.filter(
                  (project) => project.category === group,
                );
                return matches.length ? (
                  <details className="repo-group" key={`${group}:${activeQuery}`} open={Boolean(activeQuery)}>
                    <summary className="repo-group-heading">
                      <span className="repo-group-copy">
                        <h2>{categoryLabel(group, locale)}</h2>
                        <span className="repo-group-description">{locale === "th" ? {
                          Research: "การทดลองด้านการเรียนรู้ การรับรู้ และการคำนวณที่ได้แรงบันดาลใจจากชีววิทยา",
                          Hardware: "งานออกแบบดิจิทัลและระบบที่ทำงานใกล้ระดับวงจร",
                          "Full stack": "เว็บแอปที่เชื่อมทุกชั้นของระบบเพื่อการเรียนรู้และการใช้งานจริง",
                          Systems: "เครื่องมือสำหรับนักพัฒนา ระบบอัตโนมัติ และการจัดการความรู้",
                          Applications: "แอปและเว็บไซต์ที่สร้างขึ้นเพื่อตอบโจทย์เฉพาะ",
                          Games: "เกมที่เล่นได้และการทดลองออกแบบพฤติกรรมในเกม",
                          Design: "ข้อเสนอด้านการออกแบบกายภาพและงานศึกษาที่รองรับ",
                        }[group] : description}</span>
                      </span>
                      <span className="repo-group-controls">
                        <span>{matches.length} {translated(matches.length === 1 ? "repository" : "repositories", "โปรเจกต์", locale)}</span>
                        <ChevronDown size={16} aria-hidden="true" />
                      </span>
                    </summary>
                    <div className="repo-group-items">
                      {matches.map((project) => (
                        <RepoRow key={project.slug} project={project} />
                      ))}
                    </div>
                  </details>
                ) : null;
              })
            )
          ) : (
            <div className="empty-state">
              <Search size={24} />
              <h2>{translated("No repositories found", "ไม่พบโปรเจกต์", locale)}</h2>
              <p>{translated("Try another search or category.", "ลองเปลี่ยนคำค้นหาหรือหมวด", locale)}</p>
              <button
                onClick={() => {
                  setQuery("");
                  setCategory("All");
                }}
              >
                {translated("Clear filters", "ล้างตัวกรอง", locale)}
              </button>
            </div>
          )}
        </div>
      </div>
    </ProfileLayout>
  );
}
