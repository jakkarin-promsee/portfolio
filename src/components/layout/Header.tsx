import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ExternalLink, Menu, Moon, Search, Sun } from "lucide-react";
import { profile } from "../../data/profile";
import { projects } from "../../data/projects";
import { GitHubMark } from "../icons/GitHubMark";
import { localePath, stripLocale, translated, useLocale } from "../../i18n/locale";

export function Header({
  theme,
  toggleTheme,
}: {
  theme: "light" | "dark";
  toggleTheme: () => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const location = useLocation();
  const locale = useLocale();
  const repositorySlug = stripLocale(location.pathname).match(/^\/repositories\/([^/]+)\/?$/)?.[1];
  const repository = projects.find((project) => project.slug === repositorySlug);
  useEffect(() => {
    const focusSearch = (event: KeyboardEvent) => {
      if (event.key !== "/" || event.altKey || event.ctrlKey || event.metaKey) return;
      const target = event.target as HTMLElement | null;
      if (target?.closest("input, textarea, select") || target?.isContentEditable) return;
      event.preventDefault();
      setSearchOpen(true);
      requestAnimationFrame(() => searchRef.current?.focus());
    };
    window.addEventListener("keydown", focusSearch);
    return () => window.removeEventListener("keydown", focusSearch);
  }, []);
  const submitSearch = (event: React.FormEvent) => {
    event.preventDefault();
    navigate(
      `${localePath("/repositories", locale)}${query.trim() ? `?q=${encodeURIComponent(query.trim())}` : ""}`,
    );
    setSearchOpen(false);
  };
  const switchLanguage = () => {
    const next = locale === "en" ? "th" : "en";
    localStorage.setItem("portfolio-language", next);
    navigate(`${localePath(location.pathname, next)}${location.search}${location.hash}`);
  };
  return (
    <header className="site-header">
      <div className="header-inner">
        <button
          className="header-icon"
          aria-label="Toggle menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <Menu size={16} strokeWidth={1.5} />
        </button>
        <Link to={localePath("/", locale)} className="brand-mark" aria-label={translated("Home", "หน้าแรก", locale)}>
          <GitHubMark />
        </Link>
        <div className={`header-repository-path ${repository ? "has-repository" : ""}`}>
          <Link to={localePath("/", locale)} className="brand-name">{profile.handle}</Link>
          {repository && (
            <>
              <span aria-hidden="true">/</span>
              <strong>{repository.title}</strong>
            </>
          )}
        </div>
        <div className="header-spacer" />
        <button
          className="header-search-button"
          aria-label={translated("Open search", "เปิดช่องค้นหา", locale)}
          aria-expanded={searchOpen}
          onClick={() => setSearchOpen(!searchOpen)}
        >
          <Search size={16} strokeWidth={1.5} />
        </button>
        <form
          className={`global-search ${searchOpen ? "search-open" : ""} ${query ? "has-query" : ""}`}
          onSubmit={submitSearch}
          onClick={() => searchRef.current?.focus()}
        >
          <Search size={15} strokeWidth={1.5} />
          <input
            ref={searchRef}
            aria-label={translated("Search projects", "ค้นหาโปรเจกต์", locale)}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <span className="search-hint" aria-hidden="true">{translated("Type", "กด", locale)} <kbd>/</kbd> {translated("to search", "เพื่อค้นหา", locale)}</span>
        </form>
        <button
          className="language-toggle"
          type="button"
          onClick={switchLanguage}
          aria-label={translated("Switch to Thai", "เปลี่ยนเป็นภาษาอังกฤษ", locale)}
          title={translated("Switch to Thai", "เปลี่ยนเป็นภาษาอังกฤษ", locale)}
        >
          {locale === "en" ? "TH" : "EN"}
        </button>
        <button
          className="theme-toggle"
          type="button"
          onClick={toggleTheme}
          aria-label={translated(`Switch to ${theme === "dark" ? "light" : "dark"} theme`, `เปลี่ยนเป็นธีม${theme === "dark" ? "สว่าง" : "มืด"}`, locale)}
          title={translated(`Switch to ${theme === "dark" ? "light" : "dark"} theme`, `เปลี่ยนเป็นธีม${theme === "dark" ? "สว่าง" : "มืด"}`, locale)}
        >
          {theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}
        </button>
        <a
          className="avatar-small"
          href={profile.githubUrl}
          target="_blank"
          rel="noreferrer"
          aria-label="GitHub profile"
        >
          <img src={profile.avatar} alt={profile.name} />
        </a>
      </div>
      {menuOpen && (
        <div className="mobile-menu-panel">
          <Link onClick={() => setMenuOpen(false)} to={localePath("/", locale)}>
            {translated("Overview", "ภาพรวม", locale)}
          </Link>
          <Link onClick={() => setMenuOpen(false)} to={localePath("/repositories", locale)}>
            {translated("Repositories", "โปรเจกต์", locale)}
          </Link>
          <Link onClick={() => setMenuOpen(false)} to={localePath("/journey", locale)}>
            {translated("Journey", "เส้นทาง", locale)}
          </Link>
          <a
            href={profile.githubUrl}
            target="_blank"
            rel="noreferrer"
          >
            {translated("GitHub profile", "โปรไฟล์ GitHub", locale)} <ExternalLink size={14} />
          </a>
        </div>
      )}
    </header>
  );
}
