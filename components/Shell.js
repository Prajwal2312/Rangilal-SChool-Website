'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';
import { LangProvider, useLang, useT } from '@/lib/lang';
import { school } from '@/lib/school';
import SchoolAssistant from '@/components/SchoolAssistant';

function Frame({ children }) {
  const t = useT();
  const { lang, setLang } = useLang();
  const path = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Close mobile drawer on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [path]);

  // Close mobile drawer on Escape key
  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === 'Escape' && mobileMenuOpen) {
        setMobileMenuOpen(false);
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  const links = [
    { key: 'home', href: '/' },
    { key: 'about', href: '/about' },
    { key: 'courses', href: '/courses' },
    { key: 'admissions', href: '/admissions' },
    { key: 'faculty', href: '/faculty' },
    { key: 'news', href: '/news' },
    { key: 'gallery', href: '/gallery' },
    { key: 'contact', href: '/contact' },
    { key: 'enquiry', href: '/enquiry' },
  ];

  return (
    <>
      {/* Accessible Skip Link */}
      <a href="#main-content" className="skip-link">
        {t.skipLink}
      </a>

      <header className="site-header">
        {/* Top Info Bar */}
        <div className="top-strip">
          <div className="wrap">
            <div className="top-strip-info">
              <span>📍 {school.addr}</span>
              <span className="hidden-mobile">📞 {school.phone}</span>
            </div>
            <div className="top-strip-right">
              <span className="hidden-mobile">✉️ {school.email}</span>
              <span className="top-badge">{t.topStrip.badge}</span>
            </div>
          </div>
        </div>

        {/* Main Sticky Navigation */}
        <div className="wrap bar">
          <Link href="/" className="brand" aria-label={school.name} onClick={() => setMobileMenuOpen(false)}>
            <img
              src="/images/crest.svg"
              alt={lang === 'ne' ? 'श्री रंगीलाल विद्यालय प्रतीक चिन्ह' : 'School Crest Emblem'}
              className="brand-logo-img"
              width="46"
              height="46"
            />
            <div className="brand-text">
              <span className="brand-name">{school.name}</span>
              <span className="brand-sub">{school.np}</span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="nav-desktop" aria-label={lang === 'ne' ? 'मुख्य मेनु' : 'Main Navigation'}>
            {links.map(({ key, href }) => {
              const isActive = path === href;
              return (
                <Link
                  key={key}
                  href={href}
                  className={isActive ? 'on' : ''}
                  aria-current={isActive ? 'page' : undefined}
                >
                  {t.nav[key]}
                </Link>
              );
            })}
            <Link
              href="/login"
              className={`nav-login-btn ${path === '/login' || path === '/admin' ? 'on' : ''}`}
              aria-current={path === '/login' ? 'page' : undefined}
            >
              🔐 {t.nav.login}
            </Link>
            <button
              type="button"
              className="lang"
              onClick={() => setLang(lang === 'ne' ? 'en' : 'ne')}
              aria-label={`Switch language to ${t.lang}`}
              title={`Switch language to ${t.lang}`}
            >
              🌐 {t.lang}
            </button>
          </nav>

          {/* Mobile Right Controls */}
          <div className="mobile-controls">
            <button
              type="button"
              className="lang lang-mobile"
              onClick={() => setLang(lang === 'ne' ? 'en' : 'ne')}
              aria-label={`Switch language to ${t.lang}`}
            >
              {t.lang}
            </button>
            <button
              type="button"
              className="menu-toggle"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label={mobileMenuOpen ? 'Close Navigation Menu' : 'Open Navigation Menu'}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation"
            >
              {mobileMenuOpen ? '✕' : '☰'}
            </button>
          </div>
        </div>

        {/* Mobile Slide-down Navigation Drawer */}
        {mobileMenuOpen && (
          <nav id="mobile-navigation" className="nav-mobile" aria-label="Mobile Navigation">
            <div className="wrap">
              {links.map(({ key, href }) => {
                const isActive = path === href;
                return (
                  <Link
                    key={key}
                    href={href}
                    className={isActive ? 'on' : ''}
                    onClick={() => setMobileMenuOpen(false)}
                    aria-current={isActive ? 'page' : undefined}
                  >
                    {t.nav[key]}
                  </Link>
                );
              })}
              <Link
                href="/timeline"
                className={path === '/timeline' ? 'on' : ''}
                onClick={() => setMobileMenuOpen(false)}
              >
                🕰️ {t.timelineSec.btn}
              </Link>
              <Link
                href="/achievements"
                className={path === '/achievements' ? 'on' : ''}
                onClick={() => setMobileMenuOpen(false)}
              >
                🏆 {t.achievementsSec.eyebrow}
              </Link>
              <Link
                href="/campus-tour"
                className={path === '/campus-tour' ? 'on' : ''}
                onClick={() => setMobileMenuOpen(false)}
              >
                🧭 {t.tourSec.btn}
              </Link>
              <Link
                href="/login"
                className={path === '/login' || path === '/admin' ? 'on' : ''}
                onClick={() => setMobileMenuOpen(false)}
                aria-current={path === '/login' ? 'page' : undefined}
              >
                🔐 {t.nav.login}
              </Link>
            </div>
          </nav>
        )}

        {/* Tricolor Institutional Band */}
        <div className="band" />
      </header>

      <main id="main-content" tabIndex={-1}>
        {children}
      </main>

      <SchoolAssistant />

      <footer>
        <div className="wrap">
          <div className="footer-grid">
            {/* Column 1: School Identity */}
            <div className="footer-brand">
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                <img
                  src="/images/crest.svg"
                  alt="School Crest"
                  width="48"
                  height="48"
                  style={{ filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.4))' }}
                />
                <div>
                  <h4 style={{ margin: 0, fontSize: '1.22rem' }}>{school.name}</h4>
                  <div style={{ color: 'var(--c-gold)', fontWeight: 600, fontSize: '0.92rem' }}>
                    {school.np}
                  </div>
                </div>
              </div>
              <p>{t.footer.aboutDesc}</p>
              <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
                <span className="tag" style={{ background: 'rgba(214,181,109,0.2)', borderColor: 'var(--c-gold)', color: '#FFFFFF' }}>
                  {t.topStrip.badge}
                </span>
                <span className="tag" style={{ background: 'rgba(36,63,104,0.4)', borderColor: 'var(--c-royal)', color: '#E2E8F0' }}>
                  GRADES 1–10
                </span>
              </div>
            </div>

            {/* Column 2: Quick Links */}
            <div className="footer-col">
              <h5>{t.footer.quickNav}</h5>
              <ul className="footer-links">
                {links.slice(0, 6).map(({ key, href }) => (
                  <li key={key}>
                    <Link href={href}>{t.nav[key]}</Link>
                  </li>
                ))}
                <li>
                  <Link href="/timeline">{t.timelineSec.btn}</Link>
                </li>
                <li>
                  <Link href="/achievements">{t.achievementsSec.eyebrow}</Link>
                </li>
                <li>
                  <Link href="/campus-tour">{t.tourSec.btn}</Link>
                </li>
              </ul>
            </div>

            {/* Column 3: Contact & Timings & Social */}
            <div className="footer-col">
              <h5>{t.footer.contactInfo}</h5>
              <p style={{ fontSize: '0.92rem', color: '#CBD5E1', marginBottom: 6 }}>
                📍 {school.addr}
              </p>
              <p style={{ fontSize: '0.92rem', color: '#CBD5E1', marginBottom: 6 }}>
                📞 <a href={`tel:${school.phone}`} style={{ color: '#E2E8F0' }}>{school.phone}</a>
              </p>
              <p style={{ fontSize: '0.92rem', color: '#CBD5E1', marginBottom: 10 }}>
                ✉️ <a href={`mailto:${school.email}`} style={{ color: '#E2E8F0' }}>{school.email}</a>
              </p>
              <p style={{ fontSize: '0.86rem', color: 'var(--c-gold)', fontStyle: 'italic', marginBottom: 14 }}>
                {t.hours}
              </p>

              {/* Social Channels */}
              <div className="footer-social">
                <span style={{ fontSize: '0.82rem', color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', marginBottom: 6 }}>
                  {t.footer.connectWithUs}:
                </span>
                <div style={{ display: 'flex', gap: 10 }}>
                  <a
                    href="https://facebook.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="social-btn"
                    title="Facebook Page"
                    aria-label="Official Facebook Page"
                  >
                    f
                  </a>
                  <a
                    href="https://youtube.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="social-btn"
                    title="YouTube Channel"
                    aria-label="Official YouTube Channel"
                  >
                    ▶
                  </a>
                  <a
                    href={`mailto:${school.email}`}
                    className="social-btn"
                    title="Email Office"
                    aria-label="Official Email Address"
                  >
                    ✉
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="footer-bottom">
            <div>
              © {new Date().getFullYear()} {school.name}. {t.rights}
            </div>
            <div>
              <Link href="/admin">
                🔐 {t.footer.adminPortal}
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}

export default function Shell({ children }) {
  return (
    <LangProvider>
      <Frame>{children}</Frame>
    </LangProvider>
  );
}
