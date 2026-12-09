'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { supabase, fetchNewsSafe, isMissingSchemaError, formatSupabaseError } from '@/lib/supabase';
import { useT, useLang, pick, fmt } from '@/lib/lang';

export default function StudentPortalPage() {
  const t = useT();
  const { lang } = useLang();
  const pt = t.portals;

  const [user, setUser] = useState(undefined);
  const [student, setStudent] = useState(null);
  const [attendance, setAttendance] = useState([]);
  const [homework, setHomework] = useState([]);
  const [exams, setExams] = useState([]);
  const [grades, setGrades] = useState([]);
  const [resources, setResources] = useState([]);
  const [events, setEvents] = useState([]);
  const [achievements, setAchievements] = useState([]);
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

    async function loadStudentData() {
      setLoading(true);
      setError('');
      try {
        const { data: studRows, error: studErr } = await supabase
          .from('students')
          .select('id, roll_no, full_name, full_name_ne, class_id, guardian_name, classes(grade, section)')
          .eq('user_id', user.id)
          .limit(1);

        if (studErr) {
          if (isMissingSchemaError(studErr)) setMigrationMissing(true);
          else setError(formatSupabaseError(studErr));
          setLoading(false);
          return;
        }

        const st = studRows?.[0] || null;
        setStudent(st);

        if (st) {
          const [attRes, grdRes, hwRes, exRes, resRes] = await Promise.all([
            supabase.from('attendance').select('id, date, status').eq('student_id', st.id).order('date', { ascending: false }).limit(20),
            supabase.from('student_grades').select('id, exam_name, subject, marks_obtained, max_marks, grade_letter').eq('student_id', st.id),
            st.class_id
              ? supabase.from('homework').select('id, subject, title, title_ne, description, due_date').eq('class_id', st.class_id).order('due_date', { ascending: true })
              : Promise.resolve({ data: [] }),
            st.class_id
              ? supabase.from('exam_schedules').select('id, exam_name, subject, exam_date, start_time, room').eq('class_id', st.class_id).order('exam_date', { ascending: true })
              : Promise.resolve({ data: [] }),
            supabase.from('learning_resources').select('id, subject, title, title_ne, description, resource_url').order('created_at', { ascending: false }).limit(10),
          ]);
          setAttendance(attRes.data || []);
          setGrades(grdRes.data || []);
          setHomework(hwRes.data || []);
          setExams(exRes.data || []);
          setResources(resRes.data || []);
        }

        const [newsRes, achRes] = await Promise.all([
          fetchNewsSafe({ limit: 8 }),
          supabase.from('achievements').select('id, title, title_ne, category, year_bs').eq('guardian_consent', true).limit(4),
        ]);
        if (!newsRes.error) {
          setEvents((newsRes.data || []).filter((n) => (n.kind || '').toLowerCase() === 'event').slice(0, 4));
        }
        if (!achRes.error) setAchievements(achRes.data || []);
      } catch (err) {
        setError(formatSupabaseError(err));
      }
      setLoading(false);
    }

    loadStudentData();
  }, [user]);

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
            <h1>{pt.studentTitle}</h1>
            <p className="t" style={{ marginBottom: 22 }}>{pt.studentSub}</p>
            <Link href="/login" className="btn gold">🔐 {t.nav.login}</Link>
          </div>
        </div>
      </section>
    );
  }

  const presentCount = attendance.filter((a) => a.status === 'present').length;

  return (
    <section className="pg">
      <div className="wrap">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 14, marginBottom: 28 }}>
          <div>
            <span className="sec-eyebrow">Student Workspace</span>
            <h1 style={{ margin: '4px 0 6px', fontSize: 'clamp(1.8rem, 4vw, 2.4rem)' }}>{pt.studentTitle}</h1>
            <p className="t" style={{ margin: 0 }}>{pt.studentSub}</p>
          </div>
          <Link href="/login" className="btn alt">👤 {user.email}</Link>
        </div>

        {migrationMissing && <div className="ok" style={{ marginBottom: 24 }}>ℹ️ {pt.migrationPending}</div>}
        {error && <div className="ok" style={{ borderColor: '#DC2626', color: '#991B1B', marginBottom: 24 }}>⚠️ {error}</div>}

        {!migrationMissing && !student ? (
          <div className="card" style={{ padding: 32, textAlign: 'center' }}>
            <p className="t" style={{ marginBottom: 16 }}>{pt.notLinked}</p>
            <Link href="/contact" className="btn">{t.nav.contact}</Link>
          </div>
        ) : student ? (
          <>
            <div className="admin-metrics-grid">
              <div className="admin-metric-card">
                <div>
                  <div className="admin-metric-val" style={{ fontSize: '1.35rem' }}>
                    {lang === 'ne' && student.full_name_ne ? student.full_name_ne : student.full_name}
                  </div>
                  <div className="admin-metric-label">
                    {student.classes ? `${student.classes.grade} (${student.classes.section})` : 'Student'} · Roll {student.roll_no || '-'}
                  </div>
                </div>
                <div className="admin-metric-icon">🎒</div>
              </div>
              <div className="admin-metric-card" style={{ borderTopColor: 'var(--c-gold)' }}>
                <div>
                  <div className="admin-metric-val">{attendance.length ? `${presentCount}/${attendance.length}` : '0'}</div>
                  <div className="admin-metric-label">{lang === 'ne' ? 'उपस्थिति' : 'Attendance'}</div>
                </div>
                <div className="admin-metric-icon">✅</div>
              </div>
              <div className="admin-metric-card" style={{ borderTopColor: 'var(--c-royal)' }}>
                <div>
                  <div className="admin-metric-val">{homework.length}</div>
                  <div className="admin-metric-label">{lang === 'ne' ? 'गृहकार्य' : 'Homework'}</div>
                </div>
                <div className="admin-metric-icon">📝</div>
              </div>
              <div className="admin-metric-card" style={{ borderTopColor: '#059669' }}>
                <div>
                  <div className="admin-metric-val">{resources.length}</div>
                  <div className="admin-metric-label">{lang === 'ne' ? 'अध्ययन सामग्री' : 'Resources'}</div>
                </div>
                <div className="admin-metric-icon">📚</div>
              </div>
            </div>

            <div className="grid">
              <div className="card">
                <h3>📝 {lang === 'ne' ? 'गृहकार्य र असाइनमेन्ट' : 'Homework & Assignments'}</h3>
                {homework.length === 0 ? <p className="t">{t.empty}</p> : homework.map((h) => (
                  <div key={h.id} style={{ padding: '10px 0', borderBottom: '1px solid var(--line)' }}>
                    <strong>{h.subject}: {pick(h, 'title', lang)}</strong>
                    {h.due_date && <div className="t" style={{ fontSize: '0.82rem' }}>Due: {fmt(h.due_date, lang)}</div>}
                    {h.description && <p style={{ fontSize: '0.88rem', marginTop: 4 }}>{h.description}</p>}
                  </div>
                ))}
              </div>

              <div className="card">
                <h3>🗓️ {lang === 'ne' ? 'परीक्षा समयसारिणी' : 'Examination Timetable'}</h3>
                {exams.length === 0 ? <p className="t">{t.empty}</p> : exams.map((ex) => (
                  <div key={ex.id} style={{ padding: '10px 0', borderBottom: '1px solid var(--line)' }}>
                    <strong>{ex.subject}</strong> — <span className="t">{ex.exam_name}</span>
                    <div className="t" style={{ fontSize: '0.84rem' }}>📅 {fmt(ex.exam_date, lang)} · ⏰ {ex.start_time}</div>
                  </div>
                ))}
              </div>

              <div className="card">
                <h3>📈 {lang === 'ne' ? 'शैक्षिक प्रगति' : 'Academic Progress'}</h3>
                {grades.length === 0 ? <p className="t">{t.empty}</p> : grades.map((g) => (
                  <div key={g.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--line)' }}>
                    <span><strong>{g.subject}</strong> ({g.exam_name})</span>
                    <strong>{g.marks_obtained}/{g.max_marks} {g.grade_letter ? `(${g.grade_letter})` : ''}</strong>
                  </div>
                ))}
              </div>

              <div className="card">
                <h3>📚 {lang === 'ne' ? 'सिकाइ सामग्रीहरू' : 'Learning Resources'}</h3>
                {resources.length === 0 ? <p className="t">{t.empty}</p> : resources.map((r) => (
                  <div key={r.id} style={{ padding: '8px 0', borderBottom: '1px solid var(--line)' }}>
                    <a href={r.resource_url} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--c-royal)', fontWeight: 700 }}>
                      🔗 {r.subject}: {pick(r, 'title', lang)}
                    </a>
                    {r.description && <p className="t" style={{ fontSize: '0.84rem', margin: '4px 0 0' }}>{r.description}</p>}
                  </div>
                ))}
              </div>
            </div>
          </>
        ) : null}

        <div className="two" style={{ marginTop: 28 }}>
          <div className="card">
            <h3>📅 {t.eventsSec.title}</h3>
            {events.length === 0 ? <p className="t">{t.eventsSec.empty}</p> : events.map((ev) => (
              <Link key={ev.id} href={`/news/${ev.id}`} style={{ display: 'block', padding: '8px 0', borderBottom: '1px solid var(--line)' }}>
                <strong>{pick(ev, 'title', lang)}</strong>
                <div className="t" style={{ fontSize: '0.82rem' }}>{fmt(ev.date, lang)}</div>
              </Link>
            ))}
          </div>
          <div className="card">
            <h3>🏆 {t.achievementsSec.title}</h3>
            {achievements.length === 0 ? <p className="t">{t.achievementsSec.empty}</p> : achievements.map((a) => (
              <div key={a.id} style={{ padding: '8px 0', borderBottom: '1px solid var(--line)' }}>
                <span className="tag">{a.category}</span> <strong>{pick(a, 'title', lang)}</strong>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
