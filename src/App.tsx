import { useState, useEffect } from "react"
import { Header, Footer, type View } from "./components/Chrome"
import Home from "./components/Home"
import Plp from "./components/Plp"
import Pdp from "./components/Pdp"
import Cart from "./components/Cart"
import Account from "./components/Account"
import Wishlist from "./components/Wishlist"
import {
  Product,
  PRODUCTS,
  CATEGORIES,
  Order,
  INITIAL_ORDERS,
} from "./data"
import { Check } from "lucide-react"

export type PendingProduct = Product & {
  vendorName: string
  vendorEmail: string
  submittedAt: string
}

export type Shared = {
  go: (v: View) => void
  back: () => void
  canGoBack: boolean
  cart: { id: number, qty: number }[]
  add: (id: number, qty?: number, silent?: boolean) => void
  setQty: (id: number, n: number) => void
  remove: (id: number) => void
  clear: () => void
  wishedIds: number[]
  toggleWish: (id: number) => void
  orders: Order[]
  addOrder: (o: Order) => void
  selected: number
  recent: number[]
  openProduct: (id: number) => void
  deliveryPin: string
  setDeliveryPin: (pin: string) => void
  searchQuery: string
  setSearchQuery: (q: string) => void
  activeDept: string
  setActiveDept: (d: string) => void
  products: Product[]
  addProduct: (p: Omit<Product, "id" | "rating" | "reviews">) => void
  pendingProducts: PendingProduct[]
  submitVendorProduct: (
    p: Omit<Product, "id" | "rating" | "reviews">,
    vendorName: string,
    vendorEmail: string,
  ) => void
  approveVendorProduct: (id: number) => void
  rejectVendorProduct: (id: number) => void
  updateProduct: (
    id: number,
    updates: Partial<Pick<Product, "price" | "mrp" | "badge">>,
  ) => void
  removeProduct: (id: number) => void
  categories: string[]
  addCategory: (name: string) => void
  card: (
    p: Product,
  ) => {
    open: () => void
    add: () => void
    wished: boolean
    toggleWish: () => void
  }
}

export default function App() {
  const [view, setView] = useState<View>(() =>
    window.location.pathname === "/admin.login" ||
    window.location.pathname === "/vendor.login"
      ? "account"
      : "home",
  )
  const [history, setHistory] = useState<View[]>(["home"])
  const [cart, setCart] = useState<{ id: number, qty: number }[]>([
    { id: 5, qty: 1 },
    { id: 9, qty: 1 },
  ])
  const [wish, setWish] = useState<number[]>([1, 14, 26])
  const [products, setProducts] = useState<Product[]>(() => {
    try {
      const saved = localStorage.getItem("vaalzo_custom_products")
      if (saved) {
        const custom = JSON.parse(saved) as Product[]
        custom.forEach((cp) => {
          if (!PRODUCTS.some((p) => p.id === cp.id)) {
            PRODUCTS.unshift(cp)
          }
        })
      }
      const overridesRaw = localStorage.getItem("vaalzo_product_overrides")
      if (overridesRaw) {
        const overrides = JSON.parse(overridesRaw) as Record<
          string,
          Partial<Pick<Product, "price" | "mrp" | "badge">>
        >
        PRODUCTS.forEach((p) => {
          const ov = overrides[String(p.id)]
          if (ov) Object.assign(p, ov)
        })
      }
      const removedRaw = localStorage.getItem("vaalzo_removed_products")
      if (removedRaw) {
        const removedIds = JSON.parse(removedRaw) as number[]
        for (let i = PRODUCTS.length - 1; i >= 0; i--) {
          if (removedIds.includes(PRODUCTS[i].id)) {
            PRODUCTS.splice(i, 1)
          }
        }
      }
    } catch {
      // ignore storage errors
    }
    return [...PRODUCTS]
  })
  const [categories, setCategories] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem("vaalzo_custom_categories")
      if (saved) {
        const custom = JSON.parse(saved) as string[]
        custom.forEach((c) => {
          if (!CATEGORIES.includes(c)) {
            CATEGORIES.push(c)
          }
        })
      }
      const removedRaw = localStorage.getItem("vaalzo_removed_products")
      if (removedRaw) {
        const removedIds = JSON.parse(removedRaw) as number[]
        for (let i = PRODUCTS.length - 1; i >= 0; i--) {
          if (removedIds.includes(PRODUCTS[i].id)) {
            PRODUCTS.splice(i, 1)
          }
        }
      }
    } catch {
      // ignore storage errors
    }
    return [...CATEGORIES]
  })
  const [pendingProducts, setPendingProducts] = useState<PendingProduct[]>(() => {
    try {
      const saved = localStorage.getItem("vaalzo_pending_products")
      return saved ? (JSON.parse(saved) as PendingProduct[]) : []
    } catch {
      return []
    }
  })
  const [orders, setOrders] = useState<Order[]>(INITIAL_ORDERS)
  const [toast, setToast] = useState("")
  const [paymentResult, setPaymentResult] = useState<{
    status: "success" | "failed"
    orderId: string
  } | null>(null)
  const [selected, setSelected] = useState(1)
  const [recent, setRecent] = useState<number[]>([1, 5, 9])
  const [deliveryPin, setDeliveryPin] = useState("641687")
  const [searchQuery, setSearchQuery] = useState("")
  const [activeDept, setActiveDept] = useState("For You")
  const [textTone, setTextTone] = useState<"bright" | "dark">(() => {
    return (
      localStorage.getItem("vaalzo_text_tone") as "bright" | "dark" || "dark"
    )
  })

  const handleSetTextTone = (tone: "bright" | "dark") => {
    setTextTone(tone)
    localStorage.setItem("vaalzo_text_tone", tone)
  }

  // BillDesk payment mudinjadhum backend callback verify pannitu
  // /?payment=success&orderId=... illa /?payment=failed nu inga anuppum.
  // Indha screen customer-ku kaatradhukku dhaan; real order confirm
  // backend callback verification dhaan.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const status = params.get("payment")
    const orderId = params.get("orderId")

    if (status === "success" || status === "failed") {
      setPaymentResult({ status, orderId: orderId || "" })
      if (status === "success") setCart([])
      window.history.replaceState({}, "", window.location.pathname)
    }
  }, [])

  // Synchronize with native browser back/forward buttons
  useEffect(() => {
    const handlePopState = (e: PopStateEvent) => {
      if (e.state && e.state.view) {
        setView(e.state.view)
        if (e.state.selected) setSelected(e.state.selected)
        if (e.state.activeDept) setActiveDept(e.state.activeDept)
      } else {
        setView("home")
      }
    }
    window.addEventListener("popstate", handlePopState)
    return () => window.removeEventListener("popstate", handlePopState)
  }, [])

  const go = (v: View, customSelected?: number) => {
    const sel = customSelected !== undefined ? customSelected : selected
    window.history.pushState(
      { view: v, selected: sel, activeDept },
      "",
      window.location.pathname,
    )
    setHistory((prev) => (prev[prev.length - 1] === v ? prev : [...prev, v]))
    setView(v)
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  const back = () => {
    if (history.length > 1) {
      const prev = history.slice(0, -1)
      const targetView = prev[prev.length - 1]
      setHistory(prev)
      setView(targetView)
      window.scrollTo({ top: 0, behavior: "smooth" })
    } else {
      go("home")
    }
  }

  const flash = (m: string) => {
    setToast(m)
    setTimeout(() => setToast(""), 2400)
  }

  const s: Shared = {
    go,
    back,
    canGoBack: history.length > 1,
    cart,
    add: (id, qty = 1, silent = false) => {
      setCart((c) =>
        c.some((x) => x.id === id)
          ? c.map((x) => (x.id === id ? { ...x, qty: x.qty + qty } : x))
          : [...c, { id, qty }],
      )
      if (!silent) {
        const prod = PRODUCTS.find((p) => p.id === id)
        if (prod) flash(`${prod.title} added to shopping bag`)
      }
    },
    setQty: (id, n) => {
      if (n <= 0) {
        setCart((c) => c.filter((x) => x.id !== id))
      } else {
        setCart((c) => c.map((x) => (x.id === id ? { ...x, qty: n } : x)))
      }
    },
    remove: (id) => {
      setCart((c) => c.filter((x) => x.id !== id))
      flash("Item removed from shopping bag")
    },
    clear: () => setCart([]),
    wishedIds: wish,
    toggleWish: (id) => {
      const prod = PRODUCTS.find((p) => p.id === id)
      setWish((w) => {
        if (w.includes(id)) {
          if (prod) flash(`Removed ${prod.title} from wishlist`)
          return w.filter((x) => x !== id)
        } else {
          if (prod) flash(`Added ${prod.title} to wishlist`)
          return [...w, id]
        }
      })
    },
    orders,
    addOrder: (newOrder) => {
      setOrders((prev) => [newOrder, ...prev])
    },
    selected,
    recent,
    openProduct: (id) => {
      setSelected(id)
      setRecent((r) => [id, ...r.filter((x) => x !== id)].slice(0, 10))
      go("pdp", id)
    },
    deliveryPin,
    setDeliveryPin,
    searchQuery,
    setSearchQuery,
    activeDept,
    setActiveDept,
    products,
    addProduct: (input) => {
      const newProduct: Product = {
        ...input,
        id: Date.now(),
        rating: 4.8,
        reviews: 1,
        fresh: true,
      }
      PRODUCTS.unshift(newProduct)
      setProducts([...PRODUCTS])
      try {
        const saved = localStorage.getItem("vaalzo_custom_products")
        const custom = saved ? (JSON.parse(saved) as Product[]) : []
        localStorage.setItem(
          "vaalzo_custom_products",
          JSON.stringify([newProduct, ...custom]),
        )
      } catch {
        // ignore storage errors
      }
      setToast(`${newProduct.title} added to products!`)
    },
    pendingProducts,
    submitVendorProduct: (input, vendorName, vendorEmail) => {
      const pending: PendingProduct = {
        ...input,
        id: Date.now(),
        rating: 4.8,
        reviews: 1,
        fresh: true,
        vendorName,
        vendorEmail,
        submittedAt: new Date().toLocaleDateString("en-IN"),
      }
      setPendingProducts((prev) => {
        const next = [pending, ...prev]
        try {
          localStorage.setItem("vaalzo_pending_products", JSON.stringify(next))
        } catch {
          // ignore
        }
        return next
      })
      setToast(`${pending.title} submitted for Admin approval!`)
    },
    approveVendorProduct: (id) => {
      const target = pendingProducts.find((p) => p.id === id)
      if (!target) return
      const { vendorName: _vn, vendorEmail: _ve, submittedAt: _sa, ...prod } = target
      PRODUCTS.unshift(prod)
      setProducts([...PRODUCTS])
      try {
        const saved = localStorage.getItem("vaalzo_custom_products")
        const custom = saved ? (JSON.parse(saved) as Product[]) : []
        localStorage.setItem(
          "vaalzo_custom_products",
          JSON.stringify([prod, ...custom]),
        )
      } catch {
        // ignore
      }
      setPendingProducts((prev) => {
        const next = prev.filter((p) => p.id !== id)
        try {
          localStorage.setItem("vaalzo_pending_products", JSON.stringify(next))
        } catch {
          // ignore
        }
        return next
      })
      setToast(`${prod.title} approved and published!`)
    },
    rejectVendorProduct: (id) => {
      setPendingProducts((prev) => {
        const next = prev.filter((p) => p.id !== id)
        try {
          localStorage.setItem("vaalzo_pending_products", JSON.stringify(next))
        } catch {
          // ignore
        }
        return next
      })
      setToast("Vendor product rejected.")
    },
    updateProduct: (id, updates) => {
      const target = PRODUCTS.find((p) => p.id === id)
      if (target) {
        Object.assign(target, updates)
      }
      setProducts([...PRODUCTS])
      try {
        const overridesRaw = localStorage.getItem("vaalzo_product_overrides")
        const overrides = overridesRaw
          ? (JSON.parse(overridesRaw) as Record<
              string,
              Partial<Pick<Product, "price" | "mrp" | "badge">>
            >)
          : {}
        overrides[String(id)] = {
          ...(overrides[String(id)] || {}),
          ...updates,
        }
        localStorage.setItem(
          "vaalzo_product_overrides",
          JSON.stringify(overrides),
        )
      } catch {
        // ignore storage errors
      }
      setToast("Offer & discount updated!")
    },
    removeProduct: (id) => {
      const idx = PRODUCTS.findIndex((p) => p.id === id)
      if (idx !== -1) {
        PRODUCTS.splice(idx, 1)
      }
      setProducts([...PRODUCTS])
      try {
        const saved = localStorage.getItem("vaalzo_custom_products")
        if (saved) {
          const custom = (JSON.parse(saved) as Product[]).filter(
            (p) => p.id !== id,
          )
          localStorage.setItem("vaalzo_custom_products", JSON.stringify(custom))
        }
        const removedRaw = localStorage.getItem("vaalzo_removed_products")
        const removedIds = removedRaw ? (JSON.parse(removedRaw) as number[]) : []
        if (!removedIds.includes(id)) {
          localStorage.setItem(
            "vaalzo_removed_products",
            JSON.stringify([...removedIds, id]),
          )
        }
      } catch {
        // ignore storage errors
      }
      setToast("Product removed from store.")
    },
    categories,
    addCategory: (name) => {
      const clean = name.trim()
      if (!clean) return
      if (CATEGORIES.some((c) => c.toLowerCase() === clean.toLowerCase())) {
        setToast(`Category "${clean}" already exists.`)
        return
      }
      CATEGORIES.push(clean)
      setCategories([...CATEGORIES])
      try {
        const saved = localStorage.getItem("vaalzo_custom_categories")
        const custom = saved ? (JSON.parse(saved) as string[]) : []
        localStorage.setItem(
          "vaalzo_custom_categories",
          JSON.stringify([...custom, clean]),
        )
      } catch {
        // ignore storage errors
      }
      setToast(`Category "${clean}" added!`)
    },
    card: (p) => ({
      open: () => s.openProduct(p.id),
      add: () => s.add(p.id),
      wished: wish.includes(p.id),
      toggleWish: () => s.toggleWish(p.id),
    }),
  }

  const views = {
    home: Home,
    plp: Plp,
    pdp: Pdp,
    cart: Cart,
    account: Account,
    wishlist: Wishlist,
  }

  const CurrentView = views[view] || Home
  const totalCartCount = cart.reduce((acc, item) => acc + item.qty, 0)

  return (
    <div
      className={`min-h-screen flex flex-col bg-white transition-colors duration-200 ${
        textTone === "dark"
          ? "tone-dark text-[#0b0f19]"
          : "tone-bright text-[#334155]"
      }`}
    >
      <Header
        go={go}
        cartCount={totalCartCount}
        wishCount={wish.length}
        deliveryPin={deliveryPin}
        setDeliveryPin={setDeliveryPin}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        activeDept={activeDept}
        setActiveDept={setActiveDept}
        currentView={view}
        textTone={textTone}
        setTextTone={handleSetTextTone}
        openProduct={s.openProduct}
      />

      <main className="flex-1">
        <CurrentView s={s} />
      </main>

      <Footer go={go} setActiveDept={setActiveDept} />

      {/* BILLDESK PAYMENT RESULT */}
      {paymentResult && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 px-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl bg-white px-6 py-10 text-center shadow-2xl sm:px-10">
            <div
              className={`mx-auto flex h-20 w-20 items-center justify-center rounded-full text-4xl font-bold text-white ${
                paymentResult.status === "success" ? "bg-emerald-600" : "bg-red-600"
              }`}
            >
              {paymentResult.status === "success" ? "✓" : "!"}
            </div>

            <h2 className="mt-6 text-3xl font-semibold text-neutral-900">
              {paymentResult.status === "success" ? "Payment Successful" : "Payment Failed"}
            </h2>

            <p className="mt-3 text-sm leading-6 text-neutral-600">
              {paymentResult.status === "success"
                ? "Thank you for shopping with VAALZO. Your payment has been completed successfully."
                : "Your payment was not completed or was cancelled. Please try again."}
            </p>

            {paymentResult.orderId && (
              <div className="mt-6 rounded-2xl bg-neutral-100 px-4 py-3">
                <p className="text-xs uppercase tracking-widest text-neutral-500">Order ID</p>
                <p className="mt-1 break-all font-semibold text-neutral-900">
                  #{paymentResult.orderId}
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                setPaymentResult(null)
                go(paymentResult.status === "success" ? "plp" : "cart")
              }}
              className="mt-8 w-full rounded-full bg-neutral-900 px-6 py-3.5 font-semibold text-white transition hover:bg-neutral-700"
            >
              {paymentResult.status === "success" ? "Continue Shopping" : "Try Again"}
            </button>

            <button
              type="button"
              onClick={() => {
                setPaymentResult(null)
                go("home")
              }}
              className="mt-3 w-full rounded-full border border-neutral-300 px-6 py-3.5 font-semibold text-neutral-800 transition hover:bg-neutral-100"
            >
              Back to Home
            </button>
          </div>
        </div>
      )}

      {/* TOAST NOTIFICATION */}
      <div
        className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-navy text-white text-xs sm:text-sm px-5 py-3 rounded-md shadow-2xl flex items-center gap-3 transition-all duration-300 pointer-events-none ${
          toast ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
        }`}
      >
        <span className="w-5 h-5 rounded-full bg-ok text-white grid place-items-center shrink-0">
          <Check size={13} strokeWidth={2.5} />
        </span>
        <span className="font-medium">{toast}</span>
      </div>
    </div>
  )
}
