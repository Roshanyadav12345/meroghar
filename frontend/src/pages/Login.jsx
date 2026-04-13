import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);

  const demoAccounts = [
    { role: 'Super Admin', email: 'superadmin@meroghar.np', password: 'Admin@1234', icon: '🛡️' },
    { role: 'Admin', email: 'admin@meroghar.np', password: 'Admin@1234', icon: '👤' },
    { role: 'Tenant', email: 'user@meroghar.np', password: 'User@1234', icon: '🏠' }
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(form.email, form.password);
      toast.success('Welcome to Mero Ghar!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight:'100vh', background:'linear-gradient(135deg,#1a1a2e 0%,#16213e 50%,#0f3460 100%)', display:'flex', alignItems:'center', justifyContent:'center', padding:20 }}>
      <div style={{ background:'#fff', borderRadius:20, padding:40, width:420, maxWidth:'100%', boxShadow:'0 24px 80px rgba(0,0,0,0.4)' }}>
        {/* Logo */}
        <div style={{ textAlign:'center', marginBottom:28 }}>
          <div style={{ fontFamily:'Tiro Devanagari Nepali,serif', fontSize:40, color:'#1a1a2e', lineHeight:1 }}>मेरो घर</div>
          <div style={{ color:'#e74c3c', fontSize:11, letterSpacing:3, textTransform:'uppercase', marginTop:4 }}>Mero Ghar · House Rental Nepal</div>
        </div>

        {/* Demo quick-login */}
        <div style={{ marginBottom:20 }}>
          <p style={{ fontSize:12, color:'var(--muted)', marginBottom:8, textAlign:'center' }}>Quick demo login</p>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:6 }}>
            {demoAccounts.map(acc => (
              <button key={acc.role} onClick={() => setForm({ email: acc.email, password: acc.password })}
                style={{ padding:'8px 4px', border:'1.5px solid var(--border)', borderRadius:9, background:'#fff', cursor:'pointer', fontSize:11, fontFamily:'DM Sans,sans-serif', textAlign:'center', transition:'0.2s' }}
                onMouseEnter={e => { e.target.style.borderColor='var(--red)'; e.target.style.color='var(--red)'; }}
                onMouseLeave={e => { e.target.style.borderColor='var(--border)'; e.target.style.color=''; }}>
                <div style={{ fontSize:18 }}>{acc.icon}</div>
                {acc.role}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input className="form-control" type="email" value={form.email}
              onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="you@example.com" required />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input className="form-control" type="password" value={form.password}
              onChange={e => setForm(f => ({ ...f, password: e.target.value }))} placeholder="••••••••" required />
          </div>
          <div style={{ textAlign:'right', marginBottom:16 }}>
            <Link to="/forgot-password" style={{ fontSize:13, color:'var(--red)', textDecoration:'none' }}>Forgot password?</Link>
          </div>
          <button className="btn btn-primary btn-lg w-full" type="submit" disabled={loading} style={{ justifyContent:'center' }}>
            {loading ? 'Signing in…' : 'Sign In to Mero Ghar →'}
          </button>
        </form>

        <div style={{ textAlign:'center', marginTop:20, fontSize:13, color:'var(--muted)' }}>
          Don't have an account? <Link to="/register" style={{ color:'var(--red)', textDecoration:'none' }}>Register</Link>
        </div>
      </div>
    </div>
  );
}
