import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { agentService } from '../services/index';
import toast from 'react-hot-toast';

const statusBadge = (s) => {
  const m = { active:'badge-green', on_leave:'badge-gold', inactive:'badge-red' };
  return <span className={`badge ${m[s]||'badge-gray'}`}>{s?.replace('_',' ')}</span>;
};

export default function Agents() {
  const { user } = useAuth();
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [contactAgent, setContactAgent] = useState(null);
  const isAdmin = ['superadmin','admin'].includes(user?.role);

  const fetchAgents = useCallback(async () => {
    setLoading(true);
    try {
      const res = await agentService.getAll();
      setAgents(res.data.data || []);
    } catch { toast.error('Failed to load agents'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchAgents(); }, [fetchAgents]);

  const handleDelete = async (id) => {
    if (!window.confirm('Remove this agent?')) return;
    try { await agentService.delete(id); toast.success('Agent removed'); fetchAgents(); }
    catch { toast.error('Delete failed'); }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <div>
          <h2 style={{ fontSize:24 }}>🤝 Help Agents</h2>
          <p className="text-muted text-sm">Dedicated support staff assigned across Nepal</p>
        </div>
        {isAdmin && <button className="btn btn-primary" onClick={() => setShowAddModal(true)}>+ Add Agent</button>}
      </div>

      {loading ? (
        <div style={{ textAlign:'center', padding:40, color:'var(--muted)' }}>Loading agents…</div>
      ) : (
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(280px,1fr))', gap:20 }}>
          {agents.map(a => {
            const initials = a.name.split(' ').map(w => w[0]).join('').slice(0,2).toUpperCase();
            return (
              <div key={a.id} className="card">
                <div className="flex items-center gap-3 mb-3">
                  <div className="avatar" style={{ width:48, height:48, fontSize:16 }}>{initials}</div>
                  <div style={{ flex:1 }}>
                    <div className="fw-600">{a.name}</div>
                    <div className="text-xs text-muted">{a.areaAssigned}</div>
                  </div>
                  {statusBadge(a.status)}
                </div>
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10, fontSize:13, marginBottom:12 }}>
                  <div><div className="text-xs text-muted">Phone</div><div>{a.phone}</div></div>
                  <div><div className="text-xs text-muted">Rating</div><div>⭐ {a.rating}</div></div>
                  <div><div className="text-xs text-muted">Assigned</div><div>{a.totalAssigned} properties</div></div>
                  <div><div className="text-xs text-muted">Experience</div><div>{a.experience} yrs</div></div>
                </div>
                <div className="text-xs text-muted mb-3">{a.email}</div>
                <div className="divider" />
                <div className="flex gap-2">
                  <button className="btn btn-primary btn-sm" onClick={() => setContactAgent(a)}>📞 Contact</button>
                  {isAdmin && (
                    <>
                      <button className="btn btn-outline btn-sm">Edit</button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(a.id)}>Del</button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showAddModal && <AddAgentModal onClose={() => setShowAddModal(false)} onSaved={() => { setShowAddModal(false); fetchAgents(); }} />}
      {contactAgent && <ContactModal agent={contactAgent} onClose={() => setContactAgent(null)} />}
    </div>
  );
}

function AddAgentModal({ onClose, onSaved }) {
  const [form, setForm] = useState({ name:'', phone:'', email:'', areaAssigned:'', district:'Kathmandu', experience:1 });
  const [loading, setLoading] = useState(false);
  const set = (k,v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try { await agentService.create(form); toast.success('Agent added!'); onSaved(); }
    catch { toast.error('Failed to add agent'); }
    finally { setLoading(false); }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target===e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header"><span className="modal-title">🤝 Add Help Agent</span><button className="modal-close" onClick={onClose}>×</button></div>
        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group"><label className="form-label">Full Name *</label><input className="form-control" value={form.name} onChange={e => set('name',e.target.value)} required /></div>
            <div className="form-group"><label className="form-label">Phone *</label><input className="form-control" value={form.phone} onChange={e => set('phone',e.target.value)} placeholder="+977-98XXXXXXXX" required /></div>
          </div>
          <div className="form-row">
            <div className="form-group"><label className="form-label">Email</label><input className="form-control" type="email" value={form.email} onChange={e => set('email',e.target.value)} /></div>
            <div className="form-group"><label className="form-label">District</label>
              <select className="form-control" value={form.district} onChange={e => set('district',e.target.value)}>
                {['Kathmandu','Lalitpur','Bhaktapur','Kaski','Chitwan'].map(d => <option key={d}>{d}</option>)}
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group"><label className="form-label">Area Assigned</label><input className="form-control" value={form.areaAssigned} onChange={e => set('areaAssigned',e.target.value)} placeholder="e.g. Baneshwor / Koteshwor" /></div>
            <div className="form-group"><label className="form-label">Experience (Years)</label><input className="form-control" type="number" min={0} value={form.experience} onChange={e => set('experience',e.target.value)} /></div>
          </div>
          <div className="divider" />
          <div className="flex gap-2">
            <button className="btn btn-primary" type="submit" disabled={loading}>{loading ? 'Saving…' : 'Add Agent'}</button>
            <button className="btn btn-outline" type="button" onClick={onClose}>Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
}

function ContactModal({ agent, onClose }) {
  const [form, setForm] = useState({ message:'', via:'Phone Call', priority:'Normal' });
  const [sent, setSent] = useState(false);

  const handleSend = (e) => {
    e.preventDefault();
    setSent(true);
    setTimeout(onClose, 2000);
  };

  return (
    <div className="modal-overlay" onClick={e => e.target===e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header"><span className="modal-title">📞 Contact {agent.name}</span><button className="modal-close" onClick={onClose}>×</button></div>
        {sent ? (
          <div style={{ textAlign:'center', padding:20 }}>
            <div style={{ fontSize:48, marginBottom:12 }}>✅</div>
            <div className="fw-600">Request sent!</div>
            <p className="text-muted text-sm mt-2">Agent will contact you shortly.</p>
          </div>
        ) : (
          <form onSubmit={handleSend}>
            <div className="alert alert-info">📍 Area: {agent.areaAssigned} · ⭐ Rating: {agent.rating}</div>
            <div className="form-group"><label className="form-label">Your Message *</label><textarea className="form-control" rows={4} value={form.message} onChange={e => setForm(f => ({ ...f, message: e.target.value }))} placeholder="Describe your issue or query..." required /></div>
            <div className="form-row">
              <div className="form-group"><label className="form-label">Contact Via</label>
                <select className="form-control" value={form.via} onChange={e => setForm(f => ({ ...f, via: e.target.value }))}>
                  {['Phone Call','WhatsApp','In-app Message'].map(v => <option key={v}>{v}</option>)}
                </select>
              </div>
              <div className="form-group"><label className="form-label">Priority</label>
                <select className="form-control" value={form.priority} onChange={e => setForm(f => ({ ...f, priority: e.target.value }))}>
                  {['Normal','Urgent'].map(p => <option key={p}>{p}</option>)}
                </select>
              </div>
            </div>
            <div className="divider" />
            <div className="flex gap-2">
              <button className="btn btn-primary" type="submit">Send Request</button>
              <button className="btn btn-outline" type="button" onClick={onClose}>Cancel</button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
