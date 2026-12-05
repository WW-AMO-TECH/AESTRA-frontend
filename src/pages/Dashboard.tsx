
import { useState, useEffect } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import Navbar from "@/components/Navbar";
import {
  User,
  Heart,
  Package,
  FileText,
  MapPin,
  Settings,
  LogOut,
  Loader2,
  ShoppingBag,
  ChevronRight,
  ShieldCheck,
  Clock,
  CheckCircle2,
  Camera,
  ArrowUpRight,
  LayoutDashboard,
  CreditCard,
  Bell,
  Pencil,
  X,
} from "lucide-react";
import axios from "@/api/axios";
import { formatPrice } from "@/lib/utils";

type TabKey =
  | "overview"
  | "profile"
  | "wishlist"
  | "orders"
  | "tracking"
  | "receipts"
  | "settings";

const Dashboard = () => {
  const { user, logout, addToCart } = useAuth();
  const location = useLocation();

  const [activeTab, setActiveTab] = useState<TabKey>(
    location.state?.tab || "overview"
  );
  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState("");
  const [selectedReceipt, setSelectedReceipt] = useState<any | null>(null);

  const [orders, setOrders] = useState<any[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);

  const [wishlist, setWishlist] = useState<any[]>([]);
  const [loadingWishlist, setLoadingWishlist] = useState(false);

  const userName = user?.name || "Customer";
  const initials = userName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((word: string) => word[0])
    .join("")
    .toUpperCase();

  const profileImage =
    user?.avatar ||
    user?.profile_picture ||
    user?.business_logo ||
    user?.logo ||
    null;

  const accountLabel =
    user?.business_name || user?.role || "Customer Account";

  const TAB_CONFIG = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "profile", label: "My Profile", icon: User },
    { id: "orders", label: "My Orders", icon: Package },
    { id: "wishlist", label: "Wishlist", icon: Heart },
    { id: "tracking", label: "Track Orders", icon: MapPin },
    { id: "receipts", label: "Receipts", icon: FileText },
    { id: "settings", label: "Settings", icon: Settings },
  ] as const;

  const getTabBadge = (tabId: string) => {
    switch (tabId) {
      case "orders":
        return orders.length;
      case "wishlist":
        return wishlist.length;
      default:
        return 0;
    }
  };

  const changeTab = (tab: TabKey) => {
    setActiveTab(tab);
    setSelectedReceipt(null);
  };

  const fetchWishlist = async () => {
    if (!user) {
      setWishlist([]);
      setLoadingWishlist(false);
      return;
    }

    try {
      setLoadingWishlist(true);

      const response = await axios.get("/wishlist");
      const data = response?.data;
      const normalizedWishlist = Array.isArray(data)
        ? data
        : Array.isArray(data?.wishlist)
          ? data.wishlist
          : [];

      setWishlist(normalizedWishlist);
    } catch (error) {
      console.error(error);
      toast.error("Failed to load wishlist");
    } finally {
      setLoadingWishlist(false);
    }
  };

  const fetchOrders = async () => {
    if (!user) {
      setOrders([]);
      setLoadingOrders(false);
      return;
    }

    try {
      setLoadingOrders(true);

      const response = await axios.get("/orders");
      const data = response?.data;
      const normalizedOrders = Array.isArray(data)
        ? data
        : Array.isArray(data?.orders)
          ? data.orders
          : [];

      setOrders(normalizedOrders);
    } catch (error) {
      console.error(error);
      toast.error("Failed to load orders");
    } finally {
      setLoadingOrders(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchWishlist();
      fetchOrders();
    } else {
      setWishlist([]);
      setOrders([]);
    }
  }, [user]);

  const removeFromWishlist = async (productId: number) => {
    if (!user) {
      toast.error("Please login first");
      return;
    }

    try {
      setLoadingWishlist(true);

      const response = await axios.delete(`/wishlist/${productId}`);

      toast.success(
        response?.data?.message || "Removed from wishlist"
      );

      setWishlist((prev) =>
        prev.filter((item) => item.product_id !== productId)
      );
    } catch (error) {
      console.error(error);
      toast.error("Failed to remove from wishlist");
    } finally {
      setLoadingWishlist(false);
    }
  };

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const deliveredOrders = orders.filter(
    (order) => order.status?.toLowerCase() === "delivered"
  ).length;

  const pendingOrders = orders.filter((order) =>
    ["pending", "processing", "shipped"].includes(
      order.status?.toLowerCase()
    )
  ).length;

  const renderStatus = (status: string) => {
    const value = String(status || "pending").toLowerCase();

    const styles: Record<string, string> = {
      processing: "bg-gray-100 text-gray-600",
      pending: "bg-amber-50 text-amber-700",
      shipped: "bg-blue-50 text-blue-700",
      delivered: "bg-green-50 text-green-700",
      declined: "bg-red-50 text-red-700",
      paid: "bg-green-50 text-green-700",
      unpaid: "bg-amber-50 text-amber-700",
      cancelled: "bg-red-50 text-red-700",
    };

    return (
      <span
        className={`inline-flex items-center rounded-full px-3 py-1 text-[11px] font-semibold capitalize ${
          styles[value] || "bg-gray-100 text-gray-600"
        }`}
      >
        {value.replace(/_/g, " ")}
      </span>
    );
  };

  const SectionHeading = ({
    title,
    description,
  }: {
    title: string;
    description?: string;
  }) => (
    <div className="mb-5">
      <h2 className="text-xl font-bold tracking-tight text-foreground">
        {title}
      </h2>
      {description && (
        <p className="mt-1 text-sm text-muted-foreground">
          {description}
        </p>
      )}
    </div>
  );

  // PROFILE HEADER

  const renderIdentity = () => (
    <div className="relative overflow-hidden rounded-2xl border border-border bg-card">
      <div className="h-28 bg-gradient-to-r from-primary/20 via-primary/10 to-secondary" />

      <div className="px-5 pb-5 sm:px-7">
        <div className="-mt-12 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex items-end gap-4">
            <div className="relative flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-4 border-card bg-primary text-2xl font-bold text-white shadow-md">
              {profileImage ? (
                <img
                  src={profileImage}
                  alt={userName}
                  className="h-full w-full object-cover"
                />
              ) : (
                initials
              )}

              <button
                type="button"
                onClick={() =>
                  toast.info("Profile picture upload is not connected yet.")
                }
                className="absolute bottom-0 right-0 rounded-tl-lg bg-black/60 p-1.5 text-white"
                aria-label="Change profile picture"
              >
                <Camera size={13} />
              </button>
            </div>

            <div className="pb-1 min-w-0">
              <h1 className="text-xl font-bold text-foreground sm:text-2xl truncate">
                {userName}
              </h1>
              <p className="mt-1 text-sm text-muted-foreground truncate">
                {user.email}
              </p>
              <div className="mt-2 flex items-center gap-2">
                <span className="rounded-full bg-primary/10 px-2.5 py-1 text-[10px] font-semibold text-primary">
                  {accountLabel}
                </span>
                <span className="flex items-center gap-1 text-[10px] font-medium text-green-600">
                  <ShieldCheck size={13} />
                  Active account
                </span>
              </div>
            </div>
          </div>

          <button
            onClick={() => changeTab("profile")}
            className="flex items-center justify-center gap-2 rounded-xl border border-border px-4 py-2.5 text-sm font-semibold transition hover:bg-secondary"
          >
            <Pencil size={15} />
            Edit Profile
          </button>
        </div>
      </div>
    </div>
  );

  // DASHBOARD NAVIGATION

  const renderNavigation = () => (
    <div className="sticky top-0 z-20 -mx-1 rounded-xl border border-border bg-card/95 p-2 shadow-sm backdrop-blur-md">
      <div className="flex gap-1 overflow-x-auto scrollbar-hide">
        {TAB_CONFIG.map((tab) => {
          const Icon = tab.icon;
          const badge = getTabBadge(tab.id);

          return (
            <button
              key={tab.id}
              onClick={() => changeTab(tab.id as TabKey)}
              className={`relative flex shrink-0 items-center gap-2 rounded-lg px-3.5 py-3 text-sm font-medium transition-all ${
                activeTab === tab.id
                  ? "bg-primary text-white shadow-sm"
                  : "text-muted-foreground hover:bg-secondary hover:text-foreground"
              }`}
            >
              <Icon size={17} />
              <span>{tab.label}</span>

              {badge > 0 && (
                <span
                  className={`flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-[10px] font-bold ${
                    activeTab === tab.id
                      ? "bg-white text-primary"
                      : "bg-primary/10 text-primary"
                  }`}
                >
                  {badge}
                </span>
              )}
            </button>
          );
        })}

        <div className="ml-auto hidden shrink-0 sm:block">
          <button
            onClick={logout}
            className="flex h-full items-center gap-2 rounded-lg px-3 text-sm font-medium text-red-500 transition hover:bg-red-50"
          >
            <LogOut size={16} />
            Logout
          </button>
        </div>
      </div>
    </div>
  );

  // OVERVIEW STATISTICS

  const renderStats = () => {
    const stats = [
      {
        label: "Total Orders",
        value: orders.length,
        icon: ShoppingBag,
        color: "bg-blue-50 text-blue-600",
        tab: "orders" as TabKey,
      },
      {
        label: "Wishlist Items",
        value: wishlist.length,
        icon: Heart,
        color: "bg-pink-50 text-pink-600",
        tab: "wishlist" as TabKey,
      },
      {
        label: "Delivered",
        value: deliveredOrders,
        icon: CheckCircle2,
        color: "bg-green-50 text-green-600",
        tab: "orders" as TabKey,
      },
      {
        label: "In Progress",
        value: pendingOrders,
        icon: Clock,
        color: "bg-amber-50 text-amber-600",
        tab: "orders" as TabKey,
      },
    ];

    return (
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <button
              key={stat.label}
              onClick={() => changeTab(stat.tab)}
              className="rounded-2xl border border-border bg-card p-4 text-left transition hover:-translate-y-0.5 hover:shadow-md sm:p-5"
            >
              <div className="flex items-center justify-between gap-2">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-xl ${stat.color}`}
                >
                  <Icon size={19} />
                </div>
                <ArrowUpRight
                  size={16}
                  className="text-muted-foreground"
                />
              </div>

              <p className="mt-4 text-2xl font-bold text-foreground">
                {stat.value}
              </p>
              <p className="mt-1 text-xs font-medium text-muted-foreground sm:text-sm">
                {stat.label}
              </p>
            </button>
          );
        })}
      </div>
    );
  };

  // QUICK ACTIONS

  const renderQuickActions = () => (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
      {[
        {
          title: "My Orders",
          description: "View purchases",
          icon: Package,
          tab: "orders" as TabKey,
        },
        {
          title: "Wishlist",
          description: "Saved products",
          icon: Heart,
          tab: "wishlist" as TabKey,
        },
        {
          title: "Track Order",
          description: "Check delivery",
          icon: MapPin,
          tab: "tracking" as TabKey,
        },
        {
          title: "Account Settings",
          description: "Manage account",
          icon: Settings,
          tab: "settings" as TabKey,
        },
      ].map((action) => {
        const Icon = action.icon;

        return (
          <button
            key={action.title}
            onClick={() => changeTab(action.tab)}
            className="group flex items-center gap-3 rounded-xl border border-border bg-card p-3.5 text-left transition hover:border-primary/40 hover:bg-primary/[0.03] sm:p-4"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-foreground transition group-hover:bg-primary/10 group-hover:text-primary">
              <Icon size={18} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-foreground">
                {action.title}
              </p>
              <p className="mt-1 text-[11px] text-muted-foreground">
                {action.description}
              </p>
            </div>
            <ChevronRight
              size={15}
              className="shrink-0 text-muted-foreground"
            />
          </button>
        );
      })}
    </div>
  );

  // RECENT ORDERS

  const renderRecentOrders = () => (
    <div className="rounded-2xl border border-border bg-card">
      <div className="flex items-center justify-between gap-3 border-b border-border p-4 sm:p-5">
        <div>
          <h3 className="font-bold text-foreground">Recent Orders</h3>
          <p className="mt-1 text-xs text-muted-foreground">
            Your latest purchases
          </p>
        </div>

        <button
          onClick={() => changeTab("orders")}
          className="flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
        >
          View all <ChevronRight size={14} />
        </button>
      </div>

      {loadingOrders ? (
        <div className="flex justify-center py-10">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
        </div>
      ) : orders.length === 0 ? (
        <div className="px-5 py-10 text-center">
          <Package
            size={30}
            className="mx-auto mb-3 text-muted-foreground/50"
          />
          <p className="text-sm font-semibold text-foreground">
            No orders yet
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Your purchases will appear here.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-border">
          {orders.slice(0, 4).map((order) => (
            <div
              key={order.id}
              className="flex flex-wrap items-center justify-between gap-3 p-4 sm:px-5"
            >
              <div className="min-w-0">
                <p className="text-sm font-semibold text-foreground">
                  #{order.order_number || order.id}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {new Date(order.created_at).toLocaleDateString("en-NG", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </p>
              </div>

              <div className="flex items-center gap-3">
                <div className="text-right">
                  <p className="text-sm font-bold text-foreground">
                    {formatPrice(order.total_price || order.total)}
                  </p>
                  <div className="mt-1">
                    {renderStatus(order.status)}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  // PROFILE

  const renderProfile = () => (
    <div className="space-y-5">
      <SectionHeading
        title="Personal Information"
        description="Manage your personal and account details."
      />

      <div className="rounded-2xl border border-border bg-card p-5 sm:p-6">
        <div className="mb-6 flex items-center justify-between">
          <h3 className="font-bold">Basic Details</h3>

          <button
            onClick={() => {
              setNameInput(userName);
              setEditingName(!editingName);
            }}
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-primary transition hover:bg-primary/10"
          >
            {editingName ? <X size={14} /> : <Pencil size={14} />}
            {editingName ? "Cancel" : "Edit"}
          </button>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="mb-2 block text-xs font-medium text-muted-foreground">
              Full Name
            </label>

            {editingName ? (
              <input
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                className="input w-full"
                placeholder="Enter your name"
              />
            ) : (
              <p className="text-sm font-semibold text-foreground">
                {userName}
              </p>
            )}
          </div>

          <div>
            <label className="mb-2 block text-xs font-medium text-muted-foreground">
              Email Address
            </label>
            <p className="break-all text-sm font-semibold text-foreground">
              {user.email}
            </p>
          </div>

          {user.business_name && (
            <div>
              <label className="mb-2 block text-xs font-medium text-muted-foreground">
                Business Name
              </label>
              <p className="text-sm font-semibold text-foreground">
                {user.business_name}
              </p>
            </div>
          )}

          <div>
            <label className="mb-2 block text-xs font-medium text-muted-foreground">
              Account Type
            </label>
            <p className="text-sm font-semibold capitalize text-foreground">
              {accountLabel}
            </p>
          </div>
        </div>

        {editingName && (
          <p className="mt-5 text-xs text-muted-foreground">
            Name changes require a connected profile update API before they can
            be saved to your account.
          </p>
        )}
      </div>

      <div className="rounded-2xl border border-border bg-card p-5 sm:p-6">
        <h3 className="mb-4 font-bold">Account Security</h3>

        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-green-50 p-3 text-green-600">
              <ShieldCheck size={19} />
            </div>
            <div>
              <p className="text-sm font-semibold">Account Status</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Your account is active.
              </p>
            </div>
          </div>

          <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
            Active
          </span>
        </div>
      </div>
    </div>
  );

  // ORDERS

  const renderOrders = () => (
    <div>
      <SectionHeading
        title="My Orders"
        description="View and manage your purchases."
      />

      <div className="rounded-2xl border border-border bg-card">
        {loadingOrders ? (
          <div className="flex justify-center py-12">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
          </div>
        ) : orders.length === 0 ? (
          <div className="py-14 text-center">
            <Package
              size={38}
              className="mx-auto mb-3 text-muted-foreground/40"
            />
            <p className="font-semibold">No orders found</p>
            <p className="mt-1 text-sm text-muted-foreground">
              You haven't placed any orders yet.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {orders.map((order) => (
              <div key={order.id} className="p-4 sm:p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-bold text-foreground">
                      Order #{order.order_number || order.id}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Ref: {order.reference || "N/A"}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {new Date(order.created_at).toLocaleDateString(
                        "en-NG",
                        {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        }
                      )}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {renderStatus(order.status)}
                    {renderStatus(order.fulfillment)}
                  </div>
                </div>

                <div className="my-4 space-y-3">
                  {order.items?.map((item: any) => (
                    <div
                      key={item.id}
                      className="flex items-center gap-3"
                    >
                      <img
                        src={`https://aestra.onrender.com${item.product?.images?.[0]?.image_url}`}
                        alt={item.product?.name || "Product"}
                        className="h-12 w-12 rounded-lg border border-border object-cover"
                      />

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">
                          {item.product?.name}
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground">
                          Quantity: {item.quantity}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between border-t border-border pt-4">
                  <div>
                    <p className="text-xs text-muted-foreground">
                      Order Total
                    </p>
                    <p className="mt-1 font-bold">
                      {formatPrice(order.total_price || order.total)}
                    </p>
                  </div>

                  <button
                    onClick={() => {
                      setSelectedReceipt(order);
                      setActiveTab("receipts");
                    }}
                    className="flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                  >
                    View Details <ChevronRight size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  // WISHLIST

  const renderWishlist = () => (
    <div>
      <SectionHeading
        title="My Wishlist"
        description="Products you've saved for later."
      />

      {loadingWishlist ? (
        <div className="flex justify-center rounded-2xl border border-border bg-card py-12">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
        </div>
      ) : wishlist.length === 0 ? (
        <div className="rounded-2xl border border-border bg-card py-14 text-center">
          <Heart
            size={38}
            className="mx-auto mb-3 text-muted-foreground/40"
          />
          <p className="font-semibold">Your wishlist is empty</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Save products you love and find them here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {wishlist.map((item: any) => (
            <div
              key={item.id}
              className="group overflow-hidden rounded-2xl border border-border bg-card transition hover:-translate-y-1 hover:shadow-md"
            >
              <div className="relative aspect-square bg-secondary">
                <img
                  src={`https://aestra.onrender.com${item.product?.images?.[0]?.image_url}`}
                  alt={item.product?.name || "Product"}
                  className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                />

                <button
                  onClick={() => removeFromWishlist(item.product_id)}
                  className="absolute right-2 top-2 rounded-full bg-white p-2 text-red-500 shadow-sm transition hover:bg-red-50"
                  aria-label="Remove from wishlist"
                >
                  <Heart size={15} fill="currentColor" />
                </button>
              </div>

              <div className="p-3">
                <h3 className="line-clamp-2 min-h-10 text-xs font-semibold text-foreground sm:text-sm">
                  {item.product?.name}
                </h3>

                <p className="mt-2 font-bold text-primary">
                  {formatPrice(item.product?.price)}
                </p>

                <button
                  onClick={() => addToCart(item.product)}
                  className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-2 py-2.5 text-xs font-semibold text-white transition hover:opacity-90"
                >
                  <ShoppingBag size={14} />
                  Add to Cart
                </button>

                <p className="mt-2 text-center text-[10px] text-muted-foreground">
                  Added{" "}
                  {new Date(item.created_at).toLocaleDateString("en-NG")}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  // TRACKING

  const renderTracking = () => (
    <div>
      <SectionHeading
        title="Track Your Orders"
        description="Stay updated on the progress of your purchases."
      />

      <div className="rounded-2xl border border-border bg-card p-8 text-center">
        <MapPin
          size={38}
          className="mx-auto mb-3 text-primary"
        />
        <h3 className="font-bold">Order Tracking</h3>
        <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
          Your order delivery updates will appear here when tracking
          information is available.
        </p>

        <button
          onClick={() => changeTab("orders")}
          className="mt-5 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white"
        >
          View My Orders
        </button>
      </div>
    </div>
  );

  // RECEIPTS

  const renderReceipts = () => (
    <div>
      <SectionHeading
        title="Receipts & Transactions"
        description="Access your purchase records and order details."
      />

      {selectedReceipt ? (
        <div className="rounded-2xl border border-border bg-card p-5 sm:p-7">
          <button
            onClick={() => setSelectedReceipt(null)}
            className="mb-5 flex items-center gap-2 text-sm font-semibold text-primary"
          >
            <ChevronRight size={15} className="rotate-180" />
            Back to Receipts
          </button>

          <div className="border-b border-border pb-5">
            <h3 className="text-xl font-bold">Order Receipt</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Order #{selectedReceipt.order_number || selectedReceipt.id}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Reference: {selectedReceipt.reference || "N/A"}
            </p>
          </div>

          <div className="space-y-4 py-5">
            {selectedReceipt.items?.map((item: any) => (
              <div key={item.id} className="flex justify-between gap-3">
                <div>
                  <p className="text-sm font-medium">
                    {item.product?.name}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Quantity: {item.quantity}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-between border-t border-border pt-4 font-bold">
            <span>Total Paid</span>
            <span className="text-primary">
              {formatPrice(
                selectedReceipt.total_price || selectedReceipt.total
              )}
            </span>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-border bg-card">
          {orders.length === 0 ? (
            <div className="py-12 text-center text-sm text-muted-foreground">
              No receipts available yet.
            </div>
          ) : (
            orders.map((order) => (
              <button
                key={order.id}
                onClick={() => setSelectedReceipt(order)}
                className="flex w-full items-center justify-between gap-3 border-b border-border p-4 text-left transition last:border-0 hover:bg-secondary/50"
              >
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-primary/10 p-3 text-primary">
                    <FileText size={19} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold">
                      Order #{order.order_number || order.id}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {new Date(order.created_at).toLocaleDateString(
                        "en-NG"
                      )}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold">
                    {formatPrice(order.total_price || order.total)}
                  </span>
                  <ChevronRight size={16} className="text-muted-foreground" />
                </div>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );

  // SETTINGS

  const renderSettings = () => (
    <div>
      <SectionHeading
        title="Account Settings"
        description="Manage your preferences and account."
      />

      <div className="space-y-4">
        <div className="rounded-2xl border border-border bg-card p-5">
          <h3 className="mb-5 font-bold">Notifications</h3>

          <div className="space-y-5">
            <label className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold">Email Notifications</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Receive order updates through email.
                </p>
              </div>
              <input
                type="checkbox"
                defaultChecked
                className="h-4 w-4 accent-primary"
              />
            </label>

            <div className="border-t border-border" />

            <label className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold">SMS Notifications</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Receive delivery updates through SMS.
                </p>
              </div>
              <input
                type="checkbox"
                className="h-4 w-4 accent-primary"
              />
            </label>
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5">
          <h3 className="mb-4 font-bold">Account</h3>

          <button
            onClick={() => changeTab("profile")}
            className="flex w-full items-center justify-between py-3 text-sm hover:text-primary"
          >
            <span className="flex items-center gap-3">
              <User size={17} />
              Personal Information
            </span>
            <ChevronRight size={17} />
          </button>

          <div className="border-t border-border" />

          <button
            onClick={() =>
              toast.info("Payment settings are not connected yet.")
            }
            className="flex w-full items-center justify-between py-3 text-sm hover:text-primary"
          >
            <span className="flex items-center gap-3">
              <CreditCard size={17} />
              Payment Preferences
            </span>
            <ChevronRight size={17} />
          </button>

          <div className="border-t border-border" />

          <button
            onClick={logout}
            className="flex w-full items-center gap-3 py-3 text-sm font-semibold text-red-500 hover:text-red-600"
          >
            <LogOut size={17} />
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );

  // OVERVIEW

  const renderOverview = () => (
    <div className="space-y-7">
      <div>
        <h2 className="text-xl font-bold">
          Welcome back, {userName.split(" ")[0]}!
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Here's an overview of your AESTRA account.
        </p>
      </div>

      {renderStats()}

      <div>
        <h3 className="mb-4 font-bold">Quick Access</h3>
        {renderQuickActions()}
      </div>

      {renderRecentOrders()}
    </div>
  );

  // MAIN CONTENT

  const renderContent = () => {
    switch (activeTab) {
      case "overview":
        return renderOverview();
      case "profile":
        return renderProfile();
      case "wishlist":
        return renderWishlist();
      case "orders":
        return renderOrders();
      case "tracking":
        return renderTracking();
      case "receipts":
        return renderReceipts();
      case "settings":
        return renderSettings();
      default:
        return renderOverview();
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="container mx-auto max-w-7xl space-y-6 px-3 py-6 sm:px-5 lg:px-6 lg:py-8">

        {/* PAGE HEADER */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <span>Home</span>
              <ChevronRight size={13} />
              <span className="text-primary">My Account</span>
            </div>

            <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
              My Account
            </h1>
          </div>

          <button
            onClick={() => changeTab("settings")}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-card text-muted-foreground transition hover:bg-secondary hover:text-foreground"
            aria-label="Account settings"
          >
            <Bell size={18} />
          </button>
        </div>

        {/* PROFILE / BUSINESS IDENTITY */}
        {renderIdentity()}

        {/* DASHBOARD NAVIGATION */}
        {renderNavigation()}

        {/* MAIN DASHBOARD CONTENT */}
        <section className="min-h-[400px]">
          {renderContent()}
        </section>

        {/* MOBILE LOGOUT */}
        <div className="border-t border-border pt-5 sm:hidden">
          <button
            onClick={logout}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-100 bg-red-50 py-3 text-sm font-semibold text-red-500"
          >
            <LogOut size={17} />
            Logout
          </button>
        </div>

      </main>
    </div>
  );
};

export default Dashboard;