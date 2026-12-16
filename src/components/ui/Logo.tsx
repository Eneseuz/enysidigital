import styles from './Logo.module.css';

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <span className={styles.logo} data-compact={compact || undefined}>
      <svg className={styles.mark} viewBox="0 0 32 32" aria-hidden="true">
        <circle cx="16" cy="16" r="10.5" fill="none" stroke="currentColor" strokeWidth="1.2" />
        <ellipse cx="16" cy="16" rx="4.6" ry="10.5" fill="none" stroke="currentColor" strokeWidth="0.8" opacity="0.55" />
        <path d="M5.5 16h21" stroke="currentColor" strokeWidth="0.8" opacity="0.55" />
        <path d="M24.2 9.2 29 4.4h2" fill="none" stroke="#C6FF00" strokeWidth="1.2" />
        <circle cx="24.2" cy="9.2" r="1.6" fill="#C6FF00" />
      </svg>
      <span className={styles.word}>
        <span className={styles.enysi}>ENYSI</span>
        <span className={styles.digital}>DIGITAL</span>
      </span>
    </span>
  );
}
