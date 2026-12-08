import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Mail, Lock, User, Phone, ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { validateEmail, validatePassword } from "@/lib/validation";
import { useAuth } from "@/context/AuthContext";
import Navbar from "@/components/Navbar";

const inputBase =
  "h-[51px] w-full rounded-[10px] border bg-white pl-12 pr-4 text-base sm:text-[14px] text-[#172839] outline-none transition placeholder:text-[#8997a8] focus:border-primary focus:ring-2 focus:ring-primary/10";
const iconCls =
  "absolute left-4 top-1/2 h-[20px] w-[20px] -translate-y-1/2 text-[#647589]";
const labelCls = "mb-2 block text-[14px] font-semibold text-[#172839]";

const Signup = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [loading, setLoading] = useState(false);

  const { signup } = useAuth();
  const nav = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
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
      toast.error(err?.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="relative min-h-screen overflow-x-hidden bg-primary/10">
      <Navbar />
      {/* DESKTOP BACKGROUND */}
      <div
        className="absolute inset-0 hidden bg-cover bg-center bg-no-repeat lg:block"
        style={{ backgroundImage: "url('/customer-login.png')" }}
      />

      {/* SOFT OVERLAY */}
      <div className="absolute inset-0 hidden bg-white/10 lg:block" />

      <div className="relative z-10 min-h-screen">
        <div className="mx-auto grid min-h-screen w-full max-w-[1536px] grid-cols-1 lg:grid-cols-[1fr_560px]">
          {/* LEFT CONTENT */}
          <section className="hidden min-h-screen px-10 py-12 lg:flex lg:flex-col xl:px-16 2xl:px-20">
            <Link to="/" className="flex w-fit items-center gap-3">
              <div className="relative flex h-12 w-12 items-center justify-center">
                <span className="absolute left-[3px] top-[3px] text-[48px] font-black leading-none tracking-[-0.12em] text-[#229653]">
                  A
                </span>
              </div>
              <span className="text-[30px] font-extrabold tracking-[0.04em] text-[#142638]">
                SHOP2EASY
              </span>
            </Link>

            <div className="mt-9 max-w-[650px]">
              <h2 className="text-[38px] font-extrabold leading-[1.15] tracking-[-0.02em] text-[#142638] xl:text-[42px] 2xl:text-[44px]">
                Join Thousands of Happy
                <br />
                <span className="text-primary">Shoppers Today.</span>
              </h2>

              <p className="mt-4 max-w-[520px] text-[19px] leading-8 text-[#526678]">
                Create your free account and discover quality
                <br />
                products from trusted sellers.
              </p>
            </div>
          </section>

          {/* SIGNUP SIDE */}
          <section className="flex min-h-screen items-center justify-center px-4 py-6 sm:px-6 lg:px-7 xl:px-8">

            <div className="relative w-full max-w-[552px] rounded-[18px] bg-white px-5 py-7 shadow-[0_12px_50px_rgba(24,45,35,0.08)] sm:px-9 sm:py-8 lg:px-16 lg:py-9">

              {/* HEADER */}
              <h1 className="flex justify-center text-[24px] font-extrabold tracking-[-0.025em] text-[#142638] sm:text-[34px]">
                Create Account
              </h1>
              <p className="flex justify-center mt-2 text-[15px] text-[#607084]">
                Join SHOP2EASY today.
              </p>

              {/* FORM */}
              <form onSubmit={handleSubmit} className="mt-8 space-y-4">
                {/* NAME */}
                <div>
                  <label className={labelCls}>
                    Full Name <span className="text-[#e53935]">*</span>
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
                      className={`${inputBase} border-[#d7dfe7]`}
                    />
                  </div>
                </div>

                {/* EMAIL */}
                <div>
                  <label className={labelCls}>
                    Email Address <span className="text-[#e53935]">*</span>
                  </label>
                  <div className="relative">
                    <Mail className={iconCls} />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        setErrors((prev) => ({ ...prev, email: undefined }));
                      }}
                      placeholder="you@example.com"
                      autoComplete="email"
                      className={`${inputBase} ${
                        errors.email ? "border-[#e53935]" : "border-[#d7dfe7]"
                      }`}
                    />
                  </div>
                  {errors.email && (
                    <p className="mt-1.5 text-[12px] text-[#e53935]">{errors.email}</p>
                  )}
                </div>

                {/* PHONE */}
                <div>
                  <label className={labelCls}>
                    Phone Number <span className="text-[#e53935]">*</span>
                  </label>
                  <div className="relative">
                    <Phone className={iconCls} />
                    <input
                      type="tel"
                      inputMode="numeric"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                      placeholder="08012345678"
                      autoComplete="tel"
                      className={`${inputBase} border-[#d7dfe7]`}
                    />
                  </div>
                </div>

                {/* PASSWORD */}
                <div>
                  <label className={labelCls}>
                    Password <span className="text-[#e53935]">*</span>
                  </label>
                  <div className="relative">
                    <Lock className={iconCls} />
                    <input
                      type={showPw ? "text" : "password"}
                      required
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        setErrors((prev) => ({ ...prev, password: undefined }));
                      }}
                      placeholder="Create a password"
                      autoComplete="new-password"
                      className={`${inputBase} pr-12 ${
                        errors.password ? "border-[#e53935]" : "border-[#d7dfe7]"
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPw(!showPw)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1.5 text-[#647589] transition hover:text-primary"
                      aria-label={showPw ? "Hide password" : "Show password"}
                    >
                      {showPw ? (
                        <EyeOff className="h-[19px] w-[19px]" />
                      ) : (
                        <Eye className="h-[19px] w-[19px]" />
                      )}
                    </button>
                  </div>
                  {errors.password && (
                    <p className="mt-1.5 text-[12px] text-[#e53935]">{errors.password}</p>
                  )}
                  <p className="mt-1.5 text-[11px] text-[#657487]">
                    Must contain letters, a number, and exactly one special character
                  </p>
                </div>

                {/* SUBMIT */}
                <button
                  type="submit"
                  disabled={loading}
                  className="flex h-[52px] w-full items-center justify-center gap-2 rounded-[10px] bg-primary text-[15px] font-bold text-white shadow-[0_5px_14px_rgba(34,150,83,0.18)] transition hover:bg-primary active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? "Creating..." : "Create Account"}
                  {!loading && <ArrowRight className="h-[19px] w-[19px]" />}
                </button>
              </form>

              {/* BOTTOM SIGN IN */}
              <div className="mt-7 text-center text-[13px] text-[#657487]">
                Already have an account?{" "}
                <Link
                  to="/login"
                  className="ml-1 font-semibold text-primary transition hover:underline"
                >
                  Log In
                </Link>
              </div>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
};

export default Signup;