import { useEffect, useMemo, useRef, useState } from "react"
import {
  MapPin,
  Search,
  Heart,
  User,
  ShoppingBag,
  ChevronRight,
  ChevronLeft,
  Shirt,
  Smartphone,
  Headphones,
  Sparkles,
  Home,
  Refrigerator,
  Baby,
  ShoppingBasket,
  Car,
  Dumbbell,
  Armchair,
  BookOpen,
  Bike,
  Gem,
  Mail,
  Phone,
  AtSign,
  Send,
  Globe,
  Play,
  Menu,
  X,
  Check,
  HelpCircle,
  TrendingUp,
  Clock,
  ArrowRight,
  CornerDownLeft,
} from "lucide-react"
import { CATEGORIES, MEGA, PRODUCTS, inr, type Product } from "../data"

export type View = "home" | "plp" | "pdp" | "cart" | "account" | "wishlist"

const ICONS = [
  Sparkles,
  Shirt,
  Smartphone,
  Headphones,
  Gem,
  Home,
  Refrigerator,
  Baby,
  ShoppingBasket,
  Car,
  Dumbbell,
  Armchair,
  BookOpen,
  Bike,
]

export const Logo = ({
  light = false,
  size = 36,
}: {
  light?: boolean
  size?: number
}) => (
  <img
    src="/vaalzo-logo.jpg"
    alt="VAALZO"
    className={`object-contain ${
      light ? "bg-white px-2 py-1 rounded-md" : "mix-blend-multiply"
    }`}
    style={{ height: size + 12, width: "auto" }}
  />
)

export function Header({
  go,
  cartCount,
  wishCount,
  deliveryPin,
  setDeliveryPin,
  searchQuery,
  setSearchQuery,
  activeDept,
  setActiveDept,
  currentView = "home",
  textTone = "dark",
  setTextTone,
  openProduct,
}: {
  go: (v: View) => void
  cartCount: number
  wishCount: number
  deliveryPin: string
  setDeliveryPin: (pin: string) => void
  searchQuery: string
  setSearchQuery: (q: string) => void
  activeDept: string
  setActiveDept: (d: string) => void
  currentView?: View
  textTone?: "bright" | "dark"
  setTextTone?: (t: "bright" | "dark") => void
  openProduct?: (id: number) => void
}) {
  const [mega, setMega] = useState<string | null>(null)
  const [q, setQ] = useState(searchQuery || "")
  const [pinInput, setPinInput] = useState(deliveryPin || "")
  const [pinOpen, setPinOpen] = useState(false)
  const [compact, setCompact] = useState(false)
  const [navHidden, setNavHidden] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [h, setH] = useState(134)
  const stack = useRef<HTMLDivElement>(null)

  const [searchFocused, setSearchFocused] = useState(false)
  const searchContainerRef = useRef<HTMLDivElement>(null)
  const searchInputRef = useRef<HTMLInputElement>(null)
  const [recentSearches, setRecentSearches] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem("vaalzo_recent_searches")
      return saved ? JSON.parse(saved) : ["Headphones", "Watches", "Mobiles"]
    } catch {
      return ["Headphones", "Watches", "Mobiles"]
    }
  })

  useEffect(() => {
    setQ(searchQuery || "")
  }, [searchQuery])

  useEffect(() => {
    let last = window.scrollY
    let ticking = false
    const update = () => {
      ticking = false
      const y = window.scrollY
      if (y <= 8) {
        setCompact(false)
      } else {
        setCompact(true)
      }
      setNavHidden(false)
      last = y
    }
    const onScroll = () => {
      if (!ticking) {
        ticking = true
        requestAnimationFrame(update)
      }
    }
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  useEffect(() => {
    const el = stack.current
    if (!el) return
    const ro = new ResizeObserver(() => setH(el.offsetHeight))
    ro.observe(el)
    setH(el.offsetHeight)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(e.target as Node)
      ) {
        setSearchFocused(false)
      }
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSearchFocused(false)
        searchInputRef.current?.blur()
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    document.addEventListener("keydown", handleKeyDown)
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
      document.removeEventListener("keydown", handleKeyDown)
    }
  }, [])

  const saveRecentSearch = (term: string) => {
    const trimmed = term.trim()
    if (!trimmed) return
    setRecentSearches((prev) => {
      const filtered = prev.filter(
        (item) => item.toLowerCase() !== trimmed.toLowerCase(),
      )
      const updated = [trimmed, ...filtered].slice(0, 5)
      try {
        localStorage.setItem("vaalzo_recent_searches", JSON.stringify(updated))
      } catch {}
      return updated
    })
  }

  const handleClearRecent = () => {
    setRecentSearches([])
    try {
      localStorage.removeItem("vaalzo_recent_searches")
    } catch {}
  }

  const handleRemoveRecentItem = (e: React.MouseEvent, item: string) => {
    e.stopPropagation()
    setRecentSearches((prev) => {
      const updated = prev.filter((x) => x !== item)
      try {
        localStorage.setItem("vaalzo_recent_searches", JSON.stringify(updated))
      } catch {}
      return updated
    })
  }

  const handleSearchSubmit = (e?: React.FormEvent, customTerm?: string) => {
    if (e) e.preventDefault()
    const term = customTerm !== undefined ? customTerm : q
    const trimmed = term.trim()
    if (trimmed) {
      saveRecentSearch(trimmed)
      setSearchQuery(trimmed)
      setQ(trimmed)
    } else {
      setSearchQuery("")
    }
    setSearchFocused(false)
    searchInputRef.current?.blur()
    go("plp")
  }

  const handleClearInput = () => {
    setQ("")
    setSearchQuery("")
    searchInputRef.current?.focus()
  }

  const handleSelectProduct = (id: number, title: string) => {
    saveRecentSearch(title)
    setSearchFocused(false)
    searchInputRef.current?.blur()
    if (openProduct) {
      openProduct(id)
    } else {
      go("pdp")
    }
  }

  const handleSelectCategory = (cat: string) => {
    saveRecentSearch(cat)
    setActiveDept(cat)
    setSearchFocused(false)
    searchInputRef.current?.blur()
    go("plp")
  }

  const matchingProducts = useMemo(() => {
    const trimmed = q.trim().toLowerCase()
    if (!trimmed) return []
    return PRODUCTS.filter((p) => {
      const haystack =
        `${p.title} ${p.brand} ${p.cat} ${p.dept || ""}`.toLowerCase()
      return haystack.includes(trimmed)
    }).slice(0, 5)
  }, [q])

  const matchingCategories = useMemo(() => {
    const trimmed = q.trim().toLowerCase()
    if (!trimmed) return []
    return CATEGORIES.filter(
      (c) => c !== "For You" && c.toLowerCase().includes(trimmed),
    ).slice(0, 4)
  }, [q])

  const trendingSearches = [
    "Sony XM5",
    "AirPods Max",
    "Presage Watch",
    "Retro Sneakers",
    "Espresso Machine",
    "Ceramic Mug",
  ]

  const scroll = (d: number) => {
    document
      .getElementById("catscroll")
      ?.scrollBy({ left: d, behavior: "smooth" })
  }

  const handlePinSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (pinInput.trim()) {
      setDeliveryPin(pinInput.trim())
    }
    setPinOpen(false)
  }

  const handleCategoryClick = (category: string) => {
    setActiveDept(category)
    setMega(null)
    setMobileMenuOpen(false)
    if (category === "For You") {
      go("home")
    } else {
      go("plp")
    }
  }

  const handleSubCategoryClick = (subcategory: string) => {
    setSearchQuery(subcategory)
    setMega(null)
    setMobileMenuOpen(false)
    go("plp")
  }

  const Act = ({ icon, label, badge, onClick }: any) => (
    <button
      onClick={onClick}
      aria-label={label}
      className="relative flex flex-col items-center gap-0.5 text-[11px] font-medium text-navy hover:text-gold transition-colors"
    >
      {icon}
      <span className="hidden sm:block leading-none">{label}</span>
      {badge ? (
        <span className="absolute -top-1 -right-2 bg-gold text-navy text-[9px] font-bold min-w-4 h-4 px-1 rounded-full grid place-items-center shadow-sm">
          {badge}
        </span>
      ) : null}
    </button>
  )

  const T =
    "transition-transform duration-200 ease-in-out motion-reduce:transition-none"

  return (
    <>
      <div style={{ height: h }} aria-hidden />
      <header className="fixed top-0 inset-x-0 z-40 bg-white">
        <div
          ref={stack}
          className={`${T} will-change-transform`}
          style={{ transform: compact ? "translateY(-30px)" : "none" }}
        >
          {/* TOP NOTIFICATION BAR */}
          <div
            className="bg-navy h-[30px] border-b border-[#D8B46A]/15 flex items-center justify-between px-4 sm:px-5 lg:px-6 text-[10px] sm:text-[11px] font-medium tracking-[0.4px] whitespace-nowrap overflow-hidden"
            aria-hidden={compact}
          >
            <span className="text-[#D8B46A] truncate flex items-center gap-2">
              <span className="w-1.5 h-1.5 rotate-45 bg-[#D8B46A] shrink-0" />
              PREMIUM FINDS. EVERYDAY EXCELLENCE.
            </span>
            <div className="flex items-center gap-3">
              <span className="text-gray-300 hidden md:inline">
                FREE COMPLIMENTARY SHIPPING ON ORDERS OVER ₹999
              </span>
              {setTextTone && (
                <div className="flex items-center bg-white/10 rounded-full p-0.5 text-[10px]">
                  <span className="text-gray-300 px-1 text-[9px] uppercase tracking-wider font-semibold hidden sm:inline">
                    Text
                  </span>
                  <button
                    type="button"
                    onClick={() => setTextTone("bright")}
                    aria-label="Slightly bright text"
                    className={`px-2 py-0.5 rounded-full font-semibold transition-all ${
                      textTone === "bright"
                        ? "bg-gold text-navy shadow-sm"
                        : "text-gray-300 hover:text-white"
                    }`}
                  >
                    ☀️ Bright
                  </button>
                  <button
                    type="button"
                    onClick={() => setTextTone("dark")}
                    aria-label="Slightly dark text"
                    className={`px-2 py-0.5 rounded-full font-semibold transition-all ${
                      textTone === "dark"
                        ? "bg-gold text-navy shadow-sm"
                        : "text-gray-300 hover:text-white"
                    }`}
                  >
                    🌙 Dark
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* MAIN HEADER */}
          <div className="relative z-20 bg-white border-b border-[#E8E0D2]">
            <div className="max-w-[1440px] mx-auto px-4 sm:px-5 lg:px-6 min-h-[64px] flex flex-wrap md:flex-nowrap items-center gap-x-4 lg:gap-x-8 gap-y-2 py-2 md:py-0">
              {/* MOBILE HAMBURGER TOGGLE */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="md:hidden p-1 text-navy hover:text-gold"
                aria-label="Toggle Navigation Menu"
              >
                {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
              </button>

              {/* BRAND LOGO */}
              <button
                onClick={() => {
                  setActiveDept("For You")
                  go("home")
                }}
                className="shrink-0 flex items-center gap-1.5"
              >
                <Logo size={26} />
                <span className="w-1.5 h-1.5 rounded-full bg-gold mt-2" />
              </button>

              {/* ENHANCED SEARCH BAR */}
              <div
                ref={searchContainerRef}
                className="order-last md:order-none w-full md:w-auto md:flex-1 relative z-30"
              >
                <form
                  className="flex h-10 bg-[#F2ECE1] hover:bg-[#EBE3D5] focus-within:bg-[#F5F0E6] border border-[#C8BDAE] hover:border-[#9E8E78] rounded-lg focus-within:border-gold focus-within:ring-2 focus-within:ring-gold/30 transition-all overflow-hidden shadow-xs items-center"
                  onSubmit={handleSearchSubmit}
                >
                  <Search
                    size={16}
                    className="self-center ml-3.5 text-navy/70 shrink-0"
                  />
                  <input
                    ref={searchInputRef}
                    value={q}
                    onFocus={() => setSearchFocused(true)}
                    onChange={(e) => {
                      setQ(e.target.value)
                      if (!searchFocused) setSearchFocused(true)
                    }}
                    className="flex-1 min-w-0 px-3 text-[13px] bg-transparent outline-none placeholder:text-navy/60 text-navy font-medium"
                    placeholder="Search premium products, brands and collections…"
                  />

                  {/* QUICK CLEAR BUTTON */}
                  {q && (
                    <button
                      type="button"
                      onClick={handleClearInput}
                      aria-label="Clear search query"
                      className="w-6 h-6 rounded-full text-navy/60 hover:text-navy hover:bg-[#DED4C3] grid place-items-center mr-1 transition-colors"
                    >
                      <X size={13} />
                    </button>
                  )}

                  {/* SUBMIT BUTTON */}
                  <button
                    type="submit"
                    aria-label="Search"
                    className="bg-gold hover:bg-[#b38f4a] active:bg-[#9e7a33] transition-colors text-navy w-11 h-full grid place-items-center shrink-0 border-l border-[#C8BDAE]"
                  >
                    <Search size={16} strokeWidth={2.25} />
                  </button>
                </form>

                {/* SEARCH SUGGESTIONS & AUTOCOMPLETE DROPDOWN */}
                {searchFocused && (
                  <div className="absolute left-0 right-0 top-full mt-2 bg-white border border-[#E5DFD5] rounded-2xl shadow-[0_20px_45px_rgba(16,24,40,0.14)] z-50 overflow-hidden text-navy animate-in fade-in slide-in-from-top-1 duration-150 max-h-[460px] overflow-y-auto">
                    {/* STATE 1: ACTIVE QUERY HAS MATCHES */}
                    {q.trim() ? (
                      <div>
                        {/* MATCHING CATEGORIES */}
                        {matchingCategories.length > 0 && (
                          <div className="px-4 py-2.5 bg-[#FAF8F5] border-b border-[#F0EBE1] flex flex-wrap items-center gap-2">
                            <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">
                              In Department:
                            </span>
                            {matchingCategories.map((cat) => (
                              <button
                                key={cat}
                                type="button"
                                onClick={() => handleSelectCategory(cat)}
                                className="px-2.5 py-1 rounded-full text-xs font-semibold bg-white text-navy hover:bg-navy hover:text-white transition-all border border-[#E8E0D2] shadow-2xs flex items-center gap-1"
                              >
                                <span>{cat}</span>
                                <ArrowRight size={11} className="text-gold" />
                              </button>
                            ))}
                          </div>
                        )}

                        {/* MATCHING PRODUCTS PREVIEW */}
                        {matchingProducts.length > 0 ? (
                          <div className="p-2">
                            <div className="px-3 py-1.5 text-[11px] font-bold text-gray-400 uppercase tracking-wider">
                              Suggested Products ({matchingProducts.length})
                            </div>
                            <div className="space-y-1">
                              {matchingProducts.map((p) => {
                                const off = Math.round(
                                  (1 - p.price / p.mrp) * 100,
                                )
                                return (
                                  <div
                                    key={p.id}
                                    onClick={() =>
                                      handleSelectProduct(p.id, p.title)
                                    }
                                    className="group flex items-center gap-3 p-2.5 rounded-xl hover:bg-[#F7F4EE] cursor-pointer transition-colors"
                                  >
                                    <div className="w-12 h-12 rounded-lg bg-[#f4f4f4] border border-[#E8E0D2] overflow-hidden shrink-0">
                                      <img
                                        src={p.img}
                                        alt={p.title}
                                        className="w-full h-full object-cover mix-blend-multiply group-hover:scale-105 transition-transform"
                                      />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                      <div className="text-[11px] text-gray-400 font-medium">
                                        {p.brand} · {p.cat}
                                      </div>
                                      <div className="text-[13px] font-semibold text-navy truncate group-hover:text-gold transition-colors">
                                        {p.title}
                                      </div>
                                    </div>
                                    <div className="text-right shrink-0">
                                      <div className="text-xs font-bold text-navy">
                                        {inr(p.price)}
                                      </div>
                                      {off > 0 && (
                                        <span className="text-[10px] font-bold text-sale bg-sale/10 px-1.5 py-0.5 rounded">
                                          -{off}%
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                )
                              })}
                            </div>
                          </div>
                        ) : (
                          /* EMPTY STATE FOR NO MATCHES */
                          <div className="p-8 text-center">
                            <Search
                              size={28}
                              className="mx-auto text-gray-300 mb-2"
                            />
                            <p className="text-sm font-semibold text-navy">
                              No products found for &ldquo;{q}&rdquo;
                            </p>
                            <p className="text-xs text-gray-500 mt-1 max-w-xs mx-auto">
                              Try checking your spelling or explore popular
                              categories below.
                            </p>
                            <div className="mt-4 flex flex-wrap justify-center gap-2">
                              {[
                                "Headphones",
                                "Watches",
                                "Mobiles",
                                "Sneakers",
                              ].map((term) => (
                                <button
                                  key={term}
                                  type="button"
                                  onClick={() =>
                                    handleSearchSubmit(undefined, term)
                                  }
                                  className="px-3 py-1 rounded-full text-xs bg-[#F7F4EE] border border-[#E8E0D2] text-navy hover:border-gold hover:text-gold transition-colors"
                                >
                                  {term}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* BOTTOM FOOTER BUTTON */}
                        <button
                          type="button"
                          onClick={() => handleSearchSubmit()}
                          className="w-full py-3 px-4 bg-[#F7F4EE] hover:bg-[#EFE9DC] text-navy font-semibold text-xs tracking-wider uppercase border-t border-[#E8E0D2] flex items-center justify-between transition-colors"
                        >
                          <span>View all results for &ldquo;{q}&rdquo;</span>
                          <ArrowRight size={14} className="text-gold" />
                        </button>
                      </div>
                    ) : (
                      /* STATE 2: EMPTY QUERY (DISCOVERY STATE) */
                      <div className="p-4 space-y-4">
                        {/* RECENT SEARCHES */}
                        {recentSearches.length > 0 && (
                          <div>
                            <div className="flex items-center justify-between text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-2.5">
                              <span className="flex items-center gap-1.5">
                                <Clock size={12} />
                                <span>Recent Searches</span>
                              </span>
                              <button
                                type="button"
                                onClick={handleClearRecent}
                                className="text-gold hover:underline normal-case text-xs font-semibold"
                              >
                                Clear all
                              </button>
                            </div>
                            <div className="flex flex-wrap gap-2">
                              {recentSearches.map((term) => (
                                <span
                                  key={term}
                                  onClick={() =>
                                    handleSearchSubmit(undefined, term)
                                  }
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-[#F7F4EE] border border-[#E8E0D2] text-navy hover:border-gold hover:bg-gold/10 cursor-pointer transition-colors shadow-2xs"
                                >
                                  <Clock size={11} className="text-gray-400" />
                                  <span>{term}</span>
                                  <button
                                    type="button"
                                    onClick={(e) =>
                                      handleRemoveRecentItem(e, term)
                                    }
                                    aria-label="Remove search history item"
                                    className="hover:text-sale ml-0.5 text-gray-400 transition-colors"
                                  >
                                    <X size={11} />
                                  </button>
                                </span>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* TRENDING SEARCHES */}
                        <div>
                          <div className="flex items-center gap-1.5 text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-2.5">
                            <TrendingUp size={12} className="text-gold" />
                            <span>Trending Now</span>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {trendingSearches.map((term) => (
                              <button
                                key={term}
                                type="button"
                                onClick={() =>
                                  handleSearchSubmit(undefined, term)
                                }
                                className="px-3 py-1.5 rounded-lg text-xs font-medium bg-mist/40 hover:bg-[#F7F4EE] hover:border-gold border border-transparent text-navy transition-all flex items-center gap-1.5"
                              >
                                <Sparkles size={11} className="text-gold" />
                                <span>{term}</span>
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* POPULAR DEPARTMENTS */}
                        <div className="pt-2 border-t border-[#F0EBE1]">
                          <div className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-2">
                            Popular Departments
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {[
                              "Electronics",
                              "Fashion",
                              "Beauty",
                              "Home",
                              "Mobiles",
                            ].map((dept) => (
                              <button
                                key={dept}
                                type="button"
                                onClick={() => handleSelectCategory(dept)}
                                className="px-3 py-1 rounded-full text-xs font-medium bg-[#F7F4EE] border border-[#E8E0D2] text-navy hover:bg-navy hover:text-white transition-all shadow-2xs"
                              >
                                {dept}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* ACTION BUTTONS */}
              <div className="flex items-center gap-4 lg:gap-6 ml-auto md:ml-0 shrink-0">
                {/* DELIVER TO PIN */}
                <div className="relative hidden lg:block">
                  <button
                    onClick={() => setPinOpen(!pinOpen)}
                    className="flex items-center gap-1.5 text-[11px] font-medium text-left text-navy hover:text-gold transition-colors"
                  >
                    <MapPin size={18} strokeWidth={1.5} />
                    <span className="leading-tight">
                      <span className="block text-gray-500 text-[10px]">
                        Deliver to
                      </span>
                      {deliveryPin ? `PIN ${deliveryPin}` : "India"}
                    </span>
                  </button>
                  {pinOpen && (
                    <form
                      onSubmit={handlePinSubmit}
                      className="absolute right-0 top-full mt-2 bg-white border border-[#E5DFD5] rounded-xl shadow-xl p-4 w-60 z-50 animate-in fade-in"
                    >
                      <div className="text-xs font-semibold mb-2">
                        Update Delivery Location
                      </div>
                      <input
                        autoFocus
                        value={pinInput}
                        maxLength={6}
                        onChange={(e) =>
                          setPinInput(
                            e.target.value.replace(/\D/g, "").slice(0, 6),
                          )
                        }
                        placeholder="Enter 6-digit PIN"
                        className="input !h-9 text-[13px]"
                      />
                      <button
                        type="submit"
                        className="btn btn-primary !h-9 !text-[11px] w-full mt-2"
                      >
                        Update PIN
                      </button>
                    </form>
                  )}
                </div>

                <Act
                  icon={<User size={20} strokeWidth={1.5} />}
                  label="Account"
                  onClick={() => go("account")}
                />
                <Act
                  icon={<Heart size={20} strokeWidth={1.5} />}
                  label="Wishlist"
                  badge={wishCount || null}
                  onClick={() => go("wishlist")}
                />
                <Act
                  icon={<ShoppingBag size={20} strokeWidth={1.5} />}
                  label="Cart"
                  badge={cartCount || null}
                  onClick={() => go("cart")}
                />
              </div>
            </div>
          </div>

          {/* CATEGORIES BAR (Always Fixed & Visible) */}
          <nav
            className="relative z-10 bg-[#F7F4EE] border-b border-[#E8E0D2] shadow-xs"
            onMouseLeave={() => setMega(null)}
          >
            <div className="max-w-[1440px] mx-auto flex items-center px-2 lg:px-4">
              <button
                onClick={() => scroll(-300)}
                aria-label="Scroll left"
                className="w-7 h-10 grid place-items-center text-gray-500 hover:text-navy xl:hidden"
              >
                <ChevronLeft size={15} />
              </button>
              <div
                id="catscroll"
                className="no-sb flex items-center overflow-x-auto flex-1 scroll-smooth"
              >
                {CATEGORIES.map((c, i) => {
                  const Icon = ICONS[i] || Sparkles
                  const isActive =
                    currentView === "home" ? c === "For You" : activeDept === c
                  return (
                    <button
                      key={c}
                      onMouseEnter={() => setMega(MEGA[c] ? c : null)}
                      onClick={() => handleCategoryClick(c)}
                      className={`relative h-10 px-3 lg:px-3.5 flex items-center gap-1.5 text-[12px] shrink-0 whitespace-nowrap transition-colors after:absolute after:left-3 after:right-3 after:bottom-0 after:h-0.5 after:transition-colors ${
                        isActive
                          ? "text-navy font-bold after:bg-gold"
                          : "text-[#344054] font-medium hover:text-navy hover:bg-[#EFE7D7] after:bg-transparent"
                      }`}
                    >
                      <Icon
                        size={14}
                        strokeWidth={1.5}
                        className={isActive ? "text-gold" : ""}
                      />
                      <span>{c}</span>
                    </button>
                  )
                })}
              </div>
              <button
                onClick={() => scroll(300)}
                aria-label="Scroll right"
                className="w-7 h-10 grid place-items-center text-gray-500 hover:text-navy xl:hidden"
              >
                <ChevronRight size={15} />
              </button>
            </div>

            {/* MEGA MENU DROPDOWN */}
            {mega && MEGA[mega] && (
              <div className="mega absolute left-0 right-0 top-full bg-white border-b border-[#E8E0D2] shadow-[0_16px_36px_rgba(16,24,40,0.12)] hidden md:block z-30">
                <div className="max-w-[1280px] mx-auto grid grid-cols-4 gap-8 p-10">
                  {MEGA[mega].map(([hd, ...items]) => (
                    <div key={hd}>
                      <h4 className="font-serif text-lg mb-3 text-navy font-semibold">
                        {hd}
                      </h4>
                      {items.map((it) => (
                        <button
                          key={it}
                          onClick={() => handleSubCategoryClick(it)}
                          className="block text-sm text-gray-600 py-1 hover:text-gold transition-colors text-left"
                        >
                          {it}
                        </button>
                      ))}
                    </div>
                  ))}
                  <div className="bg-navy text-white p-6 rounded-lg flex flex-col justify-end">
                    <span className="text-gold text-xs tracking-[2px] font-semibold">
                      SEASON HIGHLIGHT
                    </span>
                    <span className="font-serif text-2xl mt-2">
                      {mega} collection, curated for distinction.
                    </span>
                    <button
                      onClick={() => handleCategoryClick(mega)}
                      className="mt-4 text-xs font-semibold text-gold uppercase tracking-[1px] text-left hover:underline"
                    >
                      Browse full department →
                    </button>
                  </div>
                </div>
              </div>
            )}
          </nav>
        </div>
      </header>

      {/* MOBILE DRAWER */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm md:hidden flex">
          <div className="bg-white w-[85%] max-w-sm h-full p-6 overflow-y-auto flex flex-col justify-between animate-in slide-in-from-left duration-200">
            <div>
              <div className="flex justify-between items-center pb-4 border-b border-mist mb-6">
                <Logo size={24} />
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-gray-500 p-1"
                >
                  <X size={22} />
                </button>
              </div>

              <div className="text-xs uppercase tracking-[1.5px] font-bold text-gold mb-3">
                Departments
              </div>
              <div className="space-y-1">
                {CATEGORIES.map((c) => {
                  const isActive =
                    currentView === "home" ? c === "For You" : activeDept === c
                  return (
                    <button
                      key={c}
                      onClick={() => handleCategoryClick(c)}
                      className={`w-full text-left py-2.5 px-3 rounded text-sm font-medium flex items-center justify-between transition-colors ${
                        isActive
                          ? "bg-mist text-gold font-bold"
                          : "text-navy hover:bg-mist/40"
                      }`}
                    >
                      <span>{c}</span>
                      <ChevronRight
                        size={14}
                        className={isActive ? "text-gold" : "text-gray-400"}
                      />
                    </button>
                  )
                })}
              </div>

              <div className="mt-6 pt-6 border-t border-mist space-y-2">
                {setTextTone && (
                  <div className="mb-4 p-3 bg-[#F7F4EE] rounded-lg">
                    <div className="text-xs font-semibold text-navy mb-2 flex items-center justify-between">
                      <span>Text Contrast Tone</span>
                      <span className="text-[11px] text-gold font-bold uppercase tracking-wider">
                        {textTone}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-xs font-semibold">
                      <button
                        onClick={() => setTextTone("bright")}
                        className={`py-1.5 px-2 rounded text-center transition-all ${
                          textTone === "bright"
                            ? "bg-gold text-navy shadow-sm"
                            : "bg-white text-navy border border-mist"
                        }`}
                      >
                        ☀️ Bright
                      </button>
                      <button
                        onClick={() => setTextTone("dark")}
                        className={`py-1.5 px-2 rounded text-center transition-all ${
                          textTone === "dark"
                            ? "bg-gold text-navy shadow-sm"
                            : "bg-white text-navy border border-mist"
                        }`}
                      >
                        🌙 Dark
                      </button>
                    </div>
                  </div>
                )}
                <button
                  onClick={() => {
                    setMobileMenuOpen(false)
                    go("account")
                  }}
                  className="w-full text-left py-2 text-sm font-medium text-navy flex items-center gap-2.5"
                >
                  <User size={18} /> My Account
                </button>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false)
                    go("wishlist")
                  }}
                  className="w-full text-left py-2 text-sm font-medium text-navy flex items-center gap-2.5"
                >
                  <Heart size={18} /> My Wishlist ({wishCount})
                </button>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false)
                    go("cart")
                  }}
                  className="w-full text-left py-2 text-sm font-medium text-navy flex items-center gap-2.5"
                >
                  <ShoppingBag size={18} /> Shopping Bag ({cartCount})
                </button>
              </div>
            </div>

            <div className="pt-6 border-t border-mist text-xs text-gray-500">
              <p>VAALZO Premium Shopping</p>
              <p className="mt-1">care@vaalzo.com · 1800 123 4567</p>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export function Footer({
  go,
  setActiveDept,
}: {
  go: (v: View) => void
  setActiveDept: (d: string) => void
}) {
  const [newsletterEmail, setNewsletterEmail] = useState("")
  const [done, setDone] = useState(false)
  const [activeCareModal, setActiveCareModal] = useState<string | null>(null)

  const handleNewsletter = (e: React.FormEvent) => {
    e.preventDefault()
    if (newsletterEmail.trim()) {
      setDone(true)
      setNewsletterEmail("")
    }
  }

  const careContent: Record<string, {
    title: string
    content: React.ReactNode
  }> = {
    Shipping: {
      title: "Complimentary Express Shipping",
      content: (
        <div className="space-y-3 text-sm leading-relaxed text-gray-700">
          <p>
            We provide free express shipping across all major Indian pincodes on
            orders over ₹999. Standard transit duration is 2-4 business days.
          </p>
          <p>
            All shipments are insured against damage in transit and dispatched
            in sealed, tamper-evident VAALZO luxury packaging.
          </p>
        </div>
      ),
    },
    Returns: {
      title: "7-Day Return & Exchange Policy",
      content: (
        <div className="space-y-3 text-sm leading-relaxed text-gray-700">
          <p>
            Items in their original, unworn condition with tags attached are
            eligible for return or exchange within 7 days of delivery.
          </p>
          <p>
            You can initiate a return directly from the My Orders section of
            your Account. Our courier partner will arrange doorstep pickup.
          </p>
        </div>
      ),
    },
    FAQ: {
      title: "Frequently Asked Questions",
      content: (
        <div className="space-y-4 text-sm text-gray-700">
          <div>
            <b>Are all products on VAALZO genuine?</b>
            <p className="text-gray-600 mt-0.5">
              Yes, 100%. We partner directly with authorized distributors and
              manufacturers. Every product includes official manufacturer
              warranty.
            </p>
          </div>
          <div>
            <b>What payment modes are accepted?</b>
            <p className="text-gray-600 mt-0.5">
              UPI, Visa, MasterCard, RuPay, Net Banking across all Indian banks,
              and Cash on Delivery.
            </p>
          </div>
        </div>
      ),
    },
    "Size Guide": {
      title: "Footwear & Apparel Sizing Guide",
      content: (
        <div className="space-y-3 text-sm text-gray-700">
          <p>
            All footwear and apparel follow standard UK/India sizing scales. For
            relaxed or athletic fit items, we recommend ordering your usual
            true-to-fit size.
          </p>
        </div>
      ),
    },
    "Track Order": {
      title: "Live Order Tracking",
      content: (
        <div className="space-y-3 text-sm text-gray-700">
          <p>
            You can view real-time tracking updates with milestone timestamps
            anytime under your Account page.
          </p>
          <button
            onClick={() => {
              setActiveCareModal(null)
              go("account")
            }}
            className="btn btn-primary !h-9 !text-xs mt-2"
          >
            Go to My Orders
          </button>
        </div>
      ),
    },
  }

  return (
    <>
      <footer className="bg-navy text-gray-300 mt-24">
        <div className="max-w-[1280px] mx-auto px-4 py-16 grid gap-12 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <Logo light />
            <p className="font-serif italic text-gold mt-3 text-sm">
              Premium Finds. Everyday Excellence.
            </p>
            <p className="text-sm mt-6 flex items-center gap-2">
              <Mail size={15} className="text-gold shrink-0" /> care@vaalzo.com
            </p>
            <p className="text-sm mt-2 flex items-center gap-2">
              <Phone size={15} className="text-gold shrink-0" /> +91 1800 123
              4567
            </p>
          </div>

          <div>
            <h5 className="text-white text-[13px] font-semibold tracking-[1.5px] uppercase mb-5">
              Shop
            </h5>
            {["Electronics", "Fashion", "Home", "Beauty", "Mobiles"].map(
              (dept) => (
                <button
                  key={dept}
                  onClick={() => {
                    setActiveDept(dept)
                    go("plp")
                  }}
                  className="block text-sm text-gray-400 py-1.5 hover:text-gold transition-colors text-left"
                >
                  {dept}
                </button>
              ),
            )}
          </div>

          <div>
            <h5 className="text-white text-[13px] font-semibold tracking-[1.5px] uppercase mb-5">
              Customer Care
            </h5>
            {["Shipping", "Returns", "FAQ", "Size Guide", "Track Order"].map(
              (item) => (
                <button
                  key={item}
                  onClick={() => setActiveCareModal(item)}
                  className="block text-sm text-gray-400 py-1.5 hover:text-gold transition-colors text-left"
                >
                  {item}
                </button>
              ),
            )}
          </div>

          <div>
            <h5 className="text-white text-[13px] font-semibold tracking-[1.5px] uppercase mb-5">
              Newsletter
            </h5>
            <p className="text-sm text-gray-400 mb-4">
              Early access to private collection releases, seasonal edits, and
              special promotions.
            </p>
            {done ? (
              <p className="text-gold text-sm flex items-center gap-2">
                <Check size={16} /> Thank you — you have been subscribed.
              </p>
            ) : (
              <form onSubmit={handleNewsletter} className="flex gap-2">
                <input
                  required
                  type="email"
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="Your email address"
                  className="flex-1 min-w-0 h-12 rounded px-3 text-sm bg-white/10 border border-white/20 text-white placeholder:text-gray-500 outline-none focus:border-gold"
                />
                <button
                  type="submit"
                  className="btn btn-gold !px-4 !tracking-[1px]"
                >
                  Join
                </button>
              </form>
            )}
          </div>
        </div>

        <div className="border-t border-white/10">
          <div className="max-w-[1280px] mx-auto px-4 py-6 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-gray-400">
            <div className="flex gap-3">
              {[AtSign, Send, Globe].map((Icon, idx) => (
                <span
                  key={idx}
                  className="w-9 h-9 rounded-full border border-white/25 grid place-items-center hover:border-gold hover:text-gold transition-colors cursor-pointer"
                >
                  <Icon size={15} />
                </span>
              ))}
            </div>
            <span>
              © 2026 VAALZO Retail Private Limited. All rights reserved.
            </span>
          </div>
        </div>
      </footer>

      {/* CUSTOMER CARE MODAL */}
      {activeCareModal && careContent[activeCareModal] && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm grid place-items-center p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full p-6 relative animate-in fade-in zoom-in-95 duration-200 text-navy">
            <button
              onClick={() => setActiveCareModal(null)}
              className="absolute top-4 right-4 text-gray-400 hover:text-navy"
            >
              <X size={20} />
            </button>
            <div className="flex items-center gap-2 text-gold font-semibold text-xs tracking-[1px] uppercase mb-1">
              <HelpCircle size={15} /> Customer Support
            </div>
            <h2 className="font-serif text-2xl mb-4">
              {careContent[activeCareModal].title}
            </h2>
            {careContent[activeCareModal].content}
            <div className="mt-6 pt-4 border-t border-mist flex justify-end">
              <button
                onClick={() => setActiveCareModal(null)}
                className="btn btn-primary !h-9 !px-4 !text-xs"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
