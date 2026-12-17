import { useState } from "react"
import {
  ChevronLeft,
  ChevronRight,
  Minus,
  Plus,
  ShoppingBag,
  Truck,
  RefreshCcw,
  ShieldCheck,
  Heart,
  Check,
  ArrowRight,
} from "lucide-react"
import { PRODUCTS, inr, discount } from "../data"
import ProductCard, { Badge, Stars } from "./ProductCard"
import type { Shared } from "../App"

export const Stepper = ({ n, set }: { n: number, set: (n: number) => void }) => (
  <div className="inline-flex items-center border border-[#E2E8F0] rounded-lg h-11 bg-white shadow-2xs overflow-hidden">
    <button
      onClick={() => set(Math.max(1, n - 1))}
      className="w-10 h-full grid place-items-center hover:bg-mist/60 text-navy transition-colors"
      aria-label="Decrease quantity"
    >
      <Minus size={14} />
    </button>
    <span className="w-10 text-center text-sm font-semibold text-navy">
      {n}
    </span>
    <button
      onClick={() => set(n + 1)}
      className="w-10 h-full grid place-items-center hover:bg-mist/60 text-navy transition-colors"
      aria-label="Increase quantity"
    >
      <Plus size={14} />
    </button>
  </div>
)

export default function Pdp({ s }: { s: Shared }) {
  const p = PRODUCTS.find((x) => x.id === s.selected) ?? PRODUCTS[0]
  const imgs = [
    p.img,
    ...PRODUCTS.filter((x) => x.id !== p.id && x.cat === p.cat).map(
      (x) => x.img,
    ),
    ...PRODUCTS.filter((x) => x.dept === p.dept && x.cat !== p.cat).map(
      (x) => x.img,
    ),
  ].slice(0, 4)

  const [pin, setPin] = useState(s.deliveryPin || "641687")
  const [pinMsg, setPinMsg] = useState("")
  const [pinChecked, setPinChecked] = useState(false)
  const similar = PRODUCTS.filter(
    (x) => x.id !== p.id && x.dept === p.dept,
  ).slice(0, 5)
  const [i, setI] = useState(0)
  const [dir, setDir] = useState(1)
  const [colorIndex, setColorIndex] = useState(0)
  const [qty, setQty] = useState(1)
  const [activeTab, setActiveTab] = useState<"details" | "specs" | "shipping">(
    "details",
  )

  const colors = [
    { name: "Obsidian Black", hex: "#111111" },
    { name: "Platinum Silver", hex: "#d1d5db" },
    { name: "Midnight Navy", hex: "#1d2d50" },
  ]

  const go = (n: number) => {
    setDir(n > i ? 1 : -1)
    setI((n + imgs.length) % imgs.length)
  }

  const handleCheckDelivery = (e: React.FormEvent) => {
    e.preventDefault()
    if (/^\d{6}$/.test(pin)) {
      const deliveryDate = new Date(Date.now() + 3 * 864e5).toLocaleDateString(
        "en-IN",
        {
          weekday: "short",
          day: "numeric",
          month: "short",
        },
      )
      setPinMsg(
        `Express Delivery by ${deliveryDate} — Free shipping on this order`,
      )
      setPinChecked(true)
      s.setDeliveryPin(pin)
    } else {
      setPinMsg("Please enter a valid 6-digit Indian PIN code")
      setPinChecked(false)
    }
  }

  const isWished = s.wishedIds.includes(p.id)

  return (
    <div key={p.id} className="max-w-[1280px] mx-auto px-4 pt-6 pb-16">
      {/* PRODUCT GRID */}
      <div className="grid lg:grid-cols-2 gap-12 xl:gap-16">
        {/* IMAGE GALLERY */}
        <div>
          <div className="relative aspect-square bg-[#f2f2f2] rounded-lg overflow-hidden border border-mist">
            <img
              key={i}
              src={imgs[i]}
              alt={p.title}
              className="absolute inset-0 w-full h-full object-cover mix-blend-multiply"
              style={{
                animation: `push${dir > 0 ? "R" : "L"} 300ms ease-in-out`,
              }}
            />
            <button
              onClick={() => go(i - 1)}
              aria-label="Previous image"
              className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white shadow-md grid place-items-center hover:bg-mist transition-colors"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              onClick={() => go(i + 1)}
              aria-label="Next image"
              className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white shadow-md grid place-items-center hover:bg-mist transition-colors"
            >
              <ChevronRight size={18} />
            </button>
          </div>
          <div className="grid grid-cols-4 gap-3 mt-3">
            {imgs.map((im, k) => (
              <button
                key={k}
                onClick={() => go(k)}
                className={`aspect-square bg-[#f2f2f2] rounded border-2 overflow-hidden transition-all ${
                  k === i
                    ? "border-navy shadow-sm"
                    : "border-transparent opacity-70 hover:opacity-100"
                }`}
              >
                <img
                  src={im}
                  alt=""
                  className="w-full h-full object-cover mix-blend-multiply"
                />
              </button>
            ))}
          </div>
        </div>

        {/* DETAILS COLUMN */}
        <div>
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <span className="text-xs uppercase tracking-[1.5px] font-bold text-gold">
                {p.brand}
              </span>
              {p.tag && <Badge>{p.tag}</Badge>}
            </div>
            <button
              onClick={() => s.toggleWish(p.id)}
              className={`w-10 h-10 rounded-full border border-mist grid place-items-center transition-colors ${
                isWished
                  ? "bg-sale/10 border-sale text-sale"
                  : "hover:border-navy text-navy"
              }`}
              title={isWished ? "Remove from Wishlist" : "Add to Wishlist"}
            >
              <Heart size={18} className={isWished ? "fill-sale" : ""} />
            </button>
          </div>

          <h1 className="font-serif text-[28px] sm:text-[34px] mt-2 leading-tight text-navy">
            {p.title}
          </h1>

          <div className="flex items-center gap-3 mt-3 text-sm">
            <Stars n={p.rating} size={15} />
            <b className="text-navy">{p.rating}</b>
            <span className="text-gray-400">·</span>
            <span className="text-gray-500">
              {p.reviews.toLocaleString("en-IN")} verified reviews
            </span>
            <span className="text-gray-400">·</span>
            <span className="text-ok font-semibold text-xs flex items-center gap-1">
              <Check size={13} /> In Stock
            </span>
          </div>

          <div className="flex items-baseline gap-4 mt-6 pb-6 border-b border-mist">
            <span className="font-serif text-[34px] font-bold text-navy">
              {inr(p.price)}
            </span>
            <span className="text-gray-400 line-through text-lg">
              {inr(p.mrp)}
            </span>
            <Badge kind="navy">SAVE {discount(p)}%</Badge>
          </div>

          <p className="mt-6 leading-[1.7] text-gray-700 text-sm">
            Expertly crafted {p.cat.toLowerCase()} from {p.brand}, selected for
            VAALZO's signature collection. Engineered for daily durability,
            timeless aesthetic, and uncompromised performance.
          </p>

          {/* COLOR SELECTOR */}
          <div className="mt-7">
            <div className="flex justify-between items-center text-xs mb-2.5">
              <span className="label !mb-0 font-semibold">Finish / Color:</span>
              <span className="text-gray-600 font-medium">
                {colors[colorIndex].name}
              </span>
            </div>
            <div className="flex gap-3">
              {colors.map((c, k) => (
                <button
                  key={c.name}
                  onClick={() => setColorIndex(k)}
                  aria-label={c.name}
                  className={`w-9 h-9 rounded-full border-2 border-white transition-all ${
                    k === colorIndex
                      ? "ring-2 ring-navy scale-110 shadow-sm"
                      : "ring-1 ring-mist hover:scale-105"
                  }`}
                  style={{ background: c.hex }}
                />
              ))}
            </div>
          </div>

          {/* QUANTITY */}
          <div className="mt-6">
            <span className="label font-semibold">Quantity</span>
            <Stepper n={qty} set={setQty} />
          </div>

          {/* ACTION BUTTONS */}
          <div className="grid grid-cols-2 gap-4 mt-8">
            <button
              className="btn btn-primary"
              onClick={() => s.add(p.id, qty)}
            >
              <ShoppingBag size={16} /> Add to Cart
            </button>
            <button
              className="btn btn-gold"
              onClick={() => {
                s.add(p.id, qty, true)
                s.go("cart")
              }}
            >
              Buy Now
            </button>
          </div>

          {/* PIN CODE DELIVERY ESTIMATOR */}
          <div className="mt-8 pt-6 border-t border-mist">
            <span className="label font-semibold flex items-center gap-1.5">
              <Truck size={15} className="text-gold" /> Check Delivery &amp;
              Cash on Delivery
            </span>
            <form
              className="flex gap-2 max-w-sm mt-1"
              onSubmit={handleCheckDelivery}
            >
              <input
                value={pin}
                maxLength={6}
                onChange={(e) =>
                  setPin(e.target.value.replace(/\D/g, "").slice(0, 6))
                }
                placeholder="Enter 6-digit PIN code"
                className="input !h-10 text-xs"
              />
              <button
                type="submit"
                className="btn btn-outline !h-10 !px-5 !text-xs"
              >
                Check
              </button>
            </form>
            {pinMsg && (
              <p
                className={`text-xs mt-2.5 flex items-center gap-1.5 font-medium ${
                  pinChecked ? "text-ok" : "text-sale"
                }`}
              >
                {pinChecked && <Check size={14} />} {pinMsg}
              </p>
            )}
          </div>

          {/* EXCLUSIVE OFFERS */}
          <div className="mt-6 border border-gold/30 rounded-lg p-4 text-[13px] space-y-2 bg-[#F7F4EE]">
            <div className="font-semibold text-sm text-navy flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-gold" /> Available
              Bank &amp; Brand Offers
            </div>
            <p className="text-gray-700">
              <b className="text-navy font-semibold">Card Offer:</b> Instant 5%
              cashback with VAALZO Signature &amp; Black Cards.
            </p>
            <p className="text-gray-700">
              <b className="text-navy font-semibold">No-Cost EMI:</b> 3 &amp; 6
              months available on credit cards above ₹5,000.
            </p>
            <p className="text-gray-700">
              <b className="text-navy font-semibold">Complimentary Shipping:</b>{" "}
              Free express delivery and 7-day hassle-free return window.
            </p>
          </div>

          {/* TRUST PILLARS */}
          <div className="grid grid-cols-3 gap-4 mt-8 pt-6 border-t border-mist">
            {[
              [Truck, "Free Express Shipping", "On orders over ₹999"],
              [RefreshCcw, "7 Days Return", "Doorstep pickup"],
              [ShieldCheck, "100% Authentic", "Direct from brand"],
            ].map(([Icon, title, desc]: any) => (
              <div key={title} className="flex gap-2.5 items-start">
                <Icon
                  size={20}
                  strokeWidth={1.5}
                  className="text-gold shrink-0 mt-0.5"
                />
                <div>
                  <div className="text-[12px] font-bold text-navy">{title}</div>
                  <div className="text-[11px] text-gray-500 mt-0.5">{desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* TABS SECTION */}
      <div className="mt-16 pt-8 border-t border-mist">
        <div className="flex gap-8 border-b border-mist">
          {[
            ["details", "Product Details"],
            ["specs", "Specifications"],
            ["shipping", "Shipping & Returns"],
          ].map(([key, label]) => (
            <button
              key={key}
              onClick={() => setActiveTab(key as any)}
              className={`pb-3 font-semibold text-sm transition-colors border-b-2 ${
                activeTab === key
                  ? "border-navy text-navy"
                  : "border-transparent text-gray-400 hover:text-navy"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="py-8">
          {activeTab === "details" && (
            <div className="max-w-2xl text-sm text-gray-700 space-y-4 leading-relaxed">
              <p>
                Each {p.title} is designed to seamlessly integrate into your
                lifestyle. Manufactured under rigorous quality oversight from{" "}
                {p.brand}, this item combines durable materials with ergonomic
                design.
              </p>
              <ul className="list-disc pl-5 space-y-1.5 text-gray-600">
                <li>
                  Precision tuned for balanced acoustics and ergonomic fit
                </li>
                <li>Premium grade finishes that resist daily wear and tear</li>
                <li>
                  Comprehensive packaging including documentation and certified
                  charging accessories
                </li>
                <li>VAALZO 100% Authenticity Guarantee</li>
              </ul>
            </div>
          )}

          {activeTab === "specs" && (
            <div className="max-w-2xl">
              <dl className="border-t border-mist text-sm">
                {[
                  ["Brand", p.brand],
                  ["Department", p.dept || "Electronics"],
                  ["Category", p.cat],
                  ["Customer Rating", `${p.rating} / 5 (${p.reviews} reviews)`],
                  ["Warranty", "1 Year Official Brand Warranty"],
                  [
                    "Country of Origin",
                    "Imported / Assembled under Brand License",
                  ],
                ].map(([k, v]) => (
                  <div
                    key={k}
                    className="grid grid-cols-[160px_1fr] py-3 border-b border-mist"
                  >
                    <dt className="text-gray-500 font-medium">{k}</dt>
                    <dd className="text-navy font-semibold">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}

          {activeTab === "shipping" && (
            <div className="max-w-2xl text-sm text-gray-700 space-y-3 leading-relaxed">
              <p>
                <b>Express Shipping:</b> Dispatched within 24 hours from our
                regional fulfillment centers. Standard transit takes 2-4
                business days.
              </p>
              <p>
                <b>7-Day Easy Returns:</b> If you are not completely satisfied
                with your purchase, you may initiate a return or exchange within
                7 days of delivery via your Account dashboard.
              </p>
              <p>
                <b>Doorstep Inspection:</b> Open-box verification is supported
                on select high-value electronics and luxury watches.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* SIMILAR PRODUCTS */}
      <div className="mt-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-serif text-2xl text-navy">You May Also Like</h2>
          <button
            onClick={() => {
              s.setActiveDept(p.dept || "All")
              s.go("plp")
            }}
            className="text-xs font-semibold text-gold tracking-[1px] uppercase hover:underline flex items-center gap-1"
          >
            View More in {p.dept} <ArrowRight size={14} />
          </button>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-5 gap-4 lg:gap-5">
          {similar.map((x) => (
            <ProductCard key={x.id} p={x} {...s.card(x)} />
          ))}
        </div>
      </div>

      <style>{`@keyframes pushR{from{transform:translateX(100%)}to{transform:none}}@keyframes pushL{from{transform:translateX(-100%)}to{transform:none}}`}</style>
    </div>
  )
}
