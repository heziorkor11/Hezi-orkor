/**
 * Samsonix products (preview, 2026-12-03).
 *
 * A display layer on top of the source catalog: products live in
 * public/catalog/samsonix-products.json and are merged into the search index,
 * listings and product pages at read time. Source chunks, search-index.json
 * and prices.json are not modified. Prices come from price-overrides.json
 * (samsonix.co.il price minus 1 ₪). `storefront: false` keeps a product off
 * the storefront (model with no price on samsonix.co.il).
 */
import data from "../../public/catalog/samsonix-products.json" with { type: "json" };
import type { Product, SearchHit } from "@/lib/catalog-types";
import { typeFromCategory } from "@/lib/catalog-types";

export type SamsonixProduct = {
  sku: string;
  samsonixModel: string;
  name: string;
  category: string;
  description: string;
  image: string;
  catalogPage?: number;
  sourceUrl?: string;
  storefront: boolean;
};

const all = ((data as { products?: SamsonixProduct[] }).products || []) as SamsonixProduct[];
const bySku = new Map(all.map((p) => [p.sku, p]));

export const SAMSONIX_CATEGORY_IDS: readonly string[] = [
  "dash-cams",
  "ev-chargers",
  "phone-holders",
  "backup-batteries",
  "headrest-screens",
  "android-boxes",
  "scent-diffusers",
];

export function isSamsonixCategory(id?: string | null): boolean {
  return Boolean(id && SAMSONIX_CATEGORY_IDS.includes(id));
}

export function samsonixProduct(sku: string): SamsonixProduct | undefined {
  return bySku.get(sku);
}

/** Products that may appear on the storefront (still subject to hidden-category / visibility switches). */
export function samsonixStorefrontProducts(): SamsonixProduct[] {
  return all.filter((p) => p.storefront);
}

/** Display label for the fitment strip: brand + Samsonix catalog model (no vehicle fitment). */
export function samsonixModelLabel(sku: string): string | undefined {
  const p = bySku.get(sku);
  return p ? `סמסוניקס · דגם ${p.samsonixModel}` : undefined;
}

export function samsonixToSearchHit(p: SamsonixProduct): SearchHit {
  return { sku: p.sku, title: p.name, category: p.category, oe: "" };
}

export function samsonixToProduct(p: SamsonixProduct): Product {
  return {
    id: p.sku,
    sku: p.sku,
    oe: "",
    name: p.name,
    type: typeFromCategory(p.category),
    category: p.category,
    make: "",
    model: "",
    yearFrom: 0,
    yearTo: 0,
    side: "",
    condition: "חלק חדש",
    description: p.description,
    image: p.image || undefined,
  };
}

/**
 * Parent category "אביזרים לרכב" (Matan, 4.12): the 7 Samsonix categories sit
 * under it. They stay real categories (pages, products, hidden switch), but
 * they are not listed at the top level (home rail, header nav, finder,
 * overview tiles). On the home rail the parent is labelled
 * "אביזרים מיוחדים לרכב".
 */
export const ACCESSORY_PARENT_CATEGORY_ID = "car-accessories";
export const ACCESSORY_PARENT_HOME_LABEL = "אביזרים מיוחדים לרכב";

export function isAccessoryParentCategory(id?: string | null): boolean {
  return id === ACCESSORY_PARENT_CATEGORY_ID;
}

export function isAccessoryChildCategory(id?: string | null): boolean {
  return isSamsonixCategory(id);
}

/** True when a product in `hitCategory` belongs to the listing category `category` (parent includes its children). */
export function categoryMatchesListing(hitCategory: string | undefined, category: string | undefined): boolean {
  if (!category) return true;
  if (hitCategory === category) return true;
  return isAccessoryParentCategory(category) && isAccessoryChildCategory(hitCategory);
}

/** Parent of a child accessory category, for breadcrumbs. */
export function parentCategoryOf(id?: string | null): string | undefined {
  return isAccessoryChildCategory(id) ? ACCESSORY_PARENT_CATEGORY_ID : undefined;
}

/** Top-level storefront category lists: drop the accessory children (they live under the parent). */
export function topLevelCategories<T extends { id: string }>(list: readonly T[]): T[] {
  return list.filter((c) => !isAccessoryChildCategory(c.id));
}
