'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { supabase, isMissingSchemaError, formatSupabaseError } from '@/lib/supabase';
import { useT, useLang, pick } from '@/lib/lang';
import { school } from '@/lib/school';

const VERIFIED_SEED = [
  {
    id: 'seed-2016',
    year_bs: '2016 BS',
    year_ad: '1959/1960 AD',
    title: 'Foundation of Shree Rangilal Secondary School',
    title_ne: 'श्री रंगीलाल माध्यमिक विद्यालयको स्थापना',
    description:
      'Established in Shivraj-11, Kapilvastu, Lumbini Province, Nepal as a community secondary institution dedicated to accessible education.',
    description_ne:
      'कपिलवस्तुको शिवराज–११, लुम्बिनी प्रदेशमा स्थानीय बालबालिकाको शिक्षाका लागि सामुदायिक विद्यालयको स्थापना।',
    category: 'Establishment',
    sort: 1,
    isVerifiedSeed: true,
  },
];

export default function TimelinePage() {
  const t = useT();
  const { lang } = useLang();
  const ts = t.timelineSec;

  const [events, setEvents] = useState(null);
  const [filter, setFilter] = useState('ALL');
  const [error, setError] = useState('');
  const [migrationNote, setMigrationNote] = useState(false);

  useEffect(() => {
    supabase
      .from('timeline_events')
      .select('id, year_bs, year_ad, title, title_ne, description, description_ne, category, sort')
      .order('sort', { ascending: true })
      .then(({ data, error: err }) => {
        if (err) {
          if (isMissingSchemaError(err)) {
            setEvents(VERIFIED_SEED);
            setMigrationNote(true);
          } else {
            setError(formatSupabaseError(err));
            setEvents(VERIFIED_SEED);
          }
        } else {
          setEvents(data && data.length > 0 ? data : VERIFIED_SEED);
        }
      })
      .catch(() => {
        setEvents(VERIFIED_SEED);
      });
  }, []);

  const categories = [
    { key: 'ALL', label: lang === 'ne' ? 'सबै कोसेढुङ्गा' : 'All Milestones' },
    { key: 'Establishment', label: lang === 'ne' ? 'स्थापना' : 'Establishment' },
    { key: 'Academic', label: lang === 'ne' ? 'शैक्षिक विकास' : 'Academic' },
    { key: 'Infrastructure', label: lang === 'ne' ? 'भौतिक पूर्वाधार' : 'Infrastructure' },
    { key: 'Achievement', label: lang === 'ne' ? 'उपलब्धि' : 'Achievement' },
  ];

  const list = (events || []).filter((item) => filter === 'ALL' || item.category === filter);

  return (
    <section className="pg">
      <div className="wrap" style={{ maxWidth: 920 }}>
        <div className="sec-head" style={{ marginBottom: 32 }}>
          <span className="sec-eyebrow">{ts.eyebrow}</span>
          <h1 style={{ fontSize: 'clamp(1.9rem, 4vw, 2.7rem)', margin: '0 0 10px' }}>{ts.title}</h1>
          <p style={{ maxWidth: '66ch', color: 'var(--mut)', margin: 0 }}>{ts.sub}</p>
        </div>

        <div className="filter-bar" role="tablist" aria-label="Timeline Category Filters">
          {categories.map((c) => (
            <button
              key={c.key}
              type="button"
              role="tab"
              aria-selected={filter === c.key}
              className={`filter-btn ${filter === c.key ? 'active' : ''}`}
              onClick={() => setFilter(c.key)}
            >
              {c.label}
            </button>
          ))}
        </div>

        {error && (
          <div className="ok" style={{ background: 'rgba(220, 38, 38, 0.1)', borderColor: '#DC2626', color: '#991B1B', marginBottom: 24 }}>
            ⚠️ {error}
          </div>
        )}

        {migrationNote && (
          <div className="ok" style={{ marginBottom: 24 }}>
            ℹ️ {lang === 'ne'
              ? 'स्थापना वर्ष (२०१६ वि.सं.) बाहेकका थप ऐतिहासिक विवरणहरू प्रशासन ड्यासबोर्डबाट थप्न सकिन्छ।'
              : 'Showing verified institutional foundation milestone (2016 BS). Administrators can add additional historical milestones via the Admin Dashboard once database migration runs.'}
          </div>
        )}

        {events === null ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            {[1, 2].map((i) => (
              <div key={i} className="card skeleton" style={{ height: 120 }} />
            ))}
          </div>
        ) : list.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '42px 20px' }}>
            <p className="t" style={{ margin: 0 }}>{ts.empty}</p>
          </div>
        ) : (
          <div className="timeline-track">
            {list.map((item) => (
              <article
                key={item.id}
                className="card timeline-item"
                style={{ borderLeft: '4px solid var(--c-gold)', padding: '24px 26px' }}
              >
                <div className="timeline-dot" aria-hidden="true" />
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <span className="tag">{item.year_bs}</span>
                    {item.year_ad && (
                      <span className="t" style={{ fontSize: '0.84rem', fontWeight: 600 }}>({item.year_ad})</span>
                    )}
                  </div>
                  <span className="badge-priority normal">{item.category}</span>
                </div>
                <h2 style={{ fontSize: '1.35rem', margin: '0 0 8px' }}>{pick(item, 'title', lang)}</h2>
                <p style={{ lineHeight: 1.75, margin: 0 }}>{pick(item, 'description', lang)}</p>
              </article>
            ))}
          </div>
        )}

        <div className="card" style={{ marginTop: 36, backgroundColor: 'var(--bg-subtle)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14 }}>
          <div>
            <strong style={{ display: 'block', marginBottom: 4 }}>{school.name}</strong>
            <span className="t">{lang === 'ne' ? 'थप ऐतिहासिक जानकारी प्रशासनद्वारा अद्यावधिक गरिन्छ।' : 'School administrators can add, edit, or organize milestones in the Admin Dashboard.'}</span>
          </div>
          <div className="row">
            <Link href="/about" className="btn alt">{t.nav.about}</Link>
            <Link href="/admin" className="btn gold">{t.login.roleAdmin}</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
