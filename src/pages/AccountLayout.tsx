
import { Navigate, NavLink, Outlet } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import Navbar from "@/components/Navbar";
import {
  LayoutDashboard,
  User,
  Package,
  Settings,
  LogOut,
} from "lucide-react";

const accountLinks = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/profile", label: "My Profile", icon: User },
  { to: "/orders", label: "My Orders", icon: Package },
  { to: "/settings", label: "Settings", icon: Settings },
];

export default function AccountLayout() {
  const { user, logout } = useAuth();

  if (!user) return <Navigate to="/login" replace />;

  const name = user.name || "Customer";
  const initials = name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((word: string) => word[0])
    .join("")
    .toUpperCase();

//   const avatar =
//     user.avatar ||
//     user.profile_picture ||
//     user.business_logo ||
//     user.logo;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="mx-auto max-w-7xl px-3 py-6 sm:px-5 lg:px-6 lg:py-8">
        {/* ACCOUNT HEADER */}
        <div className="mb-6 overflow-hidden rounded-2xl border border-border bg-card">
          <div className="h-24 bg-gradient-to-r from-primary/25 via-primary/10 to-secondary" />

          <div className="flex flex-col gap-4 px-5 pb-5 sm:flex-row sm:items-end">
            <div className="-mt-11 flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-4 border-card bg-primary text-2xl font-bold text-white shadow-md">
              {/* {avatar ? (
                <img
                  src={avatar}
                  alt={name}
                  className="h-full w-full object-cover"
                />
              ) : (
                initials
              )} */}
            </div>

            <div className="min-w-0 pb-1">
              <h1 className="truncate text-xl font-bold text-foreground sm:text-2xl">
                {name}
              </h1>

              <p className="mt-1 truncate text-sm text-muted-foreground">
                {user.email}
              </p>

              <div className="mt-2 flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-primary/10 px-3 py-1 text-[10px] font-semibold text-primary">
                  {user.name || user.role || "Customer Account"}
                </span>

                <span className="text-xs font-medium text-green-600">
                  ● Active account
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* ACCOUNT CONTENT */}
        <div className="grid gap-5 lg:grid-cols-[250px_minmax(0,1fr)] lg:items-start">
          {/* SIDEBAR */}
          <aside className="rounded-2xl border border-border bg-card p-2 lg:sticky lg:top-24">
            <p className="hidden px-3 pb-3 pt-2 text-[11px] font-bold uppercase tracking-wider text-muted-foreground lg:block">
              Account Menu
            </p>

            <nav className="grid grid-cols-2 gap-1 sm:grid-cols-4 lg:grid-cols-1">
              {accountLinks.map(({ to, label, icon: Icon, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  className={({ isActive }) =>
                    `flex min-w-0 items-center gap-2.5 rounded-xl px-3 py-3 text-xs font-semibold transition sm:text-sm ${
                      isActive
                        ? "bg-primary text-white shadow-sm"
                        : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                    }`
                  }
                >
                  <Icon size={18} className="shrink-0" />
                  <span className="truncate">{label}</span>
                </NavLink>
              ))}
            </nav>

            <div className="mt-2 hidden border-t border-border pt-2 lg:block">
              <button
                onClick={logout}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-red-500 transition hover:bg-red-50"
              >
                <LogOut size={18} />
                Sign Out
              </button>
            </div>
          </aside>

          {/* INDIVIDUAL PAGE */}
          <section className="min-h-[450px] min-w-0">
            <Outlet />

            <button
              onClick={logout}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl border border-red-100 bg-red-50 py-3 text-sm font-semibold text-red-500 lg:hidden"
            >
              <LogOut size={17} />
              Sign Out
            </button>
          </section>
        </div>
      </main>
    </div>
  );
}