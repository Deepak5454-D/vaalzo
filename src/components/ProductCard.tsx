import { Heart, ShoppingBag, Star } from "lucide-react"
import { Product, inr } from "../data"

export const Badge = ({
  children,
  kind = "gold",
}: {
  children: React.ReactNode
  kind?: "gold" | "navy" | "outline"
}) => (
  <span
    className={`inline-block rounded-full text-[12px] font-bold px-3 py-1 leading-none ${
      kind === "gold"
        ? "bg-gold text-white"
        : kind === "navy"
          ? "bg-navy text-white"
          : "border border-gold text-gold bg-white"
    }`}
  >
    {children}
  </span>
)

export const Stars = ({ n, size = 13 }: { n: number, size?: number }) => (
  <span className="inline-flex">
    {[1, 2, 3, 4, 5].map((i) => (
      <Star
        key={i}
        size={size}
        className={i <= Math.round(n) ? "fill-gold text-gold" : "text-mist"}
      />
    ))}
  </span>
)

export default function ProductCard({
  p,
  open,
  add,
  wished,
  toggleWish,
  feature = false,
  rank,
}: {
  p: Product
  open: () => void
  add: () => void
  wished: boolean
  toggleWish: () => void
  feature?: boolean
  rank?: number
}) {
  const off = Math.round((1 - p.price / p.mrp) * 100)
  return (
    <div
      className={`group bg-white border border-[#E5DFD5] hover:border-gold/70 rounded-xl overflow-hidden transition-all duration-300 relative hover:z-20 hover:-translate-y-2.5 hover:scale-[1.03] hover:shadow-[0_22px_40px_-8px_rgba(16,24,40,0.18)] flex h-full ${
        feature ? "flex-col sm:flex-row" : "flex-col"
      }`}
    >
      <div
        className={`relative bg-[#f4f4f4] cursor-pointer overflow-hidden shrink-0 border-b border-[#EAE4DA] ${
          feature
            ? "aspect-square sm:aspect-auto sm:w-1/2 sm:border-b-0 sm:border-r"
            : "aspect-square"
        }`}
        onClick={open}
      >
        <img
          src={p.img}
          alt={p.title}
          className="w-full h-full object-cover mix-blend-multiply transition-transform duration-500 group-hover:scale-110"
        />
        {/* Luxury Light Sweep / Shining Effect */}
        <div className="product-shine-effect" />
        <div className="absolute top-3 left-3 flex flex-col items-start gap-1.5">
          <span className="bg-navy text-white text-[11px] font-bold px-2.5 py-1 rounded-full shadow-2xs">
            -{off}%
          </span>
          {p.tag && (
            <span className="bg-white text-gold border border-gold/60 text-[9px] tracking-[1px] font-bold px-2 py-0.5 rounded-full shadow-2xs">
              {p.tag}
            </span>
          )}
        </div>
        {rank !== undefined && (
          <span className="absolute bottom-1 left-3 font-serif text-5xl text-navy/80 leading-none">
            {String(rank).padStart(2, "0")}
          </span>
        )}
        <button
          onClick={(e) => {
            e.stopPropagation()
            toggleWish()
          }}
          aria-label="Wishlist"
          className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/95 border border-[#E5DFD5] shadow-xs grid place-items-center hover:scale-105 hover:border-gold transition-all"
        >
          <Heart
            size={16}
            className={wished ? "fill-sale text-sale" : "text-navy"}
          />
        </button>
      </div>
      <div
        className={`p-4 flex flex-col flex-1 ${
          feature ? "sm:p-8 sm:justify-center" : ""
        }`}
      >
        {feature && (
          <span className="text-gold text-[11px] tracking-[2px] font-semibold mb-3 hidden sm:block">
            FEATURED FIND
          </span>
        )}
        <span className="text-[12px] text-gray-500">
          {p.brand} · {p.cat}
        </span>
        <button
          onClick={open}
          className={`text-left mt-1 line-clamp-2 hover:text-gold ${
            feature
              ? "sm:font-serif sm:text-2xl sm:min-h-0"
              : "text-[14px] min-h-10"
          }`}
        >
          {p.title}
        </button>
        <div className="flex items-center gap-1 mt-2 text-[12px]">
          <Star size={13} className="fill-gold text-gold" /> {p.rating}{" "}
          <span className="text-gray-500">({p.reviews})</span>
        </div>
        <div className="flex items-end justify-between mt-auto pt-3">
          <div className="flex items-baseline gap-2 flex-wrap">
            <span className="font-bold">{inr(p.price)}</span>
            <span className="text-[12px] text-gray-400 line-through">
              {inr(p.mrp)}
            </span>
          </div>
          <button
            onClick={add}
            aria-label="Add to cart"
            className="w-9 h-9 grid place-items-center rounded-lg border border-[#E2E8F0] hover:border-navy text-gray-500 hover:text-navy hover:bg-[#F7F4EE] shadow-2xs transition-all"
          >
            <ShoppingBag size={18} strokeWidth={1.5} />
          </button>
        </div>
      </div>
    </div>
  )
}
