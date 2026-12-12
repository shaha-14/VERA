import { useEffect, useMemo, useState } from "react";
import { useLocation, useRoute } from "wouter";
import {
  ArrowLeft, ArrowRight, ChevronDown, Heart, LogOut, Menu, Minus, Plus,
  Search, ShoppingBag, Sparkles, Trash2, User, X,
} from "lucide-react";
import {
  useAuthLogout,
  useAuthMe,
  useGetExchangeRates,
  useGetProducts,
  useUpdateUserFavorites,
  type AuthUser,
} from "@workspace/api-client-react";
import {
  products as defaultProducts,
  SUPPORTED_CURRENCIES,
  formatPrice,
  type Category,
  type CurrencyCode,
  type Product,
} from "../data/products";
import { ShoppingAssistant } from "../components/ShoppingAssistant";
import { AccountDrawer } from "../components/AccountDrawer";
import "../styles/vera-group.css";
import "../styles/vera-boutique.css";
import "../styles/vera-features.css";

type View = "home" | "shop" | "collection" | "about" | "contact" | "favorites";
type CartItem = { id: number; quantity: number };

const img = (file: string) => `${import.meta.env.BASE_URL}images/${file}`;

const categories: (Category | "الكل")[] = ["الكل", "كلاسيكية", "كتف", "كبيرة", "كروس", "مناسبات"];
const navItems: { id: View; label: string }[] = [
  { id: "home", label: "الرئيسية" },
  { id: "shop", label: "المتجر" },
  { id: "collection", label: "مجموعتنا" },
  { id: "about", label: "من نحن" },
  { id: "contact", label: "تواصل معنا" },
];

const loadList = <T,>(key: string, fallback: T): T => {
  try {
    const value = localStorage.getItem(key);
    return value ? (JSON.parse(value) as T) : fallback;
  } catch {
    return fallback;
  }
};

const loadLanguage = (): "ar" | "en" => {
  try {
    return localStorage.getItem("vera-language") === "en" ? "en" : "ar";
  } catch {
    return "ar";
  }
};

const loadCurrency = (): CurrencyCode => {
  try {
    const saved = localStorage.getItem("vera-currency") as CurrencyCode | null;
    return saved && SUPPORTED_CURRENCIES.includes(saved) ? saved : "KWD";
  } catch {
    return "KWD";
  }
};

function ProductCard({
  product,
  isFavorite,
  onFavorite,
  onAdd,
  onOpenProduct,
  lang,
  currency,
  rates,
}: {
  product: Product;
  isFavorite: boolean;
  onFavorite: () => void;
  onAdd: () => void;
  onOpenProduct: (id: number) => void;
  lang: "ar" | "en";
  currency: CurrencyCode;
  rates?: Record<CurrencyCode, number>;
}) {
  const name = lang === "en" ? product.nameEn : product.name;
  const href = `${import.meta.env.BASE_URL}product/${product.id}`;

  return (
    <article className="v-card">
      <div className="v-card-image">
        <a
          href={href}
          className="v-card-link"
          style={{ width: "100%", height: "100%" }}
          onClick={(event) => {
            event.preventDefault();
            onOpenProduct(product.id);
          }}
        >
          <img src={product.image} alt={lang === "en" ? `${name}, VÉRA handbag` : name} loading="lazy" />
        </a>
        {product.label && <span className="v-product-tag">{lang === "en" ? product.labelEn : product.label}</span>}
        <button
          className={`v-fav${isFavorite ? " selected" : ""}`}
          onClick={onFavorite}
          aria-label={
            isFavorite
              ? lang === "en" ? "Remove from favourites" : "إزالة من المفضلة"
              : lang === "en" ? "Add to favourites" : "إضافة إلى المفضلة"
          }
        >
          <Heart size={17} strokeWidth={1.5} fill={isFavorite ? "currentColor" : "none"} />
        </button>
      </div>
      <div className="v-card-meta">
        <div>
          <a
            href={href}
            className="v-card-link"
            onClick={(event) => {
              event.preventDefault();
              onOpenProduct(product.id);
            }}
          >
            <h3 className="v-card-title">{name}</h3>
          </a>
          <div className="v-card-sub">{lang === "en" ? product.noteEn : product.note}</div>
        </div>
        <span className="v-price">{formatPrice(product.price, currency, rates, lang)}</span>
      </div>
      <button className="v-add" onClick={onAdd}>
        {lang === "en" ? "Add to bag" : "أضيفي إلى الحقيبة"}
      </button>
    </article>
  );
}

export function Boutique() {
  const [, setLocation] = useLocation();
  const [isProductRoute, productParams] = useRoute("/product/:id");

  const { data: productsData } = useGetProducts({
    query: { staleTime: 5 * 60 * 1000 },
  });

  const products: Product[] = useMemo(() => {
    if (!productsData?.products?.length) return defaultProducts;
    return productsData.products.map((p) => ({
      id: p.id,
      name: p.name,
      nameEn: p.nameEn,
      category: p.category as Category,
      categoryEn: p.categoryEn,
      price: p.price,
      image:
        p.image.startsWith("http") || p.image.startsWith("/")
          ? p.image
          : img(p.image),
      note: p.note,
      noteEn: p.noteEn,
      description: p.description,
      descriptionEn: p.descriptionEn,
      dimensions: p.dimensions,
      dimensionsEn: p.dimensionsEn,
      label: p.label ?? undefined,
      labelEn: p.labelEn ?? undefined,
      best: p.best,
      newest: p.newest,
    }));
  }, [productsData]);

  const selectedProductId = isProductRoute ? Number(productParams?.id) : null;
  const selectedProduct = selectedProductId
    ? products.find((p) => p.id === selectedProductId) ?? null
    : null;

  const [lang, setLang] = useState<"ar" | "en">(loadLanguage);
  const [currency, setCurrency] = useState<CurrencyCode>(loadCurrency);
  const en = lang === "en";
  const t = (ar: string, english: string) => (en ? english : ar);

  const [view, setView] = useState<View>("home");
  const [category, setCategory] = useState<Category | "الكل">("الكل");
  const [query, setQuery] = useState("");
  const [cart, setCart] = useState<CartItem[]>(() => loadList<CartItem[]>("vera-cart", []));
  const [favorites, setFavorites] = useState<number[]>(() => loadList<number[]>("vera-favorites", []));
  const [cartOpen, setCartOpen] = useState(false);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [toast, setToast] = useState("");
  const [contactNotice, setContactNotice] = useState("");

  const { data: authMeData } = useAuthMe({
    query: { staleTime: 5 * 60 * 1000, retry: false },
  });
  const updateFavoritesMutation = useUpdateUserFavorites();
  const logoutMutation = useAuthLogout();

  const handleHeaderLogout = async () => {
    try {
      await logoutMutation.mutateAsync();
    } catch {
      // ignore
    }
    handleAuthChange(null);
  };

  useEffect(() => {
    if (authMeData?.user) {
      setCurrentUser(authMeData.user);
      if (authMeData.user.favorites.length > 0) {
        setFavorites(authMeData.user.favorites);
      }
    }
  }, [authMeData]);

  const {
    data: ratesData,
    isLoading: ratesLoading,
    isError: ratesError,
    refetch: refetchRates,
  } = useGetExchangeRates({
    query: {
      staleTime: 15 * 60 * 1000,
      retry: 1,
    },
  });

  const rates = ratesData?.rates as Record<CurrencyCode, number> | undefined;

  useEffect(() => {
    try { localStorage.setItem("vera-cart", JSON.stringify(cart)); } catch {}
  }, [cart]);
  useEffect(() => {
    try { localStorage.setItem("vera-favorites", JSON.stringify(favorites)); } catch {}
  }, [favorites]);
  useEffect(() => {
    try { localStorage.setItem("vera-language", lang); } catch {}
    document.documentElement.lang = lang;
    document.documentElement.dir = en ? "ltr" : "rtl";
    document.title = en ? "VÉRA — Elegance in Every Detail." : "VÉRA — أناقة في كل تفصيل";
  }, [en, lang]);
  useEffect(() => {
    try { localStorage.setItem("vera-currency", currency); } catch {}
  }, [currency]);
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const total = cart.reduce(
    (sum, item) => sum + (products.find((p) => p.id === item.id)?.price ?? 0) * item.quantity,
    0,
  );

  const visibleProducts = useMemo(() => {
    const source = view === "favorites" ? products.filter((p) => favorites.includes(p.id)) : products;
    return source.filter(
      (p) =>
        (category === "الكل" || p.category === category) &&
        `${p.name} ${p.nameEn}`.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()),
    );
  }, [category, favorites, query, view]);

  const go = (next: View) => {
    if (isProductRoute) setLocation("/");
    setView(next);
    setMenuOpen(false);
    setQuery("");
    setCategory("الكل");
    setContactNotice("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const openProduct = (id: number) => {
    setMenuOpen(false);
    setLocation(`/product/${id}`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const addToCart = (id: number) => {
    setCart((current) => {
      const found = current.find((item) => item.id === id);
      return found
        ? current.map((item) => (item.id === id ? { ...item, quantity: item.quantity + 1 } : item))
        : [...current, { id, quantity: 1 }];
    });
    const product = products.find((p) => p.id === id);
    setToast(
      en
        ? `${product?.nameEn ?? "Bag"} added to your bag`
        : `أضيفت «${product?.name ?? "الحقيبة"}» إلى حقيبتك`,
    );
  };

  const adjustQuantity = (id: number, amount: number) =>
    setCart((current) =>
      current
        .map((item) => (item.id === id ? { ...item, quantity: item.quantity + amount } : item))
        .filter((item) => item.quantity > 0),
    );

  const removeFromCart = (id: number) =>
    setCart((current) => current.filter((item) => item.id !== id));

  const toggleFavorite = (id: number) =>
    setFavorites((current) => {
      const next = current.includes(id)
        ? current.filter((value) => value !== id)
        : [...current, id];
      if (currentUser) {
        void updateFavoritesMutation.mutateAsync({ data: { favorites: next } }).catch(() => {});
      }
      return next;
    });

  const handleAuthChange = (nextUser: AuthUser | null) => {
    setCurrentUser(nextUser);
    if (nextUser) {
      const merged = Array.from(new Set([...nextUser.favorites, ...favorites]));
      setFavorites(merged);
      if (merged.length !== nextUser.favorites.length) {
        void updateFavoritesMutation.mutateAsync({ data: { favorites: merged } }).catch(() => {});
      }
      setToast(
        en
          ? `Welcome, ${nextUser.fullName || nextUser.email}`
          : `أهلاً بكِ، ${nextUser.fullName || nextUser.email}`,
      );
    } else {
      setToast(en ? "Signed out" : "تم تسجيل الخروج");
    }
  };

  const featured = products.filter((p) => p.best);
  const latest = products.filter((p) => p.newest);

  const productGrid = (items: Product[]) => (
    <div className="v-card-grid">
      {items.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          lang={lang}
          currency={currency}
          rates={rates}
          isFavorite={favorites.includes(product.id)}
          onFavorite={() => toggleFavorite(product.id)}
          onAdd={() => addToCart(product.id)}
          onOpenProduct={openProduct}
        />
      ))}
    </div>
  );

  const pageIntro = (title: string, description: string) => (
    <div className="v-page-intro">
      <span className="v-eyebrow">{t("VÉRA · أناقة بتفاصيلها", "VÉRA · ELEGANCE IN EVERY DETAIL")}</span>
      <h1>{title}</h1>
      <p>{description}</p>
    </div>
  );

  const renderProductDetail = (product: Product) => {
    const name = en ? product.nameEn : product.name;
    const isFav = favorites.includes(product.id);
    const related = products.filter((p) => p.id !== product.id).slice(0, 4);

    return (
      <>
        <div className="v-product-back">
          <button className="v-text-btn" onClick={() => go("shop")}>
            {en ? <ArrowLeft size={14} /> : <ArrowRight size={14} />}
            {t("العودة إلى المتجر", "Back to boutique")}
          </button>
        </div>
        <section className="v-product-detail">
          <div className="v-product-gallery">
            <img src={product.image} alt={name} />
            {product.label && (
              <span className="v-product-tag">{en ? product.labelEn : product.label}</span>
            )}
          </div>
          <div className="v-product-info">
            <span className="v-eyebrow">
              {en ? product.categoryEn.toUpperCase() : product.category}
            </span>
            <h1>{name}</h1>
            <div className="v-product-detail-price">
              {formatPrice(product.price, currency, rates, lang)}
            </div>
            <p className="v-product-desc">
              {en ? product.descriptionEn : product.description}
            </p>
            <div className="v-product-specs">
              <div className="v-product-spec-row">
                <span>{t("الخامة واللون", "Material & finish")}</span>
                <strong>{en ? product.noteEn : product.note}</strong>
              </div>
              <div className="v-product-spec-row">
                <span>{t("الأبعاد", "Dimensions")}</span>
                <strong>{en ? product.dimensionsEn : product.dimensions}</strong>
              </div>
              <div className="v-product-spec-row">
                <span>{t("الفئة", "Category")}</span>
                <strong>{en ? product.categoryEn : product.category}</strong>
              </div>
            </div>
            <div className="v-product-actions">
              <button className="v-btn" onClick={() => addToCart(product.id)}>
                <ShoppingBag size={15} />
                {t("أضيفي إلى الحقيبة", "Add to bag")}
              </button>
              <button
                className="v-btn v-outline"
                onClick={() => toggleFavorite(product.id)}
              >
                <Heart size={15} fill={isFav ? "currentColor" : "none"} />
                {isFav
                  ? t("في المفضلة", "Saved in favourites")
                  : t("أضيفي إلى المفضلة", "Save to favourites")}
              </button>
            </div>
          </div>
        </section>
        <section className="v-section">
          <div className="v-section-head">
            <div>
              <span className="v-eyebrow">{t("اختيارات مشابهة", "YOU MAY ALSO LIKE")}</span>
              <h2>{t("قطع أخرى من VÉRA", "More from VÉRA")}</h2>
            </div>
          </div>
          {productGrid(related)}
        </section>
      </>
    );
  };

  const renderHome = () => (
    <>
      <section className={`v-hero${en ? " v-hero-en" : " v-hero-ar"}`}>
        <div className="v-hero-copy">
          <span className="v-eyebrow">{t("دار VÉRA · الكويت", "THE HOUSE OF VÉRA · KUWAIT")}</span>
          <h1 className="v-hero-brand">
            VÉRA<span>{t("أناقة في كل تفصيل", "Elegance in Every Detail.")}</span>
          </h1>
          <p className="v-copy">
            {t(
              "حقائب تُصاغ لترافق أيامكِ الجميلة؛ أناقة هادئة، وحرفية تمنح كل تفصيل مكانه.",
              "Handbags made for your most beautiful days — quiet elegance, considered craft, and a place for every detail.",
            )}
          </p>
          <div className="v-hero-actions">
            <button className="v-btn" onClick={() => go("shop")}>
              {t("اكتشفي الحقائب", "Discover the bags")} <ArrowLeft size={15} />
            </button>
            <button className="v-text-btn" onClick={() => go("collection")}>
              {t("حكاية المجموعة", "The collection story")} <ArrowLeft size={14} />
            </button>
          </div>
        </div>
        <div className="v-hero-img">
          <img
            src={img("vera-hero.jpg")}
            alt={t("حقيبة VÉRA جلدية في ضوء مرسم دافئ", "A VÉRA leather handbag in warm atelier light")}
          />
        </div>
      </section>
      <section className="v-section">
        <div className="v-section-head">
          <div>
            <span className="v-eyebrow">{t("اختيارات الدار", "HOUSE FAVOURITES")}</span>
            <h2>{t("الأكثر تميزاً", "Most loved")}</h2>
            <p>{t("قطع محبوبة، صُممت لتدوم أكثر من موسم.", "Beloved pieces, designed to outlast a season.")}</p>
          </div>
          <button className="v-text-btn" onClick={() => go("shop")}>
            {t("تصفحي المتجر", "Explore the boutique")} <ArrowLeft size={14} />
          </button>
        </div>
        {productGrid(featured)}
      </section>
      <section className="v-story-band">
        <div className="v-story-image">
          <img
            src={img("vera-product-3.jpg")}
            alt={t("حقيبة ماريسا بتصميم عملي وأنيق", "The Marisa tote, practical and elegant")}
            loading="lazy"
          />
        </div>
        <div className="v-story-copy">
          <span className="v-eyebrow">{t("تفاصيل مدروسة", "CONSIDERED DETAILS")}</span>
          <h2>{en ? "Room for beauty, every day." : <>للجمال مساحة<br />في كل يوم.</>}</h2>
          <p>
            {t(
              "من صباحٍ يبدأ على مهل إلى أمسية لا تُنسى، نصمم قطعاً تمنح الإطلالة ثقة هادئة وتحمل أساسيات يومكِ برشاقة.",
              "From a slow morning to an unforgettable evening, each piece brings quiet confidence and carries the essentials with ease.",
            )}
          </p>
          <button className="v-text-btn" onClick={() => go("about")}>
            {t("تعرّفي إلى VÉRA", "Discover VÉRA")} <ArrowLeft size={14} />
          </button>
        </div>
      </section>
      <section className="v-section">
        <div className="v-section-head">
          <div>
            <span className="v-eyebrow">{t("وصلت حديثاً", "JUST ARRIVED")}</span>
            <h2>{t("فصل جديد من الأناقة", "A new chapter in elegance")}</h2>
            <p>{t("إصدارات الموسم بلمساتها الهادئة.", "The season’s newest pieces, in their quietest form.")}</p>
          </div>
          <button className="v-text-btn" onClick={() => go("shop")}>
            {t("كل الحقائب", "View all bags")} <ArrowLeft size={14} />
          </button>
        </div>
        {productGrid(latest)}
      </section>
      <div className="v-manifesto">
        <small>VÉRA · EST. WITH CARE</small>
        <blockquote>
          {t(
            "“لا تحتاج الأناقة إلى أن ترفع صوتها؛ يكفي أن تتقن التفاصيل.”",
            "“Elegance need not raise its voice; it only needs to get the details right.”",
          )}
        </blockquote>
        <button className="v-text-btn" onClick={() => go("collection")}>
          {t("اكتشفي حكاية المجموعة", "Discover the collection story")} <ArrowLeft size={14} />
        </button>
      </div>
    </>
  );

  const renderShop = (favoriteMode = false) => (
    <>
      {pageIntro(
        favoriteMode ? t("قائمة المفضلة", "Your favourites") : t("حقائب الدار", "The handbag collection"),
        favoriteMode
          ? t("قطع اخترتِ الاحتفاظ بها هنا، لتعودي إليها متى شئتِ.", "Pieces you have saved, ready whenever you are.")
          : t("اختاري رفيقتكِ القادمة من تصاميم VÉRA المصنوعة بعناية لترافق إيقاع يومكِ.", "Find your next everyday companion among VÉRA’s thoughtfully made designs."),
      )}
      <div className="v-filterbar">
        <div className="v-filters">
          {categories.map((item) => (
            <button
              key={item}
              className={`v-filter${category === item ? " active" : ""}`}
              onClick={() => setCategory(item)}
            >
              {en
                ? ({ "الكل": "All", "كلاسيكية": "Classic", "كتف": "Shoulder", "كبيرة": "Tote", "كروس": "Crossbody", "مناسبات": "Occasion" } as Record<string, string>)[item]
                : item}
            </button>
          ))}
        </div>
        <label className="v-search">
          <Search size={15} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("ابحثي عن حقيبتكِ", "Search handbags")}
            aria-label={t("ابحثي عن حقيبة بالاسم", "Search bags by name")}
          />
          <button
            aria-label={t("مسح البحث", "Clear search")}
            onClick={() => setQuery("")}
            style={{ border: 0, background: "none", cursor: "pointer", padding: 0 }}
          >
            {query && <X size={14} />}
          </button>
        </label>
      </div>
      {visibleProducts.length ? (
        productGrid(visibleProducts)
      ) : (
        <div className="v-empty">
          <h3>
            {favoriteMode && !favorites.length
              ? t("لم تحفظي أي حقيبة بعد", "No saved handbags yet")
              : t("لم نجد ما تبحثين عنه", "No bags found")}
          </h3>
          <p>
            {favoriteMode && !favorites.length
              ? t("اضغطي على القلب بجانب أي تصميم ليبقى قريباً منكِ.", "Tap the heart on any design to keep it close.")
              : t("جرّبي اسماً آخر أو اختاري تصنيفاً مختلفاً.", "Try another name or choose a different category.")}
          </p>
          <button
            className="v-btn v-outline"
            onClick={() => (favoriteMode ? go("shop") : (setQuery(""), setCategory("الكل")))}
          >
            {favoriteMode ? t("استكشفي الحقائب", "Explore handbags") : t("عرض كل التصاميم", "View all designs")}
          </button>
        </div>
      )}
    </>
  );

  const renderCollection = () => (
    <>
      <section className="v-collection-hero">
        <div className="v-collection-hero-copy">
          <span className="v-eyebrow">{t("مجموعة 01 · 2025", "COLLECTION 01 · 2025")}</span>
          <h1>{en ? <>Between morning<br />light and evening.</> : <>بين ضوء الصباح<br />ووهج المساء.</>}</h1>
          <p>
            {t(
              "مجموعة تستلهم إيقاع المرأة العصرية في الكويت؛ ألوانٌ من الحجر والجلد، وخطوطٌ أنثوية تعرف كيف تجمع بين الحضور وسهولة الحركة.",
              "Inspired by the rhythm of the modern woman in Kuwait: tones of stone and leather, and feminine silhouettes that balance presence with ease.",
            )}
          </p>
          <button className="v-btn" style={{ alignSelf: "flex-start", marginTop: 14 }} onClick={() => go("shop")}>
            {t("تصفحي المجموعة", "Explore the collection")} <ArrowLeft size={15} />
          </button>
        </div>
        <img src={img("vera-hero.jpg")} alt={t("من أجواء مجموعة VÉRA الجديدة", "A glimpse of the new VÉRA collection")} />
      </section>
      <section className="v-collection-note">
        <div>
          <span className="v-eyebrow">{t("المجموعة كما نراها", "OUR COLLECTION, CONSIDERED")}</span>
          <h2>{en ? <>Elegance in<br />your rhythm.</> : <>أناقة تعرف<br />إيقاعكِ.</>}</h2>
          <p>
            {t(
              "في هذه المجموعة، تلتقي البنية الواضحة بملمس الجلد اللين. درجات الشوكولاتة والعاجي والرملي تمنح كل قطعة حضوراً طبيعياً، بينما تمنحها التفاصيل المعدنية الهادئة لمسة من الضوء.",
              "Here, sculptural lines meet supple leather. Chocolate, ivory and sand lend each piece a natural presence; quiet metal details bring a little light.",
            )}
          </p>
          <p>
            {t(
              "صُممت كل حقيبة لتنتقل معكِ بين لحظات اليوم بلا تكلف، وتبقى اختياراً تحبين العودة إليه.",
              "Each bag moves with you through the day, an effortless piece you will return to.",
            )}
          </p>
        </div>
        <div className="v-note-mark">
          <span>{en ? <>Elegance in<br />Every Detail.</> : <>أناقة في<br />كل تفصيل.</>}</span>
        </div>
      </section>
      <section className="v-section">
        <div className="v-section-head">
          <div>
            <span className="v-eyebrow">{t("اختاري قصتكِ", "FIND YOUR STORY")}</span>
            <h2>{t("قطع من المجموعة", "Pieces from the collection")}</h2>
          </div>
        </div>
        {productGrid(products.slice(0, 4))}
      </section>
    </>
  );

  const renderAbout = () => (
    <>
      <section className="v-about-hero">
        <img
          src={img("vera-product-6.jpg")}
          alt={t("حرفية جلدية مستوحاة من مشاغل أوروبا", "Leather craftsmanship inspired by European ateliers")}
        />
        <div className="v-about-hero-copy">
          <span className="v-eyebrow">{t("حكاية VÉRA", "THE VÉRA STORY")}</span>
          <h1>{en ? <>Beauty in<br />what endures.</> : <>الجمال في<br />ما يدوم.</>}</h1>
          <p>
            {t(
              "VÉRA دار حقائب نسائية تستلهم هدوء الحرفية الأوروبية وتعيد قراءته بروح المرأة المعاصرة في الكويت.",
              "VÉRA is a house of handbags inspired by the quiet craft of Europe, reimagined for the modern woman in Kuwait.",
            )}
          </p>
        </div>
      </section>
      <section className="v-prose">
        <span className="v-eyebrow" style={{ justifyContent: "center" }}>{t("رؤيتنا", "OUR POINT OF VIEW")}</span>
        <h2>{t("كلاسيكية، لكن لا تقف عند زمن.", "Classic, never bound by time.")}</h2>
        <p>
          {t(
            "نؤمن بأن الحقيبة الجميلة ليست تفصيلاً عابراً؛ إنها رفيقة يومية تجمع بين التصميم الأنيق والعملية الصادقة. لذلك نختار خطوطاً واضحة، خامات ذات ملمس غني، ومساحات مدروسة لترافق تفاصيل الحياة الحقيقية. نبحث عن التوازن بين ما هو خالد وما هو جديد، ونترك للمرأة أن تمنح كل قطعة حكايتها الخاصة.",
            "We believe a beautiful handbag is more than an accessory — it is an everyday companion where considered design meets genuine function. We choose clear lines, rich textures and thoughtful proportions for real life. Balancing the timeless with the new, we leave room for every woman to make each piece her own.",
          )}
        </p>
      </section>
      <div className="v-values">
        <div className="v-value">
          <strong>{t("تفاصيل لها معنى", "Details with meaning")}</strong>
          <p>{t("كل خط وإغلاق ولمسة معدنية موجودة لسبب، لا للزينة وحدها.", "Every line, clasp and metal detail has a purpose beyond adornment.")}</p>
        </div>
        <div className="v-value">
          <strong>{t("جمال عملي", "Beauty in practice")}</strong>
          <p>{t("أناقة تنتمي إلى يومكِ، لا إلى مناسبة واحدة فقط.", "Elegance made for your everyday, not just a special occasion.")}</p>
        </div>
        <div className="v-value">
          <strong>{t("ثقة هادئة", "Quiet confidence")}</strong>
          <p>{t("تصميم يلفت النظر برقيّه، ويمنحكِ مساحة لتكوني أنتِ.", "A graceful presence that leaves room for you to be yourself.")}</p>
        </div>
      </div>
    </>
  );

  const renderContact = () => (
    <>
      {pageIntro(
        t("يسعدنا لقاؤكِ", "We would love to hear from you"),
        t("للاستفسارات حول التصاميم أو لمشاركة رأيكِ، اتركي لنا رسالة عبر النموذج.", "For design enquiries or to share a thought, leave us a note using the form."),
      )}
      <section className="v-contact-layout">
        <div className="v-contact-intro">
          <h2>{t("حديثٌ على مهل.", "A note, at your leisure.")}</h2>
          <p>{t("نقدّر كل رسالة تصلنا. املئي الحقول وسنتحقق من رسالتكِ مباشرة.", "We appreciate every note. Fill in the fields to validate your message.")}</p>
          <p className="v-form-note">
            {t(
              "تنويه: هذا نموذج تفاعلي للعرض فقط؛ لا تُرسل الرسائل عبر البريد الإلكتروني.",
              "Please note: this is an interactive showcase form; messages are not sent by email.",
            )}
          </p>
        </div>
        <form
          className="v-form"
          onSubmit={(event) => {
            event.preventDefault();
            setContactNotice(
              t(
                "تم التحقق من بيانات رسالتكِ بنجاح. (هذا نموذج عرض تفاعلي ولا يُرسل بريداً فعلياً.)",
                "Your message details are valid. (This is an interactive showcase and does not send email.)",
              ),
            );
          }}
        >
          <label className="v-field">
            {t("الاسم", "Name")}
            <input name="name" type="text" placeholder={t("اسمكِ", "Your name")} required minLength={2} />
          </label>
          <label className="v-field">
            {t("البريد الإلكتروني", "Email address")}
            <input name="email" type="email" placeholder="name@example.com" required />
          </label>
          <label className="v-field">
            {t("رسالتكِ", "Your message")}
            <textarea name="message" placeholder={t("كيف يمكننا مساعدتكِ؟", "How may we help?")} rows={5} required minLength={10} />
          </label>
          {contactNotice && <p className="v-form-note" role="status">{contactNotice}</p>}
          <button className="v-btn" type="submit" style={{ justifySelf: "start" }}>
            {t("إرسال الرسالة", "Send message")} <ArrowLeft size={14} />
          </button>
        </form>
      </section>
    </>
  );

  const localizedNav: Record<View, string> = {
    home: t("الرئيسية", "Home"),
    shop: t("المتجر", "Shop"),
    collection: t("مجموعتنا", "Collection"),
    about: t("من نحن", "Our story"),
    contact: t("تواصل معنا", "Contact"),
    favorites: t("المفضلة", "Favourites"),
  };

  return (
    <div className="vera" dir={en ? "ltr" : "rtl"} lang={lang} style={{ direction: en ? "ltr" : "rtl" }}>
      <div className="v-topline">
        {t(
          `توصيل مجاني داخل الكويت للطلبات بقيمة ${formatPrice(75, currency, rates, lang)} وأكثر`,
          `Complimentary delivery in Kuwait on orders over ${formatPrice(75, currency, rates, lang)}`,
        )}
      </div>

      {ratesError && currency !== "KWD" && (
        <div className="v-rate-banner" role="alert">
          <span>
            {t(
              "تعذر الاتصال بخدمة أسعار الصرف حالياً؛ يتم عرض الأسعار بالدينار الكويتي (KWD).",
              "Unable to reach the exchange rate service right now; displaying prices in KWD.",
            )}
          </span>
          <button type="button" onClick={() => void refetchRates()}>
            {t("إعادة المحاولة", "Retry")}
          </button>
        </div>
      )}

      <header className="v-header">
        <div className="v-head-inner">
          <div className="v-head-top">
            <button className="v-wordmark" onClick={() => go("home")} aria-label={t("الرئيسية", "Home")}>
              VÉRA<small>{t("أناقة في كل تفصيل", "Elegance in Every Detail.")}</small>
            </button>
            <div className="v-tools">
              <div className="v-currency-wrap">
                <select
                  className="v-currency-select"
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                  aria-label={t("اختيار العملة", "Select currency")}
                  disabled={ratesLoading && currency === "KWD" ? false : false}
                >
                  {SUPPORTED_CURRENCIES.map((code) => (
                    <option key={code} value={code}>
                      {code}
                    </option>
                  ))}
                </select>
                <ChevronDown size={12} className="v-currency-chevron" />
              </div>
              <button
                className="v-language"
                style={{ border: "1px solid var(--v-line)", background: "transparent", padding: "7px 10px", fontSize: 11, cursor: "pointer" }}
                onClick={() => setLang(en ? "ar" : "en")}
                aria-label={t("التبديل إلى الإنجليزية", "Switch to Arabic")}
                title={t("التبديل إلى الإنجليزية", "Switch to Arabic")}
              >
                {en ? "العربية" : "EN"}
              </button>
              <button
                className="v-iconbtn v-mobile-menu"
                onClick={() => setMenuOpen(!menuOpen)}
                aria-label={menuOpen ? t("إغلاق القائمة", "Close menu") : t("فتح القائمة", "Open menu")}
              >
                {menuOpen ? <X size={19} /> : <Menu size={19} />}
              </button>
              <button className="v-iconbtn" onClick={() => go("shop")} aria-label={t("البحث عن حقيبة", "Search handbags")}>
                <Search size={19} strokeWidth={1.5} />
              </button>
              {currentUser ? (
                <div className="v-nav-user">
                  <button
                    className="v-nav-user-btn"
                    onClick={() => setAccountOpen(true)}
                    aria-label={t("حسابكِ", "Your account")}
                    title={currentUser.email}
                  >
                    <User size={16} strokeWidth={1.5} />
                    <span className="v-nav-user-name">
                      {currentUser.fullName || currentUser.email}
                    </span>
                  </button>
                  <button
                    className="v-nav-logout"
                    onClick={() => void handleHeaderLogout()}
                    disabled={logoutMutation.isPending}
                    aria-label={t("تسجيل الخروج", "Sign out")}
                    title={t("تسجيل الخروج", "Sign out")}
                  >
                    <LogOut size={13} strokeWidth={1.5} />
                    <span>{t("خروج", "Sign out")}</span>
                  </button>
                </div>
              ) : (
                <button
                  className="v-iconbtn"
                  onClick={() => setAccountOpen(true)}
                  aria-label={t("تسجيل الدخول", "Sign in")}
                  title={t("حساب VÉRA", "VÉRA Account")}
                >
                  <User size={19} strokeWidth={1.5} />
                </button>
              )}
              <button className="v-iconbtn" onClick={() => go("favorites")} aria-label={`${localizedNav.favorites}, ${favorites.length}`}>
                <Heart size={19} strokeWidth={1.5} />
                {favorites.length > 0 && <span className="v-badge">{favorites.length}</span>}
              </button>
              <button className="v-iconbtn" onClick={() => setCartOpen(true)} aria-label={`${t("حقيبة التسوق", "Shopping bag")}, ${cartCount}`}>
                <ShoppingBag size={19} strokeWidth={1.5} />
                {cartCount > 0 && <span className="v-badge">{cartCount}</span>}
              </button>
            </div>
          </div>
          <nav className="v-nav" aria-label={t("التنقل الرئيسي", "Main navigation")}>
            {navItems.map((item) => (
              <button
                key={item.id}
                className={!selectedProduct && view === item.id ? "active" : ""}
                onClick={() => go(item.id)}
              >
                {localizedNav[item.id]}
              </button>
            ))}
            <button
              type="button"
              className="v-nav-assistant"
              onClick={() => setAssistantOpen(true)}
            >
              <Sparkles size={13} strokeWidth={1.6} />
              <span>{t("مساعد التسوق الذكي", "AI Stylist")}</span>
            </button>
          </nav>
          {menuOpen && (
            <nav className="v-mobile-nav" aria-label={t("التنقل الرئيسي", "Main navigation")}>
              {navItems.map((item) => (
                <button key={item.id} onClick={() => go(item.id)}>
                  {localizedNav[item.id]}
                </button>
              ))}
              <button
                type="button"
                className="v-mobile-assistant"
                onClick={() => {
                  setMenuOpen(false);
                  setAssistantOpen(true);
                }}
              >
                <Sparkles size={14} strokeWidth={1.6} />
                <span>{t("مساعد التسوق الذكي", "AI Stylist")}</span>
              </button>
              {currentUser && (
                <button
                  type="button"
                  className="v-mobile-assistant"
                  onClick={() => {
                    setMenuOpen(false);
                    void handleHeaderLogout();
                  }}
                >
                  <LogOut size={14} strokeWidth={1.6} />
                  <span>
                    {t("تسجيل الخروج", "Sign out")} ({currentUser.fullName || currentUser.email})
                  </span>
                </button>
              )}
            </nav>
          )}
        </div>
      </header>
      <main className="v-main">
        {selectedProduct ? (
          renderProductDetail(selectedProduct)
        ) : (
          <>
            {view === "home" && renderHome()}
            {view === "shop" && renderShop()}
            {view === "favorites" && renderShop(true)}
            {view === "collection" && renderCollection()}
            {view === "about" && renderAbout()}
            {view === "contact" && renderContact()}
          </>
        )}
        <section className="v-news">
          <div>
            <h3>{t("لحظات VÉRA", "VÉRA moments")}</h3>
            <p>{t("اكتشفي تصاميم الدار وحكاية كل مجموعة من هنا.", "Explore the house’s designs and stories right here.")}</p>
          </div>
          <button className="v-btn v-outline" onClick={() => go("collection")}>
            {t("اكتشفي المجموعة", "Explore the collection")} <ArrowLeft size={14} />
          </button>
        </section>
        <footer className="v-footer">
          <div>
            <div className="v-footer-logo">VÉRA</div>
            <div className="v-footer-tag">{t("أناقة في كل تفصيل", "Elegance in Every Detail.")}</div>
          </div>
          <div className="v-footer-nav">
            {navItems.map((item) => (
              <button key={item.id} onClick={() => go(item.id)}>
                {localizedNav[item.id]}
              </button>
            ))}
          </div>
          <div>{t("صُنعت بعناية · الكويت", "Made with care · Kuwait")}</div>
        </footer>
      </main>

      <ShoppingAssistant
        open={assistantOpen}
        onOpenChange={setAssistantOpen}
        lang={lang}
        currency={currency}
        rates={rates}
        catalog={products}
        onAddToCart={addToCart}
        onSelectProduct={openProduct}
      />

      <AccountDrawer
        open={accountOpen}
        onOpenChange={setAccountOpen}
        lang={lang}
        user={currentUser}
        favoritesCount={favorites.length}
        onAuthChange={handleAuthChange}
        onOpenFavorites={() => go("favorites")}
      />

      {cartOpen && (
        <div
          className="v-drawer-backdrop"
          onClick={(event) => {
            if (event.target === event.currentTarget) setCartOpen(false);
          }}
        >
          <aside className="v-drawer" role="dialog" aria-modal="true" aria-label={t("حقيبة التسوق", "Shopping bag")}>
            <div className="v-drawer-head">
              <h2>
                {t("حقيبتكِ", "Your bag")}{" "}
                <span style={{ font: "12px 'DM Sans'", color: "var(--v-muted)" }}>({cartCount})</span>
              </h2>
              <button className="v-close" onClick={() => setCartOpen(false)} aria-label={t("إغلاق", "Close")}>
                <X size={20} />
              </button>
            </div>
            <div className="v-cart-list">
              {cart.length ? (
                cart.map((item) => {
                  const product = products.find((p) => p.id === item.id);
                  if (!product) return null;
                  return (
                    <div className="v-cart-row" key={item.id}>
                      <img src={product.image} alt={en ? product.nameEn : product.name} />
                      <div>
                        <h4>{en ? product.nameEn : product.name}</h4>
                        <small>{formatPrice(product.price, currency, rates, lang)}</small>
                        <div className="v-qty">
                          <button onClick={() => adjustQuantity(item.id, -1)} aria-label={t("تقليل الكمية", "Decrease quantity")}>
                            <Minus size={12} />
                          </button>
                          <span>{item.quantity}</span>
                          <button onClick={() => adjustQuantity(item.id, 1)} aria-label={t("زيادة الكمية", "Increase quantity")}>
                            <Plus size={12} />
                          </button>
                        </div>
                      </div>
                      <button
                        className="v-remove"
                        onClick={() => removeFromCart(item.id)}
                        aria-label={`${t("إزالة", "Remove")} ${en ? product.nameEn : product.name}`}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  );
                })
              ) : (
                <div className="v-empty" style={{ margin: "26px 0" }}>
                  <h3>{t("حقيبتكِ بانتظار اختياركِ", "Your bag awaits")}</h3>
                  <p>{t("ابدئي باكتشاف القطع التي تناسبكِ.", "Discover the pieces made for you.")}</p>
                  <button
                    className="v-text-btn"
                    onClick={() => {
                      setCartOpen(false);
                      go("shop");
                    }}
                  >
                    {t("تصفحي الحقائب", "Explore handbags")} <ArrowLeft size={14} />
                  </button>
                </div>
              )}
            </div>
            {cart.length > 0 && (
              <div className="v-cart-bottom">
                <div className="v-total-line">
                  <span>{t("الإجمالي", "Total")}</span>
                  <strong>{formatPrice(total, currency, rates, lang)}</strong>
                </div>
                <button
                  className="v-btn"
                  style={{ width: "100%" }}
                  onClick={() =>
                    setToast(
                      t(
                        "الدفع الإلكتروني غير مفعّل في هذا العرض التعريفي.",
                        "Online checkout is not enabled in this showcase.",
                      ),
                    )
                  }
                >
                  {t("الدفع غير مفعّل في العرض", "Checkout unavailable in showcase")}
                </button>
                <p className="v-cart-disclaimer">
                  {t("عرض تسوق تفاعلي بدون دفع فعلي.", "Interactive shopping showcase without live payment.")}
                </p>
              </div>
            )}
          </aside>
        </div>
      )}
      {toast && (
        <div className="v-toast" role="status">
          {toast}
        </div>
      )}
    </div>
  );
}

export default Boutique;
