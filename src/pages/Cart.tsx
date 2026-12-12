import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Loader2, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import Navbar from "@/components/Navbar";
import { formatPrice } from "@/lib/utils";
import { broadcastCartCount } from "@/hooks/useLiveCartCount";

const API_IMAGE = "https://aestra.onrender.com";
// Nav badge shows total units (true) or number of different products (false). Match your Navbar.
const BADGE_COUNTS_QUANTITY = true;
const SAVE_DELAY = 350; // ms to wait for more clicks before saving to the server

const unitPrice = (p: any) => Number(p?.final_price ?? p?.price ?? 0);

const imageOf = (p: any) => {
  if (p?.image) return p.image;
  const url = p?.images?.[0]?.image_url;
  if (!url) return "/placeholder.png";
  return url.startsWith("http") ? url : `${API_IMAGE}${url}`;
};

/** One cart row. memo() means only the row you click re-renders. */
const CartRow = memo(({ item, onQty, onRemove }: {
  item: any; onQty: (id: number, delta: number) => void; onRemove: (id: number) => void;
}) => {
  const p = item.product;
  const stepCls =
    "flex h-7 w-7 items-center justify-center rounded-lg border border-input transition-colors hover:bg-secondary active:scale-90 disabled:opacity-40";

  return (
    <div className="glass-card flex gap-3 p-3">
      <img
        src={imageOf(p)} alt={p?.name || "Product"} width={80} height={80}
        loading="lazy" decoding="async"
        className="h-20 w-20 shrink-0 rounded-md object-cover"
      />
      <div className="min-w-0 flex-1">
        <Link to={`/products/${p?.id}`} className="text-xs font-semibold transition-colors hover:text-primary">
          {p?.name}
        </Link>
        <p className="mt-0.5 text-[10px] text-muted-foreground">{p?.brand?.name || p?.brand || ""}</p>

        <div className="mt-2 flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <button type="button" disabled={item.quantity <= 1} onClick={() => onQty(item.id, -1)} className={stepCls}>
              <Minus className="h-3 w-3" />
            </button>
            <span className="w-6 text-center text-xs font-medium tabular-nums">{item.quantity}</span>
            <button type="button" onClick={() => onQty(item.id, 1)} className={stepCls}>
              <Plus className="h-3 w-3" />
            </button>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-sm font-bold tabular-nums">{formatPrice(unitPrice(p) * item.quantity)}</span>
            <button
              type="button" onClick={() => onRemove(item.id)} aria-label="Remove item"
              className="rounded-lg p-1.5 text-destructive transition-colors hover:bg-destructive/10 active:scale-90"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
});

const RowSkeleton = () => (
  <div className="glass-card flex animate-pulse gap-3 p-3">
    <div className="h-20 w-20 shrink-0 rounded-md bg-muted" />
    <div className="flex-1 space-y-2 pt-1">
      <div className="h-3 w-3/4 rounded bg-muted" />
      <div className="h-2.5 w-1/4 rounded bg-muted" />
      <div className="h-7 w-1/2 rounded bg-muted" />
    </div>
  </div>
);

const Cart = () => {
  const navigate = useNavigate();
  const { user, cart, fetchCart, removeFromCart, updateQuantity } = useAuth();

  // The last cart we saw is kept on this device, so the page can paint it instantly.
  const cacheKey = `s2e_cart_${user?.id ?? "guest"}`;
  const readCache = (): any[] => {
    try { return JSON.parse(localStorage.getItem(cacheKey) || "[]"); } catch { return []; }
  };
  const [items, setItems] = useState<any[]>(() =>
    Array.isArray(cart) && cart.length ? cart : readCache()
  ); // what the screen shows (updates instantly)
  const [loaded, setLoaded] = useState(false); // server answered at least once
  const [leaving, setLeaving] = useState(false);

  // Refs let the stable callbacks below always see the latest values.
  const itemsRef = useRef(items);
  itemsRef.current = items;
  const api = useRef({ updateQuantity, removeFromCart, fetchCart });
  api.current = { updateQuantity, removeFromCart, fetchCart };
  const serverCart = useRef(items); // last cart the server confirmed (used to undo on failure)
  const timers = useRef(new Map<number, ReturnType<typeof setTimeout>>());
  const busy = useRef(0); // saves waiting or in flight

  // Accept server data only when no save is in progress, so it can't overwrite instant changes.
  // Before the first answer, an empty list from the context only means "not loaded yet".
  useEffect(() => {
    if (!Array.isArray(cart) || (!loaded && cart.length === 0)) return;
    serverCart.current = cart;
    if (busy.current === 0) setItems(cart);
  }, [cart, loaded]);

  // Refresh quietly in the background; the saved cart is already on screen.
  useEffect(() => {
    Promise.resolve(api.current.fetchCart()).catch(() => {}).finally(() => setLoaded(true));
  }, []);

  useEffect(() => {
    try { localStorage.setItem(cacheKey, JSON.stringify(items)); } catch { /* storage full or blocked */ }
  }, [items, cacheKey]);

  const undo = useCallback((message: string) => {
    setItems(serverCart.current);
    toast.error(message);
    api.current.fetchCart();
  }, []);

  const save = useCallback(async (id: number) => {
    timers.current.delete(id);
    const item = itemsRef.current.find((i) => i.id === id);
    try {
      if (item) await api.current.updateQuantity(id, item.quantity);
    } catch {
      undo("Couldn't update the quantity. Please try again.");
    } finally {
      busy.current--;
    }
  }, [undo]);

  const onQty = useCallback((id: number, delta: number) => {
    setItems((list) =>
      list.map((i) => (i.id === id ? { ...i, quantity: Math.max(1, i.quantity + delta) } : i))
    );
    const t = timers.current.get(id);
    if (t) clearTimeout(t);
    else busy.current++;
    timers.current.set(id, setTimeout(() => save(id), SAVE_DELAY));
  }, [save]);

  const onRemove = useCallback(async (id: number) => {
    const t = timers.current.get(id);
    if (t) { clearTimeout(t); timers.current.delete(id); busy.current--; }
    setItems((list) => list.filter((i) => i.id !== id));
    busy.current++;
    try {
      await api.current.removeFromCart(id);
    } catch {
      undo("Couldn't remove the item. Please try again.");
    } finally {
      busy.current--;
    }
  }, [undo]);

  // Save any quantity still waiting, then continue, so checkout always sees the right numbers.
  const goToCheckout = async () => {
    setLeaving(true);
    const waiting = [...timers.current.keys()];
    waiting.forEach((id) => clearTimeout(timers.current.get(id)));
    await Promise.all(waiting.map(save));
    navigate("/checkout");
  };

  const subtotal = useMemo(() => items.reduce((s, i) => s + unitPrice(i.product) * i.quantity, 0), [items]);
  const count = useMemo(() => items.reduce((s, i) => s + i.quantity, 0), [items]);

  // Tell the navbars right away, without waiting for the server.
  useEffect(() => {
    if (!loaded && items.length === 0) return;
    broadcastCartCount(BADGE_COUNTS_QUANTITY ? count : items.length);
  }, [count, items.length, loaded]);

  return (
    <div className="min-h-screen bg-primary/10">
      <Navbar />
      <div className="container mx-auto px-3 py-5 pb-24 lg:px-4 lg:py-8 lg:pb-8">
        {items.length === 0 && !loaded ? (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="space-y-3 lg:col-span-2">
              {[0, 1, 2].map((n) => <RowSkeleton key={n} />)}
            </div>
          </div>
        ) : items.length === 0 ? (
          <div className="animate-fade-in py-20 text-center">
            <ShoppingBag className="mx-auto mb-4 h-14 w-14 text-muted" />
            <p className="mb-4 text-sm text-muted-foreground">Your cart is empty</p>
            <Link to="/products" className="btn-primary-glow inline-block text-sm">Browse Products</Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="space-y-3 lg:col-span-2">
              {items.map((item) => (
                <CartRow key={item.id} item={item} onQty={onQty} onRemove={onRemove} />
              ))}
              <div className="py-4 text-center">
                <Link to="/products" className="btn-primary-glow inline-block text-sm">Browse Products</Link>
              </div>
            </div>

            <div className="glass-card sticky top-24 h-fit p-4">
              <h3 className="mb-3 text-base font-semibold">Order Summary</h3>
              <div className="flex justify-between text-sm">
                <span className="text-xs text-muted-foreground">
                  Subtotal ({count} {count === 1 ? "item" : "items"})
                </span>
                <span className="font-semibold tabular-nums">{formatPrice(subtotal)}</span>
              </div>
              <button
                type="button" onClick={goToCheckout} disabled={leaving}
                className="btn-primary-glow mt-4 flex w-full items-center justify-center gap-2 text-sm disabled:opacity-70"
              >
                {leaving && <Loader2 className="h-4 w-4 animate-spin" />}
                Proceed to Checkout
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Cart;