import { categoryImage } from "@/lib/category-images";
import { getVisibleCategories } from "@/lib/catalog-types";

/** Visual category tiles used on the home category rail. Live against the current overlay. */
export function getVisualCategories() {
  return getVisibleCategories().map((c) => ({
    id: c.id,
    name: c.name,
    sub:
      c.id === "cleaning-maintenance"
        ? "חומרי ניקוי, גריז וציוד תחזוקה"
        : "חלפים ואביזרים",
    image: categoryImage(c.id),
  }));
}
