import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { BriefcaseMedical, ChevronDown, ChevronLeft, ChevronRight, Facebook, Heart, Instagram, Leaf, Linkedin, Search, ShoppingBag, Bell, UserRound, X } from 'lucide-react';
import type { Product } from './data';
import { addSubscriber, useStored } from './store';
import { Shape } from './Shape';
import { useReveal } from './useReveal';

/** Position in mockup units (page width 1325), relative to the section. Ignored on small screens. */
const at = (x: number, y: number, w?: number, h?: number) =>
  ({ '--x': x / 10, '--y': y / 10, '--w': w ? `${w / 10}rem` : 'max-content', '--h': h ? `${h / 10}rem` : 'auto' }) as CSSProperties;

const delay = (ms: number) => ({ '--delay': `${ms}ms` }) as CSSProperties;

const nav = [['Home', 'home'], ['About', 'about'], ['Collection', 'collection'], ['Features', 'benefits'], ['Review', 'reviews']] as const;
const tabs = ['Featured', 'Best Seller', 'New Arrival'] as const;

const benefits = [
  { tone: 'lilac', icon: <BriefcaseMedical />, title: 'Dermatologist-\nApproved Formulas', text: 'All our products are carefully formulated and dermatologically tested to ensure they are safe for all skin types. Whether you have sensitive, dry, oily, or combination skin, our solutions provide effective results without irritation.' },
  { tone: 'green', icon: <Drops />, title: 'Premium Quality\nIngredients', text: 'We believe in only the best for your skin. Glamorify products are crafted using high-quality, natural ingredients sourced from trusted suppliers. No harsh chemicals, only luxurious, skin-loving components that nourish and protect.' },
  { tone: 'blue', icon: <Leaf />, title: 'Sustainable & Eco-\nFriendly', text: 'We care about the environment as much as we care about your skin. Our packaging is 100% recyclable, and we strive to reduce our carbon footprint in every stage of production. Glamorify supports ethical practices, ensuring that all products are cruelty-free.' },
];

const fills = { lilac: '#f4f0fa', green: '#f4f9f1', blue: '#f0f5fc' } as Record<string, string>;

const footer = [
  ['CUSTOMER SERVICE', ['Contact Us', 'Order Status', 'Shipping', 'Return Policy & Exchanges', 'Price Adjustments', 'Gift Cards', 'FAQ']],
  ['ABOUT US', ['All Brands', 'Careers', 'Get Email Updates', 'Blog', 'Threads', 'Podcast']],
] as const;

const productId = () => Number(/^#\/product\/(\d+)$/.exec(window.location.hash)?.[1] ?? 0);

function ProductCard({ product: p, saved, onSave, onAdd, index = 0 }: { product: Product; saved: boolean; onSave: () => void; onAdd: () => void; index?: number }) {
  return (
    <article className="card" data-reveal style={delay(Math.min(index, 5) * 100)}>
      <div className={`card-photo${p.photo ? ' photo' : ''}`}>
        <button className="heart" aria-pressed={saved} aria-label={`Favourite product ${p.id}`} onClick={onSave}><Heart /></button>
        <span className="tag">Featured</span>
        <a className="open" href={`#/product/${p.id}`} aria-label={`View product ${p.id}`}><img src={p.image} alt={p.photo ? `${p.brand} ${p.name} carton` : `${p.category} bottle`} /></a>
      </div>
      <p className="brand">{p.brand}</p>
      <h3><a href={`#/product/${p.id}`}>{p.name}</a></h3>
      <p className="rating"><Stars />({p.reviews} review)</p>
      <div className="buy"><strong>${p.price}</strong><button onClick={onAdd}>Add to Cart</button></div>
    </article>
  );
}

function Drops() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round">
      <path d="M3 4c3-2 6 0 7 4-4 1-7-1-7-4ZM21 4c-3-2-6 0-7 4 4 1 7-1 7-4ZM12 10l2 3a2 2 0 1 1-4 0ZM8 16l2 3a2 2 0 1 1-4 0ZM16 16l2 3a2 2 0 1 1-4 0Z" />
    </svg>
  );
}
const Stars = () => <span className="stars" aria-label="5 out of 5 stars">★★★★★</span>;
const Arrow = ({ tone = 'dark' }: { tone?: string }) => <span className={`arrow ${tone}`}><ChevronRight /></span>;
const Label = ({ n, children, y }: { n: string; children: ReactNode; y: number }) => (
  <p className="label place" style={at(67, y)}><i>{n}</i>{children}</p>
);

type Panel = { kind: 'cart' | 'favourites' } | { kind: 'info'; title: string } | null;

export default function App() {
  const [products] = useStored('products');
  const [allReviews] = useStored('reviews');
  const reviews = allReviews.filter((r) => r.published);
  const [cart, setCart] = useState<Record<number, number>>({});
  const [favourites, setFavourites] = useState<number[]>([]);
  const [panel, setPanel] = useState<Panel>(null);
  const [tab, setTab] = useState<(typeof tabs)[number]>('Featured');
  const [category, setCategory] = useState('');
  const [brand, setBrand] = useState('');
  const [query, setQuery] = useState('');
  const [review, setReview] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const [openId, setOpenId] = useState(productId);
  const product = products.find((p) => p.id === openId);
  const wasProduct = useRef(false);
  useReveal();

  useEffect(() => {
    const sync = () => setOpenId(productId());
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, []);

  // A new page starts at the top; section links need a scroll once the home page is back.
  useEffect(() => {
    if (product) window.scrollTo?.({ top: 0, behavior: 'instant' });
    else if (wasProduct.current) document.getElementById(window.location.hash.slice(1))?.scrollIntoView?.({ behavior: 'instant' });
    wasProduct.current = !!product;
  }, [product]);

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (panel && !d.open) d.showModal?.();
    if (!panel && d.open) d.close();
  }, [panel]);

  const count = products.reduce((sum, p) => sum + (cart[p.id] ?? 0), 0);
  const total = products.reduce((sum, p) => sum + p.price * (cart[p.id] ?? 0), 0);
  const add = (id: number, n = 1) => setCart((c) => ({ ...c, [id]: Math.max(0, (c[id] ?? 0) + n) }));
  const toggle = (id: number) => setFavourites((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id]));
  const info = (title: string) => setPanel({ kind: 'info', title });
  const shop = () => document.getElementById('collection')?.scrollIntoView({ behavior: 'smooth' });

  const visible = products.filter((p) =>
    (tab === 'Featured' || (tab === 'Best Seller' ? p.bestSeller : p.newArrival)) &&
    (!category || p.category === category) && (!brand || p.brand === brand) &&
    `${p.brand} ${p.name} ${p.category}`.toLowerCase().includes(query.trim().toLowerCase()));
  const current = reviews[review % reviews.length];
  const listed = panel?.kind === 'cart' ? products.filter((p) => cart[p.id]) : products.filter((p) => favourites.includes(p.id));

  const actions = (
    <div className="actions">
      <button onClick={() => setPanel({ kind: 'cart' })} aria-label={`Cart (${count})`}><ShoppingBag />CART<b>{count}</b></button>
      <button onClick={() => setPanel({ kind: 'favourites' })} aria-label={`Favourite (${favourites.length})`}><Heart />FAVOURITE</button>
      <button onClick={() => info('Notifications')}><Bell />NOTIFICATION</button>
      <button onClick={() => info('Profile')}><UserRound />PROFILE</button>
    </div>
  );

  return (
    <div className="page">
      {product ? (
        <ProductPage key={product.id} product={product} actions={actions} saved={favourites} onSave={toggle} onAdd={add} />
      ) : (
      <>
      <section className="hero" id="home">
        <nav className="place" style={at(67, 26)} aria-label="Main" data-reveal>
          {nav.map(([label, id], i) => <a key={id} href={`#${id}`}><i>0{i + 1}</i>{label}</a>)}
        </nav>
        <div className="place" style={{ ...at(774, 33, 485), ...delay(100) }} data-reveal>{actions}</div>
        <div className="hero-photo place" style={at(67, 37, 629, 552)} data-reveal="zoom">
          <Shape className="hero-image" w={427} h={552} image="/images/hero.webp" alt="Woman with glowing skin" points={[[0, 0], [317, 0], [317, 55], [427, 55], [427, 552], [111, 552], [111, 497], [0, 497]]} />
          <figure className="quote-card">
            <Shape w={261} h={155} fill="#fff" radius={20} points={[[0, 0], [172, 0], [172, 39], [261, 39], [261, 155], [0, 155]]} />
            <Stars />
            <figcaption>" Glamorify delivers elegance<br />and quality through a seamless<br />shopping experience, perfect<br />for luxury lovers."</figcaption>
          </figure>
        </div>
        <div className="socials place" style={{ ...at(1059, 102, 200), ...delay(280) }} data-reveal>
          {['FACEBOOK', 'INSTAGRAM', 'TWITTER - X', 'YOUTUBE'].map((s) => <button key={s} onClick={() => info(s)}>{s}</button>)}
        </div>
        <h1 className="place" style={{ ...at(772, 293), ...delay(180) }} data-reveal>Elevate your<br />beauty routine<br />with timeless<br />luxury</h1>
        <button className="cta place" style={{ ...at(1056, 543, 203, 55), ...delay(360) }} onClick={shop} data-reveal>Explore Collections <Arrow /></button>
      </section>

      <section className="offers" aria-label="Special offers">
        {[
          { x: 67, tone: 'green', image: 'offer-products', title: <>20% <small>off</small></>, note: 'all items today only!' },
          { x: 573, tone: 'lilac', image: 'offer-face', title: 'Exclusive Offer', note: 'Free Shipping on $500' },
        ].map((o, i) => (
          <article className={`offer place ${o.tone}`} style={{ ...at(o.x, 41, 484, 239), ...delay(i * 120) }} key={o.tone} data-reveal>
            <Shape w={484} h={239} fill={fills[o.tone]} radius={36} points={[[225, 0], [484, 0], [484, 239], [0, 239], [0, 121], [225, 121]]} />
            <img src={`/images/${o.image}.webp`} alt="" />
            <h2>{o.title}</h2>
            <p>{o.note}</p>
            <button onClick={shop}>Visit The Shop <Arrow tone={o.tone} /></button>
          </article>
        ))}
        <button className="view-all place" style={{ ...at(1079, 162, 180, 118), ...delay(240) }} onClick={shop} data-reveal>View All <ChevronRight /></button>
      </section>

      <section className="about" id="about">
        <Label n="02" y={65}>ABOUT</Label>
        <h2 className="title place" style={at(268, 57)} data-reveal>Elevating Luxury,<br />Redefining Elegance</h2>
        <div className="place" style={at(67, 214, 617, 443)} data-reveal="zoom">
          <Shape w={617} h={443} image="/images/about.webp" alt="Radiant skin in warm light" points={[[0, 0], [452, 0], [452, 45], [617, 45], [617, 443], [164, 443], [164, 399], [0, 399]]} />
        </div>
        <div className="about-copy place" style={{ ...at(774, 149, 478), ...delay(160) }} data-reveal>
          <p>At Glamorify, we are dedicated to curating the finest in luxury beauty, fashion, and lifestyle products. With an eye for quality, sophistication, and innovation, we aim to bring you exclusive collections that embody timeless elegance and empower you to express your best self.</p>
          <p>Our mission is simple: to provide an exceptional shopping experience that reflects the highest standards of luxury. We believe that true beauty lies not just in the products we offer but in the experience we create for our customers. From seamless navigation on our site to impeccable customer service, every step of your journey with us is designed with your satisfaction in mind.</p>
          <p>We are proud to offer a carefully curated selection of products that speak to those who appreciate the finer things in life. At Glamorify, luxury is more than just a label—it’s a lifestyle, an experience, and a celebration of elegance in every detail.</p>
          <button className="know-more" onClick={() => info('Our philosophy')}><Arrow /> Know More</button>
        </div>
      </section>

      <section className="collection" id="collection">
        <div className="collection-head">
          <Label n="03" y={55}>COLLECTION</Label>
          <h2 className="title place" style={at(268, 35)} data-reveal>Our products</h2>
          <div className="tabs place" style={{ ...at(775, 46, 484), ...delay(100) }} data-reveal>
            {tabs.map((t) => <button key={t} aria-pressed={tab === t} onClick={() => setTab(t)}>{t}</button>)}
          </div>
          <label className="field place" style={{ ...at(269, 127, 282, 44), ...delay(160) }} data-reveal>
            <select aria-label="Category" value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="">Select Categories</option>
              {[...new Set(products.map((p) => p.category))].map((c) => <option key={c}>{c}</option>)}
            </select><span><ChevronDown /></span>
          </label>
          <label className="field place" style={{ ...at(573, 127, 281, 44), ...delay(190) }} data-reveal>
            <select aria-label="Brand" value={brand} onChange={(e) => setBrand(e.target.value)}>
              <option value="">Select Brand</option>
              {[...new Set(products.map((p) => p.brand))].map((b) => <option key={b}>{b}</option>)}
            </select><span><ChevronDown /></span>
          </label>
          <label className="field place" style={{ ...at(876, 127, 383, 44), ...delay(220) }} data-reveal>
            <input aria-label="Search products" placeholder="Search  Products" value={query} onChange={(e) => setQuery(e.target.value)} /><span><Search /></span>
          </label>
        </div>
        <div className="grid">
          {visible.map((p, i) => (
            <ProductCard key={p.id} product={p} index={i} saved={favourites.includes(p.id)} onSave={() => toggle(p.id)} onAdd={() => add(p.id)} />
          ))}
        </div>
        {!visible.length && <p className="empty">No products match those filters.</p>}
      </section>

      <section className="benefits" id="benefits">
        <Label n="04" y={74}>BENEFITS</Label>
        <h2 className="title place" style={at(268, 55)} data-reveal>Beautiful skin<br />tailored for you</h2>
        <p className="aside place" style={{ ...at(774, 90), ...delay(100) }} data-reveal>Experience Skincare That Works with Your Skin’s Natural Beauty,<br />Bringing Out Its Best While Nourishing and Protecting</p>
        {benefits.map((b, i) => (
          <article className={`benefit place ${b.tone}`} style={{ ...at(67 + i * 405, 216, 382, 552), ...delay(i * 120) }} key={b.tone} data-reveal>
            <Shape w={382} h={552} fill={fills[b.tone]} radius={36} points={[[148, 4], [382, 4], [382, 552], [0, 552], [0, 146], [148, 146]]} />
            <span className="badge">{b.icon}</span>
            <h3>{b.title}</h3>
            <p>{b.text}</p>
            <button onClick={shop}>Visit The Shop <Arrow tone={b.tone} /></button>
          </article>
        ))}
      </section>

      <section className="reviews" id="reviews">
        <Label n="05" y={54}>REVIEW</Label>
        <h2 className="title place" style={at(268, 35)} data-reveal>Let’s see what<br />people are sating</h2>
        <blockquote className="place" style={at(269, 258, 420)} data-reveal>
          <div className="quote-body" key={review}>
            {current ? <><Stars /><h3>{current.title}</h3><p>{current.body}</p></> : <p>No reviews yet.</p>}
          </div>
        </blockquote>
        <button className="next place" style={{ ...at(560, 501, 114, 55), ...delay(180) }} onClick={() => setReview((review + 1) % (reviews.length || 1))} data-reveal>Next <Arrow /></button>
        <button className="prev place" style={{ ...at(466, 556, 135, 55), ...delay(240) }} onClick={() => setReview((review + (reviews.length || 1) - 1) % (reviews.length || 1))} data-reveal><span className="arrow outline"><ChevronLeft /></span> Previous</button>
        <div className="review-photo place" style={at(775, 58, 484, 553)} data-reveal="zoom">
          <Shape w={484} h={553} image="/images/review.webp" alt="Sunlit portrait" points={[[0, 0], [356, 0], [356, 62], [484, 62], [484, 553], [127, 553], [127, 491], [0, 491]]} />
        </div>
        <span className="name place" style={{ ...at(738, 567, 139, 44), ...delay(220) }} data-reveal>{current?.name}</span>
      </section>

      <section className="closing">
        <div className="place" style={at(67, 60, 584, 440)} data-reveal="zoom">
          <Shape w={584} h={440} image="/images/closing.webp" alt="Skincare ritual" points={[[0, 0], [428, 0], [428, 44], [584, 44], [584, 440], [156, 440], [156, 396], [0, 396]]} />
        </div>
        <div className="save place" style={{ ...at(674, 60, 585, 440), ...delay(160) }} data-reveal>
          <Shape w={585} h={440} fill="#f7f7f7" radius={36} points={[[0, 44], [157, 44], [157, 0], [446, 0], [446, 129], [585, 129], [585, 440], [157, 440], [157, 396], [0, 396]]} />
          <h2>SAVE 25%</h2>
          <h3>ON YOUR FIRST PURCHASE!</h3>
          <p>For a limited time only, enjoy 25% off your first order when you shop with Glamorify. Experience the luxury of skincare crafted with the finest ingredients at a fraction of the price. Simply use the code WELCOME25 at checkout and treat your skin to something special.</p>
          <button onClick={shop}>Visit The Shop <Arrow /></button>
        </div>
      </section>

      </>
      )}

      <footer>
        {footer.map(([title, links], i) => (
          <div className="links place" style={{ ...at(67 + i * 309, 58), ...delay(i * 90) }} key={title} data-reveal>
            <h4>{title}</h4>
            {links.map((l) => <button key={l} onClick={() => info(l)}>{l}</button>)}
          </div>
        ))}
        <div className="links place" style={{ ...at(634, 58), ...delay(180) }} data-reveal>
          <h4>QUICK LINKS</h4>
          {[...nav, ['Offer', 'home'] as const].map(([l, id]) => <a key={l} href={`#${id}`}>{l}</a>)}
        </div>
        <div className="signup place" style={{ ...at(876, 58, 383), ...delay(140) }} data-reveal>
          <p className="wordmark"><i />GLAMORIFY</p>
          <p>Subscribe to our newsletter</p>
          <form onSubmit={(e) => { e.preventDefault(); const form = e.currentTarget; addSubscriber(String(new FormData(form).get('email'))); form.reset(); info('Newsletter'); }}>
            <input name="email" type="email" required aria-label="Email" placeholder="Enter mail" />
            <button aria-label="Subscribe"><ChevronRight /></button>
          </form>
          <div className="icons">
            {([['Facebook', <Facebook />], ['X', '𝕏'], ['Instagram', <Instagram />], ['LinkedIn', <Linkedin />]] as const).map(([l, icon]) => <button key={l} aria-label={l} onClick={() => info(l)}>{icon}</button>)}
          </div>
        </div>
        <p className="legal place" style={at(67, 375, 1192)}>© 2026 Glamorify · Design by Uix Shuvo</p>
      </footer>

      <dialog ref={dialog} className={panel?.kind === 'cart' || panel?.kind === 'favourites' ? 'drawer' : ''} onClose={() => setPanel(null)}>
        <button className="close" aria-label="Close" onClick={() => setPanel(null)}><X /></button>
        {panel?.kind === 'info' && <><h2>{panel.title}</h2><p>{panel.title === 'Newsletter' ? 'Demo: your email was saved in this browser only. No emails are sent.' : 'This is a preview store. This section isn’t available yet.'}</p></>}
        {(panel?.kind === 'cart' || panel?.kind === 'favourites') && (
          <>
            <h2>{panel.kind === 'cart' ? 'Your cart' : 'Your favourites'}</h2>
            {!listed.length && <p>Nothing here yet.</p>}
            {listed.map((p) => (
              <div className="row" key={p.id}>
                <img src={p.image} alt="" />
                <div><strong>{p.name}</strong><p>{p.category} · ${p.price}</p>
                  {panel.kind === 'cart'
                    ? <p className="qty"><button aria-label="Decrease quantity" onClick={() => add(p.id, -1)}>−</button>{cart[p.id]}<button aria-label="Increase quantity" onClick={() => add(p.id)}>+</button></p>
                    : <p className="qty"><button onClick={() => add(p.id)}>Add to cart</button><button onClick={() => toggle(p.id)}>Remove</button></p>}
                </div>
              </div>
            ))}
            {panel.kind === 'cart' && count > 0 && <p className="total">Subtotal <strong>${total}</strong><br /><small>Preview store: checkout isn’t available yet.</small></p>}
          </>
        )}
      </dialog>
    </div>
  );
}

type PageProps = { product: Product; actions: ReactNode; saved: number[]; onSave: (id: number) => void; onAdd: (id: number, n?: number) => void };

function ProductPage({ product: p, actions, saved, onSave, onAdd }: PageProps) {
  const [quantity, setQuantity] = useState(1);
  const [products] = useStored('products');
  const [view, setView] = useState(0);
  const isSaved = saved.includes(p.id);
  const views = [p.image, ...(p.gallery ?? [])];
  const related = products.filter((o) => o.id !== p.id).sort((a, b) => Number(b.category === p.category) - Number(a.category === p.category)).slice(0, 4);

  return (
    <main className="product-page">
      <header className="topbar">
        <nav aria-label="Main">{nav.map(([label, id]) => <a key={id} href={`#${id}`}>{label}</a>)}</nav>
        {actions}
      </header>

      <div className="detail">
        <div className={`stage${p.photo ? ' photo' : ''}`} data-reveal="zoom">
          <Shape w={584} h={640} fill="#f7f7f5" radius={36} points={[[0, 0], [428, 0], [428, 52], [584, 52], [584, 640], [156, 640], [156, 588], [0, 588]]} />
          <img key={views[view]} src={views[view]!} alt={p.photo ? `${p.brand} ${p.name} carton` : `${p.category} bottle`} />
          {views.length > 1 && (
            <div className="thumbs">
              {views.map((src, i) => (
                <button key={src} aria-label={`View image ${i + 1} of ${views.length}`} aria-pressed={view === i} onClick={() => setView(i)}>
                  <img src={src} alt="" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="info" style={delay(160)} data-reveal>
          <p className="crumbs"><a href="#collection">Collection</a> / {p.category}</p>
          <p className="brand">{p.brand}</p>
          <h1>{p.name}</h1>
          <p className="rating"><Stars />({p.reviews} review)</p>
          <p className="price">${p.price}</p>
          <p className="intro">{p.intro ?? 'A short description of this product goes here: what it does, who it suits and how it feels on the skin.'}</p>
          <div className="purchase">
            <div className="stepper">
              <button aria-label="Decrease quantity" disabled={quantity === 1} onClick={() => setQuantity(quantity - 1)}>−</button>
              <output aria-label="Quantity">{quantity}</output>
              <button aria-label="Increase quantity" onClick={() => setQuantity(quantity + 1)}>+</button>
            </div>
            <button className="add" onClick={() => onAdd(p.id, quantity)}>Add to Cart <Arrow tone="green" /></button>
            <button className="save-heart" aria-pressed={isSaved} aria-label="Save to favourites" onClick={() => onSave(p.id)}><Heart /></button>
          </div>
          {[['Description', p.intro ?? 'Add the full product description here.'], ['How to use', 'Add application steps and how often to use it.'], ['Ingredients', 'Add the full ingredient list from the packaging.'], ['Shipping', 'Free shipping on $500. Add delivery times and returns here.']].map(([title, text], i) => (
            <details key={title} open={i === 0}><summary>{title}<ChevronDown /></summary><p>{text}</p></details>
          ))}
        </div>
      </div>

      <section className="related">
        <h2 className="title" data-reveal>You may also like</h2>
        <div className="grid">{related.map((o, i) => <ProductCard key={o.id} product={o} index={i} saved={saved.includes(o.id)} onSave={() => onSave(o.id)} onAdd={() => onAdd(o.id)} />)}</div>
      </section>
    </main>
  );
}
