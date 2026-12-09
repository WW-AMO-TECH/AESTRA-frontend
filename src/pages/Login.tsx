
import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  ShieldCheck,
  ShoppingBag,
  Truck,
  PackageCheck,
  ArrowRight,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import Navbar from "@/components/Navbar";

const Login = () => {
  const { login, googleLogin } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  const nav = useNavigate();

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (loading) return;

    setLoading(true);

    try {
      const user = await login(email.trim(), password);

      if (user && user.role && user.role !== "user") {
        toast.error("This account is not a customer account.");
        return;
      }

      toast.success("Welcome back!");
      nav("/");
    } catch (err: any) {
      const status = err?.response?.status;
      const message = err?.response?.data?.message;

      if (status === 401) {
        toast.error(message || "Invalid email or password.");
      } else if (status === 403) {
        toast.error(
          message || "You are not allowed to access this account."
        );
      } else {
        toast.error(message || "Something went wrong. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    googleLogin("user");
  };

  const inputClass =
    "h-12 w-full rounded-xl border border-input bg-background pl-11 pr-4 text-base text-foreground outline-none transition placeholder:text-muted-foreground/70 focus:border-primary focus:ring-2 focus:ring-primary/10";

  return (
    <div className="min-h-screen bg-primary/20">
      <Navbar />

      <div className="px-3 py-5 sm:px-5 sm:py-8 lg:px-8">
        <div className="mx-auto max-w-[1480px] overflow-hidden rounded-2xl bg-background shadow-sm ring-1 ring-border/50">
          <div className="grid lg:grid-cols-2">

            {/* LEFT PROMOTIONAL PANEL */}
            <section className="relative hidden min-h-[760px] overflow-hidden bg-primary/10 lg:block">
              <img
                src="/customer-login.png"
                alt="Shop with SHOP2EASY"
                className="absolute inset-x-0 top-0 h-[470px] w-full object-cover"
              />

              <div className="absolute inset-x-0 top-0 h-[470px] bg-gradient-to-t from-background/50 via-transparent to-transparent" />

              <div className="absolute bottom-0 left-0 right-0 bg-primary/10 px-8 pb-10 pt-8 xl:px-10">
                <p className="mb-2 text-xs font-bold uppercase tracking-[0.14em] text-primary">
                  WELCOME TO <span className="italic">SHOP2EASY</span>
                </p>

                <h2 className="max-w-lg text-3xl font-extrabold leading-tight text-foreground xl:text-[38px]">
                  Everything You Need.
                  <br />
                  <span className="text-primary">
                    All in One Place.
                  </span>
                </h2>

                <p className="mt-3 max-w-lg text-sm leading-6 text-muted-foreground">
                  Discover everyday essentials, explore trusted sellers,
                  and enjoy a simpler way to shop.
                </p>

                <div className="mt-7 space-y-4">

                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary">
                      <ShoppingBag className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-foreground">
                        Shop Everything
                      </p>
                      <p className="mt-0.5 text-[10px] text-muted-foreground">
                        Find products for everyday living
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary">
                      <Truck className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-foreground">
                        Convenient Delivery
                      </p>
                      <p className="mt-0.5 text-[10px] text-muted-foreground">
                        Get your orders delivered to you
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary">
                      <PackageCheck className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-foreground">
                        Trusted Shopping
                      </p>
                      <p className="mt-0.5 text-[10px] text-muted-foreground">
                        Shop confidently with trusted sellers
                      </p>
                    </div>
                  </div>

                </div>
              </div>
            </section>

            {/* LOGIN FORM */}
            <section className="flex justify-center px-5 py-8 sm:px-8 sm:py-12 lg:px-10 xl:px-14">
              <div className="w-full max-w-[570px]">

                {/* HEADER */}
                <div className="mb-7">
                  <p className="flex justify-center mb-2 text-sm font-bold uppercase tracking-[0.14em] text-primary">
                    LOGIN
                  </p>

                  <p className="flex justify-center mt-2 text-sm text-muted-foreground">
                    Sign in to continue shopping.
                  </p>
                </div>

                {/* GOOGLE LOGIN */}
                <button
                  type="button"
                  onClick={handleGoogleLogin}
                  className="flex h-12 w-full items-center justify-center gap-3 rounded-xl border border-input bg-background text-sm font-semibold text-foreground transition hover:bg-muted active:scale-[.99]"
                >
                  <svg
                    className="h-5 w-5"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path
                      fill="#4285F4"
                      d="M21.35 12.23c0-.71-.06-1.4-.18-2.05H12v3.88h5.23a4.47 4.47 0 0 1-1.94 2.94v2.45h3.14c1.84-1.69 2.92-4.18 2.92-7.22Z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 21.6c2.63 0 4.84-.87 6.45-2.36l-3.14-2.45c-.87.58-1.98.92-3.31.92-2.54 0-4.69-1.72-5.46-4.03H3.29v2.53A9.74 9.74 0 0 0 12 21.6Z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M6.54 13.68A5.85 5.85 0 0 1 6.23 12c0-.58.11-1.15.31-1.68V7.79H3.29A9.74 9.74 0 0 0 2.25 12c0 1.57.38 3.05 1.04 4.21l3.25-2.53Z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 6.29c1.43 0 2.71.49 3.72 1.46l2.79-2.79C16.84 3.37 14.63 2.4 12 2.4a9.74 9.74 0 0 0-8.71 5.39l3.25 2.53C7.31 8.01 9.46 6.29 12 6.29Z"
                    />
                  </svg>
                  Continue with Google
                </button>

                {/* DIVIDER */}
                <div className="my-5 flex items-center gap-3">
                  <div className="h-px flex-1 bg-border" />
                  <span className="text-xs text-muted-foreground">or</span>
                  <div className="h-px flex-1 bg-border" />
                </div>

                {/* FORM */}
                <form onSubmit={handleSubmit} className="space-y-5">

                  {/* EMAIL */}
                  <div>
                    <label className="mb-2 block text-xs font-bold text-foreground">
                      Email Address or Phone Number{" "}
                      <span className="text-destructive">*</span>
                    </label>

                    <div className="relative">
                      <Mail className="absolute left-4 top-1/2 h-[17px] w-[17px] -translate-y-1/2 text-muted-foreground" />

                      <input
                        type="text"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Enter your email or phone number"
                        autoComplete="username"
                        className={inputClass}
                      />
                    </div>
                  </div>

                  {/* PASSWORD */}
                  <div>
                    <label className="mb-2 block text-xs font-bold text-foreground">
                      Password <span className="text-destructive">*</span>
                    </label>

                    <div className="relative">
                      <Lock className="absolute left-4 top-1/2 h-[17px] w-[17px] -translate-y-1/2 text-muted-foreground" />

                      <input
                        type={showPw ? "text" : "password"}
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter your password"
                        autoComplete="current-password"
                        className={`${inputClass} pr-11`}
                      />

                      <button
                        type="button"
                        onClick={() => setShowPw(!showPw)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-muted-foreground transition hover:text-primary"
                        aria-label={showPw ? "Hide password" : "Show password"}
                      >
                        {showPw ? (
                          <EyeOff className="h-[17px] w-[17px]" />
                        ) : (
                          <Eye className="h-[17px] w-[17px]" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* REMEMBER / FORGOT */}
                  <div className="flex items-center justify-between gap-3">
                    <label className="flex cursor-pointer items-center gap-2 text-xs text-muted-foreground">
                      <input
                        type="checkbox"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        className="h-4 w-4 cursor-pointer rounded border-input accent-primary"
                      />
                      Remember me
                    </label>

                    <Link
                      to="/forgot-password"
                      className="text-xs font-semibold text-primary transition hover:underline"
                    >
                      Forgot password?
                    </Link>
                  </div>

                  {/* SUBMIT */}
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary text-sm font-bold text-primary-foreground shadow-lg shadow-primary/20 transition hover:bg-primary/90 active:scale-[.99] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {loading ? "Signing in..." : "Sign In"}

                    {!loading && (
                      <ArrowRight className="h-4 w-4" />
                    )}
                  </button>
                </form>

                {/* SECURITY NOTE */}
                <div className="mt-5 flex items-start gap-2 text-xs text-muted-foreground">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  <p>
                    Your account information is protected. Sign in securely
                    to manage your orders and shopping experience.
                  </p>
                </div>

                {/* SIGNUP */}
                <p className="mt-7 text-center text-xs text-muted-foreground">
                  Don’t have an account?{" "}
                  <Link
                    to="/signup"
                    className="font-semibold text-primary hover:underline"
                  >
                    Create an account
                  </Link>
                </p>

              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;