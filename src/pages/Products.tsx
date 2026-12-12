import { useState, useMemo, useEffect, useRef, ReactNode } from "react";
import { Link, useSearchParams } from "react-router-dom";
import axios from "@/api/axios";
import {
  Search, SlidersHorizontal, ChevronLeft, ChevronRight,
  X, ChevronDown, Grid2X2, List, Snowflake, Gift,
} from "lucide-react";
import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";
import ProductCard from "@/components/ProductCard";
import Navbar from "@/components/Navbar";

type Product = {
  id: number;
  name: string;
  price: number;
  original_price: number;
  discount_percentage: number;
  category_id: string;
  brand_id: string;
  grade?: "New" | "A" | "B" | "C";
  condition?: "Original" | "Refurbished";
  stock?: number;
  rating?: number | null;
  reviews_count?: number;
  category?: { id: number; name: string };
  brand?: { id: number; name: string };
  images?: { id: number; image_url: string }[];
  created_at?: string;
};

type Option = { id: number | string; name: string };
type ViewMode = "grid" | "list";

type Filters = {
  category: string;
  brand: string;
  grade: string;
  condition: string;
  minPrice: string;
  maxPrice: string;
};

type FilterProps = Filters & {
  categories: Option[];
  brands: Option[];
  setCategory: (v: string) => void;
  setBrand: (v: string) => void;
  setGrade: (v: string) => void;
  setCondition: (v: string) => void;
  setMinPrice: (v: string) => void;
  setMaxPrice: (v: string) => void;
  sortBy: string;
  setSortBy: (v: string) => void;
  viewMode: ViewMode;
  setViewMode: (v: ViewMode) => void;
  onReset: () => void;
};

/* ---------- HELPERS ---------- */

const cx = (...c: (string | false | undefined)[]) => c.filter(Boolean).join(" ");

/* Saved copies of backend data, so pages paint instantly and refresh quietly. */
const memory = new Map<string, unknown>();

const readCache = <T,>(key: string, fallback: T): T => {
  if (memory.has(key)) return memory.get(key) as T;
  try {
    const saved = sessionStorage.getItem(key);
    if (saved) {
      memory.set(key, JSON.parse(saved));
      return memory.get(key) as T;
    }
  } catch { /* storage blocked */ }
  return fallback;
};

const writeCache = (key: string, data: unknown) => {
  memory.set(key, data);
  try { sessionStorage.setItem(key, JSON.stringify(data)); } catch { /* storage full */ }
};

const getImageUrl = (product: Product) => {
  const image = product.images?.[0]?.image_url;
  if (!image) return "/placeholder.png";
  return image.startsWith("http") ? image : `https://aestra.onrender.com${image}`;
};

const PRICE_RANGES = [
  ["₦10k–₦50k", "10000", "50000"],
  ["₦50k–₦100k", "50000", "100000"],
  ["₦100k–₦500k", "100000", "500000"],
  ["₦500k–₦1M", "500000", "1000000"],
  ["₦1M+", "1000000", ""],
];

const SORTS = [
  ["newest", "Newest"],
  ["discount", "Biggest Discount"],
  ["rating", "Highest Rated"],
  ["price-low", "Price: Low to High"],
  ["price-high", "Price: High to Low"],
];

const STRIPE =
  "repeating-linear-gradient(135deg,#dc2626 0 10px,#fff 10px 20px,#16a34a 20px 30px,#fff 30px 40px)";

const LABEL = "mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-400";

const FIELD = cx(
  "h-11 w-full rounded-xl border border-slate-200 bg-slate-50 text-base outline-none",
  "transition hover:border-primary/40 focus:border-primary focus:bg-white",
  "focus:ring-2 focus:ring-primary/10 lg:h-10 lg:text-xs"
);

/* ---------- CHRISTMAS DECOR ---------- */

const XmasStyles = () => (
  <style>{`
    @keyframes xmas-fall {
      0% { transform: translateY(-12px) translateX(0); opacity: 0; }
      10% { opacity: .9; }
      100% { transform: translateY(230px) translateX(18px); opacity: 0; }
    }
    .xmas-flake { animation: xmas-fall linear infinite; }
    @media (prefers-reduced-motion: reduce) { .xmas-flake { animation: none; } }
  `}</style>
);

const Snow = () => (
  <div aria-hidden className="pointer-events-none absolute inset-0 z-[1] overflow-hidden">
    {Array.from({ length: 14 }, (_, i) => (
      <span
        key={i}
        className="xmas-flake absolute -top-3 text-white/80"
        style={{
          left: `${(i * 7.3) % 100}%`,
          fontSize: `${10 + (i % 3) * 5}px`,
          animationDuration: `${6 + (i % 4) * 2}s`,
          animationDelay: `${(i % 7) * 0.9}s`,
        }}
      >
        ❄
      </span>
    ))}
  </div>
);

/* ---------- DEALS CAROUSEL ---------- */

const SLIDES = [
  {
    badge: "🎄 Christmas Sale", title: "Top Christmas Deals on", accent: "Your Favorite Gadgets",
    text: "Get the best prices on phones, laptops, smartwatches and more this festive season.",
    image: "/hero-gadgets.png", cta: "Shop Now", to: "/products",
  },
  {
    badge: "🎁 Gift Ideas", title: "Gift Them a", accent: "Brand-New Smartphone",
    text: "Latest and refurbished phones from trusted sellers at unbeatable prices.",
    image: "/hero-phone.png", cta: "Shop Phones", to: "/products?category=phones",
  },
  {
    badge: "⭐ For Work & Play", title: "Unwrap a Powerful", accent: "New Laptop",
    text: "Powerful laptops for school, work and creativity.",
    image: "/hero-laptop.png", cta: "Shop Laptops", to: "/products?category=laptops",
  },
  {
    badge: "🔔 Festive Audio", title: "Sound That Moves", accent: "Every Celebration",
    text: "Premium headphones and speakers for every day.",
    image: "/hero-headphones.png", cta: "Shop Audio", to: "/products?category=headphones",
  },
];

const DealsCarousel = () => {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true }, [
    Autoplay({ delay: 5000, stopOnInteraction: false, stopOnMouseEnter: true }),
  ]);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!emblaApi) return;
    const onSelect = () => setIndex(emblaApi.selectedScrollSnap());
    onSelect();
    emblaApi.on("select", onSelect);
    return () => {
      emblaApi.off("select", onSelect);
    };
  }, [emblaApi]);

  const arrow = (dir: -1 | 1) => (
    <button
      type="button"
      aria-label={dir < 0 ? "Previous slide" : "Next slide"}
      onClick={() => (dir < 0 ? emblaApi?.scrollPrev() : emblaApi?.scrollNext())}
      className={cx(
        "absolute top-1/2 z-20 hidden h-9 w-9 -translate-y-1/2 items-center sm:flex",
        "justify-center rounded-full bg-white/20 text-white backdrop-blur transition",
        "hover:bg-white/35",
        dir < 0 ? "left-3" : "right-3"
      )}
    >
      {dir < 0 ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
    </button>
  );

  return (
    <section
    className={cx(
      "relative overflow-hidden bg-gradient-to-r from-[#7f1d1d] via-[#b3261e]",
      "to-primary shadow-lg"
    )}>
      <Snow />

      <div ref={emblaRef} className="overflow-hidden">
        <div className="flex">
          {SLIDES.map((s, i) => (
            <div
              key={s.to}
              className={cx(
                "relative flex min-h-[190px] min-w-0 flex-[0_0_100%] items-center gap-2",
                "px-4 pb-9 pt-7 sm:block sm:min-h-[220px] sm:px-8 sm:pb-10 sm:pt-10"
              )}
            >
              <div className="relative z-10 min-w-0 flex-1 sm:max-w-[390px]">
                <span
                className={cx(
                  "inline-block rounded-full bg-white/15 px-2.5 py-1 text-[9px] font-bold",
                  "uppercase tracking-[0.1em] text-white backdrop-blur-sm"
                )}>
                  {s.badge}
                </span>

                <h1
                className={cx(
                  "mt-2 text-[19px] font-extrabold leading-[1.15] text-white",
                  "min-[400px]:text-2xl sm:text-3xl"
                )}>
                  {s.title}
                  <br />
                  <span className="text-amber-300">{s.accent}</span>
                </h1>

                <p
                className={cx(
                  "mt-2 line-clamp-2 max-w-[330px] text-[11px] leading-[1.45]",
                  "text-white/80 sm:line-clamp-none sm:leading-5"
                )}>
                  {s.text}
                </p>

                <Link
                  to={s.to}
                  className={cx(
                    "mt-3 inline-flex items-center rounded-lg bg-white px-3.5 py-2 text-[11px]",
                    "font-bold text-red-700 shadow-md transition hover:bg-amber-50",
                    "sm:mt-4 sm:px-4 sm:py-2.5 sm:text-[10px]"
                  )}
                >
                  {s.cta}
                  <ChevronRight className="ml-1 h-3.5 w-3.5" />
                </Link>
              </div>

              <img
                src={s.image}
                alt=""
                loading={i === 0 ? "eager" : "lazy"}
                className={cx(
                  "pointer-events-none relative z-[2] h-28 w-[34%] shrink-0 object-contain",
                  "drop-shadow-2xl min-[400px]:h-32 sm:absolute sm:bottom-0 sm:right-3",
                  "sm:h-44 sm:w-[38%] sm:object-right lg:right-0 lg:top-0 lg:h-full lg:w-[55%]"
                )}
              />
            </div>
          ))}
        </div>
      </div>

      {arrow(-1)}
      {arrow(1)}

      <div className="absolute inset-x-0 bottom-2.5 z-20 flex justify-center gap-1.5">
        {SLIDES.map((s, i) => (
          <button
            key={s.to}
            type="button"
            aria-label={`Go to slide ${i + 1}`}
            aria-current={index === i}
            onClick={() => emblaApi?.scrollTo(i)}
            className={cx(
              "h-1.5 rounded-full transition-all",
              index === i ? "w-6 bg-amber-300" : "w-1.5 bg-white/50"
            )}
          />
        ))}
      </div>
    </section>
  );
};

/* ---------- LOADING PLACEHOLDER ---------- */

const ProductSkeleton = () => (
  <div
    aria-hidden
    className="overflow-hidden rounded-2xl border border-white/70 bg-white/50 p-2 shadow-sm backdrop-blur-md"
  >
    <div className="aspect-square animate-pulse rounded-xl bg-slate-200/80" />
    <div className="space-y-2 px-1 pb-1 pt-3">
      <div className="h-3 w-4/5 animate-pulse rounded bg-slate-200/80" />
      <div className="h-3 w-1/2 animate-pulse rounded bg-slate-200/80" />
      <div className="h-8 animate-pulse rounded-lg bg-slate-200/80" />
    </div>
  </div>
);

const ViewToggle = ({
  mode, onChange, className,
}: {
  mode: ViewMode;
  onChange: (m: ViewMode) => void;
  className?: string;
}) => (
  <div className={cx("rounded-lg border border-slate-200 bg-white p-1 shadow-sm", className)}>
    {([["grid", Grid2X2], ["list", List]] as const).map(([m, Icon]) => (
      <button
        key={m}
        type="button"
        aria-label={`${m} view`}
        onClick={() => onChange(m)}
        className={cx(
          "rounded-md p-1.5",
          mode === m ? "bg-primary text-white" : "text-slate-400 hover:bg-slate-50"
        )}
      >
        <Icon className="h-3.5 w-3.5" />
      </button>
    ))}
  </div>
);

/* ---------- FILTER PARTS ---------- */

/** Type-to-search picker: only shows options that match what is typed. */
const SearchSelect = ({
  label, placeholder, options, value, onChange, inline,
}: {
  label: string;
  placeholder: string;
  options: Option[];
  value: string;
  onChange: (v: string) => void;
  inline?: boolean;
}) => {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);

  const selected = options.find((o) => String(o.id) === value);
  const q = query.trim().toLowerCase();

  const matches = useMemo(
    () => (q ? options.filter((o) => o.name?.toLowerCase().includes(q)).slice(0, 8) : []),
    [options, q]
  );

  const pick = (id: string) => {
    onChange(id);
    setQuery("");
    setOpen(false);
  };

  return (
    <div className="relative min-w-0">
      <span className={LABEL}>{label}</span>

      {selected ? (
        <div
          className={cx(
            "flex h-11 items-center justify-between gap-2 rounded-xl border border-primary/30",
            "bg-primary/10 pl-3 pr-1.5 text-sm font-semibold text-primary lg:h-10 lg:text-xs"
          )}
        >
          <span className="truncate">{selected.name}</span>
          <button
            type="button"
            aria-label={`Clear ${label}`}
            onClick={() => pick("")}
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg hover:bg-primary/15"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ) : (
        <div className="relative">
          <Search
          className={cx(
            "pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2",
            "text-slate-400"
          )} />
          <input
            value={query}
            placeholder={placeholder}
            aria-label={`Search ${label}`}
            autoComplete="off"
            onChange={(e) => {
              setQuery(e.target.value);
              setOpen(true);
            }}
            onFocus={() => setOpen(true)}
            onBlur={() => setOpen(false)}
            className={cx(FIELD, "pl-9 pr-3")}
          />
        </div>
      )}

      {!selected && open && q && (
        <ul
          className={cx(
            "overflow-hidden rounded-xl border border-slate-200 bg-white py-1",
            inline ? "mt-2" : "absolute inset-x-0 top-full z-30 mt-1 shadow-lg"
          )}
        >
          {matches.length ? (
            matches.map((o) => (
              <li key={o.id}>
                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    pick(String(o.id));
                  }}
                  className={cx(
                    "block w-full truncate px-3 py-2.5 text-left text-sm text-slate-700",
                    "hover:bg-primary/10 hover:text-primary lg:py-2 lg:text-xs"
                  )}
                >
                  {o.name}
                </button>
              </li>
            ))
          ) : (
            <li className="px-3 py-2.5 text-xs text-slate-400">No match found</li>
          )}
        </ul>
      )}
    </div>
  );
};

const SelectBox = ({
  label, value, onChange, children,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  children: ReactNode;
}) => (
  <label className="block min-w-0">
    <span className={LABEL}>{label}</span>
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={cx(FIELD, "appearance-none pl-3 pr-8")}
      >
        {children}
      </select>
      <ChevronDown
      className={cx(
        "pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5",
        "-translate-y-1/2 text-slate-400"
      )} />
    </div>
  </label>
);

const GradeSelect = (p: FilterProps) => (
  <SelectBox label="Grade" value={p.grade} onChange={p.setGrade}>
    <option value="">All Grades</option>
    <option value="New">New</option>
    <option value="A">Grade A</option>
    <option value="B">Grade B</option>
    <option value="C">Grade C</option>
  </SelectBox>
);

const ConditionSelect = (p: FilterProps) => (
  <SelectBox label="Condition" value={p.condition} onChange={p.setCondition}>
    <option value="">All Conditions</option>
    <option value="Original">Original</option>
    <option value="Refurbished">Refurbished</option>
  </SelectBox>
);

const PriceInputs = (p: FilterProps) => (
  <div>
    <span className={LABEL}>Price (₦)</span>
    <div className="flex items-center gap-2">
      {[
        ["Min", p.minPrice, p.setMinPrice],
        ["Max", p.maxPrice, p.setMaxPrice],
      ].map(([ph, val, set], i) => (
        <div key={ph as string} className="flex min-w-0 flex-1 items-center gap-2">
          {i === 1 && <span className="text-slate-300">–</span>}
          <input
            type="number"
            min={0}
            value={val as string}
            placeholder={ph as string}
            onChange={(e) => (set as (v: string) => void)(e.target.value)}
            className={cx(FIELD, "min-w-0 px-3")}
          />
        </div>
      ))}
    </div>
  </div>
);

const PriceChips = (p: FilterProps) => (
  <div className="flex flex-wrap items-center gap-2">
    {PRICE_RANGES.map(([label, min, max]) => {
      const on = p.minPrice === min && p.maxPrice === max;
      return (
        <button
          key={label}
          type="button"
          onClick={() => {
            p.setMinPrice(on ? "" : min);
            p.setMaxPrice(on ? "" : max);
          }}
          className={cx(
            "rounded-full border px-3 py-1.5 text-[11px] font-semibold transition",
            on
              ? "border-primary bg-primary text-white shadow-sm"
              : "border-slate-200 bg-white text-slate-600 hover:border-primary hover:text-primary"
          )}
        >
          {label}
        </button>
      );
    })}
  </div>
);

const activeCount = (f: Filters) =>
  [f.category, f.brand, f.grade, f.condition, f.minPrice, f.maxPrice].filter(Boolean).length;

/* Desktop: horizontal bar */
const FilterBar = (p: FilterProps) => {
  const active = activeCount(p);

  return (
    <div className="mb-5 rounded-2xl border border-white bg-white shadow-sm">
      <div aria-hidden className="h-1 rounded-t-2xl" style={{ background: STRIPE }} />

      <div className="flex items-center justify-between px-5 pt-4">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-red-50 text-red-600">
            <SlidersHorizontal className="h-4 w-4" />
          </div>
          <h2 className="text-sm font-bold text-slate-900">Filter products</h2>
          {active > 0 && (
            <span className="rounded-full bg-primary px-2 py-0.5 text-[9px] font-bold text-white">
              {active} active
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={p.onReset}
          disabled={!active}
          className={cx(
            "flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold",
            "text-primary transition hover:bg-primary/10 disabled:cursor-not-allowed",
            "disabled:opacity-40 disabled:hover:bg-transparent"
          )}
        >
          <X className="h-3.5 w-3.5" />
          Clear all
        </button>
      </div>

      <div
      className={cx(
        "grid grid-cols-4 gap-3 px-5 pb-4 pt-3",
        "xl:grid-cols-[repeat(4,minmax(0,1fr))_1.4fr]"
      )}>
        <SearchSelect
          label="Category" placeholder="Search category..."
          options={p.categories} value={p.category} onChange={p.setCategory}
        />
        <SearchSelect
          label="Brand" placeholder="Search brand..."
          options={p.brands} value={p.brand} onChange={p.setBrand}
        />
        <GradeSelect {...p} />
        <ConditionSelect {...p} />
        <div className="col-span-4 xl:col-span-1">
          <PriceInputs {...p} />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 px-5 py-2.5">
        <span className="shrink-0 text-[10px] font-semibold text-slate-400">Sort by:</span>
        {SORTS.map(([value, label]) => (
          <button
            key={value}
            type="button"
            aria-pressed={p.sortBy === value}
            onClick={() => p.setSortBy(value)}
            className={cx(
              "rounded-full border px-3 py-1.5 text-[11px] font-semibold transition",
              p.sortBy === value
                ? "border-primary bg-primary text-white shadow-sm"
                : "border-slate-200 bg-white text-slate-600 hover:border-primary hover:text-primary"
            )}
          >
            {label}
          </button>
        ))}
        <ViewToggle mode={p.viewMode} onChange={p.setViewMode} className="ml-auto flex" />
      </div>

      <div className="flex items-center gap-2 rounded-b-2xl border-t border-slate-100 bg-slate-50/60 px-5 py-2.5">
        <span className="flex shrink-0 items-center gap-1 text-[10px] font-semibold text-slate-400">
          <Gift className="h-3.5 w-3.5 text-red-500" />
          Quick budgets:
        </span>
        <PriceChips {...p} />
      </div>
    </div>
  );
};

/* Mobile: drawer content */
const FilterPanel = (p: FilterProps) => (
  <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
    <div className="flex items-center justify-between">
      <h2 className="text-sm font-bold text-slate-900">Filter</h2>
      <button type="button" onClick={p.onReset} className="text-sm font-semibold text-primary">
        Clear All
      </button>
    </div>

    <SearchSelect
      inline label="Category" placeholder="Search category..."
      options={p.categories} value={p.category} onChange={p.setCategory}
    />
    <SearchSelect
      inline label="Brand" placeholder="Search brand..."
      options={p.brands} value={p.brand} onChange={p.setBrand}
    />
    <PriceInputs {...p} />
    <PriceChips {...p} />
    <GradeSelect {...p} />
    <ConditionSelect {...p} />
  </div>
);

/* ---------- PAGINATION ---------- */

const pageList = (page: number, total: number) => {
  const nums = Array.from({ length: total }, (_, i) => i + 1).filter(
    (n) => n === 1 || n === total || Math.abs(n - page) <= 1
  );
  return nums.flatMap((n, i) => (i && n - nums[i - 1] > 1 ? ["…", n] : [n]));
};

const PAGE_BTN =
  "flex h-9 min-w-9 items-center justify-center rounded-lg border px-2.5 text-xs font-semibold transition";

const Pagination = ({
  page, total, onChange,
}: {
  page: number;
  total: number;
  onChange: (n: number) => void;
}) => {
  if (total <= 1) return null;

  const arrow = cx(
    PAGE_BTN,
    "border-slate-200 bg-white text-slate-600 hover:border-primary hover:text-primary",
    "disabled:cursor-not-allowed disabled:opacity-40"
  );

  return (
    <nav aria-label="Pagination" className="mt-6 flex flex-wrap items-center justify-center gap-1.5">
      <button
        type="button" aria-label="Previous page" className={arrow}
        disabled={page === 1} onClick={() => onChange(page - 1)}
      >
        <ChevronLeft className="h-4 w-4" />
      </button>

      {pageList(page, total).map((n, i) =>
        n === "…" ? (
          <span key={`gap-${i}`} className="px-1 text-slate-400">…</span>
        ) : (
          <button
            key={n}
            type="button"
            aria-current={page === n ? "page" : undefined}
            onClick={() => onChange(n as number)}
            className={cx(
              PAGE_BTN,
              page === n
                ? "border-primary bg-primary text-white shadow-sm"
                : "border-slate-200 bg-white text-slate-600 hover:border-primary hover:text-primary"
            )}
          >
            {n}
          </button>
        )
      )}

      <button
        type="button" aria-label="Next page" className={arrow}
        disabled={page === total} onClick={() => onChange(page + 1)}
      >
        <ChevronRight className="h-4 w-4" />
      </button>
    </nav>
  );
};

/* ---------- PAGE ---------- */

const PER_PAGE = 20;

const Products = () => {
  const [params] = useSearchParams();
  const urlSearch = params.get("search")?.trim() || "";
  const urlCategory = params.get("category") || "";

  const [search, setSearch] = useState(urlSearch);
  const [category, setCategory] = useState(urlCategory);
  const [brand, setBrand] = useState("");
  const [grade, setGrade] = useState("");
  const [condition, setCondition] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");

  const [sortBy, setSortBy] = useState("newest");
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [mobileFilters, setMobileFilters] = useState(false);
  const [page, setPage] = useState(1);

  const key = `s2e_products:${JSON.stringify([search, category, brand, grade, condition])}`;
  const [products, setProducts] = useState<Product[]>(() => readCache(key, []));
  const [categories, setCategories] = useState<Option[]>(() => readCache("s2e_categories", []));
  const [brands, setBrands] = useState<Option[]>(() => readCache("s2e_brands", []));
  const [loading, setLoading] = useState(() => readCache<Product[] | null>(key, null) === null);
  const shown = useRef(0);
  shown.current = products.length;

  const listTopRef = useRef<HTMLElement>(null);
  const firstRender = useRef(true);

  useEffect(() => setSearch(urlSearch), [urlSearch]);
  useEffect(() => setCategory(urlCategory), [urlCategory]);

  /* DATA: show the saved copy instantly, then refresh in the background */

  useEffect(() => {
    const saved = readCache<Product[] | null>(key, null);
    if (saved) setProducts(saved);
    // While typing a search, keep the current list on screen instead of flashing placeholders.
    setLoading(!saved && (!search || shown.current === 0));

    const ctrl = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await axios.get("/products", {
          params: {
            search: search || undefined,
            category: category || undefined,
            brand: brand || undefined,
            grade: grade || undefined,
            condition: condition || undefined,
          },
          signal: ctrl.signal,
        });
        const list: Product[] = res.data.data ?? res.data ?? [];
        writeCache(key, list);
        setProducts(list);
      } catch (error) {
        if (ctrl.signal.aborted) return;
        console.error("PRODUCT API ERROR:", error);
        if (!saved) setProducts([]);
      } finally {
        if (!ctrl.signal.aborted) setLoading(false);
      }
    }, search ? 400 : 0);

    return () => {
      clearTimeout(timer);
      ctrl.abort();
    };
  }, [key, search, category, brand, grade, condition]);

  useEffect(() => {
    Promise.all([axios.get("/categories"), axios.get("/brands")])
      .then(([c, b]) => {
        const cats = c.data.data ?? c.data ?? [];
        const brs = b.data.data ?? b.data ?? [];
        writeCache("s2e_categories", cats);
        writeCache("s2e_brands", brs);
        setCategories(cats);
        setBrands(brs);
      })
      .catch((error) => console.error("FILTER API ERROR:", error));
  }, []);

  /* FILTER + SORT + PAGINATE */

  const filtered = useMemo(() => {
    const date = (p: Product) => new Date(p.created_at || 0).getTime();
    const sorters: Record<string, (a: Product, b: Product) => number> = {
      "price-low": (a, b) => a.price - b.price,
      "price-high": (a, b) => b.price - a.price,
      discount: (a, b) => (b.discount_percentage || 0) - (a.discount_percentage || 0),
      rating: (a, b) => (b.rating || 0) - (a.rating || 0),
      newest: (a, b) => date(b) - date(a),
    };

    return products
      .filter((p) => !minPrice || Number(p.price) >= Number(minPrice))
      .filter((p) => !maxPrice || Number(p.price) <= Number(maxPrice))
      .sort(sorters[sortBy] ?? sorters.newest);
  }, [products, minPrice, maxPrice, sortBy]);

  const totalPages = Math.ceil(filtered.length / PER_PAGE);
  const start = (page - 1) * PER_PAGE;
  const visibleProducts = filtered.slice(start, start + PER_PAGE);
  const range = filtered.length
    ? `${start + 1}-${start + visibleProducts.length}`
    : "0";

  useEffect(() => setPage(1), [search, category, brand, grade, condition, minPrice, maxPrice, sortBy]);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    listTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [page]);

  const resetFilters = () => {
    setSearch("");
    setCategory("");
    setBrand("");
    setGrade("");
    setCondition("");
    setMinPrice("");
    setMaxPrice("");
    setPage(1);
    window.history.replaceState({}, "", "/products");
  };

  const filterProps: FilterProps = {
    categories, brands,
    category, brand, grade, condition, minPrice, maxPrice,
    setCategory, setBrand, setGrade, setCondition, setMinPrice, setMaxPrice,
    sortBy, setSortBy, viewMode, setViewMode,
    onReset: resetFilters,
  };

  const gridCls =
    viewMode === "grid"
      ? "grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-3.5 lg:grid-cols-4 xl:grid-cols-5"
      : "grid grid-cols-2 gap-3 sm:grid-cols-1 sm:gap-4";

  const emptyBox = cx(
    "flex min-h-[260px] items-center justify-center rounded-2xl border",
    "border-slate-200 bg-white sm:min-h-[400px]"
  );

  return (
    <div className="min-h-screen bg-primary/10">
      <XmasStyles />
      <Navbar />

      <main className="mx-auto max-w-[1500px]">
        <DealsCarousel />

        <div className="px-2 pt-3 sm:px-6 lg:px-4">
          {/* DESKTOP FILTER BAR */}
          <div className="hidden lg:block">
            <FilterBar {...filterProps} />
          </div>

          {/* PRODUCTS */}
          <section
            ref={listTopRef}
            className="min-w-0 scroll-mt-20 pb-24 min-[836px]:pb-8"
          >
            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between lg:hidden">

              <div className="flex w-full items-center gap-2 sm:w-auto">
                <button
                  type="button"
                  onClick={() => setMobileFilters(true)}
                  className={cx(
                    "flex h-11 shrink-0 items-center gap-1.5 rounded-xl border border-slate-200",
                    "bg-white px-4 text-xs font-semibold text-slate-700 shadow-sm",
                    "active:scale-[0.98] sm:h-auto sm:rounded-lg sm:px-3 sm:py-2 lg:hidden"
                  )}
                >
                  <SlidersHorizontal className="h-4 w-4" />
                  Filter
                  {activeCount(filterProps) > 0 && (
                    <span
                    className={cx(
                      "flex h-5 min-w-5 items-center justify-center rounded-full bg-primary",
                      "px-1 text-[10px] font-bold text-white"
                    )}>
                      {activeCount(filterProps)}
                    </span>
                  )}
                </button>

                <div className="relative min-w-0 flex-1 sm:flex-none">
                  <select
                    value={sortBy}
                    aria-label="Sort products"
                    onChange={(e) => setSortBy(e.target.value)}
                    className={cx(
                      "h-11 w-full appearance-none rounded-xl border border-slate-200 bg-white",
                      "pl-3 pr-8 text-base font-medium text-slate-700 shadow-sm outline-none",
                      "focus:border-primary sm:h-auto sm:rounded-lg sm:py-2 sm:text-xs"
                    )}
                  >
                    {SORTS.map(([value, label]) => (
                      <option key={value} value={value}>{label}</option>
                    ))}
                  </select>
                  <ChevronDown
                  className={cx(
                    "pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5",
                    "-translate-y-1/2 text-slate-400"
                  )} />
                </div>

                <ViewToggle mode={viewMode} onChange={setViewMode} className="hidden sm:flex" />
              </div>
            </div>

            {loading ? (
              <div className={gridCls}>
                {Array.from({ length: 10 }, (_, i) => <ProductSkeleton key={i} />)}
              </div>
            ) : visibleProducts.length ? (
              <div className={gridCls}>
                {visibleProducts.map((product, index) => (
                  <ProductCard
                    key={product.id}
                    product={{ ...product, image: getImageUrl(product) }}
                    index={index}
                  />
                ))}
              </div>
            ) : (
              <div className={cx(emptyBox, "flex-col px-6 text-center")}>
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
                  <Search className="h-6 w-6 text-primary" />
                </div>
                <h3 className="mt-4 text-sm font-bold text-slate-900">No products found</h3>
                <p className="mt-1 max-w-sm text-xs text-slate-400">
                  We couldn't find products matching your current search or filters.
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className={cx(
                    "mt-5 rounded-lg bg-primary px-5 py-2.5 text-xs font-bold text-white",
                    "shadow-sm hover:opacity-90"
                  )}
                >
                  Clear Filters
                </button>
              </div>
            )}

            <Pagination page={page} total={totalPages} onChange={setPage} />
          </section>
        </div>
      </main>

      {/* MOBILE FILTER DRAWER */}
      {mobileFilters && (
        <div
          className="fixed inset-0 z-[10000] lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Filters"
        >
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setMobileFilters(false)}
          />

          <div
          className={cx(
            "absolute right-0 top-0 flex h-full w-[88%] max-w-[360px] flex-col",
            "bg-slate-50 shadow-2xl"
          )}>
            <div aria-hidden className="h-1 shrink-0" style={{ background: STRIPE }} />

            <div className="flex shrink-0 items-center justify-between px-4 py-3">
              <div>
                <h2 className="font-bold text-slate-900">Filters</h2>
                <p className="text-xs text-slate-400">Refine your products</p>
              </div>
              <button
                type="button"
                aria-label="Close filters"
                onClick={() => setMobileFilters(false)}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-sm"
              >
                <X className="h-4 w-4 text-slate-600" />
              </button>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-4">
              <FilterPanel {...filterProps} />
            </div>

            <div
            className={cx(
              "shrink-0 border-t border-slate-200 bg-white p-4",
              "pb-[max(1rem,env(safe-area-inset-bottom))]"
            )}>
              <button
                type="button"
                onClick={() => setMobileFilters(false)}
                className={cx(
                  "h-12 w-full rounded-xl bg-primary text-sm font-bold text-white",
                  "shadow-sm active:scale-[0.99]"
                )}
              >
                Show {filtered.length} products
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Products;