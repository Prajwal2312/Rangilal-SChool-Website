'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { supabase, isSupabaseConfigured, formatSupabaseError } from '@/lib/supabase';
import { useT } from '@/lib/lang';
import { school } from '@/lib/school';

export default function LoginPage() {
  const t = useT();
  const l = t.login;
  const router = useRouter();

  const [user, setUser] = useState(undefined);
  const [isAdmin, setIsAdmin] = useState(false);
  const [checkingRole, setCheckingRole] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    let active = true;
    if (!user) {
      setIsAdmin(false);
      setCheckingRole(false);
      return;
    }

    setCheckingRole(true);
    supabase
      .from('admins')
      .select('user_id')
      .eq('user_id', user.id)
      .then(({ data, error: roleErr }) => {
        if (!active) return;
        setCheckingRole(false);
        setIsAdmin(!roleErr && Array.isArray(data) && data.length > 0);
      })
      .catch(() => {
        if (!active) return;
        setCheckingRole(false);
        setIsAdmin(false);
      });

    return () => {
      active = false;
    };
  }, [user]);

  async function handleSubmit(ev) {
    ev.preventDefault();
    if (submitting) return;
    setError('');

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setError(l.missingFields);
      return;
    }

    if (!isSupabaseConfigured()) {
      setError('Authentication service is not configured yet. Please check environment settings.');
      return;
    }

    setSubmitting(true);
    try {
      const { data, error: signInErr } = await supabase.auth.signInWithPassword({
        email: trimmedEmail,
        password,
      });

      if (signInErr) {
        setSubmitting(false);
        setError(formatSupabaseError(signInErr));
        return;
      }

      if (data?.user) {
        const { data: adminRows } = await supabase
          .from('admins')
          .select('user_id')
          .eq('user_id', data.user.id);

        if (Array.isArray(adminRows) && adminRows.length > 0) {
          router.push('/admin');
          return;
        }

        const { data: profRows } = await supabase
          .from('user_profiles')
          .select('role')
          .eq('user_id', data.user.id)
          .limit(1);

        const role = profRows?.[0]?.role;
        if (role === 'teacher') { router.push('/portal/teacher'); return; }
        if (role === 'parent') { router.push('/portal/parent'); return; }
        if (role === 'student') { router.push('/portal/student'); return; }
      }

      setSubmitting(false);
    } catch (err) {
      setSubmitting(false);
      setError(formatSupabaseError(err));
    }
  }

  async function handleSignOut() {
    await supabase.auth.signOut();
    setUser(null);
    setIsAdmin(false);
    setError('');
  }

  return (
    <section className="pg">
      <div className="wrap" style={{ maxWidth: 480 }}>
        <div
          className="card"
          style={{
            padding: '38px 32px',
            borderTop: '5px solid var(--c-navy)',
            boxShadow: 'var(--shadow-lg)',
          }}
        >
          {/* Institutional Crest & Heading */}
          <div style={{ textAlign: 'center', marginBottom: 26 }}>
            <img
              src="/images/crest.svg"
              alt={school.name}
              width="60"
              height="60"
              style={{ marginBottom: 12 }}
            />
            <div>
              <span className="sec-eyebrow">{l.eyebrow}</span>
            </div>
            <h1 style={{ margin: '6px 0 8px', fontSize: 'clamp(1.6rem, 3.5vw, 2rem)' }}>
              {l.title}
            </h1>
            <p className="t" style={{ fontSize: '0.94rem', lineHeight: 1.6, margin: 0 }}>
              {l.subtitle}
            </p>
          </div>

          {/* Checking Auth State */}
          {(user === undefined || checkingRole) && (
            <div style={{ textAlign: 'center', padding: '24px 0' }}>
              <p className="t" style={{ margin: 0 }}>{l.signingIn}</p>
            </div>
          )}

          {/* Already Signed In */}
          {user && !checkingRole && (
            <div
              style={{
                background: isAdmin ? 'var(--c-gold-tint)' : 'rgba(220, 38, 38, 0.08)',
                border: `1.5px solid ${isAdmin ? 'var(--c-gold)' : '#DC2626'}`,
                borderRadius: 'var(--radius-sm)',
                padding: '20px',
                textAlign: 'center',
              }}
            >
              <div style={{ fontSize: '0.88rem', color: 'var(--mut)', marginBottom: 6 }}>
                {l.signedInAs}
              </div>
              <div style={{ fontWeight: 700, fontSize: '1rem', marginBottom: 14, wordBreak: 'break-word' }}>
                {user.email}
              </div>

              {!isAdmin && (
                <p style={{ color: '#991B1B', fontSize: '0.92rem', lineHeight: 1.6, marginBottom: 16 }}>
                  <strong>{l.notAdminTitle}:</strong> {l.notAdminDesc}
                </p>
              )}

              <div className="row" style={{ justifyContent: 'center' }}>
                {isAdmin && (
                  <Link href="/admin" className="btn gold" style={{ width: '100%' }}>
                    📊 {l.goDashboard}
                  </Link>
                )}
                <button type="button" className="btn alt" style={{ width: '100%' }} onClick={handleSignOut}>
                  🚪 {l.signOut}
                </button>
              </div>
            </div>
          )}

          {/* Sign-In Form */}
          {user === null && (
            <form onSubmit={handleSubmit}>
              <label htmlFor="login_email">{l.email}</label>
              <input
                id="login_email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(ev) => setEmail(ev.target.value)}
                placeholder="admin@rangilalschool.edu.np"
              />

              <label htmlFor="login_password">{l.password}</label>
              <div className="password-field">
                <input
                  id="login_password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(ev) => setPassword(ev.target.value)}
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? l.hidePass : l.showPass}
                >
                  {showPassword ? l.hidePass : l.showPass}
                </button>
              </div>

              <div style={{ marginTop: 24 }}>
                <button
                  className="btn gold"
                  style={{ width: '100%', fontSize: '1rem' }}
                  type="submit"
                  disabled={submitting}
                  aria-busy={submitting}
                >
                  {submitting ? l.signingIn : `🔐 ${l.submit}`}
                </button>
              </div>

              {error && (
                <div
                  className="ok"
                  role="alert"
                  style={{
                    background: 'rgba(220, 38, 38, 0.1)',
                    borderColor: '#DC2626',
                    color: '#991B1B',
                    marginTop: 18,
                  }}
                >
                  ⚠️ {error}
                </div>
              )}
            </form>
          )}

          {/* Security Footer & Back Navigation */}
          <div
            style={{
              marginTop: 24,
              paddingTop: 18,
              borderTop: '1px solid var(--line)',
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
              alignItems: 'center',
              textAlign: 'center',
            }}
          >
            <div style={{ width: '100%' }}>
              <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--mut)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                {l.rolePortalHeading}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(150px, 100%), 1fr))', gap: 8 }}>
                <Link href="/portal/parent" className="btn alt" style={{ padding: '8px 10px', fontSize: '0.84rem' }}>👨‍👩‍👧 {l.roleParent}</Link>
                <Link href="/portal/student" className="btn alt" style={{ padding: '8px 10px', fontSize: '0.84rem' }}>🎒 {l.roleStudent}</Link>
                <Link href="/portal/teacher" className="btn alt" style={{ padding: '8px 10px', fontSize: '0.84rem' }}>👩‍🏫 {l.roleTeacher}</Link>
                <Link href="/admin" className="btn alt" style={{ padding: '8px 10px', fontSize: '0.84rem' }}>🔐 {l.roleAdmin}</Link>
              </div>
            </div>
            <p className="t" style={{ fontSize: '0.82rem', margin: 0, lineHeight: 1.5 }}>
              🔒 {l.adminNote}
            </p>
            <Link href="/" className="btn alt" style={{ width: '100%' }}>
              ← {l.backHome}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
