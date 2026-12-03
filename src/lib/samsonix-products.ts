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
