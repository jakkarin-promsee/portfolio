import { ArrowRight, ArrowUpRight, GitBranch } from "lucide-react";
import { Link } from "react-router-dom";
import { ProfileLayout } from "../components/layout/ProfileLayout";
import { projects } from "../data/projects";
import {
  researchJourney,
  sideQuestGroups,
  type JourneyRepository,
} from "../data/journey";
import { thaiResearchJourney, thaiSideQuestGroups } from "../data/journeyTh";
import { localePath, translated, useLocale } from "../i18n/locale";

const catalogSlugs = new Set(projects.map((project) => project.slug));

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

export function JourneyPage() {
  const locale = useLocale();
  const journey = locale === "th" ? thaiResearchJourney : researchJourney;
  const groups = locale === "th" ? thaiSideQuestGroups : sideQuestGroups;
  return (
    <ProfileLayout>
      <div className="journey-page">
        <header className="journey-intro">
          <p className="eyebrow">{translated("THE QUESTIONS BEHIND THE WORK", "คำถามเบื้องหลังงาน", locale)}</p>
          <h1>{translated("What changed my mind about learning.", "อะไรเปลี่ยนความคิดของผมเรื่องการเรียนรู้", locale)}</h1>
          <p>
            {translated(
              "I began by asking how numerical weights could hold intelligence. Building and testing across mathematics, hardware, and models kept changing my answer. The other things I built have their own reasons to exist.",
              "ผมเริ่มจากคำถามว่าค่าน้ำหนักที่เป็นตัวเลขเก็บพฤติกรรมที่เรียกว่าความฉลาดได้อย่างไร การสร้างและทดสอบผ่านคณิตศาสตร์ ฮาร์ดแวร์ และโมเดลเปลี่ยนคำตอบของผมเรื่อยมา ส่วนงานสายอื่นก็มีเหตุผลและเส้นทางของตัวเอง",
              locale,
            )}
          </p>
        </header>

        <nav className="overview-deeper journey-shortcuts" aria-label={translated("Journey sections", "ส่วนต่างๆ ของเส้นทาง", locale)}>
          <div className="overview-deeper-grid">
            <a className="overview-deeper-card" href="#research-journey">
              <span>{translated("THE CONNECTED THREAD", "เส้นเรื่องที่ต่อกัน", locale)}</span>
              <strong>{translated("Research journey", "เส้นทางวิจัย", locale)} <ArrowRight size={17} aria-hidden="true" /></strong>
              <p>{translated("Follow the questions and results that changed my direction.", "ตามคำถามและผลทดลองที่เปลี่ยนทิศทางของผม", locale)}</p>
            </a>
            <a className="overview-deeper-card" href="#side-quest-journey">
              <span>{translated("THE OTHER THINGS I BUILT", "งานที่มีเส้นทางของตัวเอง", locale)}</span>
              <strong>{translated("Other projects", "โปรเจกต์สายอื่น", locale)} <ArrowRight size={17} aria-hidden="true" /></strong>
              <p>{translated("Explore products, tools, games, and experiments built for their own reasons.", "สำรวจผลิตภัณฑ์ เครื่องมือ เกม และงานทดลองที่มีโจทย์ของตัวเอง", locale)}</p>
            </a>
          </div>
        </nav>

        <section className="journey-section" id="research-journey" aria-labelledby="research-heading">
          <div className="journey-section-heading">
            <div>
              <p className="eyebrow">01 / {translated("THE CONNECTED THREAD", "เส้นเรื่องที่ต่อกัน", locale)}</p>
              <h2 id="research-heading">{translated("Research journey", "เส้นทางวิจัย", locale)}</h2>
              <p>
                {translated(
                  "From deriving a single weight by hand to testing how an agent might learn the rules of an unseen world from limited experience.",
                  "จากการไล่อนุพันธ์ของค่าน้ำหนักทีละตัว สู่การทดสอบว่าเอเจนต์จะเรียนรู้กฎของโลกที่ไม่เคยเห็นจากประสบการณ์จำกัดได้อย่างไร",
                  locale,
                )}
              </p>
            </div>
            <span className="journey-count">{translated("6 chapters · 7 repositories", "6 บท · 7 โปรเจกต์", locale)}</span>
          </div>

          <div className="journey-steps">
            {journey.map((step) => (
              <article className="journey-step" key={step.number}>
                <span className="journey-marker" aria-hidden="true" />
                <div className="journey-step-body">
                  <span className="journey-label">{step.number} / {step.title}</span>
                  <h3>{step.question}</h3>
                  <p>{step.story}</p>
                  <p className="journey-turning-point"><GitBranch size={15} aria-hidden="true" /> {step.turningPoint}</p>
                  <div className="journey-repository">
                    {step.repositories.map((repository) => (
                      <RepositoryLink repository={repository} key={repository.slug} />
                    ))}
                  </div>
                </div>
              </article>
            ))}
          </div>
          <aside className="journey-now">
            <span className="journey-now-label">{translated("WHERE I AM NOW", "คำถามที่กำลังทำ", locale)}</span>
            <p>
              {translated(
                "The causal-world project now defines worlds, interventions, an exact inference oracle, and action-selection baselines. The next question is whether an agent can learn a reusable policy for discovering new worlds. What it could pass to another agent remains open.",
                "งาน Causal World ตอนนี้กำหนดโลกจำลอง วิธีเข้าไปเปลี่ยนตัวแปร วิธีอนุมานที่ให้คำตอบแน่นอน และวิธีเลือกการกระทำสำหรับเปรียบเทียบแล้ว คำถามถัดไปคือเอเจนต์จะเรียนรู้วิธีสำรวจโลกใหม่ที่นำกลับไปใช้ซ้ำได้ไหม และควรส่งต่อสิ่งใดให้อีกเอเจนต์ยังต้องทดลองต่อ",
                locale,
              )}
            </p>
          </aside>
        </section>

        <section className="journey-section journey-side-section" id="side-quest-journey" aria-labelledby="side-heading">
          <div className="journey-section-heading">
            <div>
              <p className="eyebrow">02 / {translated("THE OTHER THINGS I BUILT", "งานที่มีเส้นทางของตัวเอง", locale)}</p>
              <h2 id="side-heading">{translated("Other projects", "โปรเจกต์สายอื่น", locale)}</h2>
              <p>
                {translated(
                  "Products, tools, games, and experiments I built to understand a mechanism, solve a practical problem, or finish an idea. The groups below are for browsing rather than a second timeline.",
                  "ผลิตภัณฑ์ เครื่องมือ เกม และงานทดลองที่ผมสร้างเพื่อเข้าใจกลไก แก้ปัญหาจริง หรือทำไอเดียให้สำเร็จ การจัดกลุ่มด้านล่างช่วยให้เลือกอ่าน ไม่ได้บอกว่างานเหล่านี้เกิดตามลำดับเดียวกัน",
                  locale,
                )}
              </p>
            </div>
            <span className="journey-count">{translated("21 repositories", "21 โปรเจกต์", locale)}</span>
          </div>

          {groups.map((group) => (
            <div className="journey-side-group" key={group.title}>
              <div className="journey-side-group-heading">
                <h3>{group.title}</h3>
                <p>{group.description}</p>
              </div>
              <div className="journey-side-grid">
                {group.quests.map((quest) => (
                  <article
                    className={`journey-side-card${quest.feature ? " journey-side-card-featured" : ""}`}
                    key={quest.title}
                  >
                    {quest.feature && <span className="journey-feature-label">{quest.feature.label}</span>}
                    <div className="journey-side-card-content">
                      <div className="journey-side-card-copy">
                        <h4>{quest.title}</h4>
                        <p>{quest.story}</p>
                      </div>
                      {quest.feature && (
                        <ul className="journey-feature-highlights">
                          {quest.feature.highlights.map((highlight) => (
                            <li key={highlight}>{highlight}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                    <div className="journey-side-links">
                      {quest.repositories.map((repository) => (
                        <RepositoryLink repository={repository} key={repository.slug} />
                      ))}
                      {quest.feature?.action && (
                        <a href={quest.feature.action.url} target="_blank" rel="noopener noreferrer">
                          {quest.feature.action.label} <ArrowUpRight size={14} aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            </div>
          ))}
        </section>
      </div>
    </ProfileLayout>
  );
}
