
import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  User,
  Phone,
  ArrowRight,
  ShoppingBag,
  ShieldCheck,
  PackageCheck,
} from "lucide-react";
import { toast } from "sonner";

import { validateEmail, validatePassword } from "@/lib/validation";
import { useAuth } from "@/context/AuthContext";
import Navbar from "@/components/Navbar";

const Signup = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);

  const [errors, setErrors] = useState<{
    email?: string;
    password?: string;
  }>({});

  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const { signup, googleLogin } = useAuth();
  const nav = useNavigate();

  // GOOGLE SIGNUP
  const handleGoogleLogin = async () => {
    if (googleLoading || loading) return;

    setGoogleLoading(true);

    try {
      await googleLogin("user");
      nav("/");
    } catch (err: any) {
      toast.error(
        err?.response?.data?.message || "Google sign-up failed"
      );
    } finally {
      setGoogleLoading(false);
    }
  };

  // NORMAL SIGNUP
  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const emailErr = validateEmail(email);
    const pwErr = validatePassword(password);

    if (emailErr || pwErr) {
      setErrors({
        email: emailErr || undefined,
        password: pwErr || undefined,
      });

      if (emailErr) toast.error(emailErr);
      else if (pwErr) toast.error(pwErr);

      return;
    }

    setErrors({});
    setLoading(true);

    try {
      const success = await signup(name, email, phone, password);

      if (success) {
        nav("/");
      }
    } catch (err: any) {
      toast.error(
        err?.response?.data?.message || "Registration failed"
      );
    } finally {
      setLoading(false);
    }
  };

  const inputBase =
    "h-12 w-full rounded-xl border bg-background pl-12 pr-4 text-base text-foreground outline-none transition placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/10";

  const iconCls =
    "absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground";

  const labelCls =
    "mb-2 block text-sm font-semibold text-foreground";

  return (
    <div className="min-h-screen bg-primary/20">
      <Navbar />

      <main className="px-3 py-5 sm:px-5 sm:py-8 lg:px-8">
        <div className="mx-auto w-full max-w-[1480px] overflow-hidden rounded-2xl bg-background shadow-xl ring-1 ring-border/60">
          <div className="grid min-h-[780px] lg:grid-cols-2">

            {/* LEFT PROMOTIONAL PANEL */}
            <section className="relative hidden min-h-[780px] overflow-hidden bg-primary/10 lg:block">
              <img
                src="/customer-login.png"
                alt="Shop2Easy shopping"
                className="absolute inset-x-0 top-0 h-[480px] w-full object-cover object-center"
              />

              <div className="absolute inset-0 bg-gradient-to-b from-black/5 via-transparent to-background/95" />

              <div className="absolute bottom-0 left-0 right-0 bg-primary/10 px-10 pb-12 pt-20 xl:px-14">
                <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg">
                  <ShoppingBag className="h-7 w-7" />
                </div>

                <h2 className="max-w-[540px] text-3xl font-extrabold leading-tight tracking-tight text-foreground xl:text-4xl">
                  Your Shopping Journey Starts Here.
                </h2>

                <p className="mt-4 max-w-[490px] text-base leading-7 text-muted-foreground xl:text-lg">
                  Create your free SHOP2EASY account and discover
                  quality products, great deals and trusted sellers
                  all in one place.
                </p>

                <div className="mt-8 grid grid-cols-2 gap-4">
                  <div className="flex items-center gap-3 rounded-xl border border-border/60 bg-background/80 p-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <PackageCheck className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-foreground">
                        Easy Shopping
                      </p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        Shop with ease
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 rounded-xl border border-border/60 bg-background/80 p-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <ShieldCheck className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-foreground">
                        Secure Account
                      </p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        Shop confidently
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* SIGNUP FORM PANEL */}
            <section className="flex items-center justify-center px-4 py-8 sm:px-8 sm:py-10 lg:px-10 xl:px-14">
              <div className="w-full max-w-[500px]">

                {/* FORM HEADER */}
                <div className="mb-8">
                  <p className="mb-2 flex justify-center text-sm font-bold uppercase tracking-[0.14em] text-primary">
                    CREATE ACCOUNT
                  </p>

                  <p className="mt-2 flex justify-center text-center text-sm leading-6 text-muted-foreground">
                    Join SHOP2EASY today and start shopping from trusted sellers.
                  </p>
                </div>

                {/* REGISTRATION FORM */}
                <form onSubmit={handleSubmit} className="space-y-5">

                  {/* FULL NAME */}
                  <div>
                    <label className={labelCls}>
                      Full Name <span className="text-destructive">*</span>
                    </label>

                    <div className="relative">
                      <User className={iconCls} />

                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="John Doe"
                        autoComplete="name"
                        className={`${inputBase} border-input`}
                      />
                    </div>
                  </div>

                  {/* EMAIL */}
                  <div>
                    <label className={labelCls}>
                      Email Address <span className="text-destructive">*</span>
                    </label>

                    <div className="relative">
                      <Mail className={iconCls} />

                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          setErrors((prev) => ({
                            ...prev,
                            email: undefined,
                          }));
                        }}
                        placeholder="you@example.com"
                        autoComplete="email"
                        className={`${inputBase} ${
                          errors.email
                            ? "border-destructive focus:border-destructive"
                            : "border-input"
                        }`}
                      />
                    </div>

                    {errors.email && (
                      <p className="mt-1.5 text-xs text-destructive">
                        {errors.email}
                      </p>
                    )}
                  </div>

                  {/* PHONE NUMBER */}
                  <div>
                    <label className={labelCls}>
                      Phone Number <span className="text-destructive">*</span>
                    </label>

                    <div className="relative">
                      <Phone className={iconCls} />

                      <input
                        type="tel"
                        inputMode="numeric"
                        required
                        value={phone}
                        onChange={(e) =>
                          setPhone(e.target.value.replace(/\D/g, ""))
                        }
                        placeholder="08012345678"
                        autoComplete="tel"
                        className={`${inputBase} border-input`}
                      />
                    </div>
                  </div>

                  {/* PASSWORD */}
                  <div>
                    <label className={labelCls}>
                      Password <span className="text-destructive">*</span>
                    </label>

                    <div className="relative">
                      <Lock className={iconCls} />

                      <input
                        type={showPw ? "text" : "password"}
                        required
                        value={password}
                        onChange={(e) => {
                          setPassword(e.target.value);
                          setErrors((prev) => ({
                            ...prev,
                            password: undefined,
                          }));
                        }}
                        placeholder="Create a password"
                        autoComplete="new-password"
                        className={`${inputBase} pr-12 ${
                          errors.password
                            ? "border-destructive focus:border-destructive"
                            : "border-input"
                        }`}
                      />

                      <button
                        type="button"
                        onClick={() => setShowPw((prev) => !prev)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-muted-foreground transition hover:text-primary"
                        aria-label={
                          showPw ? "Hide password" : "Show password"
                        }
                      >
                        {showPw ? (
                          <EyeOff className="h-5 w-5" />
                        ) : (
                          <Eye className="h-5 w-5" />
                        )}
                      </button>
                    </div>

                    {errors.password && (
                      <p className="mt-1.5 text-xs text-destructive">
                        {errors.password}
                      </p>
                    )}

                    <p className="mt-2 text-xs leading-5 text-muted-foreground">
                      Must contain letters, a number, and exactly one
                      special character.
                    </p>
                  </div>

                  {/* CREATE ACCOUNT BUTTON */}
                  <button
                    type="submit"
                    disabled={loading || googleLoading}
                    className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-bold text-primary-foreground shadow-sm transition hover:opacity-90 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {loading ? "Creating Account..." : "Create Account"}

                    {!loading && (
                      <ArrowRight className="h-4 w-4" />
                    )}
                  </button>
                </form>

                {/* DIVIDER */}
                <div className="relative my-6">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-border" />
                  </div>

                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-background px-3 text-muted-foreground">
                      Or continue with
                    </span>
                  </div>
                </div>

                {/* GOOGLE SIGNUP */}
                <button
                  type="button"
                  onClick={handleGoogleLogin}
                  disabled={googleLoading || loading}
                  className="flex h-12 w-full items-center justify-center gap-3 rounded-xl border border-input bg-background text-sm font-semibold text-foreground transition hover:bg-muted active:scale-[.99] disabled:cursor-not-allowed disabled:opacity-60"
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

                  {googleLoading
                    ? "Connecting to Google..."
                    : "Continue with Google"}
                </button>

                {/* LOGIN LINK */}
                <div className="mt-7 text-center text-sm text-muted-foreground">
                  Already have an account?{" "}
                  <Link
                    to="/login"
                    className="font-semibold text-primary transition hover:underline"
                  >
                    Log In
                  </Link>
                </div>

                {/* SECURITY NOTE */}
                <div className="mt-8 flex items-center justify-center gap-2 border-t border-border pt-5 text-xs text-muted-foreground">
                  <ShieldCheck className="h-4 w-4 text-primary" />
                  Your account information is protected.
                </div>
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Signup;