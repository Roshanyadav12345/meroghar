import { useState, useEffect } from 'react';
import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { notificationService } from '../../services/index';
import { socketService } from '../../services/socket';
import toast from 'react-hot-toast';

const navConfig = {
  superadmin: [
    { section: 'Main', items: [
      { to: '/dashboard', icon: '📊', label: 'Dashboard' },
      { to: '/analytics', icon: '📈', label: 'Analytics' }
    ]},
    { section: 'Management', items: [
      { to: '/properties', icon: '🏠', label: 'Properties' },
      { to: '/users', icon: '👥', label: 'Users' },
      { to: '/agents', icon: '🤝', label: 'Help Agents' },
      { to: '/payments', icon: '💳', label: 'Payments' }
    ]},
    { section: 'Tools', items: [
      { to: '/map', icon: '🗺️', label: 'Property Map' },
      { to: '/bookings', icon: '📅', label: 'Bookings' },
      { to: '/reports', icon: '📋', label: 'Reports' },
      { to: '/settings', icon: '⚙️', label: 'Settings' }
    ]}
  ],
  admin: [
    { section: 'Main', items: [
      { to: '/dashboard', icon: '📊', label: 'Dashboard' },
      { to: '/properties', icon: '🏠', label: 'Properties' }
    ]},
    { section: 'Manage', items: [
      { to: '/users', icon: '👥', label: 'Tenants' },
      { to: '/bookings', icon: '📅', label: 'Bookings' },
      { to: '/payments', icon: '💳', label: 'Payments' },
      { to: '/agents', icon: '🤝', label: 'Agents' },
      { to: '/map', icon: '🗺️', label: 'Map' }
    ]}
  ],
  owner: [
    { section: 'My Properties', items: [
      { to: '/dashboard', icon: '📊', label: 'Dashboard' },
      { to: '/properties', icon: '🏠', label: 'My Properties' },
      { to: '/bookings', icon: '📅', label: 'Bookings' },
      { to: '/payments', icon: '💳', label: 'Payments' }
    ]}
  ],
  tenant: [
    { section: 'Home', items: [
      { to: '/dashboard', icon: '🏡', label: 'My Home' },
      { to: '/properties', icon: '🔍', label: 'Find Houses' },
      { to: '/map', icon: '🗺️', label: 'Explore Map' }
    ]},
    { section: 'Account', items: [
      { to: '/bookings', icon: '📅', label: 'My Bookings' },
      { to: '/payments', icon: '💳', label: 'My Payments' },
      { to: '/agents', icon: '🤝', label: 'Get Help' }
    ]}
  ]
};

const roleLabels = { superadmin: '🛡️ Super Admin', admin: '👤 Admin', owner: '🏘️ Owner', tenant: '🏠 Tenant' };

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifCount, setNotifCount] = useState(0);
  const [notifs, setNotifs] = useState([]);
  const [showNotifs, setShowNotifs] = useState(false);

  useEffect(() => {
    notificationService.getAll().then(res => {
      const data = res.data.data || [];
      setNotifs(data);
      setNotifCount(data.filter(n => !n.isRead).length);
    }).catch(() => {});
  }, []);

  useEffect(() => {
    socketService.on('payment_success', (data) => {
      toast.success(`Payment Rs ${data.amount} confirmed!`);
      setNotifCount(prev => prev + 1);
    });
    return () => socketService.off('payment_success');
  }, []);

  useEffect(() => { setSidebarOpen(false); }, [location]);

  const nav = navConfig[user?.role] || navConfig.tenant;
  const initials = user?.fullName?.split(' ').map(w => w[0]).join('').slice(0,2).toUpperCase() || 'U';

  return (
    <div className="layout">
      {/* Sidebar */}
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-brand">
          <div className="brand-logo nepali">मेरो घर</div>
          <div className="brand-tagline">House Rental Nepal</div>
        </div>
        <div className="sidebar-role-badge">{roleLabels[user?.role]}</div>
        <nav>
          {nav.map(section => (
            <div className="nav-section" key={section.section}>
              <div className="nav-section-label">{section.section}</div>
              {section.items.map(item => (
                <NavLink key={item.to} to={item.to} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                  <span className="nav-icon">{item.icon}</span>
                  <span>{item.label}</span>
                </NavLink>
              ))}
            </div>
          ))}
        </nav>
        <div style={{ marginTop:'auto', padding:'16px', borderTop:'1px solid rgba(255,255,255,0.08)' }}>
          <NavLink to="/profile" className="nav-link" style={{ marginBottom:4 }}>
            <span className="nav-icon">👤</span> Profile
          </NavLink>
          <button onClick={() => { logout(); navigate('/login'); }} className="nav-link" style={{ background:'none', border:'none', width:'100%', cursor:'pointer', color:'rgba(255,100,100,0.8)' }}>
            <span className="nav-icon">🚪</span> Logout
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="main-content">
        <header className="topbar">
          <div className="flex items-center gap-3">
            <button onClick={() => setSidebarOpen(o => !o)} style={{ background:'none', border:'none', cursor:'pointer', fontSize:20, display:'none' }} className="mobile-menu-btn">☰</button>
            <span style={{ fontSize:13, color:'var(--muted)' }}>
              {location.pathname.replace('/','').charAt(0).toUpperCase() + location.pathname.replace('/','').slice(1) || 'Dashboard'}
            </span>
          </div>
          <div className="flex items-center gap-3" style={{ position:'relative' }}>
            {/* Notifications */}
            <button onClick={() => setShowNotifs(o => !o)} style={{ background:'none', border:'none', cursor:'pointer', position:'relative', fontSize:20 }}>
              🔔
              {notifCount > 0 && (
                <span style={{ position:'absolute', top:-4, right:-4, background:'var(--red)', color:'#fff', fontSize:9, width:16, height:16, borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:700 }}>
                  {notifCount > 9 ? '9+' : notifCount}
                </span>
              )}
            </button>

            {/* Notification dropdown */}
            {showNotifs && (
              <div style={{ position:'absolute', top:40, right:40, width:320, background:'#fff', border:'1px solid var(--border)', borderRadius:12, boxShadow:'0 8px 32px rgba(0,0,0,0.14)', zIndex:500, overflow:'hidden' }}>
                <div style={{ padding:'12px 16px', borderBottom:'1px solid var(--border)', fontWeight:600, fontSize:14, display:'flex', justifyContent:'space-between' }}>
                  Notifications
                  <button onClick={() => setShowNotifs(false)} style={{ background:'none', border:'none', cursor:'pointer', color:'var(--muted)' }}>×</button>
                </div>
                <div style={{ maxHeight:320, overflowY:'auto' }}>
                  {notifs.length === 0 ? (
                    <div style={{ padding:20, textAlign:'center', color:'var(--muted)', fontSize:13 }}>No notifications</div>
                  ) : notifs.slice(0,8).map(n => (
                    <div key={n.id} style={{ padding:'12px 16px', borderBottom:'1px solid var(--border)', background: n.isRead ? '#fff' : 'var(--blue-light)', cursor:'pointer' }}
                      onClick={() => { notificationService.markRead(n.id); setNotifCount(c => Math.max(0, c-1)); }}>
                      <div style={{ fontWeight:500, fontSize:13 }}>{n.title}</div>
                      <div style={{ fontSize:11, color:'var(--muted)', marginTop:2 }}>{n.message}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* User */}
            <NavLink to="/profile" style={{ display:'flex', alignItems:'center', gap:10, textDecoration:'none', color:'inherit' }}>
              <div className="avatar" style={{ width:36, height:36, fontSize:13 }}>{initials}</div>
              <div>
                <div style={{ fontSize:13, fontWeight:500 }}>{user?.fullName}</div>
                <div style={{ fontSize:11, color:'var(--muted)' }}>{user?.email}</div>
              </div>
            </NavLink>
            <button className="btn btn-outline btn-sm" onClick={() => { logout(); navigate('/login'); }}>Logout</button>
          </div>
        </header>
        <div className="page-content">
          <Outlet />
        </div>
      </div>

      {/* Mobile overlay */}
      {sidebarOpen && <div onClick={() => setSidebarOpen(false)} style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.5)', zIndex:199 }} />}
    </div>
  );
}
