import type { Dictionary } from '@/i18n';
import styles from './About.module.css';

export function About({ dict }: { dict: Dictionary['about'] }) {
  return (
    <section id="about" className={styles.section} aria-labelledby="about-title">
      <div className={styles.lead}>
        <p className="micro" data-reveal>
          {dict.eyebrow}
        </p>
        <h2 id="about-title" className={styles.title} data-reveal>
          {dict.title}
        </h2>
        <p className={styles.body} data-reveal>
          {dict.body}
        </p>
      </div>

      <ol className={styles.principles}>
        {dict.principles.map((p, i) => (
          <li key={p.title} className={styles.principle} data-reveal>
            <span className={styles.idx}>{String(i + 1).padStart(2, '0')}</span>
            <h3 className={styles.pTitle}>{p.title}</h3>
            <p className={styles.pText}>{p.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
