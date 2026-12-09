'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { supabase, photoUrl, formatSupabaseError, fetchNewsSafe, isMissingSchemaError } from '@/lib/supabase';
import { school } from '@/lib/school';

export default function AdminDashboard() {
  const [user, setUser] = useState(undefined);
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [currentTab, setCurrentTab] = useState('overview');
  const [authError, setAuthError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  // Authentication & RBAC Check
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setUser(data.session?.user ?? null));
    const { data: listener } = supabase.auth.onAuthStateChange((_e, session) => {
      setUser(session?.user ?? null);
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (user) {
      supabase
        .from('admins')
        .select('user_id')
        .eq('user_id', user.id)
        .then(({ data, error }) => {
          if (!error && data && data.length > 0) {
            setIsAuthorized(true);
          } else {
            setIsAuthorized(false);
          }
        });
    } else {
      setIsAuthorized(false);
    }
  }, [user]);

  async function handleLogin(ev) {
    ev.preventDefault();
    setAuthError('');
    setLoggingIn(true);
    const form = ev.target;
    const { email, password } = Object.fromEntries(new FormData(form));

    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    setLoggingIn(false);
    if (error) setAuthError(formatSupabaseError(error));
  }

  async function handleSignOut() {
    await supabase.auth.signOut();
    setUser(null);
    setIsAuthorized(false);
  }

  // Loading State
  if (user === undefined) {
    return (
      <section className="pg">
        <div className="wrap" style={{ textAlign: 'center', padding: '60px 0' }}>
          <p className="t" style={{ fontSize: '1.1rem' }}>Verifying administrative credentials...</p>
        </div>
      </section>
    );
  }

  // Unauthenticated Login Screen
  if (!user) {
    return (
      <section className="pg">
        <div className="wrap" style={{ maxWidth: 440 }}>
          <div
            className="card"
            style={{
              padding: '36px 32px',
              borderTop: '5px solid var(--c-navy)',
              boxShadow: 'var(--shadow-md)',
            }}
          >
            <div style={{ textAlign: 'center', marginBottom: 24 }}>
              <img src="/images/crest.svg" alt="School Crest" width="56" height="56" style={{ marginBottom: 12 }} />
              <span className="sec-eyebrow">Staff Portal</span>
              <h1 style={{ margin: '8px 0 4px', fontSize: '1.65rem' }}>Administrator Sign In</h1>
              <p className="t" style={{ fontSize: '0.9rem', margin: 0 }}>
                {school.name}
              </p>
            </div>

            <form onSubmit={handleLogin}>
              <label htmlFor="email">Official Email</label>
              <input id="email" name="email" type="email" required placeholder="admin@school.com" />

              <label htmlFor="password">Password</label>
              <input id="password" name="password" type="password" required placeholder="••••••••" />

              <p style={{ marginTop: 24, marginBottom: 0 }}>
                <button className="btn gold" style={{ width: '100%', fontSize: '1rem' }} type="submit" disabled={loggingIn}>
                  {loggingIn ? 'Authenticating...' : '🔐 Sign In to Portal'}
                </button>
              </p>
            </form>

            {authError && (
              <div
                className="ok"
                style={{
                  background: 'rgba(220, 38, 38, 0.1)',
                  borderColor: '#DC2626',
                  color: '#991B1B',
                  marginTop: 18,
                }}
              >
                ⚠️ {authError}
              </div>
            )}
          </div>
        </div>
      </section>
    );
  }

  // Access Restricted (Authenticated User Not In admins Table)
  if (!isAuthorized) {
    return (
      <section className="pg">
        <div className="wrap" style={{ maxWidth: 520 }}>
          <div
            className="card"
            style={{
              padding: '36px 30px',
              borderTop: '5px solid #DC2626',
              textAlign: 'center',
            }}
          >
            <h2 style={{ color: '#991B1B', margin: '0 0 12px' }}>Access Restricted</h2>
            <p style={{ color: 'var(--fg)', lineHeight: 1.7, marginBottom: 20 }}>
              Your account (<strong>{user.email}</strong>) is authenticated but has not been assigned administrative privileges in the school database.
              Only verified administrators recorded in the <code>admins</code> table may access this dashboard.
            </p>
            <button className="btn" type="button" onClick={handleSignOut}>
              Sign Out
            </button>
          </div>
        </div>
      </section>
    );
  }

  // Authorized Admin Dashboard Shell
  return (
    <div className="admin-shell">
      {/* Sidebar Navigation */}
      <aside className="admin-sidebar">
        <div className="admin-sidebar-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <img src="/images/crest.svg" alt="Crest" width="38" height="38" />
            <div>
              <strong style={{ color: '#FFFFFF', fontSize: '0.98rem', display: 'block', lineHeight: 1.2 }}>
                Admin Portal
              </strong>
              <span style={{ fontSize: '0.78rem', color: 'var(--c-gold)' }}>
                {school.name.split(' ')[0]} {school.name.split(' ')[1]}
              </span>
            </div>
          </div>
        </div>

        <ul className="admin-nav-list">
          <li>
            <button
              type="button"
              className={`admin-nav-item ${currentTab === 'overview' ? 'active' : ''}`}
              onClick={() => setCurrentTab('overview')}
            >
              📊 Overview
            </button>
          </li>
          <li>
            <button
              type="button"
              className={`admin-nav-item ${currentTab === 'faculty' ? 'active' : ''}`}
              onClick={() => setCurrentTab('faculty')}
            >
              👥 Faculty Management
            </button>
          </li>
          <li>
            <button
              type="button"
              className={`admin-nav-item ${currentTab === 'news' ? 'active' : ''}`}
              onClick={() => setCurrentTab('news')}
            >
              📰 News & Circulars
            </button>
          </li>
          <li>
            <button
              type="button"
              className={`admin-nav-item ${currentTab === 'gallery' ? 'active' : ''}`}
              onClick={() => setCurrentTab('gallery')}
            >
              🖼️ Photo Gallery
            </button>
          </li>
          <li>
            <button
              type="button"
              className={`admin-nav-item ${currentTab === 'enquiries' ? 'active' : ''}`}
              onClick={() => setCurrentTab('enquiries')}
            >
              📬 Enquiries Inbox
            </button>
          </li>
          <li>
            <button
              type="button"
              className={`admin-nav-item ${currentTab === 'timeline' ? 'active' : ''}`}
              onClick={() => setCurrentTab('timeline')}
            >
              🕰️ History Timeline
            </button>
          </li>
          <li>
            <button
              type="button"
              className={`admin-nav-item ${currentTab === 'achievements' ? 'active' : ''}`}
              onClick={() => setCurrentTab('achievements')}
            >
              🏆 Achievements
            </button>
          </li>
          <li>
            <button
              type="button"
              className={`admin-nav-item ${currentTab === 'portals' ? 'active' : ''}`}
              onClick={() => setCurrentTab('portals')}
            >
              🏫 Portals & Classes
            </button>
          </li>
        </ul>

        {/* User Info & Sign Out */}
        <div style={{ paddingTop: 18, borderTop: '1px solid rgba(255, 255, 255, 0.12)', marginTop: 'auto' }}>
          <div style={{ fontSize: '0.8rem', color: '#94A3B8', marginBottom: 8, wordBreak: 'break-all' }}>
            Signed in: <strong>{user.email}</strong>
          </div>
          <button
            type="button"
            className="btn alt"
            style={{ width: '100%', fontSize: '0.84rem', padding: '7px 12px' }}
            onClick={handleSignOut}
          >
            🚪 Sign Out
          </button>
        </div>
      </aside>

      {/* Main Module Content */}
      <div className="admin-main">
        {currentTab === 'overview' && <OverviewModule onNavigate={setCurrentTab} />}
        {currentTab === 'faculty' && <FacultyModule />}
        {currentTab === 'news' && <NewsModule />}
        {currentTab === 'gallery' && <GalleryModule />}
        {currentTab === 'enquiries' && <EnquiriesModule />}
        {currentTab === 'timeline' && <TimelineModule />}
        {currentTab === 'achievements' && <AchievementsModule />}
        {currentTab === 'portals' && <PortalsAdminModule />}
      </div>
    </div>
  );
}

/* ==========================================================================
   MODULE 1: OVERVIEW DASHBOARD
   ========================================================================== */
function OverviewModule({ onNavigate }) {
  const [counts, setCounts] = useState({ faculty: 0, news: 0, gallery: 0, enquiries: 0 });
  const [recentNews, setRecentNews] = useState([]);
  const [recentEnquiries, setRecentEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchStats() {
      try {
        const [facRes, newsRes, galRes, enqRes, recentN, recentE] = await Promise.all([
          supabase.from('faculty').select('*', { count: 'exact', head: true }),
          supabase.from('news').select('*', { count: 'exact', head: true }),
          supabase.from('gallery').select('*', { count: 'exact', head: true }),
          supabase.from('enquiries').select('*', { count: 'exact', head: true }),
          supabase.from('news').select('id, title, kind, date').order('date', { ascending: false }).limit(3),
          supabase.from('enquiries').select('id, student, grade, phone, created_at').order('created_at', { ascending: false }).limit(3),
        ]);

        setCounts({
          faculty: facRes.count ?? 0,
          news: newsRes.count ?? 0,
          gallery: galRes.count ?? 0,
          enquiries: enqRes.count ?? 0,
        });

        setRecentNews(recentN.data || []);
        setRecentEnquiries(recentE.data || []);
      } catch (err) {
        console.error('Error fetching dashboard metrics:', err);
      } finally {
        setLoading(false);
      }
    }

    fetchStats();
  }, []);

  return (
    <div>
      <div style={{ marginBottom: 28 }}>
        <span className="sec-eyebrow">Institutional Overview</span>
        <h1 style={{ margin: '4px 0 0', fontSize: '1.8rem', color: 'var(--c-navy)' }}>
          School Management Dashboard
        </h1>
      </div>

      {/* 4 Metric Cards */}
      <div className="admin-metrics-grid">
        <div className="admin-metric-card" style={{ borderTopColor: 'var(--c-navy)', cursor: 'pointer' }} onClick={() => onNavigate('faculty')}>
          <div>
            <div className="admin-metric-val">{loading ? '...' : counts.faculty}</div>
            <div className="admin-metric-label">Faculty Staff</div>
          </div>
          <div className="admin-metric-icon">👥</div>
        </div>

        <div className="admin-metric-card" style={{ borderTopColor: 'var(--c-royal)', cursor: 'pointer' }} onClick={() => onNavigate('news')}>
          <div>
            <div className="admin-metric-val">{loading ? '...' : counts.news}</div>
            <div className="admin-metric-label">Announcements</div>
          </div>
          <div className="admin-metric-icon">📰</div>
        </div>

        <div className="admin-metric-card" style={{ borderTopColor: 'var(--c-gold)', cursor: 'pointer' }} onClick={() => onNavigate('gallery')}>
          <div>
            <div className="admin-metric-val">{loading ? '...' : counts.gallery}</div>
            <div className="admin-metric-label">Gallery Photos</div>
          </div>
          <div className="admin-metric-icon">🖼️</div>
        </div>

        <div className="admin-metric-card" style={{ borderTopColor: '#059669', cursor: 'pointer' }} onClick={() => onNavigate('enquiries')}>
          <div>
            <div className="admin-metric-val">{loading ? '...' : counts.enquiries}</div>
            <div className="admin-metric-label">Enquiries Received</div>
          </div>
          <div className="admin-metric-icon">📬</div>
        </div>
      </div>

      {/* Quick Action Shortcuts */}
      <div className="card" style={{ padding: '20px 24px', marginBottom: 32, backgroundColor: 'var(--bg-subtle)' }}>
        <strong style={{ display: 'block', marginBottom: 12, color: 'var(--c-navy)' }}>
          ⚡ Fast Administrative Shortcuts:
        </strong>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button type="button" className="btn gold" style={{ fontSize: '0.88rem', padding: '8px 16px' }} onClick={() => onNavigate('news')}>
            + New Announcement
          </button>
          <button type="button" className="btn" style={{ fontSize: '0.88rem', padding: '8px 16px' }} onClick={() => onNavigate('faculty')}>
            + Add Faculty Member
          </button>
          <button type="button" className="btn" style={{ fontSize: '0.88rem', padding: '8px 16px' }} onClick={() => onNavigate('gallery')}>
            + Upload Photo
          </button>
          <button type="button" className="btn alt" style={{ fontSize: '0.88rem', padding: '8px 16px' }} onClick={() => onNavigate('enquiries')}>
            View Enquiries Inbox ({counts.enquiries})
          </button>
        </div>
      </div>

      {/* Recent Streams Grid */}
      <div className="intro-grid">
        {/* Recent Announcements */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <h3 style={{ margin: 0, fontSize: '1.12rem', color: 'var(--c-navy)' }}>Recent Circulars</h3>
            <button type="button" className="btn-edit" onClick={() => onNavigate('news')}>Manage</button>
          </div>
          {recentNews.length === 0 ? (
            <p className="t">No announcements posted yet.</p>
          ) : (
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
              {recentNews.map((n) => (
                <li key={n.id} style={{ borderBottom: '1px solid var(--line)', paddingBottom: 8 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 2 }}>
                    <span className="tag" style={{ fontSize: '0.68rem' }}>{n.kind}</span>
                    <span className="t" style={{ fontSize: '0.8rem' }}>{n.date}</span>
                  </div>
                  <strong style={{ fontSize: '0.94rem', color: 'var(--c-navy)' }}>{n.title}</strong>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Recent Enquiries */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <h3 style={{ margin: 0, fontSize: '1.12rem', color: 'var(--c-navy)' }}>Recent Admissions Inquiries</h3>
            <button type="button" className="btn-edit" onClick={() => onNavigate('enquiries')}>View All</button>
          </div>
          {recentEnquiries.length === 0 ? (
            <p className="t">No inquiries received yet.</p>
          ) : (
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
              {recentEnquiries.map((e) => (
                <li key={e.id} style={{ borderBottom: '1px solid var(--line)', paddingBottom: 8 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 2 }}>
                    <strong style={{ fontSize: '0.94rem', color: 'var(--c-navy)' }}>{e.student}</strong>
                    <span className="tag" style={{ fontSize: '0.68rem' }}>{e.grade}</span>
                  </div>
                  <div className="t" style={{ fontSize: '0.82rem' }}>📞 {e.phone}</div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

/* ==========================================================================
   MODULE 2: FACULTY MANAGEMENT (Create, Read, Edit, Delete)
   ========================================================================== */
function FacultyModule() {
  const [faculty, setFaculty] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');
  const [editingItem, setEditingItem] = useState(null);

  const loadFaculty = async () => {
    try {
      const { data, error } = await supabase
        .from('faculty')
        .select('id, name, name_ne, role, role_ne, subject, subject_ne, sort')
        .order('sort', { ascending: true });
      if (error) setMsg('Error loading faculty: ' + error.message);
      else setFaculty(data || []);
    } catch (err) {
      setMsg('Network error: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFaculty();
  }, []);

  async function handleAdd(ev) {
    ev.preventDefault();
    setMsg('');
    const f = Object.fromEntries(new FormData(ev.target));

    const payload = {
      name: f.name.trim(),
      name_ne: f.name_ne.trim() || null,
      role: f.role.trim() || null,
      role_ne: f.role_ne.trim() || null,
      subject: f.subject.trim() || null,
      subject_ne: f.subject_ne.trim() || null,
      sort: f.sort ? Number(f.sort) : 0,
    };

    const { error } = await supabase.from('faculty').insert(payload);
    if (error) {
      setMsg('Failed to add faculty: ' + error.message);
    } else {
      setMsg('✅ Faculty member added successfully.');
      ev.target.reset();
      loadFaculty();
    }
  }

  async function handleUpdate(ev) {
    ev.preventDefault();
    if (!editingItem) return;
    setMsg('');
    const f = Object.fromEntries(new FormData(ev.target));

    const updates = {
      name: f.name.trim(),
      name_ne: f.name_ne.trim() || null,
      role: f.role.trim() || null,
      role_ne: f.role_ne.trim() || null,
      subject: f.subject.trim() || null,
      subject_ne: f.subject_ne.trim() || null,
      sort: f.sort ? Number(f.sort) : 0,
    };

    const { error } = await supabase.from('faculty').update(updates).eq('id', editingItem.id);
    if (error) {
      setMsg('Update failed: ' + error.message);
    } else {
      setMsg('✅ Faculty record updated successfully.');
      setEditingItem(null);
      loadFaculty();
    }
  }

  async function handleDelete(item) {
    if (!confirm(`Are you sure you want to permanently delete "${item.name}"?`)) return;
    const { error } = await supabase.from('faculty').delete().eq('id', item.id);
    if (error) setMsg('Delete failed: ' + error.message);
    else {
      setMsg('✅ Faculty member deleted.');
      loadFaculty();
    }
  }

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <span className="sec-eyebrow">Personnel & Staff</span>
        <h1 style={{ margin: '4px 0 0', fontSize: '1.8rem', color: 'var(--c-navy)' }}>
          Faculty Management
        </h1>
      </div>

      {msg && <div className="ok" style={{ marginBottom: 20 }}>{msg}</div>}

      {/* Add Form */}
      <form className="card" onSubmit={handleAdd} style={{ padding: '26px', marginBottom: 32, borderTop: '4px solid var(--c-navy)' }}>
        <h3 style={{ margin: '0 0 16px', color: 'var(--c-navy)' }}>Add New Faculty Member</h3>
        <div className="two">
          <div>
            <label htmlFor="f_name">Full Name (English) *</label>
            <input id="f_name" name="name" required placeholder="e.g. Ghanshyam Kurmi" />
          </div>
          <div>
            <label htmlFor="f_name_ne">Full Name (Nepali)</label>
            <input id="f_name_ne" name="name_ne" placeholder="जस्तै: घनश्याम कुर्मी" />
          </div>
          <div>
            <label htmlFor="f_role">Designation / Role (English)</label>
            <input id="f_role" name="role" placeholder="e.g. Head Teacher / Science Teacher" />
          </div>
          <div>
            <label htmlFor="f_role_ne">Designation / Role (Nepali)</label>
            <input id="f_role_ne" name="role_ne" placeholder="जस्तै: प्रधानाध्यापक / शिक्षक" />
          </div>
          <div>
            <label htmlFor="f_sub">Subject / Department (English)</label>
            <input id="f_sub" name="subject" placeholder="e.g. Administration / Mathematics" />
          </div>
          <div>
            <label htmlFor="f_sub_ne">Subject / Department (Nepali)</label>
            <input id="f_sub_ne" name="subject_ne" placeholder="जस्तै: प्रशासन / गणित" />
          </div>
          <div>
            <label htmlFor="f_sort">Display Priority (Order Number)</label>
            <input id="f_sort" name="sort" type="number" defaultValue="1" placeholder="1 = First" />
          </div>
        </div>

        <p style={{ marginTop: 20, marginBottom: 0 }}>
          <button className="btn gold" type="submit">💾 Save Faculty Member</button>
        </p>
      </form>

      {/* Faculty Data Table */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--line)', background: 'var(--bg-subtle)' }}>
          <strong style={{ color: 'var(--c-navy)' }}>Faculty Staff Directory ({faculty.length})</strong>
        </div>
        <div className="scroll">
          <table>
            <thead>
              <tr style={{ background: 'var(--bg-subtle)' }}>
                <th>Priority</th>
                <th>Name (English / Nepali)</th>
                <th>Role / Designation</th>
                <th>Subject</th>
                <th style={{ textAlign: 'right', width: 140 }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {faculty.map((f) => (
                <tr key={f.id}>
                  <td style={{ fontWeight: 700, color: 'var(--c-navy)' }}>{f.sort}</td>
                  <td>
                    <strong>{f.name}</strong>
                    {f.name_ne && <div className="t">({f.name_ne})</div>}
                  </td>
                  <td>
                    {f.role || '—'}
                    {f.role_ne && <div className="t">({f.role_ne})</div>}
                  </td>
                  <td>{f.subject || '—'}</td>
                  <td style={{ textAlign: 'right' }}>
                    <div style={{ display: 'inline-flex', gap: 6 }}>
                      <button type="button" className="btn-edit" onClick={() => setEditingItem(f)}>
                        ✏️ Edit
                      </button>
                      <button type="button" className="del" onClick={() => handleDelete(f)}>
                        🗑️
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {!faculty.length && !loading && (
                <tr>
                  <td colSpan={5} style={{ textAlign: 'center', padding: '28px', color: 'var(--mut)' }}>
                    No faculty members recorded yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Faculty Modal */}
      {editingItem && (
        <div className="admin-modal-backdrop" onClick={() => setEditingItem(null)}>
          <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
              <h3 style={{ margin: 0, color: 'var(--c-navy)' }}>Edit Faculty Record</h3>
              <button type="button" className="del" onClick={() => setEditingItem(null)}>✕</button>
            </div>

            <form onSubmit={handleUpdate}>
              <div className="two">
                <div>
                  <label htmlFor="ed_f_name">Full Name (English) *</label>
                  <input id="ed_f_name" name="name" defaultValue={editingItem.name} required />
                </div>
                <div>
                  <label htmlFor="ed_f_name_ne">Full Name (Nepali)</label>
                  <input id="ed_f_name_ne" name="name_ne" defaultValue={editingItem.name_ne || ''} />
                </div>
                <div>
                  <label htmlFor="ed_f_role">Designation (English)</label>
                  <input id="ed_f_role" name="role" defaultValue={editingItem.role || ''} />
                </div>
                <div>
                  <label htmlFor="ed_f_role_ne">Designation (Nepali)</label>
                  <input id="ed_f_role_ne" name="role_ne" defaultValue={editingItem.role_ne || ''} />
                </div>
                <div>
                  <label htmlFor="ed_f_sub">Subject (English)</label>
                  <input id="ed_f_sub" name="subject" defaultValue={editingItem.subject || ''} />
                </div>
                <div>
                  <label htmlFor="ed_f_sub_ne">Subject (Nepali)</label>
                  <input id="ed_f_sub_ne" name="subject_ne" defaultValue={editingItem.subject_ne || ''} />
                </div>
                <div>
                  <label htmlFor="ed_f_sort">Display Priority</label>
                  <input id="ed_f_sort" name="sort" type="number" defaultValue={editingItem.sort ?? 0} />
                </div>
              </div>

              <div style={{ display: 'flex', gap: 10, marginTop: 24 }}>
                <button className="btn gold" type="submit">💾 Update Changes</button>
                <button className="btn alt" type="button" onClick={() => setEditingItem(null)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

/* ==========================================================================
   MODULE 3: NEWS MANAGEMENT (Create, Read, Edit, Delete)
   ========================================================================== */
function NewsModule() {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');
  const [editingItem, setEditingItem] = useState(null);

  const loadNews = async () => {
    try {
      const { data, error } = await fetchNewsSafe({ limit: 100, includeAllStatuses: true });
      if (error) setMsg('Error loading news: ' + formatSupabaseError(error));
      else setNews(data || []);
    } catch (err) {
      setMsg('Network error: ' + formatSupabaseError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNews();
  }, []);

  async function handleAdd(ev) {
    ev.preventDefault();
    setMsg('');
    const f = Object.fromEntries(new FormData(ev.target));

    const basePayload = {
      title: f.title.trim(),
      title_ne: f.title_ne.trim() || null,
      kind: f.kind || 'Notice',
      date: f.date || new Date().toISOString().split('T')[0],
      body: f.body.trim() || null,
      body_ne: f.body_ne.trim() || null,
    };
    const extPayload = {
      ...basePayload,
      priority: f.priority || 'normal',
      status: f.status || 'published',
      deadline: f.deadline || null,
      expires_at: f.expires_at || null,
    };

    let { error } = await supabase.from('news').insert(extPayload);
    if (error && isMissingSchemaError(error)) {
      ({ error } = await supabase.from('news').insert(basePayload));
    }
    if (error) {
      setMsg('Failed to publish announcement: ' + formatSupabaseError(error));
    } else {
      setMsg('✅ Announcement saved successfully.');
      ev.target.reset();
      loadNews();
    }
  }

  async function handleUpdate(ev) {
    ev.preventDefault();
    if (!editingItem) return;
    setMsg('');
    const f = Object.fromEntries(new FormData(ev.target));

    const baseUpdates = {
      title: f.title.trim(),
      title_ne: f.title_ne.trim() || null,
      kind: f.kind || 'Notice',
      date: f.date || editingItem.date,
      body: f.body.trim() || null,
      body_ne: f.body_ne.trim() || null,
    };
    const extUpdates = {
      ...baseUpdates,
      priority: f.priority || 'normal',
      status: f.status || 'published',
      deadline: f.deadline || null,
      expires_at: f.expires_at || null,
    };

    let { error } = await supabase.from('news').update(extUpdates).eq('id', editingItem.id);
    if (error && isMissingSchemaError(error)) {
      ({ error } = await supabase.from('news').update(baseUpdates).eq('id', editingItem.id));
    }
    if (error) {
      setMsg('Update failed: ' + formatSupabaseError(error));
    } else {
      setMsg('✅ Announcement updated successfully.');
      setEditingItem(null);
      loadNews();
    }
  }

  async function handleDelete(item) {
    if (!confirm(`Delete announcement "${item.title}"?`)) return;
    const { error } = await supabase.from('news').delete().eq('id', item.id);
    if (error) setMsg('Delete failed: ' + error.message);
    else {
      setMsg('✅ Announcement deleted.');
      loadNews();
    }
  }

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <span className="sec-eyebrow">Communication & Bulletins</span>
        <h1 style={{ margin: '4px 0 0', fontSize: '1.8rem', color: 'var(--c-navy)' }}>
          News & Circulars Management
        </h1>
      </div>

      {msg && <div className="ok" style={{ marginBottom: 20 }}>{msg}</div>}

      {/* Create News Form */}
      <form className="card" onSubmit={handleAdd} style={{ padding: '26px', marginBottom: 32, borderTop: '4px solid var(--c-navy)' }}>
        <h3 style={{ margin: '0 0 16px', color: 'var(--c-navy)' }}>Create School Announcement</h3>
        <div className="two">
          <div>
            <label htmlFor="n_title">Headline / Title (English) *</label>
            <input id="n_title" name="title" required placeholder="e.g. Admissions open for new session" />
          </div>
          <div>
            <label htmlFor="n_title_ne">Headline / Title (Nepali)</label>
            <input id="n_title_ne" name="title_ne" placeholder="जस्तै: नयाँ शैक्षिक सत्रका लागि भर्ना खुला" />
          </div>
          <div>
            <label htmlFor="n_kind">Category</label>
            <select id="n_kind" name="kind">
              <option value="Notice">Notice (सूचना)</option>
              <option value="Event">Event (कार्यक्रम)</option>
              <option value="Result">Result (परीक्षा नतिजा)</option>
              <option value="Examination">Examination (परीक्षा)</option>
              <option value="Holiday">Holiday (बिदा)</option>
              <option value="Admission">Admission (भर्ना)</option>
              <option value="Emergency">Emergency (आकस्मिक)</option>
            </select>
          </div>
          <div>
            <label htmlFor="n_date">Publication Date</label>
            <input id="n_date" name="date" type="date" defaultValue={new Date().toISOString().split('T')[0]} />
          </div>
          <div>
            <label htmlFor="n_priority">Priority Level</label>
            <select id="n_priority" name="priority" defaultValue="normal">
              <option value="normal">Normal</option>
              <option value="important">Important</option>
              <option value="urgent">Urgent</option>
            </select>
          </div>
          <div>
            <label htmlFor="n_status">Publication Status</label>
            <select id="n_status" name="status" defaultValue="published">
              <option value="published">Published (Live)</option>
              <option value="draft">Draft (Hidden)</option>
              <option value="archived">Archived</option>
            </select>
          </div>
          <div>
            <label htmlFor="n_deadline">Deadline Date (Optional)</label>
            <input id="n_deadline" name="deadline" type="date" />
          </div>
          <div>
            <label htmlFor="n_expires">Expires After Date (Optional)</label>
            <input id="n_expires" name="expires_at" type="date" />
          </div>
          <div style={{ gridColumn: '1/-1' }}>
            <label htmlFor="n_body">Details (English)</label>
            <textarea id="n_body" name="body" rows={3} placeholder="Full notice body in English..." />
          </div>
          <div style={{ gridColumn: '1/-1' }}>
            <label htmlFor="n_body_ne">Details (Nepali)</label>
            <textarea id="n_body_ne" name="body_ne" rows={3} placeholder="नेपालीमा सूचनाको विस्तृत विवरण..." />
          </div>
        </div>

        <p style={{ marginTop: 20, marginBottom: 0 }}>
          <button className="btn gold" type="submit">📢 Publish Announcement</button>
        </p>
      </form>

      {/* News List Table */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--line)', background: 'var(--bg-subtle)' }}>
          <strong style={{ color: 'var(--c-navy)' }}>Published Bulletins ({news.length})</strong>
        </div>
        <div className="scroll">
          <table>
            <thead>
              <tr style={{ background: 'var(--bg-subtle)' }}>
                <th>Type</th>
                <th>Date</th>
                <th>Title (English & Nepali)</th>
                <th style={{ textAlign: 'right', width: 140 }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {news.map((n) => (
                <tr key={n.id}>
                  <td><span className="tag" style={{ fontSize: '0.74rem' }}>{n.kind}</span></td>
                  <td style={{ fontSize: '0.9rem', color: 'var(--mut)', whiteSpace: 'nowrap' }}>{n.date}</td>
                  <td>
                    <strong style={{ color: 'var(--c-navy)' }}>{n.title}</strong>
                    {n.title_ne && <div className="t">{n.title_ne}</div>}
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <div style={{ display: 'inline-flex', gap: 6 }}>
                      <button type="button" className="btn-edit" onClick={() => setEditingItem(n)}>
                        ✏️ Edit
                      </button>
                      <button type="button" className="del" onClick={() => handleDelete(n)}>
                        🗑️
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {!news.length && !loading && (
                <tr>
                  <td colSpan={4} style={{ textAlign: 'center', padding: '28px', color: 'var(--mut)' }}>
                    No announcements published yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit News Modal */}
      {editingItem && (
        <div className="admin-modal-backdrop" onClick={() => setEditingItem(null)}>
          <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
              <h3 style={{ margin: 0, color: 'var(--c-navy)' }}>Edit Announcement</h3>
              <button type="button" className="del" onClick={() => setEditingItem(null)}>✕</button>
            </div>

            <form onSubmit={handleUpdate}>
              <div className="two">
                <div>
                  <label htmlFor="ed_n_title">Headline (English) *</label>
                  <input id="ed_n_title" name="title" defaultValue={editingItem.title} required />
                </div>
                <div>
                  <label htmlFor="ed_n_title_ne">Headline (Nepali)</label>
                  <input id="ed_n_title_ne" name="title_ne" defaultValue={editingItem.title_ne || ''} />
                </div>
                <div>
                  <label htmlFor="ed_n_kind">Category</label>
                  <select id="ed_n_kind" name="kind" defaultValue={editingItem.kind || 'Notice'}>
                    <option value="Notice">Notice (सूचना)</option>
                    <option value="Event">Event (कार्यक्रम)</option>
                    <option value="Result">Result (परीक्षा नतिजा)</option>
                    <option value="Examination">Examination (परीक्षा)</option>
                    <option value="Holiday">Holiday (बिदा)</option>
                    <option value="Admission">Admission (भर्ना)</option>
                    <option value="Emergency">Emergency (आकस्मिक)</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="ed_n_date">Date</label>
                  <input id="ed_n_date" name="date" type="date" defaultValue={editingItem.date} />
                </div>
                <div>
                  <label htmlFor="ed_n_priority">Priority Level</label>
                  <select id="ed_n_priority" name="priority" defaultValue={editingItem.priority || 'normal'}>
                    <option value="normal">Normal</option>
                    <option value="important">Important</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="ed_n_status">Status</label>
                  <select id="ed_n_status" name="status" defaultValue={editingItem.status || 'published'}>
                    <option value="published">Published (Live)</option>
                    <option value="draft">Draft (Hidden)</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="ed_n_deadline">Deadline Date</label>
                  <input id="ed_n_deadline" name="deadline" type="date" defaultValue={editingItem.deadline || ''} />
                </div>
                <div>
                  <label htmlFor="ed_n_expires">Expires After Date</label>
                  <input id="ed_n_expires" name="expires_at" type="date" defaultValue={editingItem.expires_at || ''} />
                </div>
                <div style={{ gridColumn: '1/-1' }}>
                  <label htmlFor="ed_n_body">Details (English)</label>
                  <textarea id="ed_n_body" name="body" rows={3} defaultValue={editingItem.body || ''} />
                </div>
                <div style={{ gridColumn: '1/-1' }}>
                  <label htmlFor="ed_n_body_ne">Details (Nepali)</label>
                  <textarea id="ed_n_body_ne" name="body_ne" rows={3} defaultValue={editingItem.body_ne || ''} />
                </div>
              </div>

              <div style={{ display: 'flex', gap: 10, marginTop: 24 }}>
                <button className="btn gold" type="submit">💾 Update Announcement</button>
                <button className="btn alt" type="button" onClick={() => setEditingItem(null)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

/* ==========================================================================
   MODULE 4: GALLERY MANAGEMENT (Upload, Read, Edit Caption, Delete)
   ========================================================================== */
function GalleryModule() {
  const [gallery, setGallery] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [msg, setMsg] = useState('');
  const [editingItem, setEditingItem] = useState(null);

  const loadGallery = async () => {
    try {
      const { data, error } = await supabase
        .from('gallery')
        .select('id, caption, caption_ne, path, created_at')
        .order('created_at', { ascending: false });
      if (error) setMsg('Error loading gallery: ' + error.message);
      else setGallery(data || []);
    } catch (err) {
      setMsg('Network error: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadGallery();
  }, []);

  async function handleUpload(ev) {
    ev.preventDefault();
    setMsg('');
    setUploading(true);
    const form = ev.target;
    const file = form.file.files[0];
    const caption = form.caption.value.trim();
    const caption_ne = form.caption_ne.value.trim();

    if (!file) {
      setUploading(false);
      return setMsg('Please select a photo file.');
    }
    if (file.size > 5e6) {
      setUploading(false);
      return setMsg('Photo file size must be under 5 MB.');
    }

    const path = `${Date.now()}-${file.name.replace(/[^\w.-]/g, '_')}`;

    try {
      const { error: upErr } = await supabase.storage.from('gallery').upload(path, file);
      if (upErr) {
        setUploading(false);
        return setMsg('Storage upload failed: ' + upErr.message);
      }

      const { error: dbErr } = await supabase.from('gallery').insert({
        path,
        caption: caption || null,
        caption_ne: caption_ne || null,
      });

      setUploading(false);
      if (dbErr) {
        return setMsg('Database record creation failed: ' + dbErr.message);
      }

      setMsg('✅ Photo uploaded and added to gallery.');
      form.reset();
      loadGallery();
    } catch (err) {
      setUploading(false);
      setMsg('Upload error: ' + err.message);
    }
  }

  async function handleUpdateCaption(ev) {
    ev.preventDefault();
    if (!editingItem) return;
    setMsg('');
    const f = Object.fromEntries(new FormData(ev.target));

    const { error } = await supabase
      .from('gallery')
      .update({
        caption: f.caption.trim() || null,
        caption_ne: f.caption_ne.trim() || null,
      })
      .eq('id', editingItem.id);

    if (error) {
      setMsg('Caption update failed: ' + error.message);
    } else {
      setMsg('✅ Image caption updated.');
      setEditingItem(null);
      loadGallery();
    }
  }

  async function handleDelete(item) {
    if (!confirm('Are you sure you want to permanently delete this photo?')) return;
    try {
      if (item.path) {
        await supabase.storage.from('gallery').remove([item.path]);
      }
      const { error } = await supabase.from('gallery').delete().eq('id', item.id);
      if (error) setMsg('Delete failed: ' + error.message);
      else {
        setMsg('✅ Photo deleted.');
        loadGallery();
      }
    } catch (err) {
      setMsg('Delete failed: ' + err.message);
    }
  }

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <span className="sec-eyebrow">Visual Archives</span>
        <h1 style={{ margin: '4px 0 0', fontSize: '1.8rem', color: 'var(--c-navy)' }}>
          Photo Gallery Management
        </h1>
      </div>

      {msg && <div className="ok" style={{ marginBottom: 20 }}>{msg}</div>}

      {/* Upload Form */}
      <form className="card" onSubmit={handleUpload} style={{ padding: '26px', marginBottom: 32, borderTop: '4px solid var(--c-navy)' }}>
        <h3 style={{ margin: '0 0 16px', color: 'var(--c-navy)' }}>Upload School Photograph</h3>
        <div className="two">
          <div>
            <label htmlFor="g_file">Image File (JPG, PNG, WebP &lt; 5MB) *</label>
            <input id="g_file" name="file" type="file" accept="image/*" required />
          </div>
          <div>
            <label htmlFor="g_cap">Caption (English)</label>
            <input id="g_cap" name="caption" placeholder="e.g. Annual Sports Week 2083" />
          </div>
          <div style={{ gridColumn: '1/-1' }}>
            <label htmlFor="g_cap_ne">Caption (Nepali)</label>
            <input id="g_cap_ne" name="caption_ne" placeholder="जस्तै: वार्षिक खेलकुद साता" />
          </div>
        </div>

        <p style={{ marginTop: 20, marginBottom: 0 }}>
          <button className="btn gold" type="submit" disabled={uploading}>
            {uploading ? 'Uploading to Storage...' : '📤 Upload to Gallery'}
          </button>
        </p>
      </form>

      {/* Gallery Grid */}
      <div className="card" style={{ padding: '20px' }}>
        <strong style={{ color: 'var(--c-navy)', display: 'block', marginBottom: 16 }}>
          All Photos ({gallery.length})
        </strong>
        {gallery.length === 0 && !loading ? (
          <p className="t">No photographs uploaded yet.</p>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 16 }}>
            {gallery.map((g) => (
              <div
                key={g.id}
                style={{
                  border: '1px solid var(--line)',
                  borderRadius: 'var(--radius-sm)',
                  overflow: 'hidden',
                  background: 'var(--card)',
                }}
              >
                <img
                  src={photoUrl(g.path)}
                  alt={g.caption || 'Photo'}
                  style={{ width: '100%', height: 140, objectFit: 'cover', display: 'block' }}
                />
                <div style={{ padding: '12px' }}>
                  <strong style={{ fontSize: '0.88rem', color: 'var(--c-navy)', display: 'block', marginBottom: 2 }}>
                    {g.caption || 'No caption'}
                  </strong>
                  {g.caption_ne && <span className="t" style={{ fontSize: '0.8rem', display: 'block' }}>{g.caption_ne}</span>}

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 }}>
                    <button type="button" className="btn-edit" onClick={() => setEditingItem(g)}>
                      ✏️ Edit
                    </button>
                    <button type="button" className="del" onClick={() => handleDelete(g)}>
                      🗑️
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Edit Caption Modal */}
      {editingItem && (
        <div className="admin-modal-backdrop" onClick={() => setEditingItem(null)}>
          <div className="admin-modal" style={{ maxWidth: 520 }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
              <h3 style={{ margin: 0, color: 'var(--c-navy)' }}>Edit Image Caption</h3>
              <button type="button" className="del" onClick={() => setEditingItem(null)}>✕</button>
            </div>

            <form onSubmit={handleUpdateCaption}>
              <label htmlFor="ed_g_cap">Caption (English)</label>
              <input id="ed_g_cap" name="caption" defaultValue={editingItem.caption || ''} />

              <label htmlFor="ed_g_cap_ne">Caption (Nepali)</label>
              <input id="ed_g_cap_ne" name="caption_ne" defaultValue={editingItem.caption_ne || ''} />

              <div style={{ display: 'flex', gap: 10, marginTop: 24 }}>
                <button className="btn gold" type="submit">💾 Save Caption</button>
                <button className="btn alt" type="button" onClick={() => setEditingItem(null)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

/* ==========================================================================
   MODULE 5: ENQUIRIES MANAGEMENT (Search, Filter, Actions, Delete)
   ========================================================================== */
function EnquiriesModule() {
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [gradeFilter, setGradeFilter] = useState('ALL');
  const [msg, setMsg] = useState('');

  const loadEnquiries = async () => {
    try {
      const { data, error } = await supabase
        .from('enquiries')
        .select('id, student, grade, guardian, phone, email, message, created_at')
        .order('created_at', { ascending: false });
      if (error) setMsg('Error loading enquiries: ' + error.message);
      else setEnquiries(data || []);
    } catch (err) {
      setMsg('Network error: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEnquiries();
  }, []);

  async function handleDelete(item) {
    if (!confirm(`Delete enquiry submitted for student "${item.student}"?`)) return;
    const { error } = await supabase.from('enquiries').delete().eq('id', item.id);
    if (error) setMsg('Delete failed: ' + error.message);
    else {
      setMsg('✅ Enquiry deleted from inbox.');
      loadEnquiries();
    }
  }

  const filteredEnquiries = enquiries.filter((e) => {
    const q = searchQuery.toLowerCase();
    const matchQuery =
      !q ||
      (e.student && e.student.toLowerCase().includes(q)) ||
      (e.guardian && e.guardian.toLowerCase().includes(q)) ||
      (e.phone && e.phone.toLowerCase().includes(q)) ||
      (e.message && e.message.toLowerCase().includes(q));

    const matchGrade = gradeFilter === 'ALL' || e.grade === gradeFilter;

    return matchQuery && matchGrade;
  });

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <span className="sec-eyebrow">Admissions & Contact Inbox</span>
        <h1 style={{ margin: '4px 0 0', fontSize: '1.8rem', color: 'var(--c-navy)' }}>
          Student Enquiries Management
        </h1>
      </div>

      {msg && <div className="ok" style={{ marginBottom: 20 }}>{msg}</div>}

      {/* Filter & Search Bar */}
      <div className="card" style={{ padding: '18px 22px', marginBottom: 24, display: 'flex', gap: 14, flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ flex: '1 1 240px' }}>
          <input
            type="search"
            placeholder="🔍 Search by student, guardian, or phone..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div style={{ width: 180 }}>
          <select value={gradeFilter} onChange={(e) => setGradeFilter(e.target.value)}>
            <option value="ALL">All Grades</option>
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => (
              <option key={i} value={'Grade ' + i}>Grade {i}</option>
            ))}
          </select>
        </div>
        <button
          type="button"
          className="btn alt"
          style={{ padding: '9px 14px', fontSize: '0.88rem' }}
          onClick={() => { setSearchQuery(''); setGradeFilter('ALL'); }}
        >
          Reset Filters
        </button>
      </div>

      {/* Enquiries Stream List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {filteredEnquiries.map((r) => (
          <div
            key={r.id}
            className="card"
            style={{
              borderLeft: '5px solid var(--c-navy)',
              padding: '22px 24px',
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <strong style={{ fontSize: '1.18rem', color: 'var(--c-navy)' }}>{r.student}</strong>
                <span className="tag">{r.grade || 'General'}</span>
              </div>
              <span className="t" style={{ fontSize: '0.84rem' }}>
                {r.created_at ? new Date(r.created_at).toLocaleString() : 'Recent'}
              </span>
            </div>

            <div style={{ fontSize: '0.94rem', color: 'var(--fg)', marginTop: 4 }}>
              <strong>Guardian:</strong> {r.guardian} · 📞{' '}
              <a href={`tel:${r.phone}`} style={{ color: 'var(--c-royal)', fontWeight: 600 }}>
                {r.phone}
              </a>
              {r.email && (
                <>
                  {' '}· ✉️{' '}
                  <a href={`mailto:${r.email}`} style={{ color: 'var(--c-royal)' }}>
                    {r.email}
                  </a>
                </>
              )}
            </div>

            {r.message && (
              <div
                style={{
                  background: 'var(--bg-subtle)',
                  padding: '10px 14px',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: '0.9rem',
                  fontStyle: 'italic',
                  color: 'var(--fg)',
                  margin: '4px 0',
                }}
              >
                "{r.message}"
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 4 }}>
              <button type="button" className="del" onClick={() => handleDelete(r)}>
                🗑️ Delete Enquiry
              </button>
            </div>
          </div>
        ))}

        {!filteredEnquiries.length && !loading && (
          <div className="card" style={{ textAlign: 'center', padding: '36px' }}>
            <p className="t" style={{ margin: 0 }}>No enquiries matching your search.</p>
          </div>
        )}
      </div>
    </div>
  );
}

/* ==========================================================================
   MODULE 6: HISTORY TIMELINE MANAGEMENT
   ========================================================================== */
function TimelineModule() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');
  const [editing, setEditing] = useState(null);

  const load = async () => {
    const { data, error } = await supabase
      .from('timeline_events')
      .select('id, year_bs, year_ad, title, title_ne, description, description_ne, category, sort')
      .order('sort', { ascending: true });
    if (error) {
      setMsg(isMissingSchemaError(error) ? 'ℹ️ Run supabase/migrations/20261209_digital_transformation.sql to manage timeline entries.' : '⚠️ ' + formatSupabaseError(error));
    } else {
      setItems(data || []);
    }
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  async function handleAdd(ev) {
    ev.preventDefault();
    setMsg('');
    const f = Object.fromEntries(new FormData(ev.target));
    const { error } = await supabase.from('timeline_events').insert({
      year_bs: f.year_bs.trim(),
      year_ad: f.year_ad.trim() || null,
      title: f.title.trim(),
      title_ne: f.title_ne.trim() || null,
      description: f.description.trim() || null,
      description_ne: f.description_ne.trim() || null,
      category: f.category || 'Milestone',
      sort: Number(f.sort || 10),
    });
    if (error) setMsg('⚠️ ' + formatSupabaseError(error));
    else { setMsg('✅ Milestone added.'); ev.target.reset(); load(); }
  }

  async function handleUpdate(ev) {
    ev.preventDefault();
    if (!editing) return;
    const f = Object.fromEntries(new FormData(ev.target));
    const { error } = await supabase.from('timeline_events').update({
      year_bs: f.year_bs.trim(),
      year_ad: f.year_ad.trim() || null,
      title: f.title.trim(),
      title_ne: f.title_ne.trim() || null,
      description: f.description.trim() || null,
      description_ne: f.description_ne.trim() || null,
      category: f.category || 'Milestone',
      sort: Number(f.sort || 10),
    }).eq('id', editing.id);
    if (error) setMsg('⚠️ ' + formatSupabaseError(error));
    else { setMsg('✅ Milestone updated.'); setEditing(null); load(); }
  }

  async function handleDelete(item) {
    if (!confirm(`Delete milestone "${item.title}"?`)) return;
    const { error } = await supabase.from('timeline_events').delete().eq('id', item.id);
    if (error) setMsg('⚠️ ' + formatSupabaseError(error));
    else { setMsg('✅ Milestone deleted.'); load(); }
  }

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <span className="sec-eyebrow">Institutional Heritage</span>
        <h1 style={{ margin: '4px 0 0', fontSize: '1.8rem' }}>History Timeline Management</h1>
      </div>

      {msg && <div className="ok" style={{ marginBottom: 20 }}>{msg}</div>}

      <form className="card" onSubmit={handleAdd} style={{ marginBottom: 28, borderTop: '4px solid var(--c-navy)' }}>
        <h3 style={{ margin: '0 0 14px' }}>Add Historical Milestone</h3>
        <div className="two">
          <div>
            <label htmlFor="t_ybs">Year (BS) *</label>
            <input id="t_ybs" name="year_bs" required placeholder="e.g. 2016 BS" />
          </div>
          <div>
            <label htmlFor="t_yad">Year (AD)</label>
            <input id="t_yad" name="year_ad" placeholder="e.g. 1959 AD" />
          </div>
          <div>
            <label htmlFor="t_title">Title (English) *</label>
            <input id="t_title" name="title" required />
          </div>
          <div>
            <label htmlFor="t_titlene">Title (Nepali)</label>
            <input id="t_titlene" name="title_ne" />
          </div>
          <div>
            <label htmlFor="t_cat">Category</label>
            <select id="t_cat" name="category" defaultValue="Milestone">
              <option value="Establishment">Establishment</option>
              <option value="Academic">Academic</option>
              <option value="Infrastructure">Infrastructure</option>
              <option value="Achievement">Achievement</option>
              <option value="Milestone">Milestone</option>
            </select>
          </div>
          <div>
            <label htmlFor="t_sort">Order</label>
            <input id="t_sort" name="sort" type="number" defaultValue="10" />
          </div>
          <div style={{ gridColumn: '1/-1' }}>
            <label htmlFor="t_desc">Description (English)</label>
            <textarea id="t_desc" name="description" rows={2} />
          </div>
          <div style={{ gridColumn: '1/-1' }}>
            <label htmlFor="t_descne">Description (Nepali)</label>
            <textarea id="t_descne" name="description_ne" rows={2} />
          </div>
        </div>
        <div style={{ marginTop: 18 }}>
          <button className="btn gold" type="submit">💾 Add Timeline Entry</button>
        </div>
      </form>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div className="scroll">
          <table>
            <thead>
              <tr><th>Year</th><th>Category</th><th>Title</th><th style={{ textAlign: 'right' }}>Actions</th></tr>
            </thead>
            <tbody>
              {items.map((it) => (
                <tr key={it.id}>
                  <td><strong>{it.year_bs}</strong></td>
                  <td><span className="tag">{it.category}</span></td>
                  <td><strong>{it.title}</strong>{it.title_ne && <div className="t">{it.title_ne}</div>}</td>
                  <td style={{ textAlign: 'right' }}>
                    <div style={{ display: 'inline-flex', gap: 6 }}>
                      <button type="button" className="btn-edit" onClick={() => setEditing(it)}>✏️ Edit</button>
                      <button type="button" className="del" onClick={() => handleDelete(it)}>🗑️</button>
                    </div>
                  </td>
                </tr>
              ))}
              {!items.length && !loading && (
                <tr><td colSpan={4} style={{ textAlign: 'center', padding: 24 }}>No timeline entries yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {editing && (
        <div className="admin-modal-backdrop" onClick={() => setEditing(null)}>
          <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h3 style={{ margin: 0 }}>Edit Timeline Entry</h3>
              <button type="button" className="del" onClick={() => setEditing(null)}>✕</button>
            </div>
            <form onSubmit={handleUpdate}>
              <div className="two">
                <div><label>Year (BS) *</label><input name="year_bs" defaultValue={editing.year_bs} required /></div>
                <div><label>Year (AD)</label><input name="year_ad" defaultValue={editing.year_ad || ''} /></div>
                <div><label>Title (EN) *</label><input name="title" defaultValue={editing.title} required /></div>
                <div><label>Title (NE)</label><input name="title_ne" defaultValue={editing.title_ne || ''} /></div>
                <div><label>Category</label><input name="category" defaultValue={editing.category} /></div>
                <div><label>Sort</label><input name="sort" type="number" defaultValue={editing.sort} /></div>
                <div style={{ gridColumn: '1/-1' }}><label>Description (EN)</label><textarea name="description" rows={2} defaultValue={editing.description || ''} /></div>
                <div style={{ gridColumn: '1/-1' }}><label>Description (NE)</label><textarea name="description_ne" rows={2} defaultValue={editing.description_ne || ''} /></div>
              </div>
              <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
                <button className="btn gold" type="submit">💾 Save Changes</button>
                <button className="btn alt" type="button" onClick={() => setEditing(null)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

/* ==========================================================================
   MODULE 7: STUDENT ACHIEVEMENT CENTRE MANAGEMENT
   ========================================================================== */
function AchievementsModule() {
  const [items, setItems] = useState([]);
  const [msg, setMsg] = useState('');

  const load = async () => {
    const { data, error } = await supabase
      .from('achievements')
      .select('id, title, title_ne, category, year_bs, description, guardian_consent, created_at')
      .order('created_at', { ascending: false });
    if (error) {
      setMsg(isMissingSchemaError(error) ? 'ℹ️ Run supabase/migrations/20261209_digital_transformation.sql to manage achievements.' : '⚠️ ' + formatSupabaseError(error));
    } else {
      setItems(data || []);
    }
  };

  useEffect(() => { load(); }, []);

  async function handleAdd(ev) {
    ev.preventDefault();
    setMsg('');
    const f = Object.fromEntries(new FormData(ev.target));
    const consent = Boolean(f.guardian_consent);
    const { error } = await supabase.from('achievements').insert({
      title: f.title.trim(),
      title_ne: f.title_ne.trim() || null,
      category: f.category,
      year_bs: f.year_bs.trim() || null,
      description: f.description.trim() || null,
      description_ne: f.description_ne.trim() || null,
      guardian_consent: consent,
    });
    if (error) setMsg('⚠️ ' + formatSupabaseError(error));
    else { setMsg('✅ Achievement saved.'); ev.target.reset(); load(); }
  }

  async function handleDelete(item) {
    if (!confirm(`Delete achievement "${item.title}"?`)) return;
    const { error } = await supabase.from('achievements').delete().eq('id', item.id);
    if (error) setMsg('⚠️ ' + formatSupabaseError(error));
    else { setMsg('✅ Achievement deleted.'); load(); }
  }

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <span className="sec-eyebrow">Student Excellence</span>
        <h1 style={{ margin: '4px 0 0', fontSize: '1.8rem' }}>Achievement Centre Management</h1>
      </div>

      {msg && <div className="ok" style={{ marginBottom: 20 }}>{msg}</div>}

      <form className="card" onSubmit={handleAdd} style={{ marginBottom: 28, borderTop: '4px solid var(--c-gold)' }}>
        <h3 style={{ margin: '0 0 14px' }}>Publish Student Achievement</h3>
        <div className="two">
          <div><label htmlFor="a_title">Title (English) *</label><input id="a_title" name="title" required /></div>
          <div><label htmlFor="a_titlene">Title (Nepali)</label><input id="a_titlene" name="title_ne" /></div>
          <div>
            <label htmlFor="a_cat">Category *</label>
            <select id="a_cat" name="category" required>
              <option value="Academic Excellence">Academic Excellence</option>
              <option value="Sports">Sports</option>
              <option value="Cultural Activities">Cultural Activities</option>
              <option value="Competitions">Competitions</option>
              <option value="Creative Arts">Creative Arts</option>
              <option value="Student Projects">Student Projects</option>
              <option value="Awards and Recognition">Awards and Recognition</option>
            </select>
          </div>
          <div><label htmlFor="a_yr">Year (BS)</label><input id="a_yr" name="year_bs" placeholder="e.g. 2082 BS" /></div>
          <div style={{ gridColumn: '1/-1' }}><label htmlFor="a_desc">Description (EN)</label><textarea id="a_desc" name="description" rows={2} /></div>
          <div style={{ gridColumn: '1/-1' }}><label htmlFor="a_descne">Description (NE)</label><textarea id="a_descne" name="description_ne" rows={2} /></div>
        </div>
        <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', marginTop: 16 }}>
          <input type="checkbox" name="guardian_consent" value="true" style={{ width: 20, minHeight: 20 }} />
          <span>🛡️ Verified parent/guardian permission obtained for publishing student details</span>
        </label>
        <div style={{ marginTop: 18 }}>
          <button className="btn gold" type="submit">🏆 Save Achievement</button>
        </div>
      </form>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div className="scroll">
          <table>
            <thead><tr><th>Category</th><th>Title</th><th>Consent</th><th style={{ textAlign: 'right' }}>Actions</th></tr></thead>
            <tbody>
              {items.map((it) => (
                <tr key={it.id}>
                  <td><span className="tag">{it.category}</span></td>
                  <td><strong>{it.title}</strong></td>
                  <td>{it.guardian_consent ? '✅ Public' : '🔒 Hidden'}</td>
                  <td style={{ textAlign: 'right' }}><button type="button" className="del" onClick={() => handleDelete(it)}>🗑️</button></td>
                </tr>
              ))}
              {!items.length && <tr><td colSpan={4} style={{ textAlign: 'center', padding: 24 }}>No achievements added yet.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* ==========================================================================
   MODULE 8: PORTALS, CLASSES & USERS SETUP
   ========================================================================== */
function PortalsAdminModule() {
  const [classes, setClasses] = useState([]);
  const [students, setStudents] = useState([]);
  const [msg, setMsg] = useState('');

  const load = async () => {
    const [clsRes, studRes] = await Promise.all([
      supabase.from('classes').select('id, grade, section, academic_year, teacher_id').order('grade'),
      supabase.from('students').select('id, roll_no, full_name, guardian_name, class_id').order('roll_no'),
    ]);
    if (clsRes.error && isMissingSchemaError(clsRes.error)) {
      setMsg('ℹ️ Run supabase/migrations/20261209_digital_transformation.sql to configure Parent, Student & Teacher portal records.');
      return;
    }
    setClasses(clsRes.data || []);
    setStudents(studRes.data || []);
  };

  useEffect(() => { load(); }, []);

  async function addClass(ev) {
    ev.preventDefault();
    setMsg('');
    const f = Object.fromEntries(new FormData(ev.target));
    const { error } = await supabase.from('classes').insert({
      grade: f.grade.trim(),
      section: f.section.trim() || 'A',
      teacher_id: f.teacher_id.trim() || null,
      academic_year: f.academic_year.trim() || '2083 BS',
    });
    if (error) setMsg('⚠️ ' + formatSupabaseError(error));
    else { setMsg('✅ Class created.'); ev.target.reset(); load(); }
  }

  async function addStudent(ev) {
    ev.preventDefault();
    setMsg('');
    const f = Object.fromEntries(new FormData(ev.target));
    const { error } = await supabase.from('students').insert({
      full_name: f.full_name.trim(),
      full_name_ne: f.full_name_ne.trim() || null,
      roll_no: f.roll_no.trim() || null,
      guardian_name: f.guardian_name.trim() || null,
      class_id: f.class_id || null,
      user_id: f.user_id.trim() || null,
    });
    if (error) setMsg('⚠️ ' + formatSupabaseError(error));
    else { setMsg('✅ Student record added.'); ev.target.reset(); load(); }
  }

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <span className="sec-eyebrow">Portal Provisioning</span>
        <h1 style={{ margin: '4px 0 0', fontSize: '1.8rem' }}>Classes, Students & Role Portals</h1>
      </div>

      {msg && <div className="ok" style={{ marginBottom: 20 }}>{msg}</div>}

      <div className="two" style={{ marginBottom: 24 }}>
        <form className="card" onSubmit={addClass}>
          <h3>🏫 Add Class</h3>
          <label htmlFor="c_grade">Grade *</label>
          <input id="c_grade" name="grade" required placeholder="e.g. Grade 9" />
          <label htmlFor="c_sec">Section</label>
          <input id="c_sec" name="section" defaultValue="A" />
          <label htmlFor="c_year">Academic Year</label>
          <input id="c_year" name="academic_year" defaultValue="2083 BS" />
          <label htmlFor="c_tid">Teacher User UUID (Optional)</label>
          <input id="c_tid" name="teacher_id" placeholder="Auth user UUID from user_profiles" />
          <div style={{ marginTop: 16 }}>
            <button className="btn gold" type="submit">Save Class</button>
          </div>
        </form>

        <form className="card" onSubmit={addStudent}>
          <h3>🎒 Add Student Record</h3>
          <label htmlFor="s_name">Full Name (EN) *</label>
          <input id="s_name" name="full_name" required />
          <label htmlFor="s_namene">Full Name (NE)</label>
          <input id="s_namene" name="full_name_ne" />
          <label htmlFor="s_roll">Roll No.</label>
          <input id="s_roll" name="roll_no" />
          <label htmlFor="s_cls">Class</label>
          <select id="s_cls" name="class_id">
            <option value="">Select Class</option>
            {classes.map((c) => <option key={c.id} value={c.id}>{c.grade} ({c.section})</option>)}
          </select>
          <label htmlFor="s_guard">Guardian Name</label>
          <input id="s_guard" name="guardian_name" />
          <label htmlFor="s_uid">Student Auth UUID (Optional)</label>
          <input id="s_uid" name="user_id" placeholder="Links student login account" />
          <div style={{ marginTop: 16 }}>
            <button className="btn" type="submit">Save Student</button>
          </div>
        </form>
      </div>

      <div className="card">
        <h3>📋 Active Classes ({classes.length}) & Students ({students.length})</h3>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 12 }}>
          <Link href="/portal/parent" className="btn alt">👨‍👩‍👧 Preview Parent Portal</Link>
          <Link href="/portal/student" className="btn alt">🎒 Preview Student Portal</Link>
          <Link href="/portal/teacher" className="btn alt">👩‍🏫 Preview Teacher Portal</Link>
        </div>
      </div>
    </div>
  );
}
