'use client';
import Link from 'next/link';
import { useParams, notFound } from 'next/navigation';
import { useEffect, useState } from 'react';
import { supabase, photoUrl, formatSupabaseError, fetchNewsSafe } from '@/lib/supabase';
import { useT, useLang, pick, fmt } from '@/lib/lang';
import { school } from '@/lib/school';

/* ==========================================================================
   REUSABLE ACCESSIBLE PAGE HEADER
   ========================================================================== */
function PageHeader({ title, subtitle, eyebrow }) {
  return (
    <div className="sec-head" style={{ marginBottom: 36 }}>
      {eyebrow && <span className="sec-eyebrow">{eyebrow}</span>}
      <h1 style={{ fontSize: 'clamp(1.9rem, 4vw, 2.7rem)', margin: '0 0 10px', color: 'var(--c-navy)' }}>
        {title}
      </h1>
      {subtitle && (
        <p style={{ maxWidth: '68ch', fontSize: '1.08rem', color: 'var(--mut)', margin: 0, lineHeight: 1.65 }}>
          {subtitle}
        </p>
      )}
    </div>
  );
}

/* ==========================================================================
   1. ABOUT US PAGE
   ========================================================================== */
function AboutPage() {
  const t = useT();
  const { lang } = useLang();
  const p = t.pages.about;

  return (
    <>
      <PageHeader
        title={p.title}
        subtitle={p.subtitle}
        eyebrow={p.eyebrow}
      />

      {/* History & Foundation */}
      <div className="intro-grid" style={{ marginBottom: 48 }}>
        <div>
          <h2 style={{ color: 'var(--c-navy)', marginBottom: 16 }}>
            {p.historyH}
          </h2>
          <p style={{ fontSize: '1.05rem', lineHeight: 1.8, color: 'var(--fg)', marginBottom: 14 }}>
            {t.homeIntro.p1}
          </p>
          <p style={{ fontSize: '1.02rem', lineHeight: 1.75, color: 'var(--mut)', marginBottom: 20 }}>
            {t.homeIntro.p2}
          </p>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <span className="tag">ESTD. 2016 BS</span>
            <span className="tag">GRADES 1–10</span>
            <span className="tag">LUMBINI PROVINCE</span>
          </div>
        </div>

        <div style={{ borderRadius: 'var(--radius-md)', overflow: 'hidden', border: '2px solid var(--c-gold-border)', boxShadow: 'var(--shadow-md)' }}>
          <img src="/images/campus-hero.svg" alt={lang === 'ne' ? 'विद्यालय भवन' : 'School Academic Complex'} style={{ width: '100%', height: 'auto', display: 'block' }} />
        </div>
      </div>

      {/* Vision & Mission Cards */}
      <div style={{ marginBottom: 54 }}>
        <h2 style={{ color: 'var(--c-navy)', marginBottom: 20 }}>
          {p.valuesH}
        </h2>
        <div className="grid">
          <div className="card" style={{ borderTop: '4px solid var(--c-gold)' }}>
            <h3 style={{ color: 'var(--c-navy)', display: 'flex', alignItems: 'center', gap: 8 }}>
              🎯 {t.homeIntro.missionTitle}
            </h3>
            <p style={{ lineHeight: 1.7, color: 'var(--fg)', margin: 0 }}>
              {t.homeIntro.missionBody}
            </p>
          </div>
          <div className="card" style={{ borderTop: '4px solid var(--c-royal)' }}>
            <h3 style={{ color: 'var(--c-navy)', display: 'flex', alignItems: 'center', gap: 8 }}>
              🔭 {t.homeIntro.visionTitle}
            </h3>
            <p style={{ lineHeight: 1.7, color: 'var(--fg)', margin: 0 }}>
              {t.homeIntro.visionBody}
            </p>
          </div>
          <div className="card" style={{ borderTop: '4px solid var(--c-navy)' }}>
            <h3 style={{ color: 'var(--c-navy)', display: 'flex', alignItems: 'center', gap: 8 }}>
              ⚖️ {lang === 'ne' ? 'हाम्रा मूल्यमान्यता' : 'Our Core Values'}
            </h3>
            <p style={{ lineHeight: 1.7, color: 'var(--fg)', margin: 0 }}>
              {lang === 'ne' ? 'अनुशासन, इमानदारिता, शिक्षक र ज्येष्ठ नागरिकप्रति सम्मान, र जीवनसँग जोडिएको सिकाइ।' : 'Discipline, honesty, respect for teachers and elders, and learning that connects to real life.'}
            </p>
          </div>
        </div>
      </div>

      {/* Infrastructure & Facilities */}
      <div style={{ marginBottom: 54 }}>
        <h2 style={{ color: 'var(--c-navy)', marginBottom: 20 }}>
          {p.facilitiesH}
        </h2>
        <div className="grid">
          {t.facilitiesList.map((f) => (
            <div className="facility-card" key={f.title}>
              <div className="facility-icon">{f.icon}</div>
              <h3 style={{ fontSize: '1.16rem', color: 'var(--c-navy)', marginBottom: 8 }}>{f.title}</h3>
              <p style={{ fontSize: '0.94rem', lineHeight: 1.65, color: 'var(--fg)', margin: 0 }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Principal's Message */}
      <div>
        <h2 style={{ color: 'var(--c-navy)', marginBottom: 20 }}>{t.msgH}</h2>
        <div className="principal-card">
          <div style={{ textAlign: 'center' }}>
            <img
              src="/images/principal-portrait.svg"
              alt={lang === 'ne' ? 'प्रधानाध्यापक घनश्याम कुर्मी' : 'Head Teacher Ghanshyam Kurmi'}
              className="principal-portrait"
              width="220"
              height="264"
            />
          </div>
          <div>
            <div style={{ fontSize: '2.5rem', lineHeight: 1, color: 'var(--c-gold)', marginBottom: 8 }}>“</div>
            <p style={{ fontSize: '1.12rem', lineHeight: 1.8, fontStyle: 'italic', color: 'var(--fg)', marginBottom: 18 }}>
              {t.msg}
            </p>
            <div style={{ borderTop: '1px solid var(--line)', paddingTop: 14 }}>
              <strong style={{ fontSize: '1.15rem', color: 'var(--c-navy)', display: 'block' }}>
                {lang === 'ne' ? school.headNe : school.head}
              </strong>
              <span className="t" style={{ fontSize: '0.92rem' }}>
                {lang === 'ne' ? 'प्रधानाध्यापक' : 'Head Teacher'} · {school.name}
              </span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

/* ==========================================================================
   2. COURSES PAGE
   ========================================================================== */
function CoursesPage() {
  const t = useT();
  const { lang } = useLang();
  const p = t.pages.courses;

  const syllabus = [
    {
      level: lang === 'ne' ? 'आधारभूत तह (कक्षा १–३)' : 'Basic Level (Grades 1–3)',
      icon: '🌱',
      tag: lang === 'ne' ? 'प्रारम्भिक जग' : 'Foundational Years',
      desc: lang === 'ne'
        ? 'बालबालिकाको भाषिक, गणितीय तथा सामाजिक क्षमता विकासका लागि बालमैत्री शिक्षण विधि।'
        : 'Holistic child-centered teaching focused on literacy, basic numeracy, social habits, and expressive arts.',
      subjects: [
        lang === 'ne' ? 'नेपाली (मातृभाषा विकास)' : 'Nepali Language',
        lang === 'ne' ? 'अंग्रेजी (आधारभूत सञ्चार)' : 'English Communication',
        lang === 'ne' ? 'गणित (अंकगणित र तर्क)' : 'Mathematics & Logic',
        lang === 'ne' ? 'हाम्रो सेरोफेरो (विज्ञान तथा वातावरण)' : 'Our Surroundings (Science & Social)',
        lang === 'ne' ? 'सिर्जनात्मक कला तथा शारीरिक व्यायाम' : 'Creative Arts & Physical Games',
      ],
    },
    {
      level: lang === 'ne' ? 'आधारभूत तह (कक्षा ४–८)' : 'Basic Level (Grades 4–8)',
      icon: '📖',
      tag: lang === 'ne' ? 'मध्यम आधारभूत' : 'Middle Basic Stage',
      desc: lang === 'ne'
        ? 'वैज्ञानिक दृष्टिकोण, विश्लेषणात्मक सिकाइ, स्वास्थ्य, कम्प्युटर र नैतिक शिक्षामा जोड।'
        : 'Subject-specialized instruction advancing into scientific inquiry, health education, digital literacy, and moral reasoning.',
      subjects: [
        lang === 'ne' ? 'अनिवार्य नेपाली' : 'Compulsory Nepali',
        lang === 'ne' ? 'अनिवार्य अंग्रेजी' : 'Compulsory English',
        lang === 'ne' ? 'अनिवार्य गणित' : 'Compulsory Mathematics',
        lang === 'ne' ? 'विज्ञान तथा प्रविधि' : 'Science & Technology',
        lang === 'ne' ? 'सामाजिक अध्ययन तथा मानव मूल्य' : 'Social Studies & Human Values',
        lang === 'ne' ? 'स्वास्थ्य, शारीरिक तथा सिर्जनात्मक कला' : 'Health, Physical & Creative Arts',
        lang === 'ne' ? 'कम्प्युटर शिक्षा (व्यावहारिक कक्षा)' : 'Computer Education (Practical Lab)',
      ],
    },
    {
      level: lang === 'ne' ? 'माध्यमिक तह (कक्षा ९–१०)' : 'Secondary Level (Grades 9–10)',
      icon: '🎓',
      tag: lang === 'ne' ? 'एसईई (SEE) परीक्षा तयारी' : 'SEE Examination Stage',
      desc: lang === 'ne'
        ? 'राष्ट्रिय परीक्षा बोर्ड (NEB) को पाठ्यक्रम अनुसार कक्षा १० को एसईई परीक्षाका लागि गहन तयारी।'
        : 'Comprehensive secondary curriculum aligned with Nepal National Examination Board (NEB) standards preparing students for the SEE examination.',
      subjects: [
        lang === 'ne' ? 'अनिवार्य नेपाली' : 'Compulsory Nepali',
        lang === 'ne' ? 'अनिवार्य अंग्रेजी' : 'Compulsory English',
        lang === 'ne' ? 'अनिवार्य गणित' : 'Compulsory Mathematics',
        lang === 'ne' ? 'विज्ञान तथा प्रविधि' : 'Science & Technology',
        lang === 'ne' ? 'सामाजिक अध्ययन' : 'Social Studies',
        lang === 'ne' ? 'ऐच्छिक प्रथम: ऐच्छिक गणित / अर्थशास्त्र' : 'Elective I: Optional Mathematics / Economics',
        lang === 'ne' ? 'ऐच्छिक द्वितीय: कम्प्युटर विज्ञान / लेखा' : 'Elective II: Computer Science / Accountancy',
      ],
    },
    {
      level: lang === 'ne' ? 'सह-पाठ्यक्रम तथा अतिरिक्त क्रियाकलाप' : 'Co-Curricular & Student Clubs',
      icon: '🏆',
      tag: lang === 'ne' ? 'सर्वाङ्गीण विकास' : 'Holistic Development',
      desc: lang === 'ne'
        ? 'विद्यार्थीको प्रतिभा प्रस्फुटनका लागि खेलकुद, सांस्कृतिक, साहित्य र नेतृत्व विकासका अवसरहरू।'
        : 'Enrichment opportunities in athletics, public speaking, leadership, cultural arts, and digital innovation.',
      subjects: [
        lang === 'ne' ? 'वार्षिक खेलकुद सप्ताह (फुटबल, भलिबल, एथलेटिक्स)' : 'Annual Sports Week (Football, Volleyball, Athletics)',
        lang === 'ne' ? 'साप्ताहिक हाजिरीजवाफ तथा वादविवाद प्रतियोगिता' : 'Inter-House Quiz & Debate Competitions',
        lang === 'ne' ? 'कम्प्युटर क्लब र आईटी कार्यशाला' : 'Student Computer Club & Practical IT Workshops',
        lang === 'ne' ? 'सांस्कृतिक कार्यक्रम, गायन तथा नृत्य' : 'Cultural Festivals, Singing & Traditional Dance',
        lang === 'ne' ? 'सरसफाइ, स्काउट तथा प्राथमिक उपचार सचेतना' : 'Sanitation, First Aid & Civic Community Service',
      ],
    },
  ];

  return (
    <>
      <PageHeader
        title={p.title}
        subtitle={p.subtitle}
        eyebrow={p.eyebrow}
      />

      <div style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
        {syllabus.map((s, idx) => (
          <div className="card" key={s.level} style={{ borderTop: `4px solid ${idx === 2 ? 'var(--c-gold)' : 'var(--c-royal)'}` }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ fontSize: '1.8rem' }}>{s.icon}</span>
                <h2 style={{ fontSize: '1.4rem', margin: 0, color: 'var(--c-navy)' }}>{s.level}</h2>
              </div>
              <span className="tag">{s.tag}</span>
            </div>
            <p style={{ fontSize: '1.02rem', lineHeight: 1.7, color: 'var(--fg)', marginBottom: 20 }}>
              {s.desc}
            </p>

            <div style={{ background: 'var(--bg)', borderRadius: 'var(--radius-sm)', padding: '18px 20px', border: '1px solid var(--line)' }}>
              <strong style={{ color: 'var(--c-navy)', display: 'block', marginBottom: 10, fontSize: '0.96rem' }}>
                📋 {p.subjectsH}:
              </strong>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(260px, 100%), 1fr))', gap: '8px 16px' }}>
                {s.subjects.map((sub) => (
                  <div key={sub} style={{ fontSize: '0.92rem', color: 'var(--fg)', display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ color: 'var(--c-gold)', fontWeight: 700 }}>•</span> {sub}
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

/* ==========================================================================
   3. ADMISSIONS PAGE
   ========================================================================== */
function AdmissionsPage() {
  const t = useT();
  const { lang } = useLang();
  const p = t.pages.admissions;

  const steps = [
    {
      num: '1',
      title: lang === 'ne' ? 'अनलाइन जिज्ञासा वा कार्यालय भ्रमण' : 'Step 1: Initial Inquiry',
      desc: lang === 'ne'
        ? 'वेबसाइटबाट अनलाइन फारम भर्नुहोस् वा विद्यालय कार्यालयमा सिधै सम्पर्क गर्नुहोस्।'
        : 'Submit an online enquiry or visit our admissions office in Shivraj-11, Kapilvastu.',
    },
    {
      num: '2',
      title: lang === 'ne' ? 'कागजात प्रमाणीकरण र परामर्श' : 'Step 2: Document Verification',
      desc: lang === 'ne'
        ? 'विद्यार्थीको जन्मदर्ता प्रमाणपत्र, पासपोर्ट साइज फोटो र अघिल्लो विद्यालयको प्रगति विवरण बुझाउनुहोस्।'
        : 'Bring the birth certificate, previous school report card/transfer certificate, and passport photos.',
    },
    {
      num: '3',
      title: lang === 'ne' ? 'भर्ना फारम र कक्षा निर्धारण' : 'Step 3: Formal Enrollment',
      desc: lang === 'ne'
        ? 'कार्यालयबाट उपलब्ध भर्ना फारम भरी सम्बन्धित कक्षामा औपचारिक भर्ना सुनिश्चित गर्नुहोस्।'
        : 'Complete the student registration register and receive the academic calendar and student handbook.',
    },
  ];

  return (
    <>
      <PageHeader
        title={p.title}
        subtitle={p.subtitle}
        eyebrow={p.eyebrow}
      />

      {/* Step by Step Timeline */}
      <div style={{ marginBottom: 48 }}>
        <h2 style={{ color: 'var(--c-navy)', marginBottom: 20 }}>
          {p.processH}
        </h2>
        <div className="grid">
          {steps.map((st) => (
            <div className="step-card" key={st.num} style={{ borderTop: '3.5px solid var(--c-navy)' }}>
              <div className="step-number">{st.num}</div>
              <h3 style={{ fontSize: '1.18rem', color: 'var(--c-navy)', marginBottom: 8 }}>{st.title}</h3>
              <p style={{ fontSize: '0.94rem', lineHeight: 1.65, color: 'var(--fg)', margin: 0 }}>{st.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Requirements & Documents */}
      <div className="intro-grid" style={{ marginBottom: 54 }}>
        <div className="card" style={{ borderLeft: '4px solid var(--c-gold)' }}>
          <h3 style={{ color: 'var(--c-navy)', marginBottom: 14 }}>
            📑 {p.docsH}
          </h3>
          <ul style={{ paddingLeft: 20, margin: 0, lineHeight: 1.8, fontSize: '0.96rem', color: 'var(--fg)' }}>
            <li>{lang === 'ne' ? 'स्थानीय तहले जारी गरेको आधिकारिक जन्मदर्ता प्रमाणपत्र प्रतिलिपि' : 'Official Birth Registration Certificate copy'}</li>
            <li>{lang === 'ne' ? 'विद्यार्थीको हालसालै खिचिएको २ प्रति पासपोर्ट साइज फोटो' : 'Two recent passport-sized photographs of the student'}</li>
            <li>{lang === 'ne' ? 'अघिल्लो कक्षाको लब्धाङ्क पत्र (Marksheet) वा स्थानान्तरण प्रमाणपत्र (TC)' : 'Previous class marksheet or School Transfer Certificate'}</li>
            <li>{lang === 'ne' ? 'अभिभावकको नेपाली नागरिकता प्रमाणपत्रको प्रतिलिपि' : 'Guardian Nepali Citizenship copy'}</li>
          </ul>
        </div>

        <div className="card" style={{ borderLeft: '4px solid var(--c-royal)' }}>
          <h3 style={{ color: 'var(--c-navy)', marginBottom: 14 }}>
            📞 {p.supportH}
          </h3>
          <p style={{ fontSize: '0.95rem', lineHeight: 1.65, color: 'var(--fg)', marginBottom: 12 }}>
            {lang === 'ne'
              ? 'भर्ना प्रक्रिया, शुल्क वा आवश्यक फारम सम्बन्धी कुनै पनि जिज्ञासा भए कार्यालय समयमा सम्पर्क राख्न सक्नुहुनेछ।'
              : 'Our administration staff is available during official hours to assist parents with enrollment forms and counseling.'}
          </p>
          <div style={{ fontSize: '0.94rem', color: 'var(--fg)' }}>
            <div>📍 {school.addr}</div>
            <div style={{ margin: '4px 0' }}>📞 <a href={`tel:${school.phone}`} style={{ color: 'var(--c-royal)', fontWeight: 600 }}>{school.phone}</a></div>
            <div>✉️ <a href={`mailto:${school.email}`} style={{ color: 'var(--c-royal)' }}>{school.email}</a></div>
            <div style={{ marginTop: 8, color: 'var(--mut)', fontStyle: 'italic', fontSize: '0.88rem' }}>{t.hours}</div>
          </div>
        </div>
      </div>

      {/* Embedded Enquiry Form */}
      <div>
        <h2 style={{ color: 'var(--c-navy)', marginBottom: 14 }}>
          {p.enqFormH}
        </h2>
        <EnquiryForm />
      </div>
    </>
  );
}

/* ==========================================================================
   4. FACULTY PAGE
   ========================================================================== */
function FacultyPage() {
  const t = useT();
  const { lang } = useLang();
  const p = t.pages.faculty;
  const [faculty, setFaculty] = useState(null);
  const [error, setError] = useState('');
  const [deptFilter, setDeptFilter] = useState('ALL');

  useEffect(() => {
    supabase
      .from('faculty')
      .select('id, name, name_ne, role, role_ne, subject, subject_ne, sort')
      .order('sort', { ascending: true })
      .then(({ data, error }) => {
        if (error) setError(formatSupabaseError(error));
        else setFaculty(data || []);
      })
      .catch((err) => {
        setError(formatSupabaseError(err));
      });
  }, []);

  const categories = [
    { key: 'ALL', label: p.filterAll },
    { key: 'ADMIN', label: p.filterAdmin },
    { key: 'TEACHING', label: p.filterTeaching },
  ];

  const filteredFaculty = (faculty || []).filter((f) => {
    if (deptFilter === 'ALL') return true;
    const isHead = (f.role || '').toLowerCase().includes('head') || (f.role_ne || '').includes('प्रधानाध्यापक');
    if (deptFilter === 'ADMIN') return isHead;
    return !isHead;
  });

  return (
    <>
      <PageHeader
        title={p.title}
        subtitle={p.subtitle}
        eyebrow={p.eyebrow}
      />

      {/* Department Filter Bar */}
      <div className="filter-bar" role="tablist" aria-label="Faculty Department Filters">
        {categories.map((c) => (
          <button
            key={c.key}
            type="button"
            role="tab"
            aria-selected={deptFilter === c.key}
            className={`filter-btn ${deptFilter === c.key ? 'active' : ''}`}
            onClick={() => setDeptFilter(c.key)}
          >
            {c.label}
          </button>
        ))}
      </div>

      {/* Loading Skeleton (Zero CLS) */}
      {faculty === null && !error && (
        <div className="grid">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="card skeleton" style={{ height: 180 }} />
          ))}
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="ok" style={{ background: 'rgba(220, 38, 38, 0.1)', borderColor: '#DC2626', color: '#991B1B' }}>
          ⚠️ {lang === 'ne' ? 'शिक्षक विवरण लोड गर्न सकिएन:' : 'Could not load faculty directory:'} {error}
        </div>
      )}

      {/* Empty State */}
      {faculty && filteredFaculty.length === 0 && !error && (
        <div className="card" style={{ textAlign: 'center', padding: '48px 20px' }}>
          <p className="t" style={{ fontSize: '1.05rem', margin: 0 }}>{t.empty}</p>
        </div>
      )}

      {/* Faculty Profile Cards */}
      <div className="grid">
        {filteredFaculty.map((f) => {
          const name = pick(f, 'name', lang);
          const role = pick(f, 'role', lang);
          const subject = pick(f, 'subject', lang);
          const isLeader = (f.role || '').toLowerCase().includes('head');

          return (
            <div
              className="card"
              key={f.id}
              style={{
                borderLeft: isLeader ? '5px solid var(--c-gold)' : '4px solid var(--c-royal)',
                alignItems: 'flex-start',
                gap: 12,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 14, width: '100%' }}>
                <div
                  style={{
                    width: 56,
                    height: 56,
                    borderRadius: '50%',
                    backgroundColor: isLeader ? 'var(--c-navy)' : 'var(--c-royal)',
                    color: 'var(--c-gold)',
                    border: '2px solid var(--c-gold)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontFamily: 'var(--fh)',
                    fontWeight: 700,
                    fontSize: '1.4rem',
                    flexShrink: 0,
                  }}
                  aria-hidden="true"
                >
                  {(name || 'श')[0]}
                </div>

                <div>
                  <h3 style={{ margin: 0, fontSize: '1.18rem', color: 'var(--c-navy)' }}>
                    {name}
                  </h3>
                  <div style={{ color: 'var(--c-royal)', fontWeight: 600, fontSize: '0.94rem', marginTop: 2 }}>
                    {role}
                  </div>
                </div>
              </div>

              <div style={{ borderTop: '1px solid var(--line)', paddingTop: 10, width: '100%', fontSize: '0.9rem', color: 'var(--mut)' }}>
                <strong>{p.deptLabel}:</strong>{' '}
                {subject || (lang === 'ne' ? 'सामान्य' : 'General')}
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}

/* ==========================================================================
   5. SMART DIGITAL NOTICE BOARD (News, Exams, Holidays, Deadlines & Search)
   ========================================================================== */
function NewsPage() {
  const t = useT();
  const { lang } = useLang();
  const p = t.pages.news;
  const nb = t.noticeBoard;
  const [news, setNews] = useState(null);
  const [error, setError] = useState('');
  const [selectedKind, setSelectedKind] = useState('ALL');
  const [priorityFilter, setPriorityFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchNewsSafe({ limit: 100 })
      .then(({ data, error }) => {
        if (error) setError(formatSupabaseError(error));
        else setNews(data || []);
      })
      .catch((err) => {
        setError(formatSupabaseError(err));
      });
  }, []);

  const kinds = [
    { key: 'ALL', label: p.filterAll },
    { key: 'Notice', label: p.filterNotice },
    { key: 'Event', label: p.filterEvent },
    { key: 'Result', label: p.filterResult },
    { key: 'Examination', label: lang === 'ne' ? 'परीक्षा' : 'Examination' },
    { key: 'Holiday', label: lang === 'ne' ? 'बिदा' : 'Holiday' },
    { key: 'Admission', label: lang === 'ne' ? 'भर्ना' : 'Admission' },
    { key: 'Emergency', label: lang === 'ne' ? 'आकस्मिक' : 'Emergency' },
  ];

  const todayStr = new Date().toISOString().split('T')[0];

  const filteredNews = (news || []).filter((n) => {
    if (n.expires_at && n.expires_at < todayStr) return false;
    const matchKind = selectedKind === 'ALL' || (n.kind || '').toLowerCase() === selectedKind.toLowerCase();
    const prio = (n.priority || 'normal').toLowerCase();
    const matchPrio = priorityFilter === 'ALL' || prio === priorityFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchQ =
      !q ||
      (n.title || '').toLowerCase().includes(q) ||
      (n.title_ne || '').toLowerCase().includes(q) ||
      (n.body || '').toLowerCase().includes(q) ||
      (n.body_ne || '').toLowerCase().includes(q);
    return matchKind && matchPrio && matchQ;
  });

  return (
    <>
      <PageHeader
        title={p.title}
        subtitle={p.subtitle}
        eyebrow={p.eyebrow}
      />

      {/* Smart Notice Board Search & Priority Bar */}
      <div className="card" style={{ padding: '16px 20px', marginBottom: 20, display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ flex: '1 1 240px' }}>
          <input
            type="search"
            aria-label={nb.searchPlaceholder}
            placeholder={`🔍 ${nb.searchPlaceholder}`}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div style={{ minWidth: 170 }}>
          <select aria-label="Filter by Priority" value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)}>
            <option value="ALL">{nb.priorities.all}</option>
            <option value="urgent">🚨 {nb.priorities.urgent}</option>
            <option value="important">⭐ {nb.priorities.important}</option>
            <option value="normal">{nb.priorities.normal}</option>
          </select>
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="filter-bar" role="tablist" aria-label="Announcement Category Filters">
        {kinds.map((k) => (
          <button
            key={k.key}
            type="button"
            role="tab"
            aria-selected={selectedKind === k.key}
            className={`filter-btn ${selectedKind === k.key ? 'active' : ''}`}
            onClick={() => setSelectedKind(k.key)}
          >
            {k.label}
          </button>
        ))}
      </div>

      {/* Loading Skeleton */}
      {news === null && !error && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {[1, 2, 3].map((i) => (
            <div key={i} className="card skeleton" style={{ height: 140 }} />
          ))}
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="ok" style={{ background: 'rgba(220, 38, 38, 0.1)', borderColor: '#DC2626', color: '#991B1B' }}>
          ⚠️ {lang === 'ne' ? 'सूचनाहरू लोड गर्न सकिएन:' : 'Could not load news announcements:'} {error}
        </div>
      )}

      {/* Empty State */}
      {news && filteredNews.length === 0 && !error && (
        <div className="card" style={{ textAlign: 'center', padding: '48px 20px' }}>
          <p className="t" style={{ fontSize: '1.05rem', margin: 0 }}>{t.empty}</p>
        </div>
      )}

      {/* News List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        {filteredNews.map((n) => {
          const prio = (n.priority || 'normal').toLowerCase();
          return (
            <article
              className="card"
              key={n.id}
              style={{
                borderLeft: `5px solid ${prio === 'urgent' ? '#DC2626' : prio === 'important' ? 'var(--c-gold)' : 'var(--c-navy)'}`,
                padding: '26px 28px',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                  <span className="tag">{n.kind}</span>
                  {n.priority && (
                    <span className={`badge-priority ${prio}`}>
                      {prio === 'urgent' ? '🚨 ' : prio === 'important' ? '⭐ ' : ''}
                      {nb.priorities[prio] || n.priority}
                    </span>
                  )}
                </div>
                <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
                  {n.deadline && (
                    <span className="t" style={{ fontSize: '0.84rem', fontWeight: 700, color: '#B45309' }}>
                      ⏳ {nb.deadlineLabel}: {fmt(n.deadline, lang)}
                    </span>
                  )}
                  <span className="t" style={{ fontSize: '0.88rem', fontWeight: 600 }}>
                    📅 {fmt(n.date, lang)}
                  </span>
                </div>
              </div>
              <h2 style={{ fontSize: '1.38rem', margin: '0 0 12px' }}>
                {pick(n, 'title', lang)}
              </h2>
              {n.body && (
                <p style={{ fontSize: '1.02rem', lineHeight: 1.75, color: 'var(--fg)', marginBottom: 16 }}>
                  {pick(n, 'body', lang)}
                </p>
              )}
              <div style={{ borderTop: '1px solid var(--line)', paddingTop: 12, display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                <Link href={`/news/${n.id}`} style={{ color: 'var(--c-royal)', fontWeight: 600, fontSize: '0.92rem' }}>
                  {p.viewNotice} →
                </Link>
                {n.expires_at && (
                  <span className="t" style={{ fontSize: '0.82rem' }}>
                    {nb.expiresLabel}: {fmt(n.expires_at, lang)}
                  </span>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}

/* ==========================================================================
   6. GALLERY PAGE WITH INTERACTIVE LIGHTBOX
   ========================================================================== */
function GalleryPage() {
  const t = useT();
  const { lang } = useLang();
  const p = t.pages.gallery;
  const [gallery, setGallery] = useState(null);
  const [error, setError] = useState('');
  const [activePhoto, setActivePhoto] = useState(null);

  useEffect(() => {
    supabase
      .from('gallery')
      .select('id, caption, caption_ne, path, created_at')
      .order('created_at', { ascending: false })
      .then(({ data, error }) => {
        if (error) setError(formatSupabaseError(error));
        else setGallery(data || []);
      })
      .catch((err) => {
        setError(formatSupabaseError(err));
      });
  }, []);

  return (
    <>
      <PageHeader
        title={p.title}
        subtitle={p.subtitle}
        eyebrow={p.eyebrow}
      />

      {/* Loading Skeleton */}
      {gallery === null && !error && (
        <div className="tiles">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="tile skeleton" />
          ))}
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="ok" style={{ background: 'rgba(220, 38, 38, 0.1)', borderColor: '#DC2626', color: '#991B1B' }}>
          ⚠️ {lang === 'ne' ? 'तस्बिरहरू लोड गर्न सकिएन:' : 'Could not load photo gallery:'} {error}
        </div>
      )}

      {/* Empty State */}
      {gallery && gallery.length === 0 && !error && (
        <div className="card" style={{ textAlign: 'center', padding: '48px 20px' }}>
          <p className="t" style={{ fontSize: '1.05rem', margin: 0 }}>{t.empty}</p>
        </div>
      )}

      {/* Interactive Photo Tiles */}
      <div className="tiles">
        {(gallery || []).map((g) => {
          const caption = pick(g, 'caption', lang);
          const url = photoUrl(g.path);
          return (
            <div
              className="tile"
              key={g.id}
              onClick={() => setActivePhoto({ url, caption })}
              style={{ cursor: 'pointer' }}
              title={p.clickHint}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => { if (e.key === 'Enter') setActivePhoto({ url, caption }); }}
            >
              <img src={url} alt={caption || (lang === 'ne' ? 'विद्यालय तस्बिर' : 'Campus moment')} loading="lazy" />
              {caption && <span>{caption}</span>}
            </div>
          );
        })}
      </div>

      {/* Lightbox Modal */}
      {activePhoto && (
        <div
          className="lightbox-backdrop"
          onClick={() => setActivePhoto(null)}
          role="dialog"
          aria-modal="true"
          aria-label={lang === 'ne' ? 'तस्बिर प्रदर्शन' : 'Photo Lightbox'}
        >
          <div className="lightbox-dialog" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="lightbox-close"
              onClick={() => setActivePhoto(null)}
              aria-label="Close Lightbox"
            >
              ✕
            </button>
            <img src={activePhoto.url} alt={activePhoto.caption || 'Expanded Photo'} className="lightbox-img" />
            {activePhoto.caption && (
              <div className="lightbox-caption">
                <strong>{activePhoto.caption}</strong>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}

/* ==========================================================================
   7. CONTACT PAGE (With Verified Map & Enquiry Form)
   ========================================================================== */
function ContactPage() {
  const t = useT();
  const { lang } = useLang();
  const p = t.pages.contact;

  return (
    <>
      <PageHeader
        title={p.title}
        subtitle={p.subtitle}
        eyebrow={p.eyebrow}
      />

      {/* 3 Contact Cards */}
      <div className="grid" style={{ marginBottom: 44 }}>
        <div className="card" style={{ borderTop: '3.5px solid var(--c-navy)' }}>
          <div style={{ fontSize: '2rem', marginBottom: 8 }}>📍</div>
          <h3 style={{ color: 'var(--c-navy)' }}>{t.addr}</h3>
          <p style={{ color: 'var(--fg)', lineHeight: 1.6 }}>{school.addr}</p>
          <span className="t" style={{ fontSize: '0.86rem', marginTop: 8 }}>
            {lang === 'ne' ? 'कपिलवस्तु जिल्ला, लुम्बिनी प्रदेश' : 'Kapilvastu, Lumbini Province, Nepal'}
          </span>
        </div>

        <div className="card" style={{ borderTop: '3.5px solid var(--c-gold)' }}>
          <div style={{ fontSize: '2rem', marginBottom: 8 }}>✉️</div>
          <h3 style={{ color: 'var(--c-navy)' }}>{t.email}</h3>
          <p style={{ color: 'var(--fg)' }}>
            <a href={`mailto:${school.email}`} style={{ color: 'var(--c-royal)', fontWeight: 600 }}>
              {school.email}
            </a>
          </p>
          <span className="t" style={{ fontSize: '0.86rem', marginTop: 8 }}>
            {lang === 'ne' ? 'आधिकारिक इमेल सोधपुछ' : 'Official correspondence'}
          </span>
        </div>

        <div className="card" style={{ borderTop: '3.5px solid var(--c-royal)' }}>
          <div style={{ fontSize: '2rem', marginBottom: 8 }}>📞</div>
          <h3 style={{ color: 'var(--c-navy)' }}>{t.phone}</h3>
          <p style={{ color: 'var(--fg)' }}>
            <a href={`tel:${school.phone}`} style={{ color: 'var(--c-royal)', fontWeight: 600 }}>
              {school.phone}
            </a>
          </p>
          <span className="t" style={{ fontSize: '0.86rem', marginTop: 8 }}>
            {lang === 'ne' ? 'कार्यालय समय भित्र' : 'During working hours'}
          </span>
        </div>
      </div>

      {/* Working Hours Bar */}
      <div className="card" style={{ backgroundColor: 'var(--c-gold-tint)', borderColor: 'var(--c-gold-border)', marginBottom: 44, display: 'flex', alignItems: 'center', gap: 16 }}>
        <span style={{ fontSize: '2rem' }}>⏰</span>
        <div>
          <strong style={{ color: 'var(--c-navy)', fontSize: '1.05rem', display: 'block' }}>
            {p.hoursTitle}
          </strong>
          <span style={{ color: 'var(--fg)', fontSize: '0.96rem' }}>{t.hours}</span>
        </div>
      </div>

      {/* Verified Map Location */}
      <div style={{ marginBottom: 48 }}>
        <h2 style={{ color: 'var(--c-navy)', marginBottom: 14 }}>
          🗺️ {p.mapTitle}
        </h2>
        <div className="map-frame">
          <iframe
            title={lang === 'ne' ? 'विद्यालय नक्सा' : 'School Map'}
            width="100%"
            height="100%"
            style={{ border: 0 }}
            loading="lazy"
            src="https://www.openstreetmap.org/export/embed.html?bbox=82.75%2C27.60%2C82.95%2C27.75&amp;layer=mapnik&amp;marker=27.68%2C82.85"
          />
        </div>
        <div style={{ marginTop: 8, fontSize: '0.86rem', color: 'var(--mut)' }}>
          📍 Shivraj-11, Kapilvastu, Lumbini Province, Nepal
        </div>
      </div>

      {/* Embedded Enquiry Form */}
      <div>
        <h2 style={{ color: 'var(--c-navy)', marginBottom: 14 }}>
          ✉️ {p.sendMsgTitle}
        </h2>
        <EnquiryForm />
      </div>
    </>
  );
}

/* ==========================================================================
   8. ACCESSIBLE ENQUIRY FORM COMPONENT
   ========================================================================== */
function EnquiryForm() {
  const t = useT();
  const { lang } = useLang();
  const e = t.enq;
  const [st, setSt] = useState('');
  const [isError, setIsError] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function go(ev) {
    ev.preventDefault();
    if (submitting) return;

    setSt('');
    setIsError(false);
    const form = ev.target;
    const f = Object.fromEntries(new FormData(form));

    const student = (f.student || '').trim().replace(/[<>]/g, '');
    const grade = (f.grade || '').trim().replace(/[<>]/g, '');
    const guardian = (f.guardian || '').trim().replace(/[<>]/g, '');
    const phone = (f.phone || '').trim().replace(/[<>]/g, '');
    const email = (f.email || '').trim().replace(/[<>]/g, '');
    const message = (f.message || '').trim().replace(/[<>]/g, '');

    if (!student || !grade || !guardian || !phone) {
      setIsError(true);
      return setSt(e.need);
    }

    if (phone.length < 5 || phone.length > 20) {
      setIsError(true);
      return setSt(e.invalidPhone);
    }

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setIsError(true);
      return setSt(e.invalidEmail);
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/enquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          student: student.slice(0, 100),
          grade: grade.slice(0, 40),
          guardian: guardian.slice(0, 100),
          phone: phone.slice(0, 20),
          email: email ? email.slice(0, 120) : null,
          message: message ? message.slice(0, 1000) : null,
        }),
      });

      const data = await res.json().catch(() => ({}));
      setSubmitting(false);

      if (!res.ok) {
        setIsError(true);
        if (data?.code === 'DB_UNAVAILABLE' || data?.code === 'CONFIG_MISSING') {
          return setSt(e.unavailable);
        }
        return setSt(data?.error || e.fail);
      }

      setIsError(false);
      setSt(e.ok);
      form.reset();
    } catch {
      setSubmitting(false);
      setIsError(true);
      setSt(e.unavailable);
    }
  }

  return (
    <div className="card" style={{ padding: '32px 28px', borderTop: '4px solid var(--c-navy)', boxShadow: 'var(--shadow-md)' }}>
      <form onSubmit={go} noValidate={false}>
        <div className="two">
          <div>
            <label htmlFor="student">
              {e.student} <span style={{ color: '#DC2626' }} aria-hidden="true">*</span>
            </label>
            <input
              id="student"
              name="student"
              maxLength={100}
              required
              aria-required="true"
              placeholder={lang === 'ne' ? 'विद्यार्थीको पूरा नाम' : 'e.g. Aman Kurmi'}
            />
          </div>
          <div>
            <label htmlFor="grade">
              {e.grade} <span style={{ color: '#DC2626' }} aria-hidden="true">*</span>
            </label>
            <select id="grade" name="grade" required aria-required="true">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => (
                <option key={i} value={'Grade ' + i}>
                  {e.g} {i}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="guardian">
              {e.guardian} <span style={{ color: '#DC2626' }} aria-hidden="true">*</span>
            </label>
            <input
              id="guardian"
              name="guardian"
              maxLength={100}
              required
              aria-required="true"
              placeholder={lang === 'ne' ? 'अभिभावकको पूरा नाम' : 'Guardian full name'}
            />
          </div>
          <div>
            <label htmlFor="phone">
              {e.phone} <span style={{ color: '#DC2626' }} aria-hidden="true">*</span>
            </label>
            <input
              id="phone"
              name="phone"
              type="tel"
              maxLength={20}
              required
              aria-required="true"
              placeholder={lang === 'ne' ? 'सम्पर्क फोन नम्बर' : 'Mobile / Phone number'}
            />
          </div>
        </div>

        <label htmlFor="email">{e.email}</label>
        <input
          id="email"
          name="email"
          type="email"
          maxLength={120}
          placeholder={lang === 'ne' ? 'इमेल ठेगाना (ऐच्छिक)' : 'Email address (optional)'}
        />

        <label htmlFor="message">{e.msg}</label>
        <textarea
          id="message"
          name="message"
          rows={4}
          maxLength={1000}
          placeholder={lang === 'ne' ? 'कुनै विशेष प्रश्न भए यहाँ लेख्नुहोस्...' : 'Any specific questions or additional details...'}
        />

        <div style={{ marginTop: 22 }}>
          <button className="btn gold" type="submit" disabled={submitting} aria-busy={submitting}>
            {submitting ? e.submitting : `✉️ ${e.btn}`}
          </button>
        </div>
      </form>

      {st && (
        <div
          className="ok"
          role="status"
          aria-live="polite"
          style={
            isError
              ? { background: 'rgba(220, 38, 38, 0.12)', borderColor: '#DC2626', color: '#991B1B', marginTop: 20 }
              : { marginTop: 20 }
          }
        >
          {isError ? '⚠️ ' : '✅ '}
          {st}
        </div>
      )}
    </div>
  );
}

/* ==========================================================================
   MAIN SLUG ROUTER
   ========================================================================== */
export default function Page() {
  const { slug } = useParams();
  const t = useT();

  let body;
  if (slug === 'about') body = <AboutPage />;
  else if (slug === 'courses') body = <CoursesPage />;
  else if (slug === 'admissions') body = <AdmissionsPage />;
  else if (slug === 'faculty') body = <FacultyPage />;
  else if (slug === 'news' || slug === 'notices') body = <NewsPage />;
  else if (slug === 'gallery') body = <GalleryPage />;
  else if (slug === 'contact') body = <ContactPage />;
  else if (slug === 'enquiry') (
    body = (
      <div style={{ maxWidth: 760, margin: '0 auto' }}>
        <PageHeader
          title={t.enq.h}
          subtitle={t.enq.p}
          eyebrow={t.nav.enquiry}
        />
        <EnquiryForm />
      </div>
    )
  );
  else notFound();

  return (
    <section className="pg">
      <div className="wrap">{body}</div>
    </section>
  );
}
