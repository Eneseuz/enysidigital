import Link from 'next/link';

export default function NotFound() {
  return (
    <main
      style={{
        minHeight: '100svh',
        display: 'grid',
        placeContent: 'center',
        gap: 24,
        textAlign: 'center',
        padding: 24,
      }}
    >
      <p className="micro">404 — SIGNAL LOST</p>
      <Link href="/tr" style={{ color: 'var(--c-lime)', fontFamily: 'var(--font-display)', letterSpacing: '0.18em' }}>
        ENYSI DIGITAL
      </Link>
    </main>
  );
}
