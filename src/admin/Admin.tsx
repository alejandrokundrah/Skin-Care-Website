import { useEffect, useState, type FormEvent } from 'react';
import { LayoutDashboard, Package, ShoppingBag, Star, Mail, LogOut, Check, Plus, Pencil, Trash2, Download, ExternalLink, ChevronRight } from 'lucide-react';
import type { Product } from '../data';
import { resetDemo, useStored, type OrderStatus, type Review } from '../store';
import { Shape } from '../Shape';
import './admin.css';

// NOT SECURITY: these ship inside the public JavaScript. Replace with server-side login before real use.
const DEMO = { email: 'admin@aveya.example', password: 'demo1234' };
const SESSION = 'aveya-demo:signed-in';

const views = [
  ['dashboard', 'Dashboard', LayoutDashboard], ['products', 'Products', Package], ['orders', 'Orders', ShoppingBag],
  ['reviews', 'Reviews', Star], ['newsletter', 'Newsletter', Mail],
] as const;

const signedInAlready = () => { try { return sessionStorage.getItem(SESSION) === '1'; } catch { return false; } };

export default function Admin({ path }: { path: string }) {
  const [signedIn, setSignedIn] = useState(signedInAlready);
  const view = views.find(([id]) => path === `#/admin/${id}`)?.[0] ?? 'dashboard';

  useEffect(() => { document.title = 'avéya admin (demo)'; }, []);

  // The welcome screen plays over the dashboard, only right after signing in.
  const [welcome, setWelcome] = useState(false);
  useEffect(() => {
    if (!welcome) return;
    const timer = setTimeout(() => setWelcome(false), 2600); // long enough for the dashboard entrance to finish
    return () => clearTimeout(timer);
  }, [welcome]);

  const sign = (on: boolean) => {
    try { if (on) sessionStorage.setItem(SESSION, '1'); else sessionStorage.removeItem(SESSION); } catch { /* storage blocked */ }
    setSignedIn(on);
  };

  if (!signedIn) return <Login onSuccess={() => { sign(true); setWelcome(true); }} />;

  return (
    <div className={`admin shell${welcome ? ' entering' : ''}`}>
      {welcome && (
        <div className="welcome" role="status">
          <img src="/images/logo.png" alt="" />
          <span className="welcome-tick"><Check /></span>
          <p>Welcome back</p>
        </div>
      )}
      <aside>
        <p className="logo"><img src="/images/logo.png" alt="avéya skincare" /></p>
        <nav aria-label="Admin">
          {views.map(([id, label, Icon]) => <a key={id} href={`#/admin/${id}`} aria-current={view === id ? 'page' : undefined}><Icon />{label}</a>)}
        </nav>
        <div className="aside-end">
          <a href="#home"><ExternalLink />View store</a>
          <button onClick={() => { setWelcome(false); sign(false); }}><LogOut />Sign out</button>
        </div>
      </aside>
      <main>
        <p className="banner">Demo admin: not secure. Data is sample data, saved only in this browser.
          <button onClick={() => { if (window.confirm('Discard your changes and restore the sample data?')) resetDemo(); }}>Reset data</button></p>
        {view === 'dashboard' && <Dashboard />}
        {view === 'products' && <Products />}
        {view === 'orders' && <Orders />}
        {view === 'reviews' && <Reviews />}
        {view === 'newsletter' && <Newsletter />}
      </main>
    </div>
  );
}

function Login({ onSuccess }: { onSuccess: () => void }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (email.trim().toLowerCase() === DEMO.email && password === DEMO.password) onSuccess();
    else { setError('Wrong email or password. Use the demo login shown below.'); setAttempt(attempt + 1); }
  };
  return (
    <div className="admin login">
      <div className="login-photo">
        <Shape w={584} h={640} image="/images/cleanser.webp" alt="avéya Botanical Cleanser on slate" points={[[0, 0], [428, 0], [428, 52], [584, 52], [584, 640], [156, 640], [156, 588], [0, 588]]} />
      </div>
      <form onSubmit={submit}>
        <p className="logo"><img src="/images/logo.png" alt="avéya skincare" /></p>
        <h1>Welcome back</h1>
        <label>Email<input type="email" required autoComplete="off" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
        <label>Password<input type="password" required autoComplete="off" value={password} onChange={(e) => setPassword(e.target.value)} /></label>
        {error && <p className="error shake" role="alert" key={attempt}>{error}</p>}
        <button className="primary">Sign in <ChevronRight /></button>
        <p className="hint"><strong>Demo only, not secure.</strong> Don’t type a real password.<br />{DEMO.email} / {DEMO.password}</p>
        <a href="#home">Back to the store</a>
      </form>
    </div>
  );
}

function Dashboard() {
  const [products] = useStored('products');
  const [orders] = useStored('orders');
  const [reviews] = useStored('reviews');
  const [subscribers] = useStored('subscribers');
  const valid = orders.filter((o) => o.status !== 'Cancelled');
  const days = [...new Set(valid.map((o) => o.date))].sort().slice(-7)
    .map((date) => ({ date, total: valid.filter((o) => o.date === date).reduce((s, o) => s + o.total, 0) }));
  const max = Math.max(1, ...days.map((d) => d.total));
  const stats = [
    ['Sales (sample)', `$${valid.reduce((s, o) => s + o.total, 0)}`, 'lilac'],
    ['Open orders', orders.filter((o) => o.status === 'Pending').length, 'green'],
    ['Products', products.length, 'blue'],
    ['Signups', subscribers.length, 'grey'],
  ] as const;
  return (
    <>
      <h1>Dashboard</h1>
      <div className="stats">{stats.map(([label, value, tone]) => <div className={`stat ${tone}`} key={label}><p>{label}</p><strong>{value}</strong></div>)}</div>
      <section className="box">
        <h2>Sales by day</h2>
        <div className="chart">{days.map((d) => <div key={d.date}><span>${d.total}</span><i style={{ height: `${(d.total / max) * 140}px` }} /><small>{d.date.slice(5)}</small></div>)}</div>
      </section>
      <section className="box">
        <h2>Recent orders</h2>
        <OrderTable limit={5} />
        <p className="muted">{reviews.filter((r) => !r.published).length} review(s) hidden from the store.</p>
      </section>
    </>
  );
}

function OrderTable({ limit, editable }: { limit?: number; editable?: boolean }) {
  const [orders, setOrders] = useStored('orders');
  return (
    <div className="scroll"><table>
      <thead><tr><th>Order</th><th>Customer</th><th>Date</th><th>Items</th><th>Total</th><th>Status</th></tr></thead>
      <tbody>{orders.slice(0, limit).map((o) => (
        <tr key={o.id}><td>#{o.id}</td><td>{o.customer}</td><td>{o.date}</td><td>{o.items}</td><td>${o.total}</td>
          <td>{editable ? (
            <select aria-label={`Status of order ${o.id}`} value={o.status} onChange={(e) => setOrders(orders.map((x) => (x.id === o.id ? { ...x, status: e.target.value as OrderStatus } : x)))}>
              {['Pending', 'Shipped', 'Delivered', 'Cancelled'].map((s) => <option key={s}>{s}</option>)}
            </select>
          ) : <span className={`status ${o.status}`}>{o.status}</span>}</td></tr>
      ))}</tbody>
    </table></div>
  );
}

function Orders() {
  return (<><h1>Orders</h1><section className="box"><p className="muted">Sample orders. The store has no checkout yet.</p><OrderTable editable /></section></>);
}

function Products() {
  const [products, setProducts] = useStored('products');
  const [draft, setDraft] = useState<Product | null>(null);
  const [error, setError] = useState('');
  const blank = (): Product => ({ id: Math.max(0, ...products.map((p) => p.id)) + 1, brand: '', name: '', category: '', price: 0, reviews: 0, bestSeller: false, newArrival: true, image: '/images/cleanser.webp' });
  const change = (patch: Partial<Product>) => setDraft((d) => d && { ...d, ...patch });

  const upload = (file?: File) => {
    if (!file) return;
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type) || file.size > 300_000) { setError('Use a PNG, JPEG or WebP under 300 KB.'); return; }
    const reader = new FileReader();
    reader.onload = () => { change({ image: String(reader.result) }); setError(''); };
    reader.readAsDataURL(file);
  };
  const save = (e: FormEvent) => {
    e.preventDefault();
    if (!draft) return;
    const exists = products.some((p) => p.id === draft.id);
    const saved = setProducts(exists ? products.map((p) => (p.id === draft.id ? draft : p)) : [...products, draft]);
    setError(saved ? '' : 'This browser could not save the change; it will be lost on reload.');
    setDraft(null);
  };

  return (
    <>
      <div className="head"><h1>Products</h1><button className="primary" onClick={() => setDraft(blank())}><Plus />Add product</button></div>
      {error && <p className="error" role="alert">{error}</p>}
      {draft && (
        <form className="box editor" onSubmit={save}>
          <label>Name<input required value={draft.name} onChange={(e) => change({ name: e.target.value })} /></label>
          <label>Brand<input required value={draft.brand} onChange={(e) => change({ brand: e.target.value })} /></label>
          <label>Category<input required value={draft.category} onChange={(e) => change({ category: e.target.value })} /></label>
          <label>Price ($)<input type="number" required min="0" step="0.01" value={draft.price} onChange={(e) => change({ price: Number(e.target.value) })} /></label>
          <label>Photo<input type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => upload(e.target.files?.[0])} /></label>
          <img src={draft.image} alt="Current product" />
          <label className="check"><input type="checkbox" checked={draft.bestSeller} onChange={(e) => change({ bestSeller: e.target.checked })} />Best seller</label>
          <label className="check"><input type="checkbox" checked={draft.newArrival} onChange={(e) => change({ newArrival: e.target.checked })} />New arrival</label>
          <div className="buttons"><button className="primary">Save</button><button type="button" onClick={() => setDraft(null)}>Cancel</button></div>
        </form>
      )}
      <section className="box scroll"><table>
        <thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Actions</th></tr></thead>
        <tbody>{products.map((p) => (
          <tr key={p.id}><td><span className="product-cell"><img src={p.image} alt="" /><span>{p.name}<small>{p.brand}</small></span></span></td><td>{p.category}</td><td>${p.price}</td>
            <td><button aria-label={`Edit product ${p.id}`} onClick={() => setDraft({ ...p })}><Pencil /></button>
              <button aria-label={`Delete product ${p.id}`} onClick={() => { if (window.confirm(`Delete “${p.name}”?`)) setProducts(products.filter((x) => x.id !== p.id)); }}><Trash2 /></button></td></tr>
        ))}</tbody>
      </table></section>
    </>
  );
}

function Reviews() {
  const [reviews, setReviews] = useStored('reviews');
  const [draft, setDraft] = useState<Review | null>(null);
  const update = (r: Review) => setReviews(reviews.map((x) => (x.id === r.id ? r : x)));
  return (
    <>
      <h1>Reviews</h1>
      {reviews.map((r) => (
        <section className="box" key={r.id}>
          {draft?.id === r.id ? (
            <form className="editor" onSubmit={(e) => { e.preventDefault(); update(draft); setDraft(null); }}>
              <label>Name<input required value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} /></label>
              <label>Title<input required value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} /></label>
              <label className="wide">Review<textarea required rows={4} value={draft.body} onChange={(e) => setDraft({ ...draft, body: e.target.value })} /></label>
              <div className="buttons"><button className="primary">Save</button><button type="button" onClick={() => setDraft(null)}>Cancel</button></div>
            </form>
          ) : (
            <>
              <h2>{r.title}</h2><p>{r.body}</p><p className="muted">{r.name} · sample review · {r.published ? 'Shown on store' : 'Hidden'}</p>
              <div className="buttons">
                <button className="primary" onClick={() => update({ ...r, published: !r.published })}>{r.published ? 'Hide' : 'Approve'}</button>
                <button onClick={() => setDraft({ ...r })}>Edit</button>
                <button onClick={() => { if (window.confirm('Delete this review?')) setReviews(reviews.filter((x) => x.id !== r.id)); }}>Delete</button>
              </div>
            </>
          )}
        </section>
      ))}
      {!reviews.length && <p className="muted">No reviews.</p>}
    </>
  );
}

/** Quote for CSV, and stop spreadsheets reading a cell as a formula. */
export const csvCell = (v: string) => `"${(/^[=+\-@\t\r]/.test(v) ? `'${v}` : v).replace(/"/g, '""')}"`;

function Newsletter() {
  const [subscribers, setSubscribers] = useStored('subscribers');
  const download = () => {
    const csv = ['email,date', ...subscribers.map((s) => `${csvCell(s.email)},${csvCell(s.date)}`)].join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    Object.assign(document.createElement('a'), { href: url, download: 'subscribers.csv' }).click();
    URL.revokeObjectURL(url);
  };
  return (
    <>
      <div className="head"><h1>Newsletter</h1><button className="primary" onClick={download} disabled={!subscribers.length}><Download />Export CSV</button></div>
      <section className="box scroll">
        {subscribers.length ? (
          <table><thead><tr><th>Email</th><th>Signed up</th><th>Actions</th></tr></thead>
            <tbody>{subscribers.map((s) => <tr key={s.email}><td>{s.email}</td><td>{s.date}</td><td><button aria-label={`Remove ${s.email}`} onClick={() => setSubscribers(subscribers.filter((x) => x.email !== s.email))}><Trash2 /></button></td></tr>)}</tbody></table>
        ) : <p className="muted">No signups yet. Use the form in the store footer to try it.</p>}
      </section>
    </>
  );
}
