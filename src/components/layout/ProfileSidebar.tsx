import { Facebook, Github, Linkedin, Mail } from "lucide-react";
import { profile } from "../../data/profile";
import { translated, useLocale } from "../../i18n/locale";

export function ProfileSidebar() {
  const locale = useLocale();
  return (
    <aside className="profile-sidebar">
      <div className="identity">
        <img className="avatar-large" src={profile.avatar} alt={profile.name} />
        <div className="identity-name">
          <h1>{profile.name}</h1>
          <p>{profile.handle}</p>
        </div>
      </div>
      <p className="profile-bio">{translated(profile.bio, "นักศึกษาวิศวกรรมคอมพิวเตอร์ที่ มจธ. ผมศึกษาว่าเอเจนต์จะเรียนรู้กฎของโลกที่ไม่คุ้นเคยจากประสบการณ์จำกัดได้อย่างไร ผ่านแบบจำลองทางคณิตศาสตร์ การอนุมานที่ตรวจสอบได้อย่างแม่นยำ และการทดลองที่ตรวจสอบซ้ำได้", locale)}</p>
      <a className="profile-button" href={`mailto:${profile.email}`}>
        {translated("Contact me", "ติดต่อผม", locale)}
      </a>
      <div className="profile-meta">
        <p>
          <Github size={16} aria-hidden="true" />
          <a href={profile.githubUrl} target="_blank" rel="noopener noreferrer">
            github.com/jakkarin-promsee
          </a>
        </p>
        <p>
          <Mail size={16} aria-hidden="true" />
          <a href={`mailto:${profile.email}`}>
            {profile.email}
          </a>
        </p>
        <p>
          <Linkedin size={16} aria-hidden="true" />
          <a href={profile.linkedinUrl} target="_blank" rel="noopener noreferrer">
            linkedin.com/in/jakkarin-promsee
          </a>
        </p>
        <p>
          <Facebook size={16} aria-hidden="true" />
          <a href={profile.facebookUrl} target="_blank" rel="noopener noreferrer">
            facebook.com/jakkarin.promsee
          </a>
        </p>
      </div>
      <div className="sidebar-rule" />
      <div className="sidebar-heading">{translated("Focus areas", "เรื่องที่กำลังศึกษา", locale)}</div>
      <div className="focus-tags">
        {profile.focusAreas.map((area, index) => <span key={area}>{locale === "th" ? ["การเรียนรู้เหตุและผล", "การอนุมานอย่างแม่นยำ", "วิธีเรียนรู้จากการลงมือทำ", "การถ่ายโอนความรู้"][index] : area}</span>)}
      </div>
    </aside>
  );
}
