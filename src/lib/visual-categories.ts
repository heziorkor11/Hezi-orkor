import { categoryImage } from "@/lib/category-images";
import { visibleCategories } from "@/lib/catalog-types";
import {
  ACCESSORY_PARENT_CATEGORY_ID,
  ACCESSORY_PARENT_HOME_LABEL,
  topLevelCategories,
} from "@/lib/accessory-categories";

/** Visual category tiles used on the home category rail. */
export const VISUAL_CATEGORIES = topLevelCategories(visibleCategories).map((c) => ({
  id: c.id,
  name: c.id === ACCESSORY_PARENT_CATEGORY_ID ? ACCESSORY_PARENT_HOME_LABEL : c.name,
  sub:
    c.id === "cleaning-maintenance"
      ? "חומרי ניקוי, גריז וציוד תחזוקה"
      : "חלפים ואביזרים",
  image: categoryImage(c.id),
}));
