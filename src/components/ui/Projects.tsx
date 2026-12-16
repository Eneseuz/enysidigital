import type { Dictionary } from '@/i18n';
import { FeaturedProject } from './FeaturedProject';
import { TwinProject } from './TwinProject';
import styles from './Projects.module.css';

/**
 * Reference projects. The featured BKR reel comes first; the remaining
 * slots are clearly labelled as upcoming until more case studies are added.
 */
export function Projects({ dict }: { dict: Dictionary['projects'] }) {
  return (
    <section id="projects" className={styles.section} aria-labelledby="projects-title">
      <header className={styles.head} data-reveal>
        <p className="micro">{dict.eyebrow}</p>
        <h2 id="projects-title" className={styles.title}>
          {dict.title}
        </h2>
        <p className={styles.note}>{dict.note}</p>
      </header>

      <ul className={styles.grid}>
        {/* the reference project takes two cells side by side */}
        <li className={styles.featuredCell}>
          <FeaturedProject
            dict={dict.featured}
            video={{ src: '/projects/bkr/bkr-reel.mp4', poster: '/projects/bkr/bkr-poster.jpg' }}
          />
        </li>
        {dict.slots.map((slot, i) => (
          <li key={slot.sector} className={styles.card} data-reveal>
            <div className={styles.visual} aria-hidden="true">
              <span className={styles.grid3d} />
              <span className={styles.orbit} />
              <span className={styles.bigNum}>{String(i + 3).padStart(2, '0')}</span>
            </div>
            <div className={styles.meta}>
              <span className={styles.sector}>{slot.sector}</span>
              <span className={styles.label}>{slot.label}</span>
              <span className={styles.soon}>{dict.soon}</span>
            </div>
          </li>
        ))}
        {/* second reference, also two cells wide: the explorable Turan Chef digital twin */}
        <li className={styles.featuredCell}>
          <TwinProject
            dict={dict.twin}
            image="/projects/turanchef/turanchef-ikiz.jpg"
            logo="/projects/turanchef/turanchef-logo.png"
            url="https://turanchef.enysidigitalt.win/3d"
            instagramUrl="https://www.instagram.com/turanchefgaziantep/"
          />
        </li>
      </ul>
    </section>
  );
}
