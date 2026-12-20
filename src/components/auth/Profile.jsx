'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getSession, signOut, updateProfile } from '../../lib/api/dashboard.js';

export default function Profile() {
  const [session, setSession] = useState(null);
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    getSession(controller.signal).then(data => { setSession(data); setName(data.user.name); })
      .catch(err => { if (!controller.signal.aborted) setError(err.message); })
      .finally(() => { if (!controller.signal.aborted) setBusy(false); });
    return () => controller.abort();
  }, []);

  async function save(event) {
    event.preventDefault(); setBusy(true); setError(''); setMessage('');
    try {
      const result = await updateProfile(session, { name });
      setSession(current => ({ ...current, user: result.user }));
      setMessage('Profile updated.');
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }

  async function logout() {
    setBusy(true); setError('');
    try { await signOut(session); window.location.assign('/login'); }
    catch (err) { setError(err.message); setBusy(false); }
  }

  return <main className="profile-page"><header><Link className="auth-brand" href="/dashboard">bizpilot<span>.</span></Link><Link className="profile-back" href="/dashboard">Back to dashboard</Link></header>
    <section className="profile-card"><p className="auth-eyebrow">ACCOUNT SETTINGS</p><h1>Your profile</h1>
      {busy && !session && !error && <p role="status">Loading profile…</p>}
      {error && !session && <div className="auth-error" role="alert">{error} <Link href="/login">Sign in</Link></div>}
      {session && <>
        <div className="profile-workspace"><span>Workspace</span><strong>{session.workspace.name}</strong></div>
        <form className="auth-form" onSubmit={save}>
          <label htmlFor="profile-name">Name</label><input id="profile-name" value={name} onChange={event => setName(event.target.value)} minLength={2} maxLength={80} required />
          <label htmlFor="profile-email">Email</label><input id="profile-email" type="email" value={session.user.email} readOnly />
          {message && <p className="auth-success" role="status">{message}</p>}
          {error && <p className="auth-error" role="alert">{error}</p>}
          <button className="auth-submit" disabled={busy || name === session.user.name}>{busy ? 'Saving…' : 'Save profile'}</button>
        </form>
        <div className="profile-session"><div><strong>Sign out</strong><p>This signs out all active sessions for this account.</p></div><button className="profile-logout" onClick={logout} disabled={busy}>Sign out</button></div>
      </>}
    </section>
  </main>;
}

