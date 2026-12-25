import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { api, useAuth } from '../api.js';

const Field = ({ label, ...p }) => <label className="field"><span>{label}</span><input {...p} required /></label>;

export function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [f, setF] = useState({ email: '', password: '', role: 'buyer' });
  const [error, setError] = useState('');
  const on = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault();
    try { const r = await api('/api/auth/login', { method: 'POST', body: f }); login(r); navigate(r.role === 'buyer' ? '/' : '/'); }
    catch (err) { setError(err.message); }
  };
  return (
    <form className="authbox" onSubmit={submit}>
      <h1>Log in</h1>
      <div className="seg">{['buyer', 'seller', 'admin'].map((r) => <button type="button" key={r} className={f.role === r ? 'on' : ''} onClick={() => setF({ ...f, role: r })}>{r}</button>)}</div>
      <Field label="Email" type="email" value={f.email} onChange={on('email')} />
      <Field label="Password" type="password" value={f.password} onChange={on('password')} />
      {error && <p className="error">{error}</p>}
      <button className="btn dark wide">Log in</button>
      <p className="muted">New here? <Link to="/register">Create an account</Link></p>
    </form>
  );
}

export function Register() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [role, setRole] = useState(params.get('role') === 'seller' ? 'seller' : 'buyer');
  const [f, setF] = useState({ name: '', email: '', password: '', phone: '', address: '' });
  const [error, setError] = useState('');
  const [done, setDone] = useState('');
  const on = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault();
    try {
      const r = await api(`/api/auth/register/${role}`, { method: 'POST', body: f });
      if (role === 'seller') return setDone(r.message);
      login({ token: r.token, role: 'buyer', name: f.name }); navigate('/');
    } catch (err) { setError(err.message); }
  };
  if (done) return <div className="authbox"><h1>Thanks for registering</h1><p>{done}</p></div>;
  return (
    <form className="authbox" onSubmit={submit}>
      <h1>Create an account</h1>
      <div className="seg">{['buyer', 'seller'].map((r) => <button type="button" key={r} className={role === r ? 'on' : ''} onClick={() => setRole(r)}>{r}</button>)}</div>
      <Field label="Full name" value={f.name} onChange={on('name')} />
      <Field label="Email" type="email" value={f.email} onChange={on('email')} />
      <Field label="Password (min 8 characters)" type="password" minLength={8} value={f.password} onChange={on('password')} />
      <Field label="Phone number" value={f.phone} onChange={on('phone')} />
      <Field label="Address" value={f.address} onChange={on('address')} />
      {role === 'seller' && <p className="muted">Seller accounts are reviewed by an admin before you can publish gemstones.</p>}
      {error && <p className="error">{error}</p>}
      <button className="btn dark wide">Create account</button>
    </form>
  );
}
