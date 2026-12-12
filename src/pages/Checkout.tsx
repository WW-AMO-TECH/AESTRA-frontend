import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import {
  Building2, Check, CheckCircle2, ChevronDown, Copy, CreditCard,
  Loader2, Lock, MapPin, Search, ShieldCheck, Store, Truck, Zap,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import Navbar from "@/components/Navbar";
import { formatPrice } from "@/lib/utils";
import axios from "@/api/axios";

type DType = "standard" | "express";
type Method = "card" | "transfer" | "";

interface Place {
  id: number; name: string; address: string; phone: string;
  opening_time: string; closing_time: string; is_active: boolean;
}
interface Rate { delivery_fee: number | string }

interface Form {
  fulfillment: "delivery" | "pickup";
  pState: string; pLoc: string;
  dState: string; dLoc: string;
  dType: DType | "";
  method: Method;
  bankName: string; bankTxn: string;
}

const DRAFT_KEY = "s2e_checkout_draft";
const EMPTY: Form = {
  fulfillment: "delivery", pState: "", pLoc: "", dState: "", dLoc: "",
  dType: "", method: "", bankName: "", bankTxn: "",
};
const FEE_PCT = { card: 2, transfer: 0.7 };
const ACCOUNT = { bank: "Zenith Bank", name: "SHOP2EASY Technologies", number: "0225328888" };
const DELIVERY_TYPES = [
  {
    id: "standard", label: "Standard", note: "Normal delivery", Icon: Truck,
    on: "border-yellow-500 bg-yellow-200 dark:bg-yellow-500/20",
    off: "border-input hover:border-yellow-400 hover:bg-yellow-50 dark:hover:bg-yellow-500/10",
  },
  {
    id: "express", label: "Express", note: "Faster delivery", Icon: Zap,
    on: "border-green-500 bg-green-200 dark:bg-green-500/20",
    off: "border-input hover:border-green-400 hover:bg-green-50 dark:hover:bg-green-500/10",
  },
] as const;

const isComplete = (f: Form) =>
  !!f.pLoc && !!f.method &&
  (f.fulfillment === "pickup" || (!!f.dLoc && !!f.dType)) &&
  (f.method !== "transfer" || (!!f.bankName.trim() && !!f.bankTxn.trim()));

const loadDraft = (): Form => {
  try {
    return { ...EMPTY, ...JSON.parse(sessionStorage.getItem(DRAFT_KEY) || "{}") };
  } catch {
    return EMPTY;
  }
};

const inputCls =
  "w-full rounded-xl border border-input bg-background px-3 py-2.5 text-sm outline-none " +
  "focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:cursor-not-allowed disabled:opacity-60";

/** Loads the pickup/delivery locations of a state. */
const usePlaces = (kind: "pickup" | "delivery", stateId: string) => {
  const [list, setList] = useState<Place[]>([]);
  useEffect(() => {
    if (!stateId) return setList([]);
    let live = true;
    axios
      .get(`/states/${stateId}/${kind}-locations`)
      .then((r) => live && setList(Array.isArray(r.data) ? r.data : []))
      .catch(() => live && setList([]));
    return () => { live = false; };
  }, [kind, stateId]);
  return list;
};

const Section = ({ n, title, children }: { n: number; title: string; children: React.ReactNode }) => (
  <section className="glass-card space-y-4 p-4 sm:p-5">
    <h2 className="flex items-center gap-2.5 text-base font-semibold">
      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-xs font-bold text-white">
        {n}
      </span>
      {title}
    </h2>
    {children}
  </section>
);

const Field = ({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) => (
  <div>
    <label className="mb-1 block text-xs font-medium">{label}</label>
    {children}
    {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
  </div>
);

const Choice = ({ active, onClick, children, disabled, on, off }: {
  active: boolean; onClick: () => void; children: React.ReactNode; disabled?: boolean;
  on?: string; off?: string;
}) => (
  <button
    type="button" onClick={onClick} disabled={disabled}
    className={`rounded-xl border-2 p-3 text-left text-sm transition-all disabled:cursor-not-allowed disabled:opacity-50 ${
      active
        ? on ?? "border-primary bg-primary/10"
        : off ?? "border-input hover:border-primary/40"
    }`}
  >
    {children}
  </button>
);

/** Type-to-search dropdown: click to see everything, type to narrow it down. */
const PlacePicker = ({ places, value, onChange, disabled, placeholder }: {
  places: Place[]; value: string; onChange: (id: string) => void;
  disabled?: boolean; placeholder: string;
}) => {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const selected = places.find((p) => String(p.id) === value);
  const query = q.trim().toLowerCase();
  const matches = places.filter(
    (p) => !query || `${p.name} ${p.address}`.toLowerCase().includes(query)
  );

  return (
    <div className="relative">
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
      <input
        value={open ? q : selected?.name ?? ""}
        disabled={disabled}
        placeholder={placeholder}
        onFocus={() => { setQ(""); setOpen(true); }}
        onBlur={() => setOpen(false)}
        onChange={(e) => setQ(e.target.value)}
        className={`${inputCls} pl-9 pr-9`}
      />
      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
      {open && (
        <div className="absolute inset-x-0 top-full z-30 mt-1 max-h-60 overflow-y-auto rounded-xl border border-input bg-background shadow-lg">
          {matches.length === 0 && (
            <p className="px-4 py-3 text-sm text-muted-foreground">
              {places.length ? "No matching locations." : "No locations available."}
            </p>
          )}
          {matches.map((p) => (
            <button
              key={p.id} type="button" disabled={!p.is_active}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => { onChange(String(p.id)); setOpen(false); }}
              className="flex w-full items-center justify-between gap-3 border-b border-input px-4 py-2.5 text-left last:border-0 hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span className="min-w-0">
                <span className="block truncate text-sm font-medium">{p.name}</span>
                {p.address && <span className="block truncate text-xs text-muted-foreground">{p.address}</span>}
              </span>
              {!p.is_active && <span className="shrink-0 text-xs">Inactive</span>}
              {String(p.id) === value && <Check className="h-4 w-4 shrink-0 text-primary" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

const Checkout = () => {
  const { user, cart } = useAuth();
  const navigate = useNavigate();

  const [f, setF] = useState<Form>(loadDraft);
  const set = (patch: Partial<Form>) => setF((s) => ({ ...s, ...patch }));
  const [editing, setEditing] = useState(() => !isComplete(f));
  const collapsed = !editing && isComplete(f);

  const [states, setStates] = useState<{ id: number; name: string }[]>([]);
  const [rates, setRates] = useState<Partial<Record<DType, Rate>>>({});
  const [ratesLoading, setRatesLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [reference, setReference] = useState<string | null>(null);

  const items: any[] = Array.isArray(cart) ? cart : [];
  const isDelivery = f.fulfillment === "delivery";
  const pickupPlaces = usePlaces("pickup", f.pState);
  const deliveryPlaces = usePlaces("delivery", isDelivery ? f.dState : "");
  const pickup = pickupPlaces.find((p) => String(p.id) === f.pLoc && p.is_active);
  const delivery = deliveryPlaces.find((p) => String(p.id) === f.dLoc && p.is_active);

  // Keep everything the customer typed, so going back never wipes the form.
  useEffect(() => {
    try { sessionStorage.setItem(DRAFT_KEY, JSON.stringify(f)); } catch { /* storage blocked */ }
  }, [f]);

  useEffect(() => {
    axios.get("/states")
      .then((r) => setStates(Array.isArray(r.data) ? r.data : []))
      .catch(() => setStates([]));
  }, []);

  useEffect(() => {
    if (!items.length && reference === null) navigate("/cart", { replace: true });
  }, [items.length, reference, navigate]);

  // Coming back from Paystack with the browser's back button.
  useEffect(() => {
    const onShow = (e: PageTransitionEvent) => e.persisted && setBusy(false);
    window.addEventListener("pageshow", onShow);
    return () => window.removeEventListener("pageshow", onShow);
  }, []);

  useEffect(() => {
    if (!isDelivery || !f.pLoc || !f.dLoc) { setRates({}); setRatesLoading(false); return; }
    let live = true;
    setRatesLoading(true);
    Promise.all(
      DELIVERY_TYPES.map(({ id }) =>
        axios
          .get("/delivery-rates/quote", {
            params: { pickup_location_id: f.pLoc, delivery_location_id: f.dLoc, delivery_type: id },
          })
          .then((r) => r.data as Rate)
          .catch(() => undefined)
      )
    ).then(([standard, express]) => {
      if (!live) return;
      setRates({ standard, express });
      setRatesLoading(false);
    });
    return () => { live = false; };
  }, [isDelivery, f.pLoc, f.dLoc]);

  const price = (i: any) => Number(i?.product?.final_price ?? i?.product?.price ?? 0);
  const subtotal = useMemo(() => items.reduce((t, i) => t + price(i) * Number(i.quantity ?? 0), 0), [items]);
  const deliveryFee = isDelivery && f.dType ? Number(rates[f.dType]?.delivery_fee ?? 0) : 0;
  const before = subtotal + deliveryFee;
  const txFee = f.method ? (before * FEE_PCT[f.method]) / 100 : 0;
  const total = before + txFee;

  const issue =
    !user?.phone ? "Add a phone number to your account to continue."
    : !pickup ? "Select a pickup location."
    : isDelivery && !delivery ? "Select a delivery location."
    : isDelivery && !(f.dType && rates[f.dType]) ? "Choose a delivery type."
    : !f.method ? "Choose a payment method."
    : f.method === "transfer" && (!f.bankName.trim() || !f.bankTxn.trim())
      ? "Enter your transfer details."
    : "";

  const copyNumber = async () => {
    try {
      await navigator.clipboard.writeText(ACCOUNT.number);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch { toast.error("Couldn't copy. Please copy the number manually."); }
  };

  const submit = async () => {
    if (issue || busy || !user?.email) return;
    const stateName = (id: string) => states.find((s) => String(s.id) === id)?.name || id;
    const payload = {
      email: user.email,
      fulfillment: f.fulfillment,
      full_name: user.name,
      phone: user.phone,
      pickup_state: stateName(f.pState),
      pickup_location_id: Number(f.pLoc),
      pickup_location: pickup!.name,
      delivery_state: isDelivery ? stateName(f.dState) : null,
      delivery_location_id: isDelivery ? Number(f.dLoc) : null,
      delivery_location: isDelivery ? delivery!.name : null,
      delivery_type: isDelivery ? f.dType : null, // fee is calculated by the backend
      items: items.map((i) => ({ product_id: i.product.id, quantity: Number(i.quantity) })),
    };

    setBusy(true);
    try {
      if (f.method === "transfer") {
        const { data } = await axios.post("/payments/bank-transfer", {
          ...payload, bank_account_name: f.bankName.trim(), bank_transaction_number: f.bankTxn.trim(),
        });
        set({ bankName: "", bankTxn: "" }); // keep the rest, drop one-time transfer details
        setReference(data?.reference || "");
      } else {
        const { data } = await axios.post("/payments/initiate", { ...payload, payment_method: "paystack" });
        if (!data?.authorization_url) throw new Error("Missing Paystack URL");
        window.location.href = data.authorization_url;
        return;
      }
    } catch (e: any) {
      if (f.method === "card") {
        navigate(
          `/payment-failed?message=${encodeURIComponent(
            "We couldn't start your payment. Please try again or use another payment method."
          )}`
        );
      } else {
        toast.error(e?.response?.data?.message || "We couldn't complete that. Please try again.");
      }
    }
    setBusy(false);
  };

  if (reference !== null) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex min-h-[70vh] items-center justify-center px-4 pb-24">
          <div className="glass-card w-full max-w-lg p-8 text-center">
            <CheckCircle2 className="mx-auto h-14 w-14 text-primary" />
            <h2 className="mt-4 text-2xl font-bold">Transfer details submitted</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Your order stays pending until we verify the payment. Keep your transfer receipt until then.
            </p>
            {reference && (
              <div className="mt-5 rounded-xl border border-primary/20 bg-primary/5 p-4 text-left">
                <p className="text-xs text-muted-foreground">Order reference</p>
                <p className="mt-1 font-semibold">{reference}</p>
              </div>
            )}
            <button
              onClick={() => navigate("/dashboard", { state: { tab: "orders" } })}
              className="btn-primary-glow mt-6 w-full"
            >
              View my orders
            </button>
          </div>
        </div>
      </div>
    );
  }

  const feeLabel = (m: "card" | "transfer") => `${FEE_PCT[m]}% fee`;

  return (
    <div className="min-h-screen bg-primary/20">
      <Navbar />
      <div className="container mx-auto grid gap-5 px-3 pb-24 pt-4 min-[836px]:pb-8 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          <Section n={1} title="Your details">
            <div className="grid gap-3 sm:grid-cols-2">
              {[["Full name", user?.name], ["Phone number", user?.phone]].map(([label, val]) => (
                <Field key={label} label={label as string}>
                  <div className="flex items-center justify-between gap-2 rounded-xl border border-input bg-muted/50 px-3 py-2.5 text-sm">
                    <span className="truncate">{val || "Not set"}</span>
                    <Lock className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                  </div>
                </Field>
              ))}
            </div>
            <p className="text-xs text-muted-foreground">
              Taken from your account.{" "}
              <Link to="/dashboard" className="font-medium text-primary hover:underline">Edit in your profile</Link>
            </p>
          </Section>

          {collapsed ? (
            <Section n={2} title="Checkout information">
              <div className="space-y-2.5 text-sm">
                {[
                  ["Order type", isDelivery ? "Delivery" : "Pickup"],
                  ["Pickup", pickup?.name ?? "..."],
                  ...(isDelivery
                    ? [
                        ["Delivery to", delivery?.name ?? "..."],
                        ["Delivery type", f.dType ? `${f.dType === "express" ? "Express" : "Standard"} (${formatPrice(deliveryFee)})` : "—"],
                      ]
                    : []),
                  ["Payment", f.method === "transfer" ? "Bank transfer" : "Card (Paystack)"],
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-4">
                    <span className="text-muted-foreground">{k}</span>
                    <span className="min-w-0 truncate text-right font-medium">{v}</span>
                  </div>
                ))}
              </div>
            </Section>
          ) : (
          <>
          <Section n={2} title="How do you want your order?">
            <div className="grid grid-cols-2 gap-3">
              {([["delivery", "🚚 Delivery"], ["pickup", "🏪 Pickup"]] as const).map(([id, label]) => (
                <Choice key={id} active={f.fulfillment === id}
                  onClick={() => set({ fulfillment: id, dType: "" })}>
                  <span className="flex justify-center gap-2 font-medium">{label}</span>
                </Choice>
              ))}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Pickup state">
                <select value={f.pState} className={inputCls}
                  onChange={(e) => set({ pState: e.target.value, pLoc: "", dType: "" })}>
                  <option value="">Select state</option>
                  {states.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </Field>
              <Field label="Pickup location" hint="Where your order comes from.">
                <PlacePicker places={pickupPlaces} value={f.pLoc} disabled={!f.pState}
                  placeholder={f.pState ? "Search pickup locations" : "Select a state first"}
                  onChange={(id) => set({ pLoc: id, dType: "" })} />
              </Field>
            </div>

            {!isDelivery && pickup && (
              <div className="space-y-1 rounded-xl border-2 border-primary bg-primary/10 p-4 text-sm">
                <p className="flex items-center gap-2 font-semibold"><MapPin className="h-4 w-4 text-primary" />{pickup.name}</p>
                <p className="text-xs text-muted-foreground">{pickup.address}</p>
                {(pickup.phone || pickup.opening_time) && (
                  <p className="text-xs text-muted-foreground">
                    {pickup.phone}{pickup.phone && pickup.opening_time ? " · " : ""}
                    {pickup.opening_time && `Open ${pickup.opening_time} - ${pickup.closing_time}`}
                  </p>
                )}
              </div>
            )}

            {isDelivery && (
              <>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field label="Delivery state">
                    <select value={f.dState} className={inputCls}
                      onChange={(e) => set({ dState: e.target.value, dLoc: "", dType: "" })}>
                      <option value="">Select state</option>
                      {states.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </select>
                  </Field>
                  <Field label="Delivery location" hint="The place closest to you.">
                    <PlacePicker places={deliveryPlaces} value={f.dLoc} disabled={!f.dState}
                      placeholder={f.dState ? "Search delivery locations" : "Select a state first"}
                      onChange={(id) => set({ dLoc: id, dType: "" })} />
                  </Field>
                </div>

                {pickup && delivery && (
                  <div className="space-y-3">
                    <p className="text-sm font-medium">Delivery type</p>
                    <div className="grid gap-3 sm:grid-cols-2">
                      {DELIVERY_TYPES.map(({ id, label, note, Icon, on, off }) => (
                        <Choice key={id} active={f.dType === id} on={on} off={off}
                          disabled={ratesLoading || !rates[id]} onClick={() => set({ dType: id })}>
                          <span className="flex items-center justify-between gap-3">
                            <span className="flex items-center gap-2">
                              <Icon className="h-4 w-4 text-primary" />
                              <span>
                                <span className="block font-semibold">{label}</span>
                                <span className="block text-xs text-muted-foreground">{note}</span>
                              </span>
                            </span>
                            {ratesLoading ? <Loader2 className="h-4 w-4 animate-spin" />
                              : rates[id] ? <b>{formatPrice(Number(rates[id]!.delivery_fee))}</b>
                              : <span className="text-xs text-muted-foreground">Unavailable</span>}
                          </span>
                        </Choice>
                      ))}
                    </div>
                    {!ratesLoading && !rates.standard && !rates.express && (
                      <p className="text-sm text-destructive">
                        No delivery option for these locations. Please choose different ones.
                      </p>
                    )}
                  </div>
                )}
              </>
            )}
          </Section>

          <Section n={3} title="Payment">
            <div className="grid gap-3 sm:grid-cols-2">
              {([["card", "Pay with card (Paystack)", CreditCard], ["transfer", "Bank transfer", Building2]] as const)
                .map(([id, label, Icon]) => (
                  <Choice key={id} active={f.method === id} onClick={() => set({ method: id })}>
                    <span className="flex items-center gap-2 font-medium"><Icon className="h-4 w-4 text-primary" />{label}</span>
                    <span className="mt-1 block text-xs text-muted-foreground">{feeLabel(id)}</span>
                  </Choice>
                ))}
            </div>

            {f.method === "card" && (
              <p className="rounded-xl bg-muted/50 p-3 text-xs text-muted-foreground">
                You'll be redirected to Paystack to pay securely. If you come back, your details are still here.
              </p>
            )}

            {f.method === "transfer" && (
              <div className="space-y-4">
                <div className="space-y-2.5 rounded-xl border-2 border-primary bg-primary/10 p-4 text-sm">
                  {[["Bank", ACCOUNT.bank], ["Account name", ACCOUNT.name]].map(([k, v]) => (
                    <div key={k} className="flex justify-between gap-4">
                      <span className="text-muted-foreground">{k}</span><b>{v}</b>
                    </div>
                  ))}
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-muted-foreground">Account number</span>
                    <button type="button" onClick={copyNumber} className="flex items-center gap-2 font-semibold text-primary">
                      {ACCOUNT.number}
                      {copied ? <CheckCircle2 className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                    </button>
                  </div>
                  <div className="flex justify-between border-t border-primary/20 pt-2.5 font-bold">
                    <span>Amount to transfer</span><span>{formatPrice(total)}</span>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground">
                  Transfer the exact amount, then fill in the details below. Your order stays pending until we verify it.
                </p>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field label="Account name used for payment">
                    <input value={f.bankName} onChange={(e) => set({ bankName: e.target.value })}
                      placeholder="Name on the account you paid from" className={inputCls} />
                  </Field>
                  <Field label="Transaction number / Session ID">
                    <input value={f.bankTxn} onChange={(e) => set({ bankTxn: e.target.value })}
                      placeholder="From your bank's receipt" className={inputCls} />
                  </Field>
                </div>
              </div>
            )}
            {!issue && (
              <button type="button" onClick={() => setEditing(false)}
                className="w-full rounded-xl border border-primary py-2.5 text-sm font-medium text-primary hover:bg-primary/10">
                Done
              </button>
            )}
          </Section>
          </>
          )}
        </div>

        <aside className="glass-card h-fit space-y-3 p-5 lg:sticky lg:top-24">
          <h3 className="font-bold">Order summary</h3>
          <div className="max-h-56 space-y-2 overflow-y-auto text-sm">
            {items.map((i) => (
              <div key={i.product.id} className="flex justify-between gap-4">
                <span className="min-w-0 truncate">{i.product.name} × {i.quantity}</span>
                <span className="shrink-0">{formatPrice(price(i) * i.quantity)}</span>
              </div>
            ))}
          </div>

          <div className="space-y-2 border-t pt-3 text-sm">
            <div className="flex justify-between"><span>Subtotal</span><span>{formatPrice(subtotal)}</span></div>
            {isDelivery && (
              <div className="flex justify-between">
                <span>Delivery</span><span>{f.dType ? formatPrice(deliveryFee) : "—"}</span>
              </div>
            )}
            {f.method && (
              <div className="flex justify-between">
                <span>Transaction fee ({FEE_PCT[f.method]}%)</span><span>{formatPrice(txFee)}</span>
              </div>
            )}
          </div>
          <div className="flex justify-between border-t pt-3 text-base font-bold">
            <span>Total</span><span>{formatPrice(total)}</span>
          </div>

          {collapsed && (
            <button type="button" onClick={() => setEditing(true)}
              className="w-full rounded-xl border border-primary py-2.5 text-sm font-medium text-primary hover:bg-primary/10">
              Edit checkout information
            </button>
          )}
          <button onClick={submit} disabled={!!issue || busy}
            className="btn-primary-glow flex w-full items-center justify-center gap-2 disabled:cursor-not-allowed disabled:opacity-50">
            {busy && <Loader2 className="h-4 w-4 animate-spin" />}
            {busy ? "Please wait..." : f.method === "transfer" ? "I've transferred" : `Pay ${formatPrice(total)}`}
          </button>
          {issue && <p className="text-center text-xs text-muted-foreground">{issue}</p>}
          <p className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
            <ShieldCheck className="h-3.5 w-3.5" /> Secure checkout
          </p>
        </aside>
      </div>
    </div>
  );
};

export default Checkout;