
import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { createPortal } from "react-dom";

import {
  Home,
  Package,
  Newspaper,
  ShoppingCart,
  User,
} from "lucide-react";

interface MobileBottomNavProps {
  cartCount: number;
}

const MobileBottomNav = ({ cartCount }: MobileBottomNavProps) => {
  const location = useLocation();
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);

  const navItems = [
    { to: "/", label: "Home", icon: Home },
    { to: "/products", label: "Products", icon: Package },
    { to: "/blog", label: "Blog", icon: Newspaper },
    { to: "/cart", label: "Cart", icon: ShoppingCart },
  ];

  const isActive = (path: string) => {
    if (path === "/") return location.pathname === "/";

    return (
      location.pathname === path ||
      location.pathname.startsWith(`${path}/`)
    );
  };

  const dashboardActive =
    location.pathname === "/dashboard" ||
    location.pathname.startsWith("/dashboard/");

  const activeItem = dashboardActive
    ? "account"
    : navItems.find((item) => isActive(item.to))?.to;

  // Hover takes priority; otherwise keep the current page expanded.
  const expandedItem = hoveredItem ?? activeItem;

  const renderNavItem = (item: (typeof navItems)[number]) => {
    const { to, label, icon: Icon } = item;
    const active = isActive(to);
    const expanded = expandedItem === to;

    return (
      <Link
        key={to}
        to={to}
        aria-label={label}
        aria-current={active ? "page" : undefined}
        onMouseEnter={() => setHoveredItem(to)}
        onFocus={() => setHoveredItem(to)}
        onBlur={() => setHoveredItem(null)}
        className={`
          relative flex h-12 min-w-0 items-center justify-center
          rounded-full transition-all duration-300 ease-out
          ${expanded ? "flex-[2.2] px-3" : "flex-1 px-0"}
          ${
            active
              ? "bg-primary/10 text-primary"
              : "text-muted-foreground hover:text-primary"
          }
        `}
      >
        <span className="relative flex shrink-0 items-center justify-center">
          <Icon size={21} strokeWidth={active ? 2.5 : 2} />

          {to === "/cart" && cartCount > 0 && (
            <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[9px] font-bold text-primary-foreground">
              {cartCount > 99 ? "99+" : cartCount}
            </span>
          )}
        </span>

        <span
          className={`
            overflow-hidden whitespace-nowrap text-xs font-semibold
            transition-all duration-300 ease-in-out
            ${
              expanded
                ? "ml-2 max-w-[120px] opacity-100"
                : "ml-0 max-w-0 opacity-0"
            }
          `}
        >
          {label}
        </span>
      </Link>
    );
  };

  if (typeof document === "undefined") return null;

  return createPortal(
    <div
      className="
        pointer-events-none fixed inset-x-0 bottom-0 z-[9999]
        px-4 pb-[max(12px,env(safe-area-inset-bottom))] pt-3
        min-[836px]:hidden
      "
      onMouseLeave={() => setHoveredItem(null)}
    >
      <div
        className="
          pointer-events-auto mx-auto flex w-full max-w-md
          items-center gap-1 rounded-full
          border border-white/40 bg-white/80 p-2
          shadow-[0_8px_35px_rgba(0,0,0,0.16)]
          backdrop-blur-2xl backdrop-saturate-150
          dark:border-white/10 dark:bg-[#20272e]/85
        "
      >
        {navItems.map(renderNavItem)}

        {/* ACCOUNT → DASHBOARD */}
        <Link
          to="/dashboard"
          aria-label="Account Dashboard"
          aria-current={dashboardActive ? "page" : undefined}
          onMouseEnter={() => setHoveredItem("account")}
          onFocus={() => setHoveredItem("account")}
          onBlur={() => setHoveredItem(null)}
          className={`
            relative flex h-12 min-w-0 items-center justify-center
            rounded-full transition-all duration-300 ease-out
            ${
              expandedItem === "account"
                ? "flex-[2.2] px-3"
                : "flex-1 px-0"
            }
            ${
              dashboardActive
                ? "bg-primary/10 text-primary"
                : "text-muted-foreground hover:text-primary"
            }
          `}
        >
          <User
            size={21}
            strokeWidth={dashboardActive ? 2.5 : 2}
            className="shrink-0"
          />

          <span
            className={`
              overflow-hidden whitespace-nowrap text-xs font-semibold
              transition-all duration-300 ease-out
              ${
                expandedItem === "account"
                  ? "ml-2 max-w-[120px] opacity-100"
                  : "ml-0 max-w-0 opacity-0"
              }
            `}
          >
            Account
          </span>
        </Link>
      </div>
    </div>,
    document.body
  );
};

export default MobileBottomNav;