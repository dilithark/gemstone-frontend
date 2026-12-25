import { useEffect, useState } from 'react';
import { Link, Route, Routes, useNavigate } from 'react-router-dom';
import { api, AuthCtx, getSession } from './api.js';
import Shop from './pages/Shop.jsx';
import Product from './pages/Product.jsx';
import { Login, Register } from './pages/Auth.jsx';
import Requests from './pages/Requests.jsx';
import Seller from './pages/Seller.jsx';

function Header({ session, logout }) {
  const [cats, setCats] = useState([]);
  useEffect(() => { api('/api/categories').then(setCats).catch(() => {}); }, []);
  return (
    <header>
      <div className="announce">Request any gemstone directly from verified sellers. No hidden fees.</div>
      <div className="topbar">
        <Link to="/register?role=seller">Sell your gemstones</Link>
        <a href="#how">How it works</a>
        {session ? (
          <>
            {session.role === 'buyer' && <Link to="/requests">My requests</Link>}
            <span>{session.name}</span>
            <button className="linkbtn" onClick={logout}>Log out</button>
          </>
        ) : <Link to="/login">Log in</Link>}
      </div>
      <nav className="mainnav">
        <Link to="/" className="logo">lumière</Link>
        <div className="menu">
          <Link to="/">All gemstones</Link>
          <div className="has-mega">
            <Link to="/">Categories</Link>
            <div className="mega">
              <div>
                {cats.length ? cats.map((c) => <Link key={c} to={`/?category=${encodeURIComponent(c)}`}>{c}</Link>) : <span className="muted">No categories yet</span>}
              </div>
              <div className="promo"><p>Own gemstones?</p><Link className="btn dark" to="/register?role=seller">Become a seller</Link></div>
            </div>
          </div>
          <Link to="/register">Create account</Link>
        </div>
      </nav>
    </header>
  );
}

export default function App() {
  const [session, setSession] = useState(getSession());
  const navigate = useNavigate();
  const login = (s) => { localStorage.setItem('session', JSON.stringify(s)); setSession(s); };
  const logout = () => { localStorage.removeItem('session'); setSession(null); navigate('/'); };
  return (
    <AuthCtx.Provider value={{ session, login }}>
      <Header session={session} logout={logout} />
      <main>
        <Routes>
          <Route path="/" element={<Shop />} />
          <Route path="/gem/:id" element={<Product />} />
          <Route path="/seller/:id" element={<Seller />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/requests" element={<Requests />} />
          <Route path="*" element={<p className="empty">Page not found.</p>} />
        </Routes>
      </main>
      <footer id="how">
        <p>Browse gemstones, send a request to buy, and the seller contacts you directly to complete the sale.</p>
      </footer>
    </AuthCtx.Provider>
  );
}
