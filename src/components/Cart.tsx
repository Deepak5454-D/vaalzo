import { useState } from "react"
import {
  Trash2,
  ShieldCheck,
  Lock,
  Landmark,
  Banknote,
  CreditCard,
  Smartphone,
  ArrowRight,
  Tag,
  CheckCircle2,
} from "lucide-react"
import { PRODUCTS, inr, type Order } from "../data"
import { Stepper } from "./Pdp"
import type { Shared } from "../App"
import { payWithBillDesk } from "../billdesk"

export default function Cart({ s }: { s: Shared }) {
  const [step, setStep] = useState(1)
  const [pay, setPay] = useState(0)
  const [done, setDone] = useState(false)
  const [placedOrderId, setPlacedOrderId] = useState("")
  const [couponCode, setCouponCode] = useState("")
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string
    discount: number
  } | null>(null)
  const [couponError, setCouponError] = useState("")
  const [paymentLoading, setPaymentLoading] = useState(false)
  const [paymentError, setPaymentError] = useState("")

  // Form states
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    pincode: "",
  })

  const lines = s.cart
    .map((c) => ({ ...c, p: PRODUCTS.find((x) => x.id === c.id)! }))
    .filter((l) => Boolean(l.p))
  const mrpTotal = lines.reduce((a, l) => a + l.p.mrp * l.qty, 0)
  const baseTotal = lines.reduce((a, l) => a + l.p.price * l.qty, 0)
  const productDiscount = mrpTotal - baseTotal
  const couponDiscount = appliedCoupon ? appliedCoupon.discount : 0
  const finalTotal = Math.max(0, baseTotal - couponDiscount)
  const count = lines.reduce((a, l) => a + l.qty, 0)

  const methods = [
    [
      "UPI",
      "Instant payment via Google Pay, PhonePe, Paytm, or UPI ID",
      Smartphone,
      ["GPay", "PhonePe", "Paytm"],
    ],
    [
      "Credit / Debit Card",
      "Visa, Mastercard, RuPay & American Express",
      CreditCard,
      ["VISA", "MC", "AMEX"],
    ],
    ["Net Banking", "Direct payment from all major Indian banks", Landmark, []],
    ["Cash on Delivery", "Pay cash or UPI upon package arrival", Banknote, []],
  ] as const

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault()
    setCouponError("")
    const c = couponCode.trim().toUpperCase()
    if (c === "VAALZO10") {
      const disc = Math.round(baseTotal * 0.1)
      setAppliedCoupon({ code: "VAALZO10 (10% OFF)", discount: disc })
      setCouponCode("")
    } else if (c === "WELCOME500" && baseTotal >= 2000) {
      setAppliedCoupon({ code: "WELCOME500 (₹500 OFF)", discount: 500 })
      setCouponCode("")
    } else {
      setCouponError("Invalid coupon. Try VAALZO10 for 10% off.")
    }
  }

  const handlePlaceOrder = () => {
    if (!lines.length) return
    const orderId = `MC-${Math.floor(10000 + Math.random() * 90000)}`
    const primaryProduct = lines[0].p
    const newOrder: Order = {
      id: orderId,
      date: new Date().toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }),
      title:
        lines.length > 1
          ? `${primaryProduct.title} & ${lines.length - 1} more`
          : primaryProduct.title,
      price: finalTotal,
      status: "Processing",
      img: primaryProduct.img,
      itemsCount: count,
    }

    s.addOrder(newOrder)
    setPlacedOrderId(orderId)
    setDone(true)
  }

  const handleCheckout = async () => {
    if (!lines.length || paymentLoading) return

    // COD pazhaya local order flow-la dhaan pogum.
    if (pay === 3) {
      handlePlaceOrder()
      return
    }

    setPaymentLoading(true)
    setPaymentError("")

    try {
      await payWithBillDesk({
        amount: finalTotal,
        customerName: formData.name,
        phone: formData.phone,
        customerEmail: formData.email,
      })
      // Success aana BillDesk sample page-ku redirect aagum.
      // Adhunaala loading state-a inga reset panna vendaam.
    } catch (error) {
      setPaymentError(
        error instanceof Error
          ? error.message
          : "Unable to initiate BillDesk payment. Please try again.",
      )
      setPaymentLoading(false)
    }
  }

  if (done) {
    return (
      <div className="max-w-xl mx-auto text-center py-24 px-4 min-h-[60vh]">
        <div className="relative w-24 h-24 mx-auto mb-6 grid place-items-center">
          {/* Animated Expanding Ripple Wave */}
          <div className="absolute inset-0 rounded-full bg-ok/25 animate-success-ripple pointer-events-none" />

          {/* Outer Breathing Green Glow Circle */}
          <div className="relative w-20 h-20 rounded-full bg-ok/15 border-2 border-ok/30 text-ok grid place-items-center animate-green-glow shadow-[0_4px_20px_rgba(18,183,106,0.25)]">
            {/* Pop & Spin In Checkmark */}
            <div className="animate-success-pop">
              <CheckCircle2 size={46} strokeWidth={2.4} className="text-ok drop-shadow-xs" />
            </div>
          </div>
        </div>
        <span className="text-gold text-xs tracking-[2px] font-semibold uppercase">
          Order Confirmed
        </span>
        <h1 className="font-serif text-4xl mt-2">
          Thank you, {formData.name.split(" ")[0]}.
        </h1>
        <p className="text-gray-600 mt-3 text-[15px] leading-relaxed max-w-md mx-auto">
          Your order <b className="text-navy">#{placedOrderId}</b> has been
          received and is being prepared for express dispatch. We have sent a
          confirmation email to <b className="text-navy">{formData.email}</b>.
        </p>

        <div className="mt-8 bg-[#F7F4EE] border border-[#E8E0D2] rounded-lg p-6 text-left max-w-md mx-auto space-y-2 text-sm">
          <div className="flex justify-between font-semibold pb-2 border-b border-mist">
            <span>Delivering to</span>
            <span className="text-gold">Estimated in 3-4 days</span>
          </div>
          <p className="text-gray-700">{formData.name}</p>
          <p className="text-gray-600">
            {formData.address}, {formData.city} - {formData.pincode}
          </p>
          <div className="pt-2 flex justify-between font-bold text-navy border-t border-mist">
            <span>Amount Paid</span>
            <span>{inr(finalTotal)}</span>
          </div>
        </div>

        <div className="flex flex-wrap justify-center gap-4 mt-8">
          <button
            className="btn btn-primary"
            onClick={() => {
              s.clear()
              s.go("account")
            }}
          >
            View in My Orders <ArrowRight size={16} />
          </button>
          <button
            className="btn btn-outline"
            onClick={() => {
              s.clear()
              s.go("plp")
            }}
          >
            Continue Shopping
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-[1280px] mx-auto px-4 py-8 grid lg:grid-cols-2 gap-12 lg:gap-16 min-h-[70vh]">
      {/* LEFT COLUMN: CART SUMMARY */}
      <section>
        <div className="flex items-baseline justify-between pb-4 border-b border-mist">
          <h1 className="font-serif text-4xl">Shopping Bag</h1>
          <span className="text-sm font-medium text-gray-500">
            {count} {count === 1 ? "item" : "items"}
          </span>
        </div>

        <div className="mt-4 divide-y divide-mist border-b border-mist">
          {lines.length === 0 ? (
            <div className="py-16 text-center">
              <p className="text-gray-500 mb-6">
                Your shopping bag is currently empty.
              </p>
              <button className="btn btn-primary" onClick={() => s.go("plp")}>
                Explore Products <ArrowRight size={16} />
              </button>
            </div>
          ) : (
            lines.map(({ p, qty }) => (
              <div key={p.id} className="flex gap-4 py-6">
                <img
                  src={p.img}
                  alt={p.title}
                  onClick={() => s.openProduct(p.id)}
                  className="w-24 h-24 object-cover bg-mist rounded cursor-pointer shrink-0 mix-blend-multiply"
                />
                <div className="flex-1 min-w-0">
                  <div className="text-xs text-gray-500 uppercase tracking-[0.5px] font-semibold">
                    {p.brand}
                  </div>
                  <button
                    onClick={() => s.openProduct(p.id)}
                    className="font-medium text-left text-navy hover:text-gold text-sm line-clamp-1 mt-0.5"
                  >
                    {p.title}
                  </button>
                  <div className="mt-1 flex gap-2 items-baseline">
                    <b className="text-navy">{inr(p.price)}</b>
                    <span className="text-xs text-gray-400 line-through">
                      {inr(p.mrp)}
                    </span>
                  </div>
                  <div className="text-[11px] text-ok font-semibold mt-1">
                    Save {inr((p.mrp - p.price) * qty)}
                  </div>
                </div>
                <div className="flex flex-col items-end justify-between">
                  <Stepper n={qty} set={(n) => s.setQty(p.id, n)} />
                  <button
                    onClick={() => s.remove(p.id)}
                    aria-label="Remove item"
                    className="text-gray-400 hover:text-sale p-1 transition-colors"
                  >
                    <Trash2 size={16} strokeWidth={1.75} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {lines.length > 0 && (
          <>
            {/* COUPON INPUT */}
            <form onSubmit={handleApplyCoupon} className="mt-6 flex gap-2">
              <div className="relative flex-1">
                <Tag
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  placeholder="Enter promo code (e.g. VAALZO10)"
                  className="input !pl-10 !h-11 text-xs uppercase"
                />
              </div>
              <button
                type="submit"
                className="btn btn-outline !h-11 !px-5 !text-xs"
              >
                Apply
              </button>
            </form>
            {couponError && (
              <p className="text-xs text-sale mt-1.5">{couponError}</p>
            )}
            {appliedCoupon && (
              <div className="mt-2 text-xs text-ok flex items-center justify-between bg-ok/10 px-3 py-1.5 rounded">
                <span>
                  Coupon <b>{appliedCoupon.code}</b> applied!
                </span>
                <button
                  type="button"
                  onClick={() => setAppliedCoupon(null)}
                  className="underline text-gray-500 hover:text-navy"
                >
                  Remove
                </button>
              </div>
            )}

            {/* FINANCIAL BREAKDOWN */}
            <div className="mt-6 space-y-2.5 text-sm bg-[#F7F4EE] p-5 rounded-lg border border-[#E8E0D2]">
              <div className="flex justify-between text-gray-600">
                <span>Maximum Retail Price</span>
                <span>{inr(mrpTotal)}</span>
              </div>
              <div className="flex justify-between text-ok font-medium">
                <span>Product Discount</span>
                <span>- {inr(productDiscount)}</span>
              </div>
              {appliedCoupon && (
                <div className="flex justify-between text-ok font-medium">
                  <span>Promo Discount ({appliedCoupon.code})</span>
                  <span>- {inr(couponDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between text-gray-600">
                <span>Estimated Shipping</span>
                <span className="font-semibold text-ok">FREE</span>
              </div>
              <div className="flex justify-between text-lg font-bold pt-3 border-t border-mist text-navy">
                <span>Total Payable</span>
                <span>{inr(finalTotal)}</span>
              </div>
            </div>
            <button
              onClick={() => s.go("plp")}
              className="text-gold font-semibold text-xs tracking-[1px] uppercase mt-6 inline-flex items-center gap-1.5 hover:underline"
            >
              ← Continue Shopping
            </button>
          </>
        )}
      </section>

      {/* RIGHT COLUMN: CHECKOUT FLOW */}
      <section className="bg-white border border-[#E5DFD5] rounded-xl p-6 md:p-8 h-fit shadow-xs">
        <h2 className="font-serif text-3xl">Checkout</h2>

        {/* STEPPER HEADER */}
        <div className="flex items-center mt-6 mb-8">
          {["Delivery Address", "Payment", "Review"].map((title, k) => (
            <div
              key={title}
              className="flex items-center flex-1 last:flex-none"
            >
              <button
                type="button"
                onClick={() => {
                  if (lines.length && step > k + 1) setStep(k + 1)
                }}
                className="flex items-center gap-2 cursor-pointer"
              >
                <span
                  className={`w-7 h-7 rounded-full grid place-items-center text-xs font-bold transition-colors ${
                    step >= k + 1
                      ? "bg-gold text-white"
                      : "bg-mist text-gray-500"
                  }`}
                >
                  {k + 1}
                </span>
                <span
                  className={`text-xs ${
                    step === k + 1 ? "font-bold text-navy" : "text-gray-500"
                  } hidden sm:inline`}
                >
                  {title}
                </span>
              </button>
              {k < 2 && (
                <span
                  className={`flex-1 h-px mx-2 ${
                    step > k + 1 ? "bg-gold" : "bg-mist"
                  }`}
                />
              )}
            </div>
          ))}
        </div>

        {/* STEP 1: SHIPPING FORM */}
        {step === 1 && (
          <form
            onSubmit={(e) => {
              e.preventDefault()
              if (lines.length) setStep(2)
            }}
            className="space-y-4"
          >
            <div>
              <label className="label">Full Name</label>
              <input
                required
                className="input"
                placeholder="Enter your full name"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
              />
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="label">Email Address</label>
                <input
                  required
                  type="email"
                  className="input"
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                />
              </div>
              <div>
                <label className="label">Phone Number</label>
                <input
                  required
                  className="input"
                  placeholder="+91 98765 43210"
                  value={formData.phone}
                  onChange={(e) =>
                    setFormData({ ...formData, phone: e.target.value })
                  }
                />
              </div>
            </div>
            <div>
              <label className="label">Street Address</label>
              <input
                required
                className="input"
                placeholder="House No., Street, Area"
                value={formData.address}
                onChange={(e) =>
                  setFormData({ ...formData, address: e.target.value })
                }
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">City</label>
                <input
                  required
                  className="input"
                  placeholder="Enter city"
                  value={formData.city}
                  onChange={(e) =>
                    setFormData({ ...formData, city: e.target.value })
                  }
                />
              </div>
              <div>
                <label className="label">PIN Code</label>
                <input
                  required
                  maxLength={6}
                  className="input"
                  placeholder="6-digit PIN code"
                  value={formData.pincode}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      pincode: e.target.value.replace(/\D/g, ""),
                    })
                  }
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={!lines.length}
              className="btn btn-primary w-full mt-4 disabled:opacity-40"
            >
              Continue to Payment <ArrowRight size={16} />
            </button>
          </form>
        )}

        {/* STEP 2: PAYMENT METHOD SELECTION */}
        {step === 2 && (
          <div className="space-y-4">
            <div className="space-y-3">
              {methods.map(([title, desc, Icon, logos], k) => (
                <div
                  key={title}
                  className="border rounded-lg overflow-hidden transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setPay(k)
                      setPaymentError("")
                    }}
                    className={`w-full flex items-center gap-3.5 p-4 text-left ${
                      pay === k
                        ? "border-navy bg-navy/5 font-semibold"
                        : "border-mist hover:border-gray-300"
                    }`}
                  >
                    <span
                      className={`w-4 h-4 rounded-full border-2 grid place-items-center shrink-0 ${
                        pay === k ? "border-navy" : "border-gray-300"
                      }`}
                    >
                      {pay === k && (
                        <span className="w-2 h-2 rounded-full bg-navy" />
                      )}
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-semibold text-navy">
                        {title}
                      </div>
                      <div className="text-xs text-gray-500 truncate">
                        {desc}
                      </div>
                    </div>
                    {logos.length ? (
                      <div className="flex gap-1 shrink-0">
                        {logos.map((l) => (
                          <span
                            key={l}
                            className="text-[9px] font-bold border border-mist bg-white rounded px-1.5 py-0.5"
                          >
                            {l}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <Icon
                        size={20}
                        strokeWidth={1.5}
                        className="text-gray-400 shrink-0"
                      />
                    )}
                  </button>

                  {/* SUB-FIELDS FOR SELECTED PAYMENT */}
                  {pay === k && (
                    <div className="px-4 pb-4 pt-1 bg-navy/5 border-t border-mist/40 text-xs space-y-3">
                      {k < 3 ? (
                        <p className="text-gray-600 leading-normal">
                          BillDesk secure sample testing page will open.
                          Payment details can be entered there. VAALZO does
                          not collect your UPI ID, card number, expiry, CVV,
                          or bank details on this website.
                        </p>
                      ) : (
                        <p className="text-gray-600 leading-normal">
                          Please keep exact cash or UPI QR scanner ready at the
                          time of delivery.
                        </p>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="flex gap-3 pt-3">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="btn btn-outline !h-11 !px-4 !text-xs"
              >
                Back
              </button>
              <button
                type="button"
                onClick={() => setStep(3)}
                className="btn btn-primary !h-11 flex-1 !text-xs"
              >
                Review Order <ArrowRight size={16} />
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: ORDER REVIEW */}
        {step === 3 && (
          <div className="space-y-4">
            <div className="border border-mist rounded-lg p-4 bg-[#F7F4EE] space-y-2 text-xs">
              <div className="flex justify-between font-semibold text-navy pb-1 border-b border-mist">
                <span>Shipping to</span>
                <button
                  onClick={() => setStep(1)}
                  className="text-gold underline"
                >
                  Change
                </button>
              </div>
              <p className="font-semibold text-navy">{formData.name}</p>
              <p className="text-gray-600">
                {formData.address}, {formData.city} - {formData.pincode}
              </p>
              <p className="text-gray-500">Phone: {formData.phone}</p>
            </div>

            <div className="border border-mist rounded-lg p-4 bg-[#F7F4EE] space-y-2 text-xs">
              <div className="flex justify-between font-semibold text-navy pb-1 border-b border-mist">
                <span>Payment Method</span>
                <button
                  onClick={() => setStep(2)}
                  className="text-gold underline"
                >
                  Change
                </button>
              </div>
              <p className="font-semibold text-navy">{methods[pay][0]}</p>
              <p className="text-gray-600">
                {pay === 0
                  ? "BillDesk UPI sample testing page will open"
                  : pay === 1
                    ? "BillDesk Card sample testing page will open"
                    : pay === 2
                      ? "BillDesk Net Banking sample testing page will open"
                      : "Pay upon delivery"}
              </p>
            </div>

            <div className="pt-2">
              <p className="flex items-center gap-2 text-xs text-gray-500 mb-4">
                <ShieldCheck size={16} className="text-gold shrink-0" />
                Guaranteed safe and encrypted 256-bit SSL transaction.
              </p>
              {paymentError && (
                <p className="text-xs text-sale bg-sale/10 border border-sale/20 rounded px-3 py-2 mb-3">
                  {paymentError}
                </p>
              )}
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  disabled={paymentLoading}
                  className="btn btn-outline !h-12 !px-4 !text-xs disabled:opacity-40"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={handleCheckout}
                  disabled={!lines.length || paymentLoading}
                  className="btn btn-primary !h-12 flex-1 !text-xs flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <Lock size={15} />
                  {paymentLoading
                    ? "Redirecting to BillDesk..."
                    : pay === 3
                      ? `Place Order ${inr(finalTotal)}`
                      : `Pay with BillDesk ${inr(finalTotal)}`}
                </button>
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  )
}
