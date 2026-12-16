import Link from 'next/link';

// Rendered for URLs outside /tr and /en. The root layout has no <html>, so it is provided here.
export default function GlobalNotFound() {
  return (
    <html lang="tr">
      <body
        style={{
          margin: 0,
          minHeight: '100vh',
          display: 'grid',
          placeContent: 'center',
          background: '#050707',
          color: '#F2F2EA',
          fontFamily: 'system-ui, sans-serif',
          letterSpacing: '0.2em',
        }}
      >
        <Link href="/tr" style={{ color: '#C6FF00', textDecoration: 'none' }}>
          404 — ENYSI DIGITAL
        </Link>
      </body>
    </html>
  );
}
