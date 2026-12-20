'use client';

import { useState } from 'react';
import Link from 'next/link';
import { signIn, signUp } from '../../lib/api/dashboard.js';

export default function AuthForm({ mode }) {
  const signup = mode === 'signup';
  const [values, setValues] = useState({ name: '', workspaceName: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const change = event => setValues(previous => ({ ...previous, [event.target.name]: event.target.value }));

  async function submit(event) {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (signup) await signUp(values);
      else await signIn({ email: values.email, password: values.password });
      window.location.assign('/dashboard');
    } catch (err) {
      setError(err.message || 'Unable to continue. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return <main className="auth-page">
    <section className="auth-card" aria-labelledby="auth-title">
      <Link className="auth-brand" href="/login">bizpilot<span>.</span></Link>
      <p className="auth-eyebrow">BUSINESS OPERATIONS</p>
      <h1 id="auth-title">{signup ? 'Create your workspace' : 'Welcome back'}</h1>
      <p className="auth-intro">{signup ? 'Set up a secure workspace for your business.' : 'Sign in to continue to your workspace.'}</p>
      <form onSubmit={submit} className="auth-form">
        {signup && <>
          <label htmlFor="name">Your name</label>
          <input id="name" name="name" autoComplete="name" value={values.name} onChange={change} minLength={2} maxLength={80} required />
          <label htmlFor="workspaceName">Business name</label>
          <input id="workspaceName" name="workspaceName" autoComplete="organization" value={values.workspaceName} onChange={change} minLength={2} maxLength={100} required />
        </>}
        <label htmlFor="email">Email address</label>
        <input id="email" name="email" type="email" autoComplete="email" value={values.email} onChange={change} maxLength={254} required />
        <label htmlFor="password">Password</label>
        <input id="password" name="password" type="password" autoComplete={signup ? 'new-password' : 'current-password'} value={values.password} onChange={change} minLength={signup ? 12 : 1} maxLength={128} required />
        {signup && <p className="auth-hint">Use at least 12 characters, including uppercase, lowercase and a number.</p>}
        {error && <p className="auth-error" role="alert">{error}</p>}
        <button className="auth-submit" disabled={busy}>{busy ? 'Please wait…' : signup ? 'Create workspace' : 'Sign in'}</button>
      </form>
      <p className="auth-switch">{signup ? 'Already have an account?' : 'New to BizPilot?'} <Link href={signup ? '/login' : '/signup'}>{signup ? 'Sign in' : 'Create a workspace'}</Link></p>
      <p className="auth-security">Your password is stored as a salted hash. BizPilot will never ask you to share it.</p>
    </section>
  </main>;
}

