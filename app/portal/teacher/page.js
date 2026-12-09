'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { supabase, isMissingSchemaError, formatSupabaseError } from '@/lib/supabase';
import { useT, useLang, pick, fmt } from '@/lib/lang';

export default function TeacherPortalPage() {
  const t = useT();
  const { lang } = useLang();
  const pt = t.portals;

  const [user, setUser] = useState(undefined);
  const [profile, setProfile] = useState(null);
  const [classes, setClasses] = useState([]);
  const [selectedClassId, setSelectedClassId] = useState('');
  const [students, setStudents] = useState([]);
  const [homework, setHomework] = useState([]);
  const [loading, setLoading] = useState(true);
  const [migrationMissing, setMigrationMissing] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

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

    async function loadTeacher() {
      setLoading(true);
      const { data: profRows, error: profErr } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('user_id', user.id)
        .limit(1);

      if (profErr) {
        if (isMissingSchemaError(profErr)) setMigrationMissing(true);
        else setStatusMsg(formatSupabaseError(profErr));
        setLoading(false);
        return;
      }

      setProfile(profRows?.[0] || null);
      const { data: cls } = await supabase
        .from('classes')
        .select('id, grade, section, academic_year')
        .eq('teacher_id', user.id)
        .order('grade', { ascending: true });

      const clsList = cls || [];
      setClasses(clsList);
      if (clsList.length > 0) setSelectedClassId(clsList[0].id);
      setLoading(false);
    }

    loadTeacher();
  }, [user]);

  useEffect(() => {
    if (!selectedClassId) return;
    Promise.all([
      supabase.from('students').select('id, roll_no, full_name, full_name_ne').eq('class_id', selectedClassId).order('roll_no', { ascending: true }),
      supabase.from('homework').select('id, subject, title, due_date').eq('class_id', selectedClassId).order('created_at', { ascending: false }),
    ]).then(([studRes, hwRes]) => {
      setStudents(studRes.data || []);
      setHomework(hwRes.data || []);
    });
  }, [selectedClassId]);

  async function markAttendance(studentId, status) {
    setStatusMsg('');
    const today = new Date().toISOString().split('T')[0];
    const { error } = await supabase.from('attendance').upsert(
      { student_id: studentId, date: today, status, marked_by: user.id },
      { onConflict: 'student_id,date' }
    );
    if (error) setStatusMsg('⚠️ ' + formatSupabaseError(error));
    else setStatusMsg(`✅ Attendance saved (${status}) for today (${today}).`);
  }

  async function postHomework(ev) {
    ev.preventDefault();
    if (!selectedClassId) return;
    const f = Object.fromEntries(new FormData(ev.target));
    const { error } = await supabase.from('homework').insert({
      class_id: selectedClassId,
      subject: String(f.subject || '').trim(),
      title: String(f.title || '').trim(),
      description: String(f.description || '').trim() || null,
      due_date: f.due_date || null,
      teacher_id: user.id,
    });
    if (error) setStatusMsg('⚠️ ' + formatSupabaseError(error));
    else {
      ev.target.reset();
      setStatusMsg('✅ Homework assigned to class.');
      const { data } = await supabase.from('homework').select('id, subject, title, due_date').eq('class_id', selectedClassId).order('created_at', { ascending: false });
      setHomework(data || []);
    }
  }

  async function recordGrade(ev) {
    ev.preventDefault();
    const f = Object.fromEntries(new FormData(ev.target));
    const { error } = await supabase.from('student_grades').insert({
      student_id: f.student_id,
      exam_name: String(f.exam_name || '').trim(),
      subject: String(f.subject || '').trim(),
      marks_obtained: Number(f.marks_obtained || 0),
      max_marks: Number(f.max_marks || 100),
      grade_letter: String(f.grade_letter || '').trim() || null,
      recorded_by: user.id,
    });
    if (error) setStatusMsg('⚠️ ' + formatSupabaseError(error));
    else {
      ev.target.reset();
      setStatusMsg('✅ Student grade recorded.');
    }
  }

  if (user === undefined || loading) {
    return (
      <section className="pg"><div className="wrap"><div className="card skeleton" style={{ height: 220 }} /></div></section>
    );
  }

  if (!user) {
    return (
      <section className="pg">
        <div className="wrap" style={{ maxWidth: 520, textAlign: 'center' }}>
          <div className="card" style={{ padding: '36px 28px', borderTop: '5px solid var(--c-navy)' }}>
            <h1>{pt.teacherTitle}</h1>
            <p className="t" style={{ marginBottom: 22 }}>{pt.teacherSub}</p>
            <Link href="/login" className="btn gold">🔐 {t.nav.login}</Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="pg">
      <div className="wrap">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 14, marginBottom: 28 }}>
          <div>
            <span className="sec-eyebrow">Educator Workspace</span>
            <h1 style={{ margin: '4px 0 6px', fontSize: 'clamp(1.8rem, 4vw, 2.4rem)' }}>{pt.teacherTitle}</h1>
            <p className="t" style={{ margin: 0 }}>{pt.teacherSub}</p>
          </div>
          <Link href="/login" className="btn alt">👤 {profile?.full_name || user.email}</Link>
        </div>

        {migrationMissing && <div className="ok" style={{ marginBottom: 24 }}>ℹ️ {pt.migrationPending}</div>}
        {statusMsg && <div className="ok" style={{ marginBottom: 24 }}>{statusMsg}</div>}

        {!migrationMissing && classes.length === 0 ? (
          <div className="card" style={{ padding: 32, textAlign: 'center' }}>
            <p className="t" style={{ marginBottom: 16 }}>{pt.notLinked}</p>
            <Link href="/admin" className="btn">{t.login.roleAdmin}</Link>
          </div>
        ) : classes.length > 0 ? (
          <>
            {/* Class Selector */}
            <div className="filter-bar">
              {classes.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className={`filter-btn ${c.id === selectedClassId ? 'active' : ''}`}
                  onClick={() => setSelectedClassId(c.id)}
                >
                  🏫 {c.grade} ({c.section})
                </button>
              ))}
            </div>

            <div className="grid" style={{ marginBottom: 28 }}>
              {/* Daily Attendance */}
              <div className="card">
                <h3>📅 {lang === 'ne' ? 'दैनिक हाजिरी' : 'Today’s Attendance'}</h3>
                {students.length === 0 ? (
                  <p className="t">No students assigned to this class yet.</p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {students.map((s) => (
                      <div key={s.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, padding: '8px 0', borderBottom: '1px solid var(--line)', flexWrap: 'wrap' }}>
                        <span><strong>{s.roll_no || '-'}</strong>. {pick(s, 'full_name', lang)}</span>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button type="button" className="btn-edit" onClick={() => markAttendance(s.id, 'present')}>Present</button>
                          <button type="button" className="del" onClick={() => markAttendance(s.id, 'absent')}>Absent</button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Assign Homework */}
              <form className="card" onSubmit={postHomework}>
                <h3>📘 {lang === 'ne' ? 'गृहकार्य दिनुहोस्' : 'Assign Homework'}</h3>
                <label htmlFor="hw_sub">Subject *</label>
                <input id="hw_sub" name="subject" required placeholder="e.g. Science" />
                <label htmlFor="hw_title">Title *</label>
                <input id="hw_title" name="title" required placeholder="e.g. Chapter 4 Exercises" />
                <label htmlFor="hw_due">Due Date</label>
                <input id="hw_due" name="due_date" type="date" />
                <label htmlFor="hw_desc">Instructions</label>
                <textarea id="hw_desc" name="description" rows={2} />
                <div style={{ marginTop: 16 }}>
                  <button className="btn gold" type="submit">📤 Post Homework</button>
                </div>
              </form>

              {/* Record Grades */}
              <form className="card" onSubmit={recordGrade}>
                <h3>📊 {lang === 'ne' ? 'अंक / ग्रेड प्रविष्ट गर्नुहोस्' : 'Record Student Grade'}</h3>
                <label htmlFor="gr_stud">Student *</label>
                <select id="gr_stud" name="student_id" required>
                  {students.map((s) => (
                    <option key={s.id} value={s.id}>{s.full_name} (Roll {s.roll_no || '-'})</option>
                  ))}
                </select>
                <div className="two">
                  <div>
                    <label htmlFor="gr_exam">Exam Name *</label>
                    <input id="gr_exam" name="exam_name" required placeholder="First Terminal" />
                  </div>
                  <div>
                    <label htmlFor="gr_sub">Subject *</label>
                    <input id="gr_sub" name="subject" required placeholder="Mathematics" />
                  </div>
                  <div>
                    <label htmlFor="gr_marks">Marks Obtained *</label>
                    <input id="gr_marks" name="marks_obtained" type="number" step="0.5" required />
                  </div>
                  <div>
                    <label htmlFor="gr_letter">Grade Letter</label>
                    <input id="gr_letter" name="grade_letter" placeholder="A+" />
                  </div>
                </div>
                <div style={{ marginTop: 16 }}>
                  <button className="btn" type="submit">💾 Save Grade</button>
                </div>
              </form>
            </div>

            {/* Active Homework List */}
            <div className="card">
              <h3>📋 Recent Class Homework ({homework.length})</h3>
              {homework.length === 0 ? <p className="t">{t.empty}</p> : homework.map((h) => (
                <div key={h.id} style={{ padding: '8px 0', borderBottom: '1px solid var(--line)', display: 'flex', justifyContent: 'space-between' }}>
                  <span><strong>{h.subject}:</strong> {h.title}</span>
                  <span className="t">{h.due_date ? `Due ${fmt(h.due_date, lang)}` : ''}</span>
                </div>
              ))}
            </div>
          </>
        ) : null}
      </div>
    </section>
  );
}
