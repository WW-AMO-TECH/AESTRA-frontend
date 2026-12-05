
import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Search, Bell, X } from "lucide-react";

import MobileBottomNav from "@/components/MobileBottomNav";
import { useAuth } from "@/context/AuthContext";

const Navbar = () => {
  const { cart } = useAuth();
  const navigate = useNavigate();

  const [search, setSearch] = useState("");

  // SAFE CART COUNT
  const safeCart = Array.isArray(cart) ? cart : [];

  const cartCount = safeCart.reduce((total, item) => {
    const quantity = Number(item?.quantity);

    return total + (
      Number.isFinite(quantity) && quantity > 0
        ? quantity
        : 0
    );
  }, 0);

  // SEARCH
  const handleSearch = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const query = search.trim();

    navigate(
      query
        ? `/products?search=${encodeURIComponent(query)}`
        : "/products"
    );
  };

  return (
    <>
      <nav className="sticky left-0 right-0 top-0 z-50 border-b border-border/60 bg-background/90 backdrop-blur-xl">
        <div className="mx-auto flex min-w-0 max-w-[1480px] items-center gap-3 px-3 py-2.5 sm:gap-5 sm:px-6 lg:px-8">

          {/* SITE LOGO */}
          <Link to="/" className="shrink-0">
            <img
              src="/LOGO-navbar.png"
              alt="SHOP2EASY"
              className="h-7 w-auto object-contain sm:h-8"
            />
          </Link>

          {/* SEARCH BAR */}
          <form
            onSubmit={handleSearch}
            className="ml-6 mr-auto w-full max-w-2xl sm:ml-12 lg:ml-20"
          >
            <div className="flex h-9 items-center rounded-full border border-border bg-muted/30 transition-all focus-within:border-primary focus-within:bg-background focus-within:ring-2 focus-within:ring-primary/10 sm:h-10">

              <Search className="ml-3 h-4 w-4 shrink-0 text-muted-foreground sm:ml-4" />

              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search for products, brands and more..."
                aria-label="Search products"
                className="min-w-0 flex-1 bg-transparent px-2 text-xs outline-none placeholder:text-muted-foreground sm:text-sm"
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

          {/* NOTIFICATIONS */}
          <Link
            to="/notifications"
            aria-label="Notifications"
            className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-muted-foreground transition hover:bg-primary/10 hover:text-primary sm:h-10 sm:w-10"
          >
            <Bell className="h-[18px] w-[18px]" />
          </Link>

        </div>
      </nav>

      {/* FLOATING BOTTOM NAVIGATION */}
      <MobileBottomNav cartCount={cartCount} />
    </>
  );
};

export default Navbar;