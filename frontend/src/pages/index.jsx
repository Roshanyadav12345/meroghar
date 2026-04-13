// ──────────────────────────────────────────────
// src/pages/Users.jsx
// ──────────────────────────────────────────────
import { useState, useEffect, useCallback } from 'react';
import { userService } from '../services/index';
import toast from 'react-hot-toast';

const statusBadge = (s) => {
  const m = { active:'badge-green', pending:'badge-gold', inactive:'badge-gray', suspended:'badge-red' };
  return <span className={`badge ${m[s]||'badge-gray'}`}>{s}</span>;
};

export function Users() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('');

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await userService.getAll({ search, role });
      setUsers(res.data.data || []);
    } catch { toast.error('Failed to load users'); }
    finally { setLoading(false); }
  }, [search, role]);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  const handleStatusChange = async (id, status) => {
    try { await userService.update(id, { status }); toast.success('Status updated'); fetchUsers(); }
    catch { toast.error('Update failed'); }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <div><h2 style={{ fontSize:24 }}>👥 User Management</h2><p className="text-muted text-sm">Manage tenants, owners and admins</p></div>
      </div>
      <div className="flex gap-2 mb-4">
        <input className="form-control" style={{ maxWidth:280 }} placeholder="Search name, email, phone…" value={search} onChange={e => setSearch(e.target.value)} />
        <select className="form-control" style={{ width:'auto' }} value={role} onChange={e => setRole(e.target.value)}>
          <option value="">All Roles</option>
          {['tenant','owner','admin'].map(r => <option key={r}>{r}</option>)}
        </select>
      </div>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Role</th><th>District</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            {loading ? <tr><td colSpan={7} style={{ textAlign:'center', padding:32, color:'var(--muted)' }}>Loading…</td></tr>
            : users.length === 0 ? <tr><td colSpan={7} style={{ textAlign:'center', padding:32, color:'var(--muted)' }}>No users found</td></tr>
            : users.map(u => {
              const initials = u.fullName?.split(' ').map(w => w[0]).join('').slice(0,2) || 'U';
              return (
                <tr key={u.id}>
                  <td><div className="flex items-center gap-2"><div className="avatar" style={{ width:32, height:32, fontSize:12 }}>{initials}</div><span className="fw-500">{u.fullName}</span></div></td>
                  <td className="text-muted text-sm">{u.email}</td>
                  <td className="text-sm">{u.phone}</td>
                  <td><span className="badge badge-blue">{u.role}</span></td>
                  <td className="text-sm">{u.district || '—'}</td>
                  <td>{statusBadge(u.status)}</td>
                  <td>
                    <div className="flex gap-2">
                      {u.status === 'pending' && <button className="btn btn-sm btn-success" onClick={() => handleStatusChange(u.id,'active')}>Approve</button>}
                      {u.status === 'active' && <button className="btn btn-sm btn-outline" onClick={() => handleStatusChange(u.id,'suspended')}>Suspend</button>}
                      {u.status === 'suspended' && <button className="btn btn-sm btn-outline" onClick={() => handleStatusChange(u.id,'active')}>Restore</button>}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ──────────────────────────────────────────────
// src/pages/Analytics.jsx
// ──────────────────────────────────────────────
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Title, Tooltip, Legend } from 'chart.js';
ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Title, Tooltip, Legend);

export function Analytics() {
  const revenueData = {
    labels: ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],
    datasets: [{ label:'Revenue (Rs)', data: [320000,350000,380000,400000,420000,410000,450000,480000,460000,490000,470000,480000], borderColor:'#c0392b', backgroundColor:'rgba(192,57,43,0.1)', fill:true, tension:0.4 }]
  };
  const propData = {
    labels: ['Apartment','House','Villa','Flat','Room'],
    datasets: [{ data:[45,28,12,10,5], backgroundColor:['#c0392b','#e67e22','#27ae60','#2980b9','#8e44ad'] }]
  };

  return (
    <div>
      <h2 style={{ fontSize:24, marginBottom:4 }}>📈 Analytics</h2>
      <p className="text-muted text-sm mb-4">Platform performance and revenue insights</p>
      <div className="stat-grid">
        {[['Rs 52.4L','Annual Revenue','↑ 24% YoY','var(--green)'],['142','Total Properties','↑ 18 this quarter','var(--blue)'],['317','Active Tenants','↑ 8%','var(--gold)'],['96%','Occupancy Rate','Industry avg: 78%','var(--red)']].map(([val,label,change,color]) => (
          <div key={label} className="stat-card"><div className="stat-value" style={{ color }}>{val}</div><div className="stat-label">{label}</div><div className="stat-change up">{change}</div></div>
        ))}
      </div>
      <div style={{ display:'grid', gridTemplateColumns:'2fr 1fr', gap:20 }}>
        <div className="card">
          <div className="fw-600 mb-4">Monthly Revenue (NPR)</div>
          <Line data={revenueData} options={{ responsive:true, plugins:{ legend:{ display:false } }, scales:{ y:{ beginAtZero:false } } }} />
        </div>
        <div className="card">
          <div className="fw-600 mb-4">Property Types</div>
          <Doughnut data={propData} options={{ responsive:true, plugins:{ legend:{ position:'bottom' } } }} />
        </div>
      </div>
    </div>
  );
}

// ──────────────────────────────────────────────
// src/pages/Reports.jsx
// ──────────────────────────────────────────────
export function Reports() {
  return (
    <div>
      <h2 style={{ fontSize:24, marginBottom:4 }}>📋 Reports</h2>
      <p className="text-muted text-sm mb-4">Generate and download platform reports</p>
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(240px,1fr))', gap:16 }}>
        {[['📊','Revenue Report','Monthly and annual financial summary'],['🏠','Property Report','Occupancy and availability stats'],['👥','Tenant Report','Tenant records and payment history'],['💳','Payment Report','Transaction and dues summary'],['🤝','Agent Report','Agent performance metrics'],['📅','Booking Report','Lease and booking trends']].map(([icon,title,desc]) => (
          <div key={title} className="card" style={{ cursor:'pointer', transition:'0.2s' }}
            onMouseEnter={e => e.currentTarget.style.transform='translateY(-2px)'}
            onMouseLeave={e => e.currentTarget.style.transform=''}>
            <div style={{ fontSize:36, marginBottom:12 }}>{icon}</div>
            <div className="fw-600 mb-2">{title}</div>
            <p className="text-sm text-muted mb-4">{desc}</p>
            <div className="flex gap-2">
              <button className="btn btn-outline btn-sm">CSV</button>
              <button className="btn btn-outline btn-sm">PDF</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ──────────────────────────────────────────────
// src/pages/Settings.jsx
// ──────────────────────────────────────────────
export function Settings() {
  const [form, setForm] = useState({ platformName:'Mero Ghar', currency:'NPR', language:'English + Nepali', supportEmail:'support@meroghar.np', supportPhone:'+977-1-4000000' });

  return (
    <div>
      <h2 style={{ fontSize:24, marginBottom:4 }}>⚙️ Settings</h2>
      <p className="text-muted text-sm mb-4">Platform configuration</p>
      <div style={{ display:'grid', gridTemplateColumns:'1fr 2fr', gap:24 }}>
        <div className="card">
          <div className="fw-600 mb-3">Settings Menu</div>
          {['General','Security','Notifications','Payments','Regions','Roles & Permissions'].map(s => (
            <div key={s} style={{ padding:'10px 0', borderBottom:'1px solid var(--border)', cursor:'pointer', fontSize:14, color:'var(--muted)' }}>{s}</div>
          ))}
        </div>
        <div className="card">
          <div className="fw-600 mb-4">Platform Settings</div>
          <div className="form-group"><label className="form-label">Platform Name</label><input className="form-control" value={form.platformName} onChange={e => setForm(f => ({ ...f, platformName:e.target.value }))} /></div>
          <div className="form-row">
            <div className="form-group"><label className="form-label">Currency</label><select className="form-control"><option>NPR (Rs)</option></select></div>
            <div className="form-group"><label className="form-label">Language</label><select className="form-control"><option>English + Nepali</option><option>Nepali</option><option>English</option></select></div>
          </div>
          <div className="form-group"><label className="form-label">Support Email</label><input className="form-control" value={form.supportEmail} onChange={e => setForm(f => ({ ...f, supportEmail:e.target.value }))} /></div>
          <div className="form-group"><label className="form-label">Support Phone</label><input className="form-control" value={form.supportPhone} onChange={e => setForm(f => ({ ...f, supportPhone:e.target.value }))} /></div>
          <div className="divider" />
          <button className="btn btn-primary" onClick={() => toast?.success('Settings saved!')}>Save Settings</button>
        </div>
      </div>
    </div>
  );
}

// ──────────────────────────────────────────────
// src/pages/Register.jsx
// ──────────────────────────────────────────────
import apiInstance from '../services/api';

export function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ fullName:'', email:'', phone:'', password:'', role:'tenant', district:'Kathmandu' });
  const [loading, setLoading] = useState(false);
  const set = (k,v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await apiInstance.post('/auth/register', form);
      toast.success('Registration successful! Please wait for admin approval.');
      navigate('/login');
    } catch { toast.error('Registration failed'); }
    finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight:'100vh', background:'linear-gradient(135deg,#1a1a2e,#16213e,#0f3460)', display:'flex', alignItems:'center', justifyContent:'center', padding:20 }}>
      <div style={{ background:'#fff', borderRadius:20, padding:40, width:480, maxWidth:'100%' }}>
        <div style={{ textAlign:'center', marginBottom:24 }}>
          <div style={{ fontFamily:'Tiro Devanagari Nepali,serif', fontSize:36, color:'#1a1a2e' }}>मेरो घर</div>
          <div style={{ color:'#e74c3c', fontSize:11, letterSpacing:3, textTransform:'uppercase' }}>Create Account</div>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group"><label className="form-label">Full Name *</label><input className="form-control" value={form.fullName} onChange={e => set('fullName',e.target.value)} required /></div>
            <div className="form-group"><label className="form-label">Phone *</label><input className="form-control" value={form.phone} onChange={e => set('phone',e.target.value)} placeholder="+977-98XXXXXXXX" required /></div>
          </div>
          <div className="form-group"><label className="form-label">Email *</label><input className="form-control" type="email" value={form.email} onChange={e => set('email',e.target.value)} required /></div>
          <div className="form-row">
            <div className="form-group"><label className="form-label">Password *</label><input className="form-control" type="password" value={form.password} onChange={e => set('password',e.target.value)} required /></div>
            <div className="form-group"><label className="form-label">Role</label>
              <select className="form-control" value={form.role} onChange={e => set('role',e.target.value)}>
                <option value="tenant">Tenant</option>
                <option value="owner">Property Owner</option>
              </select>
            </div>
          </div>
          <div className="form-group"><label className="form-label">District</label>
            <select className="form-control" value={form.district} onChange={e => set('district',e.target.value)}>
              {['Kathmandu','Lalitpur','Bhaktapur','Kaski','Chitwan','Rupandehi'].map(d => <option key={d}>{d}</option>)}
            </select>
          </div>
          <button className="btn btn-primary btn-lg w-full" type="submit" disabled={loading} style={{ justifyContent:'center', marginTop:8 }}>
            {loading ? 'Creating account…' : 'Create Account →'}
          </button>
        </form>
        <div style={{ textAlign:'center', marginTop:16, fontSize:13, color:'var(--muted)' }}>
          Already have an account? <a href="/login" style={{ color:'var(--red)', textDecoration:'none' }}>Login</a>
        </div>
      </div>
    </div>
  );
}

// ──────────────────────────────────────────────
// src/pages/ForgotPassword.jsx
// ──────────────────────────────────────────────
export function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try { await apiInstance.post('/auth/forgot-password', { email }); setSent(true); }
    catch { toast.error('Request failed'); }
    finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight:'100vh', background:'linear-gradient(135deg,#1a1a2e,#0f3460)', display:'flex', alignItems:'center', justifyContent:'center', padding:20 }}>
      <div style={{ background:'#fff', borderRadius:20, padding:40, width:400, maxWidth:'100%' }}>
        <h2 style={{ marginBottom:8 }}>Reset Password</h2>
        {sent ? (
          <div className="alert alert-success">✅ Check your email for a reset link!</div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="form-group"><label className="form-label">Email Address</label><input className="form-control" type="email" value={email} onChange={e => setEmail(e.target.value)} required /></div>
            <button className="btn btn-primary w-full" type="submit" disabled={loading} style={{ justifyContent:'center' }}>{loading ? 'Sending…' : 'Send Reset Link'}</button>
          </form>
        )}
        <div style={{ textAlign:'center', marginTop:16, fontSize:13 }}><a href="/login" style={{ color:'var(--red)', textDecoration:'none' }}>← Back to Login</a></div>
      </div>
    </div>
  );
}

// ──────────────────────────────────────────────
// src/pages/NotFound.jsx
// ──────────────────────────────────────────────
export function NotFound() {
  return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', flexDirection:'column', gap:16, fontFamily:'DM Sans,sans-serif' }}>
      <div style={{ fontSize:80 }}>🏚️</div>
      <h1 style={{ fontSize:36 }}>404</h1>
      <p style={{ color:'var(--muted)' }}>This page doesn't exist</p>
      <a href="/dashboard" style={{ background:'var(--red)', color:'#fff', padding:'10px 24px', borderRadius:9, textDecoration:'none' }}>Go to Dashboard</a>
    </div>
  );
}

// ──────────────────────────────────────────────
// src/pages/Profile.jsx
// ──────────────────────────────────────────────
import { useAuth } from '../context/AuthContext';
import apiInst from '../services/api';

export function Profile() {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({ fullName: user?.fullName || '', phone: user?.phone || '', address: user?.address || '', district: user?.district || '' });
  const [loading, setLoading] = useState(false);
  const set = (k,v) => setForm(f => ({ ...f, [k]: v }));
  const initials = user?.fullName?.split(' ').map(w => w[0]).join('').slice(0,2).toUpperCase() || 'U';

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await apiInst.put(`/users/${user.id}`, form);
      updateUser(res.data.data);
      toast.success('Profile updated!');
    } catch { toast.error('Update failed'); }
    finally { setLoading(false); }
  };

  return (
    <div>
      <h2 style={{ fontSize:24, marginBottom:4 }}>👤 My Profile</h2>
      <p className="text-muted text-sm mb-4">Manage your account information</p>
      <div style={{ display:'grid', gridTemplateColumns:'1fr 2fr', gap:24 }}>
        <div className="card" style={{ textAlign:'center' }}>
          <div className="avatar" style={{ width:80, height:80, fontSize:28, margin:'0 auto 16px' }}>{initials}</div>
          <div className="fw-600" style={{ fontSize:18 }}>{user?.fullName}</div>
          <div className="text-sm text-muted">{user?.email}</div>
          <div className="mt-3"><span className="badge badge-blue">{user?.role}</span></div>
          <div className="mt-2"><span className={`badge ${user?.status==='active'?'badge-green':'badge-gold'}`}>{user?.status}</span></div>
        </div>
        <div className="card">
          <div className="fw-600 mb-4">Edit Profile</div>
          <form onSubmit={handleSave}>
            <div className="form-row">
              <div className="form-group"><label className="form-label">Full Name</label><input className="form-control" value={form.fullName} onChange={e => set('fullName',e.target.value)} /></div>
              <div className="form-group"><label className="form-label">Phone</label><input className="form-control" value={form.phone} onChange={e => set('phone',e.target.value)} /></div>
            </div>
            <div className="form-group"><label className="form-label">Address</label><input className="form-control" value={form.address} onChange={e => set('address',e.target.value)} /></div>
            <div className="form-group"><label className="form-label">District</label>
              <select className="form-control" value={form.district} onChange={e => set('district',e.target.value)}>
                {['Kathmandu','Lalitpur','Bhaktapur','Kaski','Chitwan','Rupandehi'].map(d => <option key={d}>{d}</option>)}
              </select>
            </div>
            <div className="divider" />
            <button className="btn btn-primary" type="submit" disabled={loading}>{loading ? 'Saving…' : 'Save Changes'}</button>
          </form>
        </div>
      </div>
    </div>
  );
}

// ──────────────────────────────────────────────
// src/pages/PropertyDetail.jsx
// ──────────────────────────────────────────────
import { useParams, Link } from 'react-router-dom';
import { propertyService } from '../services/index';

export function PropertyDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    propertyService.getOne(id)
      .then(res => setProperty(res.data.data))
      .catch(() => toast.error('Property not found'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div style={{ padding:40, textAlign:'center', color:'var(--muted)' }}>Loading property…</div>;
  if (!property) return <div style={{ padding:40, textAlign:'center' }}>Property not found. <Link to="/properties">Go back</Link></div>;

  const typeIcon = { apartment:'🏢', house:'🏠', villa:'🏡', flat:'🏗️', room:'🚪' };
  const statusM = { available:'badge-green', rented:'badge-gold', maintenance:'badge-red' };

  return (
    <div>
      <div className="flex items-center gap-2 mb-4">
        <Link to="/properties" className="btn btn-outline btn-sm">← Back</Link>
        <span className="text-muted text-sm">/</span>
        <span className="text-sm">{property.title}</span>
      </div>
      <div style={{ display:'grid', gridTemplateColumns:'2fr 1fr', gap:24, alignItems:'start' }}>
        <div>
          <div style={{ background:'linear-gradient(135deg,#e8d5c4,#f5e6d3)', borderRadius:14, height:240, display:'flex', alignItems:'center', justifyContent:'center', fontSize:100, marginBottom:20, position:'relative' }}>
            {typeIcon[property.type] || '🏠'}
            <div style={{ position:'absolute', top:16, right:16 }}><span className={`badge ${statusM[property.status]||'badge-gray'}`}>{property.status}</span></div>
          </div>
          <h2 style={{ fontSize:26, marginBottom:4 }}>{property.title}</h2>
          <p className="text-muted mb-3">📍 {property.address}, {property.district}</p>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:12, marginBottom:20 }}>
            {[['🛏',property.bedrooms,'Bedrooms'],['🚿',property.bathrooms,'Bathrooms'],['📐',property.area||'—','Sq Ft'],['🏠',property.type,'Type']].map(([icon,val,label]) => (
              <div key={label} className="card card-sm" style={{ textAlign:'center' }}>
                <div style={{ fontSize:20 }}>{icon}</div>
                <div className="fw-600">{val}</div>
                <div className="text-xs text-muted">{label}</div>
              </div>
            ))}
          </div>
          {property.description && <div className="card"><div className="fw-600 mb-2">Description</div><p className="text-sm">{property.description}</p></div>}
          {property.amenities?.length > 0 && (
            <div className="card mt-3">
              <div className="fw-600 mb-2">Amenities</div>
              <div className="flex gap-2" style={{ flexWrap:'wrap' }}>
                {property.amenities.map(a => <span key={a} className="badge badge-blue">{a}</span>)}
              </div>
            </div>
          )}
        </div>
        <div>
          <div className="card mb-4">
            <div style={{ fontSize:28, fontWeight:700, color:'var(--red)', marginBottom:4 }}>Rs {Number(property.pricePerMonth).toLocaleString()}<span style={{ fontSize:14, fontWeight:400, color:'var(--muted)' }}>/month</span></div>
            {property.securityDeposit && <div className="text-sm text-muted mb-4">Security deposit: Rs {Number(property.securityDeposit).toLocaleString()}</div>}
            <div style={{ fontSize:13, marginBottom:12 }}>
              <div className="flex justify-between" style={{ padding:'6px 0', borderBottom:'1px solid var(--border)' }}><span className="text-muted">Furnishing</span><span className="fw-500">{property.furnishing}</span></div>
              <div className="flex justify-between" style={{ padding:'6px 0', borderBottom:'1px solid var(--border)' }}><span className="text-muted">Parking</span><span>{property.parking ? '✅ Yes' : '❌ No'}</span></div>
              <div className="flex justify-between" style={{ padding:'6px 0', borderBottom:'1px solid var(--border)' }}><span className="text-muted">Internet</span><span>{property.internet ? '✅ Yes' : '❌ No'}</span></div>
              <div className="flex justify-between" style={{ padding:'6px 0' }}><span className="text-muted">Water</span><span>{property.water ? '✅ Included' : '❌ No'}</span></div>
            </div>
            <div className="divider" />
            {property.status === 'available' && user?.role === 'tenant' && (
              <button className="btn btn-primary w-full mb-2" style={{ justifyContent:'center' }}>Request Booking</button>
            )}
            <Link to="/agents" className="btn btn-outline w-full" style={{ justifyContent:'center' }}>🤝 Contact Agent</Link>
          </div>
          {property.agent && (
            <div className="card">
              <div className="fw-600 mb-3">Assigned Agent</div>
              <div className="flex items-center gap-3">
                <div className="avatar" style={{ width:44, height:44, fontSize:16 }}>{property.agent.name?.split(' ').map(w=>w[0]).join('').slice(0,2)}</div>
                <div>
                  <div className="fw-500">{property.agent.name}</div>
                  <div className="text-sm text-muted">{property.agent.phone}</div>
                  <div className="text-xs">⭐ {property.agent.rating}</div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// Re-export default functions for router
export default Users;
