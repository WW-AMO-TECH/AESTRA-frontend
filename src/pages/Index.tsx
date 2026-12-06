import { ReactNode, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";
import { motion } from "framer-motion";
import {
  ArrowRight, ArrowUp, CheckCircle2, ChevronLeft, ChevronRight, CreditCard, Headset,
  Mail, ShieldCheck, ShoppingBag, Sparkles, Tag, Truck, Users,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ProductCard from "@/components/ProductCard";
import axios from "@/api/axios";

const API_URL = "https://aestra.onrender.com";
const assetUrl = (path: string) => (path.startsWith("http") ? path : `${API_URL}${path}`);

const WRAP = "mx-auto w-full max-w-[1500px] px-3";
const SOFT = "bg-[#edf8f1] dark:bg-primary/10";

type Product = {
  id: number;
  name: string;
  price: number;
  image: string;
  tag?: string;
  brand?: { name?: string; logo_url?: string };
  rating?: number | null;
  reviews_count?: number;
  condition?: "Original" | "Refurbished";
  grade?: "New" | "A" | "B" | "C";
  discount_percentage?: number;
};

type Brand = { id: number; name: string; slug: string; logo?: string | null; status: boolean };

/* ---------- DATA ---------- */
const heroSlides = [
  ["New collection", "Upgrade your tech lifestyle.", "Smartphones, laptops, audio and more from trusted sellers.", "/hero-phone.png", "Shop Phones", "Phones"],
  ["Student deal", "Work smarter. Go further.", "Powerful laptops for school, work and creativity.", "/hero-laptop.png", "Shop Laptops", "Laptops"],
  ["Premium audio", "Sound that moves you.", "Premium headphones and audio devices for every day.", "/hero-headphones.png", "Shop Audio", "Headphones"],
  ["Smart technology", "Stay connected. Stay ahead.", "Smart watches built for health and productivity.", "/hero-watch.png", "Shop Watches", "Smart%20Watches"],
];

const dealSlides = [
  ["Deal of the week", "Save up to 30%", "Get more for less on selected gadgets and accessories.", "/16 pro var.png", "Shop Deals", "deals"],
  ["Just dropped", "Fresh tech. Fresh arrivals.", "The latest gadgets newly added to our marketplace.", "/hero-phone.png", "Explore New Arrivals", "newest"],
];

const perks = [
  { icon: Truck, title: "Fast Delivery", description: "Nationwide delivery" },
  { icon: ShieldCheck, title: "Quality Assured", description: "Shop with confidence" },
  { icon: CreditCard, title: "Secure Payment", description: "Protected checkout" },
  { icon: Headset, title: "Dedicated Support", description: "We're here to help" },
];

// const categories = [
//   ["📱", "Phones", "phones"], ["💻", "Laptops", "laptops"], ["🎧", "Headphones", "headphones"],
//   ["⌚", "Smart Watches", "smart-watches"], ["🔌", "Accessories", "accessories"], ["🔊", "Speakers", "speakers"],
//   ["📷", "Cameras", "cameras"], ["📺", "TV & Home", "tv"], ["🎮", "Gaming", "gaming"],
// ];

const promos = [
  ["Upgrade Your Tech", "Phones, laptops & gadgets", "/hero-phone.png", "Phones", "bg-[#e8f7df]"],
  ["Refresh Your Style", "Fashion, shoes & bags", "/Fashion.png", "Fashion", "bg-[#fff0eb]"],
  ["Make Your Home Better", "Furniture, kitchen & décor", "/hero-laptop.png", "Home%20%26%20Kitchen", "bg-[#f8f0e7]"],
];

// const sellerTools = [
//   [ShoppingBag, "Product Management"], [CreditCard, "Order Management"],
//   [Sparkles, "Sales Analytics"], [Users, "Customer Management"],
// ] as const;

const tabs = [["New Arrival", "New Arrivals"], ["Best Seller", "Best Sellers"], ["Trending", "Trending"]];

/* ---------- SHARED ---------- */
const SectionHeader = ({ title, subtitle, children }: { title: string; subtitle: string; children?: ReactNode }) => (
  <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
    <div>
      <h2 className="text-xl font-bold tracking-tight sm:text-2xl">{title}</h2>
      <p className="mt-1 text-xs text-muted-foreground sm:text-sm">{subtitle}</p>
    </div>
    {children ?? (
      <Link to="/products" className="flex items-center gap-1 text-xs font-semibold text-primary sm:text-sm">
        View All <ArrowRight size={14} />
      </Link>
    )}
  </div>
);

const Scroller = ({ children, className }: { children: ReactNode; className: string }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ left: false, right: false });

  const update = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    setEdges({ left: el.scrollLeft > 5, right: el.scrollLeft + el.clientWidth < el.scrollWidth - 5 });
  }, []);

  useEffect(() => {
    update();
    const observer = new ResizeObserver(update);
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [children, update]);

  const arrow = (dir: -1 | 1) => (
    <button
      type="button"
      aria-label={dir < 0 ? "Scroll left" : "Scroll right"}
      onClick={() => ref.current?.scrollBy({ left: dir * ref.current.clientWidth * 0.8, behavior: "smooth" })}
      className={`absolute top-1/2 z-10 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border bg-background shadow-md hover:bg-primary hover:text-primary-foreground sm:flex ${dir < 0 ? "left-1" : "right-1"}`}
    >
      {dir < 0 ? <ChevronLeft size={18} /> : <ChevronRight size={18} />}
    </button>
  );

  return (
    <div className="relative">
      <div ref={ref} onScroll={update} className={`grid snap-x snap-mandatory grid-flow-col gap-3 overflow-x-auto pb-2 scrollbar-hide ${className}`}>
        {children}
      </div>
      {edges.left && arrow(-1)}
      {edges.right && arrow(1)}
    </div>
  );
};

const ProductRow = ({ products, loading }: { products: Product[]; loading: boolean }) => {
  if (!loading && !products.length)
    return (
      <div className="rounded-2xl border bg-card px-5 py-12 text-center">
        <Tag size={28} className="mx-auto text-muted-foreground/40" />
        <p className="mt-3 text-sm text-muted-foreground">No products available here yet.</p>
        <Link to="/products" className="mt-3 inline-block text-sm font-semibold text-primary">Browse all products</Link>
      </div>
    );

  return (
    <Scroller className="auto-cols-[calc((100%-0.75rem)/2)] sm:auto-cols-[calc((100%-1.5rem)/3)] md:auto-cols-[calc((100%-2.25rem)/4)] xl:auto-cols-[calc((100%-3rem)/5)]">
      {loading
        ? [1, 2, 3, 4, 5].map((n) => <div key={n} className="aspect-[3/4] animate-pulse rounded-2xl bg-muted" />)
        : products.map((p, i) => (
            <div key={p.id} className="min-w-0 snap-start">
              <ProductCard product={p} index={i} />
            </div>
          ))}
    </Scroller>
  );
};

/* ---------- OPTIMIZED CAROUSELS ---------- */
const useCarousel = (delay: number) => {
  const [ref, api] = useEmblaCarousel(
    { loop: true },
    [
      Autoplay({
        delay,
        stopOnInteraction: false,
        stopOnMouseEnter: true,
      }),
    ]
  );

  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!api) return;

    const onSelect = () => {
      setIndex(api.selectedScrollSnap());
    };

    api.on("select", onSelect);
    onSelect();

    return () => {
      api.off("select", onSelect);
    };
  }, [api]);

  // Safely control autoplay through Embla
  useEffect(() => {
    if (!api) return;

    const updateAutoplay = () => {
      const autoplay = api.plugins().autoplay;

      if (!autoplay) return;

      if (
        document.hidden ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        autoplay.stop();
      } else {
        autoplay.play();
      }
    };

    updateAutoplay();

    document.addEventListener("visibilitychange", updateAutoplay);

    const motionQuery = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );

    motionQuery.addEventListener("change", updateAutoplay);

    return () => {
      document.removeEventListener("visibilitychange", updateAutoplay);
      motionQuery.removeEventListener("change", updateAutoplay);
    };
  }, [api]);

  return { ref, api, index };
};

const Hero = () => {
  const { ref, api, index } = useCarousel(5000);

  return (
    <section>
      <div className="relative overflow-hidden bg-gradient-to-br from-[#f5f8f6] to-[#e3f3e9] dark:from-[#171c1b] dark:to-[#1d2a24]">

        <div ref={ref} className="overflow-hidden">
          <div className="flex">

            {heroSlides.map(
              ([badge, title, text, image, cta, slug], i) => (
                <div
                  key={slug}
                  className="grid min-w-0 flex-[0_0_100%] items-center gap-2 px-5 pb-14 pt-6 text-center md:min-h-[420px] md:grid-cols-2 md:gap-6 md:px-10 md:text-left lg:min-h-[500px] lg:px-16"
                >
                  <img
                    src={image}
                    alt=""
                    loading={i === 0 ? "eager" : "lazy"}
                    decoding="async"
                    className="h-48 w-full object-contain drop-shadow-lg sm:h-64 md:order-2 md:h-80 lg:h-[400px]"
                  />

                  <div
                    className={`transition-[opacity,transform] duration-300 motion-reduce:transition-none ${
                      index === i
                        ? "translate-y-0 opacity-100"
                        : "translate-y-2 opacity-0"
                    }`}
                  >
                    <span className="inline-block rounded-full bg-primary/10 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-primary">
                      {badge}
                    </span>

                    <h1 className="mx-auto mt-3 max-w-xl text-3xl font-bold leading-tight tracking-tight sm:text-4xl md:mx-0 lg:text-6xl">
                      {title}
                    </h1>

                    <p className="mx-auto mt-3 max-w-md text-sm text-muted-foreground md:mx-0 lg:text-base">
                      {text}
                    </p>

                    <Link
                      to={`/products?category=${slug}`}
                      className="mt-5 inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-lg transition hover:-translate-y-0.5"
                    >
                      {cta}
                      <ArrowRight size={16} />
                    </Link>
                  </div>
                </div>
              )
            )}

          </div>
        </div>

        <div className="absolute inset-x-0 bottom-3 flex justify-center">
          {heroSlides.map((slide, i) => (
            <button
              key={slide[5]}
              type="button"
              aria-label={`Go to slide ${i + 1}`}
              aria-current={index === i ? "true" : undefined}
              onClick={() => api?.scrollTo(i)}
              className="p-1.5"
            >
              <span
                className={`block h-1.5 rounded-full transition-[width,background-color] duration-300 ${
                  index === i
                    ? "w-8 bg-primary"
                    : "w-1.5 bg-muted-foreground/30"
                }`}
              />
            </button>
          ))}
        </div>

      </div>
    </section>
  );
};

const DealBanner = () => {
  const { ref } = useCarousel(5500);

  return (
    <section className={`${WRAP} py-5`}>
      <div ref={ref} className="overflow-hidden rounded-3xl bg-foreground text-background">
        <div className="flex">
          {dealSlides.map(([label, title, text, image, cta, sort]) => (
            <div key={sort} className="flex min-w-0 flex-[0_0_100%] flex-col items-center gap-4 p-6 text-center sm:flex-row sm:p-10 sm:text-left lg:px-16">
              <div className="flex-1">
                <p className="text-[11px] font-bold uppercase tracking-widest text-primary">{label}</p>
                <h2 className="mt-2 text-2xl font-bold sm:text-3xl lg:text-5xl">{title}</h2>
                <p className="mt-2 text-sm opacity-70">{text}</p>
                <Link to={`/products?sort=${sort}`} className="mt-5 inline-flex items-center gap-2 rounded-xl bg-background px-5 py-3 text-sm font-semibold text-foreground">
                  {cta} <ArrowRight size={16} />
                </Link>
              </div>
              <img src={image} alt="" loading="lazy" className="h-44 w-full min-w-0 object-contain drop-shadow-2xl sm:h-56 sm:flex-1 lg:h-72" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

const CategorySection = () => (
  <section className="mx-auto max-w-[1500px] px-2 py-4 sm:px-6 lg:px-5 lg:py-10">
    {/* HEADER */}
    <div className="mb-6 flex items-end justify-between">
      <div>
        <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.18em] text-primary">
          Explore
        </p>

        <h2 className="text-xl font-bold tracking-tight sm:text-2xl">
          Shop by Category
        </h2>
      </div>

      <Link
        to="/products"
        className="group flex items-center gap-1.5 text-xs font-semibold text-primary transition-colors hover:text-primary/80 sm:text-sm"
      >
        All Categories

        <ArrowRight
          size={15}
          className="transition-transform duration-300 group-hover:translate-x-1"
        />
      </Link>
    </div>

    {/* CATEGORIES */}
    <div className="flex gap-5 overflow-x-auto pb-2 py-2 scrollbar-hide sm:gap-7 lg:grid lg:grid-cols-9 lg:gap-4 lg:overflow-visible">
      {[
        ["📱", "Phones", "phones"],
        ["💻", "Laptops", "laptops"],
        ["🎧", "Headphones", "headphones"],
        ["⌚", "Smart Watches", "smart-watches"],
        ["🔌", "Accessories", "accessories"],
        ["🔊", "Speakers", "speakers"],
        ["📷", "Cameras", "cameras"],
        ["📺", "TV & Home", "tv"],
        ["🎮", "Gaming", "gaming"],
      ].map(([icon, name, slug], index) => (
        <Link
          key={name}
          to={`/products?category=${slug}`}
          className="group flex min-w-[72px] flex-col items-center"
        >
          {/* ICON */}
          <div className="relative flex h-[58px] w-[58px] items-center justify-center rounded-full border border-border/70 bg-card text-xl shadow-[0_4px_16px_rgba(0,0,0,0.04)] transition-all duration-300 group-hover:-translate-y-1 group-hover:border-primary/30 group-hover:bg-primary/[0.06] group-hover:shadow-[0_8px_24px_rgba(0,0,0,0.08)]">
            <span className="transition-transform duration-300 group-hover:scale-110">
              {icon}
            </span>
          </div>

          {/* NAME */}
          <span className="mt-2 text-center text-[10px] font-medium leading-tight text-muted-foreground transition-colors duration-300 group-hover:text-primary sm:text-[11px]">
            {name}
          </span>
        </Link>
      ))}
    </div>
  </section>
);

const Promos = () => {
  const christmasStyles = [
    {
      card: "border-red-200 bg-gradient-to-br from-[#fff0ed] via-[#ffe1dc] to-[#f4bdb5]",
      badge: "bg-red-700 text-white",
      button: "bg-red-700 hover:bg-red-800",
      accent: "from-red-700 via-amber-400 to-red-700",
      label: "🎅 CHRISTMAS SALE",
    },
    {
      card: "border-emerald-800/20 bg-gradient-to-br from-[#064e3b] via-[#087451] to-[#0d6046]",
      badge: "bg-white/15 text-white",
      button: "bg-white text-emerald-900 hover:bg-emerald-50",
      accent: "from-emerald-900 via-amber-300 to-emerald-900",
      label: "🎄 FESTIVE PICKS",
    },
    {
      card: "border-amber-200 bg-gradient-to-br from-[#fff8e7] via-[#f9e8bf] to-[#eacb87]",
      badge: "bg-amber-700 text-white",
      button: "bg-amber-700 text-white hover:bg-amber-800",
      accent: "from-amber-600 via-yellow-200 to-amber-600",
      label: "✨ HOLIDAY SPECIAL",
    },
  ];

  const snowflakes = ["❄", "✳", "❅", "❄", "✧", "❅"];

  return (
    <section className={`${WRAP} py-7`} style={{ background: "var(--gradient-hero)" }}>
      <div className="grid gap-4 md:grid-cols-3">

        {promos.map(([title, text, image, slug], index) => {
          const style = christmasStyles[index % 3];
          const isRed = index % 3 === 0;
          const isGreen = index % 3 === 1;
          const isGold = index % 3 === 2;

          return (
            <Link
              key={slug}
              to={`/products?category=${slug}`}
              className={`group relative flex min-h-[185px] items-center overflow-hidden rounded-2xl border ${style.card} p-5 shadow-sm transition-all duration-500 hover:-translate-y-1 hover:shadow-xl`}
            >

              {/* ANIMATED SNOWFALL */}
              {snowflakes.map((flake, i) => (
                <span
                  key={i}
                  className={`pointer-events-none absolute z-[1] select-none ${
                    isGreen
                      ? "text-white/70"
                      : "text-slate-500/25"
                  } animate-christmas-snow`}
                  style={{
                    left: `${12 + i * 15}%`,
                    top: "-20px",
                    fontSize: `${12 + (i % 3) * 5}px`,
                    animationDelay: `${i * 1.1}s`,
                    animationDuration: `${5 + (i % 3) * 2}s`,
                  }}
                >
                  {flake}
                </span>
              ))}

              {/* RED CARD: CHRISTMAS LIGHTS */}
              {isRed && (
                <>
                  <div className="pointer-events-none absolute left-0 right-0 top-0 flex justify-around">
                    {["#dc2626", "#eab308", "#16a34a", "#dc2626", "#eab308"].map(
                      (color, i) => (
                        <span
                          key={i}
                          className="h-5 w-3 rounded-b-full shadow-sm animate-christmas-light"
                          style={{
                            background: color,
                            animationDelay: `${i * 0.25}s`,
                          }}
                        />
                      )
                    )}
                  </div>

                  {/* HANGING ORNAMENTS */}
                  <span className="absolute right-10 top-0 h-9 w-px bg-red-700/40" />
                  <span className="absolute right-[34px] top-9 h-7 w-7 rounded-full border-2 border-amber-400 bg-gradient-to-br from-red-400 to-red-800 shadow-lg animate-christmas-sway" />

                  <span className="absolute bottom-3 left-3 text-2xl opacity-50 animate-christmas-float">
                    🎁
                  </span>

                  <span className="absolute right-1/3 top-8 text-xl text-amber-500/70 animate-christmas-twinkle">
                    ✨
                  </span>
                </>
              )}

              {/* GREEN CARD: CHRISTMAS TREE */}
              {isGreen && (
                <>
                  <span className="pointer-events-none absolute right-2 top-2 text-5xl opacity-30 animate-christmas-sway">
                    🎄
                  </span>

                  <span className="pointer-events-none absolute bottom-2 left-2 text-3xl opacity-40 animate-christmas-float">
                    🎁
                  </span>

                  <span className="pointer-events-none absolute right-1/3 top-5 text-amber-300 animate-christmas-twinkle">
                    ✨
                  </span>

                  <span className="pointer-events-none absolute bottom-8 right-1/3 text-white/60 animate-christmas-twinkle">
                    ✧
                  </span>

                  <div className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full border border-white/10" />
                  <div className="pointer-events-none absolute -right-5 -top-5 h-24 w-24 rounded-full border border-white/10" />
                </>
              )}

              {/* GOLD CARD: GIFT & SPARKLES */}
              {isGold && (
                <>
                  <span className="pointer-events-none absolute right-4 top-2 text-3xl animate-christmas-float">
                    🎀
                  </span>

                  <span className="pointer-events-none absolute bottom-2 right-1/3 text-3xl animate-christmas-float">
                    🎁
                  </span>

                  {["✦", "✧", "✨", "✦"].map((spark, i) => (
                    <span
                      key={i}
                      className="pointer-events-none absolute text-amber-600/60 animate-christmas-twinkle"
                      style={{
                        left: `${40 + i * 12}%`,
                        top: `${15 + (i % 2) * 55}%`,
                        animationDelay: `${i * 0.5}s`,
                      }}
                    >
                      {spark}
                    </span>
                  ))}

                  <div className="pointer-events-none absolute -right-8 -bottom-10 h-32 w-32 rounded-full border-[12px] border-amber-500/10" />
                </>
              )}

              {/* CONTENT */}
              <div className="relative z-10 w-3/5 md:w-2/3 xl:w-3/5">

                <span className={`mb-2 inline-flex rounded-full px-2.5 py-1 text-[9px] font-extrabold tracking-wider ${style.badge}`}>
                  {style.label}
                </span>

                <h3 className={`text-base font-extrabold leading-tight lg:text-lg ${
                  isGreen ? "text-white" : "text-slate-900"
                }`}>
                  {title}
                </h3>

                <p className={`mt-1 text-xs leading-5 ${
                  isGreen ? "text-white/75" : "text-slate-700"
                }`}>
                  {text}
                </p>

                <span className={`mt-3 inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold shadow-md transition-all duration-300 group-hover:gap-3 ${style.button}`}>
                  Shop Now
                  <ArrowRight size={13} />
                </span>
              </div>

              {/* PRODUCT IMAGE */}
              <img
                src={image}
                alt=""
                loading="lazy"
                className="absolute bottom-0 right-1 z-[2] h-32 w-2/5 object-contain transition-transform duration-700 ease-out group-hover:scale-110 group-hover:-rotate-2 md:w-1/3 xl:w-2/5"
              />

              {/* BOTTOM FESTIVE STRIPE */}
              <div className={`absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r ${style.accent}`} />

            </Link>
          );
        })}
      </div>
    </section>
  );
};

// BRANDS
const Brands = () => {
  const [brands, setBrands] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(true);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    const fetchBrands = async () => {
      try {
        const { data } = await axios.get("/brands");

        setBrands(
          Array.isArray(data)
            ? data.filter((brand: Brand) => brand.status)
            : []
        );
      } catch (error) {
        console.error("Failed to load brands:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchBrands();
  }, []);

  if (!loading && !brands.length) return null;

  // Duplicate brands for seamless infinite scrolling
  const repeatedBrands = [...brands, ...brands, ...brands];

  return (
    <section className="overflow-hidden py-4 sm:py-6">
      <div className="mx-auto max-w-[1500px] px-4 sm:px-6 lg:px-10 xl:px-16">
        {loading ? (
          <div className="flex gap-3 overflow-hidden">
            {[1, 2, 3, 4, 5].map((item) => (
              <div
                key={item}
                className="h-16 w-[90px] shrink-0 animate-pulse rounded-xl bg-white/70 sm:h-20 sm:w-[120px]"
              />
            ))}
          </div>
        ) : (
          <div
            className="relative overflow-hidden"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
            onTouchStart={() => setIsPaused(true)}
            onTouchEnd={() => setIsPaused(false)}
          >
            {/* LEFT FADE */}
            <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-8 bg-gradient-to-r from-background to-transparent sm:w-12" />

            {/* MOVING TRACK */}
            <div
              className="flex w-max animate-brands-marquee"
              style={{
                animationPlayState: isPaused ? "paused" : "running",
              }}
            >
              {repeatedBrands.map((brand, index) => (
                <Link
                  key={`${brand.id}-${index}`}
                  to={`/products?brand=${encodeURIComponent(brand.slug)}`}
                  className="group mx-1.5 flex h-16 w-[90px] shrink-0 items-center justify-center sm:mx-2.5 sm:h-20 sm:w-[120px]"
                >
                  {brand.logo ? (
                    <img
                      src={
                        brand.logo.startsWith("http")
                          ? brand.logo
                          : `https://aestra.onrender.com/storage/${brand.logo}`
                      }
                      alt={brand.name}
                      loading="lazy"
                      className="max-h-9 max-w-[85px] object-contain opacity-95 grayscale-[15%] transition-all duration-500 ease-out group-hover:scale-110 group-hover:opacity-100 group-hover:grayscale-0 sm:max-h-10 sm:max-w-[105px]"
                    />
                  ) : (
                    <span className="text-xs font-semibold text-slate-500 transition-all duration-300 group-hover:scale-110 group-hover:text-primary sm:text-sm">
                      {brand.name}
                    </span>
                  )}
                </Link>
              ))}
            </div>

            {/* RIGHT FADE */}
            <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-8 bg-gradient-to-l from-background to-transparent sm:w-12" />
          </div>
        )}
      </div>
    </section>
  );
};

// SELLER BANNER
const SellerBanner = () => (
  <section className="mx-auto max-w-[1500px] px-4 sm:px-6 lg:px-8 pt-10">
    <div className="relative overflow-hidden rounded-2xl bg-[#eef8f1] px-6 py-8 sm:px-10 lg:px-12">
      <div className="absolute -bottom-24 -left-10 h-60 w-60 rounded-full bg-primary/10" />
      <div className="absolute -right-20 -top-28 h-72 w-72 rounded-full bg-primary/10" />

      <div className="relative z-10 grid items-center gap-8 lg:grid-cols-[1fr_1.2fr_1fr]">
        <div>
          <h2 className="mt-2 text-2xl font-bold leading-tight sm:text-3xl">
            Grow Your Busines
          </h2>

          <p className="mt-3 max-w-sm text-xs leading-5 text-muted-foreground">
            Reach thousands of customers and grow your online store with powerful seller tools.
          </p>

          <Link
            to="/seller/signup"
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-xs font-semibold text-primary-foreground"
          >
            Start Selling
            <ArrowRight size={14} />
          </Link>
        </div>

        <motion.div
          initial={{ opacity: 0, y: -80 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{
            duration: 0.8,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="hidden justify-center lg:flex"
        >
          <div className="w-full max-w-[430px] rounded-xl border bg-white p-4 shadow-xl">
            <div className="flex items-center justify-between border-b pb-3">
              <div className="flex items-center gap-2">
                <img
                  src="/LOGO-navbar.png" 
                  alt="SHOP2EASY Logo"
                  className="h-5 w-auto"
                />

                <span className="text-xs font-semibold">
                  Dashboard
                </span>
              </div>

              <motion.span
                initial={{ scale: 0 }}
                whileInView={{ scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 0.5, duration: 0.3 }}
                className="h-2 w-2 rounded-full bg-primary"
              />
            </div>

            <div className="grid grid-cols-2 gap-3 py-4">
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.25, duration: 0.5 }}
                className="rounded-lg bg-slate-50 p-3"
              >
                <p className="text-[9px] text-muted-foreground">
                  Total Sales
                </p>

                <p className="mt-1 text-sm font-bold">
                  ₦12,480,000
                </p>

                <p className="mt-1 text-[9px] text-primary">
                  +24%
                </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.35, duration: 0.5 }}
                className="rounded-lg bg-slate-50 p-3"
              >
                <p className="text-[9px] text-muted-foreground">
                  Total Orders
                </p>

                <p className="mt-1 text-sm font-bold">
                  42
                </p>

                <p className="mt-1 text-[9px] text-primary">
                  +18%
                </p>
              </motion.div>
            </div>

            <div className="flex h-24 items-end gap-2 rounded-lg bg-slate-50 p-3">
              {[30, 42, 35, 60, 52, 75, 68, 90].map(
                (height, index) => (
                  <motion.div
                    key={index}
                    initial={{ height: 0 }}
                    whileInView={{ height: `${height}%` }}
                    viewport={{ once: true, amount: 0.5 }}
                    transition={{
                      duration: 0.7,
                      delay: 0.55 + index * 0.08,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="flex-1 rounded-t bg-primary/70"
                  />
                )
              )}
            </div>
          </div>
        </motion.div>

        <div className="grid grid-cols-2 gap-3 text-xs sm:grid-cols-4 lg:grid-cols-2">
          {[
            { icon: ShoppingBag, text: "Product Management" },
            { icon: CreditCard, text: "Order Management" },
            { icon: Sparkles, text: "Sales Analytics" },
            { icon: Users, text: "Customer Management" },
          ].map((item) => (
            <div key={item.text} className="flex items-center gap-2">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10">
                <item.icon size={14} className="text-primary" />
              </div>

              <span className="font-medium">
                {item.text}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  </section>
);

// APP BANNER
const AppBanner = () => (
  <section className="mx-auto max-w-[1500px] px-4 py-5 sm:px-6 lg:px-8">
    <div className="relative overflow-hidden rounded-2xl bg-[#edf8f1] px-6 py-7 sm:px-10 lg:px-14">
      <div className="absolute -top-32 -left-12 h-60 w-60 rounded-full bg-primary/10" />
      <div className="absolute -right-20 -bottom-52 h-72 w-72 rounded-full bg-primary/10" />

      <div className="grid items-center gap-8 md:grid-cols-[180px_1fr_1fr]">
        <div className="hidden items-center justify-center md:flex">
          <motion.div
            animate={{
              rotate: [-8, -11, -5, -10, -6, -8],
              x: [0, -2, 2, -2, 2, 0],
            }}
            transition={{
              duration: 1.2,
              repeat: Infinity,
              repeatDelay: 2,
              ease: "easeInOut",
            }}
            className="relative h-34 w-20 rotate-[-8deg] rounded-2xl border-4 border-slate-800 bg-white shadow-xl"
          >
            <div className="mx-auto mt-2 h-1 w-7 rounded-full bg-slate-300" />

            <div className="mt-2 grid grid-cols-2 gap-1 p-2">
              {[1, 2, 3, 4, 5, 6].map((item) => (
                <div
                  key={item}
                  className="h-7 rounded bg-primary/10"
                />
              ))}
            </div>
          </motion.div>
        </div>

        <div>
          <h2 className="text-xl font-bold sm:text-2xl">
            Shop Anywhere
          </h2>

          <p className="mt-2 text-xs text-muted-foreground">
            Get the best shopping experience on your phone.
          </p>

          <div className="mt-5 flex gap-2">
            <div className="rounded-md bg-black px-4 py-2 text-white">
              <p className="text-[7px]">Download on the</p>
              <p className="text-xs font-semibold">App Store</p>
            </div>

            <div className="rounded-md bg-black px-4 py-2 text-white">
              <p className="text-[7px]">GET IT ON</p>
              <p className="text-xs font-semibold">Google Play</p>
            </div>
          </div>
        </div>

        <div className="hidden space-y-3 sm:block">
          {[
            "Exclusive app deals",
            "Faster checkout",
            "Order tracking",
            "Personalized recommendations",
          ].map((item) => (
            <div key={item} className="flex items-center gap-2 text-xs">
              <CheckCircle2 size={15} className="text-primary" />
              <span>{item}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  </section>
);

// NEWSLETTER
const Newsletter = () => (
  <section className="mx-auto max-w-[1500px] px-4 pb-6 sm:px-6 lg:px-8">
    <div className="relative overflow-hidden rounded-xl bg-[#edf8f1] px-5 py-4 sm:px-8">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10">
            <Mail size={17} className="text-primary" />
          </div>

          <div>
            <h3 className="text-xs font-bold sm:text-sm">
              Stay Updated
            </h3>

            <p className="text-[9px] text-muted-foreground sm:text-[10px]">
              Get notified about new products, exclusive deals and special offers.
            </p>
          </div>
        </div>

        <div className="flex w-full max-w-md">
          <input
            type="email"
            placeholder="Enter your email address"
            className="h-10 min-w-0 flex-1 rounded-l-lg border border-r-0 bg-white px-4 text-xs outline-none focus:border-primary"
          />

          <button
            type="button"
            className="rounded-r-lg bg-primary px-5 text-xs font-semibold text-primary-foreground"
          >
            Subscribe
          </button>
        </div>
      </div>
    </div>
  </section>
);

const BackToTop = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 500);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!visible) return null;

  return (
    <button type="button" aria-label="Back to top" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} className="fixed bottom-20 right-5 z-50 flex h-11 w-11 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg">
      <ArrowUp size={18} />
    </button>
  );
};

/* ---------- PAGE ---------- */
const Index = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState(tabs[0][0]);

  useEffect(() => {
    axios
      .get("/products")
      .then(({ data }) => {
        const list = Array.isArray(data) ? data : Array.isArray(data?.data) ? data.data : [];
        setProducts(
          list.map((p: any): Product => ({
            id: Number(p.id),
            name: p.name,
            price: Number(p.price),
            tag: p.tag,
            image: p.images?.length ? assetUrl(p.images[0].image_url) : "/placeholder.png",
            brand: { name: p.brand?.name, logo_url: p.brand?.logo_url },
            rating: p.rating ?? null,
            reviews_count: p.reviews_count ?? 0,
            condition: p.condition === "original" ? "Original" : "Refurbished",
            grade: p.grade,
            discount_percentage: Number(p.discount_percentage) || 0,
          }))
        );
      })
      .catch((error) => console.error("Failed to fetch products:", error))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen w-full md:pb-0">
      <Navbar />
      <main>
        <Hero />
        <Brands />
        <section className={`${WRAP} py-6`}>
          <SectionHeader title="Featured Products" subtitle="Handpicked gadgets worth checking out." />
          <ProductRow loading={loading} products={products.slice(0, 10)} />
        </section>
        <CategorySection />
        <DealBanner />
        <section className={`${WRAP} py-6`}>
          <SectionHeader title="Discover More" subtitle="Find something you'll love.">
            <div className="flex max-w-full overflow-x-auto rounded-full bg-secondary p-1 scrollbar-hide">
              {tabs.map(([value, label]) => (
                <button key={value} type="button" aria-pressed={tab === value} onClick={() => setTab(value)} className={`whitespace-nowrap rounded-full px-3 py-2 text-xs font-semibold sm:px-4 sm:text-sm ${tab === value ? "bg-primary text-primary-foreground shadow" : "text-muted-foreground"}`}>
                  {label}
                </button>
              ))}
            </div>
          </SectionHeader>
          <ProductRow key={tab} loading={loading} products={products.filter((p) => p.tag === tab).slice(0, 10)} />
        </section>
        <Promos />
        <SellerBanner />
        <AppBanner />
        <Newsletter />
      </main>
      <Footer />
      <BackToTop />
    </div>
  );
};

export default Index;