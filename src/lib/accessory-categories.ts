/**
 * Parent category "אביזרים לרכב" (Matan, 4.12): the 7 Samsonix categories sit
 * under it. They stay real categories (pages, products, hidden switch), but
 * they are not listed at the top level (home rail, header nav, finder,
 * overview tiles). On the home rail the parent is labelled
 * "אביזרים מיוחדים לרכב".
 *
 * Pure module with no imports, so it can be used from the listing filter
 * without adding a circular import between server chunks.
 */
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
