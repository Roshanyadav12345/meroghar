import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { propertyService } from '../services/index';
import toast from 'react-hot-toast';

const statusBadge = (s) => {
  const map = { available:'badge-green', rented:'badge-gold', maintenance:'badge-red', inactive:'badge-gray' };
  return <span className={`badge ${map[s]||'badge-gray'}`}>{s}</span>;
};

const typeIcon = (t) => ({ apartment:'🏢', house:'🏠', villa:'🏡', flat:'🏗️', room:'🚪', commercial:'🏬' }[t] || '🏠');

export default function Properties() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ search:'', district:'', type:'', status: user?.role === 'tenant' ? 'available' : '', page:1 });
  const [pagination, setPagination] = useState({});
  const [showAddModal, setShowAddModal] = useState(false);

  const isAdmin = ['superadmin','admin','owner'].includes(user?.role);

  const fetchProperties = useCallback(async () => {
    setLoading(true);
    try {
      const res = await propertyService.getAll({ ...filters, limit: 12 });
      setProperties(res.data.data);
      setPagination(res.data.pagination);
    } catch { toast.error('Failed to load properties'); }
    finally { setLoading(false); }
  }, [filters]);

  useEffect(() => { fetchProperties(); }, [fetchProperties]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this property?')) return;
    try { await propertyService.delete(id); toast.success('Property deleted'); fetchProperties(); }
    catch { toast.error('Delete failed'); }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <div>
          <h2 style={{ fontSize:24 }}>{user?.role === 'tenant' ? 'Find Your Home' : 'Property Management'}</h2>
          <p className="text-muted text-sm">Browse properties across Nepal</p>
        </div>
        {isAdmin && <button className="btn btn-primary" onClick={() => setShowAddModal(true)}>+ Add Property</button>}
      </div>

      {/* Search Hero */}
      <div className="search-hero">
        <h3 style={{ marginBottom:4, fontSize:20 }}>🔍 Search Properties</h3>
        <p style={{ opacity:0.7, fontSize:13, marginBottom:16 }}>Find the perfect home in Kathmandu, Pokhara and beyond</p>
        <div style={{ display:'flex', gap:10, flexWrap:'wrap' }}>
          <input style={{ flex:1, minWidth:180, padding:'11px 16px', borderRadius:10, border:'none', fontFamily:'DM Sans,sans-serif', fontSize:14 }}
            placeholder="Search location, title..." value={filters.search}
            onChange={e => setFilters(f => ({ ...f, search: e.target.value, page:1 }))} />
          <select style={{ padding:'11px 14px', borderRadius:10, border:'none', fontFamily:'DM Sans,sans-serif', fontSize:14 }}
            value={filters.district} onChange={e => setFilters(f => ({ ...f, district: e.target.value, page:1 }))}>
            <option value="">All Districts</option>
            {['Kathmandu','Lalitpur','Bhaktapur','Kaski','Chitwan','Rupandehi'].map(d => <option key={d}>{d}</option>)}
          </select>
          <select style={{ padding:'11px 14px', borderRadius:10, border:'none', fontFamily:'DM Sans,sans-serif', fontSize:14 }}
            value={filters.type} onChange={e => setFilters(f => ({ ...f, type: e.target.value, page:1 }))}>
            <option value="">All Types</option>
            {['apartment','house','villa','flat','room'].map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase()+t.slice(1)}</option>)}
          </select>
          {!['tenant'].includes(user?.role) && (
            <select style={{ padding:'11px 14px', borderRadius:10, border:'none', fontFamily:'DM Sans,sans-serif', fontSize:14 }}
              value={filters.status} onChange={e => setFilters(f => ({ ...f, status: e.target.value, page:1 }))}>
              <option value="">All Status</option>
              {['available','rented','maintenance'].map(s => <option key={s}>{s}</option>)}
            </select>
          )}
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div style={{ textAlign:'center', padding:40, color:'var(--muted)' }}>Loading properties…</div>
      ) : properties.length === 0 ? (
        <div style={{ textAlign:'center', padding:40 }}>
          <div style={{ fontSize:48, marginBottom:12 }}>🏚️</div>
          <div className="fw-600">No properties found</div>
          <p className="text-muted text-sm mt-2">Try adjusting your search filters</p>
        </div>
      ) : (
        <div className="houses-grid">
          {properties.map(p => (
            <div key={p.id} className="house-card">
              <div className="house-img">
                <span>{typeIcon(p.type)}</span>
                <div style={{ position:'absolute', top:10, right:10 }}>{statusBadge(p.status)}</div>
              </div>
              <div className="house-body">
                <div className="fw-600" style={{ fontSize:15, marginBottom:4 }}>{p.title}</div>
                <div className="text-sm text-muted mb-3">📍 {p.address}, {p.district}</div>
                <div style={{ fontSize:20, fontWeight:700, color:'var(--red)' }}>
                  Rs {Number(p.pricePerMonth).toLocaleString()}<span style={{ fontSize:13, fontWeight:400, color:'var(--muted)' }}>/month</span>
                </div>
                <div className="flex gap-3 mt-3" style={{ paddingTop:10, borderTop:'1px solid var(--border)', fontSize:12, color:'var(--muted)' }}>
                  <span>🛏 {p.bedrooms} Beds</span>
                  <span>🚿 {p.bathrooms} Baths</span>
                  {p.area && <span>📐 {p.area} sqft</span>}
                </div>
                {p.agent && <div className="text-xs text-muted mt-2">Agent: {p.agent.name}</div>}
                <div className="divider" />
                <div className="flex gap-2">
                  <Link to={`/properties/${p.id}`} className="btn btn-primary btn-sm">View Details</Link>
                  {isAdmin && (
                    <>
                      <button className="btn btn-outline btn-sm" onClick={() => navigate(`/properties/${p.id}`)}>Edit</button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(p.id)}>Del</button>
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {pagination.pages > 1 && (
        <div className="flex justify-center gap-2 mt-4">
          {Array.from({ length: pagination.pages }, (_, i) => i + 1).map(n => (
            <button key={n} className={`btn btn-sm ${n === filters.page ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setFilters(f => ({ ...f, page: n }))}>{n}</button>
          ))}
        </div>
      )}

      {/* Add Modal */}
      {showAddModal && <AddPropertyModal onClose={() => setShowAddModal(false)} onSaved={() => { setShowAddModal(false); fetchProperties(); }} />}
    </div>
  );
}

function AddPropertyModal({ onClose, onSaved }) {
  const [form, setForm] = useState({ title:'', type:'apartment', district:'Kathmandu', address:'', pricePerMonth:'', bedrooms:2, bathrooms:1, area:'', furnishing:'unfurnished', description:'' });
  const [loading, setLoading] = useState(false);

  const set = (k,v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await propertyService.create(form);
      toast.success('Property added successfully!');
      onSaved();
    } catch { toast.error('Failed to add property'); }
    finally { setLoading(false); }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <span className="modal-title">🏠 Add New Property</span>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group"><label className="form-label">Title *</label><input className="form-control" value={form.title} onChange={e => set('title',e.target.value)} placeholder="e.g. Sunrise Villa" required /></div>
            <div className="form-group"><label className="form-label">Type *</label>
              <select className="form-control" value={form.type} onChange={e => set('type',e.target.value)}>
                {['apartment','house','villa','flat','room','commercial'].map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase()+t.slice(1)}</option>)}
              </select>
            </div>
          </div>
          <div className="form-group"><label className="form-label">Address *</label><input className="form-control" value={form.address} onChange={e => set('address',e.target.value)} placeholder="Full address" required /></div>
          <div className="form-row">
            <div className="form-group"><label className="form-label">District *</label>
              <select className="form-control" value={form.district} onChange={e => set('district',e.target.value)}>
                {['Kathmandu','Lalitpur','Bhaktapur','Kaski','Chitwan','Rupandehi'].map(d => <option key={d}>{d}</option>)}
              </select>
            </div>
            <div className="form-group"><label className="form-label">Monthly Rent (Rs) *</label><input className="form-control" type="number" value={form.pricePerMonth} onChange={e => set('pricePerMonth',e.target.value)} placeholder="e.g. 25000" required /></div>
          </div>
          <div className="form-row">
            <div className="form-group"><label className="form-label">Bedrooms</label><input className="form-control" type="number" min={1} value={form.bedrooms} onChange={e => set('bedrooms',e.target.value)} /></div>
            <div className="form-group"><label className="form-label">Bathrooms</label><input className="form-control" type="number" min={1} value={form.bathrooms} onChange={e => set('bathrooms',e.target.value)} /></div>
          </div>
          <div className="form-row">
            <div className="form-group"><label className="form-label">Area (sqft)</label><input className="form-control" type="number" value={form.area} onChange={e => set('area',e.target.value)} placeholder="e.g. 1200" /></div>
            <div className="form-group"><label className="form-label">Furnishing</label>
              <select className="form-control" value={form.furnishing} onChange={e => set('furnishing',e.target.value)}>
                {['furnished','semi-furnished','unfurnished'].map(f => <option key={f} value={f}>{f.charAt(0).toUpperCase()+f.slice(1)}</option>)}
              </select>
            </div>
          </div>
          <div className="form-group"><label className="form-label">Description</label><textarea className="form-control" rows={3} value={form.description} onChange={e => set('description',e.target.value)} placeholder="Describe the property..." /></div>
          <div className="divider" />
          <div className="flex gap-2">
            <button className="btn btn-primary" type="submit" disabled={loading}>{loading ? 'Saving…' : 'Add Property'}</button>
            <button className="btn btn-outline" type="button" onClick={onClose}>Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
}
