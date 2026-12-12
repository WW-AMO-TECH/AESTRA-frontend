import { ReactNode, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";
import { motion } from "framer-motion";
import {
  ArrowRight, ArrowUp, CheckCircle2, ChevronLeft, ChevronRight, CreditCard,
  Mail, ShoppingBag, Sparkles, Tag, Users, Zap,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import LiveChat from "@/pages/LiveChat";
import ProductCard from "@/components/ProductCard";
import axios from "@/api/axios";
import { formatPrice } from "@/lib/utils";

const API_URL = "https://aestra.onrender.com";
const assetUrl = (path: string) => (path.startsWith("http") ? path : `${API_URL}${path}`);
const WRAP = "mx-auto w-full max-w-[1500px] px-3";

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
  original_price?: number;
  is_flash_deal?: boolean | number | string;
  stock?: number;
};

type Brand = { id: number; name: string; slug: string; logo?: string | null; status: boolean };

const mapProduct = (p: any): Product => ({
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
  original_price: Number(p.original_price) || 0,
  is_flash_deal: p.is_flash_deal,
  stock: Number(p.stock) || 0,
});

const isFlash = (p: Product) => [true, 1, "1"].includes(p.is_flash_deal as any);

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

const categories = [
  ["📱", "Phones", "phones"], ["💻", "Laptops", "laptops"], ["🎧", "Headphones", "headphones"],
  ["⌚", "Smart Watches", "smart-watches"], ["🔌", "Accessories", "accessories"], ["🔊", "Speakers", "speakers"],
  ["📷", "Cameras", "cameras"], ["📺", "TV & Home", "tv"], ["🎮", "Gaming", "gaming"],
];

const promos = [
  {
    title: "Upgrade Your Tech", text: "Phones, laptops & gadgets", image: "/hero-phone.png", slug: "Phones",
    card: "border-red-200 bg-gradient-to-br from-[#fff0ed] via-[#ffe1dc] to-[#f4bdb5]",
    badge: "bg-red-700 text-white", button: "bg-red-700 hover:bg-red-800",
    accent: "from-red-700 via-amber-400 to-red-700", label: "🎅 CHRISTMAS SALE", dark: false,
    decor: [["🎁", "bottom-3 left-3 text-2xl opacity-50 animate-christmas-float"], ["✨", "right-1/3 top-8 text-xl text-amber-500/70 animate-christmas-twinkle"]],
  },
  {
    title: "Refresh Your Style", text: "Fashion, shoes & bags", image: "/Fashion.png", slug: "Fashion",
    card: "border-emerald-800/20 bg-gradient-to-br from-[#064e3b] via-[#087451] to-[#0d6046]",
    badge: "bg-white/15 text-white", button: "bg-white text-emerald-900 hover:bg-emerald-50",
    accent: "from-emerald-900 via-amber-300 to-emerald-900", label: "🎄 FESTIVE PICKS", dark: true,
    decor: [["🎄", "right-2 top-2 text-5xl opacity-30 animate-christmas-sway"], ["🎁", "bottom-2 left-2 text-3xl opacity-40 animate-christmas-float"], ["✨", "right-1/3 top-5 text-amber-300 animate-christmas-twinkle"]],
  },
  {
    title: "Make Your Home Better", text: "Furniture, kitchen & décor", image: "/hero-laptop.png", slug: "Home%20%26%20Kitchen",
    card: "border-amber-200 bg-gradient-to-br from-[#fff8e7] via-[#f9e8bf] to-[#eacb87]",
    badge: "bg-amber-700 text-white", button: "bg-amber-700 text-white hover:bg-amber-800",
    accent: "from-amber-600 via-yellow-200 to-amber-600", label: "✨ HOLIDAY SPECIAL", dark: false,
    decor: [["🎀", "right-4 top-2 text-3xl animate-christmas-float"], ["🎁", "bottom-2 right-1/3 text-3xl animate-christmas-float"], ["✦", "left-1/2 top-4 text-amber-600/60 animate-christmas-twinkle"]],
  },
];

const snowflakes = ["❄", "✳", "❅", "❄", "✧", "❅"];
const lightColors = ["#dc2626", "#eab308", "#16a34a", "#dc2626", "#eab308"];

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


/* ---------- CAROUSEL ---------- */
const useCarousel = (
  delay: number,
  options: Record<string, unknown> = { loop: true }
) => {
  const autoplay = useMemo(
    () =>
      Autoplay({
        delay,
        stopOnInteraction: false,
        stopOnMouseEnter: true,
      }),
    [delay]
  );

  const [ref, api] = useEmblaCarousel(options, [autoplay]);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!api) return;

    const onSelect = () => {
      setIndex(api.selectedScrollSnap());
    };

    onSelect();

    api.on("select", onSelect);
    api.on("reInit", onSelect);

    return () => {
      api.off("select", onSelect);
      api.off("reInit", onSelect);
    };
  }, [api]);

  return { ref, api, index };
};


/* ---------- SECTIONS ---------- */
const FlashDeals = ({ products }: { products: Product[] }) => {
  const { ref, api, index } = useCarousel(4500, { loop: products.length > 5, align: "start" });

  if (!products.length) return null;

  const nav = (dir: -1 | 1) => (
    <button
      type="button"
      aria-label={dir < 0 ? "Previous" : "Next"}
      onClick={() => (dir < 0 ? api?.scrollPrev() : api?.scrollNext())}
      className={`absolute top-1/2 z-20 hidden h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white shadow-md lg:flex ${dir < 0 ? "left-0 -translate-x-1/2" : "right-0 translate-x-1/2"}`}
    >
      {dir < 0 ? <ChevronLeft className="h-4 w-4 text-slate-600" /> : <ChevronRight className="h-4 w-4 text-slate-600" />}
    </button>
  );

  return (
    <section className={`${WRAP} py-4`}>
      <div className="relative overflow-hidden rounded-2xl border border-primary/15 bg-gradient-to-r from-primary/30 via-primary/10 to-primary/25 p-4 sm:p-5">
        <div className="mb-4 flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-white shadow-sm">
            <Zap className="h-4 w-4 fill-current" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-slate-900">Flash Deals</h2>
              <span className="rounded-full bg-red-50 px-2 py-0.5 text-[8px] font-bold text-red-500">LIMITED TIME</span>
            </div>
            <p className="text-[10px] text-slate-500">Grab these amazing deals before they disappear.</p>
          </div>
        </div>

        <div className="relative">
          {nav(-1)}
          {nav(1)}

          <div ref={ref} className="overflow-hidden">
            <div className="-ml-2 flex">
              {products.map((p) => (
                <div key={p.id} className="min-w-0 flex-[0_0_78%] pl-2 sm:flex-[0_0_40%] md:flex-[0_0_33.333%] lg:flex-[0_0_25%] xl:flex-[0_0_20%]">
                  <Link
                    to={`/products/${p.id}`}
                    className="group block overflow-hidden rounded-xl border border-slate-100 bg-white p-2.5 transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/20 hover:shadow-md"
                  >
                    <div className="relative mb-2 flex h-28 items-center justify-center overflow-hidden rounded-lg bg-slate-50">
                      {!!p.discount_percentage && (
                        <span className="absolute left-1.5 top-1.5 z-10 rounded-full bg-primary px-1.5 py-0.5 text-[8px] font-bold text-white">
                          -{p.discount_percentage}%
                        </span>
                      )}
                      <img src={p.image} alt={p.name} loading="lazy" className="h-full w-full object-contain p-3 transition duration-500 group-hover:scale-105" />
                    </div>

                    <h3 className="line-clamp-1 text-[11px] font-semibold text-slate-800">{p.name}</h3>
                    <p className="mt-1 text-[9px] text-slate-400">
                      <span className="text-yellow-500">★</span> {p.rating ? Number(p.rating).toFixed(1) : "New"} ({p.reviews_count || 0})
                    </p>
                    <div className="mt-1 flex items-center gap-1.5">
                      <span className="text-xs font-bold text-primary">{formatPrice(p.price)}</span>
                      {(p.original_price ?? 0) > p.price && (
                        <span className="text-[9px] text-slate-400 line-through">{formatPrice(p.original_price!)}</span>
                      )}
                    </div>
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </div>

        {products.length > 1 && (
          <div className="mt-3 flex justify-center gap-1">
            {products.map((p, i) => (
              <button
                key={p.id}
                type="button"
                aria-label={`Go to deal ${i + 1}`}
                onClick={() => api?.scrollTo(i)}
                className={`h-1.5 rounded-full transition-all ${i === index ? "w-5 bg-primary" : "w-1.5 bg-slate-300"}`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

const Hero = () => {
  const { ref, api, index } = useCarousel(5000);

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-[#f5f8f6] to-[#e3f3e9] dark:from-[#171c1b] dark:to-[#1d2a24]">
      <div ref={ref} className="overflow-hidden">
        <div className="flex">
          {heroSlides.map(([badge, title, text, image, cta, slug], i) => (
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

              <div className={`transition-[opacity,transform] duration-300 motion-reduce:transition-none ${index === i ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"}`}>
                <span className="inline-block rounded-full bg-primary/10 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-primary">{badge}</span>
                <h1 className="mx-auto mt-3 max-w-xl text-3xl font-bold leading-tight tracking-tight sm:text-4xl md:mx-0 lg:text-6xl">{title}</h1>
                <p className="mx-auto mt-3 max-w-md text-sm text-muted-foreground md:mx-0 lg:text-base">{text}</p>
                <Link
                  to={`/products?category=${slug}`}
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-lg transition hover:-translate-y-0.5"
                >
                  {cta} <ArrowRight size={16} />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="absolute inset-x-0 bottom-3 flex justify-center">
        {heroSlides.map((slide, i) => (
          <button key={slide[5]} type="button" aria-label={`Go to slide ${i + 1}`} onClick={() => api?.scrollTo(i)} className="p-1.5">
            <span className={`block h-1.5 rounded-full transition-[width,background-color] duration-300 ${index === i ? "w-8 bg-primary" : "w-1.5 bg-muted-foreground/30"}`} />
          </button>
        ))}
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
    <div className="mb-6 flex items-end justify-between">
      <div>
        <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.18em] text-primary">Explore</p>
        <h2 className="text-xl font-bold tracking-tight sm:text-2xl">Shop by Category</h2>
      </div>
      <Link to="/products" className="group flex items-center gap-1.5 text-xs font-semibold text-primary transition-colors hover:text-primary/80 sm:text-sm">
        All Categories
        <ArrowRight size={15} className="transition-transform duration-300 group-hover:translate-x-1" />
      </Link>
    </div>

    <div className="flex gap-5 overflow-x-auto py-2 scrollbar-hide sm:gap-7 lg:grid lg:grid-cols-9 lg:gap-4 lg:overflow-visible">
      {categories.map(([icon, name, slug]) => (
        <Link key={name} to={`/products?category=${slug}`} className="group flex min-w-[72px] flex-col items-center">
          <div className="flex h-[58px] w-[58px] items-center justify-center rounded-full border border-border/70 bg-card text-xl shadow-[0_4px_16px_rgba(0,0,0,0.04)] transition-all duration-300 group-hover:-translate-y-1 group-hover:border-primary/30 group-hover:bg-primary/[0.06] group-hover:shadow-[0_8px_24px_rgba(0,0,0,0.08)]">
            <span className="transition-transform duration-300 group-hover:scale-110">{icon}</span>
          </div>
          <span className="mt-2 text-center text-[10px] font-medium leading-tight text-muted-foreground transition-colors duration-300 group-hover:text-primary sm:text-[11px]">{name}</span>
        </Link>
      ))}
    </div>
  </section>
);

const Promos = () => (
  <section className={`${WRAP} py-7`} style={{ background: "var(--gradient-hero)" }}>
    <div className="grid gap-4 md:grid-cols-3">
      {promos.map((p, n) => (
        <Link
          key={p.slug}
          to={`/products?category=${p.slug}`}
          className={`group relative flex min-h-[185px] items-center overflow-hidden rounded-2xl border ${p.card} p-5 shadow-sm transition-all duration-500 hover:-translate-y-1 hover:shadow-xl`}
        >
          {snowflakes.map((flake, i) => (
            <span
              key={i}
              aria-hidden
              className={`pointer-events-none absolute z-[1] select-none animate-christmas-snow ${p.dark ? "text-white/70" : "text-slate-500/25"}`}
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

          {n === 0 && (
            <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 flex justify-around">
              {lightColors.map((color, i) => (
                <span key={i} className="h-5 w-3 rounded-b-full shadow-sm animate-christmas-light" style={{ background: color, animationDelay: `${i * 0.25}s` }} />
              ))}
            </div>
          )}

          {p.decor.map(([emoji, cls]) => (
            <span key={emoji} aria-hidden className={`pointer-events-none absolute ${cls}`}>{emoji}</span>
          ))}

          <div className="relative z-10 w-3/5 md:w-2/3 xl:w-3/5">
            <span className={`mb-2 inline-flex rounded-full px-2.5 py-1 text-[9px] font-extrabold tracking-wider ${p.badge}`}>{p.label}</span>
            <h3 className={`text-base font-extrabold leading-tight lg:text-lg ${p.dark ? "text-white" : "text-slate-900"}`}>{p.title}</h3>
            <p className={`mt-1 text-xs leading-5 ${p.dark ? "text-white/75" : "text-slate-700"}`}>{p.text}</p>
            <span className={`mt-3 inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold shadow-md transition-all duration-300 group-hover:gap-3 ${p.button}`}>
              Shop Now <ArrowRight size={13} />
            </span>
          </div>

          <img src={p.image} alt="" loading="lazy" className="absolute bottom-0 right-1 z-[2] h-32 w-2/5 object-contain transition-transform duration-700 ease-out group-hover:scale-110 group-hover:-rotate-2 md:w-1/3 xl:w-2/5" />
          <div className={`absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r ${p.accent}`} />
        </Link>
      ))}
    </div>
  </section>
);

const Brands = () => {
  const [brands, setBrands] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(true);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    axios
      .get("/brands")
      .then(({ data }) => {
        const list = Array.isArray(data) ? data : data?.data;
        setBrands(Array.isArray(list) ? list.filter((b: Brand) => b.status) : []);
      })
      .catch((error) => console.error("Failed to load brands:", error))
      .finally(() => setLoading(false));
  }, []);

  if (!loading && !brands.length) return null;

  return (
    <section className="overflow-hidden py-4 sm:py-6">
      <div className="mx-auto max-w-[1500px] px-4 sm:px-6 lg:px-10 xl:px-16">
        {loading ? (
          <div className="flex gap-3 overflow-hidden">
            {[1, 2, 3, 4, 5].map((n) => (
              <div key={n} className="h-16 w-[90px] shrink-0 animate-pulse rounded-xl bg-white/70 sm:h-20 sm:w-[120px]" />
            ))}
          </div>
        ) : (
          <div
            className="relative overflow-hidden"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            onTouchStart={() => setPaused(true)}
            onTouchEnd={() => setPaused(false)}
          >
            <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-8 bg-gradient-to-r from-background to-transparent sm:w-12" />

            <div className="flex w-max animate-brands-marquee" style={{ animationPlayState: paused ? "paused" : "running" }}>
              {[...brands, ...brands, ...brands].map((brand, i) => (
                <Link
                  key={`${brand.id}-${i}`}
                  to={`/products?brand=${encodeURIComponent(brand.slug)}`}
                  className="group mx-1.5 flex h-16 w-[90px] shrink-0 items-center justify-center sm:mx-2.5 sm:h-20 sm:w-[120px]"
                >
                  {brand.logo ? (
                    <img
                      src={brand.logo.startsWith("http") ? brand.logo : assetUrl(`/storage/${brand.logo}`)}
                      alt={brand.name}
                      loading="lazy"
                      className="max-h-9 max-w-[85px] object-contain opacity-95 grayscale-[15%] transition-all duration-500 ease-out group-hover:scale-110 group-hover:opacity-100 group-hover:grayscale-0 sm:max-h-10 sm:max-w-[105px]"
                    />
                  ) : (
                    <span className="text-xs font-semibold text-slate-500 transition-all duration-300 group-hover:scale-110 group-hover:text-primary sm:text-sm">{brand.name}</span>
                  )}
                </Link>
              ))}
            </div>

            <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-8 bg-gradient-to-l from-background to-transparent sm:w-12" />
          </div>
        )}
      </div>
    </section>
  );
};

const fadeUp = (delay: number) => ({
  initial: { opacity: 0, y: 15 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { delay, duration: 0.5 },
});

const SellerBanner = () => (
  <section className="mx-auto max-w-[1500px] px-4 pt-10 sm:px-6 lg:px-8">
    <div className="relative overflow-hidden rounded-2xl bg-[#eef8f1] px-6 py-8 sm:px-10 lg:px-12">
      <div className="absolute -bottom-24 -left-10 h-60 w-60 rounded-full bg-primary/10" />
      <div className="absolute -right-20 -top-28 h-72 w-72 rounded-full bg-primary/10" />

      <div className="relative z-10 grid items-center gap-8 lg:grid-cols-[1fr_1.2fr_1fr]">
        <div>
          <h2 className="mt-2 text-2xl font-bold leading-tight sm:text-3xl">Grow Your Business</h2>
          <p className="mt-3 max-w-sm text-xs leading-5 text-muted-foreground">
            Reach thousands of customers and grow your online store with powerful seller tools.
          </p>
          <Link to="/seller/signup" className="mt-5 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-xs font-semibold text-primary-foreground">
            Start Selling <ArrowRight size={14} />
          </Link>
        </div>

        <motion.div
          initial={{ opacity: 0, y: -80 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="hidden justify-center lg:flex"
        >
          <div className="w-full max-w-[430px] rounded-xl border bg-white p-4 shadow-xl">
            <div className="flex items-center justify-between border-b pb-3">
              <div className="flex items-center gap-2">
                <img src="/LOGO-navbar.png" alt="SHOP2EASY Logo" className="h-5 w-auto" />
                <span className="text-xs font-semibold">Dashboard</span>
              </div>
              <span className="h-2 w-2 rounded-full bg-primary" />
            </div>

            <div className="grid grid-cols-2 gap-3 py-4">
              {[["Total Sales", "₦12,480,000", "+24%"], ["Total Orders", "42", "+18%"]].map(([label, value, change], i) => (
                <motion.div key={label} {...fadeUp(0.25 + i * 0.1)} className="rounded-lg bg-slate-50 p-3">
                  <p className="text-[9px] text-muted-foreground">{label}</p>
                  <p className="mt-1 text-sm font-bold">{value}</p>
                  <p className="mt-1 text-[9px] text-primary">{change}</p>
                </motion.div>
              ))}
            </div>

            <div className="flex h-24 items-end gap-2 rounded-lg bg-slate-50 p-3">
              {[30, 42, 35, 60, 52, 75, 68, 90].map((height, i) => (
                <motion.div
                  key={i}
                  initial={{ height: 0 }}
                  whileInView={{ height: `${height}%` }}
                  viewport={{ once: true, amount: 0.5 }}
                  transition={{ duration: 0.7, delay: 0.55 + i * 0.08, ease: [0.22, 1, 0.36, 1] }}
                  className="flex-1 rounded-t bg-primary/70"
                />
              ))}
            </div>
          </div>
        </motion.div>

        <div className="grid grid-cols-2 gap-3 text-xs sm:grid-cols-4 lg:grid-cols-2">
          {[
            { icon: ShoppingBag, text: "Product Management" },
            { icon: CreditCard, text: "Order Management" },
            { icon: Sparkles, text: "Sales Analytics" },
            { icon: Users, text: "Customer Management" },
          ].map(({ icon: Icon, text }) => (
            <div key={text} className="flex items-center gap-2">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10">
                <Icon size={14} className="text-primary" />
              </div>
              <span className="font-medium">{text}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  </section>
);

const AppBanner = () => (
  <section className="mx-auto max-w-[1500px] px-4 py-5 sm:px-6 lg:px-8">
    <div className="relative overflow-hidden rounded-2xl bg-[#edf8f1] px-6 py-7 sm:px-10 lg:px-14">
      <div className="absolute -left-12 -top-32 h-60 w-60 rounded-full bg-primary/10" />
      <div className="absolute -bottom-52 -right-20 h-72 w-72 rounded-full bg-primary/10" />

      <div className="relative grid items-center gap-8 md:grid-cols-[180px_1fr_1fr]">
        <div className="hidden items-center justify-center md:flex">
          <motion.div
            animate={{ rotate: [-8, -11, -5, -10, -6, -8], x: [0, -2, 2, -2, 2, 0] }}
            transition={{ duration: 1.2, repeat: Infinity, repeatDelay: 2, ease: "easeInOut" }}
            className="h-32 w-20 rounded-2xl border-4 border-slate-800 bg-white shadow-xl"
          >
            <div className="mx-auto mt-2 h-1 w-7 rounded-full bg-slate-300" />
            <div className="mt-2 grid grid-cols-2 gap-1 p-2">
              {[1, 2, 3, 4, 5, 6].map((n) => <div key={n} className="h-7 rounded bg-primary/10" />)}
            </div>
          </motion.div>
        </div>

        <div>
          <h2 className="text-xl font-bold sm:text-2xl">Shop Anywhere</h2>
          <p className="mt-2 text-xs text-muted-foreground">Get the best shopping experience on your phone.</p>
          <div className="mt-5 flex gap-2">
            {[["Download on the", "App Store"], ["GET IT ON", "Google Play"]].map(([small, store]) => (
              <div key={store} className="rounded-md bg-black px-4 py-2 text-white">
                <p className="text-[7px]">{small}</p>
                <p className="text-xs font-semibold">{store}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="hidden space-y-3 sm:block">
          {["Exclusive app deals", "Faster checkout", "Order tracking", "Personalized recommendations"].map((item) => (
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

const Newsletter = () => (
  <section className="mx-auto max-w-[1500px] px-4 pb-6 sm:px-6 lg:px-8">
    <div className="rounded-xl bg-[#edf8f1] px-5 py-4 sm:px-8">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10">
            <Mail size={17} className="text-primary" />
          </div>
          <div>
            <h3 className="text-xs font-bold sm:text-sm">Stay Updated</h3>
            <p className="text-[9px] text-muted-foreground sm:text-[10px]">Get notified about new products, exclusive deals and special offers.</p>
          </div>
        </div>

        <form className="flex w-full max-w-md" onSubmit={(e) => e.preventDefault()}>
          <input
            type="email"
            required
            placeholder="Enter your email address"
            className="h-10 min-w-0 flex-1 rounded-l-lg border border-r-0 bg-white px-4 text-base outline-none focus:border-primary sm:text-xs"
          />
          <button type="submit" className="rounded-r-lg bg-primary px-5 text-xs font-semibold text-primary-foreground">Subscribe</button>
        </form>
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
    <button
      type="button"
      aria-label="Back to top"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      className="fixed bottom-40 right-4 min-[836px]:bottom-24 min-[836px]:right-6 z-50 flex h-9 w-9 items-center justify-center rounded-full bg-primary/90 text-primary-foreground shadow-lg"
    >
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
        setProducts(list.map(mapProduct));
      })
      .catch((error) => console.error("Failed to fetch products:", error))
      .finally(() => setLoading(false));
  }, []);

  const flashDeals = useMemo(() => products.filter(isFlash), [products]);

  return (
    <div className="min-h-screen w-full">
      <Navbar />
      <main>
        <Hero />
        <Brands />

        <section className={`${WRAP} py-6`}>
          <SectionHeader title="Featured Products" subtitle="Handpicked gadgets worth checking out." />
          <ProductRow loading={loading} products={products.slice(0, 10)} />
        </section>

        <FlashDeals products={flashDeals} />
        <CategorySection />
        <DealBanner />

        <section className={`${WRAP} py-6`}>
          <SectionHeader title="Discover More" subtitle="Find something you'll love.">
            <div className="flex max-w-full overflow-x-auto rounded-full bg-secondary p-1 scrollbar-hide">
              {tabs.map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={tab === value}
                  onClick={() => setTab(value)}
                  className={`whitespace-nowrap rounded-full px-3 py-2 text-xs font-semibold sm:px-4 sm:text-sm ${tab === value ? "bg-primary text-primary-foreground shadow" : "text-muted-foreground"}`}
                >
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
      <LiveChat />
      <BackToTop />
    </div>
  );
};

export default Index;