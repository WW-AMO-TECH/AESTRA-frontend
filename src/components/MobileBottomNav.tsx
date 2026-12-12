import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { createPortal } from "react-dom";
import { useLiveCartCount } from "@/hooks/useLiveCartCount";

import {
  Home,
  Package,
  Snowflake,
  Newspaper,
  ShoppingCart,
  User,
} from "lucide-react";

interface MobileBottomNavProps {
  cartCount: number;
}

// A few decorative lights and snowflakes (ignored by taps and screen readers)
const LIGHTS = [
  ["14%", "#F4C430"],
  ["38%", "#E5383B"],
  ["62%", "#F4C430"],
  ["86%", "#E5383B"],
];
const FLAKES = [
  ["9%", 10, "#2E86DE"],
  ["34%", 9, "#E5383B"],
  ["58%", 11, "#F4A300"],
  ["81%", 9, "#2FA84F"],
];

const Decorations = () => (
  <div aria-hidden="true" className="pointer-events-none absolute inset-0">
    <style>{`
      @keyframes mbn-twinkle { 0%, 100% { opacity: 1; } 50% { opacity: .35; } }
      .mbn-twinkle { animation: mbn-twinkle 2.4s ease-in-out infinite; }
      @media (prefers-reduced-motion: reduce) { .mbn-twinkle { animation: none; } }
    `}</style>

    {FLAKES.map(([left, size, color], i) => (
      <Snowflake
        key={left}
        size={size as number}
        className="mbn-twinkle absolute top-0.5"
        style={{ left: left as string, color: color as string, animationDelay: `${i * 0.5}s` }}
      />
    ))}

    {LIGHTS.map(([left, color], i) => (
      <span
        key={left}
        className="mbn-twinkle absolute -bottom-1 block h-2 w-1.5 rounded-b-full rounded-t-[40%]"
        style={{
          left,
          backgroundColor: color,
          boxShadow: `0 0 7px 2px ${color}aa`,
          animationDelay: `${i * 0.6}s`,
        }}
      />
    ))}
  </div>
);

const MobileBottomNav = ({ cartCount: serverCount }: MobileBottomNavProps) => {
  const cartCount = useLiveCartCount(serverCount);
  const location = useLocation();
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);

  const navItems = [
    { to: "/", label: "Home", icon: Home },
    { to: "/products", label: "Products", icon: Package },
    { to: "/cart", label: "Cart", icon: ShoppingCart },
    { to: "/blog", label: "Blog", icon: Newspaper },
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
          relative flex h-10 min-w-0 items-center justify-center
          rounded-full border-1 border-primary transition-all duration-300 ease-out
          ${expanded ? "flex-[2.2] px-3" : "flex-1 px-0"}
          ${
            active
              ? "bg-white/70 text-primary shadow-sm dark:bg-white/20"
              : "text-muted-foreground hover:text-primary"
          }
        `}
      >
        <span className="relative flex shrink-0 items-center justify-center">
          <Icon size={19} strokeWidth={active ? 2.5 : 2} />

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
        px-4 pb-[max(16px,env(safe-area-inset-bottom))] pt-2
        min-[970px]:hidden
      "
      onMouseLeave={() => setHoveredItem(null)}
    >
      <div
        className="
          pointer-events-auto mx-auto flex w-full max-w-md
          items-center gap-1 rounded-full
          relative overflow-hidden p-1.5
          border border-white/50 bg-white/40 ring-1 ring-primary/20
          dark:border-white/15 dark:bg-white/10
          shadow-[0_8px_32px_rgba(0,0,0,0.14),inset_0_1px_0_rgba(255,255,255,0.7)]
          backdrop-blur-xl backdrop-saturate-150
        "
      >
        <Decorations />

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
            relative flex h-10 min-w-0 items-center justify-center
            rounded-full transition-all duration-300 ease-out
            ${
              expandedItem === "account"
                ? "flex-[2.2] px-3"
                : "flex-1 px-0"
            }
            ${
              dashboardActive
                ? "bg-white/70 text-primary shadow-sm dark:bg-white/20"
                : "text-muted-foreground hover:text-primary"
            }
          `}
        >
          <User
            size={19}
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