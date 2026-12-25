import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, money, useAuth } from '../api.js';

export default function Requests() {
  const { session } = useAuth();
  const [rows, setRows] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { if (session?.role === 'buyer') api('/api/buyer/requests').then(setRows).catch((e) => setError(e.message)); }, [session]);
  if (!session) return <p className="empty"><Link to="/login">Log in</Link> to see your requests.</p>;
  return (
    <div className="pad">
      <h1>My requests</h1>
      {error && <p className="error">{error}</p>}
      {rows && !rows.length && <p className="empty">You haven't requested any gemstones yet.</p>}
      {rows?.length > 0 && (
        <table className="list"><thead><tr><th>Gemstone</th><th>Seller</th><th>Price</th><th>Requested</th><th>Status</th></tr></thead>
          <tbody>{rows.map((r) => (
            <tr key={r.request_id}>
              <td><Link to={`/gem/${r.gemstone_id}`}>{r.gemstone_name}</Link></td><td>{r.seller_name}</td><td>{money(r.price)}</td>
              <td>{new Date(r.requested_at).toLocaleDateString()}</td><td><span className={'status ' + r.status.toLowerCase()}>{r.status}</span></td>
            </tr>))}</tbody></table>
      )}
    </div>
  );
}
