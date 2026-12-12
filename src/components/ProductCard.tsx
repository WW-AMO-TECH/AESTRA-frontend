import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Check, Heart, Loader2, Plus } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { formatPrice } from "@/lib/utils";

type Product = {
  id: number;
  name: string;
  price: number;
  original_price?: number;
  image: string;
  brand?: {
    name?: string;
    logo_url?: string;
  };
  rating?: number | null;
  reviews_count?: number;
  condition?: "Original" | "Refurbished";
  grade?: "New" | "A" | "B" | "C";
  discount_percentage?: number;
};

interface ProductCardProps {
  product: Product;
  index?: number;
}

const ProductCard = ({ product, index = 0 }: ProductCardProps) => {
  const navigate = useNavigate();
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);

  const {
    user,
    addToCart,
    wishlistIds,
    toggleWishlist,
  } = useAuth();

  if (!product) return null;

  const isWishlisted = wishlistIds.includes(product.id);

  const hasOldPrice =
    !!product.discount_percentage &&
    !!product.original_price &&
    product.original_price > product.price;

  const conditionColor =
    product.condition === "Refurbished"
      ? "bg-orange-500"
      : "bg-green-500";

  const handleWishlist = async (
    e: React.MouseEvent<HTMLButtonElement>
  ) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      toast.error("Please login first");
      return;
    }

    try {
      await toggleWishlist(product.id);

      toast.success(
        isWishlisted
          ? "Removed from wishlist"
          : "Added to wishlist"
      );
    } catch (error) {
      console.error("Wishlist update failed:", error);
      toast.error("Unable to update wishlist. Please try again.");
    }
  };

  
  const handleAddToCart = async (
    e: React.MouseEvent<HTMLButtonElement>
  ) => {
    e.preventDefault();
    e.stopPropagation();

    if (adding) return;

    if (!user) {
      toast.error("Please login first. Redirecting to login...");

      setTimeout(() => {
        navigate("/login");
      }, 1500);

      return;
    }

    setAdding(true);

    try {
      await addToCart(product);

      setAdded(true);
      setTimeout(() => setAdded(false), 1500);
      toast.success("Added to cart successfully!");
    } catch (error: any) {
      console.error("Add to cart failed:", error);
      console.error("Response:", error.response?.data);

      toast.error(
        error.response?.data?.message ||
        "Unable to add product to cart"
      );
    } finally {
      setAdding(false);
    }
  };

  return (
    <motion.div
      initial={false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="
        group flex h-full w-full flex-col overflow-hidden rounded-xl sm:rounded-2xl
        border border-black/10 bg-white shadow-sm
        transition-all duration-300
        hover:shadow-lg
      "
    >
      {/* PRODUCT IMAGE */}
      <div className="relative overflow-hidden">
        <Link to={`/products/${product.id}`}>
          <img
            src={product.image || "/placeholder.png"}
            alt={product.name || "Product"}
            loading="lazy"
            className="
              aspect-square w-full object-cover
              transition-transform duration-500
              group-hover:scale-105
            "
          />
        </Link>

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/10 to-transparent" />

        {/* WISHLIST */}
        <button
          type="button"
          onClick={handleWishlist}
          aria-label={
            isWishlisted
              ? "Remove from wishlist"
              : "Add to wishlist"
          }
          aria-pressed={isWishlisted}
          className="
            absolute bottom-2 right-2
            flex h-7 w-7 items-center justify-center
            rounded-full bg-white/95 shadow-sm
            backdrop-blur-sm
            transition-all duration-200
            hover:scale-110 hover:bg-red-50
          "
        >
          <Heart
            size={15}
            className={`
              transition-colors duration-200
              ${
                isWishlisted
                  ? "fill-red-500 text-red-500"
                  : "text-slate-500 hover:text-red-500"
              }
            `}
          />
        </button>

        {/* CONDITION */}
        {product.condition && (
          <span
            className={`
              absolute left-2 top-2
              rounded-full px-1.5 py-0.5
              text-[8px] font-semibold text-white
              shadow-sm sm:px-2 sm:text-[10px]
              ${conditionColor}
            `}
          >
            {product.condition}
          </span>
        )}

        {/* DISCOUNT */}
        {!!product.discount_percentage && (
          <span
            className="
              absolute left-2 top-7
              rounded-full bg-green-500
              px-1.5 py-0.5
              text-[8px] font-semibold text-white
              shadow-sm sm:text-[10px]
            "
          >
            -{product.discount_percentage}%
          </span>
        )}

        {/* GRADE */}
        {product.grade && (
          <span
            className="
              absolute right-2 top-2
              rounded-full bg-primary
              px-1.5 py-0.5
              text-[8px] font-semibold text-white
              shadow-sm sm:text-[10px]
            "
          >
            {product.grade}
          </span>
        )}
      </div>

      {/* PRODUCT INFO + ADD BUTTON (on opposite sides) */}
      <div className="flex flex-1 items-end gap-2 p-2">
        <div className="flex min-w-0 flex-1 flex-col">
          {/* BRAND */}
          <div className="mb-1 flex h-4 items-center gap-1">
            {product.brand?.logo_url && (
              <img
                src={product.brand.logo_url}
                alt={product.brand.name}
                loading="lazy"
                className="h-4 w-4 rounded-full border object-cover sm:h-5 sm:w-5"
              />
            )}

            <span className="truncate text-[9px] font-medium text-slate-500 sm:text-[11px]">
              {product.brand?.name}
            </span>
          </div>

          {/* PRODUCT NAME (always two lines tall, so cards stay equal) */}
          <Link
            to={`/products/${product.id}`}
            className="
              line-clamp-2 h-6
              text-[11px] font-semibold leading-4 text-slate-900
              transition-colors hover:text-primary
              sm:text-[13px]
            "
          >
            {product.name}
          </Link>

          {/* RATING */}
          {product.rating !== null &&
          product.rating !== undefined &&
          product.reviews_count &&
          product.reviews_count > 0 ? (
            <div className="flex min-h-[14px] items-center gap-1">
              <div className="flex">
                {Array.from({ length: Math.round(product.rating) }).map((_, i) => (
                  <span
                    key={i}
                    className="text-[9px] leading-none text-yellow-400 sm:text-[11px]"
                  >
                    ★
                  </span>
                ))}
              </div>

              <span className="text-[8px] text-slate-400 sm:text-[10px]">
                ({product.reviews_count})
              </span>
            </div>
          ) : (
            <p className="min-h-[14px] text-[8px] text-slate-400 sm:text-[10px]">
              No ratings
            </p>
          )}

          {/* PRICE */}
          <div className="mt-1.5 flex flex-wrap items-baseline gap-x-1.5">
            <span className="text-[13px] font-bold text-slate-900 sm:text-[15px]">
              {formatPrice(product.price)}
            </span>

            {hasOldPrice && (
              <span className="text-[9px] text-slate-400 line-through sm:text-[11px]">
                {formatPrice(product.original_price!)}
              </span>
            )}
          </div>
        </div>

        {/* ADD TO CART */}
        <button
          type="button"
          onClick={handleAddToCart}
          disabled={adding}
          aria-label="Add to cart"
          className={`
            flex h-9 w-9 shrink-0 items-center justify-center
            rounded-full text-white shadow-sm
            transition-all duration-200
            hover:scale-110 active:scale-90
            disabled:opacity-80
            ${added ? "bg-green-600" : "bg-primary hover:bg-primary/90"}
          `}
        >
          {adding ? (
            <Loader2 size={16} className="animate-spin" />
          ) : added ? (
            <Check size={16} />
          ) : (
            <Plus size={18} strokeWidth={2.5} />
          )}
        </button>
      </div>
    </motion.div>
  );
};

export default ProductCard;