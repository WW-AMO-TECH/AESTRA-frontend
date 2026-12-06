
import { Link } from "react-router-dom";
import {
  FaXTwitter,
  FaFacebookF,
  FaInstagram,
  FaYoutube,
  FaTiktok,
} from "react-icons/fa6";

const WRAP = "mx-auto w-full max-w-[1500px] px-3";

const socialLinks = [
  { label: "X (Twitter)", Icon: FaXTwitter },
  { label: "Facebook", Icon: FaFacebookF },
  { label: "Instagram", Icon: FaInstagram },
  { label: "YouTube", Icon: FaYoutube },
  { label: "TikTok", Icon: FaTiktok },
];

const footerLinks: Record<string, [string, string][]> = {
  Shop: [
    ["All Products", "/products"],
    ["Electronics", "/products"],
    ["Fashion", "/products"],
    ["Beauty", "/products"],
    ["Home & Kitchen", "/products"],
    ["Groceries", "/products"],
    ["Deals", "/products"],
    ["More Categories", "/categories"],
  ],
  "Customer Service": [
    ["Contact Us", "/contact"],
    ["Help Center", "/faq"],
    ["Delivery Information", "/delivery"],
    ["Returns & Refunds", "/returns"],
    ["Payment Methods", "/payment-methods"],
  ],
  Sell: [
    ["Become a Seller", "/seller/signup"],
    ["Seller Dashboard", "/seller/dashboard"],
    ["Seller Guidelines", "/seller/orders"],
    ["Seller Support", "/seller/support"],
  ],
  Company: [
    ["About Us", "/about"],
    ["Careers", "/careers"],
    ["Privacy Policy", "/privacy"],
    ["Terms & Conditions", "/terms"],
  ],
};

const snowflakes = ["❄", "❅", "✳", "❄", "✧", "❅", "✦", "❄"];

const Footer = () => (
  <footer
    className="relative isolate mt-4 overflow-hidden rounded-t-[35px] text-white shadow-xl"
    style={{ background: "var(--gradient-hero)" }}
  >
    {/* CHRISTMAS BACKGROUND DECORATIONS */}
    <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      {/* Festive glow */}
      <div className="absolute -left-20 -top-24 h-64 w-64 rounded-full bg-red-600/10 blur-3xl" />
      <div className="absolute -right-20 bottom-0 h-72 w-72 rounded-full bg-emerald-500/10 blur-3xl" />

      {/* Christmas lights */}
      <div className="absolute left-0 right-0 top-0 flex justify-around px-3">
        {Array.from({ length: 18 }).map((_, i) => (
          <span
            key={i}
            className="christmas-footer-light h-2 w-2 rounded-full"
            style={{
              backgroundColor: ["#ef4444", "#22c55e", "#facc15", "#ffffff"][i % 4],
              animationDelay: `${i * 0.15}s`,
            }}
          />
        ))}
      </div>

      {/* Floating snowflakes */}
      {snowflakes.map((flake, i) => (
        <span
          key={i}
          className="christmas-footer-snow absolute select-none text-white/20"
          style={{
            left: `${8 + i * 12}%`,
            top: `${10 + (i % 3) * 20}%`,
            fontSize: `${14 + (i % 3) * 5}px`,
            animationDelay: `${i * 0.8}s`,
            animationDuration: `${6 + (i % 3) * 2}s`,
          }}
        >
          {flake}
        </span>
      ))}

      {/* Decorative Christmas ornaments */}
      <span className="christmas-footer-float absolute right-[7%] top-12 text-3xl opacity-40">
        🎄
      </span>
      <span className="christmas-footer-float absolute bottom-16 left-[5%] text-2xl opacity-40">
        🎁
      </span>
      <span className="christmas-footer-twinkle absolute right-[22%] bottom-10 text-xl text-amber-300">
        ✨
      </span>
      <span className="christmas-footer-twinkle absolute left-[25%] top-20 text-lg text-red-300">
        ✦
      </span>
    </div>

    <div className={`${WRAP} relative py-10 sm:py-12`}>
      {/* BRAND - CENTERED */}
      <div className="mb-10 flex flex-col items-center text-center">
        <Link to="/" className="inline-flex justify-center">
          <img
            src="/LOGO-footer.png"
            alt="SHOP2EASY Logo"
            className="h-10 w-auto object-contain sm:h-12"
          />
        </Link>

        <p className="mt-3 mx-auto max-w-md text-xs leading-6 text-white/65 sm:text-sm">
          Your trusted online marketplace for quality products from trusted
          sellers. Discover everything you need, all in one place.
        </p>

        <div className="mt-4 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-amber-300">
          <span>✦</span>
          <span>Season's Greetings</span>
          <span>✦</span>
        </div>
      </div>

      {/* FOOTER LINKS */}
      <div className="grid grid-cols-2 gap-x-4 gap-y-9 text-center sm:grid-cols-2 sm:gap-x-8 md:grid-cols-4 lg:gap-x-12">
        {Object.entries(footerLinks).map(([heading, links]) => (
          <div key={heading} className="flex flex-col items-center">
            <h3 className="relative mb-4 text-sm font-bold text-white">
              {heading}
              <span className="absolute -bottom-2 left-1/2 h-0.5 w-7 -translate-x-1/2 rounded-full bg-[#C77D39]" />
            </h3>

            <div className="flex flex-col items-center gap-2.5 text-xs text-white/60 sm:text-sm">
              {links.map(([label, to]) => (
                <Link
                  key={label}
                  to={to}
                  className="transition-all duration-300 hover:translate-y-[-1px] hover:text-amber-300"
                >
                  {label}
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* SOCIAL LINKS + COPYRIGHT */}
      <div className="mt-10 flex flex-col items-center gap-5 border-t border-white/15 pt-6 text-center sm:mt-12">
        {/* SOCIAL LINKS */}
        <div className="flex items-center justify-center gap-5 text-white/60">
          {socialLinks.map(({ label, Icon }) => (
            <Link
              key={label}
              to="/contact"
              aria-label={label}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/5 transition-all duration-300 hover:-translate-y-1 hover:border-amber-300/50 hover:bg-[#C77D39] hover:text-white"
            >
              <Icon className="h-4 w-4" />
            </Link>
          ))}
        </div>

        {/* COPYRIGHT */}
        <div className="flex w-full flex-col items-center justify-between gap-3 text-[10px] text-white/50 sm:flex-row sm:text-xs">
          <p>
            © {new Date().getFullYear()} SHOP2EASY. All rights reserved.
          </p>

          <p className="max-w-full text-center leading-5">
            Trust · Variety · Convenience · Affordability · Premium Quality
          </p>
        </div>
      </div>
    </div>

    {/* CHRISTMAS BOTTOM ACCENT */}
    <div className="h-1 w-full bg-gradient-to-r from-red-600 via-amber-400 to-emerald-500" />
  </footer>
);

export default Footer;