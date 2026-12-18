import { useState } from "react"
import {
  Package,
  MapPin,
  Settings,
  LogOut,
  Truck,
  CheckCircle2,
  RotateCcw,
  X,
  Plus,
  Check,
} from "lucide-react"
import { inr, type Order } from "../data"
import type { Shared } from "../App"

type Address = {
  id: number
  tag: string
  name: string
  street: string
  city: string
  state: string
  pincode: string
  phone: string
  isDefault?: boolean
}

const DEFAULT_ADDRESSES: Address[] = []

type AuthUser = {
  name: string
  email: string
  phone: string
  role: "user" | "admin" | "vendor"
}

const AUTH_STORAGE_KEY = "vaalzo_auth_user"

function loadAuthUser(): AuthUser | null {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY)
    return raw ? (JSON.parse(raw) as AuthUser) : null
  } catch {
    return null
  }
}

export default function Account({ s }: { s: Shared }) {
  const isAdminRoute = window.location.pathname === "/admin.login"
  const isVendorRoute = window.location.pathname === "/vendor.login"
  const [authUser, setAuthUser] = useState<AuthUser | null>(loadAuthUser)
  const loginMode: "user" | "admin" | "vendor" = isAdminRoute
    ? "admin"
    : isVendorRoute
      ? "vendor"
      : "user"
  const [loginForm, setLoginForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
  })
  const [loginError, setLoginError] = useState("")

  const [tab, setTab] = useState(0)
  const nav = (
    authUser?.role === "admin"
      ? [
          [Settings, "Admin Dashboard"],
          [Package, "Vendor Approvals"],
          [Package, "Vendor List"],
          [Package, "Live Products"],
          [Settings, "Profile Settings"],
        ]
      : authUser?.role === "vendor"
        ? [
            [Package, "Vendor Products"],
            [Package, "Pending Approval"],
            [Package, "Approved & Live"],
            [Settings, "Profile Settings"],
          ]
        : [
            [Package, "My Orders"],
            [MapPin, "Saved Addresses"],
            [Settings, "Profile Settings"],
          ]
  ) as ReadonlyArray<readonly [typeof Package, string]>

  const [orders, setOrders] = useState<Order[]>(s.orders)
  const [showAdminOrders, setShowAdminOrders] = useState(false)
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null)
  const [newCategoryName, setNewCategoryName] = useState("")
  const [editingOfferId, setEditingOfferId] = useState<number | null>(null)
  const [offerForm, setOfferForm] = useState({
    price: "",
    mrp: "",
    badge: "",
  })
  const [addresses, setAddresses] = useState<Address[]>(DEFAULT_ADDRESSES)
  const [productForm, setProductForm] = useState({
    title: "",
    brand: "VAALZO",
    cat: "Apparel",
    price: "",
    mrp: "",
    img: "",
    badge: "New Arrival",
  })
  const [profile, setProfile] = useState({
    name: authUser?.name || "",
    email: authUser?.email || "",
    phone: authUser?.phone || "",
    storeName: "",
    gstin: "",
    businessAddress: "",
    payoutAccount: "",
    notifyOrders: true,
    notifyOffers: false,
  })

  // Modals state
  const [trackingOrder, setTrackingOrder] = useState<Order | null>(null)
  const [returnOrder, setReturnOrder] = useState<Order | null>(null)
  const [returnReason, setReturnReason] = useState("Fit/Size issue")
  const [newAddrModal, setNewAddrModal] = useState(false)
  const [addrForm, setAddrForm] = useState({
    tag: "Home",
    name: "",
    street: "",
    city: "",
    state: "",
    pincode: "",
    phone: "",
  })
  const [toastMsg, setToastMsg] = useState("")

  const showToast = (msg: string) => {
    setToastMsg(msg)
    setTimeout(() => setToastMsg(""), 2500)
  }

  const handleReturnSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!returnOrder) return
    setOrders((prev) =>
      prev.map((o) =>
        o.id === returnOrder.id ? { ...o, status: "Processing" as const } : o,
      ),
    )
    showToast(
      `Return initiated for order ${returnOrder.id}. Courier pickup scheduled.`,
    )
    setReturnOrder(null)
  }

  const handleAddAddress = (e: React.FormEvent) => {
    e.preventDefault()
    if (
      !addrForm.name ||
      !addrForm.street ||
      !addrForm.city ||
      !addrForm.pincode
    )
      return
    const newAddr: Address = {
      id: Date.now(),
      tag: addrForm.tag,
      name: addrForm.name,
      street: addrForm.street,
      city: addrForm.city,
      state: addrForm.state || "Tamil Nadu",
      pincode: addrForm.pincode,
      phone: addrForm.phone || profile.phone,
    }
    setAddresses((prev) => [...prev, newAddr])
    setNewAddrModal(false)
    setAddrForm({
      tag: "Home",
      name: "",
      street: "",
      city: "",
      state: "",
      pincode: "",
      phone: "",
    })
    showToast("New delivery address saved.")
  }

  const handleProfileSave = (e: React.FormEvent) => {
    e.preventDefault()
    if (authUser) {
      const updated: AuthUser = {
        ...authUser,
        name: profile.name,
        email: profile.email,
        phone: profile.phone,
      }
      setAuthUser(updated)
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(updated))
    }
    showToast("Profile information successfully updated.")
  }

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault()
    setLoginError("")

    if (loginMode === "admin") {
      if (
        loginForm.email.trim().toLowerCase() !== "admin@vaalzo.com" ||
        loginForm.password !== "admin123"
      ) {
        setLoginError("Invalid admin credentials. Use admin@vaalzo.com / admin123")
        return
      }
      const adminUser: AuthUser = {
        name: loginForm.name.trim() || "Vaalzo Admin",
        email: "admin@vaalzo.com",
        phone: loginForm.phone.trim() || "+91 90000 00000",
        role: "admin",
      }
      setAuthUser(adminUser)
      setProfile((p) => ({ ...p, ...adminUser }))
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(adminUser))
      setTab(0)
      return
    }

    if (loginMode === "vendor") {
      if (
        loginForm.email.trim().toLowerCase() !== "vendor1@vaalzo.com" ||
        loginForm.password !== "vendor@1234"
      ) {
        setLoginError(
          "Invalid vendor credentials. Use vendor1@vaalzo.com / vendor@1234",
        )
        return
      }
      const vendorUser: AuthUser = {
        name: loginForm.name.trim() || "Vaalzo Vendor",
        email: "vendor1@vaalzo.com",
        phone: loginForm.phone.trim(),
        role: "vendor",
      }
      setAuthUser(vendorUser)
      setProfile((p) => ({ ...p, ...vendorUser }))
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(vendorUser))
      setTab(0)
      return
    }

    if (!loginForm.name.trim() || !loginForm.email.trim() || !loginForm.password.trim()) {
      setLoginError("Please enter your name, email, and password to continue.")
      return
    }

    const user: AuthUser = {
      name: loginForm.name.trim(),
      email: loginForm.email.trim(),
      phone: loginForm.phone.trim(),
      role: loginMode === "vendor" ? "vendor" : "user",
    }
    setAuthUser(user)
    setProfile((p) => ({ ...p, ...user }))
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user))
    setTab(0)
  }

  const handleLogout = () => {
    localStorage.removeItem(AUTH_STORAGE_KEY)
    setAuthUser(null)
    setProfile({
      name: "",
      email: "",
      phone: "",
      notifyOrders: true,
      notifyOffers: false,
    })
    setLoginForm({ name: "", email: "", phone: "", password: "" })
    setTab(0)
  }

  const showLoginScreen =
    !authUser ||
    (isAdminRoute && authUser.role !== "admin") ||
    (isVendorRoute && authUser.role !== "vendor")

  if (showLoginScreen) {
    return (
      <div className="max-w-[460px] mx-auto px-4 py-14 min-h-[70vh]">
        <div className="bg-white border border-mist rounded-xl p-7 shadow-sm">
          <h1 className="font-serif text-2xl font-bold mb-1">
            {loginMode === "admin"
              ? "Admin Portal"
              : loginMode === "vendor"
                ? "Vendor Portal"
                : "Sign In to Vaalzo"}
          </h1>
          <p className="text-xs text-gray-500 mb-5">
            {loginMode === "admin"
              ? "Sample Admin: admin@vaalzo.com / admin123"
              : loginMode === "vendor"
                ? "Vendor Login: vendor1@vaalzo.com / vendor@1234"
                : "Enter any name and email to sign in for testing."}
          </p>

          {loginError && (
            <div className="mb-4 p-3 rounded bg-red-50 border border-red-200 text-xs text-red-700">
              {loginError}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            {loginMode !== "admin" && (
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Enter your name"
                  value={loginForm.name}
                  onChange={(e) =>
                    setLoginForm((f) => ({ ...f, name: e.target.value }))
                  }
                  className="w-full h-11 px-3 border border-mist rounded text-sm focus:outline-none focus:border-navy"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">
                Email Address *
              </label>
              <input
                type="email"
                required
                placeholder={
                  loginMode === "admin" ? "admin@vaalzo.com" : "you@example.com"
                }
                value={loginForm.email}
                onChange={(e) =>
                  setLoginForm((f) => ({ ...f, email: e.target.value }))
                }
                className="w-full h-11 px-3 border border-mist rounded text-sm focus:outline-none focus:border-navy"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">
                Password *
              </label>
              <input
                type="password"
                required
                placeholder="••••••••"
                value={loginForm.password}
                onChange={(e) =>
                  setLoginForm((f) => ({ ...f, password: e.target.value }))
                }
                className="w-full h-11 px-3 border border-mist rounded text-sm focus:outline-none focus:border-navy"
              />
            </div>

            {loginMode !== "admin" && (
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">
                  Phone Number (Optional)
                </label>
                <input
                  type="tel"
                  placeholder="+91 98765 43210"
                  value={loginForm.phone}
                  onChange={(e) =>
                    setLoginForm((f) => ({ ...f, phone: e.target.value }))
                  }
                  className="w-full h-11 px-3 border border-mist rounded text-sm focus:outline-none focus:border-navy"
                />
              </div>
            )}

            <button type="submit" className="btn btn-primary w-full !h-11">
              {loginMode === "admin"
                ? "Login as Admin"
                : loginMode === "vendor"
                  ? "Login as Vendor"
                  : "Continue"}
            </button>
          </form>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-[1280px] mx-auto px-4 py-8 min-h-[70vh]">
      <div className="grid md:grid-cols-[260px_1fr] gap-10">
        <aside>
          <div className="p-5 bg-[#F7F4EE] rounded-lg border border-[#E8E0D2] mb-6">
            <div className="w-12 h-12 rounded-full bg-navy text-gold font-serif text-xl font-bold grid place-items-center mb-3">
              {profile.name.charAt(0)}
            </div>
            <div className="font-serif text-xl font-bold">{profile.name}</div>
            <div className="text-xs text-gray-500 mt-0.5">{profile.email}</div>
            <div className="mt-3 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-gold/15 text-gold text-[11px] font-semibold tracking-[0.5px]">
              {authUser.role === "admin"
                ? "★ Admin"
                : authUser.role === "vendor"
                  ? "★ Vendor"
                  : "★ Member"}
            </div>
          </div>

          <div className="flex md:flex-col gap-1 overflow-x-auto no-sb">
            {nav.map(([Icon, label], k) => (
              <button
                key={label}
                onClick={() => setTab(k)}
                className={`flex items-center gap-3 px-4 h-12 text-sm rounded whitespace-nowrap transition-colors border-l-2 ${
                  tab === k
                    ? "border-gold bg-[#F7F4EE] font-semibold text-navy"
                    : "border-transparent text-gray-600 hover:bg-mist/30 hover:text-navy"
                }`}
              >
                <Icon size={18} strokeWidth={1.5} />
                {label}
              </button>
            ))}
            <button
              onClick={handleLogout}
              className="flex items-center gap-3 px-4 h-12 text-sm rounded whitespace-nowrap transition-colors border-l-2 border-transparent text-red-600 hover:bg-red-50"
            >
              <LogOut size={18} strokeWidth={1.5} />
              Logout
            </button>
          </div>
        </aside>

        <section>
          {toastMsg && (
            <div className="mb-6 p-4 rounded bg-navy text-white text-sm flex items-center gap-3 shadow-md">
              <CheckCircle2 size={18} className="text-ok shrink-0" />
              <span>{toastMsg}</span>
            </div>
          )}

          <div className="flex items-center justify-between pb-4 mb-6 border-b border-mist">
            <h1 className="font-serif text-3xl md:text-4xl">{nav[tab][1]}</h1>
            {tab === 1 && authUser.role === "user" && (
              <button
                onClick={() => setNewAddrModal(true)}
                className="btn btn-outline !h-9 !px-3 !text-[12px] flex items-center gap-1.5"
              >
                <Plus size={14} /> Add Address
              </button>
            )}
          </div>

          {/* TAB 0: VENDOR PRODUCTS (when logged in as vendor) */}
          {tab === 0 && authUser.role === "vendor" && (
            <div className="space-y-6 max-w-2xl">
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  const priceNum = Number(productForm.price)
                  const mrpNum = Number(productForm.mrp) || priceNum
                  if (!productForm.title.trim() || priceNum <= 0) return
                  s.submitVendorProduct(
                    {
                      title: productForm.title.trim(),
                      brand: productForm.brand.trim() || authUser.name || "VAALZO",
                      cat: productForm.cat,
                      price: priceNum,
                      mrp: mrpNum,
                      img:
                        productForm.img.trim() ||
                        "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&w=800&q=80",
                      badge: productForm.badge.trim() || undefined,
                    },
                    authUser.name,
                    authUser.email,
                  )
                  setProductForm({
                    title: "",
                    brand: "VAALZO",
                    cat: "Apparel",
                    price: "",
                    mrp: "",
                    img: "",
                    badge: "New Arrival",
                  })
                  showToast("Product submitted! Waiting for Admin approval.")
                }}
                className="p-6 rounded-lg border border-mist bg-white space-y-4"
              >
                <h2 className="font-serif text-xl font-bold">
                  Submit Product for Admin Approval
                </h2>
                <p className="text-xs text-gray-500">
                  Products added here will only appear in the store after Admin
                  approval.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">
                      Product Title *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Handwoven Silk Kurta"
                      value={productForm.title}
                      onChange={(e) =>
                        setProductForm((f) => ({ ...f, title: e.target.value }))
                      }
                      className="w-full h-10 px-3 border border-mist rounded text-sm focus:outline-none focus:border-navy"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">
                      Brand
                    </label>
                    <input
                      type="text"
                      placeholder="VAALZO"
                      value={productForm.brand}
                      onChange={(e) =>
                        setProductForm((f) => ({ ...f, brand: e.target.value }))
                      }
                      className="w-full h-10 px-3 border border-mist rounded text-sm focus:outline-none focus:border-navy"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">
                      Category
                    </label>
                    <select
                      value={productForm.cat}
                      onChange={(e) =>
                        setProductForm((f) => ({ ...f, cat: e.target.value }))
                      }
                      className="w-full h-10 px-3 border border-mist rounded text-sm bg-white focus:outline-none focus:border-navy"
                    >
                      <option value="Apparel">Apparel</option>
                      <option value="Watches">Watches</option>
                      <option value="Bags">Bags</option>
                      <option value="Footwear">Footwear</option>
                      <option value="Home & Living">Home & Living</option>
                      <option value="Accessories">Accessories</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">
                      Selling Price (₹) *
                    </label>
                    <input
                      type="number"
                      required
                      min="1"
                      placeholder="2499"
                      value={productForm.price}
                      onChange={(e) =>
                        setProductForm((f) => ({ ...f, price: e.target.value }))
                      }
                      className="w-full h-10 px-3 border border-mist rounded text-sm focus:outline-none focus:border-navy"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">
                    Image URL (Optional)
                  </label>
                  <input
                    type="url"
                    placeholder="https://images.unsplash.com/..."
                    value={productForm.img}
                    onChange={(e) =>
                      setProductForm((f) => ({ ...f, img: e.target.value }))
                    }
                    className="w-full h-10 px-3 border border-mist rounded text-sm focus:outline-none focus:border-navy"
                  />
                </div>
                <button type="submit" className="btn btn-primary !h-10 !px-6">
                  <Plus size={16} /> Submit for Approval
                </button>
              </form>
            </div>
          )}

          {/* TAB 1: PENDING APPROVAL (Vendor only) */}
          {tab === 1 && authUser.role === "vendor" && (
            <div className="space-y-4 max-w-2xl">
              <div className="p-6 rounded-lg border border-mist bg-white space-y-3">
                <h3 className="font-serif text-lg font-bold">
                  Pending Approval ({s.pendingProducts.length})
                </h3>
                {s.pendingProducts.length === 0 ? (
                  <p className="text-xs text-gray-500">
                    No pending products right now.
                  </p>
                ) : (
                  s.pendingProducts.map((p) => (
                    <div
                      key={p.id}
                      className="p-3 rounded border border-mist flex items-center justify-between gap-3"
                    >
                      <div>
                        <div className="text-sm font-semibold">{p.title}</div>
                        <div className="text-xs text-gray-500">
                          {p.brand} · {p.cat} · {inr(p.price)}
                        </div>
                      </div>
                      <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 text-[11px] font-semibold">
                        Pending Admin Approval
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* TAB 2: APPROVED & LIVE (Vendor only) */}
          {tab === 2 && authUser.role === "vendor" && (
            <div className="space-y-4 max-w-2xl">
              <div className="p-6 rounded-lg border border-mist bg-white space-y-3">
                <h3 className="font-serif text-lg font-bold">
                  Approved &amp; Live Products (
                  {s.products.filter((p) => p.id > 1000000000000).length})
                </h3>
                {s.products.filter((p) => p.id > 1000000000000).length === 0 ? (
                  <p className="text-xs text-gray-500">
                    No approved products yet.
                  </p>
                ) : (
                  s.products
                    .filter((p) => p.id > 1000000000000)
                    .map((p) => (
                      <div
                        key={p.id}
                        className="p-3 rounded border border-mist flex items-center justify-between gap-3"
                      >
                        <div>
                          <div className="text-sm font-semibold">{p.title}</div>
                          <div className="text-xs text-gray-500">
                            {p.brand} · {p.cat} · {inr(p.price)}
                          </div>
                        </div>
                        <span className="px-2.5 py-1 rounded-full bg-green-100 text-green-800 text-[11px] font-semibold">
                          Approved &amp; Live
                        </span>
                      </div>
                    ))
                )}
              </div>
            </div>
          )}

          {/* TAB 0: ORDERS (Customer only) */}
          {tab === 0 && authUser.role === "user" && (
            <div className="space-y-4">
              {orders.length === 0 ? (
                <div className="text-center py-16 border border-dashed border-mist rounded-lg">
                  <Package size={40} className="mx-auto text-gray-400 mb-3" />
                  <p className="text-gray-500 text-sm">No orders placed yet.</p>
                  <button
                    onClick={() => s.go("plp")}
                    className="btn btn-primary mt-4 !h-10 !text-[12px]"
                  >
                    Start Shopping
                  </button>
                </div>
              ) : (
                orders.map((o) => (
                  <div
                    key={o.id}
                    className="border border-[#E5DFD5] rounded-xl p-5 flex flex-wrap gap-5 items-center bg-white hover:border-gold/60 shadow-2xs hover:shadow-xs transition-all"
                  >
                    <img
                      src={o.img}
                      alt={o.title}
                      className="w-20 h-20 object-cover bg-mist rounded shrink-0"
                    />
                    <div className="flex-1 min-w-[200px]">
                      <div className="text-[12px] text-gray-500 font-medium">
                        Order #{o.id} · {o.date}
                      </div>
                      <div className="text-[15px] font-semibold text-navy mt-1 line-clamp-1">
                        {o.title}
                      </div>
                      <div className="font-bold text-navy mt-1.5">
                        {inr(o.price)}
                      </div>
                    </div>
                    <div className="flex flex-col sm:items-end gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 text-[11px] font-bold px-3 py-1 rounded-full ${
                          o.status === "Delivered"
                            ? "bg-ok/10 text-ok"
                            : "bg-gold/15 text-[#9a762c]"
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            o.status === "Delivered" ? "bg-ok" : "bg-gold"
                          }`}
                        />
                        {o.status}
                      </span>
                      <div className="flex gap-2 mt-1">
                        <button
                          onClick={() => setTrackingOrder(o)}
                          className="btn btn-outline !h-8 !px-3 !text-[11px]"
                        >
                          Track Order
                        </button>
                        {o.status === "Delivered" && (
                          <button
                            onClick={() => setReturnOrder(o)}
                            className="btn btn-outline !h-8 !px-3 !text-[11px] hover:text-sale"
                          >
                            Return
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* TAB 1: ADDRESSES (Customer only) */}
          {tab === 1 && authUser.role === "user" && (
            <div className="grid md:grid-cols-2 gap-5">
              {addresses.map((addr) => (
                <div
                  key={addr.id}
                  className="border border-mist rounded-lg p-5 bg-white relative flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs uppercase tracking-[1px] font-bold px-2 py-0.5 rounded bg-[#F7F4EE] text-navy border border-mist">
                        {addr.tag}
                      </span>
                      {addr.isDefault && (
                        <span className="text-[11px] text-gold font-semibold flex items-center gap-1">
                          <Check size={13} /> Default
                        </span>
                      )}
                    </div>
                    <h3 className="font-semibold text-sm text-navy">
                      {addr.name}
                    </h3>
                    <p className="text-sm text-gray-600 mt-2 leading-relaxed">
                      {addr.street}
                      <br />
                      {addr.city}, {addr.state} - {addr.pincode}
                    </p>
                    <p className="text-xs text-gray-500 mt-2">
                      Mobile: {addr.phone}
                    </p>
                  </div>
                  <div className="mt-5 pt-3 border-t border-mist/80 flex items-center gap-3 text-xs">
                    {!addr.isDefault && (
                      <button
                        onClick={() => {
                          setAddresses((prev) =>
                            prev.map((a) => ({
                              ...a,
                              isDefault: a.id === addr.id,
                            })),
                          )
                          showToast(`${addr.tag} set as default address.`)
                        }}
                        className="text-navy font-semibold hover:text-gold"
                      >
                        Set as Default
                      </button>
                    )}
                    <button
                      onClick={() => {
                        setAddresses((prev) =>
                          prev.filter((a) => a.id !== addr.id),
                        )
                        showToast("Address removed.")
                      }}
                      className="text-gray-400 hover:text-sale ml-auto"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* TAB 2: SETTINGS (Customer: 2, Vendor: 3, Admin: 4) */}
          {(authUser.role === "admin"
            ? tab === 4
            : authUser.role === "vendor"
              ? tab === 3
              : tab === 2) && (
            <form onSubmit={handleProfileSave} className="space-y-5 max-w-lg">
              <div>
                <label className="label">Full Name</label>
                <input
                  className="input"
                  value={profile.name}
                  onChange={(e) =>
                    setProfile({ ...profile, name: e.target.value })
                  }
                  required
                />
              </div>
              <div>
                <label className="label">Email Address</label>
                <input
                  className="input"
                  type="email"
                  value={profile.email}
                  onChange={(e) =>
                    setProfile({ ...profile, email: e.target.value })
                  }
                  required
                />
              </div>
              <div>
                <label className="label">Phone Number</label>
                <input
                  className="input"
                  value={profile.phone}
                  onChange={(e) =>
                    setProfile({ ...profile, phone: e.target.value })
                  }
                  required
                />
              </div>

              {authUser.role === "vendor" && (
                <>
                  <div>
                    <label className="label">Store / Business Name</label>
                    <input
                      className="input"
                      placeholder="e.g. Vaalzo Silks & Crafts"
                      value={profile.storeName}
                      onChange={(e) =>
                        setProfile({ ...profile, storeName: e.target.value })
                      }
                    />
                  </div>
                  <div>
                    <label className="label">GSTIN Number</label>
                    <input
                      className="input"
                      placeholder="e.g. 33AABCU9603R1ZM"
                      value={profile.gstin}
                      onChange={(e) =>
                        setProfile({ ...profile, gstin: e.target.value })
                      }
                    />
                  </div>
                  <div>
                    <label className="label">Business Address</label>
                    <input
                      className="input"
                      placeholder="Shop / Warehouse address"
                      value={profile.businessAddress}
                      onChange={(e) =>
                        setProfile({
                          ...profile,
                          businessAddress: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div>
                    <label className="label">
                      Bank Account / UPI ID (For Payouts)
                    </label>
                    <input
                      className="input"
                      placeholder="e.g. vendor@okaxis or Account No."
                      value={profile.payoutAccount}
                      onChange={(e) =>
                        setProfile({
                          ...profile,
                          payoutAccount: e.target.value,
                        })
                      }
                    />
                  </div>
                </>
              )}
              <div className="pt-2 space-y-3">
                <div className="text-xs uppercase tracking-[1px] font-semibold text-gray-500">
                  Notifications
                </div>
                <label className="flex items-center gap-3 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={profile.notifyOrders}
                    onChange={(e) =>
                      setProfile({ ...profile, notifyOrders: e.target.checked })
                    }
                    className="w-4 h-4 accent-navy"
                  />
                  <span>
                    Receive WhatsApp &amp; SMS delivery tracking alerts
                  </span>
                </label>
                <label className="flex items-center gap-3 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={profile.notifyOffers}
                    onChange={(e) =>
                      setProfile({ ...profile, notifyOffers: e.target.checked })
                    }
                    className="w-4 h-4 accent-navy"
                  />
                  <span>
                    Receive private collection previews and curated discounts
                  </span>
                </label>
              </div>
              <button type="submit" className="btn btn-primary mt-4">
                Save Profile Changes
              </button>
            </form>
          )}

          {/* TAB 0: ADMIN DASHBOARD */}
          {tab === 0 && authUser.role === "admin" && (
            <div className="space-y-6 max-w-2xl">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-lg border border-mist bg-white">
                  <div className="text-xs text-gray-500">Total Products</div>
                  <div className="font-serif text-2xl font-bold mt-1">
                    {s.products.length}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAdminOrders((v) => !v)}
                  className="p-4 rounded-lg border border-mist bg-white text-left hover:border-navy transition-colors cursor-pointer"
                >
                  <div className="text-xs text-gray-500 flex items-center justify-between">
                    <span>Total Orders</span>
                    <span className="text-[11px] text-navy font-semibold">
                      {showAdminOrders ? "Hide" : "View"}
                    </span>
                  </div>
                  <div className="font-serif text-2xl font-bold mt-1">
                    {orders.length}
                  </div>
                </button>
                <div className="p-4 rounded-lg border border-mist bg-white">
                  <div className="text-xs text-gray-500">Total Revenue</div>
                  <div className="font-serif text-2xl font-bold mt-1">
                    {inr(orders.reduce((sum, o) => sum + o.price, 0))}
                  </div>
                </div>
              </div>

              {showAdminOrders && (
                <div className="p-6 rounded-lg border border-navy/30 bg-white space-y-4 shadow-sm">
                  <div className="flex items-center justify-between">
                    <h2 className="font-serif text-xl font-bold">
                      Order Details &amp; Processing State
                    </h2>
                    <button
                      type="button"
                      onClick={() => setShowAdminOrders(false)}
                      className="text-xs text-gray-500 hover:text-navy"
                    >
                      Close
                    </button>
                  </div>

                  {orders.length === 0 ? (
                    <p className="text-xs text-gray-500">No orders found.</p>
                  ) : (
                    <div className="space-y-3">
                      {orders.map((o) => {
                        const isExpanded = expandedOrderId === o.id
                        const addr = addresses[0]
                        return (
                          <div
                            key={o.id}
                            className="p-4 rounded-lg border border-mist space-y-3"
                          >
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedOrderId(isExpanded ? null : o.id)
                                }
                                className="text-left flex-1 cursor-pointer"
                              >
                                <div className="text-sm font-semibold text-navy hover:underline">
                                  {o.title}
                                </div>
                                <div className="text-xs text-gray-500 mt-0.5">
                                  Order #{o.id} · {o.date} · {o.itemsCount}{" "}
                                  {o.itemsCount === 1 ? "item" : "items"} ·{" "}
                                  <span className="font-semibold text-navy">
                                    {inr(o.price)}
                                  </span>{" "}
                                  ·{" "}
                                  <span className="text-navy font-medium">
                                    {isExpanded ? "Hide Details" : "View Address & Phone"}
                                  </span>
                                </div>
                              </button>
                              <div className="flex items-center gap-2">
                                <span className="text-xs text-gray-500">
                                  Status:
                                </span>
                                <select
                                  value={o.status}
                                  onChange={(e) => {
                                    const nextStatus = e.target
                                      .value as Order["status"]
                                    setOrders((prev) =>
                                      prev.map((item) =>
                                        item.id === o.id
                                          ? { ...item, status: nextStatus }
                                          : item,
                                      ),
                                    )
                                    showToast(
                                      `Order #${o.id} updated to ${nextStatus}`,
                                    )
                                  }}
                                  className="h-9 px-2.5 border border-mist rounded text-xs font-semibold bg-white focus:outline-none focus:border-navy"
                                >
                                  <option value="Processing">Processing</option>
                                  <option value="Shipped">Shipped</option>
                                  <option value="Out for Delivery">
                                    Out for Delivery
                                  </option>
                                  <option value="Delivered">Delivered</option>
                                </select>
                              </div>
                            </div>

                            {isExpanded && (
                              <div className="pt-3 border-t border-mist text-xs text-gray-600 bg-[#F7F4EE] p-3 rounded space-y-1">
                                <div>
                                  <span className="font-semibold text-navy">
                                    Customer:
                                  </span>{" "}
                                  {addr?.name || authUser.name || "Customer"}
                                </div>
                                <div>
                                  <span className="font-semibold text-navy">
                                    Phone:
                                  </span>{" "}
                                  {addr?.phone || authUser.phone || "Not provided"}
                                </div>
                                <div>
                                  <span className="font-semibold text-navy">
                                    Delivery Address:
                                  </span>{" "}
                                  {addr
                                    ? `${addr.street}, ${addr.city}, ${addr.state} - ${addr.pincode}`
                                    : "No saved address for this order"}
                                </div>
                              </div>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  )}
                </div>
              )}

              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  const priceNum = Number(productForm.price)
                  const mrpNum = Number(productForm.mrp) || priceNum
                  if (!productForm.title.trim() || priceNum <= 0) return
                  s.addProduct({
                    title: productForm.title.trim(),
                    brand: productForm.brand.trim() || "VAALZO",
                    cat: productForm.cat,
                    price: priceNum,
                    mrp: mrpNum,
                    img:
                      productForm.img.trim() ||
                      "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&w=800&q=80",
                    badge: productForm.badge.trim() || undefined,
                  })
                  setProductForm({
                    title: "",
                    brand: "VAALZO",
                    cat: "Apparel",
                    price: "",
                    mrp: "",
                    img: "",
                    badge: "New Arrival",
                  })
                  showToast("Product added! It is now live in All Products.")
                }}
                className="p-6 rounded-lg border border-mist bg-white space-y-4"
              >
                <div className="flex items-center justify-between">
                  <h2 className="font-serif text-xl font-bold">
                    Add New Product
                  </h2>
                  <button
                    type="button"
                    onClick={() => s.go("plp")}
                    className="text-xs font-semibold text-navy underline"
                  >
                    View All Products →
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">
                      Product Title *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Handwoven Silk Kurta"
                      value={productForm.title}
                      onChange={(e) =>
                        setProductForm((f) => ({ ...f, title: e.target.value }))
                      }
                      className="w-full h-10 px-3 border border-mist rounded text-sm focus:outline-none focus:border-navy"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">
                      Brand
                    </label>
                    <input
                      type="text"
                      placeholder="VAALZO"
                      value={productForm.brand}
                      onChange={(e) =>
                        setProductForm((f) => ({ ...f, brand: e.target.value }))
                      }
                      className="w-full h-10 px-3 border border-mist rounded text-sm focus:outline-none focus:border-navy"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">
                      Category
                    </label>
                    <select
                      value={productForm.cat}
                      onChange={(e) =>
                        setProductForm((f) => ({ ...f, cat: e.target.value }))
                      }
                      className="w-full h-10 px-3 border border-mist rounded text-sm bg-white focus:outline-none focus:border-navy"
                    >
                      <option value="Apparel">Apparel</option>
                      <option value="Watches">Watches</option>
                      <option value="Bags">Bags</option>
                      <option value="Footwear">Footwear</option>
                      <option value="Home & Living">Home & Living</option>
                      <option value="Accessories">Accessories</option>
                      {s.categories
                        .filter(
                          (c) =>
                            c !== "For You" &&
                            ![
                              "Apparel",
                              "Watches",
                              "Bags",
                              "Footwear",
                              "Home & Living",
                              "Accessories",
                            ].includes(c),
                        )
                        .map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">
                      Badge (Optional)
                    </label>
                    <input
                      type="text"
                      placeholder="New Arrival"
                      value={productForm.badge}
                      onChange={(e) =>
                        setProductForm((f) => ({ ...f, badge: e.target.value }))
                      }
                      className="w-full h-10 px-3 border border-mist rounded text-sm focus:outline-none focus:border-navy"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">
                      Selling Price (₹) *
                    </label>
                    <input
                      type="number"
                      required
                      min="1"
                      placeholder="2499"
                      value={productForm.price}
                      onChange={(e) =>
                        setProductForm((f) => ({ ...f, price: e.target.value }))
                      }
                      className="w-full h-10 px-3 border border-mist rounded text-sm focus:outline-none focus:border-navy"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">
                      MRP (₹)
                    </label>
                    <input
                      type="number"
                      min="1"
                      placeholder="3499"
                      value={productForm.mrp}
                      onChange={(e) =>
                        setProductForm((f) => ({ ...f, mrp: e.target.value }))
                      }
                      className="w-full h-10 px-3 border border-mist rounded text-sm focus:outline-none focus:border-navy"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">
                    Image URL (Optional)
                  </label>
                  <input
                    type="url"
                    placeholder="https://images.unsplash.com/..."
                    value={productForm.img}
                    onChange={(e) =>
                      setProductForm((f) => ({ ...f, img: e.target.value }))
                    }
                    className="w-full h-10 px-3 border border-mist rounded text-sm focus:outline-none focus:border-navy"
                  />
                </div>

                <button type="submit" className="btn btn-primary !h-10 !px-6">
                  <Plus size={16} /> Add Product
                </button>
              </form>

              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  if (!newCategoryName.trim()) return
                  s.addCategory(newCategoryName)
                  setNewCategoryName("")
                }}
                className="p-6 rounded-lg border border-mist bg-white space-y-4"
              >
                <h2 className="font-serif text-xl font-bold">
                  Add New Category
                </h2>
                <div className="flex flex-col sm:flex-row gap-3">
                  <input
                    type="text"
                    required
                    placeholder="e.g. Jewellery, Perfumes, Kids"
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                    className="flex-1 h-10 px-3 border border-mist rounded text-sm focus:outline-none focus:border-navy"
                  />
                  <button type="submit" className="btn btn-primary !h-10 !px-6">
                    <Plus size={16} /> Add Category
                  </button>
                </div>
              </form>

              <div className="p-6 rounded-lg border border-mist bg-white space-y-4">
                <h2 className="font-serif text-xl font-bold">
                  Offers &amp; Discounts (Existing Products)
                </h2>
                <p className="text-xs text-gray-500">
                  Click any product below to set an offer price, MRP, or
                  discount badge.
                </p>
                <div className="max-h-72 overflow-y-auto space-y-2 pr-1">
                  {s.products.map((p) => {
                    const isEditing = editingOfferId === p.id
                    return (
                      <div
                        key={p.id}
                        className="p-3 rounded-lg border border-mist space-y-3"
                      >
                        <button
                          type="button"
                          onClick={() => {
                            if (isEditing) {
                              setEditingOfferId(null)
                            } else {
                              setEditingOfferId(p.id)
                              setOfferForm({
                                price: String(p.price),
                                mrp: String(p.mrp),
                                badge: p.badge || "",
                              })
                            }
                          }}
                          className="w-full flex items-center justify-between text-left cursor-pointer"
                        >
                          <div>
                            <div className="text-sm font-semibold text-navy">
                              {p.title}
                            </div>
                            <div className="text-xs text-gray-500">
                              {p.brand} · {p.cat} · {inr(p.price)}{" "}
                              <span className="line-through">
                                {inr(p.mrp)}
                              </span>
                              {p.badge && (
                                <span className="ml-2 px-2 py-0.5 rounded-full bg-gold/15 text-gold text-[10px] font-semibold">
                                  {p.badge}
                                </span>
                              )}
                            </div>
                          </div>
                          <span className="text-xs font-semibold text-navy">
                            {isEditing ? "Close" : "Edit Offer"}
                          </span>
                        </button>

                        {isEditing && (
                          <form
                            onSubmit={(e) => {
                              e.preventDefault()
                              const nextPrice = Number(offerForm.price)
                              const nextMrp = Number(offerForm.mrp) || nextPrice
                              if (nextPrice <= 0) return
                              s.updateProduct(p.id, {
                                price: nextPrice,
                                mrp: nextMrp,
                                badge: offerForm.badge.trim() || undefined,
                              })
                              setEditingOfferId(null)
                            }}
                            className="pt-3 border-t border-mist grid grid-cols-1 sm:grid-cols-3 gap-3"
                          >
                            <div>
                              <label className="block text-[11px] font-semibold text-gray-600 mb-1">
                                Offer Price (₹)
                              </label>
                              <input
                                type="number"
                                required
                                min="1"
                                value={offerForm.price}
                                onChange={(e) =>
                                  setOfferForm((f) => ({
                                    ...f,
                                    price: e.target.value,
                                  }))
                                }
                                className="w-full h-9 px-2.5 border border-mist rounded text-xs"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-semibold text-gray-600 mb-1">
                                MRP (₹)
                              </label>
                              <input
                                type="number"
                                min="1"
                                value={offerForm.mrp}
                                onChange={(e) =>
                                  setOfferForm((f) => ({
                                    ...f,
                                    mrp: e.target.value,
                                  }))
                                }
                                className="w-full h-9 px-2.5 border border-mist rounded text-xs"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-semibold text-gray-600 mb-1">
                                Offer Badge
                              </label>
                              <input
                                type="text"
                                placeholder="e.g. 25% OFF"
                                value={offerForm.badge}
                                onChange={(e) =>
                                  setOfferForm((f) => ({
                                    ...f,
                                    badge: e.target.value,
                                  }))
                                }
                                className="w-full h-9 px-2.5 border border-mist rounded text-xs"
                              />
                            </div>
                            <div className="sm:col-span-3">
                              <button
                                type="submit"
                                className="btn btn-primary !h-9 !px-4 !text-xs"
                              >
                                Save Offer
                              </button>
                            </div>
                          </form>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
          )}

          {/* TAB 1: VENDOR APPROVALS (Admin only) */}
          {tab === 1 && authUser.role === "admin" && (
            <div className="space-y-4 max-w-2xl">
              <div className="p-6 rounded-lg border border-amber-300 bg-amber-50/40 space-y-4">
                <h2 className="font-serif text-xl font-bold">
                  Vendor Product Approvals ({s.pendingProducts.length})
                </h2>
                {s.pendingProducts.length === 0 ? (
                  <p className="text-xs text-gray-500">
                    No pending vendor products right now.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {s.pendingProducts.map((p) => (
                      <div
                        key={p.id}
                        className="p-4 rounded-lg border border-mist bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div>
                          <div className="text-sm font-semibold text-navy">
                            {p.title}
                          </div>
                          <div className="text-xs text-gray-500 mt-0.5">
                            {p.brand} · {p.cat} · {inr(p.price)} · By{" "}
                            <span className="font-semibold">
                              {p.vendorName}
                            </span>{" "}
                            ({p.vendorEmail})
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              s.approveVendorProduct(p.id)
                              showToast(`${p.title} approved and published!`)
                            }}
                            className="px-3 py-1.5 rounded bg-green-600 text-white text-xs font-semibold hover:bg-green-700"
                          >
                            Approve
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              s.rejectVendorProduct(p.id)
                              showToast(`${p.title} removed.`)
                            }}
                            className="px-3 py-1.5 rounded bg-red-600 text-white text-xs font-semibold hover:bg-red-700"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: VENDOR LIST (Admin only) */}
          {tab === 2 && authUser.role === "admin" && (
            <div className="space-y-4 max-w-2xl">
              <div className="p-6 rounded-lg border border-mist bg-white space-y-4">
                <h2 className="font-serif text-xl font-bold">
                  Registered Vendors
                </h2>
                <div className="space-y-3">
                  <div className="p-4 rounded-lg border border-mist flex items-center justify-between gap-3">
                    <div>
                      <div className="text-sm font-semibold text-navy">
                        Vaalzo Vendor
                      </div>
                      <div className="text-xs text-gray-500 mt-0.5">
                        vendor1@vaalzo.com · Pending Products:{" "}
                        {
                          s.pendingProducts.filter(
                            (p) => p.vendorEmail === "vendor1@vaalzo.com",
                          ).length
                        }
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-green-100 text-green-800 text-[11px] font-semibold">
                      Active
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
          {/* TAB 3: LIVE PRODUCTS (Admin only) */}
          {tab === 3 && authUser.role === "admin" && (
            <div className="space-y-4 max-w-3xl">
              <div className="p-6 rounded-lg border border-mist bg-white space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-serif text-xl font-bold">
                    Live Products ({s.products.length})
                  </h2>
                  <button
                    type="button"
                    onClick={() => s.go("plp")}
                    className="text-xs font-semibold text-navy underline"
                  >
                    View in Store →
                  </button>
                </div>
                <div className="max-h-[520px] overflow-y-auto space-y-2.5 pr-1">
                  {s.products.map((p) => (
                    <div
                      key={p.id}
                      className="p-3 rounded-lg border border-mist flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={p.img}
                          alt={p.title}
                          className="w-12 h-12 rounded object-cover border border-mist shrink-0"
                        />
                        <div>
                          <div className="text-sm font-semibold text-navy">
                            {p.title}
                          </div>
                          <div className="text-xs text-gray-500">
                            {p.brand} · {p.cat} · {inr(p.price)}{" "}
                            <span className="line-through">{inr(p.mrp)}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="px-2.5 py-1 rounded-full bg-green-100 text-green-800 text-[11px] font-semibold">
                          Live
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            s.removeProduct(p.id)
                            showToast(`${p.title} removed from live store.`)
                          }}
                          className="px-2.5 py-1 rounded bg-red-600 text-white text-[11px] font-semibold hover:bg-red-700"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </section>
      </div>

      {/* TRACKING MODAL */}
      {trackingOrder && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm grid place-items-center p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full p-6 relative animate-in fade-in zoom-in-95 duration-200">
            <button
              onClick={() => setTrackingOrder(null)}
              className="absolute top-4 right-4 text-gray-400 hover:text-navy"
            >
              <X size={20} />
            </button>
            <div className="flex items-center gap-2 text-gold font-semibold text-xs tracking-[1.5px] uppercase">
              <Truck size={16} /> Live Shipment Tracking
            </div>
            <h2 className="font-serif text-2xl mt-2">{trackingOrder.title}</h2>
            <div className="text-xs text-gray-500 mt-1">
              Order #{trackingOrder.id} · Carrier: BlueDart Express (AWB:
              984729103)
            </div>

            <div className="mt-8 space-y-6 relative before:absolute before:left-3 before:top-2 before:bottom-2 before:w-0.5 before:bg-mist">
              {[
                {
                  title: "Order Confirmed",
                  time: "12 Oct, 10:30 AM",
                  done: true,
                  desc: "Payment verified and inventory allocated",
                },
                {
                  title: "Packed & Dispatched",
                  time: "12 Oct, 04:15 PM",
                  done: true,
                  desc: "Dispatched from VAALZO Fulfillment Center, Bengaluru",
                },
                {
                  title: "In Transit",
                  time: "13 Oct, 08:00 AM",
                  done: true,
                  desc: "Reached Sorting Hub, Tiruppur",
                },
                {
                  title:
                    trackingOrder.status === "Delivered"
                      ? "Delivered"
                      : "Out for Delivery",
                  time:
                    trackingOrder.status === "Delivered"
                      ? "13 Oct, 02:40 PM"
                      : "Expected today by 8:00 PM",
                  done: trackingOrder.status === "Delivered",
                  current: trackingOrder.status !== "Delivered",
                  desc:
                    trackingOrder.status === "Delivered"
                      ? "Handed directly to recipient"
                      : "Assigned to courier partner",
                },
              ].map((step, idx) => (
                <div key={idx} className="relative flex items-start gap-4 pl-8">
                  <div
                    className={`absolute left-1.5 -translate-x-1/2 w-4 h-4 rounded-full border-2 border-white ${
                      step.done
                        ? "bg-ok ring-2 ring-ok/20"
                        : step.current
                          ? "bg-gold ring-4 ring-gold/20"
                          : "bg-mist"
                    }`}
                  />
                  <div>
                    <div className="text-sm font-semibold text-navy">
                      {step.title}
                    </div>
                    <div className="text-[11px] text-gray-400">{step.time}</div>
                    <div className="text-xs text-gray-600 mt-0.5">
                      {step.desc}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-8 pt-4 border-t border-mist flex justify-end">
              <button
                onClick={() => setTrackingOrder(null)}
                className="btn btn-primary !h-10 !px-5 !text-[12px]"
              >
                Close Tracker
              </button>
            </div>
          </div>
        </div>
      )}

      {/* RETURN MODAL */}
      {returnOrder && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm grid place-items-center p-4">
          <form
            onSubmit={handleReturnSubmit}
            className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6 relative animate-in fade-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setReturnOrder(null)}
              className="absolute top-4 right-4 text-gray-400 hover:text-navy"
            >
              <X size={20} />
            </button>
            <div className="flex items-center gap-2 text-sale font-semibold text-xs tracking-[1px] uppercase">
              <RotateCcw size={16} /> 7-Day Hassle-Free Return
            </div>
            <h2 className="font-serif text-2xl mt-2">Request Return</h2>
            <p className="text-xs text-gray-500 mt-1">
              Item: {returnOrder.title}
            </p>

            <div className="mt-5 space-y-3">
              <label className="label">Please select reason for return</label>
              {[
                "Fit/Size issue",
                "Color/style not as expected",
                "Item damaged or defective",
                "Received incorrect product",
                "Changed mind",
              ].map((reason) => (
                <label
                  key={reason}
                  className={`flex items-center gap-3 p-3 rounded border text-sm cursor-pointer transition-colors ${
                    returnReason === reason
                      ? "border-navy bg-navy/5 font-medium"
                      : "border-mist hover:border-gray-300"
                  }`}
                >
                  <input
                    type="radio"
                    name="returnReason"
                    checked={returnReason === reason}
                    onChange={() => setReturnReason(reason)}
                    className="accent-navy"
                  />
                  <span>{reason}</span>
                </label>
              ))}
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setReturnOrder(null)}
                className="btn btn-outline !h-10 !px-4 !text-[12px]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary !h-10 !px-5 !text-[12px]"
              >
                Confirm Return
              </button>
            </div>
          </form>
        </div>
      )}

      {/* NEW ADDRESS MODAL */}
      {newAddrModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm grid place-items-center p-4">
          <form
            onSubmit={handleAddAddress}
            className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6 relative animate-in fade-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setNewAddrModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-navy"
            >
              <X size={20} />
            </button>
            <h2 className="font-serif text-2xl">Add Delivery Address</h2>
            <div className="mt-4 space-y-3">
              <div className="flex gap-2 mb-2">
                {["Home", "Office", "Other"].map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setAddrForm({ ...addrForm, tag: t })}
                    className={`px-4 py-1.5 rounded-full text-xs font-semibold border ${
                      addrForm.tag === t
                        ? "bg-navy text-white border-navy"
                        : "border-mist text-gray-600"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
              <div>
                <label className="label">Contact Name</label>
                <input
                  required
                  className="input !h-10 text-sm"
                  placeholder="e.g. Santhosh Kumar"
                  value={addrForm.name}
                  onChange={(e) =>
                    setAddrForm({ ...addrForm, name: e.target.value })
                  }
                />
              </div>
              <div>
                <label className="label">Flat / House / Street Details</label>
                <input
                  required
                  className="input !h-10 text-sm"
                  placeholder="House no, Street name, Area"
                  value={addrForm.street}
                  onChange={(e) =>
                    setAddrForm({ ...addrForm, street: e.target.value })
                  }
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">City</label>
                  <input
                    required
                    className="input !h-10 text-sm"
                    placeholder="City"
                    value={addrForm.city}
                    onChange={(e) =>
                      setAddrForm({ ...addrForm, city: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className="label">PIN Code</label>
                  <input
                    required
                    maxLength={6}
                    className="input !h-10 text-sm"
                    placeholder="6-digit PIN"
                    value={addrForm.pincode}
                    onChange={(e) =>
                      setAddrForm({
                        ...addrForm,
                        pincode: e.target.value.replace(/\D/g, ""),
                      })
                    }
                  />
                </div>
              </div>
              <div>
                <label className="label">Phone Number</label>
                <input
                  className="input !h-10 text-sm"
                  placeholder="+91..."
                  value={addrForm.phone}
                  onChange={(e) =>
                    setAddrForm({ ...addrForm, phone: e.target.value })
                  }
                />
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setNewAddrModal(false)}
                className="btn btn-outline !h-10 !px-4 !text-[12px]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary !h-10 !px-5 !text-[12px]"
              >
                Save Address
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
