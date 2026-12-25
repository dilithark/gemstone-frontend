import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../api.js';
import { Card } from './Shop.jsx';

export default function Seller() {
  const { id } = useParams();
  const [s, setS] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { api(`/api/sellers/${id}`).then(setS).catch((e) => setError(e.message)); }, [id]);
  if (error) return <p className="error pad">{error}</p>;
  if (!s) return <p className="empty">Loading…</p>;
  return (
    <div className="pad">
      <h1>{s.name}</h1>
      <p className="muted">{s.address}</p>
      <div className="grid four">{s.gemstones.map((g) => <Card key={g.gemstone_id} g={g} />)}</div>
      {!s.gemstones.length && <p className="empty">This seller has no gemstones published yet.</p>}
    </div>
  );
}
