import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import { propertyService } from '../services/index';
import { Link } from 'react-router-dom';

// Fix Leaflet default icon
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png'
});

const coloredIcon = (color) => new L.DivIcon({
  className: '',
  html: `<div style="width:28px;height:28px;background:${color};border-radius:50% 50% 50% 0;transform:rotate(-45deg);border:3px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.3)"></div>`,
  iconSize: [28, 28], iconAnchor: [14, 28], popupAnchor: [0, -28]
});

const statusColor = { available:'#27ae60', rented:'#e67e22', maintenance:'#c0392b', inactive:'#95a5a6' };

export default function MapPage() {
  const [properties, setProperties] = useState([]);
  const [selected, setSelected] = useState(null);
  const [filter, setFilter] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    propertyService.getMap().then(res => {
      setProperties(res.data.data || []);
    }).finally(() => setLoading(false));
  }, []);

  const filtered = filter ? properties.filter(p => p.status === filter) : properties;
  const withCoords = filtered.filter(p => p.latitude && p.longitude);

  // Nepal center
  const center = [27.7172, 85.3240];

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <div>
          <h2 style={{ fontSize:24 }}>🗺️ Property Map</h2>
          <p className="text-muted text-sm">Explore properties across Nepal</p>
        </div>
        <div className="flex gap-2">
          {['','available','rented','maintenance'].map(s => (
            <button key={s} className={`btn btn-sm ${filter===s ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setFilter(s)}>{s || 'All'}</button>
          ))}
        </div>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 300px', gap:20, alignItems:'start' }}>
        <div>
          <div className="map-container" style={{ height:500 }}>
            {!loading && (
              <MapContainer center={center} zoom={12} style={{ height:'100%', width:'100%' }}>
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                {withCoords.map(p => (
                  <Marker key={p.id} position={[p.latitude, p.longitude]}
                    icon={coloredIcon(statusColor[p.status] || '#888')}
                    eventHandlers={{ click: () => setSelected(p) }}>
                    <Popup>
                      <div style={{ fontFamily:'DM Sans,sans-serif', minWidth:180 }}>
                        <strong style={{ fontSize:14 }}>{p.title}</strong>
                        <div style={{ fontSize:12, color:'#777', margin:'4px 0' }}>{p.district}</div>
                        <div style={{ fontSize:15, fontWeight:700, color:'#c0392b' }}>Rs {Number(p.pricePerMonth).toLocaleString()}/mo</div>
                        <div style={{ fontSize:12 }}>🛏 {p.bedrooms} beds · {p.status}</div>
                        <Link to={`/properties/${p.id}`} style={{ display:'block', marginTop:8, background:'#c0392b', color:'#fff', padding:'4px 10px', borderRadius:6, textDecoration:'none', fontSize:12, textAlign:'center' }}>View Details</Link>
                      </div>
                    </Popup>
                  </Marker>
                ))}
              </MapContainer>
            )}
          </div>
          {/* Legend */}
          <div className="flex gap-4 mt-3" style={{ fontSize:13 }}>
            {Object.entries(statusColor).map(([s,c]) => (
              <div key={s} className="flex items-center gap-2">
                <div style={{ width:12, height:12, background:c, borderRadius:'50%' }}></div>
                <span style={{ textTransform:'capitalize' }}>{s}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Sidebar list */}
        <div>
          <div className="card" style={{ marginBottom:16 }}>
            <div className="fw-600 mb-3">Properties ({withCoords.length})</div>
            <div style={{ maxHeight:420, overflowY:'auto', display:'flex', flexDirection:'column', gap:10 }}>
              {withCoords.map(p => (
                <div key={p.id} onClick={() => setSelected(p)} style={{ padding:'10px 12px', borderRadius:10, border:`1px solid ${selected?.id===p.id?'var(--red)':'var(--border)'}`, background: selected?.id===p.id ? 'var(--red-light)' : '#fff', cursor:'pointer', transition:'0.2s' }}>
                  <div className="fw-500 text-sm">{p.title}</div>
                  <div className="text-xs text-muted">{p.district}</div>
                  <div className="flex justify-between items-center mt-2">
                    <span style={{ fontSize:13, fontWeight:600, color:'var(--red)' }}>Rs {Number(p.pricePerMonth).toLocaleString()}</span>
                    <span className={`badge badge-${p.status==='available'?'green':p.status==='rented'?'gold':'red'}`} style={{ fontSize:10 }}>{p.status}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
          {selected && (
            <div className="card">
              <div className="fw-600 mb-3">Selected Property</div>
              <div style={{ fontSize:13 }}>
                <div className="fw-500" style={{ fontSize:15, marginBottom:4 }}>{selected.title}</div>
                <div className="text-muted mb-2">📍 {selected.district}</div>
                <div style={{ fontSize:18, fontWeight:700, color:'var(--red)', marginBottom:8 }}>Rs {Number(selected.pricePerMonth).toLocaleString()}/mo</div>
                <div className="text-sm text-muted mb-3">🛏 {selected.bedrooms} beds</div>
                <Link to={`/properties/${selected.id}`} className="btn btn-primary btn-sm w-full" style={{ justifyContent:'center' }}>View Full Details</Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
