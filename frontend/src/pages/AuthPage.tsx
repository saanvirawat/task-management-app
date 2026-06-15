import { motion } from 'framer-motion';
import { CheckCircle2, Loader2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { login, register } from '../lib/api';
import { useAuth } from '../stores/auth';

export function AuthPage() {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const setSession = useAuth((state) => state.setSession);
  const navigate = useNavigate();

  async function submit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      const session = mode === 'login' ? await login(form.email, form.password) : await register(form.name, form.email, form.password);
      setSession(session.token, session.user);
      navigate('/');
    } catch (err) {
      setError('Could not complete authentication. Check your credentials and try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="grid min-h-screen bg-pearl text-slate-950 dark:bg-[#0b1020] dark:text-white lg:grid-cols-[1.1fr_0.9fr]">
      <section className="relative hidden overflow-hidden bg-[url('https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1600&q=80')] bg-cover bg-center lg:block">
        <div className="absolute inset-0 bg-slate-950/45" />
        <div className="absolute bottom-10 left-10 max-w-xl text-white">
          <p className="text-sm font-semibold uppercase">TaskFlow</p>
          <h1 className="mt-3 text-5xl font-extrabold tracking-normal">A calmer command center for ambitious teams.</h1>
          <div className="mt-6 grid gap-3 text-sm">
            {['Realtime task collaboration', 'Analytics that make progress visible', 'A workspace polished enough for your portfolio'].map((item) => <span key={item} className="flex items-center gap-2"><CheckCircle2 size={18} /> {item}</span>)}
          </div>
        </div>
      </section>
      <section className="grid place-items-center p-6">
        <motion.form initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} onSubmit={submit} className="panel w-full max-w-md rounded-lg p-6">
          <div>
            <p className="text-sm font-semibold text-brand">Welcome to TaskFlow</p>
            <h2 className="mt-2 text-3xl font-bold">{mode === 'login' ? 'Sign in' : 'Create account'}</h2>
          </div>
          <div className="mt-6 grid gap-3">
            {mode === 'register' && <input className="input" placeholder="Full name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />}
            <input className="input" type="email" placeholder="Email address" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
            <input className="input" type="password" placeholder="Password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
          </div>
          {error && <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-300">{error}</p>}
          <button className="button mt-5 w-full bg-slate-950 text-white dark:bg-white dark:text-slate-950" disabled={loading}>{loading && <Loader2 className="animate-spin" size={17} />} {mode === 'login' ? 'Login' : 'Register'}</button>
          <button type="button" className="mt-4 w-full text-sm font-semibold text-brand" onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>
            {mode === 'login' ? 'Create a new account' : 'Already have an account? Sign in'}
          </button>
        </motion.form>
      </section>
    </main>
  );
}
