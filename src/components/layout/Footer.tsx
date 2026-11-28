import { Link } from "react-router-dom";
import { Github } from "lucide-react";
import { localePath, translated, useLocale } from "../../i18n/locale";

export function Footer() {
  const locale = useLocale();
  return (
    <footer className="footer">
      <Github size={20} />
      <span>© 2026 Jakkarin Promsee</span>
      <Link to={localePath("/", locale)}>{translated("Overview", "ภาพรวม", locale)}</Link>
      <Link to={localePath("/repositories", locale)}>{translated("Repositories", "โปรเจกต์", locale)}</Link>
      <Link to={localePath("/journey", locale)}>{translated("Journey", "เส้นทาง", locale)}</Link>
      <a
        href="https://github.com/jakkarin-promsee"
        target="_blank"
        rel="noreferrer"
      >
        GitHub
      </a>
    </footer>
  );
}
