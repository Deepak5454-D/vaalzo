import { Heart, ShoppingBag, ArrowRight, Trash2, Sparkles } from "lucide-react"
import { PRODUCTS, inr, discount } from "../data"
import { Badge, Stars } from "./ProductCard"
import type { Shared } from "../App"

export default function Wishlist({ s }: { s: Shared }) {
  const wishedProducts = PRODUCTS.filter((p) => s.wishedIds.includes(p.id))

  const handleMoveToCart = (id: number) => {
    s.add(id, 1)
    s.toggleWish(id)
  }

  return (
    <div className="max-w-[1280px] mx-auto px-4 py-8 min-h-[60vh]">
      <div className="flex flex-wrap items-baseline justify-between gap-4 pb-6 border-b border-mist">
        <div>
          <h1 className="font-serif text-[32px] md:text-[36px] flex items-center gap-3">
            My Wishlist
            {wishedProducts.length > 0 && (
              <span className="text-xs font-sans tracking-[1px] uppercase bg-gold/15 text-gold px-3 py-1 rounded-full font-bold">
                {wishedProducts.length} saved
              </span>
            )}
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            {wishedProducts.length}{" "}
            {wishedProducts.length === 1 ? "item" : "items"} saved for later
          </p>
        </div>
        {wishedProducts.length > 0 && (
          <button
            onClick={() => wishedProducts.forEach((p) => s.add(p.id, 1, true))}
            className="btn btn-outline !h-10 !px-4 !text-[12px] flex items-center gap-2 hover:border-gold hover:text-gold transition-all duration-300 shadow-2xs hover:shadow-xs"
          >
            <ShoppingBag size={15} /> Move All to Cart
          </button>
        )}
      </div>

      {wishedProducts.length === 0 ? (
        <div className="py-24 text-center max-w-lg mx-auto relative">
          {/* Unique Premium Animated Glow Badge */}
          <div className="relative inline-block mb-6 group cursor-pointer animate-float-gentle">
            {/* Ambient Multi-Ring Halo Glow */}
            <div className="absolute -inset-4 rounded-full bg-gradient-to-tr from-gold/25 via-gold/10 to-transparent blur-xl opacity-75 group-hover:opacity-100 transition-opacity duration-700 animate-shimmer-spin" />
            
            {/* Outer Elegant Ring */}
            <div className="relative w-24 h-24 rounded-full border border-gold/30 bg-gradient-to-b from-[#FDFCFA] to-[#F7F4EE] shadow-[0_10px_30px_rgba(198,161,91,0.15)] grid place-items-center animate-wishlist-pulse group-hover:border-gold transition-colors duration-500">
              {/* Inner Circle with Heart */}
              <div className="w-16 h-16 rounded-full bg-white border border-[#EFE8DC] shadow-xs grid place-items-center transition-transform duration-500 group-hover:scale-110">
                <Heart
                  size={30}
                  strokeWidth={1.5}
                  className="text-gold transition-all duration-500 group-hover:fill-gold group-hover:scale-110"
                />
              </div>

              {/* Floating Sparkle accent */}
              <div className="absolute -top-1 -right-1 text-gold animate-bounce">
                <Sparkles size={16} />
              </div>
            </div>
          </div>

          <h2 className="font-serif text-3xl text-navy tracking-tight">Your wishlist is empty</h2>
          <p className="text-gray-500 text-sm mt-3 mb-8 max-w-md mx-auto leading-relaxed">
            Explore our curated luxury collections and tap the heart icon on any piece you'd like to reserve.
          </p>

          <button
            onClick={() => s.go("plp")}
            className="group relative inline-flex items-center gap-3 px-8 py-3.5 rounded-full bg-navy text-white text-xs tracking-[1.5px] uppercase font-bold overflow-hidden shadow-[0_4px_18px_rgba(16,24,40,0.15)] hover:shadow-[0_8px_25px_rgba(198,161,91,0.35)] transition-all duration-500 hover:-translate-y-0.5"
          >
            {/* Button Shine overlay */}
            <span className="absolute inset-0 w-1/2 h-full bg-gradient-to-r from-transparent via-white/20 to-transparent -skew-x-25 -translate-x-full group-hover:translate-x-[300%] transition-transform duration-1000" />
            <span className="relative">Explore Collection</span>
            <ArrowRight size={15} className="relative group-hover:translate-x-1.5 text-gold transition-transform duration-300" />
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-6">
          {wishedProducts.map((p) => {
            const off = discount(p)
            return (
              <div
                key={p.id}
                className="group relative bg-white border border-[#E5DFD5] hover:border-gold/70 rounded-xl overflow-hidden flex flex-col transition-all duration-300 hover:z-10 hover:-translate-y-2 hover:scale-[1.02] hover:shadow-[0_18px_35px_-8px_rgba(16,24,40,0.16)]"
              >
                <div
                  className="relative aspect-square bg-[#f4f4f4] cursor-pointer overflow-hidden border-b border-[#EAE4DA]"
                  onClick={() => s.openProduct(p.id)}
                >
                  <img
                    src={p.img}
                    alt={p.title}
                    className="w-full h-full object-cover mix-blend-multiply group-hover:scale-110 transition-transform duration-500"
                  />
                  {/* Luxury Light Sweep / Shining Effect */}
                  <div className="product-shine-effect" />
                  
                  <div className="absolute top-3 left-3 flex flex-col gap-1.5">
                    <span className="bg-navy text-white text-[11px] font-bold px-2.5 py-0.5 rounded-full shadow-2xs">
                      -{off}%
                    </span>
                    {p.tag && <Badge>{p.tag}</Badge>}
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      s.toggleWish(p.id)
                    }}
                    title="Remove from wishlist"
                    className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/95 border border-[#E5DFD5] shadow-xs grid place-items-center text-gray-400 hover:text-sale hover:scale-110 transition-all duration-300"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
                <div className="p-4 flex flex-col flex-1">
                  <span className="text-[12px] text-gray-500">
                    {p.brand} · {p.cat}
                  </span>
                  <button
                    onClick={() => s.openProduct(p.id)}
                    className="text-left font-medium text-[14px] mt-1 line-clamp-2 hover:text-gold transition-colors"
                  >
                    {p.title}
                  </button>
                  <div className="flex items-center gap-1 mt-2 text-[12px]">
                    <Stars n={p.rating} />
                    <span className="text-gray-500">({p.reviews})</span>
                  </div>
                  <div className="flex items-baseline gap-2 mt-3">
                    <span className="font-bold text-navy">{inr(p.price)}</span>
                    <span className="text-[12px] text-gray-400 line-through">
                      {inr(p.mrp)}
                    </span>
                  </div>
                  <div className="mt-4 pt-3 border-t border-mist/80 flex gap-2">
                    <button
                      onClick={() => handleMoveToCart(p.id)}
                      className="btn btn-primary !h-10 !w-full !text-[11px] flex items-center justify-center gap-2 group-hover:border-gold transition-all duration-300"
                    >
                      <ShoppingBag size={14} /> Move to Cart
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
