import { Fragment, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api, img, money } from '../api.js';

export function Card({ g }) {
  const [liked, setLiked] = useState(false);
  const pic = img(g.images?.[0]);
  return (
    <article className="card">
      <button className={'heart' + (liked ? ' on' : '')} onClick={() => setLiked(!liked)} aria-label="Save">{liked ? '♥' : '♡'}</button>
      <Link to={`/gem/${g.gemstone_id}`}>
        <div className="thumb">{pic ? <img src={pic} alt={g.name} loading="lazy" /> : <svg viewBox="0 0 64 64" width="64"><path d="M12 24l8-12h24l8 12-20 28z M12 24h40 M24 12l8 12 8-12 M32 52L24 24 M32 52l8-28" fill="none" stroke="#aaa" strokeWidth="1.2"/></svg>}</div>
        <span className="badge">{g.category}</span>
        <h3>{g.weight_carats} ct · {g.name}</h3>
        <p className="sub">{g.color} · {g.origin}</p>
        <p className="price">{money(g.price)}</p>
      </Link>
    </article>
  );
}

function Section({ title, children, open: o = true }) {
  const [open, setOpen] = useState(o);
  return (
    <div className="fsec">
      <button className="fhead" onClick={() => setOpen(!open)}><span>{title}</span><span>{open ? '–' : '+'}</span></button>
      {open && <div className="fbody">{children}</div>}
    </div>
  );
}

export default function Shop() {
  const [params, setParams] = useSearchParams();
  const category = params.get('category') || '';
  const q = params.get('q') || '';
  const [cats, setCats] = useState([]);
  const [data, setData] = useState({ data: [], total: 0 });
  const [max, setMax] = useState(10000);
  const [range, setRange] = useState([0, 10000]);
  const [colors, setColors] = useState([]);
  const [error, setError] = useState('');

  const set = (k, v) => { const p = new URLSearchParams(params); v ? p.set(k, v) : p.delete(k); setParams(p); };

  useEffect(() => { api('/api/categories').then(setCats).catch(() => {}); }, []);
  useEffect(() => { // learn the top of the price scale once
    api('/api/gemstones?limit=50').then((r) => {
      const top = Math.max(1000, ...r.data.map((g) => Number(g.price)));
      const rounded = Math.ceil(top / 100) * 100;
      setMax(rounded); setRange([0, rounded]);
    }).catch((e) => setError(e.message));
  }, []);
  useEffect(() => {
    const t = setTimeout(() => {
      const qs = new URLSearchParams({ limit: 48, minPrice: range[0], maxPrice: range[1] });
      if (category) qs.set('category', category);
      if (q) qs.set('q', q);
      api('/api/gemstones?' + qs).then((r) => { setData(r); setError(''); }).catch((e) => setError(e.message));
    }, 250);
    return () => clearTimeout(t);
  }, [category, q, range]);

  const allColors = useMemo(() => [...new Set(data.data.map((g) => g.color))].sort(), [data]);
  const shown = data.data.filter((g) => !colors.length || colors.includes(g.color));

  return (
    <div className="shop">
      <aside className="filters">
        <input className="search" placeholder="Search gemstones" defaultValue={q} onKeyDown={(e) => e.key === 'Enter' && set('q', e.target.value)} />
        <Section title="Price range">
          <div className="pricelabels"><span>{money(range[0])}</span><span>{money(range[1])}</span></div>
          <div className="dual">
            <input type="range" min="0" max={max} step="50" value={range[0]} onChange={(e) => setRange([Math.min(+e.target.value, range[1] - 50), range[1]])} />
            <input type="range" min="0" max={max} step="50" value={range[1]} onChange={(e) => setRange([range[0], Math.max(+e.target.value, range[0] + 50)])} />
          </div>
        </Section>
        <Section title="Category">
          {cats.map((c) => (
            <label key={c} className="check"><input type="checkbox" checked={category === c} onChange={() => set('category', category === c ? '' : c)} />{c}</label>
          ))}
        </Section>
        <Section title="Color" open={false}>
          {allColors.map((c) => (
            <label key={c} className="check"><input type="checkbox" checked={colors.includes(c)} onChange={() => setColors(colors.includes(c) ? colors.filter((x) => x !== c) : [...colors, c])} />{c}</label>
          ))}
        </Section>
      </aside>
      <section className="results">
        <div className="resulthead"><h1>{category || 'All gemstones'}</h1><span className="muted">{shown.length} available</span></div>
        {error && <p className="error">{error}</p>}
        <div className="grid">
          {shown.map((g, i) => (
            <Fragment key={g.gemstone_id}>
              <Card g={g} />
              {i === 5 && <div className="promo-tile"><h2>lumière</h2><p>Have gemstones to sell?</p><Link className="btn" to="/register?role=seller">Become a seller</Link></div>}
            </Fragment>
          ))}
        </div>
        {!shown.length && !error && <p className="empty">No gemstones match these filters. Clear a filter to see more.</p>}
      </section>
    </div>
  );
}
