
import { useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import {
  ShoppingCart,
  Search,
  LogOut,
  Bell,
  Home,
  Package,
  Newspaper,
  Phone,
  X,
} from "lucide-react";

import { useAuth } from "@/context/AuthContext";
import MobileBottomNav from "@/components/MobileBottomNav";

const Navbar = () => {
  const { user, logout, cart } = useAuth();

  const location = useLocation();
  const navigate = useNavigate();

  const [search, setSearch] = useState("");

  const isSeller = user?.role === "seller";
  const isSuperAdmin = user?.role === "super_admin";

  const dashboardPath = isSeller
    ? "/seller/dashboard"
    : isSuperAdmin
      ? "/superadmin/dashboard"
      : "/dashboard";

  const safeCart = Array.isArray(cart) ? cart : [];

  const cartCount = safeCart.reduce((total, item) => {
    const quantity = Number(item?.quantity);

    return total + (
      Number.isFinite(quantity) && quantity > 0
        ? quantity
        : 0
    );
  }, 0);

  const navLinks = [
    { to: "/", label: "Home", icon: Home },
    { to: "/products", label: "Products", icon: Package },
    { to: "/blog", label: "Blog", icon: Newspaper },
    { to: "/contact", label: "Contact", icon: Phone },
  ];

  const isActive = (path: string) => {
    if (path === "/") {
      return location.pathname === "/";
    }

    return (
      location.pathname === path ||
      location.pathname.startsWith(`${path}/`)
    );
  };

  const handleSearch = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const query = search.trim();

    navigate(
      query
        ? `/products?search=${encodeURIComponent(query)}`
        : "/products"
    );
  };

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/");
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  return (
    <>
      <nav className="sticky left-0 right-0 top-0 z-50 border-b border-border/60 bg-background/90 backdrop-blur-xl">

        <div className="mx-auto flex min-w-0 max-w-[1480px] items-center gap-3 px-3 py-2.5 sm:gap-5 sm:px-6 lg:px-8">

          {/* SITE LOGO - ALL SCREEN SIZES */}
          <Link to="/" className="shrink-0">
            <img
              src="/LOGO-navbar.png"
              alt="SHOP2EASY"
              className="h-7 w-auto object-contain sm:h-8"
            />
          </Link>

          {/* DESKTOP NAVIGATION - 970PX AND ABOVE */}
          <div className="ml-5 hidden shrink-0 items-center gap-1 min-[970px]:flex">

            {navLinks.map(({ to, label }) => {
              const active = isActive(to);

              return (
                <Link
                  key={to}
                  to={to}
                  className={`relative rounded-lg px-3 py-2 text-sm font-medium transition-all ${
                    active
                      ? "text-primary"
                      : "text-muted-foreground hover:bg-primary/5 hover:text-primary"
                  }`}
                >
                  {label}

                  {active && (
                    <span className="absolute bottom-0 left-1/2 h-0.5 w-5 -translate-x-1/2 rounded-full bg-primary" />
                  )}
                </Link>
              );
            })}

          </div>

          {/* MOBILE / TABLET SEARCH - BELOW 970PX */}
          <form
            onSubmit={handleSearch}
            className="ml-2 mr-auto flex min-w-0 flex-1 items-center min-[970px]:hidden sm:ml-6"
          >
            <div className="flex h-9 w-full items-center rounded-full border border-border bg-muted/30 transition-all focus-within:border-primary focus-within:bg-background focus-within:ring-2 focus-within:ring-primary/10">

              <Search className="ml-3 h-4 w-4 shrink-0 text-muted-foreground" />

              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search products..."
                aria-label="Search products"
                className="min-w-0 flex-1 bg-transparent px-2 text-xs outline-none placeholder:text-muted-foreground"
              />

              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                  className="mr-2 rounded-full p-1.5 text-muted-foreground transition hover:bg-muted hover:text-foreground"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}

            </div>
          </form>

          {/* DESKTOP RIGHT SECTION - 970PX AND ABOVE */}
          <div className="ml-auto hidden min-w-0 flex-1 items-center justify-end gap-2 min-[970px]:flex">

            {/* DESKTOP SEARCH */}
            <form
              onSubmit={handleSearch}
              className="mr-2 w-full max-w-[310px]"
            >
              <div className="flex h-10 w-full items-center rounded-xl border border-border bg-muted/30 transition-all focus-within:border-primary focus-within:bg-background focus-within:ring-2 focus-within:ring-primary/10">

                <Search className="ml-3 h-4 w-4 shrink-0 text-muted-foreground" />

                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search products..."
                  aria-label="Search products"
                  className="min-w-0 flex-1 bg-transparent px-2 text-sm outline-none placeholder:text-muted-foreground"
                />

                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch("")}
                    aria-label="Clear search"
                    className="mr-2 rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}

              </div>
            </form>

            {/* CART */}
            <Link
              to="/cart"
              aria-label="Cart"
              className="relative shrink-0 rounded-xl p-2.5 text-muted-foreground transition hover:bg-primary/10 hover:text-primary"
            >
              <ShoppingCart className="h-5 w-5" />

              {cartCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">
                  {cartCount > 99 ? "99+" : cartCount}
                </span>
              )}
            </Link>

            {/* DESKTOP NOTIFICATIONS */}
            <Link
              to="/notifications"
              aria-label="Notifications"
              className="shrink-0 rounded-xl p-2.5 text-muted-foreground transition hover:bg-primary/10 hover:text-primary"
            >
              <Bell className="h-5 w-5" />
            </Link>

            {/* USER PROFILE */}
            {user ? (
              <>
                <Link
                  to={dashboardPath}
                  className="flex shrink-0 items-center gap-2 rounded-xl px-2.5 py-2 transition hover:bg-primary/10"
                >
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
                    {(user.name || user.email || "U")
                      .charAt(0)
                      .toUpperCase()}
                  </div>

                  <div className="hidden max-w-[100px] xl:block">
                    <p className="truncate text-xs font-semibold text-foreground">
                      {user.name || "Account"}
                    </p>

                    <p className="text-[10px] capitalize text-muted-foreground">
                      {isSuperAdmin ? "Super Admin" : user.role}
                    </p>
                  </div>
                </Link>

                {/* LOGOUT */}
                <button
                  type="button"
                  onClick={handleLogout}
                  aria-label="Logout"
                  className="shrink-0 rounded-xl p-2.5 text-muted-foreground transition hover:bg-red-500/10 hover:text-red-500"
                >
                  <LogOut className="h-[18px] w-[18px]" />
                </button>
              </>
            ) : (
              <Link
                to="/login"
                className="flex h-10 shrink-0 items-center rounded-xl bg-primary px-5 text-sm font-bold text-primary-foreground shadow-md shadow-primary/15 transition hover:bg-primary/90 hover:shadow-lg"
              >
                Login
              </Link>
            )}

          </div>

          {/* MOBILE / TABLET NOTIFICATIONS - BELOW 970PX */}
          <Link
            to="/notifications"
            aria-label="Notifications"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-primary/20 text-muted-foreground transition hover:bg-primary/10 hover:text-primary min-[970px]:hidden"
          >
            <Bell className="h-[18px] w-[18px]" />
          </Link>

        </div>
      </nav>

      {/* FLOATING BOTTOM NAVIGATION - ALL SCREEN SIZES */}
      <MobileBottomNav cartCount={cartCount} />
    </>
  );
};

export default Navbar;