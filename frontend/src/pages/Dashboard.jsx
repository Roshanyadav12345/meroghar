// src/pages/Dashboard.jsx
import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import api from '../services/api';

export default function Dashboard() {
  const { user } = useAuth();
  const isAdmin = ['superadmin','admin'].includes(user?.role);
  const [stats, setStats] = useState(null);

  useEffect(() => {
    if (isAdmin) {
      Promise.all([
        api.get('/properties/stats'),
        api.get('/users/stats'),
        api.get('/payments/revenue-stats')
      ]).then(([prop, usr, rev]) => {
        setStats({ prop: prop.data.data, usr: usr.data.data, rev: rev.data.data });
      }).catch(() => {});
    }
  }, [isAdmin]);

  if (!isAdmin) return <TenantDashboard user={user} />;

  return (
    <div>
      <div className="nepali" style={{ fontSize:26, marginBottom:4 }}>मेरो घर Dashboard</div>
      <p className="text-muted text-sm mb-4">Welcome back, {user?.fullName}</p>

      <div className="stat-grid">
        <div className="stat-card" data-icon="🏠"><div className="stat-value" style={{ color:'var(--red)' }}>{stats?.prop?.total || 0}</div><div className="stat-label">Total Properties</div><div className="stat-change up">↑ Available: {stats?.prop?.available || 0}</div></div>
        <div className="stat-card" data-icon="👥"><div className="stat-value" style={{ color:'var(--blue)' }}>{stats?.usr?.tenants || 0}</div><div className="stat-label">Active Tenants</div><div className="stat-change up">↑ {stats?.usr?.active || 0} active</div></div>
        <div className="stat-card" data-icon="💳"><div className="stat-value" style={{ color:'var(--green)' }}>Rs {Number(stats?.rev?.summary?.total_collected || 0).toLocaleString()}</div><div className="stat-label">Total Collected</div><div className="stat-change up">Pending: Rs {Number(stats?.rev?.summary?.total_pending || 0).toLocaleString()}</div></div>
        <div className="stat-card" data-icon="🏘️"><div className="stat-value" style={{ color:'var(--gold)' }}>{stats?.prop?.rented || 0}</div><div className="stat-label">Rented Out</div><div className="stat-change down">Maintenance: {stats?.prop?.maintenance || 0}</div></div>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:20, marginBottom:20 }}>
        <div className="card">
          <div className="flex justify-between items-center mb-4"><span className="fw-600">Quick Actions</span></div>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
            {[['🏠','Add Property','/properties'],['👤','Add User','/users'],['🤝','Add Agent','/agents'],['📅','New Booking','/bookings']].map(([icon,label,to]) => (
              <Link key={to} to={to} style={{ textDecoration:'none' }}>
                <div style={{ border:'1px solid var(--border)', borderRadius:10, padding:14, textAlign:'center', cursor:'pointer', transition:'0.2s', background:'#faf9f7' }}
                  onMouseEnter={e => e.currentTarget.style.borderColor='var(--red)'}
                  onMouseLeave={e => e.currentTarget.style.borderColor='var(--border)'}>
                  <div style={{ fontSize:24, marginBottom:6 }}>{icon}</div>
                  <div style={{ fontSize:12, fontWeight:500 }}>{label}</div>
                </div>
              </Link>
            ))}
          </div>
        </div>
        <div className="card">
          <div className="fw-600 mb-4">Platform Overview</div>
          {[
            ['Total Users', stats?.usr?.total || 0],
            ['Pending Approvals', stats?.usr?.pending || 0],
            ['Properties Available', stats?.prop?.available || 0],
            ['Pending Payments', stats?.rev?.summary?.pending_count || 0]
          ].map(([label, val]) => (
            <div key={label} className="flex justify-between items-center" style={{ padding:'10px 0', borderBottom:'1px solid var(--border)' }}>
              <span className="text-sm text-muted">{label}</span>
              <span className="fw-600">{val}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function TenantDashboard({ user }) {
  return (
    <div>
      <div className="nepali" style={{ fontSize:26, marginBottom:4 }}>🏡 मेरो घर</div>
      <p className="text-muted text-sm mb-4">Hello, {user?.fullName}! Manage your rental here.</p>
      <div className="alert alert-info">💡 Use the navigation to find houses, view your bookings, and make payments.</div>
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(220px,1fr))', gap:16 }}>
        {[['🔍','Find Houses','/properties','Browse available rentals'],['🗺️','Explore Map','/map','See properties on map'],['📅','My Bookings','/bookings','View your lease'],['💳','Make Payment','/payments','Pay your rent']].map(([icon,title,to,desc]) => (
          <Link key={to} to={to} style={{ textDecoration:'none' }}>
            <div className="card" style={{ textAlign:'center', cursor:'pointer', transition:'0.2s' }}
              onMouseEnter={e => e.currentTarget.style.transform='translateY(-2px)'}
              onMouseLeave={e => e.currentTarget.style.transform=''}>
              <div style={{ fontSize:40, marginBottom:12 }}>{icon}</div>
              <div className="fw-600 mb-2">{title}</div>
              <div className="text-sm text-muted">{desc}</div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
