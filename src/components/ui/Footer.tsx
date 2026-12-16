'use client';

import type { Dictionary } from '@/i18n';
import { scrollToId } from '@/lib/scroll';
import { Logo } from './Logo';
import styles from './Footer.module.css';

export function Footer({ dict, slogan }: { dict: Dictionary['footer']; slogan: string }) {
  const year = new Date().getFullYear();
  return (
    <footer className={styles.footer}>
      <div className={styles.row}>
        <Logo />
        <p className={styles.slogan}>{slogan}</p>
        <button type="button" className={styles.top} onClick={() => scrollToId('top')}>
          {dict.top} ↑
        </button>
      </div>
      <p className={styles.copy}>
        © {year} ENYSI DIGITAL. {dict.rights}
      </p>
    </footer>
  );
}
