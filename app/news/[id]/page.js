'use client';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { supabase, formatSupabaseError } from '@/lib/supabase';
import { useT, useLang, pick, fmt } from '@/lib/lang';
import { school } from '@/lib/school';

export default function NewsDetailPage() {
  const { id } = useParams();
  const t = useT();
  const { lang } = useLang();
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    supabase
      .from('news')
      .select('id, title, title_ne, body, body_ne, kind, date, created_at')
      .eq('id', id)
      .single()
      .then(({ data, error }) => {
        setLoading(false);
        if (error) setError(formatSupabaseError(error));
        else setItem(data);
      })
      .catch((err) => {
        setLoading(false);
        setError(formatSupabaseError(err));
      });
  }, [id]);

  return (
    <section className="pg">
      <div className="wrap" style={{ maxWidth: 840 }}>
        {/* Navigation Breadcrumb */}
        <div style={{ marginBottom: 28 }}>
          <Link
            href="/news"
            style={{
              color: 'var(--c-royal)',
              fontWeight: 600,
              fontSize: '0.94rem',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
            }}
          >
            ← {lang === 'ne' ? 'सबै समाचार तथा सूचनाहरू' : 'Back to News & Events'}
          </Link>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="card" style={{ opacity: 0.6, padding: '40px 30px' }}>
            <div style={{ height: 24, width: '30%', background: 'var(--line)', borderRadius: 4, marginBottom: 16 }} />
            <div style={{ height: 36, width: '80%', background: 'var(--line)', borderRadius: 4, marginBottom: 20 }} />
            <div style={{ height: 100, width: '100%', background: 'var(--line)', borderRadius: 4 }} />
          </div>
        )}

        {/* Error or Not Found State */}
        {!loading && (error || !item) && (
          <div className="card" style={{ textAlign: 'center', padding: '48px 24px' }}>
            <h2 style={{ color: 'var(--c-navy)' }}>
              {lang === 'ne' ? 'सूचना फेला परेन' : 'Announcement Not Found'}
            </h2>
            <p className="t" style={{ marginBottom: 20 }}>
              {lang === 'ne'
                ? 'तपाईंले खोज्नुभएको सूचना हटाइएको वा उपलब्ध नभएको हुन सक्छ।'
                : 'The announcement you requested may have been removed or does not exist.'}
            </p>
            <Link className="btn gold" href="/news">
              {lang === 'ne' ? 'सबै समाचार हेर्नुहोस्' : 'View All Notices'}
            </Link>
          </div>
        )}

        {/* Full Notice Content */}
        {!loading && item && (
          <article
            className="card"
            style={{
              padding: '36px 32px',
              borderTop: '5px solid var(--c-navy)',
              boxShadow: 'var(--shadow-md)',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 12,
                marginBottom: 16,
                borderBottom: '1px solid var(--line)',
                paddingBottom: 14,
              }}
            >
              <span className="tag" style={{ fontSize: '0.82rem', padding: '4px 12px' }}>
                {item.kind}
              </span>
              <span className="t" style={{ fontSize: '0.92rem', fontWeight: 600 }}>
                📅 {fmt(item.date, lang)}
              </span>
            </div>

            <h1
              style={{
                fontSize: 'clamp(1.8rem, 4vw, 2.4rem)',
                color: 'var(--c-navy)',
                margin: '0 0 20px',
                lineHeight: 1.3,
              }}
            >
              {pick(item, 'title', lang)}
            </h1>

            {item.body ? (
              <div
                style={{
                  fontSize: '1.12rem',
                  lineHeight: 1.85,
                  color: 'var(--fg)',
                  whiteSpace: 'pre-line',
                  marginBottom: 32,
                }}
              >
                {pick(item, 'body', lang)}
              </div>
            ) : (
              <p className="t" style={{ fontStyle: 'italic', marginBottom: 32 }}>
                {lang === 'ne' ? 'थप विवरण उपलब्ध छैन।' : 'No additional details provided.'}
              </p>
            )}

            {/* School Office Verification Seal */}
            <div
              style={{
                borderTop: '1px solid var(--line)',
                paddingTop: 20,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 14,
                backgroundColor: 'var(--bg)',
                padding: '16px 20px',
                borderRadius: 'var(--radius-sm)',
              }}
            >
              <div>
                <strong style={{ color: 'var(--c-navy)', display: 'block' }}>
                  {school.name}
                </strong>
                <span className="t" style={{ fontSize: '0.88rem' }}>
                  {school.addr} · 📞 {school.phone}
                </span>
              </div>
              <Link href="/contact" className="btn alt" style={{ fontSize: '0.86rem', padding: '8px 16px' }}>
                {lang === 'ne' ? 'सम्पर्क राख्नुहोस्' : 'Contact Office'}
              </Link>
            </div>
          </article>
        )}
      </div>
    </section>
  );
}
