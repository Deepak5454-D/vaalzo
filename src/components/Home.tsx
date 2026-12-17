import { useState } from "react"
import { ArrowRight, ShieldCheck, Award, Truck, RefreshCcw } from "lucide-react"
import { IMG, PRODUCTS, DEPT_IMG, CATEGORIES, inr } from "../data"
import ProductCard from "./ProductCard"
import type { Shared } from "../App"

const W = "max-w-[1360px] mx-auto px-4"
const byReviews = [...PRODUCTS].sort((a, b) => b.reviews - a.reviews)

function Head({
  kicker,
  title,
  sub,
  link,
  onLink,
  light,
}: {
  kicker?: string
  title: string
  sub?: string
  link?: string
  onLink?: () => void
  light?: boolean
}) {
  return (
    <div className="flex items-end justify-between gap-4 mb-7">
      <div>
        {kicker && (
          <div className="flex items-center gap-3 text-gold text-[11px] tracking-[2.5px] font-semibold mb-2">
            <span className="w-8 h-px bg-gold" />
            {kicker}
          </div>
        )}
        <h2
          className={`font-serif text-[28px] md:text-[34px] leading-tight ${
            light ? "text-white" : "text-navy"
          }`}
        >
          {title}
        </h2>
        {sub && (
          <p
            className={`text-sm mt-1 ${
              light ? "text-gray-300" : "text-gray-500"
            }`}
          >
            {sub}
          </p>
        )}
      </div>
      {link && (
        <button
          onClick={onLink}
          className={`text-sm font-medium whitespace-nowrap hover:underline ${
            light ? "text-gold" : "text-navy"
          }`}
        >
          {link} <span className="text-gold">→</span>
        </button>
      )}
    </div>
  )
}

const Tabs = ({
  items,
  v,
  set,
  light,
}: {
  items: string[]
  v: string
  set: (x: string) => void
  light?: boolean
}) => (
  <div className="no-sb flex gap-2 overflow-x-auto mb-6">
    {items.map((t) => (
      <button
        key={t}
        onClick={() => set(t)}
        className={`px-5 h-10 rounded-full text-[13px] font-medium whitespace-nowrap border transition-colors ${
          v === t
            ? "bg-navy text-white border-navy"
            : light
              ? "border-white/30 text-white"
              : "border-mist bg-white hover:border-navy"
        }`}
      >
        {t}
      </button>
    ))}
  </div>
)

const GRID5 = "grid grid-cols-2 md:grid-cols-4 xl:grid-cols-5 gap-4 lg:gap-5"

export default function HomeView({ s }: { s: Shared }) {
  const P = (id: number) => PRODUCTS.find((p) => p.id === id)!
  const card = (id: number, extra: object = {}) => {
    const p = P(id)
    return <ProductCard key={id} p={p} {...s.card(p)} {...extra} />
  }
  const cards = (ids: number[]) => ids.map((i) => card(i))
  const plp = (dept = "All") => {
    s.setActiveDept(dept)
    s.go("plp")
  }

  const trust = [
    [ShieldCheck, "Secure Payments", "100% safe & encrypted"],
    [Award, "Quality Products", "Curated for excellence"],
    [Truck, "Reliable Delivery", "On time, every time"],
    [RefreshCcw, "Easy Returns", "Hassle-free within 7 days"],
  ] as const

  const edit = [
    [
      "Everyday Upgrades",
      "Tech and tools that quietly improve your day.",
      IMG.lap,
      "lg:col-span-5 lg:row-span-2",
      "Electronics",
    ],
    [
      "Smart Finds Under ₹999",
      "Clever, well-made picks at easy prices.",
      IMG.m3,
      "lg:col-span-4",
      "Home",
    ],
    [
      "The Modern Lifestyle",
      "Considered pieces for living well.",
      IMG.chair,
      "lg:col-span-3",
      "Furniture",
    ],
    [
      "Small Luxuries, Big Difference",
      "Little indulgences worth the pause.",
      IMG.w2,
      "lg:col-span-3",
      "Fashion",
    ],
    [
      "Work, Travel & Beyond",
      "Bags and gear built to keep moving.",
      IMG.g1,
      "lg:col-span-4",
      "Fashion",
    ],
    [
      "Gifts Worth Giving",
      "Presents that feel as good as they look.",
      IMG.gf1,
      "lg:col-span-12",
      "Home",
    ],
  ]

  const [band, setBand] = useState("Under ₹999")
  const bands: Record<string, (p: typeof PRODUCTS[number]) => boolean> = {
    "Under ₹499": (p) => p.price <= 499,
    "Under ₹999": (p) => p.price <= 999,
    "Under ₹2,499": (p) => p.price <= 2499,
    "Premium Picks": (p) => p.price >= 10000,
  }
  const bandItems = PRODUCTS.filter(bands[band])
    .sort((a, b) => b.reviews - a.reviews)
    .slice(0, 5)

  const [daily, setDaily] = useState("Electronics")
  const dailyF: Record<string, (p: typeof PRODUCTS[number]) => boolean> = {
    Electronics: (p) => p.dept === "Electronics",
    Fashion: (p) => p.dept === "Fashion",
    Beauty: (p) => p.dept === "Beauty",
    Kitchen: (p) => p.cat === "Kitchen",
    Home: (p) => p.cat === "Lighting" || p.cat === "Gifting",
  }
  const dailyItems = PRODUCTS.filter(dailyF[daily]).slice(0, 5)

  const [shown, setShown] = useState(10)
  const more = [...PRODUCTS].reverse()
  const fresh = PRODUCTS.filter((p) => p.fresh).slice(0, 6)
  const recent = s.recent.map((id) => P(id)).filter(Boolean)

  const discoverRow = (
    <div className={GRID5}>
      <div className="col-span-2">{card(1, { feature: true })}</div>
      {cards([10, 22, 14])}
      {cards([26, 18, 41, 40, 11])}
      {cards([36, 30, 37])}
      <div className="col-span-2">{card(5, { feature: true })}</div>
    </div>
  )

  return (
    <>
      <section className="relative grid lg:grid-cols-2 min-h-[520px] bg-[#F7F4EE]">
        <div className="relative z-10 flex flex-col justify-center px-6 lg:pl-[max(40px,calc((100vw-1360px)/2+16px))] lg:pr-16 py-14">
          <span className="text-gold text-[12px] tracking-[2px] uppercase font-medium">
            The VAALZO Collection
          </span>
          <h1 className="font-serif text-[44px] sm:text-[64px] leading-[1.1] mt-5">
            Elevate Your Everyday.
          </h1>
          <p className="text-lg leading-normal mt-6 max-w-[460px]">
            Discover exceptional products, thoughtfully selected for modern
            living.
          </p>
          <div className="flex flex-wrap gap-4 mt-9">
            <button className="btn btn-primary" onClick={() => plp("All")}>
              Shop Collection <ArrowRight size={16} />
            </button>
            <button
              className="btn btn-outline"
              onClick={() =>
                document
                  .getElementById("picks")
                  ?.scrollIntoView({ behavior: "smooth" })
              }
            >
              Explore Bestsellers <ArrowRight size={16} />
            </button>
          </div>
          <p className="mt-10 flex items-center gap-3 text-sm text-gray-600">
            <span className="w-10 h-px bg-gold" /> Curated quality. Exceptional
            value.
          </p>
        </div>
        <div className="relative min-h-[340px]">
          <img
            src={IMG.hero}
            alt="Man in tailored attire in a refined interior"
            className="absolute inset-0 w-full h-full object-cover object-top"
          />
          <div className="absolute inset-0 hidden lg:block bg-gradient-to-r from-[#F7F4EE] via-transparent to-transparent w-1/3" />
        </div>
      </section>

      <section className="border-b border-[#E8E0D2] bg-white overflow-hidden">
        <div className={`${W} grid grid-cols-2 lg:grid-cols-4`}>
          {trust.map(([I, t, d], i) => (
            <div
              key={t}
              className={`group flex items-center gap-4 p-5 lg:p-7 transition-all duration-300 hover:bg-[#F7F4EE]/70 cursor-default ${
                i ? "lg:border-l border-[#E8E0D2]" : ""
              }`}
            >
              <div className="p-2.5 rounded-full bg-[#F7F4EE] transition-all duration-300 group-hover:scale-110 group-hover:bg-[#101828] group-hover:rotate-6 shadow-xs">
                <I
                  size={26}
                  strokeWidth={1.5}
                  className={`transition-colors duration-300 ${
                    i === 1
                      ? "text-gold group-hover:text-gold"
                      : "text-navy group-hover:text-white"
                  }`}
                />
              </div>
              <div className="transition-transform duration-300 group-hover:translate-x-1">
                <div className="text-sm font-bold transition-colors duration-300 group-hover:text-gold">{t}</div>
                <div className="text-[12px] text-gray-500 mt-0.5">{d}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* The VAALZO Edit */}
      <section className="bg-[#F7F4EE] py-14 mt-0">
        <div className={W}>
          <Head
            kicker="CURATED COLLECTIONS"
            title="The VAALZO Edit"
            sub="Thoughtfully chosen. Ready for everyday."
            link="View all collections"
            onLink={() => plp("All")}
          />
          <div className="no-sb flex lg:grid lg:grid-cols-12 lg:auto-rows-[230px] gap-4 overflow-x-auto snap-x snap-mandatory">
            {edit.map(([t, d, img, cls, dept], i) => (
              <button
                key={t}
                onClick={() => plp(dept)}
                className={`group relative text-left overflow-hidden rounded-lg shrink-0 snap-start w-[78%] h-72 sm:w-[46%] lg:w-auto lg:h-auto bg-navy ${cls}`}
              >
                <img
                  src={img as string}
                  alt={t as string}
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-navy/85 via-navy/20 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-5 lg:p-6 text-white">
                  <span className="text-gold text-[10px] tracking-[2px] font-semibold">
                    0{i + 1}
                  </span>
                  <h3
                    className={`font-serif leading-tight mt-1 ${
                      i === 0 ? "text-3xl" : "text-xl"
                    }`}
                  >
                    {t}
                  </h3>
                  <p className="text-[13px] text-gray-200 mt-1 max-w-sm">{d}</p>
                  <span className="inline-flex items-center gap-2 mt-3 text-[12px] font-semibold tracking-[1px] uppercase border-b border-gold pb-0.5">
                    Explore Collection{" "}
                    <ArrowRight
                      size={12}
                      className="transition-transform group-hover:translate-x-1"
                    />
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* A. VAALZO Picks */}
      <section id="picks" className={`${W} py-14 scroll-mt-40`}>
        <Head
          kicker="A · VAALZO PICKS"
          title="Distinctive, useful, well made"
          sub="Our editors' favourites across every category."
          link="See all picks"
          onLink={() => plp("All")}
        />
        <div className={GRID5}>{cards([1, 18, 26, 34, 37])}</div>
      </section>

      {/* B. Smart Spends */}
      <section className="bg-[#F8F9FA] py-14 border-y border-mist">
        <div className={W}>
          <Head
            kicker="B · SMART SPENDS"
            title="Shop by what you want to spend"
            link="View all"
            onLink={() => plp("All")}
          />
          <Tabs items={Object.keys(bands)} v={band} set={setBand} />
          <div className={GRID5}>
            {bandItems.map((p) => (
              <ProductCard key={p.id} p={p} {...s.card(p)} />
            ))}
          </div>
          {bandItems.length === 0 && (
            <p className="text-gray-500 py-8">Nothing in this band yet.</p>
          )}
        </div>
      </section>

      {/* Discover Something Better */}
      <section className={`${W} py-14`}>
        <Head
          kicker="DISCOVER"
          title="Discover Something Better"
          sub="Fresh ideas across departments, with a few standouts."
          link="Browse all products"
          onLink={() => plp("All")}
        />
        {discoverRow}
      </section>

      {/* C. The Daily Upgrade */}
      <section className="bg-[#F7F4EE] py-14">
        <div className={W}>
          <Head
            kicker="C · THE DAILY UPGRADE"
            title="Everyday essentials, elevated"
            sub="Small changes across electronics, fashion, beauty, kitchen and home."
          />
          <Tabs items={Object.keys(dailyF)} v={daily} set={setDaily} />
          <div className={GRID5}>
            {dailyItems.map((p) => (
              <ProductCard key={p.id} p={p} {...s.card(p)} />
            ))}
          </div>
        </div>
      </section>

      {/* D. Trending */}
      <section className="bg-navy py-14">
        <div className={W}>
          <Head
            light
            kicker="D · TRENDING RIGHT NOW"
            title="What everyone is adding to cart"
            sub="Ranked by customer review volume."
            link="See the full chart"
            onLink={() => plp("All")}
          />
          <div className="no-sb flex xl:grid xl:grid-cols-5 gap-4 lg:gap-5 overflow-x-auto snap-x">
            {byReviews.slice(0, 5).map((p, i) => (
              <div
                key={p.id}
                className="shrink-0 w-[60%] sm:w-[30%] xl:w-auto snap-start"
              >
                <ProductCard p={p} {...s.card(p)} rank={i + 1} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* E. Discovery Wall */}
      <section className={`${W} py-14`}>
        <Head
          kicker="E · THE DISCOVERY WALL"
          title="A little of everything"
          sub="Products, departments and offers, side by side."
        />
        <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-6 gap-4 lg:gap-5">
          <button
            onClick={() => plp("Furniture")}
            className="group relative col-span-2 xl:row-span-2 min-h-[260px] rounded-lg overflow-hidden text-left"
          >
            <img
              src={IMG.chair}
              alt="Furniture"
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-navy/80 to-transparent" />
            <div className="absolute bottom-0 p-6 text-white">
              <span className="text-gold text-[11px] tracking-[2px] font-semibold">
                DEPARTMENT
              </span>
              <h3 className="font-serif text-3xl">Furniture</h3>
              <p className="text-sm text-gray-200">
                Seating, storage and lighting for every room.
              </p>
            </div>
          </button>
          {cards([12, 31, 15, 42])}
          <div className="col-span-2 rounded-lg bg-navy text-white p-6 flex flex-col justify-between min-h-[200px]">
            <span className="text-gold text-[11px] tracking-[2px] font-semibold">
              VAALZO MEMBERS
            </span>
            <div>
              <h3 className="font-serif text-2xl leading-snug">
                Free delivery on orders above ₹999
              </h3>
              <p className="text-sm text-gray-300 mt-1">
                Plus 7-day easy returns.
              </p>
            </div>
            <button
              onClick={() => plp("All")}
              className="btn btn-gold !h-10 !px-5 !text-[12px] self-start"
            >
              Start shopping
            </button>
          </div>
          {cards([13, 17])}
          {cards([23, 28, 20, 35])}
          <div className="col-span-2 rounded-lg bg-[#F7F4EE] border border-gold/30 p-6 flex flex-col justify-between min-h-[200px]">
            <span className="text-gold text-[11px] tracking-[2px] font-semibold">
              GREAT VALUE
            </span>
            <div>
              <h3 className="font-serif text-2xl">Up to 40% off essentials</h3>
              <p className="text-sm text-gray-600 mt-1">
                Kitchen, beauty and everyday carry.
              </p>
            </div>
            <button
              onClick={() => plp("All")}
              className="btn btn-outline !h-10 !px-5 !text-[12px] self-start"
            >
              Shop the offers
            </button>
          </div>
        </div>
      </section>

      {/* F. Just Arrived */}
      <section className="bg-[#F8F9FA] py-14 border-y border-[#E8E0D2]">
        <div className={W}>
          <Head
            kicker="F · JUST ARRIVED"
            title="New to VAALZO"
            link="View All"
            onLink={() => plp("All")}
          />
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
            {fresh.map((p) => (
              <button
                key={p.id}
                onClick={() => s.openProduct(p.id)}
                className="group text-left bg-white rounded-xl border border-[#E5DFD5] hover:border-gold/70 overflow-hidden hover:-translate-y-1 hover:shadow-[0_8px_20px_rgba(16,24,40,0.08)] transition-all"
              >
                <div className="aspect-[4/3] overflow-hidden bg-mist relative">
                  <img
                    src={p.img}
                    alt={p.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <span className="absolute top-2 left-2 border border-gold text-gold bg-white text-[9px] tracking-[1px] font-bold px-2 py-0.5 rounded-full">
                    NEW FIND
                  </span>
                </div>
                <div className="p-3">
                  <div className="text-[13px] line-clamp-1">{p.title}</div>
                  <div className="text-sm font-bold mt-1">{inr(p.price)}</div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* G. Find Your Category */}
      <section className={`${W} py-14`}>
        <Head
          kicker="G · FIND YOUR CATEGORY"
          title="Find Your Category"
          sub="Thirteen departments, one VAALZO standard."
        />
        <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-7 gap-4">
          {CATEGORIES.filter((c) => c !== "For You").map((c) => (
            <button
              key={c}
              onClick={() => plp(c)}
              className="group relative aspect-[4/5] rounded-lg overflow-hidden text-left"
            >
              <img
                src={DEPT_IMG[c]}
                alt={c}
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-navy/85 via-navy/10 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-4 text-white">
                <div className="font-serif text-lg leading-tight">{c}</div>
                <div className="text-[11px] text-gold mt-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  Shop now →
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {recent.length > 0 && (
        <section className={`${W} pb-14`}>
          <Head kicker="YOUR HISTORY" title="Recently Viewed" />
          <div className={GRID5}>
            {recent.slice(0, 5).map((p) => (
              <ProductCard key={p.id} p={p} {...s.card(p)} />
            ))}
          </div>
        </section>
      )}

      {/* H. More to explore */}
      <section className="bg-[#F7F4EE] py-14">
        <div className={W}>
          <Head
            kicker="H · MORE TO EXPLORE"
            title="More to Explore"
            sub={`Showing ${Math.min(shown, more.length)} of ${more.length} products`}
          />
          <div className={GRID5}>
            {more.slice(0, shown).map((p) => (
              <ProductCard key={p.id} p={p} {...s.card(p)} />
            ))}
          </div>
          <div className="flex justify-center gap-4 mt-10">
            {shown < more.length && (
              <button
                className="btn btn-outline"
                onClick={() => setShown(shown + 10)}
              >
                Load More
              </button>
            )}
            <button className="btn btn-primary" onClick={() => plp("All")}>
              View All Products <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </section>
    </>
  )
}
