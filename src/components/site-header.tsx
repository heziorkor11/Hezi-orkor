import { CategoryImage } from "@/components/category-image";
import { categoryImage } from "@/lib/category-images";
import { FormEvent, useEffect, useRef, useState } from "react";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { Phone, Search, ShoppingBag, Truck } from "lucide-react";
import { visibleCategories } from "@/lib/catalog";
import { topLevelCategories } from "@/lib/accessory-categories";
import { listingSearchFromQuery } from "@/lib/search-intent";
import { isValidIlPlate } from "@/lib/order-quote";
import { applyPlateLookup, fetchVehicleByPlate } from "@/lib/plate-lookup-client";
import { PlateSearch } from "@/components/plate-search";
import type { ProductFilter } from "@/lib/catalog-types";
import { useCart } from "@/lib/cart";
import { brand } from "@/lib/brand";
import { cn } from "@/lib/utils";

/** Two-stage sticky: shipping bar and logo/icons stay; search sticks then unsticks on deeper scroll. */
export function SiteHeader() {
  const navigate = useNavigate();
  const location = useRouterState({
    select: (s) => ({
      path: s.location.pathname,
      search: s.location.search as ProductFilter,
    }),
  });
  const packsActive = location.path === "/results" && location.search.category === "workshop-packs";
  const currentQuery = location.path === "/results" ? location.search.q || "" : "";
  const items = useCart((s) => s.items);
  const [mounted, setMounted] = useState(false);
  const [searchUnstuck, setSearchUnstuck] = useState(false);
  const stickyRef = useRef<HTMLElement>(null);
  const [stickyH, setStickyH] = useState(84);
  useEffect(() => setMounted(true), []);
  useEffect(() => {
    const onScroll = () => setSearchUnstuck(window.scrollY > 140);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => {
    const el = stickyRef.current;
    if (!el) return;
    const update = () => setStickyH(el.offsetHeight);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const count = mounted ? items.reduce((s, x) => s + x.qty, 0) : 0;

  function onSearch(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const q = String(new FormData(e.currentTarget).get("q") || "").trim();
    const current = location.path === "/results" ? location.search : undefined;
    if (isValidIlPlate(q)) {
      void (async () => {
        const result = await fetchVehicleByPlate(q);
        await applyPlateLookup({
          plate: q,
          result,
          path: location.path,
          search: location.search,
          navigate,
        });
      })();
      return;
    }
    navigate({ to: "/results", search: q ? listingSearchFromQuery(q, current) : {} });
  }

  return (
    <>
      <header
        ref={stickyRef}
        className="sticky top-0 z-50 border-b border-line bg-panel/95 backdrop-blur-md"
      >
          <div
            role="region"
            aria-label={`משלוח חינם בקנייה מעל ${brand.freeShipFrom}₪`}
            className="bg-[#121212] px-3.5 py-1.5 text-center text-[11.5px] font-semibold text-white/90 md:px-5 md:text-xs"
          >
            <span className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap">
              <Truck className="size-3.5 shrink-0 text-accent-hot" aria-hidden />
              <span>משלוח חינם בקנייה מעל {brand.freeShipFrom}₪!</span>
            </span>
          </div>
          <div className="mx-auto flex max-w-[1180px] items-center justify-between gap-3 px-3.5 py-2.5 md:px-5">
            <Link to="/" className="flex min-w-0 items-center gap-2">
              <img
                src="/brand/logo.jpg"
                alt="חזי אורקור"
                className="size-9 rounded-lg object-cover md:size-11"
                width={44}
                height={44}
              />
              <span className="truncate text-[15px] font-extrabold tracking-tight md:text-base">
                חזי אורקור
              </span>
            </Link>

            <nav aria-label="ראשי" className="flex items-center gap-2 text-sm text-fg-soft md:gap-3">
              <a
                href={`https://wa.me/${brand.whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="sq-btn bg-whatsapp px-3 py-2 text-xs font-extrabold text-[#062] md:px-3.5"
              >
                וואטסאפ
              </a>
              <a
                href={`tel:${brand.phoneTel}`}
                className="hidden items-center gap-1.5 hover:text-fg sm:flex"
              >
                <Phone className="size-4" />
                <span>{brand.phone}</span>
              </a>
              <Link to="/help" className="hidden hover:text-fg md:inline">
                לא מצאת?
              </Link>
              <Link
                to="/cart"
                className="relative flex items-center gap-1.5 hover:text-fg"
                aria-label={count > 0 ? `רשימת הצעת מחיר, ${count} פריטים` : "רשימת הצעת מחיר"}
              >
                <ShoppingBag className="size-4" />
                <span className="hidden sm:inline">הצעה</span>
                {count > 0 ? (
                  <span className="absolute -top-2 -left-2 grid min-w-4.5 place-items-center rounded-md bg-accent px-1 text-[11px] font-bold text-on-accent tabular-nums">
                    {count}
                  </span>
                ) : null}
              </Link>
            </nav>
          </div>
        </header>

        <div
          id="search"
          className={cn(
            "z-40 border-b border-line bg-panel/95 backdrop-blur-md",
            searchUnstuck ? "relative" : "sticky",
          )}
          style={searchUnstuck ? undefined : { top: stickyH }}
        >
          <form
            onSubmit={onSearch}
            className="relative mx-auto max-w-[1180px] px-3.5 py-2 md:px-5"
            role="search"
          >
            <label htmlFor="site-search" className="sr-only">
              חיפוש חלק, מק״ט או OE
            </label>
            <input
              id="site-search"
              key={currentQuery}
              name="q"
              type="search"
              defaultValue={currentQuery}
              placeholder="חפש פריט | חלק חילוף | מק״ט | OE"
              autoComplete="off"
              suppressHydrationWarning
              className="sq-btn h-11 w-full border border-line bg-elevated pr-4 pl-12 text-sm text-fg outline-none placeholder:text-subtle focus:border-accent focus:ring-2 focus:ring-accent/20"
            />
            <button
              type="submit"
              aria-label="חיפוש"
              className="absolute top-1/2 left-5 grid size-9 -translate-y-1/2 place-items-center rounded-[10px] bg-accent text-on-accent hover:bg-accent-hot"
            >
              <Search className="size-4" />
            </button>
          </form>
          <div className="mx-auto max-w-[1180px] px-3.5 pb-2 md:px-5">
            <PlateSearch compact showInlineResult={false} />
          </div>
        </div>

      <div className="border-b border-line bg-panel px-3.5 py-2 md:px-5">
        <div className="mx-auto flex max-w-[1180px] flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            role="switch"
            aria-checked={packsActive}
            aria-label="מחירי מוסך / מארזים"
            data-packs-toggle
            data-active={packsActive}
            onClick={() =>
              navigate({
                to: "/results",
                search: packsActive ? {} : { category: "workshop-packs" },
              })
            }
            className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border px-3 py-2 text-sm font-bold ${packsActive ? "border-accent bg-accent text-on-accent" : "border-line bg-card text-fg"}`}
          >
            <CategoryImage
              src={categoryImage("workshop-packs")}
              alt="מחירי מוסך / מארזים"
              className="size-9 rounded object-contain"
            />
            מחירי מוסך / מארזים
            <span aria-hidden="true" className="text-xs">
              {packsActive ? "פעיל · כיבוי" : "הצגה"}
            </span>
          </button>
          <span className="text-xs text-muted">המחירים כוללים מע״מ</span>
        </div>
      </div>
      <nav
        aria-label="קטגוריות חלקים"
        className="hidden flex-wrap gap-2 border-b border-line bg-panel px-4 py-2 md:flex md:px-5.5"
      >
        {topLevelCategories(visibleCategories).map((c) => (
          <Link
            key={c.id}
            to="/results"
            search={{ category: c.id }}
            className="sq-btn shrink-0 border border-line px-3.5 py-1.5 text-[13px] text-fg-soft transition-colors duration-150 hover:border-transparent hover:bg-accent hover:text-on-accent"
          >
            {c.name}
          </Link>
        ))}
      </nav>
    </>
  );
}
