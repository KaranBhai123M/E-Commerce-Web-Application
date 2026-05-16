import React, { useState, useEffect, useContext, createContext, useCallback } from 'react';

// ─── API ────────────────────────────────────────────────────────────────────
const API = 'http://localhost:5000/api';
const api = async (path, opts = {}) => {
  const token = localStorage.getItem('token');
  const res = await fetch(`${API}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    ...opts,
    body: opts.body ? JSON.stringify(opts.body) : undefined
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Request failed');
  return data;
};

// ─── CONTEXT ────────────────────────────────────────────────────────────────
const AppContext = createContext();
const useApp = () => useContext(AppContext);

// ─── TOAST ──────────────────────────────────────────────────────────────────
let toastFn = null;
const toast = (msg, type = 'success') => toastFn?.(msg, type);

// ─── ICONS ──────────────────────────────────────────────────────────────────
const Icon = ({ name, size = 20 }) => {
  const icons = {
    cart: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>,
    user: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>,
    search: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>,
    star: <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>,
    trash: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>,
    plus: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
    minus: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="5" y1="12" x2="19" y2="12"/></svg>,
    close: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
    menu: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></svg>,
    package: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="16.5" y1="9.4" x2="7.5" y2="4.21"/><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>,
    shield: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>,
    tag: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>,
    edit: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>,
    check: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>,
    truck: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>,
    grid: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>,
    users: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>,
    arrow: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>,
  };
  return icons[name] || null;
};

// ─── STYLES ─────────────────────────────────────────────────────────────────
const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;600;700&family=DM+Sans:wght@300;400;500;600&display=swap');
  
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  
  :root {
    --bg: #0a0a0f;
    --surface: #13131a;
    --surface2: #1a1a24;
    --border: #2a2a3a;
    --accent: #e8c547;
    --accent2: #f0a500;
    --text: #f0f0f5;
    --text2: #8888aa;
    --danger: #ff4757;
    --success: #2ed573;
    --info: #70a1ff;
    --radius: 12px;
    --shadow: 0 8px 32px rgba(0,0,0,0.4);
  }
  
  body { font-family: 'DM Sans', sans-serif; background: var(--bg); color: var(--text); line-height: 1.6; }
  
  h1,h2,h3 { font-family: 'Playfair Display', serif; }
  
  button { cursor: pointer; font-family: inherit; border: none; outline: none; }
  input, select, textarea { font-family: inherit; outline: none; }
  img { max-width: 100%; }
  a { text-decoration: none; color: inherit; }
  
  .btn {
    display: inline-flex; align-items: center; gap: 8px; padding: 10px 20px;
    border-radius: 8px; font-size: 14px; font-weight: 500; transition: all 0.2s;
  }
  .btn-primary { background: var(--accent); color: #0a0a0f; }
  .btn-primary:hover { background: var(--accent2); transform: translateY(-1px); }
  .btn-outline { background: transparent; color: var(--text); border: 1px solid var(--border); }
  .btn-outline:hover { border-color: var(--accent); color: var(--accent); }
  .btn-danger { background: var(--danger); color: white; }
  .btn-danger:hover { opacity: 0.85; }
  .btn-ghost { background: transparent; color: var(--text2); padding: 8px; border-radius: 8px; }
  .btn-ghost:hover { background: var(--surface2); color: var(--text); }
  .btn-sm { padding: 6px 12px; font-size: 13px; }
  .btn-lg { padding: 14px 28px; font-size: 16px; }
  .btn:disabled { opacity: 0.5; cursor: not-allowed; transform: none !important; }
  
  .input {
    width: 100%; padding: 10px 14px; background: var(--surface2); border: 1px solid var(--border);
    border-radius: 8px; color: var(--text); font-size: 14px; transition: border-color 0.2s;
  }
  .input:focus { border-color: var(--accent); }
  .input::placeholder { color: var(--text2); }
  
  .select {
    width: 100%; padding: 10px 14px; background: var(--surface2); border: 1px solid var(--border);
    border-radius: 8px; color: var(--text); font-size: 14px; cursor: pointer;
  }
  
  .card {
    background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius);
    overflow: hidden; transition: all 0.3s;
  }
  .card:hover { border-color: rgba(232,197,71,0.3); box-shadow: var(--shadow); }
  
  .badge {
    display: inline-flex; align-items: center; padding: 3px 10px; border-radius: 20px;
    font-size: 12px; font-weight: 600;
  }
  .badge-warning { background: rgba(232,197,71,0.15); color: var(--accent); }
  .badge-success { background: rgba(46,213,115,0.15); color: var(--success); }
  .badge-danger { background: rgba(255,71,87,0.15); color: var(--danger); }
  .badge-info { background: rgba(112,161,255,0.15); color: var(--info); }
  .badge-default { background: var(--surface2); color: var(--text2); }
  
  .modal-overlay {
    position: fixed; inset: 0; background: rgba(0,0,0,0.75); z-index: 1000;
    display: flex; align-items: center; justify-content: center; padding: 20px;
    backdrop-filter: blur(4px);
  }
  .modal {
    background: var(--surface); border: 1px solid var(--border); border-radius: 16px;
    width: 100%; max-width: 480px; max-height: 90vh; overflow-y: auto;
    box-shadow: 0 24px 80px rgba(0,0,0,0.6);
  }
  .modal-lg { max-width: 700px; }
  
  .grid { display: grid; }
  .grid-2 { grid-template-columns: repeat(2, 1fr); gap: 16px; }
  .grid-3 { grid-template-columns: repeat(3, 1fr); gap: 16px; }
  .grid-4 { grid-template-columns: repeat(4, 1fr); gap: 20px; }
  
  @media (max-width: 900px) { .grid-4 { grid-template-columns: repeat(2, 1fr); } .grid-3 { grid-template-columns: repeat(2, 1fr); } }
  @media (max-width: 600px) { .grid-4, .grid-3, .grid-2 { grid-template-columns: 1fr; } }
  
  .flex { display: flex; }
  .items-center { align-items: center; }
  .justify-between { justify-content: space-between; }
  .gap-8 { gap: 8px; }
  .gap-12 { gap: 12px; }
  .gap-16 { gap: 16px; }
  .flex-1 { flex: 1; }
  
  .text-accent { color: var(--accent); }
  .text-muted { color: var(--text2); }
  .text-danger { color: var(--danger); }
  .text-success { color: var(--success); }
  .text-sm { font-size: 13px; }
  .text-lg { font-size: 18px; }
  .text-xl { font-size: 22px; }
  .font-bold { font-weight: 700; }
  .font-medium { font-weight: 500; }
  
  .p-16 { padding: 16px; }
  .p-20 { padding: 20px; }
  .p-24 { padding: 24px; }
  .mt-8 { margin-top: 8px; }
  .mt-16 { margin-top: 16px; }
  .mt-24 { margin-top: 24px; }
  .mb-8 { margin-bottom: 8px; }
  .mb-16 { margin-bottom: 16px; }
  .mb-24 { margin-bottom: 24px; }
  
  /* Scrollbar */
  ::-webkit-scrollbar { width: 6px; }
  ::-webkit-scrollbar-track { background: var(--bg); }
  ::-webkit-scrollbar-thumb { background: var(--border); border-radius: 3px; }
  
  /* Animations */
  @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
  @keyframes slideIn { from { transform: translateX(100%); } to { transform: translateX(0); } }
  .fade-in { animation: fadeIn 0.3s ease; }
  
  /* Spinner */
  @keyframes spin { to { transform: rotate(360deg); } }
  .spinner { width: 40px; height: 40px; border: 3px solid var(--border); border-top-color: var(--accent); border-radius: 50%; animation: spin 0.8s linear infinite; }
  
  /* Toast */
  .toast-container { position: fixed; bottom: 24px; right: 24px; z-index: 9999; display: flex; flex-direction: column; gap: 10px; }
  .toast { padding: 12px 20px; border-radius: 10px; font-size: 14px; font-weight: 500; animation: slideIn 0.3s ease; max-width: 320px; display: flex; align-items: center; gap: 10px; }
  .toast-success { background: #1a3a2a; border: 1px solid var(--success); color: var(--success); }
  .toast-error { background: #3a1a1a; border: 1px solid var(--danger); color: var(--danger); }
  .toast-info { background: #1a2a3a; border: 1px solid var(--info); color: var(--info); }

  /* Navbar */
  .navbar { position: sticky; top: 0; z-index: 100; background: rgba(10,10,15,0.92); backdrop-filter: blur(12px); border-bottom: 1px solid var(--border); }
  .navbar-inner { max-width: 1280px; margin: 0 auto; padding: 0 24px; height: 68px; display: flex; align-items: center; justify-content: space-between; gap: 16px; }
  .logo { font-family: 'Playfair Display', serif; font-size: 24px; font-weight: 700; color: var(--accent); letter-spacing: -0.5px; }
  
  /* Page */
  .page { max-width: 1280px; margin: 0 auto; padding: 32px 24px; min-height: calc(100vh - 68px); }
  
  /* Product card */
  .product-card { cursor: pointer; }
  .product-card .img-wrap { aspect-ratio: 1; overflow: hidden; background: var(--surface2); }
  .product-card .img-wrap img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.4s; }
  .product-card:hover .img-wrap img { transform: scale(1.06); }
  .product-card .info { padding: 16px; }
  
  /* Cart drawer */
  .cart-drawer { position: fixed; right: 0; top: 0; height: 100%; width: 400px; max-width: 100vw; background: var(--surface); border-left: 1px solid var(--border); z-index: 500; display: flex; flex-direction: column; transform: translateX(100%); transition: transform 0.3s ease; box-shadow: -8px 0 40px rgba(0,0,0,0.4); }
  .cart-drawer.open { transform: translateX(0); }
  .cart-drawer-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.5); z-index: 499; }
  
  /* Table */
  .table { width: 100%; border-collapse: collapse; }
  .table th { text-align: left; padding: 12px 16px; font-size: 12px; font-weight: 600; color: var(--text2); text-transform: uppercase; letter-spacing: 0.8px; border-bottom: 1px solid var(--border); }
  .table td { padding: 14px 16px; font-size: 14px; border-bottom: 1px solid var(--border); }
  .table tr:last-child td { border-bottom: none; }
  .table tr:hover td { background: var(--surface2); }
  
  /* Stats card */
  .stat-card { background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius); padding: 24px; }
  .stat-card .stat-value { font-size: 32px; font-weight: 700; font-family: 'Playfair Display', serif; }
  .stat-card .stat-label { color: var(--text2); font-size: 13px; margin-top: 4px; }
  
  /* Order status colors */
  .status-pending { color: var(--accent); }
  .status-confirmed { color: var(--info); }
  .status-processing { color: #a29bfe; }
  .status-shipped { color: #fd9644; }
  .status-delivered { color: var(--success); }
  .status-cancelled { color: var(--danger); }
  
  /* Form label */
  .label { display: block; font-size: 13px; font-weight: 500; color: var(--text2); margin-bottom: 6px; }
  
  /* Section header */
  .section-title { font-size: 28px; font-weight: 700; margin-bottom: 8px; }
  .section-sub { color: var(--text2); margin-bottom: 24px; }
  
  /* Hero */
  .hero { background: linear-gradient(135deg, #13131a 0%, #1a1a2e 50%, #16213e 100%); border-radius: 20px; padding: 60px 48px; margin-bottom: 48px; position: relative; overflow: hidden; }
  .hero::before { content: ''; position: absolute; top: -50%; right: -10%; width: 500px; height: 500px; background: radial-gradient(circle, rgba(232,197,71,0.08) 0%, transparent 70%); pointer-events: none; }
  
  /* Empty state */
  .empty-state { text-align: center; padding: 80px 24px; color: var(--text2); }
  .empty-state .icon { font-size: 64px; margin-bottom: 16px; opacity: 0.3; }
  
  /* Tabs */
  .tabs { display: flex; gap: 4px; background: var(--surface2); padding: 4px; border-radius: 10px; margin-bottom: 24px; }
  .tab { flex: 1; padding: 8px 16px; border-radius: 8px; font-size: 14px; font-weight: 500; color: var(--text2); background: none; border: none; cursor: pointer; transition: all 0.2s; text-align: center; }
  .tab.active { background: var(--surface); color: var(--text); box-shadow: 0 2px 8px rgba(0,0,0,0.3); }
  
  /* Rating stars */
  .stars { display: flex; gap: 2px; }
  .star-filled { color: var(--accent); }
  .star-empty { color: var(--border); }
  
  /* Sidebar filter */
  .filter-sidebar { background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius); padding: 20px; height: fit-content; position: sticky; top: 88px; }
  .filter-group { margin-bottom: 20px; }
  .filter-group h4 { font-size: 13px; font-weight: 600; color: var(--text2); text-transform: uppercase; letter-spacing: 0.8px; margin-bottom: 12px; }
  .filter-option { display: flex; align-items: center; gap: 8px; padding: 6px 0; cursor: pointer; font-size: 14px; color: var(--text2); }
  .filter-option:hover { color: var(--text); }
  .filter-option.active { color: var(--accent); }
  
  @media (max-width: 768px) {
    .filter-sidebar { display: none; }
    .hero { padding: 40px 24px; }
    .navbar-inner { padding: 0 16px; }
    .page { padding: 20px 16px; }
  }
`;

// ─── TOAST COMPONENT ────────────────────────────────────────────────────────
function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  toastFn = useCallback((msg, type) => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, msg, type }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 3500);
  }, []);
  return (
    <>
      {children}
      <div className="toast-container">
        {toasts.map(t => (
          <div key={t.id} className={`toast toast-${t.type}`}>
            {t.type === 'success' && <Icon name="check" size={16} />}
            {t.msg}
          </div>
        ))}
      </div>
    </>
  );
}

// ─── STARS ──────────────────────────────────────────────────────────────────
function Stars({ rating, size = 14 }) {
  return (
    <div className="stars">
      {[1,2,3,4,5].map(i => (
        <span key={i} className={i <= Math.round(rating) ? 'star-filled' : 'star-empty'}>
          <Icon name="star" size={size} />
        </span>
      ))}
    </div>
  );
}

// ─── STATUS BADGE ───────────────────────────────────────────────────────────
function StatusBadge({ status }) {
  const map = {
    pending: 'warning', confirmed: 'info', processing: 'info',
    shipped: 'warning', delivered: 'success', cancelled: 'danger',
    paid: 'success', failed: 'danger', refunded: 'warning'
  };
  return <span className={`badge badge-${map[status] || 'default'}`}>{status}</span>;
}

// ─── NAVBAR ─────────────────────────────────────────────────────────────────
function Navbar({ cartCount, onCartOpen }) {
  const { user, logout, setPage } = useApp();
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <span className="logo" style={{ cursor: 'pointer' }} onClick={() => setPage('home')}>✦ LUXE</span>
        <div className="flex items-center gap-8" style={{ flex: 1, maxWidth: 400, margin: '0 16px' }}>
          <SearchBar />
        </div>
        <div className="flex items-center gap-8">
          <button className="btn btn-ghost" onClick={onCartOpen} style={{ position: 'relative' }}>
            <Icon name="cart" />
            {cartCount > 0 && (
              <span style={{ position: 'absolute', top: 2, right: 2, background: 'var(--accent)', color: '#000', borderRadius: '50%', width: 18, height: 18, fontSize: 11, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {cartCount}
              </span>
            )}
          </button>
          {user ? (
            <div style={{ position: 'relative' }}>
              <button className="btn btn-outline btn-sm" onClick={() => setMenuOpen(!menuOpen)} style={{ gap: 8 }}>
                <Icon name="user" size={15} />
                {user.name.split(' ')[0]}
              </button>
              {menuOpen && (
                <div style={{ position: 'absolute', right: 0, top: 'calc(100% + 8px)', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10, padding: 8, minWidth: 160, zIndex: 200 }}>
                  {user.role === 'admin' && (
                    <button className="btn btn-ghost" style={{ width: '100%', justifyContent: 'flex-start' }}
                      onClick={() => { setPage('admin'); setMenuOpen(false); }}>
                      <Icon name="shield" size={15} /> Admin Panel
                    </button>
                  )}
                  <button className="btn btn-ghost" style={{ width: '100%', justifyContent: 'flex-start' }}
                    onClick={() => { setPage('orders'); setMenuOpen(false); }}>
                    <Icon name="package" size={15} /> My Orders
                  </button>
                  <hr style={{ border: 'none', borderTop: '1px solid var(--border)', margin: '6px 0' }} />
                  <button className="btn btn-ghost" style={{ width: '100%', justifyContent: 'flex-start', color: 'var(--danger)' }}
                    onClick={() => { logout(); setMenuOpen(false); }}>
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button className="btn btn-primary btn-sm" onClick={() => setPage('auth')}>Sign In</button>
          )}
        </div>
      </div>
    </nav>
  );
}

function SearchBar() {
  const { setPage, setSearch } = useApp();
  const [q, setQ] = useState('');
  const handleSearch = (e) => {
    e.preventDefault();
    setSearch(q);
    setPage('shop');
  };
  return (
    <form onSubmit={handleSearch} style={{ display: 'flex', width: '100%', position: 'relative' }}>
      <input className="input" placeholder="Search products…" value={q} onChange={e => setQ(e.target.value)}
        style={{ paddingRight: 40 }} />
      <button type="submit" style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--text2)', cursor: 'pointer' }}>
        <Icon name="search" size={17} />
      </button>
    </form>
  );
}

// ─── CART DRAWER ─────────────────────────────────────────────────────────────
function CartDrawer({ open, onClose }) {
  const { cart, updateQty, removeFromCart, clearCart, setPage, user } = useApp();
  const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const shipping = subtotal > 50 ? 0 : 9.99;
  const tax = subtotal * 0.08;
  const total = subtotal + shipping + tax;

  const handleCheckout = () => {
    if (!user) { toast('Please sign in to checkout', 'info'); setPage('auth'); onClose(); return; }
    setPage('checkout');
    onClose();
  };

  return (
    <>
      {open && <div className="cart-drawer-overlay" onClick={onClose} />}
      <div className={`cart-drawer ${open ? 'open' : ''}`}>
        <div className="flex items-center justify-between p-20" style={{ borderBottom: '1px solid var(--border)' }}>
          <h2 style={{ fontSize: 20, fontFamily: 'Playfair Display, serif' }}>Shopping Cart</h2>
          <button className="btn btn-ghost" onClick={onClose}><Icon name="close" /></button>
        </div>
        {cart.length === 0 ? (
          <div className="empty-state">
            <div className="icon">🛒</div>
            <p>Your cart is empty</p>
            <button className="btn btn-primary mt-16" onClick={onClose}>Continue Shopping</button>
          </div>
        ) : (
          <>
            <div style={{ flex: 1, overflowY: 'auto', padding: 20, display: 'flex', flexDirection: 'column', gap: 16 }}>
              {cart.map(item => (
                <div key={item._id} className="flex gap-12">
                  <img src={item.image} alt={item.name} style={{ width: 72, height: 72, objectFit: 'cover', borderRadius: 8, background: 'var(--surface2)' }} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 4 }}>{item.name}</div>
                    <div style={{ color: 'var(--accent)', fontWeight: 700, marginBottom: 8 }}>${item.price.toFixed(2)}</div>
                    <div className="flex items-center gap-8">
                      <button className="btn btn-ghost btn-sm" onClick={() => updateQty(item._id, item.qty - 1)}><Icon name="minus" size={14} /></button>
                      <span style={{ width: 24, textAlign: 'center', fontWeight: 600 }}>{item.qty}</span>
                      <button className="btn btn-ghost btn-sm" onClick={() => updateQty(item._id, item.qty + 1)}><Icon name="plus" size={14} /></button>
                      <button className="btn btn-ghost btn-sm" style={{ marginLeft: 'auto', color: 'var(--danger)' }} onClick={() => removeFromCart(item._id)}>
                        <Icon name="trash" size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div style={{ padding: 20, borderTop: '1px solid var(--border)' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 16, fontSize: 14 }}>
                <div className="flex justify-between"><span className="text-muted">Subtotal</span><span>${subtotal.toFixed(2)}</span></div>
                <div className="flex justify-between"><span className="text-muted">Shipping</span><span>{shipping === 0 ? <span className="text-success">Free</span> : `$${shipping.toFixed(2)}`}</span></div>
                <div className="flex justify-between"><span className="text-muted">Tax (8%)</span><span>${tax.toFixed(2)}</span></div>
                <hr style={{ border: 'none', borderTop: '1px solid var(--border)', margin: '4px 0' }} />
                <div className="flex justify-between font-bold" style={{ fontSize: 16 }}><span>Total</span><span className="text-accent">${total.toFixed(2)}</span></div>
              </div>
              {subtotal < 50 && <div style={{ fontSize: 12, color: 'var(--accent)', marginBottom: 12, textAlign: 'center' }}>Add ${(50 - subtotal).toFixed(2)} more for free shipping!</div>}
              <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} onClick={handleCheckout}>
                Checkout <Icon name="arrow" size={16} />
              </button>
              <button className="btn btn-ghost btn-sm" style={{ width: '100%', justifyContent: 'center', marginTop: 8 }} onClick={clearCart}>Clear Cart</button>
            </div>
          </>
        )}
      </div>
    </>
  );
}

// ─── HOME PAGE ───────────────────────────────────────────────────────────────
function HomePage() {
  const { setPage, setCategory } = useApp();
  const categories = [
    { name: 'Electronics', icon: '⚡', color: '#70a1ff' },
    { name: 'Clothing', icon: '👕', color: '#fd9644' },
    { name: 'Books', icon: '📚', color: '#a29bfe' },
    { name: 'Home', icon: '🏡', color: '#55efc4' },
    { name: 'Sports', icon: '⚽', color: '#2ed573' },
    { name: 'Toys', icon: '🎮', color: '#ff6b81' },
  ];
  return (
    <div className="fade-in">
      <div className="hero">
        <div style={{ maxWidth: 560 }}>
          <div className="badge badge-warning mb-8" style={{ marginBottom: 16 }}>✦ New Season Collection</div>
          <h1 style={{ fontSize: 48, lineHeight: 1.1, marginBottom: 20 }}>Discover <span className="text-accent">Premium</span> Products</h1>
          <p style={{ color: 'var(--text2)', fontSize: 18, marginBottom: 32, lineHeight: 1.6 }}>
            Curated selection of the world's finest products. Free shipping on orders over $50.
          </p>
          <div className="flex gap-12">
            <button className="btn btn-primary btn-lg" onClick={() => setPage('shop')}>
              Shop Now <Icon name="arrow" />
            </button>
          </div>
        </div>
      </div>
      <div className="mb-24">
        <h2 className="section-title">Shop by Category</h2>
        <p className="section-sub">Browse our curated collection</p>
        <div className="grid-3 grid">
          {categories.map(cat => (
            <div key={cat.name} className="card" style={{ padding: 24, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 16 }}
              onClick={() => { setCategory(cat.name); setPage('shop'); }}>
              <span style={{ fontSize: 32 }}>{cat.icon}</span>
              <div>
                <div style={{ fontWeight: 600, fontSize: 16 }}>{cat.name}</div>
                <div style={{ color: cat.color, fontSize: 13 }}>Browse →</div>
              </div>
            </div>
          ))}
        </div>
      </div>
      <FeaturedProducts />
    </div>
  );
}

function FeaturedProducts() {
  const [products, setProducts] = useState([]);
  const { addToCart, setPage, setProductId } = useApp();

  useEffect(() => {
    api('/products?limit=8&sort=rating').then(d => setProducts(d.products)).catch(() => {});
  }, []);

  return (
    <div>
      <h2 className="section-title">Featured Products</h2>
      <p className="section-sub">Handpicked favorites</p>
      <div className="grid-4 grid">
        {products.map(p => <ProductCard key={p._id} product={p} />)}
      </div>
    </div>
  );
}

// ─── PRODUCT CARD ─────────────────────────────────────────────────────────────
function ProductCard({ product }) {
  const { addToCart, setPage, setProductId } = useApp();
  const handleView = () => { setProductId(product._id); setPage('product'); };
  return (
    <div className="card product-card">
      <div className="img-wrap" onClick={handleView}>
        <img src={product.image || 'https://via.placeholder.com/400'} alt={product.name} loading="lazy" />
      </div>
      <div className="info">
        <div style={{ fontSize: 11, color: 'var(--text2)', marginBottom: 4, textTransform: 'uppercase', letterSpacing: 0.6 }}>{product.category}</div>
        <div style={{ fontWeight: 600, fontSize: 15, marginBottom: 6, cursor: 'pointer' }} onClick={handleView}>{product.name}</div>
        <div className="flex items-center gap-8" style={{ marginBottom: 12 }}>
          <Stars rating={product.rating} />
          <span style={{ fontSize: 12, color: 'var(--text2)' }}>({product.numReviews})</span>
        </div>
        <div className="flex items-center justify-between">
          <span style={{ fontSize: 18, fontWeight: 700, color: 'var(--accent)' }}>${product.price.toFixed(2)}</span>
          <button className="btn btn-primary btn-sm" onClick={() => addToCart(product)} disabled={product.stock === 0}>
            {product.stock === 0 ? 'Out of Stock' : <><Icon name="plus" size={14} /> Add</>}
          </button>
        </div>
        {product.stock < 10 && product.stock > 0 && (
          <div style={{ fontSize: 12, color: 'var(--danger)', marginTop: 6 }}>Only {product.stock} left!</div>
        )}
      </div>
    </div>
  );
}

// ─── SHOP PAGE ───────────────────────────────────────────────────────────────
function ShopPage() {
  const { search, category: initCategory } = useApp();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [category, setCategory] = useState(initCategory || '');
  const [sort, setSort] = useState('newest');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');

  const categories = ['Electronics', 'Clothing', 'Books', 'Home', 'Sports', 'Toys', 'Other'];

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 12, sort });
      if (search) params.set('search', search);
      if (category) params.set('category', category);
      if (minPrice) params.set('minPrice', minPrice);
      if (maxPrice) params.set('maxPrice', maxPrice);
      const data = await api(`/products?${params}`);
      setProducts(data.products);
      setTotal(data.total);
    } catch(e) { toast('Failed to load products', 'error'); }
    setLoading(false);
  }, [page, sort, search, category, minPrice, maxPrice]);

  useEffect(() => { load(); }, [load]);

  return (
    <div className="fade-in">
      <div style={{ display: 'flex', gap: 24 }}>
        <div className="filter-sidebar" style={{ width: 220, flexShrink: 0 }}>
          <div className="filter-group">
            <h4>Category</h4>
            <div className={`filter-option ${!category ? 'active' : ''}`} onClick={() => setCategory('')}>All Categories</div>
            {categories.map(c => (
              <div key={c} className={`filter-option ${category === c ? 'active' : ''}`} onClick={() => setCategory(c)}>{c}</div>
            ))}
          </div>
          <div className="filter-group">
            <h4>Price Range</h4>
            <input className="input mb-8" placeholder="Min $" value={minPrice} onChange={e => setMinPrice(e.target.value)} type="number" />
            <input className="input" placeholder="Max $" value={maxPrice} onChange={e => setMaxPrice(e.target.value)} type="number" />
          </div>
        </div>
        <div style={{ flex: 1 }}>
          <div className="flex items-center justify-between mb-16">
            <div>
              <h2 style={{ fontSize: 22, fontFamily: 'Playfair Display', fontWeight: 700 }}>
                {category || (search ? `Results for "${search}"` : 'All Products')}
              </h2>
              <div style={{ color: 'var(--text2)', fontSize: 13 }}>{total} products found</div>
            </div>
            <select className="select" style={{ width: 180 }} value={sort} onChange={e => setSort(e.target.value)}>
              <option value="newest">Newest</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Top Rated</option>
            </select>
          </div>
          {loading ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: 80 }}><div className="spinner" /></div>
          ) : products.length === 0 ? (
            <div className="empty-state"><div className="icon">🔍</div><p>No products found</p></div>
          ) : (
            <div className="grid-4 grid">
              {products.map(p => <ProductCard key={p._id} product={p} />)}
            </div>
          )}
          {total > 12 && (
            <div className="flex items-center justify-between mt-24">
              <button className="btn btn-outline" disabled={page === 1} onClick={() => setPage(p => p - 1)}>← Previous</button>
              <span style={{ color: 'var(--text2)', fontSize: 14 }}>Page {page} of {Math.ceil(total / 12)}</span>
              <button className="btn btn-outline" disabled={page >= Math.ceil(total / 12)} onClick={() => setPage(p => p + 1)}>Next →</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── PRODUCT DETAIL PAGE ─────────────────────────────────────────────────────
function ProductDetailPage() {
  const { productId, addToCart, user } = useApp();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);
  const [review, setReview] = useState({ rating: 5, comment: '' });

  useEffect(() => {
    if (!productId) return;
    setLoading(true);
    api(`/products/${productId}`).then(setProduct).catch(() => {}).finally(() => setLoading(false));
  }, [productId]);

  const handleAddReview = async () => {
    try {
      await api(`/products/${productId}/reviews`, { method: 'POST', body: review });
      toast('Review submitted!');
      const updated = await api(`/products/${productId}`);
      setProduct(updated);
    } catch(e) { toast(e.message, 'error'); }
  };

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: 80 }}><div className="spinner" /></div>;
  if (!product) return <div className="empty-state"><p>Product not found</p></div>;

  return (
    <div className="fade-in">
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 48, marginBottom: 48 }}>
        <div>
          <img src={product.image || 'https://via.placeholder.com/600'} alt={product.name}
            style={{ width: '100%', borderRadius: 16, objectFit: 'cover', aspectRatio: '1', background: 'var(--surface2)' }} />
        </div>
        <div>
          <div style={{ color: 'var(--text2)', fontSize: 13, marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.6 }}>{product.category} • {product.brand}</div>
          <h1 style={{ fontSize: 32, marginBottom: 16 }}>{product.name}</h1>
          <div className="flex items-center gap-12 mb-16">
            <Stars rating={product.rating} size={18} />
            <span style={{ color: 'var(--text2)' }}>{product.numReviews} reviews</span>
          </div>
          <div style={{ fontSize: 36, fontWeight: 700, color: 'var(--accent)', marginBottom: 20 }}>${product.price.toFixed(2)}</div>
          <p style={{ color: 'var(--text2)', lineHeight: 1.8, marginBottom: 24 }}>{product.description}</p>
          <div style={{ marginBottom: 20 }}>
            <span className={`badge ${product.stock > 0 ? 'badge-success' : 'badge-danger'}`}>
              {product.stock > 0 ? `✓ In Stock (${product.stock})` : '✗ Out of Stock'}
            </span>
          </div>
          {product.stock > 0 && (
            <div className="flex items-center gap-12 mb-20">
              <div className="flex items-center gap-8" style={{ background: 'var(--surface2)', borderRadius: 8, padding: '4px 12px' }}>
                <button className="btn btn-ghost" onClick={() => setQty(q => Math.max(1, q - 1))}><Icon name="minus" size={16} /></button>
                <span style={{ width: 28, textAlign: 'center', fontWeight: 600 }}>{qty}</span>
                <button className="btn btn-ghost" onClick={() => setQty(q => Math.min(product.stock, q + 1))}><Icon name="plus" size={16} /></button>
              </div>
              <button className="btn btn-primary btn-lg" style={{ flex: 1, justifyContent: 'center' }}
                onClick={() => { for(let i=0;i<qty;i++) addToCart(product); toast(`Added ${qty} × ${product.name} to cart`); }}>
                <Icon name="cart" /> Add to Cart
              </button>
            </div>
          )}
          <div style={{ background: 'var(--surface2)', borderRadius: 10, padding: 16, fontSize: 13, color: 'var(--text2)' }}>
            <div className="flex items-center gap-8 mb-8"><Icon name="truck" size={16} /> Free shipping on orders over $50</div>
            <div className="flex items-center gap-8"><Icon name="shield" size={16} /> 30-day return policy</div>
          </div>
        </div>
      </div>

      <div className="card p-24">
        <h2 style={{ fontSize: 22, marginBottom: 20 }}>Customer Reviews</h2>
        {product.reviews.length === 0 ? (
          <p style={{ color: 'var(--text2)' }}>No reviews yet. Be the first!</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginBottom: 24 }}>
            {product.reviews.map((r, i) => (
              <div key={i} style={{ padding: 16, background: 'var(--surface2)', borderRadius: 10 }}>
                <div className="flex items-center gap-12 mb-8">
                  <div style={{ fontWeight: 600 }}>{r.name}</div>
                  <Stars rating={r.rating} />
                  <span style={{ fontSize: 12, color: 'var(--text2)', marginLeft: 'auto' }}>{new Date(r.createdAt).toLocaleDateString()}</span>
                </div>
                <p style={{ color: 'var(--text2)', fontSize: 14 }}>{r.comment}</p>
              </div>
            ))}
          </div>
        )}
        {user && (
          <div style={{ borderTop: '1px solid var(--border)', paddingTop: 20 }}>
            <h3 style={{ fontSize: 16, marginBottom: 16 }}>Write a Review</h3>
            <div className="mb-16">
              <label className="label">Rating</label>
              <select className="select" value={review.rating} onChange={e => setReview(r => ({...r, rating: Number(e.target.value)}))}>
                {[5,4,3,2,1].map(n => <option key={n} value={n}>{n} Stars</option>)}
              </select>
            </div>
            <div className="mb-16">
              <label className="label">Comment</label>
              <textarea className="input" rows={3} placeholder="Share your experience…"
                value={review.comment} onChange={e => setReview(r => ({...r, comment: e.target.value}))} />
            </div>
            <button className="btn btn-primary" onClick={handleAddReview}>Submit Review</button>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── AUTH PAGE ───────────────────────────────────────────────────────────────
function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'user' });
  const [loading, setLoading] = useState(false);
  const { login, setPage } = useApp();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const endpoint = isLogin ? '/auth/login' : '/auth/register';
      const body = isLogin ? { email: form.email, password: form.password } : form;
      const data = await api(endpoint, { method: 'POST', body });
      login(data.user, data.token);
      toast(`Welcome, ${data.user.name}!`);
      setPage('home');
    } catch(e) { toast(e.message, 'error'); }
    setLoading(false);
  };

  return (
    <div className="fade-in" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '70vh' }}>
      <div style={{ width: '100%', maxWidth: 420 }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div className="logo" style={{ fontSize: 32, display: 'block', marginBottom: 8 }}>✦ LUXE</div>
          <h1 style={{ fontSize: 26 }}>{isLogin ? 'Welcome Back' : 'Create Account'}</h1>
          <p style={{ color: 'var(--text2)', marginTop: 8 }}>{isLogin ? 'Sign in to your account' : 'Join our community today'}</p>
        </div>
        <div className="card p-24">
          <form onSubmit={handleSubmit}>
            {!isLogin && (
              <div className="mb-16">
                <label className="label">Full Name</label>
                <input className="input" placeholder="John Doe" value={form.name} onChange={e => setForm(f => ({...f, name: e.target.value}))} required />
              </div>
            )}
            <div className="mb-16">
              <label className="label">Email</label>
              <input className="input" type="email" placeholder="you@example.com" value={form.email} onChange={e => setForm(f => ({...f, email: e.target.value}))} required />
            </div>
            <div className="mb-16">
              <label className="label">Password</label>
              <input className="input" type="password" placeholder="••••••••" value={form.password} onChange={e => setForm(f => ({...f, password: e.target.value}))} required />
            </div>
            {!isLogin && (
              <div className="mb-16">
                <label className="label">Account Type</label>
                <select className="select" value={form.role} onChange={e => setForm(f => ({...f, role: e.target.value}))}>
                  <option value="user">Customer</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
            )}
            <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '12px' }} disabled={loading}>
              {loading ? 'Loading…' : isLogin ? 'Sign In' : 'Create Account'}
            </button>
          </form>
          <div style={{ textAlign: 'center', marginTop: 16, fontSize: 14, color: 'var(--text2)' }}>
            {isLogin ? "Don't have an account? " : "Already have an account? "}
            <button style={{ color: 'var(--accent)', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600 }}
              onClick={() => setIsLogin(!isLogin)}>
              {isLogin ? 'Sign Up' : 'Sign In'}
            </button>
          </div>
          <div style={{ marginTop: 20, padding: 12, background: 'var(--surface2)', borderRadius: 8, fontSize: 12, color: 'var(--text2)' }}>
            <div style={{ fontWeight: 600, marginBottom: 4 }}>Demo Accounts (after seeding):</div>
            <div>Admin: admin@shop.com / admin123</div>
            <div>User: john@example.com / user123</div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── CHECKOUT PAGE ────────────────────────────────────────────────────────────
function CheckoutPage() {
  const { cart, clearCart, setPage, user } = useApp();
  const [loading, setLoading] = useState(false);
  const [address, setAddress] = useState({ street: '', city: '', state: '', zip: '', country: 'US' });
  const [paymentMethod, setPaymentMethod] = useState('Credit Card');
  const [orderId, setOrderId] = useState(null);

  const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const shipping = subtotal > 50 ? 0 : 9.99;
  const tax = subtotal * 0.08;
  const total = subtotal + shipping + tax;

  const handleOrder = async () => {
    if (!address.street || !address.city || !address.state || !address.zip) {
      toast('Please fill in all address fields', 'error'); return;
    }
    setLoading(true);
    try {
      const order = await api('/orders', {
        method: 'POST',
        body: {
          items: cart.map(i => ({ product: i._id, quantity: i.qty })),
          shippingAddress: address,
          paymentMethod
        }
      });
      clearCart();
      setOrderId(order._id);
      toast('Order placed successfully!');
    } catch(e) { toast(e.message, 'error'); }
    setLoading(false);
  };

  if (orderId) {
    return (
      <div className="fade-in" style={{ textAlign: 'center', padding: '60px 24px' }}>
        <div style={{ fontSize: 80, marginBottom: 24 }}>🎉</div>
        <h1 style={{ fontSize: 32, marginBottom: 12 }}>Order Confirmed!</h1>
        <p style={{ color: 'var(--text2)', marginBottom: 32 }}>Your order has been placed. You'll receive a confirmation soon.</p>
        <div className="flex gap-12" style={{ justifyContent: 'center' }}>
          <button className="btn btn-primary" onClick={() => setPage('orders')}>Track Orders</button>
          <button className="btn btn-outline" onClick={() => setPage('shop')}>Continue Shopping</button>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="empty-state">
        <div className="icon">🛒</div>
        <p>Your cart is empty</p>
        <button className="btn btn-primary mt-16" onClick={() => setPage('shop')}>Start Shopping</button>
      </div>
    );
  }

  return (
    <div className="fade-in">
      <h1 className="section-title mb-24">Checkout</h1>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: 32 }}>
        <div>
          <div className="card p-24 mb-16">
            <h2 style={{ fontSize: 18, marginBottom: 20 }}>Shipping Address</h2>
            <div className="grid-2 grid mb-16">
              <div>
                <label className="label">Street Address</label>
                <input className="input" placeholder="123 Main St" value={address.street} onChange={e => setAddress(a => ({...a, street: e.target.value}))} />
              </div>
              <div>
                <label className="label">City</label>
                <input className="input" placeholder="New York" value={address.city} onChange={e => setAddress(a => ({...a, city: e.target.value}))} />
              </div>
              <div>
                <label className="label">State</label>
                <input className="input" placeholder="NY" value={address.state} onChange={e => setAddress(a => ({...a, state: e.target.value}))} />
              </div>
              <div>
                <label className="label">ZIP Code</label>
                <input className="input" placeholder="10001" value={address.zip} onChange={e => setAddress(a => ({...a, zip: e.target.value}))} />
              </div>
            </div>
          </div>
          <div className="card p-24">
            <h2 style={{ fontSize: 18, marginBottom: 20 }}>Payment Method</h2>
            {['Credit Card', 'PayPal', 'Apple Pay', 'Bank Transfer'].map(m => (
              <label key={m} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', borderRadius: 8, cursor: 'pointer', marginBottom: 8, background: paymentMethod === m ? 'rgba(232,197,71,0.08)' : 'var(--surface2)', border: `1px solid ${paymentMethod === m ? 'var(--accent)' : 'transparent'}` }}>
                <input type="radio" name="payment" value={m} checked={paymentMethod === m} onChange={() => setPaymentMethod(m)} style={{ accentColor: 'var(--accent)' }} />
                {m}
              </label>
            ))}
          </div>
        </div>
        <div>
          <div className="card p-20" style={{ position: 'sticky', top: 88 }}>
            <h3 style={{ fontSize: 18, marginBottom: 16 }}>Order Summary</h3>
            <div style={{ marginBottom: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
              {cart.map(item => (
                <div key={item._id} className="flex items-center gap-12">
                  <img src={item.image} alt={item.name} style={{ width: 48, height: 48, objectFit: 'cover', borderRadius: 6 }} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 500 }}>{item.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--text2)' }}>×{item.qty}</div>
                  </div>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>${(item.price * item.qty).toFixed(2)}</div>
                </div>
              ))}
            </div>
            <hr style={{ border: 'none', borderTop: '1px solid var(--border)', margin: '12px 0' }} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 14, marginBottom: 16 }}>
              <div className="flex justify-between"><span className="text-muted">Subtotal</span><span>${subtotal.toFixed(2)}</span></div>
              <div className="flex justify-between"><span className="text-muted">Shipping</span><span>{shipping === 0 ? <span className="text-success">Free</span> : `$${shipping.toFixed(2)}`}</span></div>
              <div className="flex justify-between"><span className="text-muted">Tax</span><span>${tax.toFixed(2)}</span></div>
              <hr style={{ border: 'none', borderTop: '1px solid var(--border)' }} />
              <div className="flex justify-between font-bold" style={{ fontSize: 16 }}>
                <span>Total</span><span className="text-accent">${total.toFixed(2)}</span>
              </div>
            </div>
            <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: 14 }} onClick={handleOrder} disabled={loading}>
              {loading ? 'Placing Order…' : 'Place Order'} {!loading && <Icon name="check" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── MY ORDERS PAGE ──────────────────────────────────────────────────────────
function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const { user, setPage } = useApp();

  useEffect(() => {
    if (!user) { setPage('auth'); return; }
    api('/orders/my').then(setOrders).catch(() => {}).finally(() => setLoading(false));
  }, [user]);

  const handleCancel = async (id) => {
    try {
      await api(`/orders/${id}/cancel`, { method: 'PUT' });
      toast('Order cancelled');
      const data = await api('/orders/my');
      setOrders(data);
    } catch(e) { toast(e.message, 'error'); }
  };

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: 80 }}><div className="spinner" /></div>;

  return (
    <div className="fade-in">
      <h1 className="section-title mb-24">My Orders</h1>
      {orders.length === 0 ? (
        <div className="empty-state">
          <div className="icon">📦</div>
          <p>No orders yet</p>
          <button className="btn btn-primary mt-16" onClick={() => setPage('shop')}>Start Shopping</button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {orders.map(order => (
            <div key={order._id} className="card p-20">
              <div className="flex items-center justify-between mb-16">
                <div>
                  <div style={{ fontWeight: 700, fontSize: 16 }}>#{order._id.slice(-8).toUpperCase()}</div>
                  <div style={{ color: 'var(--text2)', fontSize: 13 }}>{new Date(order.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</div>
                </div>
                <div className="flex items-center gap-12">
                  <StatusBadge status={order.orderStatus} />
                  <span style={{ fontWeight: 700, color: 'var(--accent)' }}>${order.total.toFixed(2)}</span>
                </div>
              </div>
              <div className="flex gap-12 mb-16" style={{ overflowX: 'auto' }}>
                {order.items.map((item, i) => (
                  <div key={i} style={{ textAlign: 'center', flexShrink: 0 }}>
                    <img src={item.image} alt={item.name} style={{ width: 56, height: 56, objectFit: 'cover', borderRadius: 8 }} />
                    <div style={{ fontSize: 11, color: 'var(--text2)', marginTop: 4, maxWidth: 60, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      ×{item.quantity}
                    </div>
                  </div>
                ))}
              </div>
              {order.trackingNumber && (
                <div style={{ fontSize: 13, color: 'var(--info)', marginBottom: 12 }}>
                  <Icon name="truck" size={14} /> Tracking: {order.trackingNumber}
                </div>
              )}
              <div className="flex gap-8">
                <button className="btn btn-outline btn-sm" onClick={() => setSelected(order)}>View Details</button>
                {['pending', 'confirmed'].includes(order.orderStatus) && (
                  <button className="btn btn-danger btn-sm" onClick={() => handleCancel(order._id)}>Cancel Order</button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
      {selected && <OrderDetailModal order={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}

function OrderDetailModal({ order, onClose }) {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal modal-lg" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between p-20" style={{ borderBottom: '1px solid var(--border)' }}>
          <h2 style={{ fontSize: 20, fontFamily: 'Playfair Display, serif' }}>Order #{order._id.slice(-8).toUpperCase()}</h2>
          <button className="btn btn-ghost" onClick={onClose}><Icon name="close" /></button>
        </div>
        <div className="p-20">
          <div className="grid-2 grid mb-20">
            <div>
              <div className="label mb-8">Status</div>
              <StatusBadge status={order.orderStatus} />
            </div>
            <div>
              <div className="label mb-8">Payment</div>
              <StatusBadge status={order.paymentStatus} />
            </div>
            <div>
              <div className="label">Order Date</div>
              <div>{new Date(order.createdAt).toLocaleDateString()}</div>
            </div>
            <div>
              <div className="label">Payment Method</div>
              <div>{order.paymentMethod}</div>
            </div>
          </div>
          <div style={{ marginBottom: 20 }}>
            <div className="label mb-8">Shipping Address</div>
            <div style={{ background: 'var(--surface2)', padding: 12, borderRadius: 8, fontSize: 14, color: 'var(--text2)' }}>
              {order.shippingAddress.street}, {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.zip}
            </div>
          </div>
          <div className="label mb-8">Items</div>
          <table className="table mb-16">
            <thead><tr><th>Product</th><th>Price</th><th>Qty</th><th>Total</th></tr></thead>
            <tbody>
              {order.items.map((item, i) => (
                <tr key={i}>
                  <td>{item.name}</td>
                  <td>${item.price.toFixed(2)}</td>
                  <td>{item.quantity}</td>
                  <td>${(item.price * item.quantity).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div style={{ textAlign: 'right', fontSize: 14, display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div className="flex justify-between"><span className="text-muted">Subtotal</span><span>${order.subtotal.toFixed(2)}</span></div>
            <div className="flex justify-between"><span className="text-muted">Shipping</span><span>${order.shippingCost.toFixed(2)}</span></div>
            <div className="flex justify-between"><span className="text-muted">Tax</span><span>${order.tax.toFixed(2)}</span></div>
            <div className="flex justify-between font-bold" style={{ fontSize: 16 }}><span>Total</span><span className="text-accent">${order.total.toFixed(2)}</span></div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── ADMIN PANEL ─────────────────────────────────────────────────────────────
function AdminPanel() {
  const { user, setPage } = useApp();
  const [tab, setTab] = useState('dashboard');

  if (!user || user.role !== 'admin') {
    return <div className="empty-state"><div className="icon">🔒</div><p>Admin access required</p><button className="btn btn-primary mt-16" onClick={() => setPage('auth')}>Sign In as Admin</button></div>;
  }

  return (
    <div className="fade-in">
      <div className="flex items-center gap-12 mb-24">
        <Icon name="shield" size={24} />
        <h1 style={{ fontSize: 28, fontFamily: 'Playfair Display, serif' }}>Admin Panel</h1>
      </div>
      <div className="tabs">
        {[['dashboard', 'Dashboard'], ['products', 'Products'], ['orders', 'Orders'], ['users', 'Users']].map(([id, label]) => (
          <button key={id} className={`tab ${tab === id ? 'active' : ''}`} onClick={() => setTab(id)}>{label}</button>
        ))}
      </div>
      {tab === 'dashboard' && <AdminDashboard />}
      {tab === 'products' && <AdminProducts />}
      {tab === 'orders' && <AdminOrders />}
      {tab === 'users' && <AdminUsers />}
    </div>
  );
}

function AdminDashboard() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    api('/orders/admin/stats').then(setStats).catch(() => {});
  }, []);

  if (!stats) return <div style={{ display: 'flex', justifyContent: 'center', padding: 40 }}><div className="spinner" /></div>;

  return (
    <div>
      <div className="grid-4 grid mb-24">
        {[
          { label: 'Total Orders', value: stats.totalOrders, icon: 'package', color: 'var(--info)' },
          { label: 'Total Revenue', value: `$${stats.totalRevenue.toFixed(2)}`, icon: 'tag', color: 'var(--accent)' },
          { label: 'Pending Orders', value: stats.pendingOrders, icon: 'truck', color: 'var(--danger)' },
          { label: 'Total Users', value: stats.totalUsers, icon: 'users', color: 'var(--success)' },
        ].map(s => (
          <div key={s.label} className="stat-card">
            <div style={{ color: s.color, marginBottom: 12 }}><Icon name={s.icon} size={28} /></div>
            <div className="stat-value">{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const emptyForm = { name: '', description: '', price: '', category: 'Electronics', brand: '', stock: '', image: '' };
  const [form, setForm] = useState(emptyForm);

  const load = () => api('/products?limit=100').then(d => setProducts(d.products)).catch(() => {}).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const handleSave = async () => {
    try {
      if (editing) {
        await api(`/products/${editing._id}`, { method: 'PUT', body: form });
        toast('Product updated');
      } else {
        await api('/products', { method: 'POST', body: form });
        toast('Product created');
      }
      setShowForm(false); setEditing(null); setForm(emptyForm); load();
    } catch(e) { toast(e.message, 'error'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this product?')) return;
    try { await api(`/products/${id}`, { method: 'DELETE' }); toast('Product deleted'); load(); }
    catch(e) { toast(e.message, 'error'); }
  };

  const handleEdit = (p) => {
    setEditing(p);
    setForm({ name: p.name, description: p.description, price: p.price, category: p.category, brand: p.brand, stock: p.stock, image: p.image });
    setShowForm(true);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-16">
        <h2 style={{ fontSize: 20 }}>Products ({products.length})</h2>
        <button className="btn btn-primary" onClick={() => { setEditing(null); setForm(emptyForm); setShowForm(true); }}>
          <Icon name="plus" /> Add Product
        </button>
      </div>
      {loading ? <div style={{ display: 'flex', justifyContent: 'center', padding: 40 }}><div className="spinner" /></div> : (
        <div className="card" style={{ overflow: 'hidden' }}>
          <table className="table">
            <thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Rating</th><th>Actions</th></tr></thead>
            <tbody>
              {products.map(p => (
                <tr key={p._id}>
                  <td>
                    <div className="flex items-center gap-12">
                      <img src={p.image} alt="" style={{ width: 40, height: 40, objectFit: 'cover', borderRadius: 6 }} />
                      <span style={{ fontWeight: 500 }}>{p.name}</span>
                    </div>
                  </td>
                  <td><span className="badge badge-default">{p.category}</span></td>
                  <td style={{ color: 'var(--accent)', fontWeight: 600 }}>${p.price.toFixed(2)}</td>
                  <td><span className={p.stock < 10 ? 'text-danger' : 'text-success'}>{p.stock}</span></td>
                  <td><div className="flex items-center gap-6"><Stars rating={p.rating} size={12} /><span style={{ fontSize: 12, color: 'var(--text2)' }}>({p.numReviews})</span></div></td>
                  <td>
                    <div className="flex gap-8">
                      <button className="btn btn-ghost btn-sm" onClick={() => handleEdit(p)}><Icon name="edit" size={15} /></button>
                      <button className="btn btn-ghost btn-sm" style={{ color: 'var(--danger)' }} onClick={() => handleDelete(p._id)}><Icon name="trash" size={15} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal modal-lg" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between p-20" style={{ borderBottom: '1px solid var(--border)' }}>
              <h2 style={{ fontSize: 20 }}>{editing ? 'Edit Product' : 'New Product'}</h2>
              <button className="btn btn-ghost" onClick={() => setShowForm(false)}><Icon name="close" /></button>
            </div>
            <div className="p-20 grid-2 grid">
              {[['name', 'Product Name', 'text'], ['brand', 'Brand', 'text'], ['price', 'Price ($)', 'number'], ['stock', 'Stock', 'number'], ['image', 'Image URL', 'text']].map(([k, label, type]) => (
                <div key={k} style={k === 'image' ? { gridColumn: '1/-1' } : {}}>
                  <label className="label">{label}</label>
                  <input className="input" type={type} value={form[k]} onChange={e => setForm(f => ({...f, [k]: e.target.value}))} />
                </div>
              ))}
              <div>
                <label className="label">Category</label>
                <select className="select" value={form.category} onChange={e => setForm(f => ({...f, category: e.target.value}))}>
                  {['Electronics', 'Clothing', 'Books', 'Home', 'Sports', 'Toys', 'Other'].map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div style={{ gridColumn: '1/-1' }}>
                <label className="label">Description</label>
                <textarea className="input" rows={3} value={form.description} onChange={e => setForm(f => ({...f, description: e.target.value}))} />
              </div>
            </div>
            <div className="flex gap-12 p-20" style={{ borderTop: '1px solid var(--border)', justifyContent: 'flex-end' }}>
              <button className="btn btn-outline" onClick={() => setShowForm(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSave}>Save Product</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [updating, setUpdating] = useState(null);

  const load = () => {
    const q = filter ? `?status=${filter}` : '';
    api(`/orders${q}`).then(d => setOrders(d.orders)).catch(() => {}).finally(() => setLoading(false));
  };
  useEffect(() => { load(); }, [filter]);

  const updateStatus = async (id, orderStatus, trackingNumber) => {
    try {
      await api(`/orders/${id}/status`, { method: 'PUT', body: { orderStatus, trackingNumber } });
      toast('Order updated'); setUpdating(null); load();
    } catch(e) { toast(e.message, 'error'); }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-16">
        <h2 style={{ fontSize: 20 }}>All Orders</h2>
        <select className="select" style={{ width: 180 }} value={filter} onChange={e => setFilter(e.target.value)}>
          <option value="">All Statuses</option>
          {['pending','confirmed','processing','shipped','delivered','cancelled'].map(s => <option key={s}>{s}</option>)}
        </select>
      </div>
      {loading ? <div style={{ display: 'flex', justifyContent: 'center', padding: 40 }}><div className="spinner" /></div> : (
        <div className="card" style={{ overflow: 'hidden' }}>
          <table className="table">
            <thead><tr><th>Order ID</th><th>Customer</th><th>Date</th><th>Total</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {orders.map(o => (
                <tr key={o._id}>
                  <td style={{ fontWeight: 600, fontFamily: 'monospace' }}>#{o._id.slice(-8).toUpperCase()}</td>
                  <td>
                    <div style={{ fontWeight: 500 }}>{o.user?.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--text2)' }}>{o.user?.email}</div>
                  </td>
                  <td style={{ color: 'var(--text2)', fontSize: 13 }}>{new Date(o.createdAt).toLocaleDateString()}</td>
                  <td style={{ color: 'var(--accent)', fontWeight: 700 }}>${o.total.toFixed(2)}</td>
                  <td><StatusBadge status={o.orderStatus} /></td>
                  <td>
                    <button className="btn btn-outline btn-sm" onClick={() => setUpdating(o)}>Update</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {updating && <UpdateOrderModal order={updating} onClose={() => setUpdating(null)} onSave={updateStatus} />}
    </div>
  );
}

function UpdateOrderModal({ order, onClose, onSave }) {
  const [status, setStatus] = useState(order.orderStatus);
  const [tracking, setTracking] = useState(order.trackingNumber || '');
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between p-20" style={{ borderBottom: '1px solid var(--border)' }}>
          <h2 style={{ fontSize: 20 }}>Update Order #{order._id.slice(-8).toUpperCase()}</h2>
          <button className="btn btn-ghost" onClick={onClose}><Icon name="close" /></button>
        </div>
        <div className="p-20">
          <div className="mb-16">
            <label className="label">Order Status</label>
            <select className="select" value={status} onChange={e => setStatus(e.target.value)}>
              {['pending','confirmed','processing','shipped','delivered','cancelled'].map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div className="mb-20">
            <label className="label">Tracking Number (optional)</label>
            <input className="input" value={tracking} onChange={e => setTracking(e.target.value)} placeholder="TRK123456789" />
          </div>
          <div className="flex gap-12 justify-between">
            <button className="btn btn-outline" onClick={onClose}>Cancel</button>
            <button className="btn btn-primary" onClick={() => onSave(order._id, status, tracking)}>Update Order</button>
          </div>
        </div>
      </div>
    </div>
  );
}

function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => api('/users').then(setUsers).catch(() => {}).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const toggleRole = async (user) => {
    try {
      const newRole = user.role === 'admin' ? 'user' : 'admin';
      await api(`/users/${user._id}/role`, { method: 'PUT', body: { role: newRole } });
      toast(`Role updated to ${newRole}`); load();
    } catch(e) { toast(e.message, 'error'); }
  };

  const deleteUser = async (id) => {
    if (!window.confirm('Delete this user?')) return;
    try { await api(`/users/${id}`, { method: 'DELETE' }); toast('User deleted'); load(); }
    catch(e) { toast(e.message, 'error'); }
  };

  return (
    <div>
      <h2 style={{ fontSize: 20, marginBottom: 16 }}>All Users ({users.length})</h2>
      {loading ? <div style={{ display: 'flex', justifyContent: 'center', padding: 40 }}><div className="spinner" /></div> : (
        <div className="card" style={{ overflow: 'hidden' }}>
          <table className="table">
            <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Joined</th><th>Actions</th></tr></thead>
            <tbody>
              {users.map(u => (
                <tr key={u._id}>
                  <td style={{ fontWeight: 500 }}>{u.name}</td>
                  <td style={{ color: 'var(--text2)' }}>{u.email}</td>
                  <td><span className={`badge ${u.role === 'admin' ? 'badge-warning' : 'badge-info'}`}>{u.role}</span></td>
                  <td style={{ color: 'var(--text2)', fontSize: 13 }}>{new Date(u.createdAt).toLocaleDateString()}</td>
                  <td>
                    <div className="flex gap-8">
                      <button className="btn btn-outline btn-sm" onClick={() => toggleRole(u)}>
                        {u.role === 'admin' ? 'Make User' : 'Make Admin'}
                      </button>
                      <button className="btn btn-ghost btn-sm" style={{ color: 'var(--danger)' }} onClick={() => deleteUser(u._id)}>
                        <Icon name="trash" size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ─── APP PROVIDER ─────────────────────────────────────────────────────────────
function AppProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('user')); } catch { return null; }
  });
  const [page, setPageState] = useState('home');
  const [cart, setCart] = useState(() => {
    try { return JSON.parse(localStorage.getItem('cart')) || []; } catch { return []; }
  });
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [productId, setProductId] = useState(null);
  const [cartOpen, setCartOpen] = useState(false);

  useEffect(() => { localStorage.setItem('cart', JSON.stringify(cart)); }, [cart]);

  const setPage = (p) => { setPageState(p); window.scrollTo(0, 0); };

  const login = (userData, token) => {
    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));
    localStorage.setItem('token', token);
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    setPage('home');
    toast('Signed out');
  };

  const addToCart = (product) => {
    setCart(prev => {
      const existing = prev.find(i => i._id === product._id);
      if (existing) return prev.map(i => i._id === product._id ? { ...i, qty: i.qty + 1 } : i);
      return [...prev, { ...product, qty: 1 }];
    });
    toast(`${product.name} added to cart`);
  };

  const updateQty = (id, qty) => {
    if (qty < 1) { removeFromCart(id); return; }
    setCart(prev => prev.map(i => i._id === id ? { ...i, qty } : i));
  };

  const removeFromCart = (id) => setCart(prev => prev.filter(i => i._id !== id));
  const clearCart = () => { setCart([]); toast('Cart cleared'); };

  const cartCount = cart.reduce((s, i) => s + i.qty, 0);

  return (
    <AppContext.Provider value={{ user, login, logout, page, setPage, cart, addToCart, updateQty, removeFromCart, clearCart, cartCount, search, setSearch, category, setCategory, productId, setProductId, cartOpen, setCartOpen }}>
      {children}
    </AppContext.Provider>
  );
}

// ─── ROOT ─────────────────────────────────────────────────────────────────────
export default function App() {
  return (
    <AppProvider>
      <ToastProvider>
        <style>{styles}</style>
        <Main />
      </ToastProvider>
    </AppProvider>
  );
}

function Main() {
  const { page, cartOpen, setCartOpen, cartCount } = useApp();
  return (
    <>
      <Navbar cartCount={cartCount} onCartOpen={() => setCartOpen(true)} />
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
      <div className="page">
        {page === 'home' && <HomePage />}
        {page === 'shop' && <ShopPage />}
        {page === 'product' && <ProductDetailPage />}
        {page === 'auth' && <AuthPage />}
        {page === 'checkout' && <CheckoutPage />}
        {page === 'orders' && <OrdersPage />}
        {page === 'admin' && <AdminPanel />}
      </div>
    </>
  );
}
