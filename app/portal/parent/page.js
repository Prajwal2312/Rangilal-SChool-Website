'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { supabase, fetchNewsSafe, isMissingSchemaError, formatSupabaseError } from '@/lib/supabase';
import { useT, useLang, pick, fmt } from '@/lib/lang';

export default function ParentPortalPage() {
  const t = useT();
  const { lang } = useLang();
  const pt = t.portals;

  const [user, setUser] = useState(undefined);
  const [children, setChildren] = useState([]);
  const [selectedChildId, setSelectedChildId] = useState('');
  const [attendance, setAttendance] = useState([]);
  const [grades, setGrades] = useState([]);
  const [homework, setHomework] = useState([]);
  const [exams, setExams] = useState([]);
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [migrationMissing, setMigrationMissing] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setUser(data.session?.user ?? null));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => setUser(session?.user ?? null));
    return () => sub.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    async function loadParentData() {
      setLoading(true);
      setError('');
      try {
        const { data: links, error: linkErr } = await supabase
          .from('parent_students')
          .select('student_id')
          .eq('parent_user_id', user.id);

        if (linkErr) {
          if (isMissingSchemaError(linkErr)) setMigrationMissing(true);
          else setError(formatSupabaseError(linkErr));
          setLoading(false);
          return;
        }

        const studentIds = (links || []).map((l) => l.student_id);
        if (studentIds.length > 0) {
          const { data: studs } = await supabase
            .from('students')
            .select('id, roll_no, full_name, full_name_ne, class_id, guardian_name, classes(grade, section)')
            .in('id', studentIds);
          const list = studs || [];
          setChildren(list);
          if (list.length > 0) setSelectedChildId(list[0].id);
        }

        const newsRes = await fetchNewsSafe({ limit: 5 });
        if (!newsRes.error) setNotices(newsRes.data || []);
      } catch (err) {
        setError(formatSupabaseError(err));
      }
      setLoading(false);
    }

    loadParentData();
  }, [user]);

  useEffect(() => {
    if (!selectedChildId) return;
    const child = children.find((c) => c.id === selectedChildId);
    if (!child) return;

    async function loadChildDetails() {
      const [attRes, grdRes, hwRes, exRes] = await Promise.all([
        supabase.from('attendance').select('id, date, status, remarks').eq('student_id', child.id).order('date', { ascending: false }).limit(20),
        supabase.from('student_grades').select('id, exam_name, subject, marks_obtained, max_marks, grade_letter, remarks').eq('student_id', child.id).order('created_at', { ascending: false }),
        child.class_id
          ? supabase.from('homework').select('id, subject, title, title_ne, description, due_date').eq('class_id', child.class_id).order('due_date', { ascending: true })
          : Promise.resolve({ data: [] }),
        child.class_id
          ? supabase.from('exam_schedules').select('id, exam_name, subject, exam_date, start_time, room').eq('class_id', child.class_id).order('exam_date', { ascending: true })
          : Promise.resolve({ data: [] }),
      ]);
      setAttendance(attRes.data || []);
      setGrades(grdRes.data || []);
      setHomework(hwRes.data || []);
      setExams(exRes.data || []);
    }

    loadChildDetails();
  }, [selectedChildId, children]);

  if (user === undefined || loading) {
    return (
      <section className="pg">
        <div className="wrap"><div className="card skeleton" style={{ height: 220 }} /></div>
      </section>
    );
  }

  if (!user) {
    return (
      <section className="pg">
        <div className="wrap" style={{ maxWidth: 520, textAlign: 'center' }}>
          <div className="card" style={{ padding: '36px 28px', borderTop: '5px solid var(--c-navy)' }}>
            <h1>{pt.parentTitle}</h1>
            <p className="t" style={{ marginBottom: 22 }}>{pt.parentSub}</p>
            <Link href="/login" className="btn gold">🔐 {t.nav.login}</Link>
          </div>
        </div>
      </section>
    );
  }

  const activeChild = children.find((c) => c.id === selectedChildId);
  const presentCount = attendance.filter((a) => a.status === 'present').length;

  return (
    <section className="pg">
      <div className="wrap">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 14, marginBottom: 28 }}>
          <div>
            <span className="sec-eyebrow">Parent Access</span>
            <h1 style={{ margin: '4px 0 6px', fontSize: 'clamp(1.8rem, 4vw, 2.4rem)' }}>{pt.parentTitle}</h1>
            <p className="t" style={{ margin: 0 }}>{pt.parentSub}</p>
          </div>
          <div className="row">
            <Link href="/login" className="btn alt">👤 {user.email}</Link>
          </div>
        </div>

        {migrationMissing && <div className="ok" style={{ marginBottom: 24 }}>ℹ️ {pt.migrationPending}</div>}
        {error && <div className="ok" style={{ borderColor: '#DC2626', color: '#991B1B', marginBottom: 24 }}>⚠️ {error}</div>}

        {!migrationMissing && children.length === 0 ? (
          <div className="card" style={{ padding: 32, textAlign: 'center' }}>
            <p className="t" style={{ marginBottom: 16 }}>{pt.notLinked}</p>
            <Link href="/contact" className="btn">{t.nav.contact}</Link>
          </div>
        ) : activeChild ? (
          <>
            {children.length > 1 && (
              <div className="filter-bar">
                {children.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    className={`filter-btn ${c.id === selectedChildId ? 'active' : ''}`}
                    onClick={() => setSelectedChildId(c.id)}
                  >
                    🎓 {lang === 'ne' && c.full_name_ne ? c.full_name_ne : c.full_name}
                  </button>
                ))}
              </div>
            )}

            {/* Child Overview Metrics */}
            <div className="admin-metrics-grid">
              <div className="admin-metric-card" style={{ borderTopColor: 'var(--c-navy)' }}>
                <div>
                  <div className="admin-metric-val" style={{ fontSize: '1.4rem' }}>
                    {lang === 'ne' && activeChild.full_name_ne ? activeChild.full_name_ne : activeChild.full_name}
                  </div>
                  <div className="admin-metric-label">
                    {activeChild.classes ? `${activeChild.classes.grade} (${activeChild.classes.section})` : 'Student'} · Roll {activeChild.roll_no || '-'}
                  </div>
                </div>
                <div className="admin-metric-icon">🎓</div>
              </div>
              <div className="admin-metric-card" style={{ borderTopColor: 'var(--c-gold)' }}>
                <div>
                  <div className="admin-metric-val">{attendance.length ? `${presentCount}/${attendance.length}` : '0'}</div>
                  <div className="admin-metric-label">{lang === 'ne' ? 'हाजिरी विवरण' : 'Recent Attendance'}</div>
                </div>
                <div className="admin-metric-icon">📅</div>
              </div>
              <div className="admin-metric-card" style={{ borderTopColor: 'var(--c-royal)' }}>
                <div>
                  <div className="admin-metric-val">{homework.length}</div>
                  <div className="admin-metric-label">{lang === 'ne' ? 'गृहकार्य' : 'Active Homework'}</div>
                </div>
                <div className="admin-metric-icon">📘</div>
              </div>
              <div className="admin-metric-card" style={{ borderTopColor: '#059669' }}>
                <div>
                  <div className="admin-metric-val">{grades.length}</div>
                  <div className="admin-metric-label">{lang === 'ne' ? 'नतिजा रेकर्ड' : 'Grade Records'}</div>
                </div>
                <div className="admin-metric-icon">📊</div>
              </div>
            </div>

            <div className="grid">
              {/* Attendance Records */}
              <div className="card">
                <h3>📅 {lang === 'ne' ? 'हाजिरी विवरण' : 'Attendance Records'}</h3>
                {attendance.length === 0 ? (
                  <p className="t">{t.empty}</p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {attendance.slice(0, 8).map((a) => (
                      <div key={a.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--line)' }}>
                        <span>{fmt(a.date, lang)}</span>
                        <span className="tag">{a.status}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Homework */}
              <div className="card">
                <h3>📘 {lang === 'ne' ? 'गृहकार्य' : 'Homework Assignments'}</h3>
                {homework.length === 0 ? (
                  <p className="t">{t.empty}</p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {homework.map((h) => (
                      <div key={h.id} style={{ padding: '10px', background: 'var(--bg)', borderRadius: 'var(--radius-sm)' }}>
                        <strong>{h.subject}: {pick(h, 'title', lang)}</strong>
                        {h.due_date && <div className="t" style={{ fontSize: '0.82rem' }}>Due: {fmt(h.due_date, lang)}</div>}
                        {h.description && <p style={{ fontSize: '0.88rem', marginTop: 4 }}>{h.description}</p>}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Academic Performance */}
              <div className="card">
                <h3>📊 {lang === 'ne' ? 'शैक्षिक प्रगति' : 'Academic Performance'}</h3>
                {grades.length === 0 ? (
                  <p className="t">{t.empty}</p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {grades.map((g) => (
                      <div key={g.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--line)' }}>
                        <div>
                          <strong>{g.subject}</strong>
                          <div className="t" style={{ fontSize: '0.8rem' }}>{g.exam_name}</div>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                          <strong>{g.marks_obtained}/{g.max_marks}</strong>
                          {g.grade_letter && <div className="tag" style={{ marginLeft: 6 }}>{g.grade_letter}</div>}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Examination Schedules */}
              <div className="card">
                <h3>🗓️ {lang === 'ne' ? 'परीक्षा तालिका' : 'Examination Schedule'}</h3>
                {exams.length === 0 ? (
                  <p className="t">{t.empty}</p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {exams.map((ex) => (
                      <div key={ex.id} style={{ padding: '8px 0', borderBottom: '1px solid var(--line)' }}>
                        <strong>{ex.subject}</strong> — <span className="t">{ex.exam_name}</span>
                        <div className="t" style={{ fontSize: '0.84rem' }}>
                          📅 {fmt(ex.exam_date, lang)} · ⏰ {ex.start_time} {ex.room ? `· Room ${ex.room}` : ''}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </>
        ) : null}

        {/* School Announcements & Notifications */}
        <div className="card" style={{ marginTop: 28, borderLeft: '4px solid var(--c-gold)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <h3 style={{ margin: 0 }}>📢 {t.latest}</h3>
            <Link href="/news" className="btn-edit">{t.newsSec.all}</Link>
          </div>
          {notices.length === 0 ? (
            <p className="t">{t.empty}</p>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(240px, 100%), 1fr))', gap: 12 }}>
              {notices.map((n) => (
                <Link key={n.id} href={`/news/${n.id}`} style={{ padding: 12, background: 'var(--bg)', borderRadius: 'var(--radius-sm)' }}>
                  <span className="tag" style={{ marginBottom: 6 }}>{n.kind}</span>
                  <div style={{ fontWeight: 700 }}>{pick(n, 'title', lang)}</div>
                  <div className="t" style={{ fontSize: '0.82rem' }}>{fmt(n.date, lang)}</div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
