'use client';
import { useEffect, useState } from 'react';
import { supabase, photoUrl, isMissingSchemaError, formatSupabaseError } from '@/lib/supabase';
import { useT, useLang, pick } from '@/lib/lang';

const CATEGORIES = [
  'Academic Excellence',
  'Sports',
  'Cultural Activities',
  'Competitions',
  'Creative Arts',
  'Student Projects',
  'Awards and Recognition',
];

export default function AchievementsPage() {
  const t = useT();
  const { lang } = useLang();
  const a = t.achievementsSec;

  const [items, setItems] = useState(null);
  const [category, setCategory] = useState('ALL');
  const [yearFilter, setYearFilter] = useState('ALL');
  const [activeItem, setActiveItem] = useState(null);
  const [error, setError] = useState('');
  const [migrationNote, setMigrationNote] = useState(false);

  useEffect(() => {
    supabase
      .from('achievements')
      .select('id, title, title_ne, category, year_bs, description, description_ne, photo_path, guardian_consent, created_at')
      .eq('guardian_consent', true)
      .order('created_at', { ascending: false })
      .then(({ data, error: err }) => {
        if (err) {
          if (isMissingSchemaError(err)) {
            setMigrationNote(true);
            setItems([]);
          } else {
            setError(formatSupabaseError(err));
            setItems([]);
          }
        } else {
          setItems(data || []);
        }
      })
      .catch((err) => {
        setError(formatSupabaseError(err));
        setItems([]);
      });
  }, []);

  const years = Array.from(new Set((items || []).map((x) => x.year_bs).filter(Boolean)));
  const filtered = (items || []).filter((x) => {
    const matchCat = category === 'ALL' || x.category === category;
    const matchYear = yearFilter === 'ALL' || x.year_bs === yearFilter;
    return matchCat && matchYear;
  });

  return (
    <section className="pg">
      <div className="wrap">
        <div className="sec-head" style={{ marginBottom: 28 }}>
          <span className="sec-eyebrow">{a.eyebrow}</span>
          <h1 style={{ fontSize: 'clamp(1.9rem, 4vw, 2.7rem)', margin: '0 0 10px' }}>{a.title}</h1>
          <p style={{ maxWidth: '66ch', color: 'var(--mut)', margin: 0 }}>{a.sub}</p>
        </div>

        {/* Child Privacy Notice */}
        <div className="card" style={{ borderLeft: '4px solid var(--c-royal)', backgroundColor: 'var(--bg-subtle)', padding: '14px 18px', marginBottom: 24 }}>
          <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>
            🛡️ {lang === 'ne'
              ? 'बाल गोपनीयता सुरक्षा: अभिभावकको स्पष्ट अनुमति प्राप्त भएपछि मात्र विद्यार्थीका उपलब्धि तथा तस्बिरहरू यहाँ प्रकाशित गरिन्छन्।'
              : 'Student Privacy Policy: Identifiable student achievements and photographs are published only after verified guardian permission.'}
          </span>
        </div>

        {/* Category & Year Filters */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14, marginBottom: 24 }}>
          <div className="filter-bar" style={{ marginBottom: 0 }} role="tablist" aria-label="Achievement Categories">
            <button
              type="button"
              role="tab"
              aria-selected={category === 'ALL'}
              className={`filter-btn ${category === 'ALL' ? 'active' : ''}`}
              onClick={() => setCategory('ALL')}
            >
              {lang === 'ne' ? 'सबै विधा' : 'All Categories'}
            </button>
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={category === cat}
                className={`filter-btn ${category === cat ? 'active' : ''}`}
                onClick={() => setCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          {years.length > 0 && (
            <div style={{ minWidth: 160 }}>
              <select aria-label="Filter by Year" value={yearFilter} onChange={(e) => setYearFilter(e.target.value)}>
                <option value="ALL">{lang === 'ne' ? 'सबै वर्ष' : 'All Years'}</option>
                {years.map((y) => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </div>
          )}
        </div>

        {error && (
          <div className="ok" style={{ background: 'rgba(220, 38, 38, 0.1)', borderColor: '#DC2626', color: '#991B1B', marginBottom: 20 }}>
            ⚠️ {error}
          </div>
        )}

        {migrationNote && (
          <div className="ok" style={{ marginBottom: 20 }}>
            ℹ️ {lang === 'ne'
              ? 'विद्यार्थी उपलब्धि तालिका सेटअप भएपछि प्रशासन ड्यासबोर्डबाट उपलब्धिहरू प्रकाशित गर्न सकिनेछ।'
              : 'Student Achievement Centre is ready. Run the Supabase migration script to start publishing consented achievements from the Admin Dashboard.'}
          </div>
        )}

        {items === null ? (
          <div className="grid">
            {[1, 2, 3].map((i) => (
              <div key={i} className="card skeleton" style={{ height: 220 }} />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '48px 20px' }}>
            <p className="t" style={{ fontSize: '1.05rem', margin: 0 }}>{a.empty}</p>
          </div>
        ) : (
          <div className="grid">
            {filtered.map((item) => {
              const img = item.photo_path ? photoUrl(item.photo_path) : '';
              return (
                <article
                  key={item.id}
                  className="card"
                  style={{ borderTop: '4px solid var(--c-gold)', padding: 0, overflow: 'hidden' }}
                >
                  {img && (
                    <div
                      style={{ height: 190, overflow: 'hidden', background: 'var(--c-navy)', cursor: 'pointer' }}
                      onClick={() => setActiveItem(item)}
                    >
                      <img
                        src={img}
                        alt={pick(item, 'title', lang)}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        loading="lazy"
                      />
                    </div>
                  )}
                  <div style={{ padding: '22px 24px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                      <span className="tag">{item.category}</span>
                      {item.year_bs && <span className="t" style={{ fontSize: '0.84rem', fontWeight: 600 }}>{item.year_bs}</span>}
                    </div>
                    <h2 style={{ fontSize: '1.22rem', margin: '0 0 8px' }}>{pick(item, 'title', lang)}</h2>
                    <p style={{ fontSize: '0.94rem', lineHeight: 1.65, flex: 1 }}>{pick(item, 'description', lang)}</p>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {activeItem && (
          <div className="lightbox-backdrop" onClick={() => setActiveItem(null)} role="dialog" aria-modal="true">
            <div className="lightbox-dialog" onClick={(e) => e.stopPropagation()}>
              <button type="button" className="lightbox-close" onClick={() => setActiveItem(null)} aria-label="Close">
                ✕
              </button>
              <img src={photoUrl(activeItem.photo_path)} alt={pick(activeItem, 'title', lang)} className="lightbox-img" />
              <div className="lightbox-caption">
                <strong>{pick(activeItem, 'title', lang)}</strong>
                {pick(activeItem, 'description', lang) && (
                  <p style={{ margin: '6px 0 0', fontSize: '0.92rem', color: '#CBD5E1' }}>
                    {pick(activeItem, 'description', lang)}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
