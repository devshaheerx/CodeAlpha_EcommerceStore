import { useState } from 'react';
import { Link, Navigate, useSearchParams } from 'react-router';
import Field from '../components/Field.jsx';
import FormError from '../components/FormError.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { api } from '../lib/api.js';

const TEXT = {
  login: {
    title: 'Log in',
    intro: 'Welcome back. Log in to check out and see your orders.',
    button: 'Log in',
    busy: 'Logging in…',
  },
  register: {
    title: 'Create account',
    intro: 'It takes a minute, and lets you check out and track orders.',
    button: 'Create account',
    busy: 'Creating account…',
  },
};

function findProblem({ name, email, password }, isRegister) {
  if (isRegister && !name.trim()) return 'Enter your full name.';
  if (!email.trim()) return 'Enter your email address.';
  if (!password) return 'Enter your password.';
  if (isRegister && password.length < 6) return 'Password must be at least 6 characters.';
  return '';
}

// Log in and Create account share this page.
export default function AuthPage({ mode }) {
  const { user, login } = useAuth();
  const [params] = useSearchParams();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const isRegister = mode === 'register';
  const text = TEXT[mode];

  // Where to go afterwards. Only pages of this site are allowed, never another website.
  const requested = params.get('next') ?? '/';
  const next = /^\/(?![/\\])/.test(requested) ? requested : '/';
  const search = next === '/' ? '' : `?next=${encodeURIComponent(next)}`;

  if (user) return <Navigate to={next} replace />;

  async function handleSubmit(e) {
    e.preventDefault();
    const form = Object.fromEntries(new FormData(e.target));
    const problem = findProblem(form, isRegister);
    setError(problem);
    if (problem) return;

    setBusy(true);
    try {
      login(await api(`/auth/${mode}`, { method: 'POST', body: form }));
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <div className="panel mx-auto mt-12 max-w-[420px]">
      <title>{`Parcel | ${text.title}`}</title>
      <h1 className="mb-1.5 text-[2rem]">{text.title}</h1>
      <p className="mb-6 text-muted">{text.intro}</p>
      <form noValidate onSubmit={handleSubmit}>
        <FormError message={error} />
        {isRegister && <Field id="name" label="Full name" autoComplete="name" maxLength={60} required />}
        <Field id="email" label="Email" type="email" autoComplete="email" required />
        <Field
          id="password"
          label={isRegister ? 'Password (at least 6 characters)' : 'Password'}
          type="password"
          autoComplete={isRegister ? 'new-password' : 'current-password'}
          required
        />
        <button className="btn w-full" type="submit" disabled={busy}>{busy ? text.busy : text.button}</button>
      </form>
      <p className="mt-5 text-center text-[0.95rem]">
        {isRegister ? 'Already have an account? ' : 'New here? '}
        <Link to={`/${isRegister ? 'login' : 'register'}${search}`}>{isRegister ? 'Log in' : 'Create an account'}</Link>
      </p>
    </div>
  );
}
