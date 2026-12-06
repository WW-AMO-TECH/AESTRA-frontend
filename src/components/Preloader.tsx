


import { useEffect, useState } from "react";

const snowflakes = ["❄", "❅", "✳", "❄", "✧", "❅", "✦", "❄", "❅", "✳"];

const Preloader = () => {
  const [isVisible, setIsVisible] = useState(true);
  const [isFading, setIsFading] = useState(false);

  useEffect(() => {
    let fadeTimer: ReturnType<typeof setTimeout> | undefined;
    let loadingTimer: ReturnType<typeof setTimeout> | undefined;

    const finishLoading = () => {
      loadingTimer = setTimeout(() => {
        setIsFading(true);

        fadeTimer = setTimeout(() => {
          setIsVisible(false);
        }, 500);
      }, 3500);
    };

    if (document.readyState === "complete") {
      finishLoading();
    } else {
      window.addEventListener("load", finishLoading, { once: true });
    }

    return () => {
      window.removeEventListener("load", finishLoading);
      if (loadingTimer) clearTimeout(loadingTimer);
      if (fadeTimer) clearTimeout(fadeTimer);
    };
  }, []);

  if (!isVisible) return null;

  return (
    <div
      className={`fixed inset-0 z-[99999] flex flex-col items-center justify-center overflow-hidden bg-[#fffdf9] transition-opacity duration-500 ${
        isFading ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      {/* BACKGROUND DECORATIONS */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-32 -top-32 h-80 w-80 rounded-full bg-red-100/60 blur-[100px]" />
        <div className="absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-emerald-100/70 blur-[100px]" />
        <div className="absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#C77D39]/10 blur-[100px]" />
      </div>

      {/* CHRISTMAS LIGHTS */}
      <div className="absolute left-0 right-0 top-0 flex justify-around px-2">
        {Array.from({ length: 20 }).map((_, i) => (
          <div key={i} className="relative flex flex-col items-center">
            <div className="h-5 w-px bg-slate-300" />
            <span
              className="preloader-christmas-light h-2.5 w-2.5 rounded-full"
              style={{
                backgroundColor: ["#ef4444", "#22c55e", "#facc15", "#C77D39"][i % 4],
                animationDelay: `${i * 0.15}s`,
              }}
            />
          </div>
        ))}
      </div>

      {/* FALLING SNOW */}
      {snowflakes.map((flake, i) => (
        <span
          key={i}
          className="preloader-snow absolute select-none text-slate-300/70"
          style={{
            left: `${5 + i * 10}%`,
            top: `${-10 - (i % 4) * 15}%`,
            fontSize: `${14 + (i % 3) * 8}px`,
            animationDelay: `${i * 0.6}s`,
            animationDuration: `${5 + (i % 4) * 1.5}s`,
          }}
        >
          {flake}
        </span>
      ))}

      {/* SIDE DECORATIONS */}
      <div className="preloader-float absolute left-[8%] top-[25%] text-3xl opacity-70 sm:left-[18%] sm:text-5xl">
        🎄
      </div>

      <div className="preloader-float absolute bottom-[23%] right-[8%] text-3xl opacity-70 sm:right-[18%] sm:text-5xl">
        🎁
      </div>

      <div className="preloader-twinkle absolute left-[18%] bottom-[28%] text-xl text-amber-500 sm:left-[25%]">
        ✨
      </div>

      <div className="preloader-twinkle absolute right-[18%] top-[27%] text-xl text-red-400 sm:right-[25%]">
        ✦
      </div>

      {/* MAIN CONTENT */}
      <div className="relative z-10 flex flex-col items-center px-5 text-center">
        {/* LOGO */}
        <img
          src="/LOGO-navbar.png"
          alt="SHOP2EASY"
          className="h-12 w-auto object-contain sm:h-16"
        />

        {/* BRAND MESSAGE */}
        <div className="mt-5 flex items-center gap-3">
          <span className="h-px w-8 bg-red-400/70" />
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#9B642F]">
            EVERYTHING YOU NEED, ALL IN ONE PLACE
          </p>
          <span className="h-px w-8 bg-emerald-500/70" />
        </div>

        {/* LOADING BAR */}
        <div className="mt-10 h-1.5 w-48 overflow-hidden rounded-full bg-slate-200 sm:w-56">
          <div className="preloader-loading-bar h-full w-1/2 rounded-full bg-gradient-to-r from-red-500 via-[#C77D39] to-emerald-500" />
        </div>

        <p className="mt-4 text-[10px] font-medium tracking-[0.2em] text-slate-500">
          PREPARING YOUR EXPERIENCE...
        </p>

        {/* CHRISTMAS FOOTER */}
        <div className="mt-10 flex items-center gap-3 text-lg">
          <span>🎄</span>
          <span className="text-xs font-semibold tracking-widest text-slate-500">
            SHOP · GIFT · CELEBRATE
          </span>
          <span>🎁</span>
        </div>
      </div>

      {/* BOTTOM FESTIVE STRIPE */}
      <div className="absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r from-red-600 via-amber-400 to-emerald-500" />
    </div>
  );
};

export default Preloader;