// src/pages/Bookings.jsx
import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { bookingService } from '../services/index';
import toast from 'react-hot-toast';

const statusBadge = (s) => {
  const m = { active:'badge-green', approved:'badge-green', requested:'badge-gold', expired:'badge-gray', cancelled:'badge-red', rejected:'badge-red' };
  return <span className={`badge ${m[s]||'badge-gray'}`}>{s}</span>;
};

export default function Bookings() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('');
  const isAdmin = ['superadmin','admin'].includes(user?.role);

  const fetchBookings = useCallback(async () => {
    setLoading(true);
    try {
      const res = await bookingService.getAll(tab ? { status: tab } : {});
      setBookings(res.data.data || []);
    } catch { toast.error('Failed to load bookings'); }
    finally { setLoading(false); }
  }, [tab]);

  useEffect(() => { fetchBookings(); }, [fetchBookings]);

  const handleApprove = async (id) => {
    try { await bookingService.approve(id); toast.success('Booking approved!'); fetchBookings(); }
    catch { toast.error('Approve failed'); }
  };

  const handleReject = async (id) => {
    const reason = window.prompt('Reason for rejection:');
    if (!reason) return;
    try { await bookingService.reject(id, reason); toast.success('Booking rejected'); fetchBookings(); }
    catch { toast.error('Reject failed'); }
  };

  const handleCancel = async (id) => {
    const reason = window.prompt('Reason for cancellation:');
    if (!reason) return;
    try { await bookingService.cancel(id, reason); toast.success('Booking cancelled'); fetchBookings(); }
    catch { toast.error('Cancel failed'); }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <div>
          <h2 style={{ fontSize:24 }}>📅 Bookings</h2>
          <p className="text-muted text-sm">Rental agreements and lease requests</p>
        </div>
      </div>
      <div className="tabs">
        {['','active','requested','expired','cancelled'].map(s => (
          <div key={s} className={`tab ${tab===s?'active':''}`} onClick={() => setTab(s)}>{s || 'All'}</div>
        ))}
      </div>
      <div className="table-wrap">
        <table>
          <thead><tr>
            <th>Ref</th><th>Tenant</th><th>Property</th>
            <th>Start Date</th><th>Monthly Rent</th><th>Agent</th><th>Status</th><th>Actions</th>
          </tr></thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={8} style={{ textAlign:'center', padding:32, color:'var(--muted)' }}>Loading…</td></tr>
            ) : bookings.length === 0 ? (
              <tr><td colSpan={8} style={{ textAlign:'center', padding:32, color:'var(--muted)' }}>No bookings found</td></tr>
            ) : bookings.map(b => (
              <tr key={b.id}>
                <td className="text-xs text-muted">{b.bookingRef}</td>
                <td className="fw-500">{b.tenant?.fullName || '—'}</td>
                <td>{b.property?.title || '—'}</td>
                <td className="text-sm">{b.startDate}</td>
                <td className="fw-600" style={{ color:'var(--red)' }}>Rs {Number(b.monthlyRent).toLocaleString()}</td>
                <td className="text-sm">{b.agent?.name || '—'}</td>
                <td>{statusBadge(b.status)}</td>
                <td>
                  <div className="flex gap-2">
                    {isAdmin && b.status === 'requested' && (
                      <>
                        <button className="btn btn-sm btn-success" onClick={() => handleApprove(b.id)}>Approve</button>
                        <button className="btn btn-sm btn-danger" onClick={() => handleReject(b.id)}>Reject</button>
                      </>
                    )}
                    {b.status === 'active' && (
                      <button className="btn btn-sm btn-outline" onClick={() => handleCancel(b.id)}>Cancel</button>
                    )}
                    <button className="btn btn-sm btn-outline">View</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
