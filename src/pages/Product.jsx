import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api, img, money, useAuth } from '../api.js';

export default function Product() {
  const { id } = useParams();
  const { session } = useAuth();
  const navigate = useNavigate();
  const [g, setG] = useState(null);
  const [active, setActive] = useState(0);
  const [msg, setMsg] = useState({ type: '', text: '' });

  useEffect(() => { api(`/api/gemstones/${id}`).then(setG).catch((e) => setMsg({ type: 'error', text: e.message })); }, [id]);

  const request = async () => {
    if (!session) return navigate('/login');
    if (session.role !== 'buyer') return setMsg({ type: 'error', text: 'Only buyer accounts can request to buy.' });
    try { await api('/api/buyer/requests', { method: 'POST', body: { gemstone_id: g.gemstone_id } }); setMsg({ type: 'ok', text: 'Request sent. The seller will contact you.' }); }
    catch (e) { setMsg({ type: 'error', text: e.message }); }
  };

  if (!g) return <p className="empty">{msg.text || 'Loading…'}</p>;
  const rows = [['Weight', `${g.weight_carats} ct`], ['Color', g.color], ['Origin', g.origin], ['Category', g.category]];
  return (
    <div className="detail">
      <div className="gallery">
        <div className="thumb big">{g.images?.[active] ? <img src={img(g.images[active])} alt={g.name} /> : <span className="muted">No image</span>}</div>
        <div className="thumbs">{g.images?.map((u, i) => <button key={u} className={i === active ? 'on' : ''} onClick={() => setActive(i)}><img src={img(u)} alt="" /></button>)}</div>
      </div>
      <div className="info">
        <span className="badge">{g.category}</span>
        <h1>{g.name}</h1>
        <p className="price lg">{money(g.price)}</p>
        <p>{g.description}</p>
        <table><tbody>{rows.map(([k, v]) => <tr key={k}><th>{k}</th><td>{v}</td></tr>)}</tbody></table>
        <p className="muted">Sold by <Link to={`/seller/${g.seller_id}`}>{g.seller_name}</Link></p>
        {g.status === 'Sold' ? <p className="error">This gemstone has been sold.</p> : <button className="btn dark wide" onClick={request}>Request to buy</button>}
        {msg.text && <p className={msg.type === 'ok' ? 'ok' : 'error'}>{msg.text}</p>}
      </div>
    </div>
  );
}
