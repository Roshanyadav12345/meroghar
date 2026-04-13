import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { paymentService } from '../services/index';
import toast from 'react-hot-toast';

const statusBadge = (s) => {
  const m = { completed:'badge-green', pending:'badge-gold', failed:'badge-red', refunded:'badge-blue' };
  return <span className={`badge ${m[s]||'badge-gray'}`}>{s}</span>;
};

const methodBadge = (m) => {
  const labels = { esewa:'📱 eSewa', khalti:'💜 Khalti', bank_transfer:'🏦 Bank', cash:'💵 Cash', cheque:'📄 Cheque' };
  return <span className="badge badge-blue">{labels[m] || m}</span>;
};

export default function Payments() {
  const { user } = useAuth();
  const [payments, setPayments] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showPayModal, setShowPayModal] = useState(false);
  const [filter, setFilter] = useState({ status:'', method:'' });

  const isAdmin = ['superadmin','admin'].includes(user?.role);

  const fetchPayments = useCallback(async () => {
    setLoading(true);
    try {
      const res = await paymentService.getAll(filter);
      setPayments(res.data.data || []);
      if (isAdmin) {
        const sr = await paymentService.getRevenueStats();
        setStats(sr.data.data);
      }
    } catch { toast.error('Failed to load payments'); }
    finally { setLoading(false); }
  }, [filter, isAdmin]);

  useEffect(() => { fetchPayments(); }, [fetchPayments]);

  const handleVerify = async (id) => {
    try { await paymentService.verify(id); toast.success('Payment verified'); fetchPayments(); }
    catch { toast.error('Verify failed'); }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <div>
          <h2 style={{ fontSize:24 }}>💳 Payments</h2>
          <p className="text-muted text-sm">Track all rent transactions</p>
        </div>
        {user?.role === 'tenant' && <button className="btn btn-primary" onClick={() => setShowPayModal(true)}>💳 Pay Rent</button>}
      </div>

      {/* Stats */}
      {isAdmin && stats?.summary && (
        <div className="stat-grid">
          <div className="stat-card"><div className="stat-value" style={{ color:'var(--green)' }}>Rs {Number(stats.summary.total_collected||0).toLocaleString()}</div><div className="stat-label">Total Collected</div></div>
          <div className="stat-card"><div className="stat-value" style={{ color:'var(--gold)' }}>Rs {Number(stats.summary.total_pending||0).toLocaleString()}</div><div className="stat-label">Pending</div></div>
          <div className="stat-card"><div className="stat-value" style={{ color:'var(--blue)' }}>{stats.summary.paid_count||0}</div><div className="stat-label">Successful Txns</div></div>
          <div className="stat-card"><div className="stat-value" style={{ color:'var(--red)' }}>{stats.summary.pending_count||0}</div><div className="stat-label">Awaiting Payment</div></div>
        </div>
      )}

      {/* Filters */}
      <div className="flex gap-2 mb-4">
        <select className="form-control" style={{ width:'auto' }} value={filter.status} onChange={e => setFilter(f => ({ ...f, status: e.target.value }))}>
          <option value="">All Status</option>
          {['completed','pending','failed','refunded'].map(s => <option key={s}>{s}</option>)}
        </select>
        <select className="form-control" style={{ width:'auto' }} value={filter.method} onChange={e => setFilter(f => ({ ...f, method: e.target.value }))}>
          <option value="">All Methods</option>
          {['esewa','khalti','bank_transfer','cash'].map(m => <option key={m} value={m}>{m}</option>)}
        </select>
      </div>

      {/* Payment methods info */}
      <div className="card mb-4">
        <div className="fw-600 mb-3">Accepted Payment Methods</div>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(130px,1fr))', gap:12 }}>
          {[['📱','eSewa','Scan & Pay'],['💜','Khalti','Digital Wallet'],['🏦','Bank Transfer','Direct Transfer'],['💵','Cash','In-person']].map(([icon,name,desc]) => (
            <div key={name} style={{ border:'1px solid var(--border)', borderRadius:10, padding:14, textAlign:'center' }}>
              <div style={{ fontSize:28, marginBottom:6 }}>{icon}</div>
              <div className="fw-500 text-sm">{name}</div>
              <div className="text-xs text-muted">{desc}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="table-wrap">
        <table>
          <thead><tr>
            <th>Ref ID</th>
            <th>Tenant</th>
            <th>Property</th>
            <th>Amount</th>
            <th>Month</th>
            <th>Method</th>
            <th>Date</th>
            <th>Status</th>
            {isAdmin && <th>Action</th>}
          </tr></thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={9} style={{ textAlign:'center', padding:32, color:'var(--muted)' }}>Loading…</td></tr>
            ) : payments.length === 0 ? (
              <tr><td colSpan={9} style={{ textAlign:'center', padding:32, color:'var(--muted)' }}>No payments found</td></tr>
            ) : payments.map(p => (
              <tr key={p.id}>
                <td className="text-xs text-muted">{p.txnRef}</td>
                <td className="fw-500">{p.paidBy?.fullName || '—'}</td>
                <td>{p.Booking?.Property?.title || '—'}</td>
                <td className="fw-600" style={{ color:'var(--red)' }}>Rs {Number(p.amount).toLocaleString()}</td>
                <td>{p.month} {p.year}</td>
                <td>{methodBadge(p.method)}</td>
                <td className="text-xs text-muted">{p.paidAt ? new Date(p.paidAt).toLocaleDateString() : '—'}</td>
                <td>{statusBadge(p.status)}</td>
                {isAdmin && (
                  <td>
                    {p.status === 'pending' && (
                      <button className="btn btn-sm btn-success" onClick={() => handleVerify(p.id)}>Verify</button>
                    )}
                    {p.status === 'completed' && (
                      <button className="btn btn-sm btn-outline">Receipt</button>
                    )}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showPayModal && <PaymentModal onClose={() => setShowPayModal(false)} onSuccess={() => { setShowPayModal(false); fetchPayments(); }} />}
    </div>
  );
}

function PaymentModal({ onClose, onSuccess }) {
  const [method, setMethod] = useState('esewa');
  const [form, setForm] = useState({ amount:'', phone:'', remarks:'' });
  const [loading, setLoading] = useState(false);

  const handlePay = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (method === 'bank_transfer') {
        await paymentService.bankTransfer({ ...form, bookingId: null });
        toast.success('Bank transfer submitted! Admin will verify.');
      } else {
        toast.success('Redirecting to payment gateway…');
        // In production: initiate eSewa/Khalti and redirect
      }
      setTimeout(onSuccess, 1000);
    } catch { toast.error('Payment initiation failed'); }
    finally { setLoading(false); }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target===e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <span className="modal-title">💳 Pay Rent</span>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        <div className="payment-card">
          <div style={{ fontSize:11, opacity:0.6, marginBottom:4 }}>Payment For</div>
          <div style={{ fontSize:18, fontWeight:600 }}>Monthly Rent</div>
          <div style={{ fontSize:11, opacity:0.6, marginTop:8 }}>Select amount and method below</div>
        </div>
        <div className="fw-500 mb-3">Choose Payment Method</div>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:10, marginBottom:20 }}>
          {[['esewa','📱','eSewa'],['khalti','💜','Khalti'],['bank_transfer','🏦','Bank Transfer']].map(([val,icon,label]) => (
            <div key={val} onClick={() => setMethod(val)} style={{ border:`2px solid ${method===val?'var(--red)':'var(--border)'}`, borderRadius:10, padding:12, textAlign:'center', cursor:'pointer', background: method===val ? 'var(--red-light)' : '#fff', transition:'0.2s' }}>
              <div style={{ fontSize:24, marginBottom:4 }}>{icon}</div>
              <div style={{ fontSize:12, fontWeight:500, color: method===val ? 'var(--red)' : 'inherit' }}>{label}</div>
            </div>
          ))}
        </div>
        <form onSubmit={handlePay}>
          <div className="form-group"><label className="form-label">Amount (Rs) *</label><input className="form-control" type="number" value={form.amount} onChange={e => setForm(f => ({ ...f, amount: e.target.value }))} placeholder="e.g. 28000" required /></div>
          {method !== 'bank_transfer' && <div className="form-group"><label className="form-label">Registered Phone</label><input className="form-control" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} placeholder="98XXXXXXXX" /></div>}
          {method === 'bank_transfer' && <div className="form-group"><label className="form-label">Transaction Number</label><input className="form-control" value={form.remarks} onChange={e => setForm(f => ({ ...f, remarks: e.target.value }))} placeholder="Bank transaction ref number" /></div>}
          <div className="form-group"><label className="form-label">Remarks (optional)</label><input className="form-control" placeholder="e.g. December rent" /></div>
          <div className="divider" />
          <button className="btn btn-primary btn-lg w-full" type="submit" disabled={loading} style={{ justifyContent:'center' }}>
            {loading ? 'Processing…' : `Pay with ${method === 'esewa' ? 'eSewa' : method === 'khalti' ? 'Khalti' : 'Bank Transfer'} →`}
          </button>
        </form>
      </div>
    </div>
  );
}
