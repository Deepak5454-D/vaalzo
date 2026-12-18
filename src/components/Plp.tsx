import { useState, useMemo, useEffect } from "react"
import {
  ChevronDown,
  Star,
  LayoutGrid,
  List,
  Check,
  X,
  Filter,
  Search,
} from "lucide-react"
import { PRODUCTS, CATEGORIES, inr, discount } from "../data"
import ProductCard from "./ProductCard"
import type { Shared } from "../App"

function Acc({
  title,
  children,
  open: defaultOpen = false,
}: {
  title: string
  children?: React.ReactNode
  open?: boolean
}) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div className="border-b border-mist py-4">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex justify-between items-center text-sm font-semibold text-navy hover:text-gold transition-colors"
      >
        <span>{title}</span>
        <ChevronDown
          size={16}
          className={`transition-transform duration-200 ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>
      <div
        className={`grid transition-all duration-300 ${
          open ? "grid-rows-[1fr] mt-3" : "grid-rows-[0fr]"
        }`}
      >
        <div className="overflow-hidden">{children}</div>
      </div>
    </div>
  )
}

const FilterCheckbox = ({
  on,
  label,
  count,
  onChange,
}: {
  on: boolean
  label: React.ReactNode
  count?: number
  onChange: () => void
}) => (
  <label className="flex items-center gap-3 py-1.5 text-sm cursor-pointer group">
    <span
      onClick={onChange}
      className={`w-[18px] h-[18px] rounded-[3px] border grid place-items-center transition-colors ${
        on ? "bg-navy border-navy" : "border-gray-300 group-hover:border-navy"
      }`}
    >
      {on && <Check size={12} className="text-white" />}
    </span>
    <span
      onClick={onChange}
      className="flex-1 flex items-center gap-1 text-gray-700 group-hover:text-navy"
    >
      {label}
    </span>
    {count !== undefined && (
      <span className="text-gray-400 text-[11px]">({count})</span>
    )}
  </label>
)

export default function Plp({ s }: { s: Shared }) {
  const [cats, setCats] = useState<string[]>([])
  const [brands, setBrands] = useState<string[]>([])
  const [minR, setMinR] = useState(0)
  const [lo, setLo] = useState(300)
  const [hi, setHi] = useState(60000)
  const [sort, setSort] = useState("Relevance")
  const [list, setList] = useState(false)
  const [q, setQ] = useState(s.searchQuery || "")
  const [minD, setMinD] = useState(0)
  const [stock, setStock] = useState(false)
  const [limit, setLimit] = useState(12)
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false)

  // Keep local search in sync with global search from header
  useEffect(() => {
    if (s.searchQuery !== undefined) {
      setQ(s.searchQuery)
    }
  }, [s.searchQuery])

  const tog = (a: string[], v: string, set: (x: string[]) => void) =>
    set(a.includes(v) ? a.filter((x) => x !== v) : [...a, v])

  const baseDepts = [
    "All",
    "Electronics",
    "Mobiles",
    "Fashion",
    "Beauty",
    "Home Appliance",
    "Furniture",
    "Books",
    "Sports & Outdoors",
  ]
  const allDepts = [
    ...baseDepts,
    ...CATEGORIES.filter(
      (c) => c !== "For You" && !baseDepts.includes(c),
    ),
  ]
  const allCategories = useMemo(
    () => [...new Set(PRODUCTS.map((x) => x.cat))],
    [],
  )
  const allBrands = useMemo(
    () => [...new Set(PRODUCTS.map((x) => x.brand))],
    [],
  )

  const res = useMemo(() => {
    let list = PRODUCTS.filter((p) => {
      if (
        s.activeDept &&
        s.activeDept !== "All" &&
        s.activeDept !== "For You"
      ) {
        if (p.dept !== s.activeDept) return false
      }
      if (
        q &&
        !(p.title + " " + p.brand + " " + p.cat + " " + (p.dept || ""))
          .toLowerCase()
          .includes(q.toLowerCase())
      ) {
        return false
      }
      if (minD > 0 && discount(p) < minD) return false
      if (cats.length && !cats.includes(p.cat)) return false
      if (brands.length && !brands.includes(p.brand)) return false
      if (minR > 0 && p.rating < minR) return false
      if (p.price < lo || p.price > hi) return false
      return true
    })

    if (sort === "Newest")
      list = [...list].sort(
        (a, b) => (b.fresh ? 1 : 0) - (a.fresh ? 1 : 0) || b.id - a.id,
      )
    else if (sort === "Price: Low to High")
      list = [...list].sort((a, b) => a.price - b.price)
    else if (sort === "Price: High to Low")
      list = [...list].sort((a, b) => b.price - a.price)
    else if (sort === "Popularity")
      list = [...list].sort((a, b) => b.reviews - a.reviews)
    else if (sort === "Relevance")
      list = [...list].sort(
        (a, b) => b.rating * b.reviews - a.rating * a.reviews,
      )

    return list
  }, [s.activeDept, q, minD, cats, brands, minR, lo, hi, sort])

  const pct = (v: number) => ((v - 300) / (60000 - 300)) * 100

  const clearAllFilters = () => {
    setCats([])
    setBrands([])
    setQ("")
    s.setSearchQuery("")
    setMinD(0)
    setStock(false)
    setMinR(0)
    setLo(300)
    setHi(60000)
    s.setActiveDept("All")
  }

  const activeFilterCount =
    cats.length +
    brands.length +
    (minR > 0 ? 1 : 0) +
    (minD > 0 ? 1 : 0) +
    (lo > 300 || hi < 60000 ? 1 : 0) +
    (s.activeDept !== "All" ? 1 : 0) +
    (q ? 1 : 0)

  const filterSidebarContent = (
    <>
      <div className="flex justify-between items-baseline pb-3 border-b border-mist">
        <h3 className="font-serif text-2xl text-navy">Filters</h3>
        {activeFilterCount > 0 && (
          <button
            onClick={clearAllFilters}
            className="text-xs text-gold font-semibold hover:underline"
          >
            Clear All ({activeFilterCount})
          </button>
        )}
      </div>

      <Acc title="Categories" open>
        <div className="max-h-60 overflow-y-auto no-sb space-y-0.5">
          {allCategories.map((c) => (
            <FilterCheckbox
              key={c}
              on={cats.includes(c)}
              label={c}
              count={PRODUCTS.filter((x) => x.cat === c).length}
              onChange={() => tog(cats, c, setCats)}
            />
          ))}
        </div>
      </Acc>

      <Acc title="Price Range" open>
        <div className="relative h-5 mt-2 mx-1">
          <div className="absolute top-1/2 h-1 w-full bg-mist rounded -translate-y-1/2" />
          <div
            className="absolute top-1/2 h-1 bg-gold rounded -translate-y-1/2"
            style={{ left: pct(lo) + "%", right: 100 - pct(hi) + "%" }}
          />
          <input
            type="range"
            className="dual"
            min={300}
            max={60000}
            step={200}
            value={lo}
            onChange={(e) => setLo(Math.min(+e.target.value, hi - 500))}
          />
          <input
            type="range"
            className="dual"
            min={300}
            max={60000}
            step={200}
            value={hi}
            onChange={(e) => setHi(Math.max(+e.target.value, lo + 500))}
          />
        </div>
        <div className="flex items-center gap-2 mt-4 text-xs font-semibold text-navy">
          <span className="p-2 border border-mist rounded flex-1 text-center bg-[#F7F4EE]">
            {inr(lo)}
          </span>
          <span className="text-gray-400">–</span>
          <span className="p-2 border border-mist rounded flex-1 text-center bg-[#F7F4EE]">
            {inr(hi)}
          </span>
        </div>
      </Acc>

      <Acc title="Discount" open>
        {[10, 20, 30].map((d) => (
          <FilterCheckbox
            key={d}
            on={minD === d}
            onChange={() => setMinD(minD === d ? 0 : d)}
            label={`${d}% off or more`}
          />
        ))}
      </Acc>

      <Acc title="Customer Rating" open>
        {[4, 3].map((r) => (
          <FilterCheckbox
            key={r}
            on={minR === r}
            onChange={() => setMinR(minR === r ? 0 : r)}
            label={
              <>
                {r} <Star size={13} className="fill-gold text-gold" /> &amp;
                above
              </>
            }
          />
        ))}
      </Acc>

      <Acc title="Brands" open>
        <div className="max-h-56 overflow-y-auto no-sb space-y-0.5">
          {allBrands.map((b) => (
            <FilterCheckbox
              key={b}
              on={brands.includes(b)}
              label={b}
              count={PRODUCTS.filter((x) => x.brand === b).length}
              onChange={() => tog(brands, b, setBrands)}
            />
          ))}
        </div>
      </Acc>
    </>
  )

  return (
    <div className="max-w-[1280px] mx-auto px-4 pt-8 pb-16 grid lg:grid-cols-[260px_1fr] gap-10">
      {/* DESKTOP SIDEBAR */}
      <aside className="hidden lg:block shrink-0">{filterSidebarContent}</aside>

      {/* MOBILE FILTER MODAL */}
      {mobileFilterOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm lg:hidden flex justify-end">
          <div className="bg-white w-[85%] max-w-sm h-full p-6 overflow-y-auto flex flex-col justify-between animate-in slide-in-from-right duration-200">
            <div>
              <div className="flex justify-between items-center pb-4 border-b border-mist mb-4">
                <span className="font-serif text-xl font-bold">Filters</span>
                <button
                  onClick={() => setMobileFilterOpen(false)}
                  className="text-gray-500 p-1"
                >
                  <X size={20} />
                </button>
              </div>
              {filterSidebarContent}
            </div>
            <div className="pt-6 border-t border-mist mt-6 flex gap-3">
              <button
                onClick={clearAllFilters}
                className="btn btn-outline flex-1 !h-11 !text-xs"
              >
                Clear
              </button>
              <button
                onClick={() => setMobileFilterOpen(false)}
                className="btn btn-primary flex-1 !h-11 !text-xs"
              >
                Show {res.length} Results
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MAIN CONTENT AREA */}
      <section>
        {/* RESULTS HEADER */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#E8E0D2]">
          <div>
            <h1 className="font-serif text-[28px] md:text-[32px] text-navy">
              {s.activeDept &&
              s.activeDept !== "All" &&
              s.activeDept !== "For You"
                ? s.activeDept
                : "All Products"}
            </h1>
            <p className="text-xs text-gray-500 mt-0.5">
              Showing {Math.min(res.length, limit)} of {res.length} products
              {q ? ` for "${q}"` : ""}
            </p>
          </div>

          <div className="flex items-center gap-4 text-xs font-medium">
            <label className="flex items-center gap-2">
              <span className="text-gray-500">Sort by:</span>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="h-10 border border-[#E2E8F0] rounded-lg px-3 outline-none font-semibold text-navy bg-white shadow-2xs focus:border-gold transition-colors"
              >
                <option>Relevance</option>
                <option>Popularity</option>
                <option>Newest</option>
                <option>Price: Low to High</option>
                <option>Price: High to Low</option>
              </select>
            </label>
            <div className="flex items-center gap-1 border border-[#E2E8F0] rounded-lg p-1 bg-white shadow-2xs">
              <button
                onClick={() => setList(false)}
                className={`p-1 rounded ${
                  !list ? "bg-navy text-white" : "text-gray-400 hover:text-navy"
                }`}
                title="Grid view"
              >
                <LayoutGrid size={16} />
              </button>
              <button
                onClick={() => setList(true)}
                className={`p-1 rounded ${
                  list ? "bg-navy text-white" : "text-gray-400 hover:text-navy"
                }`}
                title="List view"
              >
                <List size={16} />
              </button>
            </div>
          </div>
        </div>

        {/* RESULTS GRID / LIST */}
        {res.length === 0 ? (
          <div className="py-24 text-center max-w-md mx-auto">
            <h3 className="font-serif text-2xl text-navy">
              No products match your criteria
            </h3>
            <p className="text-sm text-gray-500 mt-2 mb-6">
              Try relaxing your filter parameters or search terms to view more
              results.
            </p>
            <button onClick={clearAllFilters} className="btn btn-primary">
              Clear All Filters
            </button>
          </div>
        ) : (
          <div
            className={`mt-6 grid gap-6 ${
              list
                ? "grid-cols-1 max-w-2xl"
                : "grid-cols-2 md:grid-cols-3 xl:grid-cols-4"
            }`}
          >
            {res.slice(0, limit).map((p) => (
              <ProductCard key={p.id} p={p} {...s.card(p)} />
            ))}
          </div>
        )}

        {/* PAGINATION / LOAD MORE */}
        {res.length > limit && (
          <div className="text-center mt-12">
            <button
              className="btn btn-outline"
              onClick={() => setLimit((l) => l + 12)}
            >
              Load More Products ({res.length - limit} remaining)
            </button>
          </div>
        )}
      </section>
    </div>
  )
}
