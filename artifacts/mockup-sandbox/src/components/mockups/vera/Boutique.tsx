import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft, Heart, Menu, Minus, Plus,
  Search, ShoppingBag, Trash2, X,
} from "lucide-react";
import "./_group.css";

type View = "home" | "shop" | "collection" | "about" | "contact" | "favorites";
type Category = "كلاسيكية" | "كتف" | "كبيرة" | "كروس" | "مناسبات";
type Product = { id: number; name: string; category: Category; price: number; image: string; note: string; label?: string; best?: boolean; newest?: boolean };
type CartItem = { id: number; quantity: number };
const products: Product[] = [
  { id: 1, name: "حقيبة إليان الكلاسيكية", category: "كلاسيكية", price: 189, image: "/__mockup/images/vera-product-1.jpg", note: "جلد طبيعي · بني كونياك", label: "الأكثر طلباً", best: true },
  { id: 2, name: "حقيبة لورين للكتف", category: "كتف", price: 164, image: "/__mockup/images/vera-product-2.jpg", note: "جلد ناعم · تاوب دافئ", best: true },
  { id: 3, name: "حقيبة ماريسا الكبيرة", category: "كبيرة", price: 215, image: "/__mockup/images/vera-product-3.jpg", note: "جلد عاجي · مساحة رحبة", label: "جديد", newest: true },
  { id: 4, name: "حقيبة نوا كروس", category: "كروس", price: 142, image: "/__mockup/images/vera-product-4.jpg", note: "جلد أسود · لمسات ذهبية", best: true },
  { id: 5, name: "حقيبة سيلين للمساء", category: "مناسبات", price: 128, image: "/__mockup/images/vera-product-5.jpg", note: "ساتان شامبانيا · إصدار محدود", label: "جديد", newest: true },
  { id: 6, name: "حقيبة أماليا السرجية", category: "كتف", price: 176, image: "/__mockup/images/vera-product-6.jpg", note: "جلد شوكولاتة · تصميم منحوت", newest: true },
  { id: 7, name: "حقيبة إيزابيل الصغيرة", category: "كروس", price: 139, image: "/__mockup/images/vera-product-7.jpg", note: "جلد عاجي · خفيفة وعملية" },
  { id: 8, name: "حقيبة أودري للمناسبات", category: "مناسبات", price: 151, image: "/__mockup/images/vera-product-8.jpg", note: "مخمل أسود · لمسة مسائية" },
];
const categories: (Category | "الكل")[] = ["الكل", "كلاسيكية", "كتف", "كبيرة", "كروس", "مناسبات"];
const navItems: { id: View; label: string }[] = [
  { id: "home", label: "الرئيسية" }, { id: "shop", label: "المتجر" },
  { id: "collection", label: "مجموعتنا" }, { id: "about", label: "من نحن" },
  { id: "contact", label: "تواصل معنا" },
];
const money = (amount: number) => `${amount.toFixed(3)} د.ك`;
const loadList = <T,>(key: string, fallback: T): T => {
  try { const value = localStorage.getItem(key); return value ? JSON.parse(value) as T : fallback; }
  catch { return fallback; }
};

function ProductCard({ product, isFavorite, onFavorite, onAdd }: {
  product: Product; isFavorite: boolean; onFavorite: () => void; onAdd: () => void;
}) {
  return <article className="v-card">
    <div className="v-card-image">
      <img src={product.image} alt={product.name} loading="lazy" />
      {product.label && <span className="v-product-tag">{product.label}</span>}
      <button className={`v-fav${isFavorite ? " selected" : ""}`} onClick={onFavorite} aria-label={isFavorite ? "إزالة من المفضلة" : "إضافة إلى المفضلة"}>
        <Heart size={17} strokeWidth={1.5} fill={isFavorite ? "currentColor" : "none"} />
      </button>
    </div>
    <div className="v-card-meta">
      <div><h3 className="v-card-title">{product.name}</h3><div className="v-card-sub">{product.note}</div></div>
      <span className="v-price">{money(product.price)}</span>
    </div>
    <button className="v-add" onClick={onAdd}>أضيفي إلى الحقيبة</button>
  </article>;
}

export function Boutique() {
  const [view, setView] = useState<View>("home");
  const [category, setCategory] = useState<Category | "الكل">("الكل");
  const [query, setQuery] = useState("");
  const [cart, setCart] = useState<CartItem[]>(() => loadList<CartItem[]>("vera-cart", []));
  const [favorites, setFavorites] = useState<number[]>(() => loadList<number[]>("vera-favorites", []));
  const [cartOpen, setCartOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [toast, setToast] = useState("");
  const [contactNotice, setContactNotice] = useState("");

  useEffect(() => { localStorage.setItem("vera-cart", JSON.stringify(cart)); }, [cart]);
  useEffect(() => { localStorage.setItem("vera-favorites", JSON.stringify(favorites)); }, [favorites]);
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const total = cart.reduce((sum, item) => sum + (products.find(p => p.id === item.id)?.price ?? 0) * item.quantity, 0);
  const visibleProducts = useMemo(() => {
    const source = view === "favorites" ? products.filter(p => favorites.includes(p.id)) : products;
    return source.filter(p => (category === "الكل" || p.category === category) && p.name.toLocaleLowerCase("ar").includes(query.trim().toLocaleLowerCase("ar")));
  }, [category, favorites, query, view]);

  const go = (next: View) => {
    setView(next); setMenuOpen(false); setQuery(""); setCategory("الكل"); setContactNotice("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const addToCart = (id: number) => {
    setCart(current => {
      const found = current.find(item => item.id === id);
      return found ? current.map(item => item.id === id ? { ...item, quantity: item.quantity + 1 } : item) : [...current, { id, quantity: 1 }];
    });
    const product = products.find(p => p.id === id);
    setToast(`أضيفت «${product?.name ?? "الحقيبة"}» إلى حقيبتك`);
  };
  const adjustQuantity = (id: number, amount: number) => setCart(current => current
    .map(item => item.id === id ? { ...item, quantity: item.quantity + amount } : item)
    .filter(item => item.quantity > 0));
  const removeFromCart = (id: number) => setCart(current => current.filter(item => item.id !== id));
  const toggleFavorite = (id: number) => setFavorites(current => current.includes(id) ? current.filter(value => value !== id) : [...current, id]);
  const featured = products.filter(p => p.best);
  const latest = products.filter(p => p.newest);

  const productGrid = (items: Product[]) => <div className="v-card-grid">
    {items.map(product => <ProductCard key={product.id} product={product} isFavorite={favorites.includes(product.id)}
      onFavorite={() => toggleFavorite(product.id)} onAdd={() => addToCart(product.id)} />)}
  </div>;
  const pageIntro = (title: string, description: string) => <div className="v-page-intro">
    <span className="v-eyebrow">VÉRA · أناقة بتفاصيلها</span><h1>{title}</h1><p>{description}</p>
  </div>;
  const renderHome = () => <>
    <section className="v-hero">
      <div className="v-hero-copy">
        <span className="v-eyebrow">دار VÉRA · الكويت</span>
        <h1>Elegance in<br />Every Detail.<span>تفاصيل تبقى معكِ</span></h1>
        <p className="v-copy">حقائب تُصاغ لترافق أيامكِ الجميلة؛ أناقة هادئة، وحرفية تمنح كل تفصيل مكانه.</p>
        <div className="v-hero-actions"><button className="v-btn" onClick={() => go("shop")}>اكتشفي الحقائب <ArrowLeft size={15} /></button><button className="v-text-btn" onClick={() => go("collection")}>حكاية المجموعة <ArrowLeft size={14} /></button></div>
      </div>
      <div className="v-hero-img"><img src="/__mockup/images/vera-hero.jpg" alt="حقيبة VÉRA جلدية في ضوء مرسم دافئ" /></div>
    </section>
    <section className="v-section">
      <div className="v-section-head"><div><span className="v-eyebrow">اختيارات الدار</span><h2>الأكثر تميزاً</h2><p>قطع محبوبة، صُممت لتدوم أكثر من موسم.</p></div><button className="v-text-btn" onClick={() => go("shop")}>تصفحي المتجر <ArrowLeft size={14} /></button></div>
      {productGrid(featured)}
    </section>
    <section className="v-story-band">
      <div className="v-story-image"><img src="/__mockup/images/vera-product-3.jpg" alt="حقيبة ماريسا بتصميم عملي وأنيق" loading="lazy" /></div>
      <div className="v-story-copy"><span className="v-eyebrow">تفاصيل مدروسة</span><h2>للجمال مساحة<br />في كل يوم.</h2><p>من صباحٍ يبدأ على مهل إلى أمسية لا تُنسى، نصمم قطعاً تمنح الإطلالة ثقة هادئة وتحمل essentials يومكِ برشاقة.</p><button className="v-text-btn" onClick={() => go("about")}>تعرّفي إلى VÉRA <ArrowLeft size={14} /></button></div>
    </section>
    <section className="v-section">
      <div className="v-section-head"><div><span className="v-eyebrow">وصلت حديثاً</span><h2>فصل جديد من الأناقة</h2><p>إصدارات الموسم بلمساتها الهادئة.</p></div><button className="v-text-btn" onClick={() => go("shop")}>كل الحقائب <ArrowLeft size={14} /></button></div>
      {productGrid(latest)}
    </section>
    <div className="v-manifesto"><small>VÉRA · EST. WITH CARE</small><blockquote>“لا تحتاج الأناقة إلى أن ترفع صوتها؛ يكفي أن تتقن التفاصيل.”</blockquote><button className="v-text-btn" onClick={() => go("collection")}>اكتشفي حكاية المجموعة <ArrowLeft size={14} /></button></div>
  </>;

  const renderShop = (favoriteMode = false) => <>
    {pageIntro(favoriteMode ? "قائمة المفضلة" : "حقائب الدار", favoriteMode ? "قطع اخترتِ الاحتفاظ بها هنا، لتعودي إليها متى شئتِ." : "اختاري رفيقتكِ القادمة من تصاميم VÉRA المصنوعة بعناية لترافق إيقاع يومكِ.")}
    <div className="v-filterbar">
      <div className="v-filters">{categories.map(item => <button key={item} className={`v-filter${category === item ? " active" : ""}`} onClick={() => setCategory(item)}>{item}</button>)}</div>
      <label className="v-search"><Search size={15} /><input value={query} onChange={e => setQuery(e.target.value)} placeholder="ابحثي عن حقيبتكِ" aria-label="ابحثي عن حقيبة بالاسم" /><button aria-label="مسح البحث" onClick={() => setQuery("")} style={{border:0,background:"none",cursor:"pointer",padding:0}}>{query && <X size={14} />}</button></label>
    </div>
    {visibleProducts.length ? productGrid(visibleProducts) : <div className="v-empty"><h3>{favoriteMode && !favorites.length ? "لم تحفظي أي حقيبة بعد" : "لم نجد ما تبحثين عنه"}</h3><p>{favoriteMode && !favorites.length ? "اضغطي على القلب بجانب أي تصميم ليبقى قريباً منكِ." : "جرّبي اسماً آخر أو اختاري تصنيفاً مختلفاً."}</p><button className="v-btn v-outline" onClick={() => favoriteMode ? go("shop") : (setQuery(""), setCategory("الكل"))}>{favoriteMode ? "استكشفي الحقائب" : "عرض كل التصاميم"}</button></div>}
  </>;

  const renderCollection = () => <>
    <section className="v-collection-hero">
      <div className="v-collection-hero-copy"><span className="v-eyebrow">مجموعة 01 · 2025</span><h1>بين ضوء الصباح<br />ووهج المساء.</h1><p>مجموعة تستلهم إيقاع المرأة العصرية في الكويت؛ ألوانٌ من الحجر والجلد، وخطوطٌ أنثوية تعرف كيف تجمع بين الحضور وسهولة الحركة.</p><button className="v-btn" style={{alignSelf:"flex-start",marginTop:14}} onClick={() => go("shop")}>تصفحي المجموعة <ArrowLeft size={15} /></button></div>
      <img src="/__mockup/images/vera-hero.jpg" alt="من أجواء مجموعة VÉRA الجديدة" />
    </section>
    <section className="v-collection-note">
      <div><span className="v-eyebrow">المجموعة كما نراها</span><h2>أناقة تعرف<br />إيقاعكِ.</h2><p>في هذه المجموعة، تلتقي البنية الواضحة بملمس الجلد اللين. درجات الشوكولاتة والعاجي والرملي تمنح كل قطعة حضوراً طبيعياً، بينما تمنحها التفاصيل المعدنية الهادئة لمسة من الضوء.</p><p>صُممت كل حقيبة لتنتقل معكِ بين لحظات اليوم بلا تكلف، وتبقى اختياراً تحبين العودة إليه.</p></div>
      <div className="v-note-mark"><span>Elegance in<br />Every Detail.</span></div>
    </section>
    <section className="v-section"><div className="v-section-head"><div><span className="v-eyebrow">اختاري قصتكِ</span><h2>قطع من المجموعة</h2></div></div>{productGrid(products.slice(0, 4))}</section>
  </>;

  const renderAbout = () => <>
    <section className="v-about-hero">
      <img src="/__mockup/images/vera-product-6.jpg" alt="حرفية جلدية مستوحاة من مشاغل أوروبا" />
      <div className="v-about-hero-copy"><span className="v-eyebrow">حكاية VÉRA</span><h1>الجمال في<br />ما يدوم.</h1><p>VÉRA دار حقائب نسائية تستلهم هدوء الحرفية الأوروبية وتعيد قراءته بروح المرأة المعاصرة في الكويت.</p></div>
    </section>
    <section className="v-prose"><span className="v-eyebrow" style={{justifyContent:"center"}}>رؤيتنا</span><h2>كلاسيكية، لكن لا تقف عند زمن.</h2><p>نؤمن بأن الحقيبة الجميلة ليست تفصيلاً عابراً؛ إنها رفيقة يومية تجمع بين التصميم الأنيق والعملية الصادقة. لذلك نختار خطوطاً واضحة، خامات ذات ملمس غني، ومساحات مدروسة لترافق تفاصيل الحياة الحقيقية. نبحث عن التوازن بين ما هو خالد وما هو جديد، ونترك للمرأة أن تمنح كل قطعة حكايتها الخاصة.</p></section>
    <div className="v-values">
      <div className="v-value"><strong>تفاصيل لها معنى</strong><p>كل خط وإغلاق ولمسة معدنية موجودة لسبب، لا للزينة وحدها.</p></div>
      <div className="v-value"><strong>جمال عملي</strong><p>أناقة تنتمي إلى يومكِ، لا إلى مناسبة واحدة فقط.</p></div>
      <div className="v-value"><strong>ثقة هادئة</strong><p>تصميم يلفت النظر برقيّه، ويمنحكِ مساحة لتكوني أنتِ.</p></div>
    </div>
  </>;

  const renderContact = () => <>
    {pageIntro("يسعدنا لقاؤكِ", "للاستفسارات حول التصاميم أو لمشاركة رأيكِ، اتركي لنا رسالة عبر النموذج.")}
    <section className="v-contact-layout">
      <div className="v-contact-intro"><h2>حديثٌ على مهل.</h2><p>نقدّر كل رسالة تصلنا. املئي الحقول وسنحتفظ بتفاصيلكِ في هذه المعاينة فقط.</p><p className="v-form-note">تنويه: هذا نموذج تجريبي للواجهة. لا تُرسل الرسائل ولا تُحفظ خارج هذه الصفحة.</p></div>
      <form className="v-form" onSubmit={event => { event.preventDefault(); setContactNotice("تم التحقق من الحقول. هذه معاينة فقط، لذا لم تُرسل الرسالة."); }}>
        <label className="v-field">الاسم<input name="name" type="text" placeholder="اسمكِ" required minLength={2} /></label>
        <label className="v-field">البريد الإلكتروني<input name="email" type="email" placeholder="name@example.com" required /></label>
        <label className="v-field">رسالتكِ<textarea name="message" placeholder="كيف يمكننا مساعدتكِ؟" rows={5} required minLength={10} /></label>
        {contactNotice && <p className="v-form-note" role="status">{contactNotice}</p>}
        <button className="v-btn" type="submit" style={{justifySelf:"start"}}>تحققي من الرسالة <ArrowLeft size={14} /></button>
      </form>
    </section>
  </>;

  return <div className="vera" dir="rtl">
    <div className="v-topline">توصيل مجاني داخل الكويت للطلبات بقيمة 75 د.ك وأكثر</div>
    <header className="v-header">
      <div className="v-head-inner">
        <div className="v-head-top">
          <button className="v-wordmark" onClick={() => go("home")} aria-label="VÉRA الرئيسية">VÉRA<small>Elegance in Every Detail.</small></button>
          <div className="v-tools">
            <button className="v-iconbtn v-mobile-menu" onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? "إغلاق القائمة" : "فتح القائمة"}>{menuOpen ? <X size={19} /> : <Menu size={19} />}</button>
            <button className="v-iconbtn" onClick={() => go("shop")} aria-label="البحث عن حقيبة"><Search size={19} strokeWidth={1.5} /></button>
            <button className="v-iconbtn" onClick={() => go("favorites")} aria-label={`المفضلة، ${favorites.length} منتجات`}><Heart size={19} strokeWidth={1.5} />{favorites.length > 0 && <span className="v-badge">{favorites.length}</span>}</button>
            <button className="v-iconbtn" onClick={() => setCartOpen(true)} aria-label={`حقيبة التسوق، ${cartCount} منتجات`}><ShoppingBag size={19} strokeWidth={1.5} />{cartCount > 0 && <span className="v-badge">{cartCount}</span>}</button>
          </div>
        </div>
        <nav className="v-nav" aria-label="التنقل الرئيسي">{navItems.map(item => <button key={item.id} className={view === item.id ? "active" : ""} onClick={() => go(item.id)}>{item.label}</button>)}</nav>
        {menuOpen && <nav className="v-mobile-nav" aria-label="التنقل الرئيسي">{navItems.map(item => <button key={item.id} onClick={() => go(item.id)}>{item.label}</button>)}</nav>}
      </div>
    </header>
    <main className="v-main">
      {view === "home" && renderHome()}
      {view === "shop" && renderShop()}
      {view === "favorites" && renderShop(true)}
      {view === "collection" && renderCollection()}
      {view === "about" && renderAbout()}
      {view === "contact" && renderContact()}
      <section className="v-news"><div><h3>لحظات VÉRA</h3><p>اكتشفي تصاميم الدار وأخبارها من هنا، دون روابط خارجية في هذه المعاينة.</p></div><button className="v-btn v-outline" onClick={() => go("collection")}>اكتشفي المجموعة <ArrowLeft size={14} /></button></section>
      <footer className="v-footer">
        <div><div className="v-footer-logo">VÉRA</div><div className="v-footer-tag">Elegance in Every Detail.</div></div>
        <div className="v-footer-nav">{navItems.map(item => <button key={item.id} onClick={() => go(item.id)}>{item.label}</button>)}</div>
        <div>صُنعت هذه المعاينة بحب · الكويت</div>
      </footer>
    </main>
    {cartOpen && <div className="v-drawer-backdrop" onClick={event => { if (event.target === event.currentTarget) setCartOpen(false); }}>
      <aside className="v-drawer" role="dialog" aria-modal="true" aria-label="حقيبة التسوق">
        <div className="v-drawer-head"><h2>حقيبتكِ <span style={{font:"12px 'DM Sans'",color:"var(--v-muted)"}}>({cartCount})</span></h2><button className="v-close" onClick={() => setCartOpen(false)} aria-label="إغلاق"><X size={20} /></button></div>
        <div className="v-cart-list">{cart.length ? cart.map(item => {
          const product = products.find(p => p.id === item.id);
          if (!product) return null;
          return <div className="v-cart-row" key={item.id}>
            <img src={product.image} alt={product.name} />
            <div><h4>{product.name}</h4><small>{money(product.price)}</small><div className="v-qty"><button onClick={() => adjustQuantity(item.id, -1)} aria-label="تقليل الكمية"><Minus size={12} /></button><span>{item.quantity}</span><button onClick={() => adjustQuantity(item.id, 1)} aria-label="زيادة الكمية"><Plus size={12} /></button></div></div>
            <button className="v-remove" onClick={() => removeFromCart(item.id)} aria-label={`إزالة ${product.name}`}><Trash2 size={15} /></button>
          </div>;
        }) : <div className="v-empty" style={{margin:"26px 0"}}><h3>حقيبتكِ بانتظار اختياركِ</h3><p>ابدئي باكتشاف القطع التي تناسبكِ.</p><button className="v-text-btn" onClick={() => { setCartOpen(false); go("shop"); }}>تصفحي الحقائب <ArrowLeft size={14} /></button></div>}</div>
        {cart.length > 0 && <div className="v-cart-bottom"><div className="v-total-line"><span>الإجمالي</span><strong>{money(total)}</strong></div><button className="v-btn" style={{width:"100%"}} onClick={() => setToast("الدفع وإتمام الطلب غير متاحين في هذه المعاينة.")}>الدفع غير متاح في المعاينة</button><p className="v-cart-disclaimer">معاينة تسوق فقط. لا تتوفر عملية دفع أو إتمام طلب.</p></div>}
      </aside>
    </div>}
    {toast && <div className="v-toast" role="status">{toast}</div>}
  </div>;
}

export default Boutique;
