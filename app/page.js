'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { supabase, photoUrl } from '@/lib/supabase';
import { useT, useLang, pick, fmt } from '@/lib/lang';
import { school } from '@/lib/school';

export default function Home() {
  const t = useT();
  const { lang } = useLang();

  // Supabase data states
  const [news, setNews] = useState([]);
  const [faculty, setFaculty] = useState([]);
  const [gallery, setGallery] = useState([]);
  const [loadingNews, setLoadingNews] = useState(true);
  const [loadingFaculty, setLoadingFaculty] = useState(true);
  const [loadingGallery, setLoadingGallery] = useState(true);
  const [newsError, setNewsError] = useState('');
  const [facultyError, setFacultyError] = useState('');
  const [galleryError, setGalleryError] = useState('');

  useEffect(() => {
    // 1. Fetch latest news
    supabase
      .from('news')
      .select('id, title, title_ne, body, body_ne, kind, date, created_at')
      .order('date', { ascending: false })
      .limit(3)
      .then(({ data, error }) => {
        if (error) setNewsError(error.message);
        else setNews(data || []);
        setLoadingNews(false);
      })
      .catch((err) => {
        setNewsError(err.message || 'Failed to connect to news database.');
        setLoadingNews(false);
      });

    // 2. Fetch faculty preview
    supabase
      .from('faculty')
      .select('id, name, name_ne, role, role_ne, subject, subject_ne, sort')
      .order('sort', { ascending: true })
      .limit(4)
      .then(({ data, error }) => {
        if (error) setFacultyError(error.message);
        else setFaculty(data || []);
        setLoadingFaculty(false);
      })
      .catch((err) => {
        setFacultyError(err.message || 'Failed to connect to faculty database.');
        setLoadingFaculty(false);
      });

    // 3. Fetch gallery preview
    supabase
      .from('gallery')
      .select('id, caption, caption_ne, path, created_at')
      .order('created_at', { ascending: false })
      .limit(4)
      .then(({ data, error }) => {
        if (error) setGalleryError(error.message);
        else setGallery(data || []);
        setLoadingGallery(false);
      })
      .catch((err) => {
        setGalleryError(err.message || 'Failed to connect to gallery database.');
        setLoadingGallery(false);
      });
  }, []);

  return (
    <>
      {/* SECTION 2: HERO SECTION */}
      <section className="hero">
        <div className="wrap">
          <div style={{ marginBottom: 18 }}>
            <span
              className="tag"
              style={{
                background: 'rgba(214, 181, 109, 0.22)',
                borderColor: 'var(--c-gold)',
                color: '#FFFFFF',
                letterSpacing: '0.08em',
                fontSize: '0.84rem',
                padding: '4px 14px',
              }}
            >
              🏛️ {t.hero.badge}
            </span>
          </div>

          <h1>{school.np}</h1>
          <p style={{ fontSize: '1.28rem', color: '#F1F5F9', maxWidth: '64ch', fontWeight: 600 }}>
            {school.name} – {t.tag}
          </p>
          <p style={{ fontSize: '1.05rem', color: '#CBD5E1', maxWidth: '62ch', marginBottom: 28 }}>
            {t.hero.sub}
          </p>

          <div className="row">
            <Link className="btn gold" href="/enquiry">
              📝 {t.hero.admissions}
            </Link>
            <Link className="btn alt" href="#introduction">
              🏛️ {t.hero.explore}
            </Link>
          </div>
        </div>
      </section>

      <div className="band" />

      {/* SECTION 5 (Part A): KEY STATISTICS */}
      <section style={{ backgroundColor: 'var(--card)', borderBottom: '1px solid var(--line)', padding: '24px 0' }}>
        <div className="wrap">
          <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
            {t.stats.map(([val, label]) => (
              <div className="stat-card" key={val}>
                <div className="stat">{val}</div>
                <div className="t" style={{ fontSize: '0.94rem', fontWeight: 600, color: 'var(--fg)' }}>
                  {label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 3: SCHOOL INTRODUCTION (History, Vision, Mission) */}
      <section id="introduction" className="pg" style={{ backgroundColor: 'var(--bg)' }}>
        <div className="wrap">
          <div className="intro-grid">
            {/* Left: History & Background */}
            <div>
              <span className="sec-eyebrow">{t.homeIntro.eyebrow}</span>
              <h2>{t.homeIntro.title}</h2>
              <p style={{ fontSize: '1.06rem', lineHeight: 1.75, color: 'var(--fg)', marginBottom: 16 }}>
                {t.homeIntro.p1}
              </p>
              <p style={{ fontSize: '1.02rem', lineHeight: 1.75, color: 'var(--mut)', marginBottom: 24 }}>
                {t.homeIntro.p2}
              </p>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 }}>
                <div className="card" style={{ borderLeft: '4px solid var(--c-gold)', backgroundColor: 'var(--card)' }}>
                  <h3 style={{ fontSize: '1.15rem', color: 'var(--c-navy)', marginBottom: 6 }}>
                    🎯 {t.homeIntro.missionTitle}
                  </h3>
                  <p style={{ fontSize: '0.92rem', lineHeight: 1.6, color: 'var(--fg)', margin: 0 }}>
                    {t.homeIntro.missionBody}
                  </p>
                </div>
                <div className="card" style={{ borderLeft: '4px solid var(--c-royal)', backgroundColor: 'var(--card)' }}>
                  <h3 style={{ fontSize: '1.15rem', color: 'var(--c-navy)', marginBottom: 6 }}>
                    🔭 {t.homeIntro.visionTitle}
                  </h3>
                  <p style={{ fontSize: '0.92rem', lineHeight: 1.6, color: 'var(--fg)', margin: 0 }}>
                    {t.homeIntro.visionBody}
                  </p>
                </div>
              </div>
            </div>

            {/* Right: Campus Visual Representation */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div
                style={{
                  borderRadius: 'var(--radius-md)',
                  overflow: 'hidden',
                  border: '2px solid var(--c-gold-border)',
                  boxShadow: 'var(--shadow-md)',
                  background: 'var(--c-navy)',
                }}
              >
                <img
                  src="/images/campus-hero.svg"
                  alt="Shree Rangilal Campus Architecture"
                  style={{ width: '100%', height: 'auto', display: 'block', objectFit: 'cover' }}
                />
              </div>
              <div className="card" style={{ padding: '16px 20px', backgroundColor: 'var(--card)', textAlign: 'center' }}>
                <span style={{ fontSize: '0.92rem', color: 'var(--mut)', fontWeight: 500 }}>
                  📍 {school.addr} · {lang === 'ne' ? '६० वर्षभन्दा बढीको गौरवशाली इतिहास' : 'Over 60 Years of Academic Service'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4: PRINCIPAL'S MESSAGE */}
      <section className="pg" style={{ backgroundColor: 'var(--card)', borderTop: '1px solid var(--line)', borderBottom: '1px solid var(--line)' }}>
        <div className="wrap">
          <div className="sec-head">
            <span className="sec-eyebrow">
              {lang === 'ne' ? 'नेतृत्वको सन्देश' : 'Institutional Leadership'}
            </span>
            <h2>{t.msgH}</h2>
          </div>

          <div className="principal-card">
            {/* Principal Photograph */}
            <div style={{ textAlign: 'center' }}>
              <img
                src="/images/principal-portrait.svg"
                alt="Head Teacher Ghanshyam Kurmi"
                className="principal-portrait"
                width="240"
                height="288"
              />
            </div>

            {/* Message Body */}
            <div>
              <div style={{ fontSize: '2.8rem', lineHeight: 1, color: 'var(--c-gold)', marginBottom: 8, fontFamily: 'Georgia, serif' }}>
                “
              </div>
              <p style={{ fontSize: '1.14rem', lineHeight: 1.8, fontStyle: 'italic', color: 'var(--fg)', marginBottom: 20 }}>
                {t.msg}
              </p>
              <div style={{ borderTop: '1px solid var(--line)', paddingTop: 16 }}>
                <h3 style={{ margin: '0 0 2px', fontSize: '1.25rem', color: 'var(--c-navy)' }}>
                  {lang === 'ne' ? school.headNe : school.head}
                </h3>
                <span className="t" style={{ fontSize: '0.94rem', fontWeight: 600 }}>
                  {lang === 'ne' ? 'प्रधानाध्यापक' : 'Head Teacher'} · {school.name}
                </span>
                <div style={{ marginTop: 8 }}>
                  <span className="tag" style={{ fontSize: '0.74rem' }}>
                    {lang === 'ne' ? 'शिवराज-११, कपिलवस्तु' : 'Shivraj-11, Kapilvastu'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 5 (Part B): SCHOOL HIGHLIGHTS & FACILITIES */}
      <section className="pg" style={{ backgroundColor: 'var(--bg)' }}>
        <div className="wrap">
          <div className="sec-head">
            <span className="sec-eyebrow">{t.facilitiesList ? t.highlightsEyebrow || 'Campus Excellence' : 'Facilities'}</span>
            <h2>{lang === 'ne' ? 'विद्यालयका पूर्वाधार तथा सुविधाहरू' : 'Campus Facilities & Learning Environment'}</h2>
            <p style={{ color: 'var(--mut)', maxWidth: '64ch', margin: 0 }}>
              {lang === 'ne'
                ? 'हाम्रा विद्यार्थीहरूलाई सुरक्षित, अनुशासित र प्रविधिमैत्री वातावरणमा अध्ययन गर्न आवश्यक आधारभूत सुविधाहरू।'
                : 'Essential infrastructure and co-curricular resources supporting holistic student learning in rural Kapilvastu.'}
            </p>
          </div>

          <div className="grid">
            {t.facilitiesList.map((f) => (
              <div className="facility-card" key={f.title}>
                <div className="facility-icon">{f.icon}</div>
                <h3 style={{ fontSize: '1.18rem', color: 'var(--c-navy)', marginBottom: 8 }}>
                  {f.title}
                </h3>
                <p style={{ fontSize: '0.94rem', lineHeight: 1.65, color: 'var(--fg)', margin: 0 }}>
                  {f.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 6: ACADEMIC PROGRAMMES */}
      <section className="pg" style={{ backgroundColor: 'var(--card)', borderTop: '1px solid var(--line)' }}>
        <div className="wrap">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 14, marginBottom: 32 }}>
            <div>
              <span className="sec-eyebrow">{t.programmesSec.eyebrow}</span>
              <h2 style={{ margin: '4px 0 0' }}>{t.programmesSec.title}</h2>
              <p style={{ color: 'var(--mut)', margin: '6px 0 0', maxWidth: '60ch' }}>
                {t.programmesSec.sub}
              </p>
            </div>
            <Link href="/courses" className="btn alt" style={{ color: 'var(--c-navy)', borderColor: 'var(--c-navy)' }}>
              {t.programmesSec.all} →
            </Link>
          </div>

          <div className="grid">
            {(t.cards?.courses || []).map(([title, desc], idx) => (
              <div className="program-card" key={title}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                  <span className="tag">{lang === 'ne' ? `तह ${idx + 1}` : `Level 0${idx + 1}`}</span>
                  <span style={{ fontSize: '1.3rem' }}>
                    {idx === 0 ? '🌱' : idx === 1 ? '📖' : idx === 2 ? '🎓' : '🏆'}
                  </span>
                </div>
                <h3 style={{ fontSize: '1.2rem', color: 'var(--c-navy)', marginBottom: 8 }}>
                  {title}
                </h3>
                <p style={{ fontSize: '0.94rem', lineHeight: 1.65, color: 'var(--fg)', flex: 1, marginBottom: 16 }}>
                  {desc}
                </p>
                <div style={{ borderTop: '1px solid var(--line)', paddingTop: 12 }}>
                  <Link href="/courses" style={{ color: 'var(--c-royal)', fontWeight: 600, fontSize: '0.9rem' }}>
                    {lang === 'ne' ? 'थप जानकारी हेर्नुहोस्' : 'Course details'} →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 7: FACULTY PREVIEW */}
      <section className="pg" style={{ backgroundColor: 'var(--bg)', borderTop: '1px solid var(--line)' }}>
        <div className="wrap">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 14, marginBottom: 32 }}>
            <div>
              <span className="sec-eyebrow">{t.facultySec.eyebrow}</span>
              <h2 style={{ margin: '4px 0 0' }}>{t.facultySec.title}</h2>
              <p style={{ color: 'var(--mut)', margin: '6px 0 0', maxWidth: '60ch' }}>
                {t.facultySec.sub}
              </p>
            </div>
            <Link href="/faculty" className="btn alt" style={{ color: 'var(--c-navy)', borderColor: 'var(--c-navy)' }}>
              {t.facultySec.all} →
            </Link>
          </div>

          {loadingFaculty ? (
            <div className="grid">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="card" style={{ opacity: 0.6, height: 160 }} />
              ))}
            </div>
          ) : (
            <div className="grid">
              {faculty.length === 0 ? (
                // Fallback display with verified leadership if database has no rows yet
                <div className="faculty-card">
                  <div className="faculty-avatar">घ</div>
                  <h3 style={{ margin: 0, fontSize: '1.18rem', color: 'var(--c-navy)' }}>
                    {lang === 'ne' ? school.headNe : school.head}
                  </h3>
                  <div style={{ color: 'var(--c-royal)', fontWeight: 600, fontSize: '0.92rem', marginTop: 4 }}>
                    {lang === 'ne' ? 'प्रधानाध्यापक' : 'Head Teacher'}
                  </div>
                  <div className="t" style={{ fontSize: '0.86rem', marginTop: 4 }}>
                    {lang === 'ne' ? 'प्रशासन तथा व्यवस्थापन' : 'Administration'}
                  </div>
                </div>
              ) : (
                faculty.map((f) => (
                  <div className="faculty-card" key={f.id}>
                    <div className="faculty-avatar">
                      {(pick(f, 'name', lang) || 'श')[0]}
                    </div>
                    <h3 style={{ margin: 0, fontSize: '1.15rem', color: 'var(--c-navy)' }}>
                      {pick(f, 'name', lang)}
                    </h3>
                    <div style={{ color: 'var(--c-royal)', fontWeight: 600, fontSize: '0.92rem', marginTop: 4 }}>
                      {pick(f, 'role', lang)}
                    </div>
                    <div className="t" style={{ fontSize: '0.86rem', marginTop: 4 }}>
                      {pick(f, 'subject', lang) || (lang === 'ne' ? 'सामान्य' : 'General')}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </section>

      {/* SECTION 8: LATEST NEWS & ANNOUNCEMENTS */}
      <section className="pg" style={{ backgroundColor: 'var(--card)', borderTop: '1px solid var(--line)' }}>
        <div className="wrap">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 14, marginBottom: 32 }}>
            <div>
              <span className="sec-eyebrow">{t.newsSec.eyebrow}</span>
              <h2 style={{ margin: '4px 0 0' }}>{t.newsSec.title}</h2>
            </div>
            <Link href="/news" className="btn alt" style={{ color: 'var(--c-navy)', borderColor: 'var(--c-navy)' }}>
              {t.newsSec.all} →
            </Link>
          </div>

          {loadingNews ? (
            <div className="grid">
              {[1, 2, 3].map((i) => (
                <div key={i} className="card" style={{ opacity: 0.6, height: 160 }} />
              ))}
            </div>
          ) : (
            <div className="grid">
              {news.length === 0 ? (
                <div className="card" style={{ gridColumn: '1/-1', textAlign: 'center', padding: '36px' }}>
                  <p className="t">{t.empty}</p>
                </div>
              ) : (
                news.map((n) => (
                  <div className="card" key={n.id} style={{ borderLeft: '4px solid var(--c-navy)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                      <span className="tag">{n.kind}</span>
                      <span className="t" style={{ fontSize: '0.84rem' }}>
                        📅 {fmt(n.date, lang)}
                      </span>
                    </div>
                    <h3 style={{ fontSize: '1.2rem', color: 'var(--c-navy)', marginBottom: 8 }}>
                      {pick(n, 'title', lang)}
                    </h3>
                    {n.body && (
                      <p
                        className="t"
                        style={{
                          fontSize: '0.92rem',
                          lineClamp: 3,
                          display: '-webkit-box',
                          WebkitLineClamp: 3,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden',
                          lineHeight: 1.6,
                        }}
                      >
                        {pick(n, 'body', lang)}
                      </p>
                    )}
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </section>

      {/* SECTION 9: CAMPUS LIFE (GALLERY PREVIEW) */}
      <section className="pg" style={{ backgroundColor: 'var(--bg)', borderTop: '1px solid var(--line)' }}>
        <div className="wrap">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 14, marginBottom: 32 }}>
            <div>
              <span className="sec-eyebrow">{t.gallerySec.eyebrow}</span>
              <h2 style={{ margin: '4px 0 0' }}>{t.gallerySec.title}</h2>
            </div>
            <Link href="/gallery" className="btn alt" style={{ color: 'var(--c-navy)', borderColor: 'var(--c-navy)' }}>
              {t.gallerySec.all} →
            </Link>
          </div>

          {loadingGallery ? (
            <div className="tiles">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="tile" style={{ opacity: 0.6 }} />
              ))}
            </div>
          ) : gallery.length > 0 ? (
            <div className="tiles">
              {gallery.map((g) => (
                <div className="tile" key={g.id}>
                  <img
                    src={photoUrl(g.path)}
                    alt={pick(g, 'caption', lang) || 'Campus activity'}
                    loading="lazy"
                  />
                  {pick(g, 'caption', lang) && (
                    <span>{pick(g, 'caption', lang)}</span>
                  )}
                </div>
              ))}
            </div>
          ) : (
            // Default Visual Highlights if no images have been uploaded to Supabase Storage yet
            <div className="tiles">
              <div className="tile">
                <img src="/images/campus-hero.svg" alt="School Academic Block" />
                <span>{lang === 'ne' ? 'मुख्य शैक्षिक भवन तथा खेल मैदान' : 'Main Academic Block & Grounds'}</span>
              </div>
              <div className="tile" style={{ background: 'linear-gradient(135deg, var(--c-navy), var(--c-royal))', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <div style={{ textAlign: 'center', padding: 20 }}>
                  <div style={{ fontSize: '2.5rem', marginBottom: 8 }}>📚</div>
                  <strong style={{ color: '#FFFFFF', display: 'block' }}>
                    {lang === 'ne' ? 'अध्ययन कक्ष र पुस्तकालय' : 'Curriculum & Reading Library'}
                  </strong>
                </div>
                <span>{lang === 'ne' ? 'पुस्तकालय तथा अध्ययन' : 'Library & Study'}</span>
              </div>
              <div className="tile" style={{ background: 'linear-gradient(135deg, #1A3626, #2F593F)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <div style={{ textAlign: 'center', padding: 20 }}>
                  <div style={{ fontSize: '2.5rem', marginBottom: 8 }}>⚽</div>
                  <strong style={{ color: '#FFFFFF', display: 'block' }}>
                    {lang === 'ne' ? 'वार्षिक खेलकुद सप्ताह' : 'Annual Sports Week'}
                  </strong>
                </div>
                <span>{lang === 'ne' ? 'खेलकुद गतिविधि' : 'Sports & Athletics'}</span>
              </div>
              <div className="tile" style={{ background: 'linear-gradient(135deg, #3B2E1E, #61462A)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <div style={{ textAlign: 'center', padding: 20 }}>
                  <div style={{ fontSize: '2.5rem', marginBottom: 8 }}>💻</div>
                  <strong style={{ color: '#FFFFFF', display: 'block' }}>
                    {lang === 'ne' ? 'कम्प्युटर प्रयोगशाला' : 'Computer IT Laboratory'}
                  </strong>
                </div>
                <span>{lang === 'ne' ? 'कम्प्युटर सिकाइ' : 'Digital Learning'}</span>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* SECTION 10: ADMISSIONS CALL TO ACTION (CTA) */}
      <section className="pg" style={{ backgroundColor: 'var(--card)', borderTop: '1px solid var(--line)' }}>
        <div className="wrap">
          <div className="cta-banner">
            <div style={{ maxWidth: 640 }}>
              <span
                className="tag"
                style={{
                  background: 'rgba(214, 181, 109, 0.25)',
                  borderColor: 'var(--c-gold)',
                  color: '#FFFFFF',
                  marginBottom: 12,
                }}
              >
                🎓 {t.cta.badge}
              </span>
              <h2 style={{ color: '#FFFFFF', margin: '8px 0 10px', fontSize: 'clamp(1.7rem, 3.5vw, 2.3rem)' }}>
                {t.cta.title}
              </h2>
              <p style={{ color: '#E2E8F0', fontSize: '1.05rem', lineHeight: 1.65, margin: 0 }}>
                {t.cta.desc}
              </p>
            </div>

            <div className="row">
              <Link className="btn gold" href="/enquiry" style={{ fontSize: '1.04rem', padding: '14px 28px' }}>
                ✍️ {t.cta.btn}
              </Link>
              <a
                className="btn alt"
                href={`tel:${school.phone}`}
                style={{ color: '#FFFFFF', borderColor: '#FFFFFF', fontSize: '1.04rem', padding: '14px 24px' }}
              >
                📞 {t.cta.call}
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
