import { NavLink } from "react-router-dom";
import { BookOpen, CalendarDays } from "lucide-react";
import { projects } from "../../data/projects";
import { RepoIcon } from "../icons/RepoIcon";
import { localePath, translated, useLocale } from "../../i18n/locale";

export function ProfileNav() {
  const locale = useLocale();
  return (
    <div className="profile-nav-wrap">
      <nav className="profile-nav" aria-label="Profile navigation">
        <NavLink
          end
          to={localePath("/", locale)}
          className={({ isActive }) =>
            `profile-nav-link ${isActive ? "active" : ""}`
          }
        >
          <BookOpen size={16} /> {translated("Overview", "ภาพรวม", locale)}
        </NavLink>
        <NavLink
          to={localePath("/repositories", locale)}
          className={({ isActive }) =>
            `profile-nav-link ${isActive ? "active" : ""}`
          }
        >
          <RepoIcon /> {translated("Repositories", "โปรเจกต์", locale)}{" "}
          <span className="count">{projects.length}</span>
        </NavLink>
        <NavLink
          to={localePath("/journey", locale)}
          className={({ isActive }) =>
            `profile-nav-link ${isActive ? "active" : ""}`
          }
        >
          <CalendarDays size={16} /> {translated("Journey", "เส้นทาง", locale)}
        </NavLink>
      </nav>
    </div>
  );
}
